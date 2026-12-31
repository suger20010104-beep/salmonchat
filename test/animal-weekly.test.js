import test from 'node:test';
import assert from 'node:assert/strict';
import * as E from '../src/engine.js';
import {freshState,authCommand,command,project,maintain,normalizeState} from '../src/service.js';
const kst=x=>Date.parse(x+'+09:00');
const fixture=(n=4)=>{let d=freshState();d.users=Array.from({length:n},(_,i)=>({id:'u'+i,nick:'원래닉'+i,alias:'이전닉'+i,status:'approved',position:'M',relationship:'없음',appeal:'소개',created:Date.now()}));return d};
function checkAliases(d){const members=d.users.filter(u=>!u.demoBot);assert(members.every(u=>E.aliasAnimal(u.alias)&&E.ALIAS_ACTIONS.some(p=>u.alias===p+' '+E.aliasAnimal(u.alias))&&u.alias.length<=30));assert.equal(new Set(members.map(u=>E.aliasAnimal(u.alias))).size,members.length)}

test('animal catalog handles the full 300-member limit, and every bulk reroll changes each individual animal',()=>{
 assert(E.ALIAS_ANIMALS.length>300);
 const d=fixture(300);d.users[298].status='pending';d.users[299].status='pending';
 assert.equal(E.renameAllAnimalAliases(d),300);checkAliases(d);
 for(let i=0;i<5;i++){
  const previous=d.users.map(u=>E.aliasAnimal(u.alias));
  assert.equal(E.renameAllAnimalAliases(d),300);checkAliases(d);
  assert(d.users.every((u,j)=>E.aliasAnimal(u.alias)!==previous[j]));
 }
 assert.equal(d.users.filter(u=>u.status==='pending').length,2);
 // New picks avoid existing manual animal aliases and do not use the individual's previous animal.
 const d2=fixture(3);d2.users[0].alias='수박 먹는 수달';d2.users[1].alias='뽀뽀하는 용';d2.users[2].alias='산책하는 여우';
 for(let i=0;i<30;i++)assert(!['수달','용','여우'].includes(E.aliasAnimal(E.generateAnimalAlias(d2,'u2'))));
});

test('pending signup is automatically named when master approves; ordinary users cannot rename anyone; master may reroll or manually edit',async()=>{
 const d=fixture(2),bio={relationship:'없음',position:'M',appeal:'소개'},env={MASTER_NICK:'master'};
 const a=await authCommand(d,'signup',{nick:'새회원',password:'1234',...bio},env,'new');
 const u=E.user(d,a.id);assert.equal(u.status,'pending');assert.equal(u.alias,'');
 await assert.rejects(command(d,a.id,'alias-auto',{id:a.id,approve:true}));assert.equal(u.status,'pending');
 await assert.rejects(command(d,'u0','alias-bulk'));assert.equal(d.users[0].alias,'이전닉0');
 await command(d,'master','alias-auto',{id:a.id,approve:true});assert.equal(u.status,'approved');assert(E.aliasAnimal(u.alias));
 const animal=E.aliasAnimal(u.alias);await assert.rejects(command(d,'master','alias',{id:'u0',alias:'수박 먹는 '+animal}),/동물 이름/);
 await command(d,'master','alias-auto',{id:a.id});assert.notEqual(E.aliasAnimal(u.alias),animal);
 await command(d,'master','alias',{id:a.id,alias:'직접 닉네임'});assert.equal(u.alias,'직접 닉네임');
 await assert.rejects(command(d,'master','alias-auto',{id:a.id,approve:true}),/이미 승인/);
});

test('bulk operation includes pending accounts, updates active room aliases, preserves account names and archived snapshots',async()=>{
 const d=fixture();d.users[3].status='pending';
 const at=Date.now()-1000,old=E.createRoom(d,'u0','u1','random',at);E.endRoom(d,old,at+10,'나가기');
 const ongoing=E.createRoom(d,'u0','u2','random',at+20);
 d.saves.u0=[structuredClone(old)];const archiveAliases=structuredClone(old.aliases),nicks=d.users.map(u=>u.nick);
 const result=await command(d,'master','alias-bulk');assert.match(result.message,/4명/);checkAliases(d);
 assert.deepEqual(d.users.map(u=>u.nick),nicks);assert.equal(d.users[3].status,'pending');
 assert.deepEqual(old.aliases,archiveAliases);assert.deepEqual(d.saves.u0[0].aliases,archiveAliases);
 assert.equal(ongoing.aliases.u0,E.user(d,'u0').alias);assert.equal(ongoing.aliases.u2,E.user(d,'u2').alias);
 assert.equal(project(d,'u0').state.rooms.find(r=>r.id===ongoing.id).aliases.u2,E.user(d,'u2').alias);
 const previous=d.users[3].alias;await command(d,'master','alias-auto',{id:'u3',approve:true});assert.equal(d.users[3].alias,previous);
});

test('weekly exclusion survives ended, purged and hidden room metadata; KST Monday boundary resets while active rooms remain blocked',()=>{
 const d=fixture(),fri=kst('2027-01-01T00:00:00'),mon=kst('2027-01-04T00:00:00');
 const room=E.createRoom(d,'u0','u1','random',fri);E.endRoom(d,room,fri+1,'나가기');E.clean(d,fri+13*E.H);assert(room.purged);d.matchLogDeleted[room.id]=true;
 assert.equal(E.pairExclusionReason(d,'u1','u0',mon-1),'이번 주 이미 매칭된 상대');
 assert.equal(E.pairExclusionReason(d,'u0','u1',mon),'');
 assert.throws(()=>E.createRoom(d,'u1','u0','random',mon-1),/이번 주/);
 assert.deepEqual(E.positionPairs(d,['u1','u0'],()=>.5,mon-1),[]);
 assert.equal(E.positionPairs(d,['u0','u1','u2','u3'],()=>.5,mon-1).length,2);
 const long=E.createRoom(d,'u2','u3','random',mon-3*E.H);
 assert.equal(E.pairExclusionReason(d,'u2','u3',mon),'이미 연결된 상대');
 E.endRoom(d,long,mon+1,'나가기');assert.equal(E.pairExclusionReason(d,'u2','u3',mon+1),'');
});

test('designated and master priority refuse same-week-ineligible targets without consuming tickets; same user pair can match next week',async()=>{
 const d=fixture(),old=Date.now,fri=kst('2027-01-01T00:00:00');
 try{
  Date.now=()=>fri;const room=E.createRoom(d,'u0','u1');E.endRoom(d,room,fri+1,'나가기');
  Date.now=()=>kst('2027-01-03T00:01:00');maintain(d);assert(room.purged);
  await command(d,'master','match-result-delete',{roomId:room.id});
  await command(d,'master','grant',{member:'u0',type:'designated',quantity:1});
  const picker=project(d,'u0').state;assert(!picker.rooms.some(r=>r.id===room.id));assert.equal(picker.users.find(x=>x.id==='u1').matchBlocked,'이번 주 이미 매칭된 상대');
  assert(!project(d,'u2').state.users.some(x=>x.id==='u1'));
  await assert.rejects(command(d,'u0','designate',{id:'u1'}),/이번 주/);assert.equal(E.countGift(d,'u0','designated'),1);
  await command(d,'master','grant',{member:'u0',type:'priority',quantity:1});await command(d,'u0','priority');const req=E.pendingPriority(d,'u0');
  const master=project(d,'master').state;assert(!master.rooms.some(r=>r.id===room.id));assert.equal(master.priorityRequests.find(x=>x.id===req.id).matchBlockedTargets.u1,'이번 주 이미 매칭된 상대');
  await assert.rejects(command(d,'master','priority-pair',{request:req.id,id:'u1'}),/이번 주/);assert.equal(req.status,'pending');
  await command(d,'master','priority-cancel',{id:req.id});assert.equal(E.countGift(d,'u0','priority'),1);
  const restored=normalizeState(JSON.parse(JSON.stringify(d)));Date.now=()=>kst('2027-01-08T00:00:00');maintain(restored);
  await command(restored,'u0','designate',{id:'u1'});assert.equal(E.countGift(restored,'u0','designated'),0);assert(E.active(restored,'u0').pair.includes('u1'));
 }finally{Date.now=old}
});

test('swipe fallback never repeats a same-week pair even when both like each other or no alternatives remain',async()=>{
 const old=Date.now,start=kst('2027-01-02T21:00:00'),end=start+12*E.H;
 try{
  for(const count of [2,4]){
   const d=fixture(count);const former=E.createRoom(d,'u0','u1','random',kst('2027-01-01T00:00:00'));E.endRoom(d,former,former.started+100,'나가기');E.clean(d,start);d.matchLogDeleted[former.id]=true;
   d.swipeStart=start;Date.now=()=>start;maintain(d);
   for(let i=0;i<count;i++){
    const a='u'+i,b='u'+(i%2===0?i+1:i-1);
    await command(d,a,'swipe-vote',{start,token:d.swipeRound.cards.find(c=>c.id===b).token,liked:true});
   }
   Date.now=()=>end;maintain(d);const newRooms=d.rooms.filter(r=>r.id!==former.id);
   assert.equal(newRooms.length,count===2?0:2);
   assert(!newRooms.some(r=>r.pair.includes('u0')&&r.pair.includes('u1')));
   assert.equal(d.swipeHistory[start].matchedCount,count===2?0:4);
  }
 }finally{Date.now=old}
});
