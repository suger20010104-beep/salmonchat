import * as E from './engine.js';
import * as P from './push.js';
export const SESSION_AGE=7*24*E.H;
const enc=new TextEncoder(),hex=b=>Array.from(new Uint8Array(b),v=>v.toString(16).padStart(2,'0')).join('');
export const digest=async s=>hex(await crypto.subtle.digest('SHA-256',enc.encode(s)));
const randomToken=()=>hex(crypto.getRandomValues(new Uint8Array(32)));
const equal=(a,b)=>{if(typeof a!=='string'||typeof b!=='string'||a.length!==b.length)return false;let n=0;for(let i=0;i<a.length;i++)n|=a.charCodeAt(i)^b.charCodeAt(i);return n===0};
export async function hashPassword(p,salt=randomToken()){const key=await crypto.subtle.importKey('raw',enc.encode(p),'PBKDF2',false,['deriveBits']);let hash=hex(await crypto.subtle.deriveBits({name:'PBKDF2',salt:enc.encode(salt),iterations:100000,hash:'SHA-256'},key,256));return {passwordSalt:salt,passwordHash:hash}}
export function freshState(){return P.normalizePush({...E.initial(),users:[],chatReports:[],sessions:{},loginLimits:{},solos:{},pvp:{queue:[],matches:[]},revision:0})}
export function normalizeState(d){P.normalizePush(d);d.sessions??={};d.chatReports??=[];d.pairBlocks??=[];d.blockRequests??=[];d.queueSlot??=null;d.queueBatchPending??=false;d.dailyUsage??={};d.boardPosts??=[];d.swipeStart??=null;d.swipeRound??=null;d.swipeHistory??={};d.matchLogDeleted??={};d.swipeReportDeleted??={};d.loginLimits??={};d.solos??={};d.coinPrices??={};if((d.coinPriceDefaultsVersion??0)<2){if(!Object.hasOwn(d.coinPrices,'gamepass'))d.coinPrices.gamepass=E.DEFAULT_COIN_PRICES.gamepass;d.coinPriceDefaultsVersion=2;d.revision=(d.revision??0)+1}d.pvp??={queue:[],matches:[]};d.revision??=0;d.dayMode='real';d.clockOffset=0;return d}
export class ApiError extends Error{constructor(message,status=400){super(message);this.status=status}}
const fail=(msg,status=400)=>{throw new ApiError(msg,status)}, check=(ok,msg='현재 실행할 수 없어요.',status=400)=>{if(!ok)fail(msg,status)};
const text=(v,max,min=1)=>{check(typeof v==='string','입력값을 확인해 주세요.');let s=v.trim();check(s.length>=min&&s.length<=max,'입력 길이를 확인해 주세요.');return s};
const password=v=>{check(typeof v==='string'&&v.length>=4&&v.length<=80,'비밀번호는 4~80자로 설정해 주세요.');return v};
const integer=(v,lo,hi)=>{check(Number.isSafeInteger(v)&&v>=lo&&v<=hi,'숫자 입력을 확인해 주세요.');return v};
const MESSAGE_EDIT_WINDOW=5*60*1000;
export const CHAT_PHOTO_MAX_BYTES=250*1024,CHAT_PHOTO_MAX_EDGE=1280,CHAT_PHOTO_LIMIT=30;
export const CHAT_PHOTO_REQUEST_LIMIT=Math.ceil(CHAT_PHOTO_MAX_BYTES/3)*4+2048;
const photoKey=k=>typeof k==='string'&&/^[A-Za-z0-9_-]{1,80}$/.test(k);
// Canvas sends JPEG. Validate the actual JPEG stream and dimensions, and strip
// metadata segments (including EXIF/GPS, comments, filenames and profiles).
export function sanitizeChatPhoto(value){
 check(typeof value==='string'&&value.length<=Math.ceil(CHAT_PHOTO_MAX_BYTES/3)*4&&/^[A-Za-z0-9+/]+={0,2}$/.test(value)&&value.length%4===0,'사진 용량을 줄여 다시 선택해 주세요.');
 let raw;try{raw=atob(value)}catch{fail('올바른 사진 파일이 아니에요.')}
 const invalid=()=>fail('지원하지 않는 사진 파일이에요. 다른 사진을 선택해 주세요.');
 if(raw.length<16||raw.length>CHAT_PHOTO_MAX_BYTES)invalid();
 const b=i=>raw.charCodeAt(i),word=i=>(b(i)<<8)|b(i+1);
 if(word(0)!==0xffd8)invalid();
 let i=2,width=0,height=0,scans=0,parts=[raw.slice(0,2)];
 while(i<raw.length){
  const start=i;if(b(i++)!==255)invalid();while(b(i)===255)i++;
  const marker=b(i++);if(marker===0xd9){if(i!==raw.length||!scans||!width||!height)invalid();parts.push(raw.slice(start,i));return {data:btoa(parts.join('')),width,height}}
  if(i+2>raw.length)invalid();const len=word(i),end=i+len;if(len<2||end>raw.length)invalid();
  if(marker===0xc0||marker===0xc2){if(width||len<11||b(i+2)!==8)invalid();height=word(i+3);width=word(i+5);if(!width||!height||width>CHAT_PHOTO_MAX_EDGE||height>CHAT_PHOTO_MAX_EDGE)invalid()}
  else if(marker===0xda){if(!width||!height||len<6||++scans>32)invalid()}
  else if(![0xc4,0xdb,0xdd,0xfe].includes(marker)&&!(marker>=0xe0&&marker<=0xef))invalid();
  if(!(marker>=0xe0&&marker<=0xef)&&marker!==0xfe)parts.push(raw.slice(start,end));
  i=end;
  if(marker===0xda){
   const scanStart=i;
   while(i<raw.length){
    if(b(i)!==255){i++;continue}
    let next=i+1;while(b(next)===255)next++;
    if(b(next)===0||b(next)>=0xd0&&b(next)<=0xd7){i=next+1;continue}
    break
   }
   if(i===scanStart||i>=raw.length)invalid();parts.push(raw.slice(scanStart,i))
  }
 }
 invalid()
}
export function canViewChatPhoto(d,id,roomId,photoId,t=Date.now()){
 if(!id||id==='master'||E.user(d,id)?.status!=='approved'||!photoKey(roomId)||!photoKey(photoId))return false;
 const has=r=>r?.id===roomId&&r.pair.includes(id)&&r.messages.some(m=>m.photo?.id===photoId);
 return d.rooms.some(r=>!r.purged&&(!r.ended?t<r.expires:t<r.ended+12*E.H)&&has(r))||(d.saves[id]||[]).some(has)
}
// Reports are immutable snapshots of only the reported room at submission.
export const CHAT_REPORT_AGE=7*24*E.H;
const activeReports=(d,t=Date.now())=>(d.chatReports||[]).filter(q=>q.createdAt+CHAT_REPORT_AGE>t);
function reportSummary(q){const {messages,...summary}=q;return {...structuredClone(summary),messageCount:messages.length}}
export function canViewReportedPhoto(d,id,reportId,photoId,t=Date.now()){
 if(id!=='master'||!photoKey(reportId)||!photoKey(photoId))return false;
 const q=activeReports(d,t).find(q=>q.id===reportId);
 return !!(q&&Number.isFinite(q.viewedAt)&&q.messages.some(m=>m.photo?.id===photoId))
}
function submitChatReport(d,r,id,t=Date.now()){
 const peer=E.opposite(r,id),other=E.user(d,peer);
 check(other?.status==='approved'&&!other.demoBot&&!r.purged,'신고할 수 있는 회원 대화가 아니에요.',409);
 d.chatReports??=[];
 if(activeReports(d,t).some(q=>q.roomId===r.id&&q.reporterId===id))return {message:'리더진에게 신고가 접수 되었습니다.'};
 const participants=r.pair.map(k=>({id:k,nick:r.nicks[k]||E.user(d,k)?.nick||'탈퇴 회원',alias:r.aliases[k]||''}));
 const messages=structuredClone(r.messages);
 d.chatReports.unshift({id:E.uid(),roomId:r.id,reporterId:id,peerId:peer,participants,startedAt:r.started,createdAt:t,viewedAt:null,messages});
 return {message:'리더진에게 신고가 접수 되었습니다.'}
}
// Pair-level, account-ID based exclusion independent of the weekly history.
function blockPair(d,a,b,source,actor,requestId=null){
 check(a!==b&&E.user(d,a)&&E.user(d,b)&&!E.user(d,a).demoBot&&!E.user(d,b).demoBot,'차단할 회원을 확인해 주세요.',400);
 d.pairBlocks??=[];
 const existing=d.pairBlocks.find(q=>q.pair.includes(a)&&q.pair.includes(b));
 const t=Date.now();
 if(existing){
  // A later member-requested block cannot be undone as an admin-only setting.
  if(existing.source==='master'&&source!=='master'){existing.source=source;existing.actorId=actor;existing.requestId=requestId;existing.updatedAt=t}
 }else d.pairBlocks.push({id:E.uid(),pair:[a,b],source,actorId:actor,requestId,createdAt:t});
 // Terminate any currently linked chat without identifying the initiator.
 for(const room of d.rooms)if(!room.ended&&room.pair.includes(a)&&room.pair.includes(b))E.endRoom(d,room,t,'대화 종료');
}
function requestBlock(d,u,v){
 const targetName=text(v.name,80),reason=text(v.reason,500);
 check(targetName.toLowerCase()!==u.nick.toLowerCase(),'본인은 차단할 수 없어요.');
 d.blockRequests??=[];
 const ownPending=d.blockRequests.filter(q=>q.requesterId===u.id&&q.status==='pending');
 if(ownPending.some(q=>q.targetName.toLowerCase()===targetName.toLowerCase()))return {message:'차단 요청이 리더진에게 접수되었어요.'};
 check(ownPending.length<10,'확인 대기 중인 차단 요청을 먼저 처리해 주세요.',409);
 // Resolve a known login nickname server-side, but do not confirm membership
 // or expose the other member's identity to the requesting client.
 const target=d.users.find(x=>x.id!==u.id&&!x.demoBot&&x.nick.toLowerCase()===targetName.toLowerCase());
 d.blockRequests.unshift({id:E.uid(),requesterId:u.id,requesterNick:u.nick,targetName,targetId:target?.id||null,reason,status:'pending',createdAt:Date.now(),resolvedAt:null});
 return {message:'차단 요청이 리더진에게 접수되었어요.'}
}
// A chat block is a request linked to an actual report by the same participant.
function requestChatBlock(d,u,r){
 const peer=E.opposite(r,u.id),other=E.user(d,peer);
 check(other?.status==='approved'&&!other.demoBot,'차단할 수 있는 회원 대화가 아니에요.',409);
 d.blockRequests??=[];
 const existing=d.blockRequests.find(q=>q.source==='chat'&&q.roomId===r.id&&q.requesterId===u.id);
 check(!existing,existing?.status==='pending'?'이미 차단 승인 대기 중이에요.':'이 대화의 차단 요청은 이미 처리되었어요.',409);
 const report=activeReports(d).find(q=>q.roomId===r.id&&q.reporterId===u.id&&q.peerId===peer);
 check(report,'먼저 상대방을 신고한 뒤 차단 요청을 해 주세요.',409);
 check(d.blockRequests.filter(q=>q.requesterId===u.id&&q.status==='pending').length<10,'확인 대기 중인 차단 요청을 먼저 처리해 주세요.',409);
 check(!E.permanentPairBlocked(d,u.id,peer),'이미 차단된 상대예요.',409);
 d.blockRequests.unshift({id:E.uid(),source:'chat',roomId:r.id,reportId:report.id,requesterId:u.id,requesterNick:u.nick,targetName:r.aliases[peer]||other.alias||'익명 상대',targetId:peer,reason:'대화 중 신고 후 차단 요청',status:'pending',createdAt:Date.now(),resolvedAt:null});
 return {message:'차단 요청이 리더진에게 접수되었어요. 마스터 승인 후 차단됩니다.'}
}
function reviewBlockRequest(d,v,approve){
 const q=(d.blockRequests||[]).find(x=>x.id===v.requestId&&x.status==='pending');
 check(q,'이미 처리되었거나 없는 차단 요청이에요.',404);
 if(approve){
  // Report-linked requests are bound to the reported peer; even a master cannot accidentally approve a different target.
  if(q.source==='chat')check(!v.targetId||v.targetId===q.targetId,'신고된 상대만 차단할 수 있어요.',409);
  const target=E.user(d,q.source==='chat'?q.targetId:v.targetId||q.targetId);
  check(target&&E.user(d,q.requesterId)&&target.id!==q.requesterId&&!target.demoBot,'차단할 회원을 선택해 주세요.');
  blockPair(d,q.requesterId,target.id,q.source==='chat'?'chat':'request',q.requesterId,q.id);q.targetId=target.id
 }
 q.status=approve?'approved':'rejected';q.resolvedAt=Date.now();
 return {message:approve?'차단 요청을 승인했어요. 두 회원은 더 이상 매칭되지 않아요.':'차단 요청을 반려했어요.'}
}
const chatMessageId=(m,i)=>typeof m.id==='string'&&m.id?m.id:'legacy:'+i;
const publicUser=u=>{if(!u)return null;let {passwordHash,passwordSalt,...rest}=u;return rest};
const safeRoom=(r,id,admin=false)=>{let out=structuredClone(r);delete out.peerProfile;delete out.identityGuesses;delete out.identityGuess;delete out.canGuessIdentity;if(admin){out.messages=[];if(out.saturday)delete out.saturday.choice;return out}out.messages.forEach((m,i)=>{if(!m.system&&m.from)m.id=chatMessageId(m,i)});let peer=E.opposite(r,id);out.nicks={[id]:r.nicks[id]||'',[peer]:E.hasIdentityAccess(r,id)?r.nicks[peer]||'':''};return out};
function canGuessIdentity(d,r,id,t=Date.now()){
 return !!(r&&!r.ended&&!r.purged&&t<r.expires&&r.pair.includes(id)&&!r.identityGuesses?.[id]&&!E.hasIdentityAccess(r,id)&&E.user(d,id)?.status==='approved'&&E.user(d,E.opposite(r,id))?.status==='approved'&&!E.user(d,E.opposite(r,id))?.demoBot);
}
// Only the list of original nickname strings is shown, never candidate IDs or aliases.
function identityGuessCandidates(d,id){
 return E.approvedOthers(d,id).map(u=>u.nick).sort((a,b)=>a.localeCompare(b,'ko'));
}
function settleIdentityGuess(d,r,id,nick){
 const t=Date.now();
 check(canGuessIdentity(d,r,id,t),'이미 도전했거나 정체가 확인되었거나 종료된 대화예요.',409);
 check(typeof nick==='string'&&identityGuessCandidates(d,id).includes(nick),'현재 승인된 회원의 닉네임을 선택해 주세요.',400);
 const peer=E.user(d,E.opposite(r,id)),correct=nick===peer.nick,types=Object.keys(E.GIFT_TYPES),reward=correct?types[crypto.getRandomValues(new Uint32Array(1))[0]%types.length]:null;
 // The room, result and gift update are committed together by the authoritative store.
 (r.identityGuesses??={})[id]={nick,correct,reward,time:t};
 if(reward)E.giftChange(d,id,reward,1,'정체 맞추기 보상',t);
 return {message:correct?'정답! '+E.GIFT_TYPES[reward].name+' 1개를 획득했어요.':'아쉬워요! 정답이 아니에요. 이 대화의 도전은 종료됐어요.'};
}
export function authenticate(d,tokenHash){let s=tokenHash&&d.sessions[tokenHash];return s&&s.expires>Date.now()&&(s.id==='master'||E.user(d,s.id))?s.id:null}
function revoke(d,id){for(let [k,v] of Object.entries(d.sessions))if(v.id===id){delete d.sessions[k];P.removePushSession(d,k)}}
async function createSession(d,id){let token=randomToken();d.sessions[await digest(token)]={id,expires:Date.now()+SESSION_AGE};return token}
function loginThrottle(d,key){let t=Date.now(),v=d.loginLimits[key];if(!v||t-v.start>10*60*1000)v=d.loginLimits[key]={start:t,count:0};v.count++;check(v.count<=15,'로그인 시도가 많아요. 10분 뒤 다시 시도해 주세요.',429)}
function cleanBio(v){const position=E.normalizePosition(v.position);check(position,'포지션은 T, M, B, TM, BM 중 하나를 입력해 주세요.');return {relationship:text(v.relationship,30),position,appeal:text(v.appeal,300)}}
export async function authCommand(d,cmd,v,env,ip,hash){
 if(cmd==='logout'){let exiting=authenticate(d,hash);if(hash){delete d.sessions[hash];P.removePushSession(d,hash)}const hasOtherSession=exiting&&Object.values(d.sessions).some(s=>s.id===exiting&&s.expires>Date.now());if(exiting&&exiting!=='master'&&!hasOtherSession){E.pvpLeaveState(d.pvp,exiting,'상대 로그아웃');let solo=d.solos[exiting];if(solo&&['playing','paused'].includes(solo.g.status))settleSolo(d,exiting,solo,'로그아웃으로 종료')}return {id:null,clearCookie:true,message:'로그아웃했어요.'}}
 let name=text(v.nick,30);loginThrottle(d,await digest('ip:'+ip));loginThrottle(d,await digest('nick:'+name.toLowerCase()));
 if(cmd==='signup'){check(d.users.length<300,'가입 정원이 가득 찼어요.',409);check(name.toLowerCase()!=='master'&&name.toLowerCase()!==(env.MASTER_NICK||'master').toLowerCase()&&!d.users.some(x=>x.nick.toLowerCase()===name.toLowerCase()),'사용할 수 없는 닉네임이에요.');let pw=await hashPassword(password(v.password)),id=E.uid();d.users.push({id,nick:name,alias:'',...cleanBio(v),status:'pending',created:Date.now(),...pw});return {id,token:await createSession(d,id),message:'가입 신청이 완료됐어요.'}}
 if(cmd==='master-login'){check(typeof env.MASTER_PASSWORD==='string'&&env.MASTER_PASSWORD.length>=4,'관리자 비밀값을 4자 이상으로 먼저 설정해 주세요.',503);let typed=typeof v.password==='string'&&v.password.length<=256?v.password:'';check(name.toLowerCase()===(env.MASTER_NICK||'master').toLowerCase()&&equal(await digest(typed),await digest(env.MASTER_PASSWORD)),'닉네임 또는 비밀번호가 올바르지 않아요.',401);return {id:'master',token:await createSession(d,'master'),message:'마스터 로그인 완료'} }
 if(cmd==='login'){let u=d.users.find(x=>x.nick.toLowerCase()===name.toLowerCase()),typed=typeof v.password==='string'&&v.password.length<=80?v.password:'';let result=await hashPassword(typed,u?.passwordSalt||'fixed-invalid-login-salt');check(u&&equal(result.passwordHash,u.passwordHash),'닉네임 또는 비밀번호가 올바르지 않아요.',401);return {id:u.id,token:await createSession(d,u.id),message:'로그인했어요.'}}
 fail('알 수 없는 인증 요청',404)
}
function settleSolo(d,id,s,reason){let g=s.g;if(g.status==='finished')return false;g.status='finished';g.reason=reason;if(s.game==='blocks')g.piece=null;if(s.game==='omok')g.turn=0;if(s.game==='spider')g.selection=null;let result=s.game==='blocks'?{lines:g.lines}:s.game==='number'?{score:g.score,highest:g.highest}:{won:s.game==='omok'?g.winner===1:s.game==='spider'?E.spiderWon(g):g.won===true,difficulty:g.difficulty};if(s.game==='spider')g.won=result.won;g.settlement=E.settleMiniGameReward(d,id,s.game,g.roundId,result);s.updated=Date.now();return true}
function advanceSolo(d,id,s,t=Date.now()){if(s?.game!=='blocks'||s.g.status!=='playing')return false;let g=s.g,changed=false;for(let i=0;i<200&&t-g.lastGravity>=E.blockGravity(g);i++){g.lastGravity+=E.blockGravity(g);changed=true;if(!E.shiftBlock(g,0,1)&&!E.lockBlock(g)){settleSolo(d,id,s,'블록을 더 놓을 공간이 없어요.');break}}return changed}
function startSolo(d,id,game,level){let t=Date.now();check(E.dailyUsage(d,id,t).solo<E.dailyLimit(d,id,'solo',t),'오늘 혼자 하는 미니게임 횟수를 모두 사용했어요. 한국시간 자정에 초기화됩니다.',409);check(['blocks','number','spider','omok','mines','sudoku'].includes(game),'게임을 선택해 주세요.');if(['spider','omok','mines','sudoku'].includes(game))check([1,2,4].includes(level),'난이도를 선택하세요.');check(!E.pvpActiveMatch(d.pvp,id)&&!d.pvp.queue.some(q=>q.id===id),'유저 대결을 먼저 종료해 주세요.');let old=d.solos[id];if(old&&['playing','paused'].includes(old.g.status))settleSolo(d,id,old,'다른 게임 시작');let g;if(game==='blocks'){g=E.newBlockState(id);g.rng=crypto.getRandomValues(new Uint32Array(1))[0]||1;g.status='playing';E.spawnBlock(g)}else if(game==='number'){g=E.newNumberState(id);g.status='playing';E.numberSpawn(g,true);E.numberSpawn(g,true)}else if(game==='spider'){check([1,2,4].includes(level),'난이도를 선택하세요.');g=E.spiderInitialize(E.newSpiderState(id,level))}else if(game==='mines'){g=E.newMinesState(id,level)}else if(game==='sudoku'){g=E.newSudokuState(id,level)}else{check([1,2,4].includes(level),'난이도를 선택하세요.');g=E.newOmokState(id,level);g.status='playing'}check(E.consumeDaily(d,id,'solo',t),'오늘 미니게임 횟수를 모두 사용했어요.',409);d.solos[id]={game,g,updated:Date.now()};return {message:''}}
function soloAction(d,id,v){let s=d.solos[id];check(s&&s.game===v.game&&s.g.roundId===v.roundId,'게임 정보가 변경되었어요. 다시 시작해 주세요.',409);let g=s.g;
 if(v.action==='finish'){if(['playing','paused'].includes(g.status))settleSolo(d,id,s,'직접 종료 및 정산');return {}}
 if(v.action==='pause'){if(g.status==='playing'){advanceSolo(d,id,s);if(g.status==='playing'){g.status='paused';g.lastGravity=Date.now()}}else if(g.status==='paused'){g.status='playing';g.lastGravity=Date.now()}return {}}
 if(v.action==='hide'){if(g.status==='playing'){advanceSolo(d,id,s);if(g.status==='playing')g.status='paused'}return {}}
 if(g.status==='finished')return {};check(g.status==='playing','게임이 일시정지 상태예요.');
 if(s.game==='blocks'){advanceSolo(d,id,s);if(g.status!=='playing')return {};let alive=true,a=v.action;if(a==='left')E.shiftBlock(g,-1,0);else if(a==='right')E.shiftBlock(g,1,0);else if(a==='rotate')E.rotateBlock(g);else if(a==='hold'){if(!g.holdUsed){alive=E.holdBlock(g);g.lastGravity=Date.now()}}else if(a==='down'){if(E.shiftBlock(g,0,1))g.score++;else alive=E.lockBlock(g);g.lastGravity=Date.now()}else if(a==='drop'){let n=E.blockDropDistance(g);g.piece.y+=n;g.score+=n*2;alive=E.lockBlock(g);g.lastGravity=Date.now()}else fail('잘못된 블록 조작');if(!alive)settleSolo(d,id,s,'블록을 더 놓을 공간이 없어요.')}
 else if(s.game==='number'){check(['left','right','up','down'].includes(v.action),'잘못된 방향');E.applyNumberMove(g,v.action);if(!E.numberCanMove(g.board))settleSolo(d,id,s,'더 이상 합칠 수 있는 숫자가 없어요.')}
 else if(s.game==='spider'){if(v.action==='move'){check(E.applySpiderMove(g,integer(v.from,0,9),integer(v.index,0,103),integer(v.to,0,9)),'옮길 수 없는 카드예요.')}else if(v.action==='deal'){check(E.applySpiderDeal(g),'남은 카드가 없어요.')}else if(v.action==='undo'){check(E.applySpiderUndo(g),'되돌릴 수 없어요.')}else fail('잘못된 카드 조작');if(g.undo.length>40)g.undo.splice(0,g.undo.length-40);if(E.spiderWon(g))settleSolo(d,id,s,'모든 카드 세트를 완성했어요!')}
 else if(s.game==='omok'){check(v.action==='place'&&E.applyOmokStone(g,integer(v.row,0,14),integer(v.col,0,14),1),'착수할 수 없는 위치예요.');if(g.winner===null){let ai=E.omokChooseAI(g.board,g.difficulty);if(ai)E.applyOmokStone(g,ai.r,ai.c,2);else g.winner=0}if(g.winner!==null)settleSolo(d,id,s,g.winner===1?'다섯 돌을 연결했어요!':g.winner===2?'AI가 먼저 다섯 돌을 연결했어요.':'무승부')}
 else if(s.game==='mines'){check(E.applyMineAction(g,v.action,integer(v.index,0,g.cells.length-1)),'열거나 표시할 수 없는 칸이에요.');if(g.won||g.lost)settleSolo(d,id,s,g.won?'안전한 칸을 모두 찾았어요!':'지뢰를 발견했어요.')}
 else if(s.game==='sudoku'){check(E.applySudokuAction(g,v.action,integer(v.index,0,80),integer(v.value,0,9)),'입력할 수 없는 칸이에요.');if(g.won)settleSolo(d,id,s,'스도쿠를 완성했어요!')}
 s.updated=Date.now();return {}
}
export function maintain(d,id=null,t=Date.now()){let changed=archiveLegacySwipe(d);if((d.chatReports||[]).some(q=>q.createdAt+CHAT_REPORT_AGE<=t)){d.chatReports=activeReports(d,t);changed=true}changed=E.clean(d,t)||changed;changed=E.processMatching(d,t)||changed;for(let [k,s] of Object.entries(d.sessions))if(s.expires<=t){delete d.sessions[k];changed=true}changed=P.prunePush(d,t)||changed;for(let [k,v] of Object.entries(d.loginLimits))if(t-v.start>10*60*1000){delete d.loginLimits[k];changed=true}
 if(id&&id!=='master'){if(d.solos[id])changed=advanceSolo(d,id,d.solos[id],t)||changed;changed=E.pvpTouch(d.pvp,d,id,t)||changed}
 for(let m of d.pvp.matches){if(m.status==='playing'&&m.players.every(p=>t-m.seen[p]>=E.PVP_TIMEOUT)){E.pvpFinish(m,null,'양측 접속 종료',t);changed=true}if(m.status==='finished'&&!m.settled)changed=E.pvpSettle(d,m)||changed}
 return changed}
// The board preserves posts across weeks, but never exposes their author IDs,
 // signup names or chat aliases in any audience's API projection.
function boardProjection(d,id){
 if(id!=='master'&&E.user(d,id)?.status!=='approved')return [];
 return (d.boardPosts||[]).map(p=>({id:p.id,message:p.message,createdAt:p.createdAt,canDelete:id==='master'||p.authorId===id}));
}
// Signup names are visible only to the two game participants. Use a
// match-scoped opponent key so the name cannot be directly joined to a
// chat/member-list account ID. No change to persisted matches or commands.
function projectPvpMatch(d,m,id){
 const rival=E.pvpOther(m,id),rivalRef='opponent:'+m.id,ref=p=>p===rival?rivalRef:p;
 const c=structuredClone(m);
 c.players=m.players.map(ref);
 c.winner=m.winner?ref(m.winner):null;
 c.seen=Object.fromEntries(Object.entries(m.seen||{}).map(([p,v])=>[ref(p),v]));
 c.playerNames=Object.fromEntries(m.players.map(p=>[ref(p),E.user(d,p)?.nick||'탈퇴 회원']));
 if(c.game==='blocks'){
  c.boards=Object.fromEntries(Object.entries(c.boards).map(([p,g])=>{
   g.ownerId=ref(g.ownerId);delete g.rng;delete g.bag;
   return [ref(p),g]
  }))
 }else if(c.omok)c.omok.ownerId=ref(c.omok.ownerId);
 return c
}
function swipeRoomStart(room){
 if(Number.isFinite(room.swipeEventStart))return room.swipeEventStart;
 if(Number.isFinite(room.swipeDeadline))return room.swipeDeadline-24*E.H;
 if(['swipe','swipe-oneway'].includes(room.kind)||room.matchMode==='swipe-fallback')return E.roomMatchSlot(room)-3*E.H;
 return null
}
function resultGroup(room){
 const start=swipeRoomStart(room);
 if(start!==null)return {key:'swipe:'+start,type:'swipe',date:E.kstDate(start),start};
 const slot=E.roomMatchSlot(room),day=E.dayIdx(slot),type=day===5?'fri':day===6?'sat':day===0?'sun':'other',date=E.kstDate(slot);
 return {key:type+':'+date,type,date,start:slot}
}
function participantRow(d,id,joined,matched,status,room=null){
 const u=E.user(d,id);
 return {id,nick:u?.nick||room?.nicks?.[id]||'탈퇴 회원',alias:u?.alias||room?.aliases?.[id]||'',position:u?.position||'',joined,matched,status};
}
function archiveLegacySwipe(d){
 const r=d.swipeRound;
 if(!r||r.settledAt==null||d.swipeHistory?.[r.start]||d.swipeReportDeleted?.[r.start])return false;
 d.swipeHistory??={};
 const paired=[...new Set(r.paired||[])],rooms=d.rooms.filter(room=>swipeRoomStart(room)===r.start);
 d.swipeHistory[r.start]={start:r.start,end:r.end,settledAt:r.settledAt,participantCount:r.participants??paired.length,joinedCount:null,matchedCount:paired.length,participants:paired.map(id=>participantRow(d,id,true,true,'matched',rooms.find(x=>x.pair.includes(id)))),stats:r.stats||{},complete:false};
 return true
}
function adminMatchGroups(d){
 const groups=new Map(),add=x=>{if(!groups.has(x.key))groups.set(x.key,{...x,roomIds:[],report:null});return groups.get(x.key)};
 for(const room of d.rooms){
  if(d.matchLogDeleted?.[room.id])continue;
  const g=resultGroup(room);
  if(g.type==='swipe'&&d.swipeReportDeleted?.[g.start])continue;
  add(g).roomIds.push(room.id)
 }
 for(const h of Object.values(d.swipeHistory||{})){
  if(d.swipeReportDeleted?.[h.start])continue;
  add({key:'swipe:'+h.start,type:'swipe',date:E.kstDate(h.start),start:h.start}).report=structuredClone(h)
 }
 const r=d.swipeRound;
 if(r?.settledAt===null){
  const joined=new Set(r.joined||[]),participants=Object.keys(r.votes||{}).map(id=>participantRow(d,id,joined.has(id),false,!joined.has(id)?'cancelled':E.user(d,id)?.status!=='approved'?'ineligible':E.pendingPriority(d,id)?'priority':'waiting'));
  add({key:'swipe:'+r.start,type:'swipe',date:E.kstDate(r.start),start:r.start}).report={start:r.start,end:r.end,settledAt:null,participantCount:participants.length,joinedCount:participants.filter(x=>x.joined).length,matchedCount:0,participants,complete:true,stats:{}}
 }else if(r?.settledAt!=null&&!d.swipeReportDeleted?.[r.start]&&!d.swipeHistory?.[r.start]){
  const participants=[...new Set(r.paired||[])].map(id=>participantRow(d,id,true,true,'matched',d.rooms.find(room=>swipeRoomStart(room)===r.start&&room.pair.includes(id))));
  add({key:'swipe:'+r.start,type:'swipe',date:E.kstDate(r.start),start:r.start}).report={start:r.start,end:r.end,settledAt:r.settledAt,participantCount:r.participants??participants.length,joinedCount:null,matchedCount:participants.length,participants,complete:false,stats:r.stats||{}}
 }
 // Older events whose summary was replaced: only matched users can be recovered.
 for(const g of groups.values())if(g.type==='swipe'&&!g.report){
  const rooms=d.rooms.filter(room=>swipeRoomStart(room)===g.start),ids=[...new Set(rooms.flatMap(room=>room.pair))];
  g.report={start:g.start,end:g.start+12*E.H,settledAt:g.start+12*E.H,participantCount:null,joinedCount:null,matchedCount:ids.length,participants:ids.map(id=>participantRow(d,id,true,true,'matched',rooms.find(room=>room.pair.includes(id)))),complete:false,stats:{}}
 }
 return [...groups.values()].sort((a,b)=>b.start-a.start)
}
export function project(d,id,sessionHash=''){const base={version:1,dayMode:'real',clockOffset:0,users:[],rooms:[],boardPosts:[],queue:[],queueSlot:null,dailyUsage:{},weeklyPurchases:{},saves:{},gifts:{},giftLogs:[],priorityRequests:[],saturdayQuestion:id?d.saturdayQuestion:null,saturdayAnswers:{},coins:{},coinPrices:d.coinPrices,coinPriceDefaultsVersion:d.coinPriceDefaultsVersion,coinLogs:[],miniGameResults:[]};let pvp={queue:[],matches:[]},solo=null;
 base.boardPosts=boardProjection(d,id);base.swipe=E.swipeProjection(d,id);
 if(id==='master'){Object.assign(base,{chatReports:activeReports(d).map(reportSummary),pairBlocks:structuredClone(d.pairBlocks||[]),blockRequests:structuredClone(d.blockRequests||[]),users:d.users.map(publicUser),rooms:d.rooms.filter(r=>!d.matchLogDeleted?.[r.id]&&!d.swipeReportDeleted?.[swipeRoomStart(r)]).map(r=>safeRoom(r,id,true)),activeMatchCount:d.rooms.filter(r=>!r.ended).length,matchGroups:adminMatchGroups(d),queue:d.queue,queueSlot:d.queueSlot,gifts:d.gifts,giftLogs:d.giftLogs.slice(0,200),priorityRequests:d.priorityRequests.map(q=>q.status==='pending'?{...q,matchBlockedTargets:Object.fromEntries(E.pairExclusionMap(d,q.userId))}:q),saturdayAnswers:d.saturdayAnswers,coins:d.coins,coinLogs:d.coinLogs.slice(0,100)})}
 else if(id){let u=E.user(d,id);if(u){if(u.status==='approved'){base.myBlockRequests=(d.blockRequests||[]).filter(q=>q.requesterId===id).map(q=>({id:q.id,targetName:q.targetName,reason:q.reason,status:q.status,createdAt:q.createdAt,resolvedAt:q.resolvedAt}));base.pushPublicKey=d.pushKeys?.publicKey||null;base.pushEnabled=P.pushDeviceEnabled(d,id,sessionHash)}base.users.push(publicUser(u));const canPick=E.canUseDesignated(d,u),pairBlocks=canPick?E.pairExclusionMap(d,id):null;
 for(const other of d.users){if(other.id===id||other.status!=='approved'||!canPick)continue;base.users.push({id:other.id,nick:other.alias,alias:other.alias,status:'approved',busy:!!E.active(d,other.id),priorityPending:!!E.pendingPriority(d,other.id),matchBlocked:pairBlocks?.get(other.id)==='차단된 상대'?'매칭 불가':pairBlocks?.get(other.id)||'',...(canPick?{relationship:other.relationship,position:other.position,appeal:other.appeal}:{})})}
 // Only the corresponding, approved, active chat participant receives the
 // peer's whitelisted bio. Keep it out of persisted rooms and saved archives.
 const t=Date.now();
 base.rooms=d.rooms.filter(r=>r.pair.includes(id)&&(!r.ended||!r.purged)).map(r=>{
  const out=safeRoom(r,id),peer=E.user(d,E.opposite(r,id));
  if(!r.ended&&t<r.expires&&u.status==='approved'&&peer?.status==='approved'){
   out.peerProfile=Object.fromEntries(['relationship','position','appeal'].map(key=>[key,typeof peer[key]==='string'?peer[key]:'']));
   out.canGuessIdentity=canGuessIdentity(d,r,id,t);
   out.reportSubmitted=activeReports(d,t).some(q=>q.roomId===r.id&&q.reporterId===id);
   out.chatBlockStatus=(d.blockRequests||[]).find(q=>q.source==='chat'&&q.roomId===r.id&&q.requesterId===id)?.status||null;
   if(r.identityGuesses?.[id])out.identityGuess=structuredClone(r.identityGuesses[id]);
  }
  return out
 });
 if(base.rooms.some(r=>r.canGuessIdentity))base.identityGuessCandidates=identityGuessCandidates(d,id);
 base.queue=d.queue.includes(id)?[id]:[];base.queueSlot=base.queue.length?d.queueSlot:null;base.dailyUsage={[id]:E.dailyUsage(d,id)};base.weeklyPurchases={[id]:E.weeklyPurchases(d,id)};base.saves={[id]:(d.saves[id]||[]).map(r=>safeRoom(r,id))};base.gifts={[id]:d.gifts[id]||{}};base.giftLogs=d.giftLogs.filter(x=>x.userId===id).slice(0,100);base.priorityRequests=d.priorityRequests.filter(x=>x.userId===id);base.coins={[id]:E.coinBalance(d,id)};base.coinLogs=d.coinLogs.filter(x=>x.userId===id).slice(0,100);base.miniGameResults=d.miniGameResults.filter(x=>x.userId===id).slice(-50);
 let key=E.saturdayKey(d);if(key){let answers=d.saturdayAnswers[key]||{},own=answers[id];base.saturdayAnswers[key]={};if(own)base.saturdayAnswers[key][id]=own;if(canPick&&own)for(let x of base.users)if(answers[x.id]?.choice===own.choice)base.saturdayAnswers[key][x.id]={choice:own.choice}}
 pvp.queue=d.pvp.queue.filter(x=>x.id===id);pvp.matches=d.pvp.matches.filter(m=>m.players.includes(id)).slice(-10).map(m=>projectPvpMatch(d,m,id));
 if(d.solos[id]){solo=structuredClone(d.solos[id]);delete solo.g.rng;delete solo.g.bag;delete solo.g.mines;delete solo.g.solution;if(solo.game==='spider'){solo.g.stock=solo.g.stock.map(()=>({}));solo.g.columns=solo.g.columns.map(col=>col.map(c=>c.up?c:{up:false}));solo.g.undo=Array(solo.g.undo.length).fill(null)}}}}
 return {id:id||null,revision:d.revision,serverNow:Date.now(),state:base,pvp,solo}
}
export async function command(d,id,cmd,v={},context={}){
 const master=id==='master',u=E.user(d,id);let r=u&&E.active(d,id);check(master||u,'로그인이 필요해요.',401);
 if(cmd==='board-delete'){
  check(master||u?.status==='approved','승인된 회원만 이용할 수 있어요.',403);
  const post=(d.boardPosts||[]).find(p=>p.id===v.id);
  check(post&&(master||post.authorId===id),'삭제할 수 없는 코멘트예요.',403);
  d.boardPosts=d.boardPosts.filter(p=>p.id!==post.id);
  return {message:'코멘트를 삭제했어요.'};
 }
 if(cmd==='profile'){check(u,'회원만 수정할 수 있어요.');Object.assign(u,cleanBio(v));E.ensureSwipeRound(d,Date.now());return {message:'자기소개서를 저장했어요.'}}
 if(cmd==='password'){let target=master?E.user(d,v.id):u;check(target,'회원을 찾을 수 없어요.');if(!master){let p=await hashPassword(typeof v.old==='string'?v.old.slice(0,80):'',target.passwordSalt);check(equal(p.passwordHash,target.passwordHash),'기존 비밀번호가 올바르지 않아요.')}Object.assign(target,await hashPassword(password(v.password)));if(master)revoke(d,target.id);return {message:'비밀번호를 변경했어요.'}}
 if(master){
  if(cmd==='admin-block'){
   blockPair(d,v.memberId,v.targetId,'master','master');
   return {message:'두 회원이 서로 매칭되지 않도록 차단했어요.'}
  }
  if(cmd==='admin-unblock'){
   const q=(d.pairBlocks||[]).find(x=>x.id===v.blockId);
   check(q&&q.source==='master','회원 요청으로 설정된 차단은 해제할 수 없어요.',403);
   d.pairBlocks=d.pairBlocks.filter(x=>x.id!==q.id);
   return {message:'마스터가 설정한 차단을 해제했어요. 기존 주간 매칭 조건은 유지돼요.'}
  }
  if(cmd==='block-request-approve'||cmd==='block-request-reject')return reviewBlockRequest(d,v,cmd==='block-request-approve');
  if(cmd==='report-view' ||cmd==='report-delete'){
   const q=activeReports(d).find(q=>q.id===v.reportId);
   check(q,'신고 기록이 없거나 보관 기간이 지났어요.',404);
   if(cmd==='report-delete'){d.chatReports=d.chatReports.filter(x=>x.id!==q.id);return {message:'신고 기록을 삭제했어요.'}}
   if(!Number.isFinite(q.viewedAt))q.viewedAt=Date.now();
   return {report:structuredClone(q)};
  }
  if(cmd==='match-result-delete'){
   d.matchLogDeleted??={};d.swipeReportDeleted??={};d.swipeHistory??={};
   if(typeof v.roomId==='string'){
    check(d.rooms.some(r=>r.id===v.roomId&&!d.matchLogDeleted[r.id]&&!d.swipeReportDeleted[swipeRoomStart(r)]),'이미 삭제되었거나 존재하지 않는 기록이에요.',404);
    d.matchLogDeleted[v.roomId]=true;
   }else{
    const g=adminMatchGroups(d).find(x=>x.key===v.groupKey);
    check(g,'삭제할 기록이 없어요.',404);check(g.type!=='swipe'||g.report?.settledAt!=null,'진행 중인 이벤트의 명단은 정산 후 삭제할 수 있어요.',409);
    for(const id of g.roomIds)d.matchLogDeleted[id]=true;
    if(g.type==='swipe'){d.swipeReportDeleted[g.start]=true;delete d.swipeHistory[g.start]}
   }
   return {message:'매칭 결과 기록을 삭제했어요. 실제 대화방은 유지됩니다.'};
  }
  if(cmd==='swipe-schedule'){
   const t=Date.now(),start=E.swipeDateStart(v.date);
   check(start!==null&&start>t,'아직 21시가 지나지 않은 날짜를 선택해 주세요. (한국시간)');
   check(E.swipeSchedule(d,t).phase!=='open','진행 중인 이벤트는 변경할 수 없어요.',409);
   d.swipeStart=start;return {message:'스와이핑 이벤트 날짜를 등록했어요. 지정일 21시부터 다음 날 오전 9시까지 열립니다.'};
  }
  if(cmd==='alias-bulk'){
   const count=E.renameAllAnimalAliases(d);check(count!==null,'중복되지 않는 동물 이름이 부족해요. 기존 이름은 변경하지 않았어요.',409);
   return {message:count+'명의 익명 닉네임을 일괄 수정했어요.'}
  }
  if(cmd==='alias-auto'){
   const target=E.user(d,v.id);check(target&&!target.demoBot,'회원을 찾을 수 없어요.',404);
   // Pending users may already have a unique animal name from a previous bulk edit.
   const approve=v.approve===true;
   if(approve)check(target.status==='pending','이미 승인된 회원이에요.',409);
   const existing=approve&&E.aliasAnimal(target.alias)&&E.aliasAvailable(d,target.alias,target.id);
   const alias=existing?target.alias:E.generateAnimalAlias(d,target.id);
   check(alias,'중복되지 않는 동물 이름이 부족해요.',409);E.setMemberAlias(d,target,alias);
   if(approve){target.status='approved';E.ensureSwipeRound(d,Date.now())}
   return {message:approve?'가입 승인 완료 · '+alias:'익명 닉네임을 '+alias+'(으)로 변경했어요.'}
  }
  if(cmd==='alias'){let t=E.user(d,v.id),alias=text(v.alias,30);check(t&&!t.demoBot&&E.aliasAvailable(d,alias,t.id),'이미 사용 중인 익명 닉네임 또는 동물 이름이거나 회원이 없어요.');E.setMemberAlias(d,t,alias);if(v.approve===true){t.status='approved';E.ensureSwipeRound(d,Date.now())}return {message:'회원 정보를 저장했어요.'}}
  if(cmd==='delete'){let t=E.user(d,v.id);check(t,'회원을 찾을 수 없어요.');for(const ar of E.activeRooms(d,t.id))E.endRoom(d,ar,Date.now(),'회원 탈퇴');E.pvpLeaveState(d.pvp,t.id,'회원 탈퇴');revoke(d,t.id);d.users=d.users.filter(x=>x.id!==t.id);d.queue=d.queue.filter(x=>x!==t.id);delete d.saves[t.id];delete d.gifts[t.id];delete d.coins[t.id];delete d.solos[t.id];delete d.dailyUsage[t.id];for(const post of d.boardPosts||[])if(post.authorId===t.id)post.authorId=null;for(let a of Object.values(d.saturdayAnswers))delete a[t.id];for(let q of d.priorityRequests)if(q.userId===t.id&&q.status==='pending')q.status='cancelled';return {message:'탈퇴 처리했어요.'}}
  if(cmd==='grant'){let t=E.user(d,v.member);check(t&&Object.hasOwn(E.GIFT_TYPES,v.type)&&E.grantGift(d,t,v.type,integer(v.quantity,1,99)),'승인 회원과 수량을 확인하세요.');return {message:'아이템을 지급했어요.'}}
  if(cmd==='prices'){let p={};for(const k of Object.keys(E.GIFT_TYPES)){if(v[k]!==null&&v[k]!==''&&v[k]!==undefined)p[k]=integer(Number(v[k]),1,1000000)}d.coinPrices=p;return {message:'상점 가격을 저장했어요.'}}
  if(cmd==='question'){let q=text(v.text,200),opts=Array.isArray(v.options)?v.options.map(x=>text(x,80)):[];check(opts.length===3&&new Set(opts.map(s=>s.toLowerCase())).size===3,'서로 다른 세 선택지를 입력하세요.');if(!d.saturdayQuestion||d.saturdayQuestion.text!==q||d.saturdayQuestion.options.some((x,i)=>x!==opts[i])){d.saturdayQuestion={id:E.uid(),text:q,options:opts,updatedAt:Date.now()};if(E.isSaturday(d))d.queue=[]}return {message:'토요일 질문을 등록했어요.'}}
  if(cmd==='priority-pair'){const request=d.priorityRequests.find(q=>q.id===v.request&&q.status==='pending'),blocked=request&&E.pairExclusionReason(d,request.userId,v.id);check(!blocked,blocked?blocked+'입니다. 현재 매칭할 수 없어요.':'매칭 조건이 변경됐어요.',409);let result=E.validPriority(d,v.request,v.id);check(result,'매칭 조건이 변경됐어요.');let room=E.createRoom(d,result.u.id,result.t.id,'priority');for(let q of d.priorityRequests)if(q.status==='pending'&&room.pair.includes(q.userId)){q.status='completed';q.resolvedAt=Date.now();q.roomId=room.id}return {message:'우선 매칭을 완료했어요.'}}
 }
 if(cmd==='priority-cancel'){let q=d.priorityRequests.find(x=>x.id===v.id&&x.status==='pending');check(q&&(master||q.userId===id),'요청을 취소할 수 없어요.');q.status='cancelled';q.resolvedAt=Date.now();if(E.user(d,q.userId))E.giftChange(d,q.userId,'priority',1,'반환');return {message:'우선 매칭권을 반환했어요.'}}
 check(!master&&u?.status==='approved','승인된 회원만 이용할 수 있어요.',403);
 if(['message','message-photo','message-read','message-edit','chat-report','chat-block','identity-request','identity-guess','identity-accept','identity-decline','extend-request','extend-accept','extend-decline','leave'].includes(cmd)){r=E.activeRooms(d,id).find(room=>room.id===v.roomId);check(r&&Date.now()<r.expires,'해당 대화가 종료되었거나 접근할 수 없어요. 대화방을 다시 확인해 주세요.',409)}
 switch(cmd){
 case 'push-config':{
  const hash=context.sessionHash;check(hash&&authenticate(d,hash)===id,'로그인한 기기에서 알림을 설정해 주세요.',401);
  if(!d.pushKeys)d.pushKeys=await P.generateVapid();
  return {};
 }
 case 'push-subscribe':{
  const hash=context.sessionHash;check(hash&&authenticate(d,hash)===id&&d.pushKeys,'알림 설정을 다시 시작해 주세요.',401);
  const sub=await P.validateSubscription(v.subscription);check(sub,'지원하는 브라우저의 알림 정보가 아니에요.');
  P.addPushSubscription(d,id,hash,sub);return {message:'이 기기의 새 메시지 알림을 켰어요.'};
 }
 case 'push-unsubscribe':{
  const hash=context.sessionHash;check(hash&&authenticate(d,hash)===id,'로그인한 기기에서 알림을 설정해 주세요.',401);
  P.removePushSession(d,hash);return {message:'이 기기의 새 메시지 알림을 껐어요.'};
 }
 case 'swipe-vote':{
  const t=Date.now();
  E.ensureSwipeRound(d,t);
  check(E.swipeVote(d,id,v.token,v.start,v.liked,t),'투표 시간이 지났거나 이미 선택한 카드 또는 매칭 신청 조건을 확인해 주세요.',409);
  return {};
 }
 case 'swipe-notice-ack':{
  const t=Date.now();E.ensureSwipeRound(d,t);
  check(E.swipeNoticeAck(d,id,v.start,v.version,t),'이벤트 알림이 만료되었어요.',409);
  return {};
 }
 case 'swipe-enrollment':{
  check(E.swipeEnrollment(d,id,v.start,v.joined),'이벤트 시간이 종료되었거나 매칭 조건을 확인해 주세요.',409);
  return {message:v.joined?'이벤트 매칭을 다시 신청했어요. 오전 9시에 연결돼요.':'이벤트 매칭 신청을 취소했어요.'};
 }
 case 'board-post':{
  const t=Date.now();
  check(E.dayIdx(t)===1,'코멘트는 한국시간 월요일 00:00~24:00에만 작성할 수 있어요.',409);
  const message=text(v.message,500);
  d.boardPosts??=[];
  const last=d.boardPosts.find(p=>p.authorId===id);
  check(!last||t-last.createdAt>=3000,'코멘트는 3초 간격으로 작성해 주세요.',429);
  d.boardPosts.unshift({id:E.uid(),authorId:id,message,createdAt:t});
  return {message:'익명 코멘트를 등록했어요.'};
 }
 case 'attendance':check(E.claimAttendance(d,id),'오늘은 이미 출석했어요. 내일 다시 출석해 주세요.',409);return {message:'출석 완료! 10코인이 지급됐어요.'};
 case 'match':{check(E.normalizePosition(u.position),'프로필의 포지션을 T, M, B, TM, BM 중 하나로 먼저 수정해 주세요.');let t=Date.now(),w=E.matchWindow(t);check(w.phase!=='closed','매칭 신청은 목·금·토 21시부터 자정까지, 실시간 매칭은 금·토·일 0시부터 9시까지 가능해요.');E.clean(d,t);E.processMatching(d,t);check(E.canQueue(d,id,w,t),'현재 회차에 이미 연결된 대화가 있거나 신청 조건을 충족하지 못했어요. 토요일 질문과 우선 매칭 요청을 확인해 주세요.');E.enqueueMatch(d,id,t);if(w.phase==='pre')return {message:'사전 신청이 완료됐어요. 자정부터 매칭 가능할 때 자동으로 연결됩니다.'};E.processMatching(d,t);if(E.activeInSlot(d,id,w.slot))return {goto:'chat',message:'상대와 연결됐어요.'};return {message:'실시간 매칭 대기열에 등록했어요.'}}
 case 'cancel-match':d.queue=d.queue.filter(x=>x!==id);return {message:'매칭 대기를 취소했어요.'};
 case 'answer':{
  // Save the answer and register the member in the same serialized server
  // operation. A pre-registration waits until midnight; live registration
  // immediately runs the existing answer/position-constrained matcher.
  const t=Date.now(),w=E.matchWindow(t);
  check(E.isSaturday(d,t)&&d.saturdayQuestion?.id===v.question&&E.nextSaturdayDate(d,t)===v.date&&E.satAnswer(d,id,t)===null,'이번 질문을 확인해 주세요.');
  const choice=integer(v.choice,0,2),key=E.saturdayKey(d,t);
  E.clean(d,t);E.processMatching(d,t);
  (d.saturdayAnswers[key]??={})[id]={choice,answeredAt:t};
  if(w.phase==='closed')return {message:'답변을 제출했어요. 오늘의 매칭 신청은 오전 9시에 종료되었어요.'};
  if(E.activeInSlot(d,id,w.slot))return {message:'답변을 제출했어요. 이번 회차에는 이미 연결된 대화가 있어요.'};
  if(E.pendingPriority(d,id))return {message:'답변을 제출했어요. 우선 매칭 요청을 기다려 주세요.'};
  if(!E.enqueueMatch(d,id,t))return {message:'답변을 제출했어요. 매칭 신청 조건과 프로필 포지션을 확인해 주세요.'};
  if(w.phase==='pre')return {message:E.swipeSchedule(d,t).phase==='open'?'토요일 일반 매칭 사전 신청 완료. 스와이핑은 카드 선택 후 오전 9시 이벤트 매칭을 신청할 수 있어요.':'답변 제출 및 토요일 자정 매칭 사전 신청이 완료됐어요.'};
  E.processMatching(d,t);
  if(E.activeInSlot(d,id,w.slot))return {goto:'chat',message:'같은 답을 고른 상대와 연결됐어요.'};
  return {message:'답변 제출 및 자동 매칭 신청이 완료됐어요. 같은 답을 고른 상대를 기다리고 있어요.'}
 }
 case 'block-request':return requestBlock(d,u,v);
 case 'chat-block':return requestChatBlock(d,u,r);
 case 'chat-report':return submitChatReport(d,r,id);
 case 'message':{check(r&&!r.ended&&Date.now()<r.expires,'대화가 종료됐어요.');let msg=text(v.message,1000);check(r.messages.length<10000,'이 대화의 저장 한도에 도달했어요.');let prev=r.messages.findLast(x=>x.from===id);check(!prev||Date.now()-prev.time>=200,'메시지를 조금 천천히 보내 주세요.',429);const m={id:E.uid(),from:id,text:msg,time:Date.now()};r.messages.push(m);P.queueMessagePush(d,r,id,m,m.time);return {}}
 case 'message-photo':{
  const t=Date.now();
  check(r&&!r.ended&&!r.purged&&t<r.expires,'대화가 종료됐어요.',409);
  check(r.messages.length<10000,'이 대화의 저장 한도에 도달했어요.');
  const photos=r.messages.filter(m=>m.from===id&&m.photo),last=photos.at(-1);
  check(photos.length<CHAT_PHOTO_LIMIT,'한 대화에서 회원마다 사진은 30장까지 보낼 수 있어요.',409);
  check(!last||t-last.time>=1500,'사진을 조금 천천히 보내 주세요.',429);
  const photo=sanitizeChatPhoto(v.image),photoId=E.uid(),m={id:photoId,from:id,text:'',time:t,photo:{id:photoId,width:photo.width,height:photo.height}};
  r.messages.push(m);P.queueMessagePush(d,r,id,m,t);
  return {photoWrite:{id:photoId,data:photo.data}}
 }
 case 'message-read':{
  const t=Date.now(),ids=v.messageIds;
  check(!r.ended&&!r.purged&&t<r.expires,'대화가 종료됐어요.',409);
  check(Array.isArray(ids)&&ids.length>=1&&ids.length<=100&&ids.every(x=>typeof x==='string'&&x.length>=1&&x.length<=80),'확인한 메시지를 선택해 주세요.');
  const wanted=new Set(ids),peer=E.opposite(r,id),received=r.messages.filter((m,i)=>!m.system&&m.from===peer&&wanted.has(chatMessageId(m,i)));
  check(received.length===wanted.size,'상대방이 보낸 메시지만 읽음으로 처리할 수 있어요.',403);
  // Acknowledgments from either device are idempotent and cannot mark future,
  // own, or other-room messages. The server assigns the receipt time.
  for(const m of received)if(!Number.isFinite(m.readAt))m.readAt=t;
  return {};
 }
 case 'message-edit':{
  const t=Date.now();
  check(typeof v.messageId==='string'&&v.messageId.length<=80,'수정할 메시지를 확인해 주세요.');
  const i=r.messages.findIndex((m,i)=>!m.system&&m.from===id&&chatMessageId(m,i)===v.messageId),m=r.messages[i];
  check(m,'본인이 보낸 메시지만 수정할 수 있어요.',403);
  check(!m.photo,'사진 메시지는 수정할 수 없어요.',409);
  check(!r.ended&&!r.purged&&t<r.expires&&Number.isFinite(m.time)&&t>=m.time&&t-m.time<MESSAGE_EDIT_WINDOW,'전송 후 5분이 지나면 메시지를 수정할 수 없어요.',409);
  const msg=text(v.message,1000);
  if(m.text!==msg){m.id=chatMessageId(m,i);m.text=msg;m.editedAt=t}
  return {message:'메시지를 수정했어요.'}
 }
 case 'identity-guess':return settleIdentityGuess(d,r,id,v.nick);
 case 'identity-request':check(E.requestIdentity(d,r,id),'정체 확인 요청을 할 수 없어요.');return {message:'정체 확인 요청을 보냈어요.'};
 case 'identity-accept':check(E.acceptReveal(d,r,id),'받은 요청이 없어요.');return {message:'정체 확인에 동의했어요.'};
 case 'identity-decline':check(E.declineIdentity(d,r,id),'받은 요청이 없어요.');return {message:'정체 확인 요청을 거절했어요.'};
 case 'extend-request':check(!r.swipeDeadline,'스와이핑 이벤트 대화는 오후 9시에 종료되며 연장할 수 없어요.');check(E.canRequestExtension(d,r,id)&&E.extendRoom(d,r,id),'연장권이 부족하거나 이미 요청했어요.');return {message:'연장 요청을 보냈어요.'};
 case 'extend-accept':check(r&&E.pendingExtension(r)?.requester!==id&&E.pendingExtension(r)&&E.extendRoom(d,r,id),'받은 요청이 없어요.');return {message:'대화가 총 48시간으로 연장됐어요.'};
 case 'extend-decline':check(E.declineExtension(d,r,id),'받은 요청이 없어요.');return {message:'연장 요청을 거절했어요.'};
 case 'leave':check(r,'현재 대화가 없어요.');E.endRoom(d,r,Date.now(),'나가기');return {goto:E.active(d,id)?'chat':'history',message:'대화를 종료했어요.'};
 case 'save-room':{let room=d.rooms.find(x=>x.id===v.id&&x.pair.includes(id)&&x.ended&&!x.purged&&Date.now()<x.ended+12*E.H),list=d.saves[id]??=[];check(room&&list.length<5&&!list.some(x=>x.id===v.id),'저장 기간이 지났거나 최대 5개를 저장했어요.');list.unshift({...safeRoom(room,id),peer:E.peerName(room,id),savedAt:Date.now()});return {message:'대화를 저장했어요.'}}
 case 'unsave':d.saves[id]=(d.saves[id]||[]).filter(x=>x.id!==v.id);return {message:'저장 대화를 삭제했어요.'};
 case 'buy':{const t=Date.now(),p=E.coinPrice(d,v.type);check(Object.hasOwn(E.GIFT_TYPES,v.type)&&p!==null&&p===v.price&&E.coinBalance(d,id)>=p,'가격이 변경되었거나 코인이 부족해요.');check(E.weeklyPurchases(d,id,t).counts[v.type]<E.WEEKLY_ITEM_LIMIT,'이번 주 구매 한도를 모두 사용했어요. 매주 월요일 00시에 재고가 충전됩니다.',409);check(E.coinChange(d,id,-p,'아이템 구매',E.GIFT_TYPES[v.type].name));E.giftChange(d,id,v.type,1,'구매',t);return {message:'아이템을 구매했어요.'}}
 case 'designate':{let t=E.user(d,v.id);check(E.canUseDesignated(d,u)&&t&&E.approvedOthers(d,id).some(x=>x.id===t.id),'현재 상대를 지정할 수 없어요.');const blocked=E.selectionStatus(d,t,false,id);check(!blocked,blocked==='차단된 상대'?'현재 매칭할 수 없는 상대예요.':blocked?blocked+'입니다. 현재 매칭할 수 없어요.':'현재 상대를 지정할 수 없어요.',409);E.createRoom(d,id,t.id,'designated');E.giftChange(d,id,'designated',-1,'사용');return {goto:'chat',message:'지정권을 사용했어요.'}}
 case 'priority':check(E.normalizePosition(u.position),'프로필의 포지션을 먼저 수정해 주세요.');check(!r&&!E.pendingPriority(d,id)&&E.countGift(d,id,'priority')>0&&E.saturdayEligible(d,id),'현재 우선 매칭권을 사용할 수 없어요.');E.giftChange(d,id,'priority',-1,'사용');d.priorityRequests.push({id:E.uid(),userId:id,status:'pending',requestedAt:Date.now()});d.queue=d.queue.filter(x=>x!==id);return {goto:'gifts',message:'우선 매칭을 요청했어요.'};
 case 'theme':{check(E.countGift(d,id,'theme')>0,'테마 변경권이 필요해요.');let err=E.themeError(v.theme);check(!err,err);let theme=Object.fromEntries(E.THEME_ROLES.map(([k])=>[k,v.theme[k].toLowerCase()]));let old=E.getPersonalTheme(u)||E.DEFAULT_THEME;check(E.THEME_ROLES.some(([k])=>old[k]!==theme[k]),'현재 테마와 같아요.');u.personalTheme=theme;E.giftChange(d,id,'theme',-1,'사용');return {message:'테마를 적용했어요.'}}
 case 'font':check(E.countGift(d,id,'font')>0&&E.PERSONAL_FONTS.some(x=>x.key===v.font)&&u.personalFont!==v.font,'글꼴 변경권 또는 선택한 글꼴을 확인하세요.');u.personalFont=v.font;E.giftChange(d,id,'font',-1,'사용');return {message:'글꼴을 적용했어요.'};
 case 'gamepass':{check(E.useGamePass(d,id),'사용할 게임 횟수 추가권이 없어요.');return {message:'혼자 하기 횟수가 2회 추가됐어요.'}}
 case 'solo-start':return startSolo(d,id,v.game,v.level);
 case 'solo-action':return soloAction(d,id,v);
 case 'pvp-join':{check(E.dailyUsage(d,id).pvp<E.DAILY_GAME_LIMIT,'오늘 유저 대결 5회를 모두 사용했어요. 한국시간 자정에 초기화됩니다.',409);check(['blocks','omok'].includes(v.game)&&!E.pvpActiveMatch(d.pvp,id),'이미 대결 중이거나 게임을 선택해야 해요.');let s=d.solos[id];if(s&&['playing','paused'].includes(s.g.status))settleSolo(d,id,s,'유저 대결 시작');check(E.pvpJoinState(d.pvp,d,id,v.game),'이미 대결 중이거나 게임을 선택해야 해요.');return {}}
 case 'pvp-cancel':d.pvp.queue=d.pvp.queue.filter(q=>q.id!==id);return {};
 case 'pvp-leave':E.pvpLeaveState(d.pvp,id);return {};
 case 'pvp-block':{let m=E.pvpActiveMatch(d.pvp,id);if(m?.id===v.match)E.pvpApplyBlock(m,id,v.action);return {}}
 case 'pvp-omok':{let m=E.pvpActiveMatch(d.pvp,id);if(m?.id===v.match)check(E.pvpApplyOmok(m,id,integer(v.row,0,14),integer(v.col,0,14)),'내 차례가 아니거나 놓을 수 없는 위치예요.');return {}}
 default:fail('알 수 없는 요청',404)
 }
}
