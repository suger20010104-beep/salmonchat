const H=3600000;
const uid=()=>crypto.randomUUID();
const now=d=>Date.now();
const dayIdx=t=>new Date(t+9*H).getUTCDay();
// Match sessions use Asia/Seoul (UTC+9, no daylight saving time).
const matchDays=[5,6,0], DAY=24*H;
function matchWindow(t=Date.now()){let k=new Date(t+9*H),day=k.getUTCDay(),hour=k.getUTCHours(),midnight=Date.UTC(k.getUTCFullYear(),k.getUTCMonth(),k.getUTCDate())-9*H;if(matchDays.includes(day)&&hour<9)return {phase:'live',slot:midnight,end:midnight+9*H};if(matchDays.includes((day+1)%7)&&hour>=21)return {phase:'pre',slot:midnight+DAY,end:midnight+DAY+9*H};return {phase:'closed',slot:null,end:null}}
function nextMatchBoundary(t=Date.now()){let k=new Date(t+9*H),midnight=Date.UTC(k.getUTCFullYear(),k.getUTCMonth(),k.getUTCDate())-9*H;for(let i=0;i<=7;i++){let base=midnight+i*DAY,day=(k.getUTCDay()+i)%7;for(let at of [ ...(matchDays.includes(day)?[base,base+9*H]:[]), ...(matchDays.includes((day+1)%7)?[base+21*H]:[]) ])if(at>t)return at}return t+DAY}
const open=d=>matchWindow(now(d)).phase==='live';
// All daily allowances are shared across devices and reset by Korean calendar date.
const DAILY_GAME_LIMIT=5,GAMEPASS_EXTRA=2,ATTENDANCE_REWARD=10;
const kstDate=t=>new Date(t+9*H).toISOString().slice(0,10);
function dailyUsage(d,id,t=Date.now()){let date=kstDate(t),old=d.dailyUsage?.[id];return old?.date===date?{date,solo:old.solo||0,pvp:old.pvp||0,soloBonus:Number.isSafeInteger(old.soloBonus)&&old.soloBonus>0&&old.soloBonus<=Number.MAX_SAFE_INTEGER-DAILY_GAME_LIMIT?old.soloBonus:0,attended:!!old.attended}:{date,solo:0,pvp:0,soloBonus:0,attended:false}}
function dailyLimit(d,id,mode,t=Date.now()){return DAILY_GAME_LIMIT+(mode==='solo'?dailyUsage(d,id,t).soloBonus:0)}
function recordDaily(d,id,t=Date.now()){let record=dailyUsage(d,id,t);(d.dailyUsage??={})[id]=record;return record}
function consumeDaily(d,id,mode,t=Date.now()){let u=recordDaily(d,id,t);if(!['solo','pvp'].includes(mode)||u[mode]>=dailyLimit(d,id,mode,t))return false;u[mode]++;return true}
function useGamePass(d,id,t=Date.now()){
 const member=user(d,id),u=dailyUsage(d,id,t);
 if(!member||member.demoBot||member.status!=='approved'||countGift(d,id,'gamepass')<1||!Number.isSafeInteger(DAILY_GAME_LIMIT+u.soloBonus+GAMEPASS_EXTRA))return false;
 giftChange(d,id,'gamepass',-1,'사용',t);
 u.soloBonus+=GAMEPASS_EXTRA;(d.dailyUsage??={})[id]=u;return true
}
function claimAttendance(d,id,t=Date.now()){let u=recordDaily(d,id,t);if(u.attended)return false;if(!coinChange(d,id,ATTENDANCE_REWARD,'출석 보상',u.date))return false;u.attended=true;return true}

// Position labels are case-insensitive; TM and BM can match every valid
// position and are served first. Only T/T and B/B are incompatible.
const POSITIONS=Object.freeze(['T','M','B','TM','BM']);
function normalizePosition(v){const p=typeof v==='string'?v.trim().toUpperCase():'';return POSITIONS.includes(p)?p:''}
function priorityPosition(v){const p=normalizePosition(v);return p==='TM'||p==='BM'}
function compatiblePositions(a,b){a=normalizePosition(a);b=normalizePosition(b);return !!a&&!!b&&!(a===b&&(a==='T'||a==='B'))}
// With only same-side T/T and B/B forbidden, the maximum number of pairs
// is bounded by half the group and by the number outside either largest
// restricted side. Every priority member is universally compatible.
const maxPositionPairs=(n,t,b)=>Math.max(0,Math.min(Math.floor(n/2),n-Math.max(t,b)));
// General maximum matching for the rare case where two candidates are
// already in an active room together. The position-only shortcut below
// remains in use for ordinary pools. Edmonds' blossom search handles cycles.
function graphMatching(graph,seed=null){
 const n=graph.length,match=seed?Int32Array.from(seed):new Int32Array(n).fill(-1),parent=new Int32Array(n),base=new Int32Array(n),used=new Uint8Array(n),flower=new Uint8Array(n);
 function ancestor(a,b){const seen=new Uint8Array(n);while(true){a=base[a];seen[a]=1;if(match[a]<0)break;a=parent[match[a]]}while(true){b=base[b];if(seen[b])return b;b=parent[match[b]]}}
 function mark(v,b,child){while(base[v]!==b){flower[base[v]]=flower[base[match[v]]]=1;parent[v]=child;child=match[v];v=parent[match[v]]}}
 function augment(root){
  used.fill(0);parent.fill(-1);for(let i=0;i<n;i++)base[i]=i;
  const queue=[root];used[root]=1;
  for(let head=0;head<queue.length;head++){
   const v=queue[head];
   for(const u of graph[v]){
    if(base[v]===base[u]||match[v]===u)continue;
    if(u===root||match[u]>=0&&parent[match[u]]>=0){
     const b=ancestor(v,u);flower.fill(0);mark(v,b,u);mark(u,b,v);
     for(let i=0;i<n;i++)if(flower[base[i]]){base[i]=b;if(!used[i]){used[i]=1;queue.push(i)}}
    }else if(parent[u]<0){
     parent[u]=v;
     if(match[u]<0){let x=u;while(x>=0){const p=parent[x],next=p<0?-1:match[p];match[x]=p;if(p>=0)match[p]=x;x=next}return true}
     const m=match[u];used[m]=1;queue.push(m)
    }
   }
  }
  return false
 }
 for(let i=0;i<n;i++)if(match[i]<0)augment(i);
 return [...match]
}
function inMatchWeek(r,start,end){return Number.isFinite(r.started)&&r.started>=start&&r.started<end}
function permanentPairBlocked(d,a,b){
 return (d.pairBlocks||[]).some(q=>q.pair.includes(a)&&q.pair.includes(b)&&a!==b)
}
function pairExclusionMap(d,id,t=Date.now()){
 const start=kstWeekStart(t),end=start+7*DAY,blocked=new Map();
 for(const r of d.rooms||[]){
  if(!r.pair.includes(id)||r.ended&&!inMatchWeek(r,start,end))continue;
  const peer=r.pair.find(p=>p!==id);if(!peer)continue;
  if(!r.ended)blocked.set(peer,'이미 연결된 상대');
  else if(!blocked.has(peer))blocked.set(peer,'이번 주 이미 매칭된 상대')
 }
 for(const q of d.pairBlocks||[])if(q.pair.includes(id))blocked.set(q.pair.find(p=>p!==id),'차단된 상대');
 return blocked
}
function pairExclusionReason(d,a,b,t=Date.now()){return pairExclusionMap(d,a,t).get(b)||''}
function activePairExclusions(d,pool,t=Date.now()){
 const byId=new Map(pool.map((p,i)=>[p.id,i])),blocked=pool.map(()=>new Set()),start=kstWeekStart(t),end=start+7*DAY;
 for(const r of d.rooms||[]){if(r.ended&&!inMatchWeek(r,start,end))continue;const a=byId.get(r.pair[0]),b=byId.get(r.pair[1]);if(a!==undefined&&b!==undefined){blocked[a].add(b);blocked[b].add(a)}}
 for(const q of d.pairBlocks||[]){const a=byId.get(q.pair[0]),b=byId.get(q.pair[1]);if(a!==undefined&&b!==undefined){blocked[a].add(b);blocked[b].add(a)}}
 return blocked
}
function positionPairsWithExclusions(pool,blocked){
 const n=pool.length,graph=pool.map((a,i)=>pool.flatMap((b,j)=>i!==j&&!blocked[i].has(j)&&compatiblePositions(a.p,b.p)?[j]:[]));
 const initial=graphMatching(graph),size=initial.filter(x=>x>=0).length/2,k=n-2*size;
 if(!size)return [];
 const pairs=match=>match.slice(0,n).flatMap((j,i)=>j>i&&j<n?[[pool[i].id,pool[j].id]]:[]);
 if(!k||!pool.some(p=>priorityPosition(p.p)))return pairs(initial);
 // A perfect matching with k dummy members leaves exactly k originals
 // unmatched. Permit as few dummies as possible to connect to priority
 // members, maximizing matched TM/BM without reducing total matches.
 let lo=0,hi=k,best=initial;
 while(lo<=hi){
  const allowed=Math.floor((lo+hi)/2),g=graph.map(row=>row.slice());
  for(let j=0;j<k;j++){const dummy=n+j,row=[];for(let i=0;i<n;i++)if(j<allowed||!priorityPosition(pool[i].p)){row.push(i);g[i].push(dummy)}g.push(row)}
  const candidate=graphMatching(g);
  if(candidate.every(x=>x>=0)){best=candidate;hi=allowed-1}else lo=allowed+1
 }
 return pairs(best)
}
function positionPairs(d,ids,random=Math.random,t=Date.now()){
 let pool=ids.map(id=>({id,p:normalizePosition(user(d,id)?.position)})).filter(x=>x.p),pairs=[];
 for(let i=pool.length-1;i>0;i--){let j=Math.floor(random()*(i+1));[pool[i],pool[j]]=[pool[j],pool[i]]}
 // Random order within each priority tier; do not delay or disturb an
 // existing connection to wait for a possible future priority member.
 pool.sort((a,b)=>Number(priorityPosition(b.p))-Number(priorityPosition(a.p)));
 const blocked=activePairExclusions(d,pool,t);if(blocked.some(x=>x.size))return positionPairsWithExclusions(pool,blocked);
 while(pool.length>=2){
  const n=pool.length,t=pool.filter(x=>x.p==='T').length,b=pool.filter(x=>x.p==='B').length,pri=pool.filter(x=>priorityPosition(x.p)).length;
  const goal=maxPositionPairs(n,t,b),priorityGoal=Math.min(pri,2*goal);
  if(!goal)break;
  const a=pool.shift();
  // Prefer a random compatible choice only if it preserves both the
  // maximum total pair count and maximum number of priority members served.
  const i=pool.findIndex(x=>{
   if(!compatiblePositions(a.p,x.p))return false;
   const remain=maxPositionPairs(n-2,t-Number(a.p==='T')-Number(x.p==='T'),b-Number(a.p==='B')-Number(x.p==='B'));
   const served=Number(priorityPosition(a.p))+Number(priorityPosition(x.p));
   return remain+1===goal&&served+Math.min(pri-served,2*remain)>=priorityGoal
  });
  if(i<0)continue; // An unpaired member remains in the original wait queue.
  pairs.push([a.id,pool.splice(i,1)[0].id])
 }
 return pairs
}

function roomMatchSlot(r){if(Number.isFinite(r.matchSlot))return r.matchSlot;const w=matchWindow(r.started);return r.kind==='priority'&&w.phase==='pre'?w.slot:Math.floor((r.started+9*H)/DAY)*DAY-9*H}
function activeInSlot(d,id,slot){return activeRooms(d,id).find(r=>roomMatchSlot(r)===slot)}
function canQueue(d,id,w=matchWindow(),t=Date.now()){let u=user(d,id);return !!(w.phase!=='closed'&&u?.status==='approved'&&!u.demoBot&&normalizePosition(u.position)&&!pendingPriority(d,id)&&saturdayEligible(d,id,t)&&!activeInSlot(d,id,w.slot)&&!swipeReserved(d,id,w.slot,t))}
// One-off event: 21:00 to next day 09:00 KST, then a fixed 12-hour chat.
const SWIPE_LENGTH=12*H,SWIPE_CHAT_LENGTH=12*H;
function swipeSchedule(d,t=Date.now()){
 const selected=d.swipeStart;
 if(!Number.isFinite(selected))return {phase:'unconfigured',start:null,end:null,nextStart:null,chatEnd:null};
 const start=Number.isFinite(d.swipeRound?.start)?Math.max(selected,d.swipeRound.start):selected;
 const old=d.swipeRound?.start===start&&d.swipeRound.settledAt!=null;
 const end=old?d.swipeRound.end:start+SWIPE_LENGTH,phase=t<start?'scheduled':t<end?'open':'ended';
 return {phase,start,end,chatEnd:old&&d.swipeRound.end!==start+SWIPE_LENGTH?null:end+SWIPE_CHAT_LENGTH,nextStart:phase==='ended'?null:start};
}
function swipeDateStart(date){
 if(typeof date!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(date))return null;
 const t=Date.parse(date+'T21:00:00+09:00');
 return Number.isFinite(t)&&kstDate(t)===date?t:null
}
const swipeSlot=r=>r.start+3*H;
function nextSwipeBoundary(d,t=Date.now()){
 const s=swipeSchedule(d,t),r=d.swipeRound;
 if(r?.settledAt===null&&r.start+SWIPE_LENGTH<=t)return t;
 return s.phase==='scheduled'?s.start:s.phase==='open'?s.end:Infinity
}
function swipeJoined(d,id,r){return (r.joined||[]).includes(id)}
function swipeReserved(d,id,slot,t){const r=d.swipeRound;return !!(r&&r.settledAt===null&&t>=r.start&&t<r.start+SWIPE_LENGTH&&slot===swipeSlot(r)&&swipeJoined(d,id,r))}
const swipeEligible=u=>u?.status==='approved'&&!u.demoBot&&!!normalizePosition(u.position);
function canSwipe(d,id,r,t){return !!(r&&r.settledAt===null&&t>=r.start&&t<r.end&&swipeEligible(user(d,id))&&!pendingPriority(d,id)&&saturdayEligible(d,id,t))}
function swipeEnroll(d,id,r,t){
 if(!canSwipe(d,id,r,t))return false;
 r.joined??=[];if(!r.joined.includes(id))r.joined.push(id);
 // A voter waits for the event, not the ordinary midnight batch.
 if(d.queueSlot===swipeSlot(r))d.queue=d.queue.filter(x=>x!==id);
 return true
}
function swipeEnrollment(d,id,start,joined,t=Date.now()){
 const s=swipeSchedule(d,t),r=d.swipeRound;
 if(typeof joined!=='boolean'||s.phase!=='open'||!r||r.start!==start||r.start!==s.start||r.settledAt!==null||!swipeEligible(user(d,id)))return false;
 if(joined)return Object.hasOwn(r.votes,id)&&swipeEnroll(d,id,r,t);
 r.joined=(r.joined||[]).filter(x=>x!==id);return true
}
function upgradeSwipeRound(d){
 const r=d.swipeRound;
 if(!r||r.settledAt!==null||r.end===r.start+SWIPE_LENGTH)return false;
 // Existing unsettled 3-hour event: keep votes and withdrawals; move the
 // old shared ordinary queue participants into the independent event queue.
 if(!Array.isArray(r.joined))r.joined=d.queueSlot===r.end?d.queue.filter(id=>Object.hasOwn(r.votes,id)):[];
 if(d.queueSlot===r.end)d.queue=d.queue.filter(id=>!r.joined.includes(id));
 r.end=r.start+SWIPE_LENGTH;return true
}
function ensureSwipeRound(d,t){
 let changed=upgradeSwipeRound(d);
 const s=swipeSchedule(d,t);
 if(s.phase!=='open')return changed;
 const r=d.swipeRound;
 if(r?.start===s.start){
  if(r.settledAt!==null)return changed;
  // Votes are indexed by card position: append only, never reorder.
  if(!r.noticeSeen){r.noticeSeen={};changed=true}
  for(const id of Object.keys(r.votes)){
   if(!Object.hasOwn(r.noticeSeen,id)){r.noticeSeen[id]=r.cards.length;changed=true}
  }
  const ids=new Set(r.cards.map(c=>c.id));
  for(const u of d.users)if(swipeEligible(u)&&!ids.has(u.id)){
   r.cards.push({id:u.id,token:uid()});ids.add(u.id);changed=true
  }
  return changed
 }
 let cards=d.users.filter(swipeEligible).map(u=>({id:u.id,token:uid()}));
 for(let i=cards.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[cards[i],cards[j]]=[cards[j],cards[i]]}
 d.swipeRound={start:s.start,end:s.end,cards,votes:{},noticeSeen:{},joined:[],settledAt:null};
 return true
}
function swipeChoices(d,id,round=d.swipeRound){
 if(!round||round.settledAt!==null||!swipeEligible(user(d,id)))return [];
 const v=round.votes[id]||'';
 return round.cards.flatMap((c,i)=>c.id!==id&&swipeEligible(user(d,c.id))&&!permanentPairBlocked(d,id,c.id)?[{...c,index:i,vote:v[i]||'-'}]:[])
}
function swipeVote(d,id,token,start,liked,t=Date.now()){
 ensureSwipeRound(d,t);
 const s=swipeSchedule(d,t),r=d.swipeRound;
 if(s.phase!=='open'||!r||r.start!==start||r.start!==s.start||typeof liked!=='boolean'||!canSwipe(d,id,r,t)||!r.cards.some(c=>c.id===id))return false;
 const c=swipeChoices(d,id,r).find(x=>x.token===token&&x.vote==='-');
 if(!c)return false;
 r.noticeSeen??={};
 if(!Object.hasOwn(r.noticeSeen,id))r.noticeSeen[id]=r.cards.length;
 const previous=(r.votes[id]||'').padEnd(r.cards.length,'-');
 r.votes[id]=previous.slice(0,c.index)+(liked?'R':'L')+previous.slice(c.index+1);
 return swipeEnroll(d,id,r,t)
}
function swipeNoticeAck(d,id,start,version,t=Date.now()){
 const s=swipeSchedule(d,t),r=d.swipeRound;
 if(s.phase!=='open'||!r||r.start!==start||r.start!==s.start||r.settledAt!==null||!swipeEligible(user(d,id))||!Object.hasOwn(r.votes,id)||!Number.isSafeInteger(version)||version<0||version>r.cards.length)return false;
 r.noticeSeen??={};
 r.noticeSeen[id]=Math.max(r.noticeSeen[id]??r.cards.length,version);
 return true
}
function swipeParticipant(d,id,joined,paired,eligible,t,deadline){
 const u=user(d,id),status=paired?'matched':!joined?'cancelled':!eligible?'ineligible':pendingPriority(d,id)?'priority':t>=deadline?'deadline':'unmatched';
 return {id,nick:u?.nick||'탈퇴 회원',alias:u?.alias||'',position:normalizePosition(u?.position),joined,matched:paired,status}
}
function settleSwipeRound(d,t){
 const changed=upgradeSwipeRound(d),r=d.swipeRound;
 if(!r||r.settledAt!==null||t<r.end)return changed;
 const ids=r.cards.map(c=>c.id),index=new Map(ids.map((id,i)=>[id,i])),eligible=new Set(ids.filter(id=>swipeEligible(user(d,id))));
 const voters=Object.keys(r.votes).filter(id=>eligible.has(id));
 const counts=new Map();
 for(const voter of voters)for(let i=0;i<ids.length;i++)if(r.votes[voter][i]==='R'&&ids[i]!==voter&&eligible.has(ids[i]))counts.set(ids[i],(counts.get(ids[i])||0)+1);
 const max=Math.max(0,...counts.values()),leaders=[...counts].filter(([,n])=>n===max).map(([id])=>id);
 const pick=arr=>arr.length?arr[Math.floor(Math.random()*arr.length)]:null;
 const winner=pick(leaders),gift=winner?pick(Object.keys(GIFT_TYPES)):null;
 if(winner)giftChange(d,winner,gift,1,'스와이핑 이벤트 보상',t);
 const paired=[],stats={mutual:0,oneway:0,random:0,relaxed:0},deadline=r.end+SWIPE_CHAT_LENGTH;
 const joined=new Set(r.joined||[]);
 if(t<deadline){
  // Priority: compatible mutual -> compatible one-way -> compatible random
  // -> random across positions/answers. Active and same-week pairs are always forbidden.
  const pool=[...joined].filter(id=>voters.includes(id)&&!pendingPriority(d,id)).map(id=>({id,p:normalizePosition(user(d,id).position)}));
  for(let i=pool.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[pool[i],pool[j]]=[pool[j],pool[i]]}
  pool.sort((a,b)=>Number(priorityPosition(b.p))-Number(priorityPosition(a.p)));
  const liked=(a,b)=>r.votes[a]?.[index.get(b)]==='R',blocked=activePairExclusions(d,pool,t);
  const saturday=isSaturday(d,r.end),answers=pool.map(p=>saturday?satAnswer(d,p.id,r.end):null);
  const compatible=(i,j)=>compatiblePositions(pool[i].p,pool[j].p)&&(!saturday||answers[i]!==null&&answers[i]===answers[j]);
  const allowed=(i,j)=>i!==j&&!blocked[i].has(j);
  // Precompute once rather than assessing profile and date rules on every sort comparison.
  const tiers=pool.map((a,i)=>Uint8Array.from(pool.map((b,j)=>!compatible(i,j)?3:liked(a.id,b.id)&&liked(b.id,a.id)?0:liked(a.id,b.id)||liked(b.id,a.id)?1:2)));
  const tier=(i,j)=>tiers[i][j];
  let seed=Array(pool.length).fill(-1);
  for(let level=0;level<4;level++){
   const left=pool.map((_,i)=>i).filter(i=>seed[i]<0);
   const graph=left.map(i=>left.flatMap((j,k)=>allowed(i,j)&&(level===3||tier(i,j)===level)?[k]:[]));
   const match=graphMatching(graph);
   for(let i=0;i<match.length;i++)if(match[i]>=0)seed[left[i]]=left[match[i]]
  }
  // Prefer compatible/liked edges even on repair paths. Augmenting the seed
  // guarantees the largest possible number of distinct pairs; only change a
  // preferred pair if necessary to connect more applicants.
  const graph=pool.map((_,i)=>pool.flatMap((_,j)=>allowed(i,j)?[j]:[]).sort((a,b)=>tier(i,a)-tier(i,b)));
  const match=graphMatching(graph,seed);
  for(let i=0;i<match.length;i++)if(match[i]>i){
   const j=match[i],a=pool[i].id,b=pool[j].id,level=tier(i,j),kind=level===0?'swipe':level===1?'swipe-oneway':'random';
   const room=createRoom(d,a,b,kind,t);
   room.matchMode=level===0?'swipe':level===1?'swipe-oneway':'swipe-fallback';
   room.swipeEventStart=r.start;room.matchSlot=swipeSlot(r);room.swipeDeadline=deadline;room.expires=deadline;
   if(level!==0)room.messages.push({system:true,text:level===1?'스와이핑 이벤트에서 한쪽의 좋아요로 연결된 대화입니다.':'스와이핑 이벤트 랜덤 매칭으로 연결된 대화입니다.',time:t});
   room.messages.push({system:true,text:'이벤트 대화는 한국시간 오후 9시까지 이용할 수 있으며 연장할 수 없어요.',time:t});
   paired.push(a,b);stats[level===0?'mutual':level===1?'oneway':'random']++;if(level===3)stats.relaxed++;
  }
 }
 const matched=new Set(paired);
 const participantRows=Object.keys(r.votes).map(id=>swipeParticipant(d,id,joined.has(id),matched.has(id),eligible.has(id),t,deadline));
 d.swipeHistory??={};
 d.swipeHistory[r.start]={start:r.start,end:r.end,settledAt:t,participantCount:participantRows.length,joinedCount:participantRows.filter(x=>x.joined).length,matchedCount:paired.length,participants:participantRows,stats,complete:true};
 d.swipeRound={start:r.start,end:r.end,settledAt:t,winner,gift,likes:max,participants:voters.length,paired,stats};
 return true
}
function swipeProjection(d,id,t=Date.now()){
 const admin=id==='master',u=user(d,id);
 if(!admin&&!swipeEligible(u))return null;
 const s=swipeSchedule(d,t),r=d.swipeRound;
 const result=r?.settledAt!=null&&(!admin||!d.swipeReportDeleted?.[r.start])?{start:r.start,matched:r.paired.includes(id),reward:r.winner===id?r.gift:null,...(admin?{winner:r.winner?user(d,r.winner)?.nick||'탈퇴 회원':null,gift:r.gift,likes:r.likes,participants:r.participants,pairs:r.stats?.mutual??r.paired.length/2,onewayPairs:r.stats?.oneway??0,randomPairs:r.stats?.random??0,relaxedPairs:r.stats?.relaxed??0}:{})}:null;
 const base={...s,result};
 if(admin)return {...base,anchor:d.swipeStart??null,participants:r?.settledAt===null?Object.keys(r.votes).length:0};
 if(s.phase!=='open'||r?.start!==s.start||r.settledAt!==null)return base;
 const choices=swipeChoices(d,id,r),left=choices.filter(c=>c.vote==='-'),next=left[0],candidate=next&&user(d,next.id);
 const hasVoted=Object.hasOwn(r.votes,id),seen=r.noticeSeen?.[id]??r.cards.length;
 const newCardCount=hasVoted?left.filter(c=>c.index>=seen).length:0;
 const canVote=canSwipe(d,id,r,t),blockedBy=canVote?null:pendingPriority(d,id)?'priority':!saturdayEligible(d,id,t)?'saturday':null;
 return {...base,canVote,blockedBy,joined:swipeJoined(d,id,r),hasVoted,eventOnly:true,total:choices.length,remaining:left.length,newCardCount,noticeVersion:r.cards.length,card:candidate?{token:next.token,relationship:candidate.relationship,position:normalizePosition(candidate.position),appeal:candidate.appeal}:null};
}
function processMatching(d,t=Date.now()){
 let w=matchWindow(t),changed=settleSwipeRound(d,t);
 changed=ensureSwipeRound(d,t)||changed;
 if(w.phase==='closed'||d.queueSlot!==w.slot){if(d.queue.length||d.queueSlot!=null||d.queueBatchPending){d.queue=[];d.queueSlot=null;d.queueBatchPending=false;changed=true}return changed}
 let valid=[...new Set(d.queue)].filter(id=>canQueue(d,id,w,t));if(valid.length!==d.queue.length){d.queue=valid;changed=true}
 if(w.phase!=='live')return changed;
 // Start the full 24-hour timer when the server actually connects the two members.
 let scheduled=!!d.queueBatchPending,start=t;
 if(d.queueBatchPending){d.queueBatchPending=false;changed=true}
 let groups=new Map();for(let id of d.queue){if(activeInSlot(d,id,w.slot))continue;let key=isSaturday(d,t)?satAnswer(d,id,t):'all';if(!groups.has(key))groups.set(key,[]);groups.get(key).push(id)}
 for(const group of groups.values())for(const [a,b] of positionPairs(d,group,Math.random,t)){let room=createRoom(d,a,b,'random',start);room.matchMode=scheduled?'scheduled':'live';room.matchSlot=w.slot;changed=true}
 return changed
}
function enqueueMatch(d,id,t=Date.now()){let w=matchWindow(t);if(!canQueue(d,id,w,t))return false;if(d.queueSlot!==w.slot){d.queue=[];d.queueSlot=w.slot;d.queueBatchPending=w.phase==='pre'}if(!d.queue.includes(id))d.queue.push(id);return true}

const user=(d,id)=>d.users.find(u=>u.id===id);
// Animal names are reserved by species/name, not by the complete nickname.
// Common and cute options are preferred; the extended pool covers the 300-account limit.
const COMMON_ALIAS_ANIMALS=`용 수달 고양이 강아지 토끼 여우 늑대 사슴 곰 호랑이 사자 판다 코알라 기린 코끼리 얼룩말 하마 코뿔소 캥거루 다람쥐 햄스터 고슴도치 너구리 레서판다 원숭이 고릴라 침팬지 오랑우탄 나무늘보 카피바라 미어캣 알파카 라마 양 염소 소 말 당나귀 돼지 멧돼지 물소 낙타 치타 표범 재규어 퓨마 스라소니 하이에나 자칼 족제비 담비 오소리 스컹크 몽구스 두더지 박쥐 날다람쥐 비버 마멋 프레리도그 친칠라 웜뱃 쿼카 타조 펭귄 부엉이 올빼미 독수리 매 송골매 참새 까치 까마귀 비둘기 백조 오리 거위 병아리 공작 앵무새 홍학 두루미 해오라기 제비 딱따구리 물총새 벌새 키위 해달 물개 바다사자 바다코끼리 고래 돌고래 범고래 상어 가오리 해마 문어 오징어 해파리 불가사리 게 가재 새우 조개 달팽이 거북이 악어 도마뱀 카멜레온 이구아나 뱀 개구리 도롱뇽 연어 금붕어 잉어 복어 나비 꿀벌 무당벌레 반딧불이 잠자리 개미 토끼박쥐`.split(/\s+/);
const EXTRA_ALIAS_ANIMALS=`북극곰 불곰 반달가슴곰 안경곰 말레이곰 북극여우 사막여우 코요테 아프리카들개 마눌고양이 서벌 카라칼 삵 오셀롯 눈표범 구름표범 사향고양이 수리부엉이 유럽지빠귀 물까치 어치 찌르레기 직박구리 박새 곤줄박이 동고비 오목눈이 멧새 멧비둘기 노랑턱멧새 동박새 쏙독새 때까치 꾀꼬리 후투티 종다리 파랑새 뻐꾸기 칼새 할미새 굴뚝새 솔새 솔부엉이 소쩍새 황조롱이 참매 새매 수리 흰꼬리수리 콘도르 황새 왜가리 백로 따오기 저어새 펠리컨 가마우지 갈매기 제비갈매기 알바트로스 슴새 퍼핀 도요새 물떼새 논병아리 뿔논병아리 뜸부기 쇠물닭 검은머리물떼새 댕기물떼새 따개비 청둥오리 원앙 홍머리오리 흰뺨검둥오리 기러기 쇠기러기 가창오리 고니 흑고니 꿩 메추라기 자고새 금계 큰부리새 코뿔새 잉꼬 모란앵무 왕관앵무 회색앵무 잣까마귀 카카포 에뮤 화식조 레아 코카투 오색딱따구리 청딱따구리 물수리 흰기러기 순록 무스 고라니 노루 말사슴 영양 가젤 임팔라 오릭스 누 검은영양 겜스 산양 무플론 아이벡스 비쿠냐 과나코 야크 들소 아메리카들소 봉고 오카피 아르마딜로 천산갑 개미핥기 땅돼지 바늘두더지 오리너구리 주머니쥐 태즈메이니아데빌 주머니하늘다람쥐 반디쿠트 코주부원숭이 맨드릴 바분 긴팔원숭이 일본원숭이 여우원숭이 아이아이 황금원숭이 마모셋 타마린 안경원숭이 기니피그 데구 저빌 피카 레밍 포큐파인 황금두더지 땃쥐 사향쥐 툰드라늑대 붉은늑대 회색물범 점박이물범 코끼리물범 바다표범 듀공 매너티 향유고래 혹등고래 대왕고래 밍크고래 일각고래 벨루가 큰돌고래 참돌고래 쇠돌고래 강돌고래 바다거북 붉은귀거북 장수거북 자라 육지거북 늑대거북 비단뱀 보아뱀 코브라 살무사 방울뱀 능구렁이 유혈목이 무자치 구렁이 아나콘다 게코 왕도마뱀 아홀로틀 청개구리 황소개구리 두꺼비 맹꽁이 무당개구리 황금개구리 산개구리 옆새우 소라 전복 굴 홍합 가리비 바지락 대합 우렁이 민달팽이 해삼 성게 갯지렁이 갑오징어 한치 꼴뚜기 낙지 주꾸미 앵무조개 투구게 꽃게 대게 소라게 집게 바닷가재 크릴 멍게 말미잘 산호 해면 청새치 참치 참돔 감성돔 광어 우럭 갈치 고등어 꽁치 멸치 정어리 청어 방어 농어 숭어 송어 산천어 열목어 미꾸라지 메기 쏘가리 빠가사리 피라미 붕어 구피 베타 네온테트라 제브라피시 디스커스 엔젤피시 흰동가리 나비고기 쥐치 퉁돔 뱀장어 붕장어 곰치 귀상어 백상아리 고래상어 청상아리 톱상어 철갑상어 만타가오리 전기가오리 홍어 아귀 심해아귀 날치 복섬 해룡 장수풍뎅이 사슴벌레 하늘소 풍뎅이 꽃무지 딱정벌레 메뚜기 여치 귀뚜라미 방아깨비 사마귀 매미 물방개 소금쟁이 물장군 장구애비 거미 타란툴라 전갈 지네 노래기 공벌레 쥐며느리 물벼룩 호랑나비 제비나비 배추흰나비 제왕나비 모시나비 박각시 누에 나방 누에나방 말벌 호박벌 뒤영벌 왕잠자리 실잠자리 장수말벌 하루살이 강도래 날도래 풀잠자리 개미귀신 쇠똥구리 뿔소라 해치 봉황 유니콘 그리핀`.split(/\s+/);
const ALIAS_ANIMALS=Object.freeze([...new Set([...COMMON_ALIAS_ANIMALS,...EXTRA_ALIAS_ANIMALS])]);
const ALIAS_ACTIONS=Object.freeze(`뽀뽀하는|수박 먹는|낮잠 자는|별 세는|하품하는|춤추는|노래하는|편지 쓰는|딸기 먹는|복숭아 먹는|쿠키 굽는|달 구경하는|책 읽는|산책하는|꿈꾸는|고개 갸웃하는|윙크하는|풍선 부는|모자 쓰는|이불 덮는|커피 마시는|차 마시는|꽃 심는|비눗방울 부는|구름 세는|피크닉 하는|눈사람 만드는|별빛 보는|파도 타는|그림 그리는|젤리 먹는|귤 까는|자장가 부르는|기지개 켜는|인사하는|우산 쓰는|눈웃음 짓는|수영하는|간식 먹는|햇볕 쬐는|리본 묶는|바람 쐬는|딸랑이 흔드는|종이접기 하는|선물 포장하는|케이크 먹는|기타 치는|달빛 산책하는|수다 떠는|하트 보내는|빙글 도는|차분히 쉬는|콧노래하는|요리하는|보물 찾는|사진 찍는|뜨개질하는|숨바꼭질 하는|꽃 구경하는|아이스크림 먹는`.split('|'));
const ALIAS_ANIMAL_SET=new Set(ALIAS_ANIMALS);
function aliasAnimal(name){const last=String(name||'').trim().split(/\s+/).at(-1);return ALIAS_ANIMAL_SET.has(last)?last:null}
function aliasAvailable(d,name,id){
 const animal=aliasAnimal(name),fold=name.trim().toLowerCase();
 return !d.users.some(u=>u.id!==id&&(String(u.alias||'').trim().toLowerCase()===fold||animal&&aliasAnimal(u.alias)===animal))
}
function chooseAnimal(pool,previous,random){
 const free=pool.filter(a=>a!==previous),common=free.filter(a=>COMMON_ALIAS_ANIMALS.includes(a)),choices=common.length?common:free;
 return choices.length?choices[Math.floor(random()*choices.length)]:null
}
function makeAnimalAlias(animal,random){return ALIAS_ACTIONS[Math.floor(random()*ALIAS_ACTIONS.length)]+' '+animal}
function generateAnimalAlias(d,id=null,random=Math.random){
 const blocked=new Set(d.users.filter(u=>u.id!==id).map(u=>aliasAnimal(u.alias)).filter(Boolean));
 const previous=aliasAnimal(user(d,id)?.alias),animal=chooseAnimal(ALIAS_ANIMALS.filter(a=>!blocked.has(a)),previous,random);
 return animal?makeAnimalAlias(animal,random):null
}
function setMemberAlias(d,member,alias){member.alias=alias;for(const r of activeRooms(d,member.id)){r.aliases??={};r.aliases[member.id]=alias}}
function renameAllAnimalAliases(d,random=Math.random){
 const members=d.users.filter(u=>!u.demoBot),reserved=new Set(d.users.filter(u=>u.demoBot).map(u=>aliasAnimal(u.alias)).filter(Boolean));
 const pool=ALIAS_ANIMALS.filter(a=>!reserved.has(a)),plan=[];
 // Plan everyone first, then commit: no partial rename on exhausted capacity.
 for(const u of members){
  const animal=chooseAnimal(pool,aliasAnimal(u.alias),random);if(!animal)return null;
  pool.splice(pool.indexOf(animal),1);plan.push([u,makeAnimalAlias(animal,random)])
 }
 for(const [u,alias] of plan)setMemberAlias(d,u,alias);
 return plan.length
}

const active=(d,id)=>d.rooms.find(r=>!r.ended&&r.pair.includes(id));
const activeRooms=(d,id)=>d.rooms.filter(r=>!r.ended&&r.pair.includes(id));
const opposite=(r,id)=>r.pair.find(x=>x!==id);
const coinFmt=n=>String(n);
const PVP_TARGET=30,PVP_REWARD=30,PVP_HEARTBEAT=5000,PVP_TIMEOUT=90000;
const DEFAULT_COIN_PRICES=Object.freeze({designated:300,priority:200,extend:100,identity:150,theme:80,font:60,gamepass:300});
const GIFT_TYPES={designated:{name:'매칭 상대 지정권',icon:'target',description:'승인된 회원들의 자기소개서를 확인하고, 원하는 상대를 직접 지정해 매칭할 수 있어요.'},priority:{name:'우선 매칭권',icon:'bolt',description:'마스터에게 우선 매칭을 요청해 운영 시간 전에도 상대를 연결받을 수 있어요.'},extend:{name:'대화 연장권',icon:'clock',description:'대화 중 연장권을 사용하고 상대가 동의하면 두 사람 모두 총 48시간까지 대화할 수 있어요.'},identity:{name:'정체 확인하기 티켓',icon:'eye',description:'대화 중 티켓을 사용하고 상대가 동의하면 나에게만 상대의 가입 닉네임이 공개돼요.'},theme:{name:'테마 변경권',icon:'palette',description:'배경, 카드, 포인트, 글자 색상을 원하는 RGB로 설정해 나만의 테마를 꾸며요.'},font:{name:'글꼴 변경권',icon:'type',description:'15가지 글꼴을 미리 비교하고 마음에 드는 글꼴을 내 화면에 적용해요.'},gamepass:{name:'게임 횟수 추가권',icon:'blocks',description:'사용한 날 혼자 하는 미니게임 횟수를 2회 추가해요. 추가 횟수는 한국시간 자정에 초기화돼요.'}};
const DEFAULT_THEME={background:'#09090b',panel:'#151416',accent:'#ff84b2',text:'#f9f5f8'};
const THEME_ROLES=[['background','전체 배경'],['panel','카드 · 대화방'],['accent','포인트 · 버튼'],['text','기본 글자']];
const PERSONAL_FONTS=[
 {key:'noto',name:'Noto Sans KR',display:'노토 산스 KR',family:'Noto Sans KR',fallback:'sans-serif',weights:'wght@400;700'},
 {key:'nanum-gothic',display:'나눔고딕',family:'Nanum Gothic',fallback:'sans-serif',weights:'wght@400;700'},
 {key:'gowun-dodum',display:'고운돋움',family:'Gowun Dodum',fallback:'sans-serif'},
 {key:'jua',display:'주아체',family:'Jua',fallback:'sans-serif'},
 {key:'do-hyeon',display:'도현체',family:'Do Hyeon',fallback:'sans-serif'},
 {key:'black-han',display:'검은고딕',family:'Black Han Sans',fallback:'sans-serif'},
 {key:'nanum-myeongjo',display:'나눔명조',family:'Nanum Myeongjo',fallback:'serif',weights:'wght@400;700'},
 {key:'song-myung',display:'송명체',family:'Song Myung',fallback:'serif'},
 {key:'gowun-batang',display:'고운바탕',family:'Gowun Batang',fallback:'serif',weights:'wght@400;700'},
 {key:'diphylleia',display:'디필리아',family:'Diphylleia',fallback:'serif'},
 {key:'gaegu',display:'개구체',family:'Gaegu',fallback:'sans-serif',weights:'wght@400;700'},
 {key:'nanum-pen',display:'나눔손글씨 펜',family:'Nanum Pen Script',fallback:'serif'},
 {key:'single-day',display:'싱글데이',family:'Single Day',fallback:'sans-serif'},
 {key:'east-sea',display:'동해독도체',family:'East Sea Dokdo',fallback:'serif'},
 {key:'yeon-sung',display:'연성체',family:'Yeon Sung',fallback:'serif'}
];
const DIFFICULTY_REWARDS=[[1,'쉬움',20],[2,'보통',30],[4,'어려움',50]];
const MINI_GAMES=[
 {id:'blocks',name:'연어 블록',kind:'낙하형 블록 퍼즐',icon:'blocks',reward:{metric:'lines',unit:'줄',tiers:[[30,10],[50,20],[70,30],[100,50]]}},
 {id:'number',name:'연어 숫자 퍼즐',kind:'2048 계열 숫자 퍼즐',icon:'number',reward:{metric:'score',unit:'점',tiers:[[3000,10],[5000,20],[7000,30],[10000,50]],tileBonus:{threshold:2048,coins:50}}},
 {id:'omok',name:'오목',kind:'AI 대전',icon:'omok',reward:{metric:'win',difficultyRewards:DIFFICULTY_REWARDS}},
 {id:'spider',name:'스파이더 카드게임',kind:'카드게임',icon:'cards',reward:{metric:'win',difficultyRewards:DIFFICULTY_REWARDS}},
 {id:'mines',name:'지뢰찾기',kind:'논리 퍼즐',icon:'mines',reward:{metric:'win',difficultyRewards:DIFFICULTY_REWARDS}},
 {id:'sudoku',name:'스도쿠',kind:'숫자 논리 퍼즐',icon:'sudoku',reward:{metric:'win',difficultyRewards:DIFFICULTY_REWARDS}}
];
const BLOCK_COLS=9,BLOCK_ROWS=18,BLOCK_SHAPE_VERSION=2;
// Seven mathematical four-cell polyominoes, with the app's original board and colors.
const BLOCK_SHAPES=[
 [[0,0],[1,0],[2,0],[3,0]], // I
 [[0,0],[1,0],[0,1],[1,1]], // O
 [[0,0],[1,0],[2,0],[1,1]], // T
 [[1,0],[2,0],[0,1],[1,1]], // S
 [[0,0],[1,0],[1,1],[2,1]], // Z
 [[0,0],[0,1],[1,1],[2,1]], // J
 [[2,0],[0,1],[1,1],[2,1]]  // L
];

const NUMBER_SIZE=5;
const NUMBER_DIRECTIONS=['left','up','down','right'];
const SPIDER_COLUMNS=10,SPIDER_SETS=8,SPIDER_DECK_VERSION=2,SPIDER_SUITS=['♠','♥','♣','♦'],SPIDER_RANKS=['','A','2','3','4','5','6','7','8','9','10','J','Q','K'];
const OMOK_SIZE=15,OMOK_DIRS=[[0,1],[1,0],[1,1],[1,-1]];
const findFont=key=>PERSONAL_FONTS.find(f=>f.key===key);
const hexOK=x=>typeof x==='string'&&/^#[0-9a-f]{6}$/i.test(x);
const colorRGB=x=>[1,3,5].map(i=>parseInt(x.slice(i,i+2),16));
const rgbHex=rgb=>'#'+rgb.map(x=>Math.max(0,Math.min(255,Math.round(x))).toString(16).padStart(2,'0')).join('');
function endRoom(d,r,at,reason){if(r.ended)return;refundPendingChatTickets(d,r);r.ended=at;r.endReason=reason;/* An ending room does not cancel a valid reservation for the next midnight. */}
function clean(d,t=now(d)){let changed=false;for(const r of d.rooms){if(!r.ended&&t>=r.expires){endRoom(d,r,r.expires,'시간 종료');changed=true}if(r.ended&&t>=r.ended+12*H&&!r.purged){r.messages=[];r.purged=true;changed=true}}return changed}
function createRoom(d,a,b,kind='random',t=now(d)){const blocked=pairExclusionReason(d,a,b,t);if(a===b||blocked)throw new Error(blocked||'같은 회원끼리 매칭할 수 없어요.');let r={id:uid(),kind,pair:[a,b],started:t,expires:t+24*H,extended:false,extend:[],extensionRequest:null,reveal:{requester:null,accepted:false},identityChecks:{},ended:null,messages:[],purged:false,aliases:{[a]:user(d,a).alias,[b]:user(d,b).alias},nicks:{[a]:user(d,a).nick,[b]:user(d,b).nick}};if(isSaturday(d,t)&&sameSaturdayAnswer(d,a,b,t)){r.saturday={date:nextSaturdayDate(d,t),questionId:d.saturdayQuestion.id,choice:satAnswer(d,a,t)};r.messages.push({system:true,text:'토요일 질문에 같은 답변을 선택해 연결된 대화입니다.',time:t})}if(kind==='designated')r.messages.push({system:true,text:'매칭 상대 지정권으로 연결된 대화입니다.',time:t});if(kind==='swipe')r.messages.push({system:true,text:'스와이핑 이벤트에서 서로 좋아요를 선택해 연결된 대화입니다.',time:t});if(kind==='priority')r.messages.push({system:true,text:'마스터 우선 매칭으로 연결된 대화입니다.',time:t});if(b==='bot')r.messages.push({from:b,text:'안녕하세요! 편하게 이야기 나눠요.',time:t});r.matchSlot=roomMatchSlot(r);d.rooms.push(r);if(d.queueSlot==null||d.queueSlot===r.matchSlot)d.queue=d.queue.filter(id=>id!==a&&id!==b);return r}
function peerName(r,id){const peer=opposite(r,id);return hasIdentityAccess(r,id)?r.nicks[peer]:r.aliases[peer]||'익명 상대'}
function hasIdentityAccess(r,id){return !!(r?.reveal?.accepted||r?.identityChecks?.[id]?.status==='accepted')}
function identityRequest(r,id){const q=r?.identityChecks?.[id];return q?.status==='pending'?q:null}
function pendingExtension(r){return r?.extensionRequest?.status==='pending'?r.extensionRequest:null}
function canRequestIdentity(d,r,id){return !!(r&&!r.ended&&r.pair.includes(id)&&now(d)<r.expires&&!hasIdentityAccess(r,id)&&!identityRequest(r,id)&&countGift(d,id,'identity')>0)}
function canRequestExtension(d,r,id){return !!(r&&!r.ended&&r.pair.includes(id)&&now(d)<r.expires&&!r.swipeDeadline&&!r.extended&&!pendingExtension(r)&&countGift(d,id,'extend')>0)}
function refundChatTicket(d,q,type){if(q?.reserved){q.reserved=false;if(user(d,q.requester))giftChange(d,q.requester,type,1,'반환')}}
function refundPendingChatTickets(d,r){let q=pendingExtension(r);if(q){refundChatTicket(d,q,'extend');q.status='expired';q.resolvedAt=now(d);r.extend=[]}for(const q of Object.values(r.identityChecks||{})){if(q.status==='pending'){refundChatTicket(d,q,'identity');q.status='expired';q.resolvedAt=now(d)}}}
function requestIdentity(d,r,id){if(!canRequestIdentity(d,r,id))return false;giftChange(d,id,'identity',-1,'사용');(r.identityChecks??={})[id]={requester:id,status:'pending',reserved:true,requestedAt:now(d)};addNote(r,'정체 확인하기 티켓 요청이 전송되었습니다.',now(d));return true}
function acceptReveal(d,r,id){if(!r||r.ended||!r.pair.includes(id)||now(d)>=r.expires)return false;let q=identityRequest(r,opposite(r,id));if(!q)return false;q.status='accepted';q.reserved=false;q.resolvedAt=now(d);addNote(r,'정체 확인 요청에 동의했습니다. 요청자에게만 상대의 가입 닉네임이 공개되었습니다.',now(d));return true}
function declineIdentity(d,r,id){if(!r||r.ended||!r.pair.includes(id)||now(d)>=r.expires)return false;let q=identityRequest(r,opposite(r,id));if(!q)return false;refundChatTicket(d,q,'identity');q.status='declined';q.resolvedAt=now(d);addNote(r,'정체 확인 요청이 거절되었습니다. 티켓은 요청자에게 반환되었습니다.',now(d));return true}
function extendRoom(d,r,id){if(!r||r.ended||r.swipeDeadline||r.extended||!r.pair.includes(id)||now(d)>=r.expires)return false;let q=pendingExtension(r);if(q){if(q.requester===id)return false;q.status='accepted';q.reserved=false;q.resolvedAt=now(d);r.extend=[q.requester,id];r.extended=true;r.expires=r.started+48*H;addNote(r,'대화 연장에 동의했습니다. 두 사람 모두 매칭 시작 시점부터 총 48시간 동안 대화할 수 있어요.',now(d));return true}if(!canRequestExtension(d,r,id))return false;giftChange(d,id,'extend',-1,'사용');r.extensionRequest={requester:id,status:'pending',reserved:true,requestedAt:now(d)};r.extend=[id];addNote(r,'대화 연장권 사용 요청이 전송되었습니다.',now(d));return true}
function declineExtension(d,r,id){if(!r||r.ended||r.swipeDeadline||r.extended||!r.pair.includes(id)||now(d)>=r.expires)return false;let q=pendingExtension(r);if(!q||q.requester===id)return false;refundChatTicket(d,q,'extend');q.status='declined';q.resolvedAt=now(d);r.extend=[];addNote(r,'대화 연장 요청이 거절되었습니다. 연장권은 요청자에게 반환되었습니다.',now(d));return true}
function addNote(r,text,t){r.messages.push({system:true,text,time:t})}
function countGift(d,id,type){return Math.max(0,Number(d.gifts?.[id]?.[type])||0)}
function totalGifts(d,id){return Object.keys(GIFT_TYPES).reduce((sum,type)=>sum+countGift(d,id,type),0)}
function pendingPriority(d,id){return (d.priorityRequests||[]).find(x=>x.userId===id&&x.status==='pending')}
function giftChange(d,id,type,delta,action,t=now(d)){let bag=d.gifts[id]||(d.gifts[id]={});bag[type]=countGift(d,id,type)+delta;d.giftLogs.unshift({id:uid(),userId:id,nick:user(d,id)?.nick||'탈퇴 회원',type,delta,action,time:t})}
function grantGift(d,t,type,qty){if(t.status!=='approved'||t.demoBot||!GIFT_TYPES[type]||!Number.isInteger(qty)||qty<1||qty>99)return false;giftChange(d,t.id,type,qty,'지급');return true}
function selectionStatus(d,x,allowPriority,requesterId){const repeat=requesterId&&pairExclusionReason(d,requesterId,x.id);if(repeat)return repeat;if(!allowPriority&&pendingPriority(d,x.id))return '우선 매칭 대기';if(requesterId&&!compatiblePositions(user(d,requesterId)?.position,x.position))return '포지션 불일치';if(requesterId&&isSaturday(d)){if(!saturdayEligible(d,x.id)||!saturdayEligible(d,requesterId))return '질문 미응답';if(!sameSaturdayAnswer(d,requesterId,x.id))return '답변 불일치'}return ''}
function canUseDesignated(d,u){return u?.status==='approved'&&!!normalizePosition(u.position)&&!active(d,u.id)&&!pendingPriority(d,u.id)&&countGift(d,u.id,'designated')>0&&open(d)&&saturdayEligible(d,u.id)}
function approvedOthers(d,id){return d.users.filter(x=>x.id!==id&&x.status==='approved'&&!x.demoBot)}
function validPriority(d,requestId,targetId){let q=d.priorityRequests.find(x=>x.id===requestId&&x.status==='pending'),u=q&&user(d,q.userId),t=user(d,targetId);return u&&t&&u.id!==t.id&&!u.demoBot&&!t.demoBot&&u.status==='approved'&&t.status==='approved'&&!active(d,u.id)&&compatiblePositions(u.position,t.position)&&sameSaturdayAnswer(d,u.id,t.id)&&!pairExclusionReason(d,u.id,t.id)?{q,u,t}:null}
function isSaturday(d,t=now(d)){let k=new Date(t+9*H),day=k.getUTCDay(),hour=k.getUTCHours();return (day===5&&hour>=21)||(day===6&&hour<21)}
function nextSaturdayDate(d,t=now(d)){return new Date(t+((6-dayIdx(t)+7)%7)*DAY+9*H).toISOString().slice(0,10)}
function saturdayKey(d,t=now(d)){return d.saturdayQuestion?`${nextSaturdayDate(d,t)}|${d.saturdayQuestion.id}`:null}
function saturdayAnswers(d,t=now(d)){let key=saturdayKey(d,t);return key?(d.saturdayAnswers[key]||{}):{}}
function satAnswer(d,id,t=now(d)){if(!isSaturday(d,t)||!d.saturdayQuestion)return null;let a=saturdayAnswers(d,t)[id];return Number.isInteger(a?.choice)&&a.choice>=0&&a.choice<3?a.choice:null}
function saturdayEligible(d,id,t=now(d)){return !isSaturday(d,t)||satAnswer(d,id,t)!==null}
function sameSaturdayAnswer(d,a,b,t=now(d)){return !isSaturday(d,t)||(satAnswer(d,a,t)!==null&&satAnswer(d,a,t)===satAnswer(d,b,t))}
function getPersonalTheme(u){let t=u?.personalTheme;return t&&THEME_ROLES.every(([k])=>hexOK(t[k]))?Object.fromEntries(THEME_ROLES.map(([k])=>[k,t[k].toLowerCase()])):null}
function luminance(hex){const [r,g,b]=colorRGB(hex).map(n=>{n/=255;return n<=.04045?n/12.92:((n+.055)/1.055)**2.4});return .2126*r+.7152*g+.0722*b}
function contrastRatio(a,b){let x=luminance(a),y=luminance(b);return (Math.max(x,y)+.05)/(Math.min(x,y)+.05)}
function themeError(t){if(!t||!THEME_ROLES.every(([k])=>hexOK(t[k])))return '네 가지 색상을 RGB 0~255 범위에서 선택해 주세요.';return ''}
function gameMaxReward(game){return game.reward.metric==='win'?(game.reward.difficultyRewards?Math.max(...game.reward.difficultyRewards.map(x=>x[2])):game.reward.coins):game.reward.tiers.reduce((sum,t)=>sum+t[1],0)+(game.reward.tileBonus?.coins||0)}
function calculateGameReward(gameId,result){let game=MINI_GAMES.find(g=>g.id===gameId);if(!game||!result||typeof result!=='object')return null;let rule=game.reward;if(rule.metric==='win'){if(typeof result.won!=='boolean')return null;let coins=rule.coins;if(rule.difficultyRewards){let tier=rule.difficultyRewards.find(x=>x[0]===result.difficulty);if(!tier)return null;coins=tier[2]}return result.won?coins:0}let amount=result[rule.metric];if(!Number.isSafeInteger(amount)||amount<0)return null;if(rule.tileBonus&&result.highest!==undefined&&(!Number.isSafeInteger(result.highest)||result.highest<0))return null;return rule.tiers.reduce((sum,[threshold,coins])=>sum+(amount>=threshold?coins:0),0)+tileBonusReward(rule,result)}
function tileBonusReward(rule,result){return rule.tileBonus&&Number.isSafeInteger(result.highest)&&result.highest>=rule.tileBonus.threshold?rule.tileBonus.coins:0}
function coinBalance(d,id){const value=Number(d.coins?.[id]||0);return Number.isSafeInteger(value)&&value>=0?value:0}
function coinChange(d,id,delta,action,detail=''){if(!Number.isSafeInteger(delta)||!delta||!user(d,id))return false;let next=coinBalance(d,id)+delta;if(!Number.isSafeInteger(next)||next<0)return false;d.coins[id]=next;d.coinLogs.unshift({id:uid(),userId:id,nick:user(d,id).nick,delta,action,detail,time:now(d),balance:next});return true}
function coinPrice(d,type){const n=Number(d.coinPrices?.[type]);return Number.isSafeInteger(n)&&n>0&&n<=1000000?n:null}
// Each account can buy two of each item per Korean calendar week.
// The full, persistent purchase log is the source of truth, including purchases
// made earlier this week before the limit was introduced. Grants/uses are separate.
const WEEKLY_ITEM_LIMIT=2;
function kstWeekStart(t=Date.now()){
 const k=new Date(t+9*H),day=k.getUTCDay();
 return Date.UTC(k.getUTCFullYear(),k.getUTCMonth(),k.getUTCDate()-((day+6)%7))-9*H;
}
function weeklyPurchases(d,id,t=Date.now()){
 const start=kstWeekStart(t),end=start+7*DAY,counts=Object.fromEntries(Object.keys(GIFT_TYPES).map(k=>[k,0]));
 for(const row of d.giftLogs||[]){
  if(row.userId===id&&row.action==='구매'&&Object.hasOwn(counts,row.type)&&Number.isSafeInteger(row.delta)&&row.delta>0&&row.time>=start&&row.time<end)counts[row.type]=Math.min(WEEKLY_ITEM_LIMIT,counts[row.type]+row.delta);
 }
 return {start,counts};
}
function emptyBlockRow(){return Array(BLOCK_COLS).fill(0)}
function newBlockState(owner){return {ownerId:owner,roundId:uid(),shapeVersion:BLOCK_SHAPE_VERSION,board:Array.from({length:BLOCK_ROWS},emptyBlockRow),bag:[],next:null,held:null,holdUsed:false,piece:null,lines:0,score:0,level:1,streak:0,status:'ready',lastGravity:Date.now(),settlement:null,reason:''}}
function blockRandom(g){if(g.rng===undefined)return Math.random();let x=g.rng|0;x^=x<<13;x^=x>>>17;x^=x<<5;g.rng=x>>>0;return g.rng/4294967296}
function blockBag(g){if(!g.bag.length){g.bag=BLOCK_SHAPES.map((_,i)=>i);for(let i=g.bag.length-1;i>0;i--){let j=Math.floor(blockRandom(g)*(i+1));[g.bag[i],g.bag[j]]=[g.bag[j],g.bag[i]]}}return g.bag.pop()}
function blockBounds(cells){return {w:Math.max(...cells.map(c=>c[0]))+1,h:Math.max(...cells.map(c=>c[1]))+1}}
function blockFits(board,p,x=p.x,y=p.y,cells=p.cells){return cells.every(([cx,cy])=>{let bx=x+cx,by=y+cy;return bx>=0&&bx<BLOCK_COLS&&by>=0&&by<BLOCK_ROWS&&!board[by][bx]})}
function placeBlockKind(g,kind){if(!BLOCK_SHAPES[kind]){g.piece=null;return false}let cells=BLOCK_SHAPES[kind].map(c=>[...c]),p={kind,cells,x:Math.floor((BLOCK_COLS-blockBounds(cells).w)/2),y:0};if(!blockFits(g.board,p)){g.piece=null;return false}g.piece=p;return true}
function spawnBlock(g){let kind=g.next===null?blockBag(g):g.next;g.next=blockBag(g);return placeBlockKind(g,kind)}
function holdBlock(g){if(!g.piece||g.holdUsed)return null;let previous=g.held;g.held=g.piece.kind;g.holdUsed=true;return previous===null?spawnBlock(g):placeBlockKind(g,previous)}
function shiftBlock(g,dx,dy){let p=g.piece;if(!p||!blockFits(g.board,p,p.x+dx,p.y+dy))return false;p.x+=dx;p.y+=dy;return true}
function rotateBlock(g){let p=g.piece;if(!p)return false;let h=blockBounds(p.cells).h,cells=p.cells.map(([x,y])=>[h-1-y,x]);for(const dy of [0,-1,-2,-3])for(const dx of [0,-1,1,-2,2,-3,3]){if(blockFits(g.board,p,p.x+dx,p.y+dy,cells)){p.cells=cells;p.x+=dx;p.y+=dy;return true}}return false}
function blockDropDistance(g){let p=g.piece;if(!p)return 0;let n=0;while(blockFits(g.board,p,p.x,p.y+n+1))n++;return n}
function clearBlockRows(g){let remain=g.board.filter(row=>!row.every(Boolean)),cleared=BLOCK_ROWS-remain.length;if(cleared){g.board=[...Array.from({length:cleared},emptyBlockRow),...remain];g.lines+=cleared;g.streak+=1;g.score+=cleared*80+cleared*(cleared-1)*40+Math.max(0,g.streak-1)*20;g.level=1+Math.floor(g.lines/8)}else{g.streak=0}return cleared}
function lockBlock(g){let p=g.piece;if(!p||!blockFits(g.board,p))return false;for(const [x,y] of p.cells)g.board[p.y+y][p.x+x]=p.kind+1;clearBlockRows(g);g.holdUsed=false;return spawnBlock(g)}
function blockGravity(g){return Math.max(165,900-(g.level-1)*55)}
function newNumberState(owner){return {ownerId:owner,roundId:uid(),board:Array.from({length:NUMBER_SIZE},()=>Array(NUMBER_SIZE).fill(0)),score:0,moves:0,highest:0,lastGain:0,merges:0,mergedCells:[],spawned:null,status:'ready',reason:'',settlement:null}}
function mergeNumberLine(line){let nonzero=line.filter(Boolean),out=[],merged=[],gain=0;for(let i=0;i<nonzero.length;i++){if(i+1<nonzero.length&&nonzero[i]===nonzero[i+1]&&Number.isSafeInteger(nonzero[i]*2)){let value=nonzero[i]*2;merged.push(out.length);out.push(value);gain+=value;i++}else out.push(nonzero[i])}while(out.length<NUMBER_SIZE)out.push(0);return {values:out,gain,merged}}
function numberCoordinates(line,direction){let coords=[];for(let k=0;k<NUMBER_SIZE;k++){let reverse=NUMBER_SIZE-1-k;coords.push(direction==='left'?[line,k]:direction==='right'?[line,reverse]:direction==='up'?[k,line]:[reverse,line])}return coords}
function numberCanMove(board){for(let r=0;r<NUMBER_SIZE;r++)for(let c=0;c<NUMBER_SIZE;c++){let x=board[r][c];if(!x||c+1<NUMBER_SIZE&&x===board[r][c+1]&&Number.isSafeInteger(x*2)||r+1<NUMBER_SIZE&&x===board[r+1][c]&&Number.isSafeInteger(x*2))return true}return false}
function numberSpawn(g,initial=false){let empty=[];for(let r=0;r<NUMBER_SIZE;r++)for(let c=0;c<NUMBER_SIZE;c++)if(!g.board[r][c])empty.push([r,c]);if(!empty.length)return false;let [r,c]=empty[Math.floor(Math.random()*empty.length)],value=initial?2:g.moves%7===0?8:Math.random()<.88?2:4;g.board[r][c]=value;g.spawned=r*NUMBER_SIZE+c;g.highest=Math.max(g.highest,value);return true}
function applyNumberMove(g,direction){if(!NUMBER_DIRECTIONS.includes(direction))return false;let next=Array.from({length:NUMBER_SIZE},()=>Array(NUMBER_SIZE).fill(0)),score=0,mergedCells=[];for(let line=0;line<NUMBER_SIZE;line++){let coords=numberCoordinates(line,direction),result=mergeNumberLine(coords.map(([r,c])=>g.board[r][c]));score+=result.gain;for(let k=0;k<coords.length;k++){let [r,c]=coords[k];next[r][c]=result.values[k];if(result.merged.includes(k))mergedCells.push(r*NUMBER_SIZE+c)}}let changed=next.some((row,r)=>row.some((v,c)=>v!==g.board[r][c]));if(!changed)return false;g.board=next;g.moves++;g.mergedCells=mergedCells;g.merges=mergedCells.length;g.lastGain=score+Math.max(0,g.merges-1)*20;g.score+=g.lastGain;g.highest=Math.max(g.highest,...next.flat());g.spawned=null;numberSpawn(g);return true}
function newSpiderState(owner,difficulty=1){return {ownerId:owner,roundId:uid(),deckVersion:SPIDER_DECK_VERSION,difficulty:[1,2,4].includes(difficulty)?difficulty:1,columns:Array.from({length:SPIDER_COLUMNS},()=>[]),stock:[],completed:[],moves:0,status:'ready',selection:null,hint:null,undo:[],message:'',settlement:null,reason:''}}
// Two ordinary 52-card decks in every new difficulty: exactly two of
// each (suit, rank). Legacy rounds are not reshuffled or lost on deployment.
function spiderDeck(){let deck=[];for(let copy=0;copy<2;copy++)for(let suit=0;suit<4;suit++)for(let rank=1;rank<=13;rank++)deck.push({id:copy*52+suit*13+rank,suit,rank,up:false});for(let i=deck.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[deck[i],deck[j]]=[deck[j],deck[i]]}return deck}
function spiderInitialize(g){let deck=spiderDeck(),visible=g.difficulty===1?3:1;g.deckVersion=SPIDER_DECK_VERSION;for(let c=0;c<SPIDER_COLUMNS;c++){for(let i=0;i<(c<4?6:5);i++)g.columns[c].push(deck.pop());for(let i=Math.max(0,g.columns[c].length-visible);i<g.columns[c].length;i++)g.columns[c][i].up=true}g.stock=deck;g.status='playing';return g}
function spiderRequiresSuit(g){return g?.deckVersion!==SPIDER_DECK_VERSION||g.difficulty===4}
function spiderRequiresTargetSuit(g){return g?.deckVersion===SPIDER_DECK_VERSION&&g.difficulty===4}
function spiderRun(col,index,g){if(!Number.isInteger(index)||index<0||index>=col.length||!col[index].up)return false;const sameSuit=spiderRequiresSuit(g);for(let i=index+1;i<col.length;i++)if(!col[i].up||(sameSuit&&col[i].suit!==col[i-1].suit)||col[i].rank!==col[i-1].rank-1)return false;return true}
function spiderCanMove(g,from,index,to){if(!Number.isInteger(from)||!Number.isInteger(to)||from<0||from>=SPIDER_COLUMNS||to<0||to>=SPIDER_COLUMNS||from===to)return false;let src=g.columns[from],dest=g.columns[to];if(!spiderRun(src,index,g))return false;return !dest.length||!!dest.at(-1).up&&dest.at(-1).rank===src[index].rank+1&&(!spiderRequiresTargetSuit(g)||dest.at(-1).suit===src[index].suit)}
function spiderReveal(col){if(col.length)col.at(-1).up=true}
function spiderCollect(g){let found=0;for(let col of g.columns){while(col.length>=13){let i=col.length-13;if(col[i].rank!==13||!spiderRun(col,i,g))break;let suit=col.slice(i).every(card=>card.suit===col[i].suit)?col[i].suit:-1;col.splice(i,13);g.completed.push(suit);spiderReveal(col);found++}}return found}
function spiderWon(g){return g.completed.length===SPIDER_SETS&&g.stock.length===0&&g.columns.every(c=>!c.length)}
function spiderSnapshot(g){return {columns:structuredClone(g.columns),stock:structuredClone(g.stock),completed:g.completed.slice(),moves:g.moves}}
function spiderRemember(g){g.undo.push(spiderSnapshot(g));if(g.undo.length>200)g.undo.shift()}
function spiderAfterAction(g){g.moves++;g.selection=null;g.hint=null;let n=spiderCollect(g);g.message=n?n+'개 카드 세트를 완성했어요!':''}
function applySpiderMove(g,from,index,to){if(!spiderCanMove(g,from,index,to))return false;spiderRemember(g);g.columns[to].push(...g.columns[from].splice(index));spiderReveal(g.columns[from]);spiderAfterAction(g);return true}
function applySpiderDeal(g){if(g.stock.length<SPIDER_COLUMNS)return false;spiderRemember(g);for(let i=0;i<SPIDER_COLUMNS;i++){let card=g.stock.pop();card.up=true;g.columns[i].push(card)}spiderAfterAction(g);return true}
function applySpiderUndo(g){let s=g.undo.pop();if(!s)return false;Object.assign(g,s);g.selection=null;g.hint=null;g.message='이전 상태로 돌렸어요.';return true}
function findSpiderHint(g){let best=null;for(let from=0;from<SPIDER_COLUMNS;from++){let src=g.columns[from];for(let index=0;index<src.length;index++){if(!spiderRun(src,index,g))continue;for(let to=0;to<SPIDER_COLUMNS;to++){if(!spiderCanMove(g,from,index,to))continue;let dest=g.columns[to],same=dest.length&&dest.at(-1).suit===src[index].suit;if(!dest.length&&index===0)continue;let score=(dest.length?(spiderRequiresSuit(g)?same?12:2:12):0)+(index>0&&!src[index-1].up?25:0)+(src.length-index);if(!best||score>best.score)best={from,index,to,score}}}}return best}
function newOmokState(owner,difficulty=1){return {ownerId:owner,roundId:uid(),difficulty:[1,2,4].includes(difficulty)?difficulty:1,board:Array.from({length:OMOK_SIZE},()=>Array(OMOK_SIZE).fill(0)),moves:[],turn:1,status:'ready',winner:null,winningLine:[],settlement:null,reason:''}}
function omokIn(r,c){return Number.isInteger(r)&&Number.isInteger(c)&&r>=0&&c>=0&&r<OMOK_SIZE&&c<OMOK_SIZE}
function omokLineWin(board,r,c,side){if(!omokIn(r,c)||board[r][c]!==side)return [];for(let [dr,dc] of OMOK_DIRS){let line=[[r,c]];for(let sign of [-1,1])for(let n=1;n<OMOK_SIZE;n++){let rr=r+dr*n*sign,cc=c+dc*n*sign;if(!omokIn(rr,cc)||board[rr][cc]!==side)break;line.push([rr,cc])}if(line.length>=5)return line}return []}
function omokCandidates(board){let marked=new Set(),hasStone=false;for(let r=0;r<OMOK_SIZE;r++)for(let c=0;c<OMOK_SIZE;c++)if(board[r][c]){hasStone=true;for(let dr=-2;dr<=2;dr++)for(let dc=-2;dc<=2;dc++){let rr=r+dr,cc=c+dc;if(omokIn(rr,cc)&&!board[rr][cc])marked.add(rr*OMOK_SIZE+cc)}}if(!hasStone)return [{r:7,c:7}];return [...marked].map(i=>({r:Math.floor(i/OMOK_SIZE),c:i%OMOK_SIZE}))}
function omokPotential(board,r,c,side){let score=0,wins=0,openThrees=0,winning=false,opponent=3-side;for(let [dr,dc] of OMOK_DIRS){let line=[];for(let k=-4;k<=4;k++){let rr=r+dr*k,cc=c+dc*k;line.push(k===0?side:omokIn(rr,cc)?board[rr][cc]:-1)}let l=4,h=4;while(l>0&&line[l-1]===side)l--;while(h<8&&line[h+1]===side)h++;let len=h-l+1,ends=Number(l>0&&line[l-1]===0)+Number(h<8&&line[h+1]===0);if(len>=5){winning=true;continue}let shape=0;if(len===4)shape=ends===2?42000:ends===1?6500:0;else if(len===3){shape=ends===2?1800:ends===1?250:0;if(ends===2)openThrees++}else if(len===2)shape=ends===2?90:ends===1?20:0;else shape=ends*4;let nextWins=new Set(),bestWindow=0;for(let i=0;i<=4;i++){let count=0,empty=-1,blocked=false;for(let j=i;j<i+5;j++){let v=line[j];if(v===opponent||v===-1){blocked=true;break}if(v===side)count++;else empty=j}if(blocked)continue;if(count===4)nextWins.add(empty);bestWindow=Math.max(bestWindow,[0,2,24,180,1900][count]||0)}wins+=nextWins.size;score+=shape+bestWindow}if(winning)return {score:100000000,win:true,threats:0};score+=wins*7000+(wins>=2?65000:0)+(openThrees>=2?4200:0);return {score,win:false,threats:wins}}
function omokRank(board,side){return omokCandidates(board).map(p=>{let own=omokPotential(board,p.r,p.c,side),opp=omokPotential(board,p.r,p.c,3-side);let center=14-Math.abs(p.r-7)-Math.abs(p.c-7);return {...p,own,opp,score:own.score+opp.score*.92+center*1.2}}).sort((a,b)=>b.score-a.score)}
function omokWithStone(board,p,side,fn){board[p.r][p.c]=side;try{return fn()}finally{board[p.r][p.c]=0}}
// Hard AI: directional lookup cache, incremental move/undo evaluation, and a
// bounded tactical negamax search. Easy/normal keep their original behavior.
const HARD_PAD=23,HARD_STEP=[1,HARD_PAD,HARD_PAD+1,HARD_PAD-1],HARD_WIN=1_000_000_000,HARD_CENTER=16;
const HARD_MASKS=[31,62,124,248,496],HARD_BITS=new Uint8Array(512);
for(let i=1;i<512;i++)HARD_BITS[i]=HARD_BITS[i>>1]+(i&1);
// Bit-packed line results, plus one so zero is an uninitialized cache entry.
const HARD_PATTERN_CACHE=new Int32Array(1<<18);
function hardPattern(own,blocked){
 const key=(own<<9)|blocked,prev=HARD_PATTERN_CACHE[key];if(prev)return prev-1;
 let wins=0,threes=0,best=0,develop=0,threeGaps=0;
 for(const mask of HARD_MASKS){
  if(blocked&mask)continue;
  const n=HARD_BITS[own&mask],gaps=mask&~own;
  if(n===5){const v=1<<20;HARD_PATTERN_CACHE[key]=v+1;return v}
  if(n===4)wins|=gaps;
  if(n===3)threeGaps|=gaps;
  best=Math.max(best,n);develop+=n*n;
 }
 // A gapped or consecutive three is open only when a legal continuation
 // creates a four with TWO distinct winning locations.
 if(!wins&&threeGaps){
  for(let bits=threeGaps;bits;bits&=bits-1){
   const filled=own|(bits&-bits);let endpoints=0;
   for(const mask of HARD_MASKS)if(!(blocked&mask)&&HARD_BITS[filled&mask]===4)endpoints|=mask&~filled;
   if(HARD_BITS[endpoints]>=2){threes=1;break}
  }
 }
 const base=[0,2,34,240,900][best]+develop;
 const v=base+(threes<<16)+(HARD_BITS[wins]<<17);
 HARD_PATTERN_CACHE[key]=v+1;return v
}
function hardOmok(board,random=Math.random){
 const grid=new Uint8Array(HARD_PAD*HARD_PAD).fill(3),cells=[],playable=new Uint8Array(grid.length),coords=new Int16Array(grid.length*2),central=new Int16Array(grid.length);
 const lines=[null,new Int32Array(grid.length*4),new Int32Array(grid.length*4)],scores=[null,new Int32Array(grid.length),new Int32Array(grid.length)];
 let stones=0;
 for(let r=0;r<15;r++)for(let c=0;c<15;c++){const i=(r+4)*HARD_PAD+c+4;grid[i]=board[r][c];playable[i]=1;cells.push(i);coords[i*2]=r;coords[i*2+1]=c;central[i]=14-Math.abs(r-7)-Math.abs(c-7);if(grid[i])stones++}
 const result=i=>({r:coords[i*2],c:coords[i*2+1]});
 function line(i,d){
  let a=HARD_CENTER,b=HARD_CENTER,wall=0;
  const step=HARD_STEP[d];
  for(let k=-4;k<=4;k++){if(!k)continue;const bit=1<<(k+4),x=grid[i+k*step];if(x===1)a|=bit;else if(x===2)b|=bit;else if(x===3)wall|=bit}
  lines[1][i*4+d]=hardPattern(a,(b&~HARD_CENTER)|wall);
  lines[2][i*4+d]=hardPattern(b,(a&~HARD_CENTER)|wall);
 }
 function total(i){
  if(grid[i]){scores[1][i]=scores[2][i]=0;return}
  for(let side=1;side<=2;side++){
   let wins=0,threes=0,base=0,won=false;
   for(let d=0;d<4;d++){const v=lines[side][i*4+d];won||=!!(v&(1<<20));wins+=(v>>17)&7;threes+=(v>>16)&1;base+=v&65535}
   scores[side][i]=won?10_000_000:wins>=2?800_000+base:wins&&threes?125_000+base:wins?18_000+base:threes>=2?65_000+base:threes?4800+base:base+central[i]*3;
  }
 }
 for(const i of cells)if(!grid[i]){for(let d=0;d<4;d++)line(i,d);total(i)}
 function move(i,side){
  grid[i]=side;
  // Only lines through the changed square can be affected.
  for(let d=0;d<4;d++){
   const step=HARD_STEP[d];
   for(let k=-4;k<=4;k++){if(!k)continue;const j=i+k*step;if(playable[j]&&!grid[j]){line(j,d);total(j)}}
   if(!side)line(i,d)
  }
  total(i)
 }
 // Randomize only close alternatives, never an unavoidable block or win.
 // The bias is chosen afresh each move and the threats control whether the
 // search is in attacking or defensive mode.
 const bias=.93+random()*.18;
 function analyze(side,width){
  const own=scores[side],opp=scores[3-side];let direct=-1,blocks=0,block=-1,fork=-1,topOwn=0,topOpp=0,nextOwn=0,nextOpp=0,tops=[];
  for(const i of cells){
   if(grid[i])continue;
   const a=own[i],b=opp[i];
   if(a>=10_000_000)direct=i;
   if(b>=10_000_000){blocks++;block=i}
   if(a>=800_000&&(fork<0||a>own[fork]))fork=i;
   if(a>topOwn){nextOwn=topOwn;topOwn=a}else if(a>nextOwn)nextOwn=a;
   if(b>topOpp){nextOpp=topOpp;topOpp=b}else if(b>nextOpp)nextOpp=b;
   if(width){
    let value=a+b*(side===2?bias:1.02)+central[i]*3;
    if(tops.length<width||value>tops.at(-1).value){let at=tops.findIndex(p=>value>p.value);if(at<0)at=tops.length;tops.splice(at,0,{i,value});if(tops.length>width)tops.pop()}
   }
  }
  return {direct,blocks,block,fork,tops,score:topOwn+nextOwn*.18-topOpp-nextOpp*.18}
 }
 let nodes=0;const NODE_LIMIT=260;
 function search(side,depth,alpha,beta,ply,extra=2){
  nodes++;
  const width=depth>0?(ply===1?5:ply===2?4:3):0,q=analyze(side,width);
  if(q.direct>=0)return HARD_WIN-ply;
  if(q.blocks>1)return -HARD_WIN+ply+1;
  if(!q.blocks&&q.fork>=0)return HARD_WIN-ply-2;
  // Extend a forced reply beyond the nominal depth, but bound CPU work.
  if(nodes>=NODE_LIMIT||depth<=0&&(!q.blocks||extra<=0))return q.score;
  const candidates=q.blocks?[{i:q.block}]:q.tops;if(!candidates.length)return 0;
  let best=-Infinity;
  for(const p of candidates){
   move(p.i,side);let value=-search(3-side,depth-1,-beta,-alpha,ply+1,depth<=0?extra-1:extra);move(p.i,0);
   best=Math.max(best,value);alpha=Math.max(alpha,value);if(alpha>=beta||nodes>=NODE_LIMIT)break
  }
  return best
 }
 const root=analyze(2,8);
 if(root.direct>=0)return result(root.direct);
 if(root.blocks)return result(root.block);
 if(root.fork>=0)return result(root.fork);
 if(!root.tops.length)return null;
 if(stones<=1){
  // Multiple equally strong adjacent openings; avoid a fixed opening move.
  const best=root.tops[0].value,openings=root.tops.filter(p=>p.value>=best-24);
  return result(openings[Math.min(openings.length-1,Math.floor(random()*openings.length))].i)
 }
 let best=-Infinity,choices=[];
 // First do a short search across ALL root candidates; then deepen the best
 // few, so a node cap never skips the initial evaluation of a root move.
 const shallow=[];
 for(const p of root.tops){
  move(p.i,2);const v=-search(1,1,-Infinity,Infinity,1);move(p.i,0);
  shallow.push({...p,v:v+Math.min(p.value,15000)*.035})
 }
 shallow.sort((a,b)=>b.v-a.v);
 if(shallow[0].v>HARD_WIN/2)return result(shallow[0].i);
 nodes=0;
 for(const p of shallow.slice(0,5)){
  if(nodes>=NODE_LIMIT)break;
  move(p.i,2);const v=-search(1,3,-Infinity,Infinity,1);move(p.i,0);
  const value=v+Math.min(p.value,15000)*.035;
  // Give each fully evaluated move a score; a partial search at the cap
  // cannot displace a previously completed, stronger alternative.
  if(nodes>=NODE_LIMIT&&choices.length)break;
  choices.push({i:p.i,value});best=Math.max(best,value)
 }
 if(!choices.length)return result(shallow[0].i);
 const near=best>HARD_WIN/2||best<-HARD_WIN/2?0:Math.min(55,Math.max(5,Math.abs(best)*.018));
 const safe=choices.filter(p=>p.value>=best-near);
 return result(safe[Math.min(safe.length-1,Math.floor(random()*safe.length))].i)
}
function omokChooseAI(board,difficulty=1,random=Math.random){if(difficulty===4)return hardOmok(board,random);let rank=omokRank(board,2);if(!rank.length)return null;let direct=rank.find(p=>p.own.win);if(direct)return direct;let blocks=rank.filter(p=>p.opp.win);if(difficulty===1){if(blocks.length&&random()<.62)return blocks[0];let easy=rank.filter(p=>!p.opp.win).slice(0,12);if(!easy.length)return rank[0];if(random()<.4)return easy[0];return easy[Math.floor(random()*easy.length)]}if(blocks.length)return blocks[0];return rank[0]}
function applyOmokStone(g,r,c,side){if(g.status!=='playing'||g.turn!==side||!omokIn(r,c)||g.board[r][c]!==0)return false;g.board[r][c]=side;g.moves.push({r,c,side});let line=omokLineWin(g.board,r,c,side);if(line.length){g.winner=side;g.winningLine=line;g.turn=0}else if(g.moves.length===OMOK_SIZE*OMOK_SIZE){g.winner=0;g.turn=0}else g.turn=3-side;return true}
function pvpEligible(d,id){let u=user(d,id);return !!(u&&u.status==='approved'&&!u.demoBot)}
function pvpActiveMatch(s,id){return s.matches.find(m=>m.status==='playing'&&m.players.includes(id))||null}
function pvpOther(m,id){return m.players.find(x=>x!==id)}
function pvpFinish(m,winner,reason,t=Date.now()){if(m.status!=='playing')return false;m.status='finished';m.winner=winner||null;m.reason=reason;m.ended=t;m.settled=false;if(m.game==='blocks')for(let g of Object.values(m.boards)){g.status='finished';g.piece=null}return true}
function newPvpMatch(game,players,t=Date.now()){let m={id:uid(),game,players:[...players],status:'playing',created:t,seen:Object.fromEntries(players.map(id=>[id,t])),winner:null,reason:'',settled:false};if(game==='blocks'){let seed=(Math.random()*4294967295)>>>0||1;m.boards={};for(let id of players){let g=newBlockState(id);g.rng=seed;g.status='playing';g.lastGravity=t;spawnBlock(g);m.boards[id]=g}}else{m.omok=newOmokState(players[0]);m.omok.status='playing'}return m}
function pvpPruneQueue(s,d,t){let len=s.queue.length;s.queue=s.queue.filter(q=>t-q.seen<PVP_TIMEOUT&&pvpEligible(d,q.id)&&!pvpActiveMatch(s,q.id)&&dailyUsage(d,q.id,t).pvp<DAILY_GAME_LIMIT);return len!==s.queue.length}
function pvpJoinState(s,d,id,game,t=Date.now()){if(!['blocks','omok'].includes(game)||!pvpEligible(d,id)||pvpActiveMatch(s,id)||dailyUsage(d,id,t).pvp>=DAILY_GAME_LIMIT)return false;pvpPruneQueue(s,d,t);s.queue=s.queue.filter(q=>q.id!==id);let rival=s.queue.find(q=>q.game===game&&q.id!==id&&!permanentPairBlocked(d,id,q.id));if(rival){s.queue=s.queue.filter(q=>q.id!==rival.id);let m=newPvpMatch(game,[rival.id,id],t);consumeDaily(d,rival.id,'pvp',t);consumeDaily(d,id,'pvp',t);s.matches.push(m)}else s.queue.push({id,game,seen:t});return true}
function pvpLeaveState(s,id,reason='기권'){let len=s.queue.length;s.queue=s.queue.filter(q=>q.id!==id);let m=pvpActiveMatch(s,id);if(m)pvpFinish(m,pvpOther(m,id),reason);return len!==s.queue.length||!!m}
function pvpDecideBlocks(m){if(m.status!=='playing')return false;let [a,b]=m.players,x=m.boards[a],y=m.boards[b];if(x.lines>=PVP_TARGET||y.lines>=PVP_TARGET){let winner=x.lines>=PVP_TARGET&&y.lines>=PVP_TARGET?(x.lines===y.lines?null:x.lines>y.lines?a:b):x.lines>=PVP_TARGET?a:b;return pvpFinish(m,winner,'30줄 달성')}if(x.status==='finished'||y.status==='finished'){let winner=x.status==='finished'&&y.status==='finished'?(x.lines!==y.lines?(x.lines>y.lines?a:b):x.score!==y.score?(x.score>y.score?a:b):null):x.status==='finished'?b:a;return pvpFinish(m,winner,'블록 게임오버')}return false}
function pvpAdvanceBlocks(m,t){if(m.status!=='playing'||m.game!=='blocks')return false;let changed=false;for(let n=0;n<180;n++){let next=Math.min(...m.players.map(id=>{let g=m.boards[id];return g.status==='playing'?g.lastGravity+blockGravity(g):Infinity}));if(!Number.isFinite(next)||next>t)break;for(let id of m.players){let g=m.boards[id];if(g.status==='playing'&&g.lastGravity+blockGravity(g)<=next){g.lastGravity=next;if(!shiftBlock(g,0,1)&&!lockBlock(g)){g.status='finished';g.piece=null}changed=true}}if(pvpDecideBlocks(m))return true}return changed}
function pvpApplyBlock(m,id,action,t=Date.now()){if(m.status!=='playing'||m.game!=='blocks'||!m.players.includes(id))return false;let changed=pvpAdvanceBlocks(m,t);if(m.status!=='playing')return changed;let g=m.boards[id];if(!g.piece||g.status!=='playing')return changed;let alive=true,moved=false;if(action==='left')moved=shiftBlock(g,-1,0);else if(action==='right')moved=shiftBlock(g,1,0);else if(action==='rotate')moved=rotateBlock(g);else if(action==='hold'){if(g.holdUsed)return changed;alive=holdBlock(g);g.lastGravity=t;moved=true}else if(action==='down'){if(shiftBlock(g,0,1))g.score++;else alive=lockBlock(g);g.lastGravity=t;moved=true}else if(action==='drop'){let n=blockDropDistance(g);g.piece.y+=n;g.score+=n*2;alive=lockBlock(g);g.lastGravity=t;moved=true}else return changed;if(!alive){g.status='finished';g.piece=null}pvpDecideBlocks(m);return moved||changed}
function pvpApplyOmok(m,id,r,c){if(m.game!=='omok'||m.status!=='playing')return false;let side=m.players.indexOf(id)+1;if(!side||!applyOmokStone(m.omok,r,c,side))return false;if(m.omok.winner!==null)pvpFinish(m,m.omok.winner?m.players[m.omok.winner-1]:null,m.omok.winner?'오목 완성':'무승부');return true}
function pvpTouch(s,d,id,t=Date.now()){let changed=pvpPruneQueue(s,d,t),q=s.queue.find(x=>x.id===id);if(q&&t-q.seen>=PVP_HEARTBEAT){q.seen=t;changed=true}let m=pvpActiveMatch(s,id);if(!m)return changed;let rival=pvpOther(m,id),selfStale=t-m.seen[id]>=PVP_TIMEOUT,rivalStale=t-m.seen[rival]>=PVP_TIMEOUT;if(selfStale&&rivalStale){pvpFinish(m,null,'양측 접속 종료',t);return true}if(!pvpEligible(d,rival)||rivalStale){pvpFinish(m,id,'상대 접속 종료',t);return true}if(selfStale){pvpFinish(m,rival,'상대 접속 종료',t);return true}if(t-m.seen[id]>=PVP_HEARTBEAT){m.seen[id]=t;changed=true}return pvpAdvanceBlocks(m,t)||changed}
function initial(){return {version:1,clockOffset:0,dayMode:'real',users:[],rooms:[],pairBlocks:[],blockRequests:[],boardPosts:[],swipeStart:null,swipeRound:null,swipeHistory:{},matchLogDeleted:{},swipeReportDeleted:{},queue:[],queueSlot:null,queueBatchPending:false,dailyUsage:{},saves:{},gifts:{},giftLogs:[],priorityRequests:[],saturdayQuestion:null,saturdayAnswers:{},coins:{},coinPrices:{...DEFAULT_COIN_PRICES},coinPriceDefaultsVersion:2,coinLogs:[],miniGameResults:[]}}
function settleMiniGameReward(d,userId,gameId,roundId,result){let u=user(d,userId),g=MINI_GAMES.find(x=>x.id===gameId);if(!u||u.demoBot||u.status!=='approved'||!g||typeof roundId!=='string'||!roundId.trim()||roundId.length>128)return {ok:false,reason:'invalid'};let coins=calculateGameReward(gameId,result);if(coins===null)return {ok:false,reason:'invalid_result'};if(d.miniGameResults.some(x=>x.userId===userId&&x.gameId===gameId&&x.roundId===roundId))return {ok:false,reason:'already_paid'};let bonusCoins=tileBonusReward(g.reward,result),value=g.reward.metric==='win'?result.won:result[g.reward.metric],detail=g.name+(g.reward.difficultyRewards?' · '+g.reward.difficultyRewards.find(x=>x[0]===result.difficulty)[1]:'')+' · '+(g.reward.metric==='win'?(value?'승리':'미승리'):coinFmt(value)+g.reward.unit)+(bonusCoins?' · 2048 타일 달성 +'+bonusCoins+'코인':'');if(coins&&!coinChange(d,userId,coins,'미니게임 보상',detail))return {ok:false,reason:'wallet_error'};d.miniGameResults.push({id:uid(),userId,gameId,roundId,metric:g.reward.metric,value,coins,...(g.reward.difficultyRewards?{difficulty:result.difficulty}:{}),...(g.reward.tileBonus?{highest:result.highest??0,bonusCoins}:{}),finishedAt:now(d)});return {ok:true,coins,balance:coinBalance(d,userId),...(g.reward.tileBonus?{bonusCoins}: {})}}
function pvpSettle(d,m){if(m.status!=='finished'||m.settled)return false;let changed=false;for(let id of m.players){if(!pvpEligible(d,id)||d.miniGameResults.some(r=>r.userId===id&&r.gameId===m.game&&r.roundId===m.id))continue;let won=m.winner===id,coins=won?PVP_REWARD:0;if(coins&&!coinChange(d,id,coins,'미니게임 보상',MINI_GAMES.find(x=>x.id===m.game).name+' · 유저 대결 승리'))continue;d.miniGameResults.push({id:uid(),userId:id,gameId:m.game,roundId:m.id,mode:'pvp',metric:'win',value:won,coins,finishedAt:now(d)});changed=true}m.settled=m.players.every(id=>!pvpEligible(d,id)||d.miniGameResults.some(r=>r.userId===id&&r.gameId===m.game&&r.roundId===m.id));return changed||m.settled}

export {ALIAS_ANIMALS,ALIAS_ACTIONS,aliasAnimal,aliasAvailable,generateAnimalAlias,setMemberAlias,renameAllAnimalAliases,permanentPairBlocked,pairExclusionMap,pairExclusionReason,swipeSchedule,swipeDateStart,nextSwipeBoundary,swipeProjection,swipeVote,swipeEnrollment,swipeNoticeAck,ensureSwipeRound,settleSwipeRound,POSITIONS,normalizePosition,priorityPosition,compatiblePositions,positionPairs,H,uid,now,dayIdx,open,matchWindow,nextMatchBoundary,canQueue,roomMatchSlot,activeInSlot,processMatching,enqueueMatch,DAILY_GAME_LIMIT,GAMEPASS_EXTRA,ATTENDANCE_REWARD,kstDate,dailyUsage,dailyLimit,consumeDaily,useGamePass,claimAttendance,user,active,activeRooms,opposite,GIFT_TYPES,DEFAULT_COIN_PRICES,DEFAULT_THEME,THEME_ROLES,PERSONAL_FONTS,DIFFICULTY_REWARDS,MINI_GAMES,BLOCK_COLS,BLOCK_ROWS,BLOCK_SHAPE_VERSION,NUMBER_SIZE,SPIDER_COLUMNS,OMOK_SIZE,PVP_TARGET,PVP_REWARD,PVP_TIMEOUT,initial,settleMiniGameReward,pvpSettle,endRoom,clean,createRoom,peerName,hasIdentityAccess,identityRequest,pendingExtension,canRequestIdentity,canRequestExtension,refundChatTicket,refundPendingChatTickets,requestIdentity,acceptReveal,declineIdentity,extendRoom,declineExtension,addNote,countGift,totalGifts,pendingPriority,giftChange,grantGift,selectionStatus,canUseDesignated,approvedOthers,validPriority,isSaturday,nextSaturdayDate,saturdayKey,saturdayAnswers,satAnswer,saturdayEligible,sameSaturdayAnswer,getPersonalTheme,luminance,contrastRatio,themeError,gameMaxReward,calculateGameReward,coinBalance,coinChange,coinPrice,WEEKLY_ITEM_LIMIT,kstWeekStart,weeklyPurchases,emptyBlockRow,newBlockState,blockRandom,blockBag,blockBounds,blockFits,placeBlockKind,spawnBlock,holdBlock,shiftBlock,rotateBlock,blockDropDistance,clearBlockRows,lockBlock,blockGravity,newNumberState,mergeNumberLine,numberCoordinates,numberCanMove,numberSpawn,applyNumberMove,newSpiderState,spiderDeck,spiderInitialize,spiderRun,spiderCanMove,spiderReveal,spiderCollect,spiderWon,spiderSnapshot,spiderRemember,spiderAfterAction,applySpiderMove,applySpiderDeal,applySpiderUndo,findSpiderHint,newOmokState,omokIn,omokLineWin,omokCandidates,omokPotential,omokRank,omokWithStone,omokChooseAI,applyOmokStone,pvpEligible,pvpActiveMatch,pvpOther,pvpFinish,newPvpMatch,pvpPruneQueue,pvpJoinState,pvpLeaveState,pvpDecideBlocks,pvpAdvanceBlocks,pvpApplyBlock,pvpApplyOmok,pvpTouch};

// Original minefield and Sudoku puzzles. Only the server stores hidden answers.
const MINE_LEVELS={1:[9,10],2:[12,24],4:[16,40]};
const SUDOKU_LEVELS={1:40,2:34,4:28};
function puzzleShuffle(values){let out=[...values],random=crypto.getRandomValues(new Uint32Array(out.length));for(let i=out.length-1;i>0;i--){let j=Math.floor(random[i]/4294967296*(i+1));[out[i],out[j]]=[out[j],out[i]]}return out}
function newMinesState(ownerId,difficulty){let [size,mineCount]=MINE_LEVELS[difficulty];return {ownerId,roundId:uid(),difficulty,status:'playing',size,mineCount,mines:null,cells:Array(size*size).fill('hidden'),revealed:0,flags:0,won:false,moves:0}}
function mineNeighbors(size,index){let row=Math.floor(index/size),col=index%size,out=[];for(let dr=-1;dr<=1;dr++)for(let dc=-1;dc<=1;dc++)if((dr||dc)&&row+dr>=0&&row+dr<size&&col+dc>=0&&col+dc<size)out.push((row+dr)*size+col+dc);return out}
function applyMineAction(g,action,index){
 if(g.status!=='playing'||g.won||g.lost||!Number.isInteger(index)||index<0||index>=g.cells.length)return false;
 let cell=g.cells[index];
 if(action==='flag'){if(cell==='flag'){g.cells[index]='hidden';g.flags--}else if(cell==='hidden'&&g.flags<g.mineCount){g.cells[index]='flag';g.flags++}else return false;g.moves++;return true}
 // Number taps never place flags. Preserve the old smart action as an
 // alias so older clients also require manually placed flags before opening.
 if(action==='chord'||action==='smart'){
  if(typeof cell!=='number'||cell===0||!g.mines)return false;
  const neighbors=mineNeighbors(g.size,index),hidden=neighbors.filter(i=>g.cells[i]==='hidden'),flags=neighbors.filter(i=>g.cells[i]==='flag').length;
  if(!hidden.length)return true;
  if(flags===cell){
   // Chording with incorrect flags can still lose, just as a normal reveal.
   for(const i of hidden){if(g.lost||g.won)break;if(g.cells[i]==='hidden')applyMineAction(g,'open',i)}
   return true
  }
  return true
 }
 if(action!=='open'||cell!=='hidden')return false;
 if(!g.mines){let safe=new Set([index,...mineNeighbors(g.size,index)]),places=puzzleShuffle(g.cells.map((_,i)=>i).filter(i=>!safe.has(i))).slice(0,g.mineCount);g.mines=Array(g.cells.length).fill(false);for(let i of places)g.mines[i]=true}
 g.moves++;
 if(g.mines[index]){g.lost=true;g.cells=g.cells.map((c,i)=>i===index?'hit':g.mines[i]?'mine':c==='flag'?'wrong-flag':c);return true}
 let queue=[index];for(let j=0;j<queue.length;j++){let i=queue[j];if(g.cells[i]!=='hidden'||g.mines[i])continue;let neighbors=mineNeighbors(g.size,i),n=neighbors.filter(k=>g.mines[k]).length;g.cells[i]=n;g.revealed++;if(!n)queue.push(...neighbors.filter(k=>g.cells[k]==='hidden'))}
 if(g.revealed===g.cells.length-g.mineCount){g.won=true;g.cells=g.cells.map((c,i)=>g.mines[i]?'flag':c);g.flags=g.mineCount}return true
}
const sudokuBox=i=>Math.floor(i/27)*3+Math.floor(i%9/3);
function countSudokuSolutions(values,limit=2){
 let board=[...values],rows=Array(9).fill(0),cols=Array(9).fill(0),boxes=Array(9).fill(0),nodes=0,count=0;
 for(let i=0;i<81;i++)if(board[i]){let r=Math.floor(i/9),c=i%9,b=sudokuBox(i),bit=1<<board[i];if((rows[r]|cols[c]|boxes[b])&bit)return 0;rows[r]|=bit;cols[c]|=bit;boxes[b]|=bit}
 function visit(){if(count>=limit)return;if(++nodes>50000){count=limit;return}let best=-1,mask=0,min=10;for(let i=0;i<81;i++)if(!board[i]){let available=0x3fe&~(rows[Math.floor(i/9)]|cols[i%9]|boxes[sudokuBox(i)]),n=0;for(let x=available;x;x&=x-1)n++;if(!n)return;if(n<min){best=i;mask=available;min=n;if(n===1)break}}
 if(best<0){count++;return}let r=Math.floor(best/9),c=best%9,b=sudokuBox(best);while(mask&&count<limit){let bit=mask&-mask;mask^=bit;board[best]=31-Math.clz32(bit);rows[r]|=bit;cols[c]|=bit;boxes[b]|=bit;visit();rows[r]^=bit;cols[c]^=bit;boxes[b]^=bit;board[best]=0}}
 visit();return count
}
function newSudokuState(ownerId,difficulty){
 let target=SUDOKU_LEVELS[difficulty],best=null;
 for(let attempt=0;attempt<3;attempt++){
 let digits=puzzleShuffle([1,2,3,4,5,6,7,8,9]),order=()=>puzzleShuffle([0,1,2]).flatMap(b=>puzzleShuffle([0,1,2]).map(x=>b*3+x)),rows=order(),cols=order();
 let solution=rows.flatMap(r=>cols.map(c=>digits[(r*3+Math.floor(r/3)+c)%9])),puzzle=[...solution],clues=81;
 for(let i of puzzleShuffle(Array.from({length:81},(_,i)=>i))){if(clues===target)break;puzzle[i]=0;if(countSudokuSolutions(puzzle)===1)clues--;else puzzle[i]=solution[i]}
 if(!best||clues<best.clues)best={solution,puzzle,clues};if(clues===target)break
 }
 return {ownerId,roundId:uid(),difficulty,status:'playing',...best,board:[...best.puzzle],notes:Array.from({length:81},()=>[]),won:false,moves:0}
}
function applySudokuAction(g,action,index,value){
 if(g.status!=='playing'||g.won||!Number.isInteger(index)||index<0||index>=81||g.puzzle[index]||!Number.isInteger(value)||value<0||value>9)return false;
 if(action==='note'){if(g.board[index]||!value)return false;let notes=g.notes[index];g.notes[index]=notes.includes(value)?notes.filter(n=>n!==value):[...notes,value].sort();return true}
 if(action!=='set')return false;
 g.board[index]=value;g.notes[index]=[];g.moves++;g.won=g.board.every((n,i)=>n===g.solution[i]);return true
}
export {MINE_LEVELS,SUDOKU_LEVELS,newMinesState,applyMineAction,mineNeighbors,newSudokuState,applySudokuAction,countSudokuSolutions};
