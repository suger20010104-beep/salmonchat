import test from 'node:test';
import assert from 'node:assert/strict';
import {freshState,normalizeState,authCommand,authenticate,digest,command,project,maintain} from '../src/service.js';
import * as E from '../src/engine.js';
const env={MASTER_PASSWORD:'test-only-admin-secret-123',MASTER_NICK:'master'};
async function setup(){let d=freshState();let admin=await authCommand(d,'master-login',{nick:'master',password:env.MASTER_PASSWORD},env,'master-ip');
 const a=await authCommand(d,'signup',{nick:'회원A',password:'pass12345',relationship:'없음',position:'M',appeal:'안녕하세요'},env,'a-ip');
 const b=await authCommand(d,'signup',{nick:'회원B',password:'pass12345',relationship:'없음',position:'M',appeal:'반갑습니다'},env,'b-ip');
 assert.equal(authenticate(d,await digest(admin.token)),'master');assert.equal(authenticate(d,await digest(a.token)),a.id);
 await command(d,'master','alias',{id:a.id,alias:'달빛',approve:true});await command(d,'master','alias',{id:b.id,alias:'별빛',approve:true});
 return {d,a:a.id,b:b.id}}
test('authentication, authorization and private member projections',async()=>{let d=freshState();assert.equal(d.users.length,0);let a=await authCommand(d,'signup',{nick:'one',password:'good-pass-123',relationship:'없음',position:'M',appeal:'hello'},env,'x');assert.equal(E.user(d,a.id).status,'pending');assert.notEqual(E.user(d,a.id).passwordHash,'good-pass-123');
 await assert.rejects(command(d,a.id,'grant',{member:a.id,type:'identity',quantity:99}));await assert.rejects(command(d,a.id,'solo-start',{game:'number'}));await assert.rejects(authCommand(d,'login',{nick:'one',password:'bad-pass'},env,'y'));
 let logged=await authCommand(d,'login',{nick:'one',password:'good-pass-123'},env,'z');assert.equal(logged.id,a.id);assert(!JSON.stringify(project(d,'master')).includes('passwordHash'));assert(!JSON.stringify(project(d,a.id)).includes('passwordSalt'));assert.equal(project(d,null).state.users.length,0);assert(!JSON.stringify(project(d,null)).includes('one'));
 await command(d,'master','alias',{id:a.id,alias:'익명A',approve:true});assert.equal(E.user(d,a.id).status,'approved');await assert.rejects(command(d,a.id,'prices',{theme:1}));await authCommand(d,'logout',{},env,'x',await digest(logged.token));assert.equal(authenticate(d,await digest(logged.token)),null)})
test('chat matching rules, ticket consent, scoped messages, preservation, purchase',async()=>{let {d,a,b}=await setup();const old=Date.now;Date.now=()=>Date.parse('2026-12-17T15:00:00Z');try{
 await command(d,a,'match');await command(d,b,'match');let r=E.active(d,a);assert(r&&r.pair.includes(b));await command(d,a,'message',{message:'테스트 개인 대화',roomId:r.id});assert(project(d,b).state.rooms[0].messages.some(x=>x.text==='테스트 개인 대화'));assert.equal(project(d,'master').state.rooms[0].messages.length,0);assert.equal(project(d,a).state.rooms[0].nicks[b],'');
 await command(d,'master','grant',{member:a,type:'identity',quantity:1});await command(d,a,'identity-request',{roomId:r.id});await command(d,b,'identity-accept',{roomId:r.id});assert.equal(project(d,a).state.rooms[0].nicks[b],'회원B');assert.equal(project(d,b).state.rooms[0].nicks[a],'');
 await command(d,'master','grant',{member:a,type:'extend',quantity:1});await command(d,a,'extend-request',{roomId:r.id});await command(d,b,'extend-accept',{roomId:r.id});assert.equal(r.expires-r.started,48*E.H);
 await command(d,a,'leave',{roomId:r.id});await command(d,a,'save-room',{id:r.id});assert.equal(d.saves[a].length,1);Date.now=()=>r.ended+12*E.H+1;maintain(d,a);assert(r.purged&&r.messages.length===0);assert(d.saves[a][0].messages.length>0);assert.equal(project(d,b).state.saves[b].length,0);
 E.coinChange(d,a,500,'test');await command(d,a,'buy',{type:'theme',price:80});assert.equal(E.coinBalance(d,a),420);assert.equal(E.countGift(d,a,'theme'),1);await assert.rejects(command(d,a,'buy',{type:'font',price:1}));await command(d,a,'theme',{theme:{background:'#080808',panel:'#151515',accent:'#ff80ba',text:'#ffffff'}});assert.equal(E.countGift(d,a,'theme'),0)
 }finally{Date.now=old}})
test('Saturday matching only equal answers, priority and designated validation',async()=>{let {d,a,b}=await setup();const old=Date.now;Date.now=()=>Date.parse('2026-12-18T15:00:00Z');try{await command(d,'master','question',{text:'오늘은?',options:['가','나','다']});await assert.rejects(command(d,a,'match'));let q=d.saturdayQuestion.id,date=E.nextSaturdayDate(d);await command(d,a,'answer',{question:q,date,choice:0});await command(d,b,'answer',{question:q,date,choice:1});assert.equal(d.queue.length,2);assert.equal(d.rooms.length,0);await command(d,'master','grant',{member:a,type:'designated',quantity:1});await assert.rejects(command(d,a,'designate',{id:b}));assert.equal(E.countGift(d,a,'designated'),1);await command(d,'master','question',{text:'다른 질문',options:['1','2','3']});q=d.saturdayQuestion.id;await command(d,a,'answer',{question:q,date,choice:2});await command(d,a,'cancel-match');await command(d,b,'answer',{question:q,date,choice:2});await command(d,a,'designate',{id:b});assert(E.active(d,a));assert.equal(E.countGift(d,a,'designated'),0)}finally{Date.now=old}})
test('server-side solo starts and validated moves, hidden cards and no claimed rewards',async()=>{let {d,a}=await setup();await command(d,a,'solo-start',{game:'blocks'});let g=d.solos[a].g;assert.equal(g.piece.cells.length,4);let p=project(d,a).solo.g;assert.equal(p.rng,undefined);assert.equal(p.bag,undefined);await command(d,a,'solo-action',{game:'blocks',roundId:g.roundId,action:'hold'});assert(g.holdUsed);await assert.rejects(command(d,a,'solo-action',{game:'blocks',roundId:'fake',action:'drop'}));
 await command(d,a,'solo-start',{game:'number'});g=d.solos[a].g;assert.equal(g.board.flat().filter(Boolean).length,2);await command(d,a,'solo-action',{game:'number',roundId:g.roundId,action:'left',score:10000});assert(g.score<10000);
 await command(d,a,'solo-start',{game:'spider',level:4});g=d.solos[a].g;p=project(d,a).solo.g;assert.equal(p.columns[0][0].rank,undefined);assert.equal(p.stock[0].rank,undefined);await command(d,a,'solo-action',{game:'spider',roundId:g.roundId,action:'deal'});assert.equal(g.stock.length,40);
 await command(d,a,'solo-start',{game:'omok',level:1});g=d.solos[a].g;await command(d,a,'solo-action',{game:'omok',roundId:g.roundId,action:'place',row:7,col:7});assert.equal(g.moves.length,2);await assert.rejects(command(d,a,'solo-action',{game:'omok',roundId:g.roundId,action:'place',row:7,col:7}));await command(d,a,'solo-action',{game:'omok',roundId:g.roundId,action:'finish',won:true});assert.equal(E.coinBalance(d,a),0)})
test('two accounts play online omok and only winner receives 30 coins; rematch blocks',async()=>{let {d,a,b}=await setup();await command(d,a,'pvp-join',{game:'omok'});await command(d,b,'pvp-join',{game:'omok'});let m=E.pvpActiveMatch(d.pvp,a);assert(m);assert.equal(project(d,b).pvp.matches[0].id,m.id);await assert.rejects(command(d,b,'pvp-omok',{match:m.id,row:7,col:0}));
 for(let i=0;i<5;i++){await command(d,a,'pvp-omok',{match:m.id,row:7,col:i});if(i<4)await command(d,b,'pvp-omok',{match:m.id,row:6,col:i})}assert.equal(m.winner,a);maintain(d,a);maintain(d,b);assert.equal(E.coinBalance(d,a),30);assert.equal(E.coinBalance(d,b),0);
 await command(d,a,'pvp-join',{game:'blocks'});await command(d,b,'pvp-join',{game:'blocks'});m=E.pvpActiveMatch(d.pvp,a);assert.equal(m.boards[a].piece.kind,m.boards[b].piece.kind);await command(d,a,'pvp-block',{match:m.id,action:'hold'});assert(m.boards[a].holdUsed&&!m.boards[b].holdUsed);await command(d,b,'pvp-leave');maintain(d,a);assert.equal(E.coinBalance(d,a),60);assert.equal(E.coinBalance(d,b),0)})


test('same account works on another device after storage reload; logout is isolated',async()=>{
 let d=freshState();const mobile=await authCommand(d,'signup',{nick:'기기공유',password:'portable-pass-123',relationship:'없음',position:'M',appeal:'안녕'},env,'mobile-ip');
 await command(d,'master','alias',{id:mobile.id,alias:'연어',approve:true});
 await command(d,'master','grant',{member:mobile.id,type:'extend',quantity:2});
 E.coinChange(d,mobile.id,120,'test');
 await command(d,mobile.id,'profile',{relationship:'없음',position:'M',appeal:'모바일에서 수정'});
 // Simulate durable storage serialization, restart and a second device without cookies.
 d=normalizeState(JSON.parse(JSON.stringify(d)));
 const pc=await authCommand(d,'login',{nick:'기기공유',password:'portable-pass-123'},env,'pc-ip');
 const mHash=await digest(mobile.token),pHash=await digest(pc.token);
 assert.notEqual(mobile.token,pc.token);
 assert.equal(authenticate(d,mHash),pc.id);assert.equal(authenticate(d,pHash),mobile.id);
 assert.equal(project(d,pc.id).state.users[0].alias,'연어');
 assert.equal(project(d,pc.id).state.users[0].appeal,'모바일에서 수정');
 assert.equal(E.coinBalance(d,pc.id),120);assert.equal(E.countGift(d,pc.id,'extend'),2);
 await command(d,pc.id,'solo-start',{game:'number'});
 await authCommand(d,'logout',{},env,'mobile-ip',mHash);
 assert.equal(authenticate(d,mHash),null);assert.equal(authenticate(d,pHash),pc.id);
 assert.equal(d.solos[pc.id].g.status,'playing');
 const another=await authCommand(d,'login',{nick:'기기공유',password:'portable-pass-123'},env,'third-device');
 assert.equal(another.id,pc.id);assert.equal(E.coinBalance(d,another.id),120);
 await command(d,'master','password',{id:pc.id,password:'new-portable-pass'});
 assert.equal(authenticate(d,pHash),null);assert.equal(authenticate(d,await digest(another.token)),null);
 await assert.rejects(authCommand(d,'login',{nick:'기기공유',password:'portable-pass-123'},env,'fourth-device'));
 assert.equal((await authCommand(d,'login',{nick:'기기공유',password:'new-portable-pass'},env,'fourth-device')).id,pc.id);
});

const kst=s=>Date.parse(s+'+09:00');
test('KST weekly schedule boundaries and next alarm wake-up',()=>{
 const samples=[
  ['2026-12-17T20:59:59','closed'],['2026-12-17T21:00:00','pre'],
  ['2026-12-17T23:59:59','pre'],['2026-12-18T00:00:00','live'],['2026-12-18T08:59:59','live'],
  ['2026-12-18T09:00:00','closed'],['2026-12-18T20:59:59','closed'],
  ['2026-12-18T21:00:00','pre'],['2026-12-19T00:00:00','live'],['2026-12-19T09:00:00','closed'],
  ['2026-12-19T21:00:00','pre'],['2026-12-20T00:00:00','live'],['2026-12-20T09:00:00','closed'],
  ['2026-12-20T21:00:00','closed'],['2026-12-21T00:00:00','closed']
 ];
 for(const [when,phase] of samples)assert.equal(E.matchWindow(kst(when)).phase,phase,when);
 assert.equal(E.nextMatchBoundary(kst('2026-12-17T21:00:00')),kst('2026-12-18T00:00:00'));
 assert.equal(E.nextMatchBoundary(kst('2026-12-18T00:00:00')),kst('2026-12-18T09:00:00'));
 assert.equal(E.nextMatchBoundary(kst('2026-12-18T09:00:00')),kst('2026-12-18T21:00:00'));
 assert.equal(E.nextMatchBoundary(kst('2026-12-20T09:00:00')),kst('2026-12-24T21:00:00'));
});

async function extraMember(d,n){
 const x=await authCommand(d,'signup',{nick:'추가'+n,password:'pass12345',relationship:'없음',position:'M',appeal:'안녕'},env,'extra-'+n);
 await command(d,'master','alias',{id:x.id,alias:'별'+n,approve:true});return x.id
}
test('Thursday pre-registration is durable; midnight offline batch, live leftovers and cutoff',async()=>{
 let {d,a,b}=await setup();const c=await extraMember(d,1),e=await extraMember(d,2),f=await extraMember(d,3),original=Date.now;
 try{
  Date.now=()=>kst('2026-12-17T20:59:59');await assert.rejects(command(d,a,'match'));
  Date.now=()=>kst('2026-12-17T21:00:00');await command(d,a,'match');await command(d,b,'match');await command(d,c,'match');await command(d,c,'match');
  assert.equal(d.queue.length,3);assert.equal(d.rooms.length,0);assert(d.queueBatchPending);
  assert.equal(d.queueSlot,kst('2026-12-18T00:00:00'));assert.equal(project(d,a).state.queueSlot,d.queueSlot);
  await command(d,c,'cancel-match');assert.equal(d.queue.length,2);await command(d,c,'match');
  // Simulates the Durable Object sleeping and waking with no authenticated users online.
  d=normalizeState(JSON.parse(JSON.stringify(d)));
  Date.now=()=>kst('2026-12-17T23:59:59');maintain(d);assert.equal(d.rooms.length,0);
  Date.now=()=>kst('2026-12-18T00:00:03');maintain(d);assert.equal(d.rooms.length,1);assert.equal(d.rooms[0].started,kst('2026-12-18T00:00:03'));assert.equal(d.rooms[0].matchMode,'scheduled');assert.equal(d.rooms[0].expires,kst('2026-12-19T00:00:03'));
  assert.equal(d.queue.length,1);let remaining=d.queue[0];maintain(d);assert.equal(d.rooms.length,1);
  Date.now=()=>kst('2026-12-18T00:30:00');await command(d,e,'match');assert.equal(d.rooms.length,2);assert(E.active(d,remaining).pair.includes(e));assert.equal(E.active(d,e).started,Date.now());assert.equal(E.active(d,e).matchMode,'live');
  Date.now=()=>kst('2026-12-18T08:59:59');await command(d,f,'match');assert(d.queue.includes(f));
  Date.now=()=>kst('2026-12-18T09:00:00');maintain(d);assert.equal(d.queue.length,0);assert.equal(d.queueSlot,null);await assert.rejects(command(d,f,'match'));assert(E.active(d,e));
  Date.now=()=>kst('2026-12-18T21:00:00');maintain(d);assert.equal(d.queue.length,0);
 }finally{Date.now=original}
});
test('Friday evening question and next-day reservations while prior chat expires at midnight; Sunday normal matching',async()=>{
 let {d,a,b}=await setup();const c=await extraMember(d,4),e=await extraMember(d,5),f=await extraMember(d,6),original=Date.now;
 try{
  Date.now=()=>kst('2026-12-18T00:00:00');await command(d,a,'match');await command(d,b,'match');let friday=E.active(d,a);assert(friday);
  await command(d,'master','question',{text:'어떤 대화?',options:['A','B','C']});let q=d.saturdayQuestion.id;
  Date.now=()=>kst('2026-12-18T20:59:59');assert(!E.isSaturday(d));await assert.rejects(command(d,a,'answer',{question:q,date:'2026-12-19',choice:0}));
  Date.now=()=>kst('2026-12-18T21:00:00');assert(E.isSaturday(d));assert.equal(E.nextSaturdayDate(d),'2026-12-19');
  await assert.rejects(command(d,f,'match'));for(const [id,choice] of [[a,0],[b,1],[c,0],[e,1]]){await command(d,id,'answer',{question:q,date:'2026-12-19',choice})}
  assert.equal(d.queue.length,4);assert.equal(d.rooms.length,1);
  Date.now=()=>kst('2026-12-19T00:00:00');maintain(d);assert.equal(friday.ended,Date.now());assert.equal(d.rooms.length,3);assert(E.active(d,a).pair.includes(c));assert(E.active(d,b).pair.includes(e));assert.equal(E.active(d,a).saturday.choice,0);assert.equal(E.active(d,b).saturday.choice,1);assert.equal(d.queue.length,0);
  Date.now=()=>kst('2026-12-19T21:00:00');assert(!E.isSaturday(d));for(const id of [a,b,c,e])await command(d,id,'match');assert.equal(d.queue.length,4);
  Date.now=()=>kst('2026-12-20T00:00:00');maintain(d);assert.equal(d.rooms.filter(r=>!r.ended).length,2);assert(d.rooms.filter(r=>!r.ended).every(r=>!r.saturday));
 }finally{Date.now=original}
});
test('daily slots overlap even with extended chats; Friday, Saturday and Sunday room timers remain independent',async()=>{
 let {d,a,b}=await setup(),c=await extraMember(d,20),e=await extraMember(d,21),f=await extraMember(d,22),original=Date.now;
 try{
  Date.now=()=>kst('2026-12-18T08:00:00');await command(d,a,'match');await command(d,b,'match');const friday=E.active(d,a);
  await command(d,'master','question',{text:'질문?',options:['A','B','C']});
  Date.now=()=>kst('2026-12-18T21:00:00');
  for(const [id,choice] of [[a,0],[c,0],[b,1],[e,1]]){await command(d,id,'answer',{question:d.saturdayQuestion.id,date:'2026-12-19',choice})}
  await command(d,'master','grant',{member:a,type:'extend',quantity:1});await command(d,a,'extend-request',{roomId:friday.id});await command(d,b,'extend-accept',{roomId:friday.id});maintain(d);
  assert(friday.extended);assert.equal(d.queue.length,4);
  Date.now=()=>kst('2026-12-19T00:00:05');maintain(d);const saturday=E.activeInSlot(d,a,kst('2026-12-19T00:00:00'));
  assert(saturday.pair.includes(c));assert.equal(E.activeRooms(d,a).length,2);assert.equal(friday.ended,null);
  assert.equal(saturday.expires,saturday.started+24*E.H);assert.equal(saturday.saturday.choice,0);
  await assert.rejects(command(d,a,'match')); // same slot already active
  await command(d,a,'message',{roomId:friday.id,message:'금요일 방 계속'});await command(d,a,'message',{roomId:saturday.id,message:'토요일 새 방'});
  Date.now=()=>kst('2026-12-19T21:00:00');await command(d,a,'match');await command(d,f,'match');assert.equal(d.queue.length,2);
  Date.now=()=>kst('2026-12-20T00:00:00');maintain(d);const sunday=E.activeInSlot(d,a,kst('2026-12-20T00:00:00'));
  assert(sunday.pair.includes(f));assert.equal(E.activeRooms(d,a).length,3);assert.equal(friday.ended,null);assert.equal(saturday.ended,null);
  assert.equal(sunday.saturday,undefined);assert.equal(sunday.expires,sunday.started+24*E.H);
  await command(d,a,'message',{roomId:sunday.id,message:'일요일 새 방'});await assert.rejects(command(d,a,'match'));
  Date.now=()=>saturday.expires;maintain(d);assert.equal(saturday.ended,saturday.expires);assert.equal(E.activeRooms(d,a).length,2);
  Date.now=()=>friday.expires;maintain(d);assert.equal(friday.ended,friday.expires);assert.equal(E.activeRooms(d,a).length,1);
  assert.equal(E.active(d,a).id,sunday.id);await command(d,a,'message',{roomId:sunday.id,message:'일요일 대화 계속'});
 }finally{Date.now=original}
});
test('ordinary unextended Friday chat does not delay a Saturday connection to a third member',async()=>{
 let {d,a,b}=await setup(),c=await extraMember(d,23),original=Date.now;
 try{
  Date.now=()=>kst('2026-12-18T06:00:00');await command(d,a,'match');await command(d,b,'match');const friday=E.active(d,a);
  await command(d,'master','question',{text:'질문?',options:['A','B','C']});
  Date.now=()=>kst('2026-12-19T00:15:00');
  let waiting=await command(d,a,'answer',{question:d.saturdayQuestion.id,date:'2026-12-19',choice:0});assert.equal(waiting.goto,undefined);assert(d.queue.includes(a));
  let connected=await command(d,c,'answer',{question:d.saturdayQuestion.id,date:'2026-12-19',choice:0});assert.equal(connected.goto,'chat');const saturday=E.activeInSlot(d,a,kst('2026-12-19T00:00:00'));
  assert(saturday.pair.includes(c));assert.equal(friday.ended,null);assert(!friday.extended);assert.equal(E.activeRooms(d,a).length,2);
 }finally{Date.now=original}
});
test('pre-registration blocks instant designation; priority remains a master-only immediate exception',async()=>{
 let {d,a,b}=await setup();const original=Date.now;
 try{
  Date.now=()=>kst('2026-12-17T21:00:00');await command(d,'master','grant',{member:a,type:'designated',quantity:1});
  await assert.rejects(command(d,a,'designate',{id:b}));assert.equal(E.countGift(d,a,'designated'),1);
  await command(d,b,'match');await command(d,'master','grant',{member:a,type:'priority',quantity:1});await command(d,a,'priority');
  let req=E.pendingPriority(d,a);await command(d,'master','priority-pair',{request:req.id,id:b});
  assert.equal(d.rooms[0].kind,'priority');assert.equal(d.rooms[0].started,Date.now());assert.equal(d.queue.length,0);
 }finally{Date.now=original}
});

test('Sunday chats keep their own exact deadline on Monday and Tuesday, not the weekend cutoff',async()=>{
 const {d,a,b}=await setup(),c=await extraMember(d,7),e=await extraMember(d,8),original=Date.now;
 try{
  Date.now=()=>kst('2026-12-20T08:15:30');
  await command(d,a,'match');await command(d,b,'match');await command(d,c,'match');await command(d,e,'match');
  let normal=E.active(d,a),long=E.active(d,c);assert.equal(normal.started,Date.now());assert.equal(normal.expires,kst('2026-12-21T08:15:30'));
  await command(d,'master','grant',{member:c,type:'extend',quantity:1});
  Date.now=()=>kst('2026-12-20T21:00:00');maintain(d);assert.equal(E.matchWindow().phase,'closed');
  await command(d,a,'message',{roomId:normal.id,message:'일요일 저녁 대화'});
  await command(d,c,'extend-request',{roomId:long.id});
  Date.now=()=>kst('2026-12-21T08:15:29');maintain(d);
  await command(d,b,'message',{roomId:normal.id,message:'월요일에도 대화'});
  await command(d,e,'extend-accept',{roomId:long.id});assert.equal(long.expires,kst('2026-12-22T08:15:30'));assert(long.extended);
  Date.now=()=>normal.expires;await assert.rejects(command(d,a,'message',{roomId:normal.id,message:'시간이 끝난 메시지'}));
  maintain(d);assert.equal(normal.ended,normal.expires);assert.equal(E.active(d,a),undefined);
  assert.equal(E.active(d,c),long);await command(d,e,'message',{roomId:long.id,message:'연장 대화 계속'});
  // Weekday features remain usable independent of the chat or matching hours.
  await command(d,a,'profile',{relationship:'없음',position:'M',appeal:'월요일 수정'});
  await command(d,a,'solo-start',{game:'number'});assert.equal(d.solos[a].g.status,'playing');
  await assert.rejects(command(d,a,'match'));
  Date.now=()=>normal.expires+12*E.H;maintain(d);assert(normal.purged);
  Date.now=()=>long.expires-1;await command(d,c,'message',{roomId:long.id,message:'화요일 마지막 메시지'});
  Date.now=()=>long.expires;await assert.rejects(command(d,c,'message',{roomId:long.id,message:'48시간 이후'}));maintain(d);assert.equal(long.ended,long.expires);
  await command(d,c,'save-room',{id:long.id});assert.equal(d.saves[c].length,1);
 }finally{Date.now=original}
});

test('full 24 hours for delayed midnight batch; same pair waits until the next Korean calendar week',async()=>{
 const {d,a,b}=await setup(),original=Date.now;
 try{
  Date.now=()=>kst('2026-12-17T21:00:00');await command(d,a,'match');await command(d,b,'match');
  Date.now=()=>kst('2026-12-18T00:00:07');maintain(d);let old=E.active(d,a);assert.equal(old.started,Date.now());assert.equal(old.expires,old.started+24*E.H);
  await command(d,'master','question',{text:'질문?',options:['A','B','C']});
  Date.now=()=>kst('2026-12-18T21:00:00');for(const id of [a,b]){await command(d,id,'answer',{question:d.saturdayQuestion.id,date:'2026-12-19',choice:0})}
  Date.now=()=>kst('2026-12-19T00:00:00');maintain(d);assert.equal(d.rooms.length,1);assert.equal(d.queue.length,2);assert.equal(E.active(d,a),old);
  Date.now=()=>old.expires;maintain(d);assert(!E.active(d,a));assert.equal(d.rooms.length,1);assert.equal(d.queue.length,2);
  Date.now=()=>kst('2026-12-20T00:00:00');maintain(d);await command(d,a,'match');await command(d,b,'match');assert.equal(d.rooms.length,1);assert.equal(d.queue.length,2);
  Date.now=()=>kst('2026-12-21T00:00:00');maintain(d);assert.equal(E.pairExclusionReason(d,a,b),'');assert.equal(d.queue.length,0);
  Date.now=()=>kst('2026-12-25T00:00:00');await command(d,a,'match');await command(d,b,'match');let fresh=E.active(d,a);assert.notEqual(fresh.id,old.id);assert.equal(fresh.started,Date.now());assert.equal(fresh.expires,Date.now()+24*E.H);
  await assert.rejects(command(d,a,'message',{roomId:old.id,message:'이전 상대에게 쓴 메시지'}));
  await assert.rejects(command(d,a,'leave',{roomId:old.id}));
  await command(d,a,'message',{roomId:fresh.id,message:'새 대화'});assert.equal(fresh.messages.at(-1).text,'새 대화');
 }finally{Date.now=original}
});

test('five total solo starts and a separate five paired PvP starts, with no queue-cancel charge',async()=>{
 const {d,a,b}=await setup(),original=Date.now;
 try{
  Date.now=()=>kst('2026-12-21T12:00:00');
  await assert.rejects(command(d,a,'solo-start',{game:'omok',level:99}));assert.equal(E.dailyUsage(d,a).solo,0);
  const games=['blocks','number','spider','omok','blocks'];
  for(const game of games){await command(d,a,'solo-start',{game,level:1});const s=d.solos[a];await command(d,a,'solo-action',{game,roundId:s.g.roundId,action:'finish'})}
  assert.equal(E.dailyUsage(d,a).solo,5);await assert.rejects(command(d,a,'solo-start',{game:'number'}));
  assert.equal(E.dailyUsage(d,a).pvp,0);
  await command(d,a,'pvp-join',{game:'omok'});assert.equal(E.dailyUsage(d,a).pvp,0);
  await command(d,a,'pvp-cancel');assert.equal(E.dailyUsage(d,a).pvp,0);
  for(let i=0;i<5;i++){
   const game=i%2?'blocks':'omok';await command(d,a,'pvp-join',{game});assert.equal(E.dailyUsage(d,a).pvp,i);
   await command(d,b,'pvp-join',{game});assert(E.pvpActiveMatch(d.pvp,a));assert.equal(E.dailyUsage(d,a).pvp,i+1);assert.equal(E.dailyUsage(d,b).pvp,i+1);
   await command(d,a,'pvp-leave');maintain(d);
  }
  await assert.rejects(command(d,a,'pvp-join',{game:'omok'}));await assert.rejects(command(d,b,'pvp-join',{game:'blocks'}));
  assert.equal(E.dailyUsage(d,a).solo,5);assert.equal(E.dailyUsage(d,b).solo,0);
  assert.equal(E.coinBalance(d,b),150);
  const own=project(d,a).state.dailyUsage;assert.deepEqual(Object.keys(own),[a]);assert.equal(own[a].pvp,5);
  // Snapshot persistence preserves counters; midnight KST resets both.
  const restored=normalizeState(JSON.parse(JSON.stringify(d)));assert.equal(E.dailyUsage(restored,a).pvp,5);
  Date.now=()=>kst('2026-12-22T00:00:00');
  assert.equal(E.dailyUsage(restored,a).pvp,0);assert.equal(E.dailyUsage(restored,a).solo,0);
  await command(restored,a,'solo-start',{game:'number'});assert.equal(E.dailyUsage(restored,a).solo,1);
  await command(restored,a,'pvp-join',{game:'omok'});await command(restored,b,'pvp-join',{game:'omok'});assert.equal(E.dailyUsage(restored,a).pvp,1);
 }finally{Date.now=original}
});

test('attendance grants exactly 10 per Korean day on button command, survives reconnect, resets at midnight',async()=>{
 let {d,a,b}=await setup();const original=Date.now;
 try{
  Date.now=()=>kst('2026-12-21T23:59:59');assert.equal(E.coinBalance(d,a),0);
  await command(d,a,'attendance');assert.equal(E.coinBalance(d,a),10);assert(E.dailyUsage(d,a).attended);
  await assert.rejects(command(d,a,'attendance'));assert.equal(E.coinBalance(d,a),10);assert.equal(E.dailyUsage(d,b).attended,false);assert.equal(E.coinBalance(d,b),0);
  d=normalizeState(JSON.parse(JSON.stringify(d)));await assert.rejects(command(d,a,'attendance'));
  Date.now=()=>kst('2026-12-22T00:00:00');assert.equal(E.dailyUsage(d,a).attended,false);
  await command(d,a,'attendance');assert.equal(E.coinBalance(d,a),20);assert(E.dailyUsage(d,a).attended);
  await command(d,b,'attendance');assert.equal(E.coinBalance(d,b),10);
 }finally{Date.now=original}
});

test('2048 tile bonus adds 50 once per completed number round; existing score rewards unchanged',async()=>{
 const game=E.MINI_GAMES.find(g=>g.id==='number');
 assert.equal(E.gameMaxReward(game),160);
 assert.equal(E.calculateGameReward('number',{score:10000,highest:1024}),110);
 assert.equal(E.calculateGameReward('number',{score:3000,highest:2048}),60);
 assert.equal(E.calculateGameReward('number',{score:10000,highest:4096}),160);
 assert.equal(E.calculateGameReward('blocks',{lines:100}),110);
 const {d,a}=await setup();
 await command(d,a,'solo-start',{game:'number'});const g=d.solos[a].g;
 // Seed a near-goal server board, then perform the real merge through the same service command.
 g.board=Array.from({length:5},()=>Array(5).fill(0));g.board[0][0]=1024;g.board[0][1]=1024;g.highest=1024;g.score=10000;
 await command(d,a,'solo-action',{game:'number',roundId:g.roundId,action:'left'});
 assert.equal(g.highest,2048);assert.equal(E.coinBalance(d,a),0);
 await command(d,a,'solo-action',{game:'number',roundId:g.roundId,action:'finish'});
 assert.equal(g.settlement.coins,160);assert.equal(g.settlement.bonusCoins,50);assert.equal(E.coinBalance(d,a),160);
 assert.equal(d.miniGameResults.at(-1).highest,2048);assert.equal(d.miniGameResults.at(-1).bonusCoins,50);
 await command(d,a,'solo-action',{game:'number',roundId:g.roundId,action:'finish'});assert.equal(E.coinBalance(d,a),160);
 await command(d,a,'solo-start',{game:'number'});const second=d.solos[a].g;
 await command(d,a,'solo-action',{game:'number',roundId:second.roundId,action:'finish',highest:2048,score:10000});
 assert.equal(second.settlement.bonusCoins,0);assert.equal(second.settlement.coins,0);assert.equal(E.coinBalance(d,a),160);
});

test('four-character passwords and single-character/emoji nicknames work across signup, login, approval and reset',async()=>{
 const d=freshState(),env={MASTER_NICK:'master',MASTER_PASSWORD:'8351'},bio={relationship:'없음',position:'M',appeal:'안녕'};
 await assert.rejects(authCommand(d,'master-login',{nick:'master',password:'123'}, {...env,MASTER_PASSWORD:'123'},'master-invalid'),/4자 이상/);
 const admin=await authCommand(d,'master-login',{nick:'master',password:'8351'},env,'master-good');
 assert.equal(authenticate(d,await digest(admin.token)),'master');
 await assert.rejects(authCommand(d,'signup',{nick:'연',password:'123',...bio},env,'wrong-length'),/4~80자/);
 await assert.rejects(authCommand(d,'signup',{nick:' ',password:'1234',...bio},env,'blank-nick'));
 const a=await authCommand(d,'signup',{nick:'연',password:'4821',...bio},env,'member-a');
 const b=await authCommand(d,'signup',{nick:'👩🏽‍🚀',password:'abcd',...bio},env,'member-b');
 await assert.rejects(authCommand(d,'signup',{nick:'👩🏽‍🚀',password:'1234',...bio},env,'duplicate'));
 await command(d,'master','alias',{id:a.id,alias:'🐟',approve:true});
 await command(d,'master','alias',{id:b.id,alias:'달',approve:true});
 assert.equal(project(d,a.id).state.users[0].alias,'🐟');
 await assert.rejects(command(d,a.id,'password',{old:'4821',password:'123'}),/4~80자/);
 await command(d,a.id,'password',{old:'4821',password:'4822'});
 await command(d,'master','password',{id:b.id,password:'4682'});
 const restored=normalizeState(JSON.parse(JSON.stringify(d)));
 for(const [account,nick,password] of [[a,'연','4822'],[b,'👩🏽‍🚀','4682']]){
   const login=await authCommand(restored,'login',{nick,password},env,'fresh-device-'+account.id);
   assert.equal(login.id,account.id)
 }
});

test('designated and priority items can add rooms for busy targets only; all chat operations are room-scoped',async()=>{
 let {d,a,b}=await setup(),c=await extraMember(d,1),e=await extraMember(d,2),f=await extraMember(d,3),old=Date.now;
 try{
  Date.now=()=>kst('2026-12-18T01:00:00');
  await command(d,a,'match');await command(d,b,'match');
  let original=E.active(d,a);
  await command(d,'master','grant',{member:c,type:'designated',quantity:2});
  await command(d,'master','grant',{member:c,type:'priority',quantity:1});
  assert(project(d,c).state.users.find(x=>x.id===a).busy);
  await command(d,c,'designate',{id:a});
  let added=E.active(d,c);
  assert.notEqual(added.id,original.id);assert.equal(E.activeRooms(d,a).length,2);assert.equal(original.ended,null);
  assert.equal(E.countGift(d,c,'designated'),1);
  // Only a free requester can initiate new item matches, and failed uses do not charge.
  await assert.rejects(command(d,c,'designate',{id:b}));await assert.rejects(command(d,c,'priority'));
  assert.equal(E.countGift(d,c,'designated'),1);assert.equal(E.countGift(d,c,'priority'),1);
  await command(d,'master','grant',{member:e,type:'priority',quantity:1});await command(d,e,'priority');
  let req=E.pendingPriority(d,e);await command(d,'master','priority-pair',{request:req.id,id:a});
  let priority=E.active(d,e);
  assert.equal(E.activeRooms(d,a).length,3);assert.equal(priority.kind,'priority');assert.equal(original.ended,null);assert.equal(added.ended,null);
  assert.equal(E.countGift(d,e,'priority'),0);assert(!E.pendingPriority(d,e));
  // Ordinary random matching cannot add a room for an already connected member.
  await assert.rejects(command(d,a,'match'));await command(d,f,'match');assert(!E.active(d,f));
  // Only room participants can send or operate tickets, even if they already have another active room.
  await command(d,a,'message',{roomId:original.id,message:'방 하나'});
  await command(d,a,'message',{roomId:added.id,message:'방 둘'});
  assert(!project(d,b).state.rooms.some(r=>r.id===added.id));
  assert(!project(d,c).state.rooms.some(r=>r.id===original.id));
  await assert.rejects(command(d,b,'message',{roomId:added.id,message:'wrong room'}));
  assert(!original.messages.some(m=>m.text==='방 둘'));assert(added.messages.some(m=>m.text==='방 둘'));
  await command(d,'master','grant',{member:a,type:'identity',quantity:1});
  await command(d,a,'identity-request',{roomId:added.id});
  await assert.rejects(command(d,b,'identity-accept',{roomId:added.id}));
  await command(d,c,'identity-accept',{roomId:added.id});
  assert(E.hasIdentityAccess(added,a));assert(!E.hasIdentityAccess(original,a));assert(!E.hasIdentityAccess(priority,a));
  await command(d,'master','grant',{member:a,type:'extend',quantity:1});await command(d,a,'extend-request',{roomId:priority.id});
  await command(d,e,'extend-accept',{roomId:priority.id});
  assert.equal(priority.expires,priority.started+48*E.H);assert.equal(original.expires,original.started+24*E.H);
  await command(d,'master','alias',{id:a,alias:'새연어'});
  for(const r of E.activeRooms(d,a))assert.equal(r.aliases[a],'새연어');
  let result=await command(d,a,'leave',{roomId:added.id});assert.equal(result.goto,'chat');assert(added.ended);assert(!original.ended&&!priority.ended);
  await assert.rejects(command(d,a,'message',{roomId:added.id,message:'closed'}));
  await command(d,a,'save-room',{id:added.id});assert.equal(d.saves[a][0].id,added.id);
  Date.now=()=>kst('2026-12-18T21:00:00');await command(d,'master','question',{text:'질문',options:['A','B','C']});await command(d,a,'answer',{question:d.saturdayQuestion.id,date:'2026-12-19',choice:0});assert(E.canQueue(d,a)); // another date is eligible even while extended
  await command(d,'master','delete',{id:a});assert(original.ended&&priority.ended);assert.equal(E.activeRooms(d,a).length,0);
 }finally{Date.now=old}
});

test('busy targets must still meet position and Saturday answer requirements for both item types',async()=>{
 const {d,a,b}=await setup(),c=await extraMember(d,1),e=await extraMember(d,2),old=Date.now;
 try{
  Date.now=()=>kst('2026-12-19T01:00:00');
  E.user(d,a).position='T';E.user(d,b).position='B';E.user(d,c).position='T';
  await command(d,'master','question',{text:'질문',options:['하나','둘','셋']});
  const question=d.saturdayQuestion.id,date=E.nextSaturdayDate(d);
  for(const id of [a,b,c])await command(d,id,'answer',{question,date,choice:0});
  await command(d,e,'answer',{question,date,choice:1});
  const room=E.active(d,a);
  for(const id of [c,e]){await command(d,'master','grant',{member:id,type:'designated',quantity:1});await assert.rejects(command(d,id,'designate',{id:a}));assert.equal(E.countGift(d,id,'designated'),1);await command(d,'master','grant',{member:id,type:'priority',quantity:1});await command(d,id,'priority');let req=E.pendingPriority(d,id);await assert.rejects(command(d,'master','priority-pair',{request:req.id,id:a}));assert(E.pendingPriority(d,id));}
  assert.equal(E.activeRooms(d,a).length,1);assert.equal(room.ended,null);
 }finally{Date.now=old}
});

test('chat peer profile includes only whitelisted bio fields for each live room and never persists them in archives',async()=>{
 const {d,a,b}=await setup(),c=await extraMember(d,31),other=await extraMember(d,32),old=Date.now;
 try{
  Date.now=()=>kst('2026-12-18T03:00:00');
  await command(d,b,'profile',{relationship:'있음',position:'BM',appeal:'별을 좋아해요'});
  await command(d,c,'profile',{relationship:'없음',position:'TM',appeal:'책 읽는 걸 좋아해요'});
  await command(d,a,'match');await command(d,b,'match');const first=E.active(d,a);
  await command(d,'master','grant',{member:c,type:'designated',quantity:1});
  await command(d,c,'designate',{id:a});const second=E.active(d,c);
  const ownView=()=>project(d,a).state.rooms;
  assert.deepEqual(ownView().find(r=>r.id===first.id).peerProfile,{relationship:'있음',position:'BM',appeal:'별을 좋아해요'});
  assert.deepEqual(ownView().find(r=>r.id===second.id).peerProfile,{relationship:'없음',position:'TM',appeal:'책 읽는 걸 좋아해요'});
  assert.equal(ownView().find(r=>r.id===first.id).nicks[b],'');
  assert.deepEqual(project(d,b).state.rooms[0].peerProfile,{relationship:'없음',position:'M',appeal:'안녕하세요'});
  assert.equal(project(d,b).state.rooms.length,1);
  assert.equal(project(d,other).state.rooms.length,0);
  assert(!JSON.stringify(project(d,other)).includes('별을 좋아해요'));
  assert.equal(project(d,null).state.rooms.length,0);
  assert(!('peerProfile' in first)&&!('peerProfile' in second));
  assert(project(d,'master').state.rooms.every(r=>!('peerProfile' in r)));
  // Bio edits are available from the next polling response without exposing nicknames.
  await command(d,b,'profile',{relationship:'없음',position:'T',appeal:'바뀐 소개'});
  assert.deepEqual(ownView().find(r=>r.id===first.id).peerProfile,{relationship:'없음',position:'T',appeal:'바뀐 소개'});
  await command(d,'master','grant',{member:a,type:'identity',quantity:1});
  await command(d,a,'identity-request',{roomId:first.id});await command(d,b,'identity-accept',{roomId:first.id});
  const revealed=ownView().find(r=>r.id===first.id);assert.equal(revealed.nicks[b],'회원B');assert.deepEqual(Object.keys(revealed.peerProfile).sort(),['appeal','position','relationship']);
  await command(d,a,'leave',{roomId:first.id});await command(d,a,'save-room',{id:first.id});
  assert(!('peerProfile' in ownView().find(r=>r.id===first.id)));assert(!('peerProfile' in project(d,a).state.saves[a][0]));
  assert(ownView().find(r=>r.id===second.id).peerProfile);
  // Deny even before maintenance marks an expired room ended.
  Date.now=()=>second.expires;assert(!('peerProfile' in ownView().find(r=>r.id===second.id)));
 }finally{Date.now=old}
});

test('Spider server completes mixed runs on easy/normal and same-suit runs on hard; rewards unchanged for all eight sets',async()=>{
 const {d,a}=await setup();
 for(const [level,reward] of [[1,20],[2,30],[4,50]]){
  await command(d,a,'solo-start',{game:'spider',level});let g=d.solos[a].g,deck=E.spiderDeck(),sets=[];
  if(level===4){
   for(let suit=0;suit<4;suit++)for(let copy=0;copy<2;copy++)sets.push(Array.from({length:13},(_,i)=>deck.find(c=>c.id===copy*52+suit*13+13-i)));
  }else{
   let ranks=Array.from({length:13},(_,i)=>deck.filter(c=>c.rank===13-i));
   for(let i=0;i<8;i++)sets.push(ranks.map(row=>row[i]));
  }
  for(const c of deck)c.up=true;
  g.stock=[];g.columns=Array.from({length:10},()=>[]);for(let i=0;i<7;i++)g.columns[i]=sets[i];g.columns[7]=sets[7].slice(0,7);g.columns[8]=sets[7].slice(7);
  assert.equal(E.spiderCollect(g),7);assert(!E.spiderWon(g));const before=E.coinBalance(d,a);
  await command(d,a,'solo-action',{game:'spider',roundId:g.roundId,action:'move',from:8,index:0,to:7});
  assert(E.spiderWon(g));assert.equal(g.status,'finished');assert.equal(g.settlement.coins,reward);assert.equal(E.coinBalance(d,a),before+reward);
  await command(d,a,'solo-action',{game:'spider',roundId:g.roundId,action:'finish'});assert.equal(E.coinBalance(d,a),before+reward);
 }
});

test('weekly shop caps each item and each account at two purchases, with no debit on rejection and Monday KST refill',async()=>{
 const {d,a,b}=await setup(),old=Date.now;
 const boundary=Date.parse('2026-12-21T00:00:00+09:00');
 try{
  Date.now=()=>boundary-1;
  for(const id of [a,b])E.coinChange(d,id,10000,'test');
  const buy=(id,type)=>command(d,id,'buy',{type,price:E.coinPrice(d,type)});
  // Include a genuine pre-update purchase already present in persistent logs.
  E.giftChange(d,a,'extend',1,'구매',boundary-2);
  await buy(a,'extend');
  const snapshot=structuredClone(d);
  await assert.rejects(buy(a,'extend'),e=>e.status===409&&e.message.includes('이번 주 구매 한도'));
  assert.deepEqual(d,snapshot);
  await buy(a,'identity');await buy(a,'identity');await assert.rejects(buy(a,'identity'),/이번 주 구매 한도/);
  await buy(b,'extend');await buy(b,'extend');await assert.rejects(buy(b,'extend'),/이번 주 구매 한도/);
  // Consuming, restoring and master gifting items must not change purchase count.
  E.giftChange(d,a,'extend',-1,'사용');
  await command(d,'master','grant',{member:a,type:'extend',quantity:3});
  E.giftChange(d,a,'extend',1,'반환');
  for(let i=0;i<105;i++)E.giftChange(d,a,'font',1,'지급');
  assert.equal(project(d,a).state.giftLogs.length,100);
  let personal=project(d,a).state.weeklyPurchases;
  assert.deepEqual(Object.keys(personal),[a]);assert.equal(personal[a].counts.extend,2);assert.equal(personal[a].counts.identity,2);assert.equal(personal[a].counts.font,0);
  assert.deepEqual(project(d,null).state.weeklyPurchases,{});
  assert.deepEqual(project(d,'master').state.weeklyPurchases,{});
  await assert.rejects(buy(a,'extend'),/이번 주 구매 한도/);
  // Monday boundary, including persisted item inventory.
  const held=E.countGift(d,a,'extend'),balance=E.coinBalance(d,a);
  Date.now=()=>boundary;
  assert.equal(E.kstWeekStart(),boundary);assert.equal(project(d,a).state.weeklyPurchases[a].counts.extend,0);assert.equal(project(d,b).state.weeklyPurchases[b].counts.extend,0);
  assert.equal(E.countGift(d,a,'extend'),held);assert.equal(E.coinBalance(d,a),balance);
  for(let type of Object.keys(E.GIFT_TYPES)){await buy(a,type);await buy(a,type);await assert.rejects(buy(a,type),/이번 주 구매 한도/)}
  assert.equal(E.countGift(d,a,'extend'),held+2);
  Date.now=()=>boundary+7*24*E.H;
  assert(Object.values(E.weeklyPurchases(d,a).counts).every(n=>n===0));
 }finally{Date.now=old}
});

test('Saturday answer automatically registers only during the Saturday matching window and respects cancellation, question changes and pending priority',async()=>{
 const {d,a,b}=await setup(),c=await extraMember(d,81),e=await extraMember(d,82),old=Date.now;
 try{
  Date.now=()=>kst('2026-12-25T20:59:59');
  await command(d,'master','question',{text:'주말 질문',options:['하나','둘','셋']});
  let question=d.saturdayQuestion.id,date='2026-12-26';
  const answer=(id,choice=0)=>command(d,id,'answer',{question,date,choice});
  await assert.rejects(answer(a));
  Date.now=()=>kst('2026-12-25T21:00:00');
  await assert.rejects(answer(a,3));assert.equal(E.satAnswer(d,a),null);assert(!d.queue.includes(a));
  await command(d,'master','grant',{member:e,type:'priority',quantity:1});
  // A previously requested priority match is not overwritten by auto-queueing.
  d.priorityRequests.push({id:E.uid(),userId:e,status:'pending',requestedAt:Date.now()});
  const priority=await answer(e);assert(priority.message.includes('우선 매칭'));assert(!d.queue.includes(e));
  const result=await answer(a);assert(result.message.includes('사전 신청'));assert.deepEqual(d.queue,[a]);
  await command(d,a,'cancel-match');maintain(d,a);assert(!d.queue.includes(a));
  await assert.rejects(answer(a)); // repeat request must not undo cancellation
  await answer(b);assert.deepEqual(d.queue,[b]);
  await command(d,'master','question',{text:'새 질문',options:['A','B','C']});
  await assert.rejects(answer(c));assert.deepEqual(d.queue,[]);
  question=d.saturdayQuestion.id;
  await answer(a,1);await answer(b,2);assert.equal(d.queue.length,2);assert.equal(d.rooms.length,0);
  Date.now=()=>kst('2026-12-26T00:00:00');maintain(d);assert.equal(d.rooms.length,0);
  Date.now=()=>kst('2026-12-26T00:00:05');const connected=await answer(c,1);assert.equal(connected.goto,'chat');assert(E.active(d,c).pair.includes(a));assert.deepEqual(d.queue,[b]);
  Date.now=()=>kst('2026-12-26T09:00:00');maintain(d);assert.equal(d.queue.length,0);
  const late=await answer(e,2);assert(late.message.includes('종료'));assert.equal(d.queue.length,0);assert.equal(d.rooms.length,1);
  Date.now=()=>kst('2026-12-26T21:00:00');await assert.rejects(answer(b));assert.equal(d.queue.length,0);
 }finally{Date.now=old}
});

test('Monday anonymous board enforces KST writing, protects authors, allows year-round reads and scoped removal',async()=>{
 const {d,a,b}=await setup(),old=Date.now;
 const pending=await authCommand(d,'signup',{nick:'게시판 승인대기',password:'testpass123',relationship:'없음',position:'M',appeal:'안녕'},env,'pending-board');
 const pm=pending.id,monday=kst('2026-12-28T00:00:00'),tuesday=kst('2026-12-29T00:00:00');
 try{
  Date.now=()=>monday-1;
  await assert.rejects(command(d,a,'board-post',{message:'일요일에는 등록 불가'}),e=>e.status===409);
  Date.now=()=>monday;
  await assert.rejects(command(d,pm,'board-post',{message:'미승인'}),e=>e.status===403);
  await assert.rejects(command(d,'master','board-post',{message:'관리자는 작성 불가'}),e=>e.status===403);
  await assert.rejects(command(d,a,'board-post',{message:'   '}));
  await assert.rejects(command(d,a,'board-post',{message:'가'.repeat(501)}));
  assert.equal(d.boardPosts.length,0);
  await command(d,a,'board-post',{message:'  다음 주에도 꼭 만나고 싶어요 🐟  ',authorId:b,createdAt:1,id:'forged'});
  const first=d.boardPosts[0];assert.equal(first.message,'다음 주에도 꼭 만나고 싶어요 🐟');assert.equal(first.authorId,a);assert.equal(first.createdAt,monday);assert.notEqual(first.id,'forged');
  await assert.rejects(command(d,a,'board-post',{message:'연속 등록'}),e=>e.status===429);
  Date.now=()=>monday+3000;
  await command(d,b,'board-post',{message:'기분 좋은 월요일!'});
  const second=d.boardPosts[0];assert.equal(d.boardPosts.length,2);
  for(const who of [a,b,'master']){
   const view=project(d,who).state.boardPosts;
   assert.equal(view.length,2);assert.equal(view[0].id,second.id);assert.equal(view[1].id,first.id);
   for(const row of view)assert.deepEqual(Object.keys(row).sort(),['canDelete','createdAt','id','message']);
   assert.equal(view[1].canDelete,who==='master'||who===a);
   assert.equal(view[0].canDelete,who==='master'||who===b);
  }
  assert.deepEqual(project(d,null).state.boardPosts,[]);
  assert.deepEqual(project(d,pm).state.boardPosts,[]);
  Date.now=()=>tuesday-1;await command(d,a,'board-post',{message:'마지막 한마디'});
  Date.now=()=>tuesday;maintain(d);assert.equal(project(d,b).state.boardPosts.length,3);
  await assert.rejects(command(d,a,'board-post',{message:'화요일'}),e=>e.status===409);
  await assert.rejects(command(d,b,'board-delete',{id:first.id}),e=>e.status===403);
  await assert.rejects(command(d,pm,'board-delete',{id:first.id}),e=>e.status===403);
  await command(d,a,'board-delete',{id:first.id});assert(!d.boardPosts.some(p=>p.id===first.id));
  await command(d,'master','board-delete',{id:second.id});assert(!d.boardPosts.some(p=>p.id===second.id));
  const remaining=d.boardPosts[0];await command(d,'master','delete',{id:a});
  assert.equal(d.boardPosts[0].authorId,null);assert.equal(project(d,b).state.boardPosts[0].id,remaining.id);
  Date.now=()=>monday+7*24*E.H;await command(d,b,'board-post',{message:'다음 월요일'});
  assert.equal(project(d,b).state.boardPosts.length,2);assert.equal(d.boardPosts[1].id,remaining.id);
 }finally{Date.now=old}
});

test('valid RGB themes are never rejected for low contrast; keep exact colors, ticket and account protections',async()=>{
 const {d,a,b}=await setup();
 await command(d,'master','grant',{member:a,type:'theme',quantity:3});
 const same={background:'#777777',panel:'#777777',accent:'#777777',text:'#777777'};
 const split={background:'#FFFFFF',panel:'#000000',accent:'#FFFFFF',text:'#FFFFFF'};
 assert.equal(E.themeError(same),'');assert.equal(E.themeError(split),'');
 await command(d,a,'theme',{theme:same});
 assert.deepEqual(E.user(d,a).personalTheme,same);assert.equal(E.countGift(d,a,'theme'),2);
 await assert.rejects(command(d,a,'theme',{theme:same}));assert.equal(E.countGift(d,a,'theme'),2);
 await assert.rejects(command(d,a,'theme',{theme:{...same,text:'#123'}}));assert.equal(E.countGift(d,a,'theme'),2);
 await assert.rejects(command(d,b,'theme',{theme:split}));assert(!E.user(d,b).personalTheme);
 await command(d,a,'theme',{theme:split});
 const normalized={background:'#ffffff',panel:'#000000',accent:'#ffffff',text:'#ffffff'};
 assert.deepEqual(E.user(d,a).personalTheme,normalized);assert.equal(E.countGift(d,a,'theme'),1);
 const recovered=normalizeState(JSON.parse(JSON.stringify(d)));
 assert.deepEqual(project(recovered,a).state.users.find(u=>u.id===a).personalTheme,normalized);
 assert(!E.user(recovered,b).personalTheme);
});

test('game pass adds two solo attempts per ticket, never changes PvP quota and resets at KST midnight',async()=>{
 const {d,a,b}=await setup(),old=Date.now;
 const midnight=Date.parse('2026-12-31T00:00:00+09:00');Date.now=()=>midnight-1000;
 try{
  d.coins[a]=1000;await command(d,a,'attendance');
  for(let i=0;i<5;i++)await command(d,a,'solo-start',{game:'number'});
  await assert.rejects(command(d,a,'solo-start',{game:'mines',level:1}));
  await assert.rejects(command(d,a,'gamepass',{amount:999}));
  await assert.rejects(command(d,a,'buy',{type:'gamepass',price:1}));
  await command(d,a,'buy',{type:'gamepass',price:300});await command(d,a,'buy',{type:'gamepass',price:300});
  assert.equal(E.coinBalance(d,a),410);assert.equal(E.countGift(d,a,'gamepass'),2);
  await assert.rejects(command(d,a,'buy',{type:'gamepass',price:300}),/이번 주 구매 한도/);
  await command(d,a,'gamepass',{amount:999,mode:'pvp'});
  assert.equal(E.dailyUsage(d,a).soloBonus,2);assert.equal(E.dailyLimit(d,a,'solo'),7);assert.equal(E.dailyLimit(d,a,'pvp'),5);
  assert.equal(E.dailyUsage(d,a).solo,5);assert.equal(E.countGift(d,a,'gamepass'),1);
  assert.equal(E.dailyLimit(d,b,'solo'),5);assert.equal(E.dailyUsage(d,a).attended,true);
  await command(d,a,'solo-start',{game:'mines',level:1});await command(d,a,'solo-start',{game:'sudoku',level:1});
  await assert.rejects(command(d,a,'solo-start',{game:'number'}));
  await command(d,a,'gamepass');assert.equal(E.dailyLimit(d,a,'solo'),9);assert.equal(E.countGift(d,a,'gamepass'),0);
  await assert.rejects(command(d,a,'gamepass'));
  assert.equal(project(d,a).state.dailyUsage[a].soloBonus,4);assert(!project(d,b).state.dailyUsage[a]);assert.equal(E.weeklyPurchases(d,a).counts.gamepass,2);
  await command(d,'master','grant',{member:a,type:'gamepass',quantity:1});
  Date.now=()=>midnight;assert.equal(E.dailyLimit(d,a,'solo'),5);assert.equal(E.dailyUsage(d,a).solo,0);assert.equal(E.dailyUsage(d,a).soloBonus,0);assert.equal(E.dailyUsage(d,a).attended,false);assert.equal(E.countGift(d,a,'gamepass'),1);assert.equal(E.weeklyPurchases(d,a).counts.gamepass,2);
  await command(d,a,'gamepass');assert.equal(E.dailyLimit(d,a,'solo'),7);assert.equal(E.dailyLimit(d,a,'pvp'),5);assert.equal(E.countGift(d,a,'gamepass'),0);
 }finally{Date.now=old}
});

test('new game pass price migrates once without overwriting previously set prices or restoring an intentionally unavailable item',async()=>{
 let d=freshState();d.coinPrices={theme:111,extend:99};d.coinPriceDefaultsVersion=1;
 normalizeState(d);assert.deepEqual(d.coinPrices,{theme:111,extend:99,gamepass:300});assert.equal(d.coinPriceDefaultsVersion,2);
 await command(d,'master','prices',{theme:111,extend:99,gamepass:350});assert.equal(E.coinPrice(normalizeState(d),'gamepass'),350);
 await command(d,'master','prices',{theme:111,extend:99,gamepass:null});
 assert.equal(E.coinPrice(normalizeState(d),'gamepass'),null);assert.equal(project(d,'master').state.coinPriceDefaultsVersion,2);
});

test('PvP exposes signup nicknames only in participant match scopes, not anonymous chat or opponent account IDs',async()=>{
 const {d,a,b}=await setup();const spectator=await authCommand(d,'signup',{nick:'관전회원',password:'pass12345',relationship:'없음',position:'M',appeal:'안녕하세요'},env,'spectator-ip');
 await command(d,'master','alias',{id:spectator.id,alias:'구름',approve:true});
 const room=E.createRoom(d,a,b,'random',Date.now());
 for(const game of ['blocks','omok']){
  await command(d,a,'pvp-join',{game});
  assert.equal(project(d,a).pvp.matches.filter(m=>m.status==='playing').length,0);
  await command(d,b,'pvp-join',{game});
  const raw=E.pvpActiveMatch(d.pvp,a);
  for(const [me,other,name] of [[a,b,'회원B'],[b,a,'회원A']]){
   const p=project(d,me),m=p.pvp.matches.find(x=>x.id===raw.id),rival=m.players.find(x=>x!==me);
   assert.notEqual(rival,other);assert.equal(m.playerNames[rival],name);
   assert.equal(m.playerNames[me],E.user(d,me).nick);
   assert(!JSON.stringify(m).includes(other));
   assert(!JSON.stringify(m).includes(E.user(d,other).alias));
   assert(!p.state.users.some(x=>x.id===other));
   assert.equal(p.state.rooms.find(x=>x.id===room.id).nicks[other],'');
   if(game==='blocks'){assert.equal(m.boards[rival].ownerId,rival);assert.equal(m.boards[rival].rng,undefined);assert.equal(m.boards[rival].bag,undefined)}
   else assert.equal(m.omok.ownerId,m.players[0]);
  }
  assert.equal(project(d,spectator.id).pvp.matches.length,0);
  assert.equal(project(d,null).pvp.matches.length,0);
  if(game==='blocks')await command(d,a,'pvp-block',{match:raw.id,action:'hold'});
  else await command(d,a,'pvp-omok',{match:raw.id,row:7,col:7});
  await command(d,b,'pvp-leave');maintain(d,a);
  const view=project(d,b).pvp.matches.find(x=>x.id===raw.id);
  assert.equal(view.winner,view.players.find(p=>p!==b));assert.equal(view.playerNames[view.winner],'회원A');
  assert.equal(raw.winner,a);assert(raw.players.includes(b));
 }
 assert.equal(E.coinBalance(d,a),60);
});

test('message edits are sender- and room-scoped, preserve original time and stop at the exact five-minute boundary',async()=>{
 const {d,a,b}=await setup(),old=Date.now,at=Date.parse('2027-01-07T15:00:00Z');
 try{
  Date.now=()=>at;const r=E.createRoom(d,a,b,'random',at);
  await command(d,a,'message',{roomId:r.id,message:'첫 문장'});
  const m=r.messages.at(-1),id=m.id;assert.equal(typeof id,'string');assert.equal(m.time,at);
  const edit=(who,message,roomId=r.id,messageId=id)=>command(d,who,'message-edit',{roomId,messageId,message});
  await assert.rejects(edit(b,'상대의 위조'),/본인이 보낸/);await assert.rejects(edit('master','관리자 수정'));
  await assert.rejects(edit(a,'다른 방','not-my-room'));await assert.rejects(edit(a,'가짜 ID',r.id,'fake'));
  await assert.rejects(edit(a,'  '));await assert.rejects(edit(a,'x'.repeat(1001)));
  Date.now=()=>at+1000;
  await edit(a,'두 번째 문장');assert.equal(m.text,'두 번째 문장');assert.equal(m.id,id);assert.equal(m.time,at);assert.equal(m.editedAt,at+1000);
  assert.equal(project(d,b).state.rooms[0].messages.at(-1).text,'두 번째 문장');assert.equal(project(d,b).state.rooms[0].messages.at(-1).editedAt,at+1000);
  assert.equal(project(d,'master').state.rooms[0].messages.length,0);
  await command(d,b,'message',{roomId:r.id,message:'상대 메시지'});
  const other=r.messages.at(-1);assert.notEqual(other.id,id);
  Date.now=()=>at+299999;await edit(a,'마지막 수정');assert.equal(m.editedAt,at+299999);assert.equal(m.time,at);
  assert.equal(r.messages[0].id,id);assert.equal(r.messages[1],other);
  Date.now=()=>at+300000;await assert.rejects(edit(a,'늦은 수정'),e=>e.status===409&&e.message.includes('5분'));
  assert.equal(m.text,'마지막 수정');assert.equal(m.editedAt,at+299999);
  await command(d,a,'leave',{roomId:r.id});
  await assert.rejects(edit(b,'닫힌 대화 수정',r.id,other.id));
  await command(d,a,'save-room',{id:r.id});assert.equal(d.saves[a][0].messages[0].text,'마지막 수정');assert.equal(d.saves[a][0].messages[0].editedAt,at+299999);
 }finally{Date.now=old}
});

test('active legacy messages without IDs remain editable for their original five minutes; room expiry and system messages are immutable',async()=>{
 const {d,a,b}=await setup(),old=Date.now,at=Date.parse('2027-01-07T15:03:00Z');
 try{
  Date.now=()=>at;const r=E.createRoom(d,a,b,'random',at-1000);
  r.messages.push({system:true,text:'시스템',time:at-2000},{from:a,text:'이전 버전 메시지',time:at-1000});
  const projected=project(d,a).state.rooms[0].messages;
  const id=projected[1].id;assert.equal(id,'legacy:1');assert.equal(r.messages[1].id,undefined);
  await command(d,a,'message',{roomId:r.id,message:'새 메시지'});
  await assert.rejects(command(d,a,'message-edit',{roomId:r.id,messageId:'legacy:0',message:'시스템 변경'}));
  await command(d,a,'message-edit',{roomId:r.id,messageId:id,message:'이전 버전 수정'});
  assert.equal(r.messages[1].id,id);assert.equal(r.messages[1].time,at-1000);assert.equal(r.messages[1].editedAt,at);
  assert.equal(project(d,b).state.rooms[0].messages[1].text,'이전 버전 수정');
  r.expires=at+1000;Date.now=()=>r.expires;
  await assert.rejects(command(d,a,'message-edit',{roomId:r.id,messageId:id,message:'종료 후 변경'}));
  assert.equal(r.messages[1].text,'이전 버전 수정');
 }finally{Date.now=old}
});

test('identity guessing is nickname-only, once per member per room, and pays exactly one randomized item privately',async()=>{
 const {d,a,b}=await setup();
 const c={id:'guess-c',nick:'🐟',alias:'비밀C',status:'approved',position:'M'},pending={id:'guess-pending',nick:'미승인',status:'pending'},bot={id:'guess-bot',nick:'봇',status:'approved',demoBot:true};d.users.push(c,pending,bot);
 const r=E.createRoom(d,a,b),other=E.createRoom(d,a,c.id);
 const initial=project(d,a).state;
 assert.deepEqual(new Set(initial.identityGuessCandidates),new Set(['회원B','🐟']));
 assert(initial.identityGuessCandidates.every(n=>typeof n==='string'));
 assert(!('identityGuessCandidates' in project(d,pending.id).state));
 assert(!('identityGuessCandidates' in project(d,null).state));
 assert(!('identityGuessCandidates' in project(d,'master').state));
 assert.equal(initial.rooms.find(x=>x.id===r.id).nicks[b],'');
 assert.equal(initial.rooms.find(x=>x.id===r.id).canGuessIdentity,true);
 for(const nick of ['회원A','미승인','봇','비밀C',c.id,'unknown'])await assert.rejects(command(d,a,'identity-guess',{roomId:r.id,nick}));
 assert(!r.identityGuesses);
 await assert.rejects(command(d,c.id,'identity-guess',{roomId:r.id,nick:'회원B'}));
 await assert.rejects(command(d,pending.id,'identity-guess',{roomId:r.id,nick:'회원B'}));
 await assert.rejects(command(d,'master','identity-guess',{roomId:r.id,nick:'회원B'}));
 const before=E.totalGifts(d,a);
 assert.match((await command(d,a,'identity-guess',{roomId:r.id,nick:'회원B',reward:'invented',quantity:100})).message,/정답!/);
 const result=r.identityGuesses[a];
 assert.equal(result.correct,true);assert(Object.hasOwn(E.GIFT_TYPES,result.reward));assert.equal(E.totalGifts(d,a),before+1);
 assert.equal(d.giftLogs.filter(x=>x.userId===a&&x.action==='정체 맞추기 보상').length,1);
 let own=project(d,a).state.rooms.find(x=>x.id===r.id),peer=project(d,b).state.rooms.find(x=>x.id===r.id);
 assert.equal(own.identityGuess.correct,true);assert.equal(own.canGuessIdentity,false);assert.equal(own.nicks[b],'');assert(!own.identityGuesses);assert(!peer.identityGuess);assert(!peer.identityGuesses);assert.equal(peer.canGuessIdentity,true);
 assert(!project(d,'master').state.rooms.find(x=>x.id===r.id).identityGuesses);
 assert.equal(r.messages.length,0); // No shared announcement or identity reveal.
 await assert.rejects(command(d,a,'identity-guess',{roomId:r.id,nick:'🐟'}));
 const reloaded=normalizeState(JSON.parse(JSON.stringify(d)));
 await assert.rejects(command(reloaded,a,'identity-guess',{roomId:r.id,nick:'회원B'}));
 assert.equal(E.totalGifts(reloaded,a),before+1);
 await command(d,b,'identity-guess',{roomId:r.id,nick:'🐟'});
 assert.equal(r.identityGuesses[b].correct,false);assert.equal(r.identityGuesses[b].reward,null);assert.equal(E.totalGifts(d,b),0);
 await assert.rejects(command(d,b,'identity-guess',{roomId:r.id,nick:'회원A'}));
 await command(d,a,'identity-guess',{roomId:other.id,nick:'🐟'});
 assert.equal(E.totalGifts(d,a),before+2);
 assert.equal(project(d,a).state.identityGuessCandidates,undefined);
});
test('identity guessing cannot reward already revealed identities or ended conversations, and does not replace ticket consent',async()=>{
 const {d,a,b}=await setup(),r=E.createRoom(d,a,b);
 await command(d,'master','grant',{member:a,type:'identity',quantity:1});
 await command(d,a,'identity-request',{roomId:r.id});await command(d,b,'identity-accept',{roomId:r.id});
 assert.equal(project(d,a).state.rooms[0].canGuessIdentity,false);
 await assert.rejects(command(d,a,'identity-guess',{roomId:r.id,nick:'회원B'}));
 assert.equal(project(d,b).state.rooms[0].canGuessIdentity,true);
 await command(d,b,'identity-guess',{roomId:r.id,nick:'회원A'});
 assert.equal(project(d,b).state.rooms[0].nicks[a],'');assert(!E.hasIdentityAccess(r,b));
 await command(d,b,'leave',{roomId:r.id});
 await assert.rejects(command(d,b,'identity-guess',{roomId:r.id,nick:'회원A'}));
 assert(!project(d,b).state.identityGuessCandidates);
 await command(d,b,'save-room',{id:r.id});
 assert(!project(d,b).state.saves[b][0].identityGuesses);assert(!project(d,b).state.saves[b][0].identityGuess);
});

test('read receipts are per-message, recipient-only, scoped to the active room and persistent',async()=>{
 const {d,a,b}=await setup();
 const c={id:'receipt-third',nick:'세번째',alias:'구름',status:'approved',position:'M'};d.users.push(c);
 const r=E.createRoom(d,a,b),other=E.createRoom(d,a,c.id);
 await command(d,a,'message',{roomId:r.id,message:'첫번째'});
 await command(d,b,'message',{roomId:r.id,message:'답장'});
 const first=r.messages.find(m=>m.from===a),own=r.messages.find(m=>m.from===b);
 r.messages.push({from:a,text:'이전 버전 메시지',time:Date.now()},{id:'future-message',from:a,text:'아직 화면 밖',time:Date.now()});
 const legacyIndex=r.messages.length-2,legacy=r.messages[legacyIndex],legacyId='legacy:'+legacyIndex;
 r.messages.push({id:'system-message',system:true,text:'안내',time:Date.now()});
 await command(d,a,'message',{roomId:other.id,message:'다른 방'});
 const otherMsg=other.messages.find(m=>m.from===a);
 assert.equal(project(d,a).state.rooms.find(x=>x.id===r.id).messages.find(x=>x.id===first.id).readAt,undefined);
 assert.equal(project(d,b).state.rooms.find(x=>x.id===r.id).messages[legacyIndex].id,legacyId);
 for(const [who,roomId,ids] of [[a,r.id,[first.id]],[b,r.id,[own.id]],[b,r.id,['system-message']],[b,r.id,[otherMsg.id]],[b,other.id,[otherMsg.id]],[c.id,r.id,[first.id]],['master',r.id,[first.id]],[null,r.id,[first.id]],[b,r.id,[]],[b,r.id,['missing',first.id]]]){
  await assert.rejects(command(d,who,'message-read',{roomId,messageIds:ids}));
 }
 assert.equal(first.readAt,undefined);
 await command(d,b,'message-read',{roomId:r.id,messageIds:[first.id,legacyId],readAt:1});
 assert(Number.isFinite(first.readAt));assert(first.readAt>1);assert(Number.isFinite(legacy.readAt));
 assert.equal(own.readAt,undefined);assert.equal(otherMsg.readAt,undefined);assert.equal(r.messages.find(m=>m.id==='future-message').readAt,undefined);
 const stored=first.readAt;
 await command(d,b,'message-read',{roomId:r.id,messageIds:[first.id]});assert.equal(first.readAt,stored);
 assert.equal(project(d,a).state.rooms.find(x=>x.id===r.id).messages.find(x=>x.id===first.id).readAt,stored);
 assert.equal(project(d,'master').state.rooms.find(x=>x.id===r.id).messages.length,0);
 const {encodeState,decodeState}=await import('../src/storage.js'),reloaded=normalizeState(decodeState(encodeState(d)));
 assert.equal(project(reloaded,a).state.rooms.find(x=>x.id===r.id).messages.find(x=>x.id===first.id).readAt,stored);
 await command(reloaded,b,'message-read',{roomId:r.id,messageIds:['future-message']});
 assert(Number.isFinite(reloaded.rooms.find(x=>x.id===r.id).messages.find(x=>x.id==='future-message').readAt));
 await command(reloaded,b,'leave',{roomId:r.id});
 await assert.rejects(command(reloaded,b,'message-read',{roomId:r.id,messageIds:[first.id]}));
});
