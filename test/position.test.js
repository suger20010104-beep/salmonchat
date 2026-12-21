import test from 'node:test';
import assert from 'node:assert/strict';
import * as E from '../src/engine.js';
import {freshState,authCommand,command,maintain,normalizeState} from '../src/service.js';

const kst=s=>Date.parse(s+'+09:00'),env={MASTER_PASSWORD:'1234',MASTER_NICK:'master'};
const fixture=roles=>{const d=freshState();d.users=roles.map((position,i)=>({id:String(i),nick:'연어'+i,alias:'별'+i,position,status:'approved'}));return d};
const ids=d=>d.users.map(u=>u.id);
const bio={relationship:'없음',appeal:'안녕'};
test('position matrix is symmetric and case-insensitive, TM/BM and M can pair with everyone',()=>{
 for(const a of E.POSITIONS)for(const b of E.POSITIONS){
  const expected=!(a===b&&(a==='T'||a==='B'));
  assert.equal(E.compatiblePositions(a.toLowerCase(),b),expected,a+'/'+b);
 }
 assert.equal(E.normalizePosition(' tM '),'TM');
 assert.equal(E.normalizePosition('BM'),'BM');
 for(const x of ['',null,'T M','BT','기타','top']){assert.equal(E.normalizePosition(x),'');assert(!E.compatiblePositions(x,'M'))}
});
test('position pairing maximizes total matches and priority members, preserving random compatible choices',()=>{
 // Independently compare the algorithm against exhaustive enumeration of
 // possible pairings for all mixtures of up to seven members (five roles).
 function brute(roles){let memo=new Map();function go(mask){if(!mask)return [0,0];if(memo.has(mask))return memo.get(mask);let a=roles.findIndex((_,i)=>mask&(1<<i));let rest=mask^(1<<a),best=go(rest);for(let b=a+1;b<roles.length;b++)if(rest&(1<<b)&&E.compatiblePositions(roles[a],roles[b])){let [n,p]=go(rest^(1<<b)),v=[n+1,p+Number(E.priorityPosition(roles[a]))+Number(E.priorityPosition(roles[b]))];if(v[0]>best[0]||v[0]===best[0]&&v[1]>best[1])best=v}memo.set(mask,best);return best}return go((1<<roles.length)-1)}
 function check(roles){let d=fixture(roles),pairs=E.positionPairs(d,ids(d)),matched=pairs.flat();assert.equal(new Set(matched).size,matched.length);let served=matched.filter(i=>E.priorityPosition(roles[Number(i)])).length;assert.deepEqual([pairs.length,served],brute(roles),roles.join(','));let ordinary=false;for(let [a,b] of pairs){assert(E.compatiblePositions(roles[a],roles[b]));let priority=E.priorityPosition(roles[a])||E.priorityPosition(roles[b]);if(!priority)ordinary=true;else assert(!ordinary)}}
 function mixtures(roles,from){check(roles);if(roles.length===7)return;for(let i=from;i<E.POSITIONS.length;i++)mixtures([...roles,E.POSITIONS[i]],i)}
 mixtures([],0);
 // Two T and two universal roles must yield two rooms instead of pairing
 // the flexible members together and stranding both T members.
 assert.equal(E.positionPairs(fixture(['T','T','TM','BM']),['0','1','2','3']).length,2);
});
test('signup and profile normalize position, reject invalid input, and retain legacy accounts until corrected',async()=>{
 let d=freshState();
 const a=await authCommand(d,'signup',{nick:'연',password:'1234',position:'tM',...bio},env,'ip1');
 assert.equal(E.user(d,a.id).position,'TM');
 await assert.rejects(authCommand(d,'signup',{nick:'잘못',password:'1234',position:'기타',...bio},env,'ip2'),/포지션은/);
 await command(d,'master','alias',{id:a.id,alias:'🐟',approve:true});
 await command(d,a.id,'profile',{position:'bM',...bio});assert.equal(E.user(d,a.id).position,'BM');
 await assert.rejects(command(d,a.id,'profile',{position:'XX',...bio}),/포지션은/);assert.equal(E.user(d,a.id).position,'BM');
 E.user(d,a.id).position='예전 자유입력';
 d=normalizeState(JSON.parse(JSON.stringify(d)));
 assert.equal(E.user(d,a.id).position,'예전 자유입력');
 let real=Date.now;Date.now=()=>kst('2026-12-18T01:00:00');
 try{await assert.rejects(command(d,a.id,'match'),/포지션/);await command(d,a.id,'profile',{position:'t',...bio});await command(d,a.id,'match');assert(d.queue.includes(a.id));}
 finally{Date.now=real}
});
test('live rejects T/T and B/B while flexible members get matched; incompatible ticket attempts do not consume',async()=>{
 const d=fixture(['t','T','BM','B','b','TM']),real=Date.now;Date.now=()=>kst('2026-12-18T00:10:00');
 try{
  await command(d,'0','match');await command(d,'1','match');assert.equal(d.rooms.length,0);
  await command(d,'2','match');assert.equal(d.rooms.length,1);assert(E.active(d,'2'));assert.equal(d.queue.length,1);
  await command(d,'5','match');assert.equal(d.rooms.length,2);assert(E.active(d,'5'));
  await command(d,'3','match');await command(d,'4','match');assert.equal(d.rooms.length,2);assert.deepEqual(d.queue,['3','4']);
  await command(d,'master','grant',{member:'3',type:'designated',quantity:1});
  await assert.rejects(command(d,'3','designate',{id:'4'}));assert.equal(E.countGift(d,'3','designated'),1);
  await command(d,'master','grant',{member:'3',type:'priority',quantity:1});
  await command(d,'3','priority');const q=E.pendingPriority(d,'3');await assert.rejects(command(d,'master','priority-pair',{request:q.id,id:'4'}));assert(E.pendingPriority(d,'3'));
  await command(d,'3','priority-cancel',{id:q.id});assert.equal(E.countGift(d,'3','priority'),1);
 }finally{Date.now=real}
});
test('Saturday midnight pairs only same answers and prioritizes eligible TM/BM without overriding answer or time rules',async()=>{
 const d=fixture(['T','T','TM','BM','M']),real=Date.now;
 try{
  Date.now=()=>kst('2026-12-18T21:00:00');await command(d,'master','question',{text:'질문',options:['A','B','C']});
  const q=d.saturdayQuestion.id;
  for(const [i,choice] of [[0,0],[1,0],[2,0],[3,1],[4,1]]){
   await command(d,String(i),'answer',{question:q,date:'2026-12-19',choice});await command(d,String(i),'match')
  }
  assert.equal(d.rooms.length,0);assert.equal(d.queue.length,5);
  const restored=normalizeState(JSON.parse(JSON.stringify(d)));
  Date.now=()=>kst('2026-12-19T00:00:00');maintain(restored);
  assert.equal(restored.rooms.length,2);assert(E.active(restored,'2'));assert(E.active(restored,'3').pair.includes('4'));
  assert(restored.rooms.every(r=>E.sameSaturdayAnswer(restored,...r.pair)));
  assert.equal(restored.queue.length,1);assert(['0','1'].includes(restored.queue[0]));
 }finally{Date.now=real}
});

test('when earlier rooms forbid duplicate pairs, matching still maximizes pairs and priority members',()=>{
 const positions=['T','B','M','TM','BM'];let seed=1968;
 const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 function brute(d,ids){if(ids.length<2)return [0,0];const a=ids[0],pa=E.user(d,a).position;let best=brute(d,ids.slice(1));for(let i=1;i<ids.length;i++){let b=ids[i],pb=E.user(d,b).position;if(!E.compatiblePositions(pa,pb)||d.rooms.some(r=>!r.ended&&r.pair.includes(a)&&r.pair.includes(b)))continue;let v=brute(d,ids.filter(x=>x!==a&&x!==b));v=[v[0]+1,v[1]+Number(E.priorityPosition(pa))+Number(E.priorityPosition(pb))];if(v[0]>best[0]||v[0]===best[0]&&v[1]>best[1])best=v}return best}
 for(let k=0;k<300;k++){
  const n=2+Math.floor(random()*8),d=fixture(Array.from({length:n},()=>positions[Math.floor(random()*5)])),members=ids(d);
  for(let a=0;a<n;a++)for(let b=a+1;b<n;b++)if(random()<.2)d.rooms.push({pair:[members[a],members[b]],ended:null});
  const pairs=E.positionPairs(d,members,random),wanted=brute(d,members);
  assert.deepEqual([pairs.length,pairs.flat().filter(id=>E.priorityPosition(E.user(d,id).position)).length],wanted);
  assert.equal(new Set(pairs.flat()).size,pairs.length*2);assert(pairs.every(([a,b])=>!d.rooms.some(r=>r.pair.includes(a)&&r.pair.includes(b))));
 }
});
