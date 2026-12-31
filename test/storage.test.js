import test from 'node:test';
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {readFileSync} from 'node:fs';
import {D1Store,initializeD1,encodeState,decodeState} from '../src/storage.js';
import {freshState,normalizeState,authCommand,authenticate,digest,command,maintain,project} from '../src/service.js';
import * as E from '../src/engine.js';

// Exercise the actual migration SQL and D1 prepared-statement/batch contract
// against SQLite. Cloudflare network/runtime is verified separately by dry-run.
class LocalD1{
 constructor(){this.sqlite=new DatabaseSync(':memory:');this.batchCount=0;this.failAt=null;}
 prepare(sql){const d=this;const statement=(args=[])=>({bind:(...params)=>statement(params),run:async()=>({success:true,meta:d.sqlite.prepare(sql).run(...args)}),all:async()=>({success:true,results:d.sqlite.prepare(sql).all(...args)}),execute:()=>d.sqlite.prepare(sql).run(...args)});return statement()}
 async batch(statements){this.batchCount++;this.sqlite.exec('BEGIN');try{let result=statements.map((s,i)=>{if(i===this.failAt)throw new Error('simulated D1 failure');return {success:true,meta:s.execute()}});this.sqlite.exec('COMMIT');return result}catch(e){this.sqlite.exec('ROLLBACK');throw e}}
 close(){this.sqlite.close()}
}
const count=db=>db.sqlite.prepare('SELECT COUNT(*) AS n FROM salmon_state_v1').get().n;
test('D1 schema, logical partition records, paging, Korean/emoji chunk round trip',async()=>{
 const db=new LocalD1();try{
  db.sqlite.exec(readFileSync(new URL('../migrations/0001_salmon_state.sql',import.meta.url),'utf8'));
  const repo=new D1Store(db);assert.equal(await repo.load(),null);const s=freshState();
  s.users=Array.from({length:130},(_,i)=>({id:'user-'+i,nick:'연어'+i,status:'approved'}));
  s.rooms=[{id:'room1',messages:[{text:'가'.repeat(39985)+'🐟'.repeat(50001)}]}];
  s.gifts={'member':{extend:2}};s.pvp.matches=[{id:'m1',boards:{x:{score:21}}}];s.pvp.queue=[{id:'member',seen:1}];s.queue=['member','other'];s.revision=3;
  await repo.save(s);assert(count(db)>130);assert.deepEqual(await new D1Store(db).load(),s);assert.deepEqual(decodeState(encodeState(s)),s);
  const before=db.batchCount;assert.equal(await repo.save(s),0);assert.equal(db.batchCount,before);
  s.coins.member=10;s.revision++;assert.equal(await repo.save(s),3); // revision, new entry, map index
  assert.deepEqual(await new D1Store(db).load(),s);
  s.rooms[0].messages=[];s.users.splice(10,1);s.queue=[];delete s.coins.member;s.revision++;
  await repo.save(s);assert.deepEqual(await new D1Store(db).load(),s);
  assert.equal(db.sqlite.prepare("SELECT COUNT(*) AS n FROM salmon_state_v1 WHERE record=?").get(JSON.stringify(['rooms','item','room1'])).n,1);
 }finally{db.close()}
});
test('D1 atomic batch rollback, reload and retry without partial coin or attendance state',async()=>{
 const db=new LocalD1();try{
  const repo=new D1Store(db);await repo.load();const s=freshState();await repo.save(s);const previous=structuredClone(s);
  s.coins.u=10;s.dailyUsage.u={date:'2026-12-20',attendance:true,solo:0,pvp:0};s.revision++;
  db.failAt=1;await assert.rejects(repo.save(s),/simulated D1 failure/);assert.deepEqual(await new D1Store(db).load(),previous);
  db.failAt=null;const recovered=new D1Store(db);await recovered.load();await recovered.save(s);assert.deepEqual(await new D1Store(db).load(),s)
 }finally{db.close()}
});
test('legacy DO migration is one-time, retains existing data, refuses conflicting or missing DB',async()=>{
 const db=new LocalD1();try{
  let marked=false,reads=0;const old=freshState();old.coins.u=147;old.revision=5;
  const opts={migrated:false,readLegacy:()=>{reads++;return structuredClone(old)},markMigrated:()=>{marked=true},fresh:freshState,normalize:normalizeState};
  db.failAt=1;await assert.rejects(initializeD1(new D1Store(db),opts));assert.equal(marked,false);assert.equal(count(db),0);
  db.failAt=null;const migrated=await initializeD1(new D1Store(db),opts);assert(marked);assert.deepEqual(migrated,old);assert.deepEqual(await new D1Store(db).load(),old);
  const repo=new D1Store(db);const s=await repo.load();s.coins.u=210;s.revision++;await repo.save(s);const before=reads;
  assert.deepEqual(await initializeD1(new D1Store(db),{...opts,migrated:true}),s);assert.equal(reads,before);
  await assert.rejects(initializeD1(new D1Store(db),opts),/conflict/);assert.deepEqual(await new D1Store(db).load(),s);
  db.sqlite.exec('DELETE FROM salmon_state_v1');await assert.rejects(initializeD1(new D1Store(db),{...opts,migrated:true}),/empty/);
 }finally{db.close()}
});
test('D1 reload preserves real authentication, attendance coins, tickets, and active chats',async()=>{
 const db=new LocalD1();try{
  const repo=new D1Store(db);await repo.load();let s=freshState();const env={MASTER_NICK:'master'};
  const a=await authCommand(s,'signup',{nick:'연어1',password:'test-pass-1',relationship:'없음',position:'M',appeal:'hello'},env,'ip1');
  const b=await authCommand(s,'signup',{nick:'연어2',password:'test-pass-2',relationship:'없음',position:'M',appeal:'hello'},env,'ip2');
  const c=await authCommand(s,'signup',{nick:'연어3',password:'test-pass-3',relationship:'없음',position:'M',appeal:'hello'},env,'ip3');
  for(const [x,alias] of [[a,'새우'],[b,'고래'],[c,'달빛']])await command(s,'master','alias',{id:x.id,alias,approve:true});
  await command(s,a.id,'attendance');await command(s,'master','grant',{member:a.id,type:'extend',quantity:1});
  const old=Date.now;Date.now=()=>Date.parse('2026-12-17T15:00:00Z');try{
   await command(s,a.id,'match');await command(s,b.id,'match');const r=s.rooms[0];
   await command(s,a.id,'message',{roomId:r.id,message:'🐟 연어채팅'});
   await command(s,'master','grant',{member:c.id,type:'designated',quantity:1});await command(s,c.id,'designate',{id:a.id});const r2=s.rooms[1];await command(s,a.id,'message',{roomId:r2.id,message:'두 번째 방'});
   await repo.save(s);
   let other=await new D1Store(db).load();assert.equal(authenticate(other,await digest(a.token)),a.id);assert.equal(other.coins[a.id],10);assert.equal(other.gifts[a.id].extend,1);assert.equal(other.rooms[0].messages[0].text,'🐟 연어채팅');assert.equal(other.rooms.length,2);assert.equal(other.rooms[1].id,r2.id);assert(other.rooms[1].messages.some(x=>x.text==='두 번째 방'));assert(other.rooms.every(x=>!x.ended&&x.pair.includes(a.id)));
   const logged=await authCommand(other,'login',{nick:'연어1',password:'test-pass-1'},env,'new-device');assert.equal(logged.id,a.id);
  }finally{Date.now=old}
 }finally{db.close()}
});

test('weekly shop limit survives D1 reload and failed batch does not consume stock or coins',async()=>{
 const db=new LocalD1(),old=Date.now;
 try{
  const repo=new D1Store(db);await repo.load();let s=freshState();
  const member=await authCommand(s,'signup',{nick:'주간상점',password:'test-pass-4',relationship:'없음',position:'M',appeal:'hello'},{},'ip');
  await command(s,'master','alias',{id:member.id,alias:'연어',approve:true});s.coins[member.id]=1000;
  const buy=state=>command(state,member.id,'buy',{type:'theme',price:80});
  const boundary=Date.parse('2026-12-21T00:00:00+09:00');Date.now=()=>boundary-1;
  await buy(s);await repo.save(s);
  let persisted=await new D1Store(db).load();await buy(persisted);
  db.failAt=1;await assert.rejects(repo.save(persisted),/simulated D1 failure/);
  db.failAt=null;const recovered=new D1Store(db);persisted=await recovered.load();
  assert.equal(persisted.coins[member.id],920);assert.equal(persisted.gifts[member.id].theme,1);
  await buy(persisted);await recovered.save(persisted);
  let reloaded=await new D1Store(db).load();assert.equal(reloaded.coins[member.id],840);assert.equal(reloaded.gifts[member.id].theme,2);await assert.rejects(buy(reloaded),/이번 주 구매 한도/);
  Date.now=()=>boundary;await buy(reloaded);assert.equal(reloaded.coins[member.id],760);assert.equal(reloaded.gifts[member.id].theme,3);
 }finally{Date.now=old;db.close()}
});

test('existing D1 state acquires empty anonymous board and persists posts across weeks and reloads',async()=>{
 const db=new LocalD1(),old=Date.now;
 try{
  const repo=new D1Store(db);await repo.load();let d=freshState();
  const member=await authCommand(d,'signup',{nick:'게시판회원',password:'test-pass-4',relationship:'없음',position:'M',appeal:'hello'},{},'ip');
  await command(d,'master','alias',{id:member.id,alias:'별빛',approve:true});d.coins[member.id]=74;delete d.boardPosts;
  await repo.save(d);
  const first=new D1Store(db);d=normalizeState(await first.load());assert.deepEqual(d.boardPosts,[]);assert.equal(d.coins[member.id],74);
  Date.now=()=>Date.parse('2026-12-28T00:00:00+09:00');
  await command(d,member.id,'board-post',{message:'🐟 반가워요!'});await first.save(d);
  Date.now=()=>Date.parse('2027-01-02T00:00:00+09:00');
  const second=new D1Store(db);d=normalizeState(await second.load());assert.equal(d.boardPosts[0].message,'🐟 반가워요!');assert.equal(d.coins[member.id],74);
  await assert.rejects(command(d,member.id,'board-post',{message:'토요일'}),/월요일/);
  await command(d,'master','board-delete',{id:d.boardPosts[0].id});await second.save(d);
  assert.deepEqual((await new D1Store(db).load()).boardPosts,[]);
 }finally{Date.now=old;db.close()}
});

test('game pass price upgrade and redeemed allowance persist atomically across D1 reloads',async()=>{
 const db=new LocalD1(),old=Date.now;
 try{
  const repo=new D1Store(db);await repo.load();let d=freshState();d.users.push({id:'u',nick:'회원',status:'approved',position:'M',alias:'별'});
  d.coinPriceDefaultsVersion=1;delete d.coinPrices.gamepass;d.coinPrices.theme=123;d.coins.u=600;
  Date.now=()=>Date.parse('2026-12-30T13:00:00+09:00');await repo.save(d);
  let next=new D1Store(db);d=normalizeState(await next.load());assert.equal(d.coinPrices.gamepass,300);assert.equal(d.coinPrices.theme,123);
  await command(d,'u','buy',{type:'gamepass',price:300});await next.save(d);
  await command(d,'u','gamepass');db.failAt=1;await assert.rejects(next.save(d),/simulated D1 failure/);
  db.failAt=null;next=new D1Store(db);d=normalizeState(await next.load());assert.equal(d.gifts.u.gamepass,1);assert.equal(d.dailyUsage.u?.soloBonus||0,0);
  await command(d,'u','gamepass');await next.save(d);d=normalizeState(await new D1Store(db).load());
  assert.equal(d.gifts.u.gamepass,0);assert.equal(d.dailyUsage.u.soloBonus,2);assert.equal(d.coins.u,300);
  for(let i=0;i<7;i++)await command(d,'u','solo-start',{game:'number'});
  await assert.rejects(command(d,'u','solo-start',{game:'number'}));
 }finally{Date.now=old;db.close()}
});

test('D1 stores edited message text and original send time across reloads without restarting the edit window',async()=>{
 const db=new LocalD1(),old=Date.now,at=Date.parse('2026-12-17T15:00:00Z');
 try{
  const repo=new D1Store(db);await repo.load();let s=freshState();
  for(const [nick,alias] of [['수정A','달'],['수정B','별']]){
   const u=await authCommand(s,'signup',{nick,password:'1234',position:'M',relationship:'없음',appeal:'hi'},{},nick);
   await command(s,'master','alias',{id:u.id,alias,approve:true});
  }
  const [a,b]=s.users.map(u=>u.id);Date.now=()=>at;
  await command(s,a,'match');await command(s,b,'match');const room=s.rooms[0];
  await command(s,a,'message',{roomId:room.id,message:'원래 내용'});const id=room.messages[0].id;
  await repo.save(s);
  const reloaded=new D1Store(db);s=await reloaded.load();
  Date.now=()=>at+200000;await command(s,a,'message-edit',{roomId:room.id,messageId:id,message:'🐟 수정 내용'});
  await reloaded.save(s);s=await new D1Store(db).load();
  assert.deepEqual(s.rooms[0].messages[0],{id,from:a,text:'🐟 수정 내용',time:at,editedAt:at+200000});
  Date.now=()=>at+300000;
  await assert.rejects(command(s,a,'message-edit',{roomId:room.id,messageId:id,message:'늦은 수정'}),/5분/);
 }finally{Date.now=old;db.close()}
});


test('D1 retains swipe participant reports and admin-only record deletion without deleting the underlying chat',async()=>{
 const db=new LocalD1(),old=Date.now,start=Date.parse('2027-01-07T21:00:00+09:00');
 try{
  const repo=new D1Store(db);await repo.load();let s=freshState();s.swipeStart=start;Date.now=()=>start;
  for(const [id,p] of [['a','T'],['b','T'],['c','B'],['d','B']])s.users.push({id,nick:'가입-'+id,alias:'익명-'+id,status:'approved',position:p,relationship:'없음',appeal:'소개'});
  maintain(s);
  for(const [a,b] of [['a','b'],['b','a'],['c','d'],['d','c']])await command(s,a,'swipe-vote',{start,token:s.swipeRound.cards.find(c=>c.id===b).token,liked:false});
  Date.now=()=>start+12*E.H;maintain(s);assert.equal(s.rooms.length,2);await repo.save(s);
  const reloaded=new D1Store(db);s=normalizeState(await reloaded.load());
  const group=project(s,'master').state.matchGroups.find(g=>g.type==='swipe');assert.equal(group.report.participants.length,4);assert.equal(group.report.matchedCount,4);
  await command(s,'master','match-result-delete',{groupKey:group.key});await reloaded.save(s);
  s=normalizeState(await new D1Store(db).load());maintain(s);
  assert(!project(s,'master').state.matchGroups.some(g=>g.key===group.key));assert.equal(project(s,'master').state.activeMatchCount,2);
  assert.equal(s.rooms.length,2);assert.equal(project(s,'a').state.rooms.length,1);assert(project(s,'a').state.swipe.result.matched);
 }finally{Date.now=old;db.close()}
});

test('D1 persists animal rerolls and full weekly pair exclusion after chat purge and admin log deletion',async()=>{
 const db=new LocalD1(),old=Date.now;
 try{
  const repo=new D1Store(db);await repo.load();let s=freshState();
  s.users=[{id:'a',nick:'실명A',alias:'이전A',status:'approved',position:'M'},{id:'b',nick:'실명B',alias:'이전B',status:'approved',position:'M'}];
  Date.now=()=>Date.parse('2027-01-01T01:00:00+09:00');const r=E.createRoom(s,'a','b');E.endRoom(s,r,Date.now()+10,'나가기');Date.now=()=>Date.parse('2027-01-03T01:00:00+09:00');
  maintain(s);assert(r.purged);await command(s,'master','match-result-delete',{roomId:r.id});await command(s,'master','alias-bulk');await repo.save(s);
  s=normalizeState(await new D1Store(db).load());assert.equal(new Set(s.users.map(x=>E.aliasAnimal(x.alias))).size,2);assert(s.users.every(x=>E.aliasAnimal(x.alias)));
  assert(s.matchLogDeleted[r.id]);assert.equal(E.pairExclusionReason(s,'a','b'),'이번 주 이미 매칭된 상대');
  Date.now=()=>Date.parse('2027-01-04T00:00:00+09:00');assert.equal(E.pairExclusionReason(s,'a','b'),'');
 }finally{Date.now=old;db.close()}
});
