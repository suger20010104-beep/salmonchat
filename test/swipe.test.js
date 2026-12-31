import test from 'node:test';
import assert from 'node:assert/strict';
import * as E from '../src/engine.js';
import {freshState,normalizeState,authCommand,command,project,maintain} from '../src/service.js';
import {encodeState,decodeState} from '../src/storage.js';
const kst=s=>Date.parse(s+'+09:00');
const anchor=kst('2027-01-07T21:00:00'),end=anchor+12*E.H,period=14*24*E.H;
function member(d,id,position='M',status='approved'){
 d.users.push({id,nick:'private-'+id,alias:'alias-'+id,relationship:'없음',position,appeal:'bio-'+id,status});
}
function fixture(ids=['a','b','c','d','e','f']){
 const d=freshState();for(const id of ids)member(d,id);return d
}
async function vote(d,id,target,liked=true){
 const c=d.swipeRound.cards.find(x=>x.id===target);
 return command(d,id,'swipe-vote',{start:d.swipeRound.start,token:c.token,liked})
}
test('master configures a single future KST date of any weekday; no automatic recurrence or editing an active round',async()=>{
 let d=fixture(),old=Date.now;
 try{
  Date.now=()=>anchor-24*E.H;
  assert.equal(E.swipeSchedule(d).phase,'unconfigured');
  await assert.rejects(command(d,'a','swipe-schedule',{date:'2027-01-07'}));
  for(const date of ['2027-01-07','2027-01-08','2027-01-09','2027-01-10','2027-01-11','2027-01-12','2027-01-13']){await command(d,'master','swipe-schedule',{date});assert.equal(d.swipeStart,kst(date+'T21:00:00'))}
  await assert.rejects(command(d,'master','swipe-schedule',{date:'2027-02-30'}));
  await assert.rejects(command(d,'master','swipe-schedule',{date:'2026-12-31'}));
  await command(d,'master','swipe-schedule',{date:'2027-01-07'});
  assert.equal(d.swipeStart,anchor);
  assert.equal(E.swipeSchedule(d,anchor-1).phase,'scheduled');
  assert.equal(E.swipeSchedule(d,anchor).phase,'open');
  assert.equal(E.swipeSchedule(d,end-1).phase,'open');
  assert.equal(E.swipeSchedule(d,end).phase,'ended');
  assert.equal(E.swipeSchedule(d,end).nextStart,null);
  assert.equal(E.swipeSchedule(d,anchor+7*24*E.H).phase,'ended');
  assert.equal(E.swipeSchedule(d,anchor+period).phase,'ended');
  Date.now=()=>anchor;assert(maintain(d));
  await assert.rejects(command(d,'master','swipe-schedule',{date:'2027-01-21'}));
  assert.equal(d.swipeRound.start,anchor);
 }finally{Date.now=old}
});
test('only approved cards; projections redact all names/IDs and other voters; vote once and auto queue',async()=>{
 let d=fixture(['a','b','c']);member(d,'pending','M','pending');member(d,'bot');d.users.at(-1).demoBot=true;
 const old=Date.now;try{
  d.swipeStart=anchor;Date.now=()=>anchor-1;
  await assert.rejects(command(d,'a','swipe-vote',{start:anchor,token:'fake',liked:true}));
  Date.now=()=>anchor;maintain(d);
  assert.equal(d.swipeRound.cards.length,3);
  member(d,'new','M','pending');
  const sw=project(d,'a').state.swipe;
  assert.equal(sw.total,2);assert.equal(sw.remaining,2);
  assert.deepEqual(Object.keys(sw.card).sort(),['appeal','position','relationship','token']);
  assert(!JSON.stringify(sw).includes('private-'));assert(!JSON.stringify(sw).includes('alias-'));assert.equal(project(d,'pending').state.swipe,null);assert.equal(project(d,null).state.swipe,null);
  await assert.rejects(vote(d,'a','a'));
  await assert.rejects(vote(d,'new','a'));
  await assert.rejects(command(d,'a','swipe-vote',{start:anchor+period,token:sw.card.token,liked:true}));
  await assert.rejects(command(d,'a','swipe-vote',{start:anchor,token:sw.card.token,liked:'true'}));
  await vote(d,'a','b');assert(d.swipeRound.joined.includes('a'));assert.equal(d.queueSlot,null);
  await assert.rejects(vote(d,'a','b',false));
  await vote(d,'a','c',false);
  assert.equal(project(d,'a').state.swipe.remaining,0);assert.equal(project(d,'a').state.swipe.card,null);
  assert.equal(project(d,'b').state.swipe.remaining,2);assert(!('votes' in project(d,'master').state.swipe));
  Date.now=()=>end;maintain(d);await assert.rejects(command(d,'a','swipe-vote',{start:anchor,token:sw.card.token,liked:true}),/투표 시간이/);
 }finally{Date.now=old}
});
test('09:00 mutual matches before one-sided and random fallback; highest likes wins one gift and persists exactly once',async()=>{
 let d=fixture(),old=Date.now;try{
  d.swipeStart=anchor;Date.now=()=>anchor;maintain(d);
  // a gets 3 votes, mutual with b. c/d have a one-way like; e/f fall back to random.
  await vote(d,'a','b');await vote(d,'b','a');await vote(d,'c','a');await vote(d,'d','a');
  await vote(d,'c','d');await vote(d,'e','f',false);await vote(d,'f','e',false);
  assert.equal(d.swipeRound.joined.length,6);assert.equal(d.queue.length,0);assert.equal(d.rooms.length,0);
  d=normalizeState(decodeState(encodeState(d)));
  Date.now=()=>end+1234;assert(maintain(d));
  const mutual=d.rooms.filter(r=>r.kind==='swipe');assert.equal(mutual.length,1);assert.deepEqual(mutual[0].pair.sort(),['a','b']);assert.equal(mutual[0].expires,end+12*E.H);
  assert.equal(d.rooms.filter(r=>r.kind==='random').length,1);assert.deepEqual(d.rooms.find(r=>r.kind==='swipe-oneway').pair.sort(),['c','d']);assert(d.rooms.every(r=>r.expires===end+12*E.H));assert.equal(d.queue.length,0);
  assert.equal(d.swipeRound.winner,'a');assert.equal(d.swipeRound.likes,3);
  const gift=d.swipeRound.gift;assert(Object.hasOwn(E.GIFT_TYPES,gift));assert.equal(E.countGift(d,'a',gift),1);
  assert.equal(E.weeklyPurchases(d,'a').counts[gift]||0,0);
  assert.equal(project(d,'a').state.swipe.result.reward,gift);assert.equal(project(d,'b').state.swipe.result.reward,null);assert.equal(project(d,'b').state.swipe.result.matched,true);
  assert(!('votes' in d.swipeRound));assert(!('cards' in d.swipeRound));
  d=normalizeState(decodeState(encodeState(d)));maintain(d);maintain(d);
  assert.equal(E.countGift(d,'a',gift),1);assert.equal(d.rooms.length,3);
  Date.now=()=>anchor+period;maintain(d);assert.equal(d.swipeRound.start,anchor);assert.equal(d.giftLogs.length,1);
  const next=anchor+period+E.H*24;await command(d,'master','swipe-schedule',{date:'2027-01-22'});assert.equal(d.swipeStart,next);
  Date.now=()=>next;maintain(d);assert.equal(d.swipeRound.start,next);assert.equal(Object.keys(d.swipeRound.votes).length,0);
 }finally{Date.now=old}
});
test('mutual likes respect position, cancelled preregistration and existing active pair',async()=>{
 const d=fixture(),old=Date.now;try{
  d.users[0].position='T';d.users[1].position='T';
  d.swipeStart=anchor;Date.now=()=>anchor;maintain(d);
  await vote(d,'a','b');await vote(d,'b','a');
  await vote(d,'c','d');await vote(d,'d','c');await command(d,'d','swipe-enrollment',{start:anchor,joined:false});
  await vote(d,'e','f');await vote(d,'f','e');
  let prior=E.createRoom(d,'e','f','random',anchor-23*E.H);prior.expires=end+E.H;prior.matchSlot=anchor+3*E.H-24*E.H;
  Date.now=()=>end;maintain(d);
  assert.equal(d.rooms.filter(r=>r.kind==='swipe').length,0);
  assert(!d.rooms.some(r=>r!==prior&&r.pair.includes('d')));
  assert(!d.rooms.some(r=>r!==prior&&r.pair.includes('a')&&r.pair.includes('b')));
  assert(!d.rooms.some(r=>r!==prior&&r.pair.includes('e')&&r.pair.includes('f')));
  assert.equal(d.giftLogs.filter(g=>g.action==='스와이핑 이벤트 보상').length,1);
 }finally{Date.now=old}
});
test('maximum mutual pairing avoids greedy loss; no-vote rounds skip reward and delayed settlement does not match outside hours',async()=>{
 const old=Date.now;try{
  let d=fixture(['a','b','c','d']);d.swipeStart=anchor;Date.now=()=>anchor;maintain(d);
  for(const [a,b] of [['a','b'],['a','c'],['b','d']]){await vote(d,a,b);await vote(d,b,a)}
  Date.now=()=>end;maintain(d);
  assert.equal(d.rooms.filter(r=>r.kind==='swipe').length,2);
  assert.equal(d.giftLogs.length,1); // tied leaders, exactly one winner
  d=fixture();d.swipeStart=anchor;Date.now=()=>anchor;maintain(d);Date.now=()=>end;maintain(d);
  assert.equal(d.swipeRound.winner,null);assert.equal(d.giftLogs.length,0);
  d=fixture();d.swipeStart=anchor;Date.now=()=>anchor;maintain(d);
  await vote(d,'a','b');await vote(d,'b','a');
  Date.now=()=>end+12*E.H;maintain(d);assert.equal(d.rooms.length,0);assert.equal(d.giftLogs.length,1);
 }finally{Date.now=old}
});

test('Friday event requires Saturday answers to vote and prioritizes same answers, then stops',async()=>{
 const old=Date.now,friday=anchor+24*E.H,midnight=friday+3*E.H,close=friday+12*E.H;
 try{
  const d=fixture(['a','b','c','d','e']);Date.now=()=>friday-1;
  await command(d,'master','swipe-schedule',{date:'2027-01-08'});
  await command(d,'master','question',{text:'오늘의 질문',options:['A','B','C']});
  Date.now=()=>friday;maintain(d);
  assert.equal(E.swipeSchedule(d).phase,'open');
  assert.equal(project(d,'a').state.swipe.canVote,false);
  await assert.rejects(vote(d,'a','b'));
  const question=d.saturdayQuestion.id,date=E.nextSaturdayDate(d);
  for(const [id,choice] of [['a',0],['b',1],['c',0],['d',1]])await command(d,id,'answer',{question,date,choice});
  assert.equal(project(d,'a').state.swipe.canVote,true);
  await vote(d,'a','b');await vote(d,'b','a');await vote(d,'c','d');await vote(d,'d','c');
  await vote(d,'a','c');await vote(d,'c','a');
  assert.equal(d.queueSlot,midnight);assert.equal(d.queue.length,0);
  Date.now=()=>midnight;maintain(d);assert.equal(d.rooms.length,0);assert.equal(E.swipeSchedule(d).phase,'open');
  Date.now=()=>close;maintain(d);
  assert.equal(d.rooms.length,2);
  const pair=d.rooms.find(r=>r.kind==='swipe');assert.deepEqual([...pair.pair].sort(),['a','c']);
  assert.deepEqual([...d.rooms.find(r=>r.kind==='random').pair].sort(),['b','d']);
  assert(!d.rooms.some(r=>r.pair.includes('e')));
  assert(d.rooms.every(r=>r.saturday&&r.matchSlot===midnight));
  assert.equal(d.giftLogs.length,1);assert.equal(E.swipeSchedule(d).nextStart,null);
 }finally{Date.now=old}
});
test('Saturday evening maps to Sunday without Saturday answers; old open recurring round is preserved without recurrence',async()=>{
 const old=Date.now,saturday=anchor+48*E.H;
 try{
  const d=fixture(['a','b']);Date.now=()=>saturday-1;
  await command(d,'master','swipe-schedule',{date:'2027-01-09'});
  Date.now=()=>saturday;maintain(d);assert(!E.isSaturday(d));
  await vote(d,'a','b');await vote(d,'b','a');
  Date.now=()=>saturday+12*E.H;maintain(d);assert.equal(d.rooms[0].kind,'swipe');
  assert.equal(d.rooms[0].matchSlot,saturday+3*E.H);assert.equal(d.rooms[0].saturday,undefined);
  let legacy=fixture(['a','b']);legacy.swipeStart=anchor;Date.now=()=>anchor;maintain(legacy);
  await vote(legacy,'a','b');legacy.swipeStart=anchor-period; // Old recurrence anchor differs from the open round.
  legacy=normalizeState(decodeState(encodeState(legacy)));
  assert.equal(E.swipeSchedule(legacy).phase,'open');assert.equal(E.swipeSchedule(legacy).start,anchor);
  await assert.rejects(command(legacy,'master','swipe-schedule',{date:'2027-01-08'}));
  await vote(legacy,'b','a');Date.now=()=>end;maintain(legacy);assert.equal(legacy.rooms[0].kind,'swipe');
  Date.now=()=>anchor+period;maintain(legacy);assert.equal(E.swipeSchedule(legacy).phase,'ended');assert.equal(legacy.swipeRound.start,anchor);assert.equal(legacy.giftLogs.length,1);
 }finally{Date.now=old}
});

test('Sunday through Wednesday events use an isolated queue, exact 09:00 alarm boundaries, mutual priority and participant-only random fallback',async()=>{
 const old=Date.now;try{
  for(const date of ['2027-01-10','2027-01-11','2027-01-12','2027-01-13']){
   let d=fixture(['a','b','c','d','e','f','g']),start=kst(date+'T21:00:00'),midnight=start+3*E.H,close=start+12*E.H;
   Date.now=()=>start-1;await command(d,'master','swipe-schedule',{date});
   assert.equal(E.nextSwipeBoundary(d),start);
   Date.now=()=>start;maintain(d);assert.equal(E.nextSwipeBoundary(d),close);
   assert.equal(E.matchWindow().phase,'closed');assert.equal(project(d,'a').state.swipe.canVote,true);assert.equal(project(d,'a').state.swipe.eventOnly,true);
   await assert.rejects(command(d,'f','match'));
   await assert.rejects(command(d,'f','swipe-enrollment',{start,joined:true})); // Can't opt in without voting.
   await vote(d,'a','b');await vote(d,'b','a');
   await vote(d,'c','d',false);await vote(d,'d','c',false);await vote(d,'e','a');await vote(d,'g','a',false);
   await command(d,'e','swipe-enrollment',{start,joined:false});
   await command(d,'g','swipe-enrollment',{start,joined:false});
   await command(d,'a','swipe-enrollment',{start,joined:false});assert.equal(project(d,'a').state.swipe.joined,false);
   await command(d,'a','swipe-enrollment',{start,joined:true});assert.equal(project(d,'a').state.swipe.joined,true);
   await assert.rejects(command(d,'a','swipe-enrollment',{start:start-24*E.H,joined:false}));
   assert.equal(d.queue.length,0);assert.equal(d.queueSlot,null);assert.equal(d.rooms.length,0);
   // Rehydrate the D1-partitioned state, then settle at 09:00 with no user requests.
   d=normalizeState(decodeState(encodeState(d)));
   Date.now=()=>midnight;maintain(d);assert.equal(d.rooms.length,0);
   Date.now=()=>close-1;maintain(d);assert.equal(d.rooms.length,0);
   Date.now=()=>close+1000;assert(maintain(d));assert.equal(E.matchWindow().phase,'closed');
   assert.equal(d.rooms.length,2);assert.equal(d.giftLogs.length,1);assert.equal(d.swipeRound.winner,'a');
   assert.deepEqual([...d.rooms.find(r=>r.kind==='swipe').pair].sort(),['a','b']);
   assert.deepEqual([...d.rooms.find(r=>r.matchMode==='swipe-fallback').pair].sort(),['c','d']);
   assert(d.rooms.every(r=>r.matchSlot===midnight&&r.expires===close+12*E.H));
   assert.equal(d.queue.length,0);assert.equal(E.nextSwipeBoundary(d),Infinity);
   await assert.rejects(command(d,'f','match'));await assert.rejects(command(d,'e','swipe-enrollment',{start,joined:true}));
   d=normalizeState(decodeState(encodeState(d)));maintain(d);assert.equal(d.giftLogs.length,1);assert.equal(d.rooms.length,2);
  }
 }finally{Date.now=old}
});
test('off-calendar event delayed past 21:00 awards the winner once without reopening matching',async()=>{
 const old=Date.now;try{
  const d=fixture(['a','b']),start=kst('2027-01-11T21:00:00'),midnight=start+3*E.H;
  Date.now=()=>start-1;await command(d,'master','swipe-schedule',{date:'2027-01-11'});
  Date.now=()=>start;maintain(d);await vote(d,'a','b');await vote(d,'b','a');
  Date.now=()=>midnight+21*E.H;assert.equal(E.nextSwipeBoundary(d),Date.now());
  maintain(d);assert.equal(d.rooms.length,0);assert.equal(d.giftLogs.length,1);maintain(d);assert.equal(d.giftLogs.length,1);
 }finally{Date.now=old}
});

test('voting through midnight reserves event participants, ordinary members still match, and event rooms end at 21:00 without ticket consumption',async()=>{
 const old=Date.now;try{
  const d=fixture(['a','b','c','d','e','f']);d.swipeStart=anchor;Date.now=()=>anchor;maintain(d);
  await command(d,'a','match');await command(d,'b','match');await command(d,'c','match');await command(d,'d','match');
  await vote(d,'a','b');await vote(d,'b','a');
  assert.deepEqual(d.queue.sort(),['c','d']);
  Date.now=()=>anchor+3*E.H;maintain(d);
  assert.deepEqual(d.rooms[0].pair.sort(),['c','d']);
  assert.equal(d.rooms[0].expires,Date.now()+24*E.H);
  await assert.rejects(command(d,'a','match'));
  Date.now=()=>end-E.H;await vote(d,'e','f');await vote(d,'f','e');assert.equal(d.rooms.length,1);
  Date.now=()=>end;maintain(d);assert.equal(d.rooms.length,3);
  const room=d.rooms.find(r=>r.pair.includes('a'));
  assert.equal(room.started,end);assert.equal(room.expires,end+12*E.H);
  E.giftChange(d,'a','extend',1,'test');
  await assert.rejects(command(d,'a','extend-request',{roomId:room.id}),/연장할 수 없어요/);
  assert.equal(E.countGift(d,'a','extend'),1);assert.equal(E.canRequestExtension(d,room,'a'),false);
  Date.now=()=>end+12*E.H;maintain(d);assert.equal(room.ended,room.expires);assert.equal(d.rooms[0].ended,null);
  await assert.rejects(command(d,'a','message',{roomId:room.id,text:'late'}));
  assert(!room.purged);Date.now=()=>room.ended+12*E.H;maintain(d);assert(room.purged);
 }finally{Date.now=old}
});

test('unfinished legacy round keeps participants and votes when moved to 09:00; settled legacy event is not reopened',async()=>{
 const old=Date.now;try{
  const d=fixture(['a','b','c']);d.swipeStart=anchor;Date.now=()=>anchor;maintain(d);
  await vote(d,'a','b');await vote(d,'b','a');await vote(d,'c','a');
  d.swipeRound.end=anchor+3*E.H;delete d.swipeRound.joined;
  d.queueSlot=d.swipeRound.end;d.queue=['a','b']; // c cancelled before deployment
  Date.now=()=>anchor+4*E.H;maintain(d);
  assert.equal(d.swipeRound.end,end);assert.deepEqual(d.swipeRound.joined,['a','b']);assert.equal(d.rooms.length,0);
  Date.now=()=>end;maintain(d);assert.equal(d.rooms.length,1);
  const legacy=fixture(['a','b']);legacy.swipeStart=anchor;legacy.swipeRound={start:anchor,end:anchor+3*E.H,settledAt:anchor+3*E.H,paired:[],winner:null,gift:null,likes:0,participants:0};
  Date.now=()=>anchor+4*E.H;assert.equal(E.swipeSchedule(legacy).phase,'ended');maintain(legacy);assert.equal(legacy.swipeRound.end,anchor+3*E.H);
 }finally{Date.now=old}
});

test('mid-event approvals append cards without moving votes; notices are versioned, private, and persist across devices',async()=>{
 const old=Date.now;try{
  let d=fixture(['a','b']);d.swipeStart=anchor;Date.now=()=>anchor;maintain(d);
  await vote(d,'a','b');await vote(d,'b','a');
  const preserved=d.swipeRound.cards.map(c=>({...c})),aVotes=d.swipeRound.votes.a,bVotes=d.swipeRound.votes.b;
  delete d.swipeRound.noticeSeen; // Migrate an already-participated legacy round.
  Date.now=()=>anchor+4*E.H;member(d,'c','M','pending');member(d,'bot');d.users.at(-1).demoBot=true;
  maintain(d);assert.equal(project(d,'a').state.swipe.newCardCount,0);
  await command(d,'master','alias',{id:'c',alias:'연어C',approve:true});assert(d.swipeRound.cards.some(c=>c.id==='c'));maintain(d);
  const sw=project(d,'a').state.swipe;assert.equal(sw.total,2);assert.equal(sw.remaining,1);assert.equal(sw.newCardCount,1);
  assert.equal(sw.card.appeal,'bio-c');assert.equal(sw.hasVoted,true);assert.equal(sw.joined,true);
  assert.deepEqual(d.swipeRound.cards.slice(0,2),preserved);assert.equal(d.swipeRound.votes.a,aVotes);assert.equal(d.swipeRound.votes.b,bVotes);
  assert(!JSON.stringify(sw).includes('private-c'));assert(!JSON.stringify(sw).includes('alias-'));assert(!JSON.stringify(sw).includes('연어C'));
  assert.equal(project(d,'c').state.swipe.newCardCount,0);assert.equal(project(d,'c').state.swipe.canVote,true);
  const version=sw.noticeVersion;
  member(d,'e');maintain(d);assert.equal(project(d,'a').state.swipe.newCardCount,2);
  await assert.rejects(command(d,'a','swipe-notice-ack',{start:anchor,version:999}));
  await assert.rejects(command(d,'a','swipe-notice-ack',{start:anchor-24*E.H,version}));
  await assert.rejects(command(d,'e','swipe-notice-ack',{start:anchor,version}));
  await command(d,'a','swipe-notice-ack',{start:anchor,version});
  assert.equal(project(d,'a').state.swipe.newCardCount,1);assert.equal(project(d,'a').state.swipe.remaining,2);
  await command(d,'a','swipe-notice-ack',{start:anchor,version:4});
  d=normalizeState(decodeState(encodeState(d)));maintain(d);
  assert.equal(project(d,'a').state.swipe.newCardCount,0);assert.equal(project(d,'a').state.swipe.remaining,2);
  assert.equal(project(d,'b').state.swipe.newCardCount,2);assert.equal(d.swipeRound.cards.length,4);
  await vote(d,'a','c',true);await vote(d,'c','a',true);await vote(d,'b','e',true);await vote(d,'e','b',true);
  assert.equal(d.swipeRound.votes.a.slice(0,2),aVotes);assert.equal(d.swipeRound.votes.b.slice(0,2),bVotes);
  await assert.rejects(vote(d,'a','c',false));
  Date.now=()=>end;maintain(d);assert.equal(d.rooms.length,2);assert(d.rooms.some(r=>r.pair.includes('c')));assert(d.rooms.some(r=>r.pair.includes('e')));
  member(d,'late');maintain(d);assert.equal(project(d,'late').state.swipe.phase,'ended');assert.equal(d.rooms.length,2);assert.equal(d.giftLogs.length,1);
 }finally{Date.now=old}
});


test('actual mid-event signup is admitted on approval; old snapshot cannot hide the existing deck from the newcomer',async()=>{
 const old=Date.now;try{
  const d=fixture(['a','b']),env={MASTER_NICK:'master'};
  d.swipeStart=anchor;Date.now=()=>anchor;maintain(d);
  await vote(d,'a','b',true);await vote(d,'b','a',false);
  Date.now=()=>anchor+7*E.H;
  const {id}=await authCommand(d,'signup',{nick:'🐟신규',password:'1234',position:'m',relationship:'없음',appeal:'신규 소개'},env,'new-signup');
  assert.equal(project(d,id).state.swipe,null);assert(!d.swipeRound.cards.some(c=>c.id===id));
  await assert.rejects(command(d,id,'swipe-vote',{start:anchor,token:d.swipeRound.cards[0].token,liked:true}),/승인/);
  // Master approves in the same command, before a later maintain/poll runs.
  await command(d,'master','alias',{id,alias:'새 연어',approve:true});
  assert(d.swipeRound.cards.some(c=>c.id===id));
  let sw=project(d,id).state.swipe;
  assert.equal(sw.total,2);assert.equal(sw.remaining,2);assert.equal(sw.canVote,true);assert.equal(sw.hasVoted,false);assert.equal(sw.newCardCount,0);
  // Simulate a prior deployment's stale snapshot, without the newcomer yet.
  d.swipeRound.cards=d.swipeRound.cards.filter(c=>c.id!==id);
  sw=project(d,id).state.swipe;
  assert(sw.card);assert.equal(sw.total,2);assert.equal(sw.canVote,true);
  assert(!JSON.stringify(sw.card).includes('private-'));assert(!JSON.stringify(sw.card).includes('alias-'));assert(!JSON.stringify(sw.card).includes('신규 소개'));
  await command(d,id,'swipe-vote',{start:anchor,token:sw.card.token,liked:sw.card.appeal==='bio-a'});
  assert(d.swipeRound.cards.some(c=>c.id===id));assert(d.swipeRound.joined.includes(id));
  sw=project(d,id).state.swipe;assert.equal(sw.remaining,1);
  await command(d,id,'swipe-vote',{start:anchor,token:sw.card.token,liked:sw.card.appeal==='bio-a'});
  assert.equal(project(d,id).state.swipe.remaining,0);
  await vote(d,'a',id,true);
  Date.now=()=>end;maintain(d);
  assert(d.rooms.some(r=>r.kind==='swipe'&&r.pair.includes('a')&&r.pair.includes(id)));
  assert.equal(d.swipeRound.participants,3);
 }finally{Date.now=old}
});

test('28 joined voters including 16 T and 12 B all receive 14 event matches with zero likes, relaxing only the two remaining pairs',async()=>{
 const old=Date.now;try{
  const ids=Array.from({length:28},(_,i)=>'member'+i),d=fixture(ids);
  d.users.forEach((u,i)=>u.position=i<16?'T':'B');
  d.swipeStart=anchor;Date.now=()=>anchor;maintain(d);
  for(let i=0;i<ids.length;i++)await vote(d,ids[i],ids[(i+1)%ids.length],false);
  let admin=project(d,'master').state.matchGroups.find(g=>g.type==='swipe').report;
  assert.equal(admin.participantCount,28);assert.equal(admin.joinedCount,28);assert.equal(admin.participants.length,28);assert(admin.participants.every(p=>p.status==='waiting'));
  assert(!('matchGroups' in project(d,ids[0]).state));assert(!JSON.stringify(admin).includes('token'));
  Date.now=()=>end;maintain(d);
  assert.equal(d.rooms.length,14);assert.equal(new Set(d.rooms.flatMap(r=>r.pair)).size,28);
  assert.equal(d.swipeRound.stats.mutual,0);assert.equal(d.swipeRound.stats.oneway,0);assert.equal(d.swipeRound.stats.random,14);assert.equal(d.swipeRound.stats.relaxed,2);
  assert(d.rooms.every(r=>r.matchMode==='swipe-fallback'&&r.swipeDeadline===end+12*E.H));
  const persisted=normalizeState(decodeState(encodeState(d)));
  admin=project(persisted,'master').state.matchGroups.find(g=>g.type==='swipe').report;
  assert.equal(admin.participants.length,28);assert.equal(admin.matchedCount,28);assert(admin.participants.every(p=>p.matched&&p.status==='matched'));assert.equal(admin.stats.relaxed,2);
  assert(!('votes' in admin));assert(!('cards' in admin));assert.equal(d.giftLogs.length,0);
 }finally{Date.now=old}
});

test('Saturday fallback pairs the remaining voters across different answers without an incorrect same-answer note',async()=>{
 const old=Date.now,friday=anchor+24*E.H;try{
  const d=fixture(['a','b','c','d']);d.swipeStart=friday;Date.now=()=>friday-1;
  await command(d,'master','question',{text:'질문',options:['A','B','C']});
  Date.now=()=>friday;maintain(d);
  for(const [id,choice] of [['a',0],['b',0],['c',1],['d',2]])await command(d,id,'answer',{question:d.saturdayQuestion.id,date:E.nextSaturdayDate(d),choice});
  await vote(d,'a','b');await vote(d,'b','a');await vote(d,'c','a',false);await vote(d,'d','a',false);
  Date.now=()=>friday+12*E.H;maintain(d);
  assert.equal(d.rooms.length,2);assert.deepEqual(d.rooms.find(r=>r.kind==='swipe').pair.sort(),['a','b']);
  const fallback=d.rooms.find(r=>r.matchMode==='swipe-fallback');assert.deepEqual(fallback.pair.sort(),['c','d']);assert.equal(fallback.saturday,undefined);
  assert(!fallback.messages.some(m=>m.text.includes('같은 답변')));assert.equal(d.swipeRound.stats.relaxed,1);
 }finally{Date.now=old}
});

test('fallback augments preference pairs when necessary to avoid an existing active pair and maximize total matches',async()=>{
 const old=Date.now;try{
  const d=fixture(['a','b','c','d']);d.swipeStart=anchor;Date.now=()=>anchor;maintain(d);
  const prior=E.createRoom(d,'c','d','random',anchor-8*E.H);prior.expires=end+E.H;
  await vote(d,'a','b');await vote(d,'b','a');await vote(d,'c','a',false);await vote(d,'d','a',false);
  Date.now=()=>end;maintain(d);
  const rooms=d.rooms.filter(r=>r!==prior);assert.equal(rooms.length,2);assert.equal(new Set(rooms.flatMap(r=>r.pair)).size,4);
  assert(!rooms.some(r=>r.pair.includes('c')&&r.pair.includes('d')));
 }finally{Date.now=old}
});

test('master match result dates and deletion hide records only, preserve active chats and keep full participation history across events',async()=>{
 const old=Date.now;try{
  let d=fixture(['a','b','c','d']);d.swipeStart=anchor;Date.now=()=>anchor;maintain(d);
  await vote(d,'a','b');await vote(d,'b','a');await vote(d,'c','a',false);await vote(d,'d','a',false);
  await command(d,'d','swipe-enrollment',{start:anchor,joined:false});
  let group=project(d,'master').state.matchGroups.find(g=>g.type==='swipe');
  assert(group.report.participants.some(x=>x.id==='d'&&x.status==='cancelled'));
  await assert.rejects(command(d,'master','match-result-delete',{groupKey:group.key}),/진행 중/);
  Date.now=()=>end;maintain(d);
  const eventRoom=d.rooms.find(r=>r.swipeDeadline);assert(eventRoom);
  const friday=E.createRoom(d,'a','c','random',end-7*E.H),saturday=E.createRoom(d,'b','c','random',end+15*E.H),sunday=E.createRoom(d,'a','d','random',end+39*E.H);
  let view=project(d,'master').state;assert.deepEqual(new Set(view.matchGroups.map(g=>g.type)),new Set(['swipe','fri','sat','sun']));
  group=view.matchGroups.find(g=>g.type==='swipe');
  assert.equal(group.report.participantCount,4);assert.equal(group.report.joinedCount,3);assert.equal(group.report.matchedCount,2);
  assert(group.report.participants.some(x=>x.status==='unmatched'));assert(group.report.participants.some(x=>x.status==='cancelled'));
  await assert.rejects(command(d,'a','match-result-delete',{roomId:friday.id}));
  const roomsCount=d.rooms.length;
  await command(d,'master','match-result-delete',{roomId:friday.id});
  assert.equal(d.rooms.length,roomsCount);assert(!friday.ended);assert(project(d,'a').state.rooms.some(r=>r.id===friday.id));
  view=project(d,'master').state;assert(!view.rooms.some(r=>r.id===friday.id));assert.equal(view.activeMatchCount,roomsCount);
  assert(!view.matchGroups.some(g=>g.type==='fri'));
  Date.now=()=>anchor+72*E.H;maintain(d);await command(d,'master','swipe-schedule',{date:'2027-01-11'});
  Date.now=()=>kst('2027-01-11T21:00:00');maintain(d);
  d=normalizeState(decodeState(encodeState(d)));
  view=project(d,'master').state;assert.equal(view.matchGroups.filter(g=>g.type==='swipe').length,2);
  assert.equal(view.matchGroups.find(g=>g.key===group.key).report.participants.length,4);
  await command(d,'master','match-result-delete',{groupKey:group.key});view=project(d,'master').state;
  assert(!view.matchGroups.some(g=>g.key===group.key));assert(!view.rooms.some(r=>r.id===eventRoom.id));assert(d.rooms.some(r=>r.id===eventRoom.id));
  assert(!d.swipeHistory[anchor]);d=normalizeState(decodeState(encodeState(d)));maintain(d);
  assert(!project(d,'master').state.matchGroups.some(g=>g.key===group.key));assert(!project(d,'master').state.rooms.some(r=>r.id===friday.id));
  assert(project(d,'master').state.matchGroups.some(g=>g.type==='sat'));assert(project(d,'master').state.matchGroups.some(g=>g.type==='sun'));
 }finally{Date.now=old}
});

test('legacy settled event reports known matched names and count without inventing missing participant identities',async()=>{
 const old=Date.now;try{
  const d=fixture(['a','b','c','d']);d.swipeStart=anchor;Date.now=()=>end;
  const r=E.createRoom(d,'a','b','swipe',end);r.swipeDeadline=end+12*E.H;r.matchSlot=anchor+3*E.H;
  d.swipeRound={start:anchor,end,settledAt:end,participants:4,paired:['a','b'],winner:null,gift:null,likes:0,stats:{mutual:1,oneway:0,random:0}};
  maintain(d);
  const report=project(d,'master').state.matchGroups.find(g=>g.type==='swipe').report;
  assert.equal(report.complete,false);assert.equal(report.participantCount,4);assert.equal(report.participants.length,2);assert.equal(report.joinedCount,null);
  assert(!report.participants.some(p=>p.id==='c'||p.id==='d'));
  await command(d,'master','match-result-delete',{groupKey:'swipe:'+anchor});
  maintain(d);assert(!project(d,'master').state.matchGroups.length);assert.equal(d.rooms.length,1);
  assert.equal(project(d,'a').state.swipe.result.matched,true);
 }finally{Date.now=old}
});
