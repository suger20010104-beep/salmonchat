
'use strict';
const KEY='weekend-chat-preview-v1', SESSION='weekend-chat-session-v1', H=3600000; let fallback=null, fallbackSession=null;
const DEFAULT_COIN_PRICES=Object.freeze({designated:300,priority:200,extend:100,identity:150,theme:80,font:60,gamepass:300});
const icons={board:'<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M8 8h8M8 12h8M8 16h5"/>',menu:'<path d="M4 6h16M4 12h16M4 18h16"/>',numbers:'<rect x="3" y="3" width="8" height="8" rx="1.5"/><rect x="13" y="3" width="8" height="8" rx="1.5"/><rect x="3" y="13" width="8" height="8" rx="1.5"/><rect x="13" y="13" width="8" height="8" rx="1.5"/><path d="M7 5v4M5 7h4m6 0h4m-14 10h4m6-2 4 4m0-4-4 4"/>',blocks:'<path d="M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z"/>',pause:'<path d="M9 5v14M15 5v14"/>','arrow-left':'<path d="M19 12H5m6 6-6-6 6-6"/>',coins:'<ellipse cx="10" cy="6" rx="7" ry="3"/><path d="M3 6v4c0 1.7 3.1 3 7 3m7-7v3m-14 1v4c0 1.7 3.1 3 7 3m-7-3v4c0 1.7 3.1 3 7 3"/><ellipse cx="17" cy="13" rx="4" ry="2"/><path d="M13 13v4c0 1.1 1.8 2 4 2s4-.9 4-2v-4"/>',shopping:'<path d="M4 9h16l1 12H3L4 9Zm4 0V7a4 4 0 0 1 8 0v2"/>',palette:'<path d="M12 3a9 9 0 1 0 0 18h1.5a1.7 1.7 0 0 0 1.7-1.7c0-.8-.6-1.3-.6-2.1 0-.9.8-1.6 1.7-1.6H18c2 0 3-1.6 3-3.6A9 9 0 0 0 12 3Z"/><circle cx="7.5" cy="10" r=".5"/><circle cx="10" cy="7" r=".5"/><circle cx="14" cy="7" r=".5"/><circle cx="17" cy="10" r=".5"/>',type:'<path d="M3 5h18M12 5v14M8 19h8M3 8V5m18 3V5"/>',question:'<circle cx="12" cy="12" r="9"/><path d="M9.1 9a3 3 0 0 1 5.7 1c0 2-3 2.3-3 4m.2 3h.01"/>',gift:'<rect x="3" y="8" width="18" height="4" rx="1"/><path d="M5 12v9h14v-9M12 8v13M12 8C7 8 4 6 5 3.5 6 1 10 2 12 8ZM12 8c5 0 8-2 7-4.5C18 1 14 2 12 8Z"/>',target:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',bolt:'<path d="m13 2-9 12h7l-1 8 10-13h-7z"/>',logo:'<path d="M4 6.5h11a3 3 0 0 1 3 3v4a3 3 0 0 1-3 3h-3l-3.5 3v-3H4a2.5 2.5 0 0 1-2.5-2.5V9A2.5 2.5 0 0 1 4 6.5Z"/><path d="m7 12 2 0m3 0h2m4-7 2.4-2.4M21 7h2"/>',home:'<path d="m3 10 9-7 9 7v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><path d="M9 21v-7h6v7"/>',chat:'<path d="M21 11.5a8.5 8.5 0 0 1-8.5 8.5H5l-3 2v-7.5a8.5 8.5 0 1 1 19-3Z"/><path d="M7 11h.01M12 11h.01M17 11h.01"/>',archive:'<path d="M4 7h16v14H4zM3 3h18v4H3zM9 11h6"/>',user:'<circle cx="12" cy="8" r="3.5"/><path d="M4 21v-2a6 6 0 0 1 6-6h4a6 6 0 0 1 6 6v2"/>',users:'<circle cx="9" cy="8" r="3"/><path d="M2 20v-2a6 6 0 0 1 6-6h2a6 6 0 0 1 6 6v2M16 5a3 3 0 0 1 0 6m2 2a5 5 0 0 1 4 5v2"/>',log:'<path d="M6 3h12a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2zM8 8h8m-8 4h8m-8 4h5"/>',clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',shield:'<path d="m12 3 8 3v6c0 4.4-3.9 7.7-8 9-4.1-1.3-8-4.6-8-9V6zM9 12l2 2 4-4"/>',lock:'<rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3m-4 5v2"/>',exit:'<path d="M10 4H5a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h5m4-12 4 4-4 4m-6-4h12"/>',arrow:'<path d="M4 12h15m-6-6 6 6-6 6"/>',send:'<path d="m22 2-7 20-4-9-9-4 20-7ZM11 13 22 2"/>',spark:'<path d="m12 2 2.1 6.8L21 11l-6.9 2.2L12 20l-2.1-6.8L3 11l6.9-2.2L12 2ZM19 2v4M17 4h4"/>',check:'<path d="m5 12 4 4L19 6"/>',close:'<path d="m6 6 12 12M18 6 6 18"/>',settings:'<circle cx="12" cy="12" r="3"/><path d="M12 2v3m0 14v3M2 12h3m14 0h3M4.9 4.9 7 7m10 10 2.1 2.1M4.9 19.1 7 17M17 7l2.1-2.1"/>',bookmark:'<path d="M6 3h12v18l-6-4-6 4z"/>',eye:'<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/>',plus:'<path d="M12 5v14M5 12h14"/>',trash:'<path d="M3 6h18M8 6V3h8v3M5 6l1 15h12l1-15M10 10v7m4-7v7"/>'};
const I=n=>`<span class="icon" aria-hidden="true"><svg viewBox="0 0 24 24">${icons[n]||icons.spark}</svg></span>`; const E=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])); const uid=()=>globalThis.crypto?.randomUUID?.()||Math.random().toString(36).slice(2)+Date.now();
function initial(){return {version:1,clockOffset:0,dayMode:'real',users:[],rooms:[],boardPosts:[],queue:[],queueSlot:null,dailyUsage:{},weeklyPurchases:{},saves:{},gifts:{},giftLogs:[],priorityRequests:[],saturdayQuestion:null,saturdayAnswers:{},coins:{},coinPrices:{...DEFAULT_COIN_PRICES},coinPriceDefaultsVersion:2,coinLogs:[],miniGameResults:[]}}
function normalize(d){d.gifts??={};d.giftLogs??=[];d.priorityRequests??=[];d.saturdayQuestion??=null;d.saturdayAnswers??={};d.coins??={};d.coinPrices??={};if((d.coinPriceDefaultsVersion??0)<2){if(!Object.hasOwn(d.coinPrices,'gamepass'))d.coinPrices.gamepass=DEFAULT_COIN_PRICES.gamepass;d.coinPriceDefaultsVersion=2}d.coinLogs??=[];d.miniGameResults??=[];for(const r of d.rooms){if(!('extensionRequest' in r)){r.extensionRequest=null;if(!r.extended)r.extend=[]}if(!r.identityChecks){r.identityChecks={};if(r.reveal&&!r.reveal.accepted)r.reveal.requester=null}}return d}
let liveState=initial(),liveId=null,livePvp={queue:[],matches:[]};
function read(){return structuredClone(liveState)}
function write(d){}
function getSession(){return liveId}function setSession(s){}
let serverClockOffset=0;const now=d=>Date.now()+(Number(d.clockOffset)||0)+serverClockOffset;const dayIdx=t=>new Date(t+9*H).getUTCDay(); const matchDays=[5,6,0],DAY=24*H;
function matchWindow(t=Date.now()){let k=new Date(t+9*H),day=k.getUTCDay(),hour=k.getUTCHours(),midnight=Date.UTC(k.getUTCFullYear(),k.getUTCMonth(),k.getUTCDate())-9*H;if(matchDays.includes(day)&&hour<9)return {phase:'live',slot:midnight,end:midnight+9*H};if(matchDays.includes((day+1)%7)&&hour>=21)return {phase:'pre',slot:midnight+DAY,end:midnight+DAY+9*H};return {phase:'closed',slot:null,end:null}}
function nextMatchBoundary(t=Date.now()){let k=new Date(t+9*H),midnight=Date.UTC(k.getUTCFullYear(),k.getUTCMonth(),k.getUTCDate())-9*H;for(let i=0;i<=7;i++){let base=midnight+i*DAY,day=(k.getUTCDay()+i)%7;for(let at of [...(matchDays.includes(day)?[base,base+9*H]:[]),...(matchDays.includes((day+1)%7)?[base+21*H]:[])])if(at>t)return at}return t+DAY}
const open=d=>matchWindow(now(d)).phase==='live';
function matchingBadge(d){let w=matchWindow(now(d));return w.phase==='pre'?badge('사전 신청 중','wait'):w.phase==='live'?badge(isSaturday(d)&&!d.saturdayQuestion?'질문 등록 대기':'실시간 매칭',isSaturday(d)&&!d.saturdayQuestion?'wait':'live'):badge('신규 매칭 시간 외','wait')}
const dateFmt=t=>new Intl.DateTimeFormat('ko-KR',{timeZone:'Asia/Seoul',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).format(t);const chatDateFmt=t=>new Intl.DateTimeFormat('ko-KR',{timeZone:'Asia/Seoul',month:'2-digit',day:'2-digit',weekday:'short',hour:'2-digit',minute:'2-digit',second:'2-digit',hourCycle:'h23'}).format(t);const timeFmt=t=>new Intl.DateTimeFormat('ko-KR',{timeZone:'Asia/Seoul',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).format(t);const currentUser=d=>d.users.find(u=>u.id===getSession());const user=(d,id)=>d.users.find(u=>u.id===id);const active=(d,id)=>d.rooms.find(r=>!r.ended&&r.pair.includes(id));const opposite=(r,id)=>r.pair.find(x=>x!==id);const isMaster=()=>getSession()==='master'; const isSaved=(d,id,rid)=>(d.saves[id]||[]).some(x=>x.id===rid);const duration=ms=>{let value=Math.max(0,Math.floor(ms/1000));let h=Math.floor(value/3600),m=Math.floor(value%3600/60),s=value%60;return `${String(h).padStart(2,'0')}:${String(m).padStart(2,'0')}:${String(s).padStart(2,'0')}`};
function endRoom(d,r,at,reason){if(r.ended)return;refundPendingChatTickets(d,r);r.ended=at;r.endReason=reason;d.queue=d.queue.filter(i=>!r.pair.includes(i));}
function clean(d){return false}
function createRoom(d,a,b,kind='random'){const t=now(d);let r={id:uid(),kind,pair:[a,b],started:t,expires:t+24*H,extended:false,extend:[],extensionRequest:null,reveal:{requester:null,accepted:false},identityChecks:{},ended:null,messages:[],purged:false,aliases:{[a]:user(d,a).alias,[b]:user(d,b).alias},nicks:{[a]:user(d,a).nick,[b]:user(d,b).nick}};if(isSaturday(d)&&satAnswer(d,a)!==null){r.saturday={date:nextSaturdayDate(d),questionId:d.saturdayQuestion.id,choice:satAnswer(d,a)};r.messages.push({system:true,text:'토요일 질문에 같은 답변을 선택해 연결된 대화입니다.',time:t})}if(kind==='designated')r.messages.push({system:true,text:'매칭 상대 지정권으로 연결된 대화입니다.',time:t});if(kind==='priority')r.messages.push({system:true,text:'마스터 우선 매칭으로 연결된 대화입니다.',time:t});if(b==='bot')r.messages.push({from:b,text:'안녕하세요! 편하게 이야기 나눠요.',time:t});r.matchSlot=roomMatchSlot(r);d.rooms.push(r);if(d.queueSlot==null||d.queueSlot===r.matchSlot)d.queue=d.queue.filter(id=>id!==a&&id!==b);return r}
function peerName(r,id){const peer=opposite(r,id);return hasIdentityAccess(r,id)?r.nicks[peer]:r.aliases[peer]||'익명 상대'}
function selfName(r,id){return hasIdentityAccess(r,opposite(r,id))?r.nicks[id]:r.aliases[id]||'나'}
const avatarSegmenter=typeof Intl.Segmenter==='function'?new Intl.Segmenter('ko',{granularity:'grapheme'}):null;
function avatar(name,style=''){const text=name||'익',initial=avatarSegmenter?avatarSegmenter.segment(text)[Symbol.iterator]().next().value.segment:Array.from(text)[0];return `<div class="avatar ${style}">${E(initial)}</div>`}
const brand=()=>`<div class="brand"><span class="logo">${I('logo')}</span><div class="brand-wordmark">연어팅<small>주말 랜덤채팅</small></div></div>`;
const button=(label,action,cls='',icon='',attrs='')=>`<button class="btn ${cls}" data-action="${action}" ${attrs}>${icon?I(icon):''}${label}</button>`;
function badge(label,cls=''){return `<span class="pill ${cls}">${cls==='live'?'<span class="dot"></span>':''}${label}</span>`}
let boardLimit=20;
let page='home',giftView='inventory',authTab='login',historyTab='recent',search='',adminFilter='all',adminLogType='swipe',toastTimer,modalOpen=false,currentReadId=null,lastRaw='',lastRenderedSession=null,lastActiveRoomId=null,typingDraft='',chatMenuRoomId=null,selectedChatId=null;
const chatDrafts=new Map();
function activeRooms(d,id){return d.rooms.filter(r=>!r.ended&&r.pair.includes(id))}
function roomMatchSlot(r){if(Number.isFinite(r.matchSlot))return r.matchSlot;const w=matchWindow(r.started);return r.kind==='priority'&&w.phase==='pre'?w.slot:Math.floor((r.started+9*H)/DAY)*DAY-9*H}
function activeInSlot(d,id,slot){return activeRooms(d,id).find(r=>roomMatchSlot(r)===slot)}
function currentChat(d,id){let rooms=activeRooms(d,id);return rooms.find(r=>r.id===selectedChatId)||rooms.at(-1)}
function rememberChatDraft(){let form=document.getElementById('message-form'),field=document.getElementById('message-input');if(form?.dataset.roomId&&field)chatDrafts.set(form.dataset.roomId,field.value)}
const app=document.getElementById('app');
function toast(msg){const el=document.getElementById('toast');el.innerHTML=I('check')+`<span>${E(msg)}</span>`;el.classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.classList.remove('show'),2600)}
function modal(title,body,actions=''){chatPhotoDraft=null;appInstallShowing=false;swipeNotice=null;modalOpen=true;document.getElementById('modal-root').innerHTML=`<div class="modal-backdrop" data-action="modal-bg"><section class="modal" role="dialog" aria-modal="true" aria-label="${E(title)}"><div class="spread"><h2>${E(title)}</h2>${button('', 'modal-close','ghost small','close','aria-label="닫기"')}</div>${body}${actions?`<div class="actions">${actions}</div>`:''}</section></div>`;document.querySelector('.modal input,.modal textarea,.modal select')?.focus()}
function closeModal(){chatPhotoDraft=null;appInstallShowing=false;swipeNotice=null;modalOpen=false;document.getElementById('modal-root').innerHTML='';currentReadId=null}
function ask(title,body,confirmLabel,action,attrs=''){modal(title,`<p>${E(body)}</p>`,button('취소','modal-close','ghost')+button(E(confirmLabel),action,'primary','',attrs))}
function navTo(p){let puzzle=puzzleGameAtPage();if(puzzle&&p!==page&&['playing','paused'].includes(puzzleState(puzzle)?.status)){ask('게임을 종료할까요?','진행 중인 퍼즐을 종료하고 이동합니다.','종료하고 이동',puzzle+'-nav-confirm',`data-page="${p}"`);return}if(page==='pvpgame'&&p!=='pvpgame'){pvpExitConfirm(p);return}if(page==='blockgame'&&p!=='blockgame'){if(blockIsActive()){ask('게임을 종료할까요?','현재 제거한 줄의 코인을 정산하고 다른 화면으로 이동합니다.','종료하고 이동','block-nav-confirm',`data-page="${p}"`);return}stopBlockHold();blockSession=null}if(page==='numbergame'&&p!=='numbergame'){if(numberIsActive()){ask('게임을 종료할까요?','현재 스코어의 코인을 정산하고 다른 화면으로 이동합니다.','종료하고 이동','number-nav-confirm',`data-page="${p}"`);return}numberSession=null;numberSwipe=null}if(page==='spidergame'&&p!=='spidergame'){if(spiderIsActive()){ask('게임을 종료할까요?','진행 중인 카드게임을 종료하고 이동합니다.','종료하고 이동','spider-nav-confirm',`data-page="${p}"`);return}spiderSession=null;spiderDrag=null}if(page==='omokgame'&&p!=='omokgame'){if(omokIsActive()){ask('게임을 종료할까요?','진행 중인 오목 대결을 종료하고 이동합니다.','종료하고 이동','omok-nav-confirm',`data-page="${p}"`);return}stopOmokAI();omokSession=null}rememberChatDraft();page=p;if(p==='gifts')giftView='inventory';search='';typingDraft='';closeModal();render()}
function formField(label,name,placeholder='',value='',type='text',extra=''){return `<div class="field"><label for="f-${name}">${label}</label><input id="f-${name}" name="${name}" type="${type}" value="${E(value)}" placeholder="${E(placeholder)}" ${extra}></div>`}
const POSITIONS=['T','M','B','TM','BM'];
function normalizePosition(v){let p=typeof v==='string'?v.trim().toUpperCase():'';return POSITIONS.includes(p)?p:''}
function compatiblePositions(a,b){a=normalizePosition(a);b=normalizePosition(b);return !!a&&!!b&&!(a===b&&(a==='T'||a==='B'))}
function bioFields(u={}){return `${formField('애인 유무','relationship','예: 없음 / 있음',u.relationship||'','text','required maxlength="30"')}${formField('포지션','position','T / M / B / TM / BM',normalizePosition(u.position)||u.position||'','text','required maxlength="2" pattern="(?:[TtBb][Mm]?|[Mm])" autocapitalize="characters" autocomplete="off" title="T, M, B, TM, BM 중 하나 (대소문자 무관)"')}<div class="field"><label for="f-appeal">어필 한 줄</label><textarea id="f-appeal" name="appeal" required maxlength="150" placeholder="나를 소개하는 짧은 문장">${E(u.appeal||'')}</textarea></div>`}
function renderAuth(d){const signup=authTab==='signup';const master=authTab==='master';return `<main class="auth screen"><section class="auth-hero">${brand()}<div class="hero-copy"><span data-auth-gate>${matchingBadge(d)}</span><h1>주말의 끝,<br><span>새로운 인연을 만나.</span></h1><p>목·금·토 오후 9시부터 사전 신청. 금·토·일 자정부터 오전 9시까지 실시간으로 익명 대화를 연결해요.</p></div><div class="orbit"><i class="orbit-ring"></i><i class="orbit-ring r2"></i><i class="orbit-ring r3"></i><span class="orb a">${I('chat')}</span><span class="orb b">${I('spark')}</span><span class="orb c"></span></div><div class="hero-bottom">${I('clock')} 24시간 대화 <span>·</span> ${I('shield')} 동의 기반 정체 확인</div></section><section class="auth-card"><div class="auth-brand-mobile">${brand()}</div><h2>${master?'마스터 로그인':signup?'회원가입':'어서 오세요'}</h2><p class="muted intro">${master?'마스터 전용 계정입니다.':signup?'가입 신청 후 마스터의 승인을 기다려 주세요.':'가입한 닉네임과 비밀번호로 모든 기기에서 로그인할 수 있어요.'}</p><div class="auth-tabs"><button class="${!signup&&!master?'active':''}" data-action="auth-login">로그인</button><button class="${signup?'active':''}" data-action="auth-signup">회원가입</button><button class="${master?'active':''}" data-action="auth-master">마스터</button></div><form id="${signup?'signup-form':master?'master-form':'login-form'}" class="form">${formField(signup?'가입 닉네임':'아이디 (가입 닉네임)','nick',master?'마스터 아이디':signup?'예: 연, 🐟 (1글자부터 가능)':'가입 닉네임 입력',master?'master':'','text','required minlength="1" maxlength="30" autocomplete="username" autocapitalize="none" autocorrect="off" spellcheck="false"')}${formField('비밀번호','password',signup?'4자 이상 입력':'비밀번호 입력','','password','required minlength="4" maxlength="'+(master?256:80)+'" autocomplete="'+(signup?'new-password':'current-password')+'" autocapitalize="none" autocorrect="off" spellcheck="false"')}${signup?bioFields():''}<div class="status-error" id="form-error" role="alert"></div><button class="btn primary full" type="submit">${signup?'가입 신청하기':master?'마스터 로그인':'로그인'} ${I('arrow')}</button></form></section></main>`}
function navItems(master,u,d){if(master)return [['home','home','개요'],['members','users','가입자 관리',d.users.filter(x=>!x.demoBot&&x.status==='pending').length],['gifts','gift','선물 관리',d.priorityRequests.filter(x=>x.status==='pending').length],['questions','question','토요일 질문'],['board','board','익명 게시판'],['logs','log','매칭 결과'],['reports','shield','신고 관리',(d.chatReports||[]).filter(q=>q.viewedAt==null).length],['blocks','shield','차단 관리',(d.blockRequests||[]).filter(q=>q.status==='pending').length]];if(u?.status!=='approved')return [['home','home','승인 현황'],['profile','user','내 프로필']];return [['home','home','홈'],['chat','chat','대화방',activeRooms(d,u.id).length],['board','board','익명 게시판'],['history','archive','대화 보관함'],['gifts','gift','선물함',totalGifts(d,u.id)],['profile','user','내 프로필']]}
function navHtml(items,mobile=false){return items.map(([p,icon,label,count])=>`<button data-action="nav" data-page="${p}" class="${page===p?'active':''}" ${page===p?'aria-current="page"':''}>${I(icon)}<span>${label}</span>${!mobile&&count?`<span class="count">${count}</span>`:''}</button>`).join('')}
function shell(d,u,content){const master=isMaster(),items=navItems(master,u,d), name=master?'마스터':u.nick,chatActive=page==='chat'&&!master&&!!active(d,u.id);return `<div class="shell ${chatActive?'chat-shell':['blockgame','numbergame','spidergame','omokgame','minesgame','sudokugame','pvpgame'].includes(page)?'block-game-shell':''}"><aside class="side">${brand()}<div><div class="nav-section">${master?'관리 메뉴':'메뉴'}</div><nav class="nav">${navHtml(items)}</nav></div><div class="side-bottom"><div class="side-foot row">${avatar(name,master?'green':'')}<div class="who"><strong>${E(name)}</strong><small>${master?'관리자':E(u.alias||'승인 대기')}</small></div>${button('','logout','ghost small','exit','aria-label="로그아웃"')}</div></div></aside><main class="main"><header class="topbar"><div class="mobile-logo">${brand()}</div><div class="mobile-slim">${badge(master?'마스터 관리':'주말 랜덤채팅')}</div><div class="right">${page==='swipe'||page==='home'&&swipeJoinedNow(d)?swipeStatusBadge(d):matchingBadge(d)}<button class="btn ghost small" data-action="logout" aria-label="로그아웃">${I('exit')}</button></div></header>${content}</main><nav class="mobile-nav" aria-label="모바일 메뉴">${navHtml(items,true)}</nav></div>`}
function header(title,text=''){return `<div class="page-header"><h1>${title}</h1>${text?`<p class="subtitle">${text}</p>`:''}</div>`}
function rule(icon,title,text){return `<div class="rule"><span class="iconbox">${I(icon)}</span><div><h3>${title}</h3><p>${text}</p></div></div>`}
function recentRooms(d,id){return d.rooms.filter(r=>r.ended&&!r.purged&&r.pair.includes(id)&&now(d)<r.ended+12*H).sort((a,b)=>b.ended-a.ended)}
function archiveRow(d,r,id,saved=false){return `<div class="archive-row">${avatar(saved?r.peer:peerName(r,id))}<div class="name"><strong>${E(saved?r.peer:peerName(r,id))}</strong><p>${saved?`저장됨 · ${dateFmt(r.savedAt)}`:`${dateFmt(r.ended)} 종료 · ${duration(r.ended+12*H-now(d)).slice(0,5)} 남음`}</p></div>${button('보기','read-room','small','eye',`data-id="${r.id}" data-saved="${saved}"`)}${saved?button('','unsave','ghost small','trash',`data-id="${r.id}" aria-label="저장 삭제"`):''}</div>`}
function matchHero(d,u){
 const rooms=activeRooms(d,u.id),r=currentChat(d,u.id),w=matchWindow(now(d)),pre=w.phase==='pre',live=w.phase==='live',queued=d.queueSlot===w.slot&&d.queue.includes(u.id),priority=pendingPriority(d,u.id),needsSat=isSaturday(d)&&!saturdayEligible(d,u.id),posValid=!!normalizePosition(u.position),reserved=swipeJoinedNow(d),free=(pre||live)&&!reserved&&!activeInSlot(d,u.id,w.slot);
 const schedule=reserved?'스와이핑 자동 매칭 · 오전 9시':pre?`일반 자동 매칭 · ${dateFmt(w.slot)}`:live?'일반 실시간 매칭 · 오전 9시까지':`다음 일반 사전 신청 · ${dateFmt(nextMatchBoundary(now(d)))}`;
 let title,desc,actions='',status;
 const apply=()=>reserved?button('이벤트 매칭 보기','nav','primary','heart','data-page="swipe"'):!posValid?button('포지션 수정','nav','primary','user','data-page="profile"'):queued?button(pre?'사전 신청 취소':'대기 취소','cancel-match','','close'):needsSat?button(d.saturdayQuestion?'토요일 질문 답변하기':'질문 등록 대기','saturday-answer','primary','question',d.saturdayQuestion?'':'disabled'):button(pre?'자정 매칭 사전 신청':'실시간 매칭 신청','match','primary','spark',(pre||live)?'':'disabled');
 if(r){
  title=rooms.length>1?`진행 중인 대화방<br>${rooms.length}개`:`${E(peerName(r,u.id))}님과<br>대화 중이에요.`;
  status=badge(rooms.length>1?'여러 대화 진행 중':r.swipeDeadline?'이벤트 12시간 대화':r.extended?'48시간 대화 이용 가능':'24시간 대화 이용 가능','live');
  actions=button('대화방 입장','nav','primary','chat','data-page="chat"');
  if(rooms.length>1)actions+=button('대화방 목록','chat-rooms','small','users');
  if(reserved){desc='스와이핑 이벤트 신청 완료 · 오전 9시에 새 대화가 연결되고 오후 9시에 종료돼요.';actions+=apply()}
  else if(queued){desc=pre?'다음 회차 신청 완료 · 기존 대화와 별개로 자정에 새 대화를 연결해요.':'이번 회차 매칭 대기 중 · 기존 대화도 계속 이용할 수 있어요.';actions+=apply()}
  else if(free&&!priority){desc=pre?'지금 다음 회차에 미리 신청할 수 있어요. 기존 대화는 종료되거나 연장되더라도 그대로 유지돼요.':'이전 날짜의 대화를 유지하면서 새로운 상대와 연결할 수 있어요.';actions+=apply()}
  else if(priority){desc='우선 매칭 요청을 처리 중이에요.';actions+=button('요청 보기','nav','small','gift','data-page="gifts"')}
  else if((pre||live)&&!free)desc='이번 회차 대화가 이미 진행 중이에요. 다음 날짜 매칭은 기존 대화를 유지한 채 신청할 수 있어요.';
  else desc=r.swipeDeadline?'스와이핑 대화는 이벤트 종료일 오후 9시까지 이용 가능해요.':'각 대화방은 시작 시점부터 24시간, 연장 시 48시간 유지돼요. 다음 회차에는 기존 대화와 별개로 매칭할 수 있어요.';
 }

 else if(reserved){status=badge('이벤트 신청 완료','wait');title='오전 9시 매칭을<br>기다리고 있어요.';desc='스와이핑 투표 종료 후 오전 9시에 자동 매칭되며 오후 9시까지 대화할 수 있어요.';actions=apply()}
 else if(!posValid){status=badge('포지션 수정 필요','wait');title='포지션을<br>설정해 주세요.';desc='T, M, B, TM, BM 중 하나를 선택해야 새 상대와 매칭할 수 있어요.';actions=apply()}
 else if(priority){status=badge('우선 매칭 요청 중','wait');title='마스터의 매칭을<br>기다리고 있어요.';desc='마스터 요청 처리 전에는 일반 매칭에 참여할 수 없어요.';actions=button('요청 상태 보기','nav','primary','gift','data-page="gifts"')}
 else if(queued){status=badge(pre?'사전 신청 완료':'매칭 대기 중','wait');title=pre?'자정 매칭을<br>기다리고 있어요.':'상대를 기다리는 중';desc=pre?'접속하지 않아도 자정에 자동 매칭돼요. 남은 대기자는 오전 9시까지 실시간 매칭에 참여합니다.':'다른 회원이 조건에 맞게 신청하면 바로 연결돼요. 오전 9시까지 매칭되지 않으면 대기가 종료됩니다.';actions=apply()}
 else if((pre||live)&&needsSat){status=badge(d.saturdayQuestion?'질문 답변 필요':'질문 등록 대기','wait');title=d.saturdayQuestion?'토요일 질문에<br>답해 볼까요?':'토요일 질문을<br>기다리고 있어요.';desc='답변을 제출하면 자동 신청되고 같은 답을 선택한 회원끼리 매칭돼요.';actions=apply()}
 else{status=matchingBadge(d);title=pre?'자정의 만남을<br>미리 신청해요.':'새로운 대화를<br>시작해 볼까요?';desc=pre?'지금 신청하면 자정에 서버가 자동으로 상대를 연결해요.':live?'포지션 조건에 맞는 회원이 신청하면 익명 대화가 시작돼요.':'목·금·토 밤 9시~자정 사전 신청 / 금·토·일 자정~오전 9시 실시간 매칭.';actions=apply()}
 return `<section class="panel match-hero"><div class="status-row">${status}${queued&&r?badge('사전 신청 완료','wait'):''}<span class="muted">${schedule} (KST)</span></div><div>${queued&&!r?'<div class="queue-spin" aria-hidden="true"></div>':''}<h2>${title}</h2><p>${desc}</p></div><div class="actions">${actions}</div></section>`
}
// Monday-only writing, year-round reading. Time follows the synced server
 // clock, while every mutation is independently checked on the server.
function boardIsMonday(t){return dayIdx(t)===1}
function boardDate(t){return new Intl.DateTimeFormat('ko-KR',{timeZone:'Asia/Seoul',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).format(t)}
function nextBoardMonday(t){
 const k=new Date(t+9*H),midnight=Date.UTC(k.getUTCFullYear(),k.getUTCMonth(),k.getUTCDate())-9*H;
 return midnight+((8-k.getUTCDay())%7||7)*DAY;
}
// The server owns event times, card tokens, votes, and the final result.
let swipeBusy=false,swipeDrag=null,swipeNotice=null,swipeNoticeShown='';
function maybeSwipeNotice(d,u){
 const sw=d.swipe;
 if(modalOpen||swipeBusy||swipeDrag||!['home','swipe'].includes(page)||u?.status!=='approved'||!swipeOpenNow(d)||!sw.hasVoted||!sw.newCardCount)return;
 const key=u.id+'|'+sw.start+'|'+sw.noticeVersion;
 if(swipeNoticeShown===key)return;
 swipeNoticeShown=key;
 modal('새로운 스와이핑 카드',`<p>다른 사람의 카드가 추가되었어요. 확인하시겠어요?</p><p class="muted tiny">새로 추가된 카드 ${sw.newCardCount}장 · 기존 투표는 유지돼요.</p>`,
  button('나중에','swipe-notice-later','ghost')+button('확인하기','swipe-notice-open','primary'));
 swipeNotice={id:u.id,start:sw.start,version:sw.noticeVersion};
}
function respondSwipeNotice(open){
 const n=swipeNotice;if(!n)return;
 closeModal();
 if(open)navTo('swipe');else render();
 const d=read();
 if(getSession()===n.id&&swipeOpenNow(d)&&d.swipe.start===n.start)
  liveRequest('swipe-notice-ack',{start:n.start,version:n.version}).catch(()=>{});
}
function swipeOpenNow(d){const sw=d.swipe;return !!(sw?.phase==='open'&&now(d)<sw.end)}
function swipeJoinedNow(d){return swipeOpenNow(d)&&!!d.swipe.joined}
function swipeStatusBadge(d){const sw=d.swipe||{};return swipeOpenNow(d)?badge('스와이핑 오전 9시 매칭','live'):badge(sw.phase==='scheduled'?'스와이핑 예약됨':sw.phase==='ended'?'스와이핑 종료':'스와이핑 미등록','wait')}
function openSwipePage(){
 navTo('swipe');
 // Fetch a fresh deck on entry, including recently approved members.
 liveFetch(null,{},true).catch(e=>toast(e.message||'스와이핑 카드를 불러오지 못했어요.'));
}
function swipeHomePanel(d,master=false){
 const sw=d.swipe||{},isOpen=swipeOpenNow(d),extra=!master&&isOpen&&sw.hasVoted&&sw.remaining>0,first=!master&&isOpen&&!sw.hasVoted;
 return `<section class="panel board-home swipe-home"><div class="spread"><div class="row"><span class="gift-emblem mini">${I('heart')}</span><div><h2>스와이핑 이벤트</h2><p class="subtitle">${isOpen?(sw.joined?'신청 완료 · 오전 9시 자동 매칭':'오전 9시까지 투표 · 오전 9시 자동 매칭'):sw.nextStart?'다음 오픈 · '+E(boardDate(sw.nextStart))+' · 다음 날 오전 9시 매칭':sw.phase==='ended'?'이벤트 종료 · 다음 일정 미등록':'지정일 21:00 ~ 다음 날 09:00'}</p><p class="tiny muted">이벤트 대화: 오전 9시 ~ 오후 9시 (12시간)</p>${(extra||first)&&Number.isInteger(sw.remaining)?`<p class="tiny">확인할 카드 ${sw.remaining}장</p>`:''}</div></div>${badge(isOpen?'진행 중':sw.nextStart?'오픈 예정':sw.phase==='ended'?'종료':'미등록',isOpen?'live':'wait')}</div>${button(master?'이벤트 관리':extra?'남은 카드 확인하기':first?'스와이핑 참여하기':'스와이핑 열기',master?'nav':'swipe-open-page',first?'primary full':'full','arrow','data-page="swipe"')}</section>`
}
function swipePage(d,master=false){
 const sw=d.swipe||{},isOpen=swipeOpenNow(d);
 const when=sw.nextStart?E(boardDate(sw.nextStart))+' ~ '+E(boardDate(sw.end)):sw.phase==='ended'?'이번 이벤트 종료 · 다음 일정 미등록':'이벤트 날짜 미등록';
 const result=sw.result;
 const resultPanel=result?`<section class="panel swipe-result"><h2>지난 이벤트 결과</h2><p class="muted tiny">${E(boardDate(result.start))}</p>${master?`<p>참여 ${result.participants}명 · 상호 좋아요 매칭 ${result.pairs}쌍 · 한쪽 좋아요 ${result.onewayPairs||0}쌍 · 랜덤 ${result.randomPairs||0}쌍${result.relaxedPairs?' (조건 완화 '+result.relaxedPairs+'쌍)':''}</p><p>${result.winner?'인기 회원: '+E(result.winner)+' · 좋아요 '+result.likes+'개 · '+E(GIFT_TYPES[result.gift]?.name)+' 지급':'좋아요가 없어 아이템 지급이 없어요.'}</p>`:result.reward?`<strong>축하해요! 인기 회원 보상으로 ${E(GIFT_TYPES[result.reward]?.name)} 1개가 선물함에 지급됐어요.</strong>`:'<p>이벤트 정산이 완료됐어요.</p>'}${!master&&result.matched?'<p>스와이핑 이벤트 매칭이 완료되었어요.</p>':''}</section>`:'';
 const lead=header(master?'스와이핑 이벤트 관리':'스와이핑 이벤트','스와이핑: 지정일 오후 9시 ~ 다음 날 오전 9시 · 자동 매칭: 오전 9시 · 대화 종료: 오후 9시');
 if(master)return lead+`<div class="swipe-layout"><section class="panel swipe-result"><div class="spread"><h2>이벤트 일정</h2>${badge(isOpen?'진행 중':sw.nextStart?'예약됨':sw.phase==='ended'?'종료':'미등록',isOpen?'live':'wait')}</div><p>${when}</p><p class="muted tiny">요일과 관계없이 원하는 날짜를 지정하면 그날 한국시간 21:00부터 다음 날 09:00까지 12시간 열려요. 오전 9시에 매칭하고 오후 9시에 대화가 종료됩니다. 다음 이벤트는 다시 날짜를 지정해 주세요. 진행 중에는 변경할 수 없어요.</p>${isOpen?`<p>현재 참여자 ${sw.participants||0}명</p>` :button('이벤트 날짜 설정 / 변경','swipe-schedule-open','primary full','calendar')}${button('참여자 명단 / 매칭 결과','match-results-tab','full','log','data-type="swipe"')}</section>${resultPanel}</div>`;
 let body='';
 const needsSaturday=sw.blockedBy==='saturday'||(isSaturday(d)&&!saturdayEligible(d,getSession()));
 const blocked=sw.canVote?'':needsSaturday?
  `<p class="board-note">프로필은 먼저 확인할 수 있어요. 토요일 질문에 답한 뒤 좋아요 또는 패스를 선택해 이벤트 매칭을 신청해 주세요.</p>${button(d.saturdayQuestion?'토요일 질문 답변하기':'질문 등록 대기','saturday-answer','primary full','question',d.saturdayQuestion?'':'disabled')}`:
  sw.blockedBy==='priority'?`<p class="board-note">프로필은 먼저 확인할 수 있어요. 우선 매칭 요청을 취소하거나 처리한 뒤 투표할 수 있어요.</p>${button('선물함에서 요청 확인','nav','full','gift','data-page="gifts"')}`:
  '<p class="board-note">현재 매칭 조건을 확인해 주세요.</p>';
 if(isOpen&&sw.card){
  const c=sw.card,done=sw.total-sw.remaining;
  body=`<section class="panel swipe-play"><div class="spread"><span class="muted tiny">프로필 ${done+1} / ${sw.total}</span><span class="tiny muted">투표 종료까지 <strong id="swipe-time">${duration(Math.max(0,sw.end-now(d)))}</strong></span></div><div class="swipe-progress" aria-label="투표 진행률"><span style="width:${100*done/sw.total}%"></span></div><div class="swipe-card" ${sw.canVote?'data-swipe-card':''} data-token="${E(c.token)}" tabindex="0" aria-label="${sw.canVote?'익명 프로필, 좌우로 밀어서 선택':'익명 프로필'}"><div class="swipe-card-head"><span class="gift-emblem">${I('user')}</span><div><h2>익명 프로필</h2><span class="muted tiny">나의 취향과 맞을까요?</span></div></div><dl class="swipe-bio"><div><dt>포지션</dt><dd class="swipe-position">${E(c.position)}</dd></div><div><dt>애인 유무</dt><dd>${E(c.relationship)}</dd></div><div><dt>어필 한 줄</dt><dd>${E(c.appeal)}</dd></div></dl><div class="swipe-stamp" aria-hidden="true"></div></div><div class="swipe-actions">${button('← 패스','swipe-choice','full','','data-liked="false" '+(swipeBusy||!sw.canVote?'disabled':''))}${button('좋아요 ♥ →','swipe-choice','primary full','','data-liked="true" '+(swipeBusy||!sw.canVote?'disabled':''))}</div>${blocked||'<p class="board-note">왼쪽으로 넘기면 패스, 오른쪽은 좋아요. 카드를 선택하면 오전 9시 이벤트 매칭이 자동 신청돼요. 대화는 오후 9시에 종료되며 투표는 변경할 수 없어요.</p>'}</section>`;
 }else{
  body=`<section class="panel swipe-result"><span class="gift-emblem">${I(isOpen?'check':'clock')}</span><h2>${isOpen?(sw.card&&!sw.canVote?'현재 매칭 조건을 확인해 주세요.':sw.total?'모든 카드를 확인했어요!':'현재 선택할 프로필이 없어요.'):sw.nextStart?'다음 이벤트를 기다려 주세요.':sw.phase==='ended'?'이번 이벤트가 종료되었어요.':'아직 이벤트 일정이 등록되지 않았어요.'}</h2><p class="subtitle">${isOpen?(sw.joined?'오전 9시에 상호 좋아요, 한쪽 좋아요, 랜덤 순으로 매칭됩니다.':sw.hasVoted?'아래에서 매칭을 다시 신청할 수 있어요.':'카드를 선택하면 오전 9시 이벤트 매칭을 자동 신청해요.'):when}</p>${isOpen&&isSaturday(d)&&!saturdayEligible(d,getSession())?button(d.saturdayQuestion?'토요일 질문 답변하기':'질문 등록 대기','saturday-answer','primary full','question',d.saturdayQuestion?'':'disabled'):''}${button('홈으로','nav','full','home','data-page="home"')}</section>`;
 }
 const enrollment=isOpen&&sw.hasVoted?`<section class="panel swipe-result"><div class="spread"><h2>이벤트 매칭</h2>${badge(sw.joined?'신청 완료':'신청 취소',sw.joined?'live':'wait')}</div><p class="muted tiny">${sw.joined?'오전 9시에 자동 매칭되며 오후 9시까지 대화할 수 있어요. 취소해도 이미 선택한 좋아요는 유지돼요.':'다시 신청하거나 새 카드를 선택할 수 있어요.'}</p>${button(sw.joined?'매칭 신청 취소':'매칭 다시 신청','swipe-enrollment',sw.joined?'full':'primary full',sw.joined?'close':'check',`data-joined="${!sw.joined}" ${!sw.joined&&!sw.canVote?'disabled':''}`)}</section>`:'';
 return lead+`<div class="swipe-layout">${body}${enrollment}<section class="panel swipe-result"><h2>이벤트 규칙</h2><div class="rules">${rule('heart','좋아요 매칭 우선','오전 9시에 상호 좋아요 → 한쪽 좋아요 → 랜덤 순으로 이벤트 신청자끼리 연결해요. 포지션과 토요일 답변 조건을 우선 적용하고 마지막 남은 신청자는 포지션·답변 조건과 관계없이 랜덤 매칭하되, 이번 주에 매칭된 상대는 제외해요.')}${rule('clock','12시간 대화','오전 9시부터 오후 9시까지 대화할 수 있어요. 이벤트 대화는 연장할 수 없으며 일반 매칭과 별도로 진행돼요.')}${rule('gift','인기 회원 보상','오른쪽 스와이프를 가장 많이 받은 회원 1명에게 랜덤 아이템 1개를 지급해요. 동점은 무작위 추첨합니다.')}${rule('shield','익명 카드','가입 닉네임과 익명 닉네임을 공개하지 않아요. 이벤트 진행 중 새로 승인된 회원의 카드도 추가돼요.')}</div></section>${resultPanel}</div>`;
}
function openSwipeSchedule(d){
 if(!isMaster()||d.swipe?.phase==='open')return;
 const today=new Date(now(d)+9*H).toISOString().slice(0,10);
 const selected=d.swipe?.phase==='scheduled'&&d.swipe.nextStart?new Date(d.swipe.nextStart+9*H).toISOString().slice(0,10):'';
 modal('스와이핑 날짜 설정',`<form class="form" id="swipe-schedule-form"><div class="field"><label for="swipe-date">이벤트 날짜 (요일 제한 없음)</label><input id="swipe-date" type="date" name="date" min="${today}" value="${E(selected)}" required><p class="muted tiny">원하는 날짜를 선택하세요. 지정일 21:00부터 다음 날 09:00까지 한 번만 진행합니다. 매칭은 09:00, 대화 종료는 21:00입니다.</p></div><div class="status-error" id="modal-error" role="alert"></div><button class="btn primary full" type="submit">일정 저장</button></form>`);
}
async function sendSwipeChoice(liked,token=null){
 const d=read(),sw=d.swipe;
 if(page!=='swipe'||modalOpen||swipeBusy||!sw?.card||!sw.canVote||sw.phase!=='open'||now(d)>=sw.end||token&&token!==sw.card.token)return;
 swipeBusy=true;
 try{await liveRequest('swipe-vote',{liked,token:sw.card.token,start:sw.start});}
 catch(e){toast(e.message||'스와이핑을 저장하지 못했어요.');}
 finally{swipeBusy=false;if(page==='swipe'&&!modalOpen)render()}
}
function boardHomePanel(d){
 const writable=boardIsMonday(now(d));
 return `<section class="panel board-home"><div class="spread"><div class="row"><span class="gift-emblem mini">${I('board')}</span><div><h2>익명 게시판</h2><p class="subtitle">${writable?'월요일 이벤트 · 지금 글을 남길 수 있어요.':'매주 월요일에 코멘트를 남겨요.'}</p></div></div>${badge(writable?'작성 가능':'열람 가능',writable?'live':'wait')}</div>${button('게시판 열기','nav','full','arrow','data-page="board"')}</section>`
}
function boardPage(d,master=false){
 const t=now(d),writable=boardIsMonday(t),posts=d.boardPosts||[],visible=posts.slice(0,boardLimit);
 const content=visible.map(p=>`<article class="board-post"><div class="board-post-meta"><div class="row"><span class="board-anon-icon">${I('user')}</span><strong>익명</strong>${p.canDelete&&!master?'<span class="board-own">내 글</span>':''}<time datetime="${new Date(p.createdAt).toISOString()}">${E(boardDate(p.createdAt))}</time></div>${p.canDelete?button('','board-delete','ghost small','trash',`data-id="${E(p.id)}" aria-label="코멘트 삭제"`):''}</div><p class="board-post-message">${E(p.message)}</p></article>`).join('');
 return header(master?'익명 게시판 관리':'익명 게시판',master?'익명 게시글을 확인하고 부적절한 코멘트를 삭제할 수 있어요.':'주말에 못다 한 말, 마음을 전하는 어필, 가벼운 수다를 나눠요.')+`<div class="board-layout"><section class="panel board-gate"><div class="spread"><div class="row"><span class="gift-emblem">${I(writable?'board':'clock')}</span><div><h2>${writable?'월요일 이벤트 진행 중':'익명 코멘트 열람 중'}</h2><p class="subtitle">${writable?'오늘 23:59까지 코멘트를 남길 수 있어요.':`다음 작성 오픈 · ${E(boardDate(nextBoardMonday(t)))}`}</p></div></div>${badge(writable?'작성 가능':'열람 전용',writable?'live':'wait')}</div>${master?'<p class="board-note">작성자 정보는 관리 화면에도 표시하지 않아요.</p>':`<p class="board-note">게시판은 언제든 열람할 수 있어요. 다른 회원의 개인정보나 비방은 올리지 말아 주세요.</p>${writable?button('익명 코멘트 남기기','board-write','primary full','chat'):button('월요일에 작성 가능','board-write','full','lock','disabled')}`}</section><section class="panel board-feed"><div class="board-feed-heading"><h2>코멘트 <span>${posts.length}</span></h2><span class="muted tiny">최신순</span></div>${content||`<div class="empty board-empty"><span class="gift-emblem">${I('board')}</span><h3>아직 코멘트가 없어요.</h3><p class="muted tiny">${writable&&!master?'첫 번째 익명 코멘트를 남겨 보세요.':'월요일에 코멘트가 올라오면 여기에서 확인할 수 있어요.'}</p></div>`}${posts.length>visible.length?button('코멘트 더 보기','board-more','full','arrow'):''}</section></div>`
}
function openBoardComposer(d,u){
 if(u?.status!=='approved'||!boardIsMonday(now(d)))return toast('코멘트는 월요일에만 작성할 수 있어요.');
 modal('익명 코멘트 남기기',`<form class="form" id="board-post-form"><div class="field"><label for="board-message">코멘트</label><textarea id="board-message" name="message" maxlength="500" required rows="5" placeholder="자유롭게 이야기해 보세요."></textarea><div class="board-compose-meta"><span>작성자: 익명 · 모든 승인 회원에게 공개</span><span id="board-char-count">0 / 500</span></div></div><div class="status-error" id="modal-error" role="alert"></div><button class="btn primary full" type="submit">${I('check')}등록하기</button></form>`);
}
function homeMember(d,u){if(u.status!=='approved')return header('승인 대기 중','가입 신청이 정상적으로 접수되었어요.')+`<section class="panel pending-box empty"><div class="avatar big">${I('clock')}</div><h2>마스터 승인을 기다려 주세요.</h2><p class="muted">승인이 완료되면 익명 닉네임을 부여받고 랜덤 매칭과 진행 중인 스와이핑 이벤트에 참여할 수 있어요.</p>${badge('승인 대기','wait')}${button('프로필 수정','nav','', 'user','data-page="profile"')}</section>`;let recent=recentRooms(d,u.id);return header(`${E(u.nick)}님, 안녕하세요.`,`익명으로 만나고, 마음이 닿으면 서로를 알아가요.`)+`<div class="dashboard-grid"><div>${matchHero(d,u)}<div class="section-title"><h2>최근 대화</h2>${button('전체 보기','nav','ghost small','arrow','data-page="history"')}</div>${recent.length?recent.slice(0,3).map(x=>archiveRow(d,x,u.id)).join(''):'<div class="panel empty" style="min-height:150px"><div class="avatar">'+I('archive')+'</div><h3>최근 종료된 대화가 없어요.</h3><p class="muted tiny">종료 후 12시간 동안 대화를 확인할 수 있어요.</p></div>'}</div><div class="stack">${swipeHomePanel(d)}${boardHomePanel(d)}${memberSaturdayPanel(d,u)}${attendancePanel(d,u)}${miniGamePanel(d,u)}<section class="panel gift-home"><div class="spread"><div class="row"><span class="gift-emblem mini">${I('gift')}</span><div><h2>내 선물함</h2><p class="subtitle">보유 아이템 ${totalGifts(d,u.id)}개</p></div></div>${button('열기','nav','small','arrow','data-page="gifts"')}</div></section><section class="panel"><h2>대화 방식</h2><div class="rules">${rule('shield','익명의 시작','자동으로 부여된 활동 + 동물 익명 닉네임으로 대화해요.')}${rule('users','주간 재매칭 제한','이미 매칭된 상대는 한국시간 월요일 0시까지 다시 매칭되지 않아요.')}${rule('eye','정체 확인하기 티켓','티켓 소지자가 요청하고 상대가 동의하면 요청자에게만 가입 닉네임이 공개돼요.')}${rule('clock','24시간의 대화','한 사람이 연장권을 사용하고 상대가 동의하면 총 48시간으로 늘어나요.')}${rule('bookmark','나만의 대화 보관','종료 후 12시간 이내, 최대 5개 저장 가능해요.')}</div></section></div></div>`}
const CHAT_EDIT_WINDOW=5*60*1000;
const CHAT_PHOTO_BYTES=250*1024,CHAT_PHOTO_EDGE=1280,CHAT_PHOTO_COUNT=30;
let chatPhotoDraft=null;
function photoSource(roomId,photoId){
 return PUSH_PREVIEW?previewAPI.photoUrl(roomId,photoId):'/api/photo?room='+encodeURIComponent(roomId)+'&id='+encodeURIComponent(photoId)
}
function chatPhotoMarkup(r,m){
 const photo=m.photo,ratio=Math.min(1,220/Math.max(1,photo.width),250/Math.max(1,photo.height)),w=Math.max(1,Math.round(photo.width*ratio)),h=Math.max(1,Math.round(photo.height*ratio));
 return `<button type="button" class="chat-photo-thumb" data-action="chat-photo-view" data-room-id="${E(r.id)}" data-photo-id="${E(photo.id)}" aria-label="사진 크게 보기"><img src="${E(photoSource(r.id,photo.id))}" alt="대화 사진" width="${w}" height="${h}" loading="lazy" decoding="async" draggable="false"></button>`
}
function photoRoomFor(d,id,roomId,photoId){
 const has=r=>r.id===roomId&&r.pair.includes(id)&&r.messages.some(m=>m.photo?.id===photoId);
 return d.rooms.find(has)||(d.saves[id]||[]).find(has)
}
function pickChatPhoto(){
 const d=read(),u=currentUser(d),r=u&&currentChat(d,u.id),input=document.getElementById('chat-photo-file');
 if(!r||page!=='chat'||now(d)>=r.expires||!input)return toast('진행 중인 대화에서 사진을 보낼 수 있어요.');
 if(r.messages.filter(m=>m.from===u.id&&m.photo).length>=CHAT_PHOTO_COUNT)return toast('한 대화에서 사진을 30장까지 보낼 수 있어요.');
 input.value='';input.dataset.roomId=r.id;input.dataset.owner=u.id;input.click()
}
// Re-encode selected images as a small JPEG. Canvas does not carry the
// original file name or EXIF into the uploaded image.
async function prepareChatPhoto(file){
 if(!file||file.size>25*1024*1024||!file.size)throw Error('25MB 이하의 사진을 선택해 주세요.');
 if(file.type&&(!file.type.startsWith('image/')||file.type==='image/svg+xml'))throw Error('JPG, PNG, WEBP 등 사진 파일을 선택해 주세요.');
 const url=URL.createObjectURL(file);
 try{
  const img=new Image();img.src=url;await img.decode();
  const width=img.naturalWidth,height=img.naturalHeight;
  if(!width||!height||width*height>80e6)throw Error('사진 해상도가 너무 커요. 더 작은 사진을 선택해 주세요.');
  let scale=Math.min(1,CHAT_PHOTO_EDGE/Math.max(width,height)),canvas=document.createElement('canvas'),ctx=canvas.getContext('2d');
  for(let pass=0;pass<7;pass++){
   canvas.width=Math.max(1,Math.round(width*scale));canvas.height=Math.max(1,Math.round(height*scale));
   ctx.fillStyle='#fff';ctx.fillRect(0,0,canvas.width,canvas.height);ctx.drawImage(img,0,0,canvas.width,canvas.height);
   for(const q of [.86,.73,.60,.46]){
    const data=canvas.toDataURL('image/jpeg',q),base64=data.split(',')[1];
    if(base64&&Math.floor(base64.length*3/4)-(base64.endsWith('==')?2:base64.endsWith('=')?1:0)<=CHAT_PHOTO_BYTES)return {data,base64};
   }
   scale*=.8;
  }
  throw Error('사진 용량을 줄일 수 없어요. 더 작은 사진으로 다시 선택해 주세요.');
 }finally{URL.revokeObjectURL(url)}
}
async function selectedChatPhoto(input){
 const file=input.files?.[0],roomId=input.dataset.roomId,owner=input.dataset.owner;
 input.value='';if(!file)return;
 const r=currentChat(read(),owner);
 if(page!=='chat'||getSession()!==owner||r?.id!==roomId||now(read())>=r.expires)return toast('대화방이 변경되었거나 종료됐어요.');
 modal('사진 첨부하기',`<div data-room-id="${E(roomId)}" id="chat-photo-prepare"><p class="subtitle">사진을 준비하는 중이에요…</p><div class="status-error" id="modal-error" role="alert"></div></div>`,button('취소','modal-close','ghost full'));
 const task={roomId,owner,busy:false};chatPhotoDraft=task;
 try{
  let prepared;try{prepared=await prepareChatPhoto(file)}catch(err){throw Error(err.message?.includes('decode')?'이 사진을 열 수 없어요. JPG, PNG, WEBP로 다시 선택해 주세요.':err.message||'사진을 열 수 없어요.')}
  if(chatPhotoDraft!==task)return;
  const activeRoom=currentChat(read(),owner);
  if(getSession()!==owner||page!=='chat'||activeRoom?.id!==roomId||now(read())>=activeRoom.expires){closeModal();return toast('대화방이 종료됐어요.')}
  modal('사진 첨부하기',`<div data-room-id="${E(roomId)}" class="chat-photo-preview"><img src="${E(prepared.data)}" alt="보낼 사진 미리보기" draggable="false"></div><p class="tiny muted">선택한 사진이 상대에게 전송돼요. 정체가 드러나는 정보가 없는지 확인해 주세요.</p><div class="status-error" id="modal-error" role="alert"></div>`,button('취소','modal-close','ghost')+button('사진 보내기','chat-photo-send','primary','send','id="chat-photo-submit"'));
  chatPhotoDraft={...task,...prepared};
 }catch(e){if(chatPhotoDraft===task)error(e.message||'사진을 첨부하지 못했어요.')}
}
async function sendChatPhoto(){
 const task=chatPhotoDraft;if(!task?.base64||task.busy||getSession()!==task.owner)return;
 const r=currentChat(read(),task.owner);
 if(page!=='chat'||r?.id!==task.roomId||now(read())>=r.expires){closeModal();return toast('대화가 종료됐어요.')}
 task.busy=true;const b=document.getElementById('chat-photo-submit');if(b){b.disabled=true;b.textContent='전송 중…'}
 try{await liveRequest('message-photo',{roomId:task.roomId,image:task.base64});if(chatPhotoDraft===task)closeModal();render();const list=document.getElementById('messages');if(list&&currentChat(read(),task.owner)?.id===task.roomId)list.scrollTop=list.scrollHeight}
 catch(e){if(chatPhotoDraft===task){error(e.message||'사진 전송에 실패했어요. 다시 시도해 주세요.');task.busy=false;if(b){b.disabled=false;b.innerHTML=I('send')+'사진 보내기'}}}
}
function viewChatPhoto(roomId,photoId){
 const d=read(),u=currentUser(d),r=u&&photoRoomFor(d,u.id,roomId,photoId);if(!r)return toast('사진을 더 이상 확인할 수 없어요.');
 const back=currentReadId===roomId, saved=back&&historyTab==='saved'&&!!(d.saves[u.id]||[]).find(x=>x.id===roomId);
 modal('사진 보기',`<div class="chat-photo-full" data-room-id="${E(roomId)}"><img src="${E(photoSource(roomId,photoId))}" alt="대화 사진" draggable="false"></div>`,back?button('대화로 돌아가기','chat-photo-back','ghost full','arrow-left',`data-id="${E(roomId)}" data-saved="${saved}"`):button('닫기','modal-close','ghost full'));
}
function canEditChatMessage(r,id,m,t){
 return !!(r&&r.pair.includes(id)&&!r.ended&&!r.purged&&t<r.expires&&m&&!m.system&&!m.photo&&m.from===id&&typeof m.id==='string'&&m.id&&Number.isFinite(m.time)&&t>=m.time&&t-m.time<CHAT_EDIT_WINDOW);
}
function messages(r,id,compact=false,t=Date.now()){
 return `${!compact||!r.messages.length?'<div class="chat-note">익명 매칭이 시작되었습니다. 서로를 존중하며 대화해 주세요.</div>':''}${r.messages.map(m=>{
  if(m.system)return `<div class="chat-note">${E(m.text)}</div>`;
  const edit=compact&&canEditChatMessage(r,id,m,t)?`<button type="button" class="msg-edit" data-action="message-edit" data-room-id="${E(r.id)}" data-message-id="${E(m.id)}" data-edit-until="${Math.min(r.expires,m.time+CHAT_EDIT_WINDOW)}" aria-label="보낸 메시지 수정">수정</button>`:'';
  const mine=m.from===id,isRead=Number.isFinite(m.readAt),receipt=compact&&mine?`<span class="msg-read-status ${isRead?'is-read':'is-unread'}">${isRead?'읽음':'안읽음'}</span>`:'',receiptId=compact&&!mine&&!isRead&&m.id?` data-receipt-id="${E(m.id)}"`:'';
  return `<div class="msg ${mine?'mine':''}"${receiptId}>${!mine?`<span class="meta msg-name">${E(peerName(r,id))}</span>`:''}<div class="bubble${m.photo?' photo-bubble':''}">${m.photo?chatPhotoMarkup(r,m):E(m.text)}</div><span class="meta msg-time">${receipt}${m.editedAt!=null?'<span class="msg-edited">수정됨</span>':''}${timeFmt(m.time)}${edit}</span></div>`;
 }).join('')}`
}
function openMessageEdit(d,u,roomId,messageId){
 const r=u&&page==='chat'&&currentChat(d,u.id),m=r?.messages?.find(x=>x.id===messageId),t=now(d);
 if(!r||r.id!==roomId||!canEditChatMessage(r,u.id,m,t))return toast('전송 후 5분 이내의 본인 메시지만 수정할 수 있어요.');
 const until=Math.min(r.expires,m.time+CHAT_EDIT_WINDOW);
 modal('메시지 수정',`<form class="form" id="message-edit-form" data-room-id="${E(r.id)}" data-message-id="${E(m.id)}" data-edit-until="${until}"><div class="field"><label for="message-edit-input">메시지</label><textarea name="message" id="message-edit-input" rows="4" maxlength="1000" required>${E(m.text)}</textarea><p class="muted tiny">전송 후 5분 동안만 수정할 수 있어요. 수정 가능 시간: <strong id="message-edit-countdown">${duration(Math.max(0,until-t)+999).slice(3)}</strong></p></div><div class="status-error" id="modal-error" role="alert"></div><button class="btn primary full" type="submit">수정 저장</button></form>`,button('취소','modal-close','ghost full'));
}
function refreshMessageEditControls(t){
 for(const b of document.querySelectorAll?.('[data-action="message-edit"]')||[]){
  if(t>=Number(b.dataset.editUntil)){b.hidden=true;b.disabled=true}
 }
 const form=document.getElementById('message-edit-form');
 if(!form)return;
 const left=Number(form.dataset.editUntil)-t,clock=document.getElementById('message-edit-countdown');
 if(clock)clock.textContent=duration(Math.max(0,left)+(left>0?999:0)).slice(3);
 if(left<=0){const submit=form.querySelector('button[type=submit]');if(submit)submit.disabled=true;const err=document.getElementById('modal-error');if(err)err.textContent='수정 가능 시간이 지났어요.'}
}
// Keep menu state local to the current active room, even when a polling
// update re-renders the chat. Actions still go through the original consent flow.
function setChatMenu(roomId,focus=false){
 chatMenuRoomId=roomId||null;
 const toggle=document.getElementById('chat-menu-toggle'),panel=document.getElementById('chat-menu-panel');
 if(panel)panel.hidden=!chatMenuRoomId;
 if(toggle){toggle.setAttribute('aria-expanded',String(!!chatMenuRoomId));if(focus)toggle.focus({preventScroll:true})}
}
function toggleChatMenu(b){setChatMenu(chatMenuRoomId===b.dataset.roomId?null:b.dataset.roomId)}
// On iOS the keyboard can both shrink and pan the visual viewport. Keep
// the chat shell within that visible rectangle, not the layout viewport.
let chatViewportWidth=0,chatViewportFullHeight=0,chatViewportKey='',chatViewportFrame=0,chatViewportTimers=[];
function chatViewportBounds(){
 const vv=window.visualViewport,usable=vv&&Number.isFinite(vv.height)&&vv.height>0&&Math.abs((vv.scale??1)-1)<.05;
 return {height:usable?vv.height:window.innerHeight,top:usable?Math.max(0,vv.offsetTop||0):0,width:usable?vv.width:window.innerWidth};
}
function updateChatViewport(){
 const {height,top,width}=chatViewportBounds(),root=document.documentElement;
 if(!root||!Number.isFinite(height)||height<=0)return;
 const messages=document.getElementById('messages'),input=document.getElementById('message-input'),focused=!!input&&document.activeElement===input;
 const w=Math.round(width||window.innerWidth||0),layoutHeight=Number.isFinite(window.innerHeight)?window.innerHeight:height;
 if(w!==chatViewportWidth){chatViewportWidth=w;chatViewportFullHeight=0}
 chatViewportFullHeight=Math.max(chatViewportFullHeight,height,layoutHeight);
 const keyboard=!!messages&&(chatViewportFullHeight-height>120||(focused&&top>70));
 const h=Math.floor(height),y=Math.round(top),key=h+':'+y+':'+keyboard;
 if(key===chatViewportKey)return;
 const pinned=messages&&messages.scrollHeight-messages.clientHeight-messages.scrollTop<70;
 chatViewportKey=key;
 root.style?.setProperty('--chat-viewport-height',h+'px');
 root.style?.setProperty('--chat-viewport-top',y+'px');
 root.classList?.toggle('chat-keyboard-open',keyboard);
 // Reflow before restoring the bottom anchor. Do not drag a person who
 // has scrolled back to read older messages to the newest message.
 if(pinned)messages.scrollTop=messages.scrollHeight;
}
function scheduleChatViewport(){
 if(!window.requestAnimationFrame){updateChatViewport();return}
 if(chatViewportFrame)return;
 chatViewportFrame=window.requestAnimationFrame(()=>{chatViewportFrame=0;updateChatViewport()});
}
function settleChatViewport(e){
 if(e?.target?.id!=='message-input')return;
 scheduleChatViewport();
 // Safari sometimes reports the final keyboard geometry only after the
 // native focus/blur animation; also sample after the transition.
 for(const id of chatViewportTimers)clearTimeout(id);
 chatViewportTimers=[80,250,500,800].map(ms=>setTimeout(scheduleChatViewport,ms));
}
window.visualViewport?.addEventListener('resize',scheduleChatViewport);
window.visualViewport?.addEventListener('scroll',scheduleChatViewport);
window.addEventListener('resize',scheduleChatViewport);
window.addEventListener('scroll',scheduleChatViewport,{passive:true});
window.addEventListener('orientationchange',()=>{chatViewportFullHeight=0;scheduleChatViewport()});
document.addEventListener('focusin',settleChatViewport);
document.addEventListener('focusout',settleChatViewport);
updateChatViewport();
function chatMenuAction(label,detail,action,icon,disabled=false,danger=false){
 return `<button type="button" class="chat-menu-action ${danger?'danger':''}" data-action="${action}" ${disabled?'disabled':''}>${I(icon)}<span><strong>${E(label)}</strong>${detail?`<small>${E(detail)}</small>`:''}</span></button>`
}
function showPeerProfile(d,u,r=currentChat(d,u.id)){
 if(!r||!r.pair.includes(u.id)||r.ended||now(d)>=r.expires||!r.peerProfile)return toast('현재 상대방 프로필을 확인할 수 없어요.');
 const p=r.peerProfile,field=(key,label)=>`<div><dt>${label}</dt><dd>${E(typeof p[key]==='string'&&p[key].trim()?p[key]:'미작성')}</dd></div>`;
 modal('상대 프로필',`<dl class="peer-profile-bio" data-room-id="${E(r.id)}">${field('relationship','애인 유무')}${field('position','포지션')}${field('appeal','어필 한 줄')}</dl>`,button('닫기','modal-close','primary full'));
}
function identityGuessStatus(r,id){
 const g=r.identityGuess;
 if(g)return g.correct?'성공 · '+(GIFT_TYPES[g.reward]?.name||'랜덤 아이템')+' 획득':'실패 · 도전 완료';
 return hasIdentityAccess(r,id)?'정체 확인 완료':'대화당 1회 · 정답 시 랜덤 아이템';
}
function openIdentityGuess(d,u,r=currentChat(d,u.id)){
 if(!u||!r?.canGuessIdentity||r.ended||now(d)>=r.expires||r.identityGuess)return toast('현재 이 대화에서는 정체 맞추기를 할 수 없어요.');
 const names=d.identityGuessCandidates||[];
 if(!names.length)return toast('선택할 수 있는 가입 닉네임이 없어요.');
 modal('정체 맞추기',`<div data-room-id="${E(r.id)}"><p class="muted small">상대의 가입 닉네임을 선택하세요. 한 대화당 한 번만 도전할 수 있고, 정답이면 랜덤 아이템 1개를 받아요.</p><div class="chat-room-list identity-guess-list" aria-label="가입 닉네임 목록">${names.map(n=>`<button type="button" class="chat-room-choice" data-action="identity-guess-pick" data-room-id="${E(r.id)}" data-nick="${E(n)}"><span class="chat-room-choice-info"><strong>${E(n)}</strong></span>${I('check')}</button>`).join('')}</div></div>`,button('취소','modal-close','ghost full'));
}
function confirmIdentityGuess(d,u,roomId,nick){
 const r=u&&activeRooms(d,u.id).find(x=>x.id===roomId);
 if(!r?.canGuessIdentity||now(d)>=r.expires||!(d.identityGuessCandidates||[]).includes(nick))return toast('도전할 수 없어요. 대화방을 다시 확인해 주세요.');
 modal('이 닉네임으로 도전할까요?',`<div data-room-id="${E(roomId)}"><div class="identity-guess-selection">${E(nick)}</div><p class="muted small">선택을 확정하면 정답·오답과 관계없이 이 대화의 도전 기회가 사용됩니다.</p><div id="modal-error" class="status-error"></div></div>`,button('다시 선택','identity-guess-back','ghost','','data-room-id="'+E(roomId)+'"')+button('정체 맞추기','identity-guess-confirm','primary','','data-room-id="'+E(roomId)+'" data-nick="'+E(nick)+'"'));
}
function showIdentityGuessResult(r){
 const g=r?.identityGuess;if(!g)return;
 modal(g.correct?'정답이에요!':'아쉬워요!',`<div class="identity-guess-selection">${g.correct?E(GIFT_TYPES[g.reward]?.name||'랜덤 아이템')+' 1개 획득': '정답이 아니에요.'}</div><p class="muted small">${g.correct?'선물함에 아이템이 지급되었어요.':'이 대화에서는 다시 도전할 수 없어요.'} 상대에게는 도전 결과가 공개되지 않아요.</p>`,button('확인','modal-close','primary full'));
}
function chatRoomList(d,u){
 const rooms=activeRooms(d,u.id),current=currentChat(d,u.id);
 if(!rooms.length)return toast('진행 중인 대화가 없어요.');
 modal('진행 중인 대화방', '<div class="chat-room-list">'+rooms.map(room=>{
  const name=peerName(room,u.id),incoming=identityRequest(room,opposite(room,u.id))||pendingExtension(room)?.requester===opposite(room,u.id),roomDay=new Intl.DateTimeFormat('ko-KR',{timeZone:'Asia/Seoul',month:'numeric',day:'numeric',weekday:'short'}).format(roomMatchSlot(room));
  return `<button class="chat-room-choice ${room.id===current?.id?'selected':''}" data-action="chat-switch" data-room-id="${E(room.id)}">${avatar(name)}<span class="chat-room-choice-info"><strong>${E(name)}</strong><small>${E(roomDay)} · ${E(duration(room.expires-now(d)))} 남음${incoming?' · 동의 요청 도착':''}</small></span>${room.id===current?.id?I('check'):I('arrow')}</button>`;
 }).join('')+'</div>',button('닫기','modal-close','ghost'));
}
function switchChatRoom(d,u,id){
 if(!activeRooms(d,u.id).some(r=>r.id===id)){closeModal();render();return toast('이미 종료된 대화방이에요.')}
 rememberChatDraft();selectedChatId=id;chatMenuRoomId=null;page='chat';closeModal();render();
}
function chatMember(d,u){
 let rooms=activeRooms(d,u.id),r=currentChat(d,u.id);
 if(!r)return header('대화방','현재 연결되어 있는 상대를 확인해요.')+`<div class="panel empty"><div class="avatar big">${I('chat')}</div><h2>진행 중인 대화가 없어요.</h2><p class="muted">홈에서 새 매칭을 신청할 수 있어요.</p>${button('홈으로 이동','nav','primary','arrow','data-page="home"')}</div>`;
 selectedChatId=r.id;
 let peer=opposite(r,u.id),myIdentity=identityRequest(r,u.id),incomingIdentity=identityRequest(r,peer),extension=pendingExtension(r),myExtend=extension?.requester===u.id,incomingExtend=extension&&extension.requester===peer,identified=hasIdentityAccess(r,u.id),identityCount=countGift(d,u.id,'identity'),extendCount=countGift(d,u.id,'extend'),ms=r.expires-now(d),menuOpen=chatMenuRoomId===r.id;
 const extendStatus=r.swipeDeadline?'이벤트 대화는 연장 불가':r.extended?'연장 완료':myExtend?'상대방의 응답 대기':incomingExtend?'연장 요청 도착':extendCount?'보유 연장권 '+extendCount+'개':'연장권 필요';
 const identityStatus=identified?'정체 확인 완료':myIdentity?'상대방의 응답 대기':incomingIdentity?'정체 확인 요청 도착':identityCount?'보유 티켓 '+identityCount+'개':'정체 확인하기 티켓 필요';
 const notice=(title,body,accept,decline)=>`<div class="notice ticket-notice"><div class="ticket-notice-copy"><h3>${title}</h3><p>${body}</p></div><div class="row">${button('거절',decline,'small')}${button('동의',accept,'primary small','check')}</div></div>`;
 return `<div class="chat-page"><section class="chat" data-room-id="${E(r.id)}">
  <div class="chat-header">
   <button type="button" class="btn ghost chat-back" data-action="nav" data-page="home" aria-label="홈으로 돌아가기 (대화 유지)">${I('arrow-left')}</button>
   <div class="peer">${avatar(peerName(r,u.id),'green')}<div class="chat-peer-info"><strong class="chat-peer-name">${E(peerName(r,u.id))}</strong><div class="chat-remaining"><span>남은 시간</span><strong id="countdown">${duration(ms>0?ms+999:0)}</strong></div></div></div>
   ${rooms.length>1?`<button type="button" class="btn chat-room-count" data-action="chat-rooms" aria-label="대화방 전환, ${rooms.length}개">${I('chat')}<strong>${rooms.length}</strong></button>`:''}
   <button type="button" class="btn chat-report-btn" data-action="chat-report" data-room-id="${E(r.id)}" ${r.reportSubmitted?'disabled':''} aria-label="신고하기">${r.reportSubmitted?'신고 완료':'신고하기'}</button>
   <div class="chat-menu"><button type="button" class="btn ghost chat-menu-toggle" id="chat-menu-toggle" data-action="chat-menu-toggle" data-room-id="${E(r.id)}" aria-label="대화 메뉴" aria-expanded="${menuOpen}" aria-controls="chat-menu-panel">${I('menu')}</button>
    <div class="chat-menu-panel" id="chat-menu-panel" role="group" aria-label="대화 기능" ${menuOpen?'':'hidden'}><div class="chat-menu-meta">${identified?'정체 확인 완료':'익명 대화'} · 나: ${E(selfName(r,u.id))}</div>
     ${chatMenuAction('상대 프로필 보기','자기소개서 · 포지션','chat-peer-profile','user',!r.peerProfile||ms<=0)}
     ${chatMenuAction('연장 신청하기',extendStatus,'extend','clock',!canRequestExtension(d,r,u.id))}
     ${chatMenuAction('정체 확인하기',identityStatus,'reveal','eye',!canRequestIdentity(d,r,u.id))}
     ${chatMenuAction('정체 맞추기',identityGuessStatus(r,u.id),'identity-guess','target',!r.canGuessIdentity||!!r.identityGuess||ms<=0)}
     ${chatMenuAction(r.chatBlockStatus==='pending'?'차단 승인 대기':r.chatBlockStatus==='rejected'?'차단 요청 반려':r.chatBlockStatus==='approved'?'차단 완료':'차단하기',r.chatBlockStatus==='pending'?'마스터의 승인 대기 중':r.chatBlockStatus==='rejected'?'이 대화의 요청은 처리되었어요':r.chatBlockStatus==='approved'?'승인 완료':r.reportSubmitted?'마스터에게 차단 요청':'먼저 신고하기를 눌러 주세요','chat-block','shield',!r.reportSubmitted||!!r.chatBlockStatus||ms<=0,true)}
     ${chatMenuAction('나가기','','leave','exit',false,true)}
    </div>
   </div>
  </div>
  ${incomingIdentity||incomingExtend?`<div class="chat-requests" aria-label="받은 요청">${incomingIdentity?notice('상대방이 정체 확인하기 티켓을 사용하였습니다.','동의하시겠습니까? 동의하면 요청자에게만 내 가입 닉네임이 공개됩니다.','reveal-accept','reveal-decline'):''}${incomingExtend?notice('상대방이 대화 연장권을 사용하였습니다.','동의하시겠습니까? 동의하면 두 사람 모두 총 48시간 대화할 수 있어요.','extend-accept','extend-decline'):''}</div>`:''}
  <div class="chat-messages" id="messages">${messages(r,u.id,true,now(d))}</div>
  <form id="message-form" class="composer" data-room-id="${E(r.id)}"><button type="button" class="btn chat-photo-add" data-action="chat-photo-pick" aria-label="사진 첨부하기" title="사진 첨부하기">${I('plus')}</button><textarea name="message" id="message-input" maxlength="1000" placeholder="메시지를 입력하세요…" aria-label="메시지">${E(chatDrafts.get(r.id)||'')}</textarea><button class="btn primary" aria-label="메시지 보내기" type="submit">${I('send')}</button></form>
 </section></div>`
}
function historyMember(d,u){let recent=recentRooms(d,u.id),saved=d.saves[u.id]||[],list=historyTab==='recent'?recent:saved;return header('대화 보관함','종료된 대화와 내가 저장한 대화를 확인해요.')+`<div class="stat-grid"><div class="stat"><span>최근 대화</span><strong>${recent.length}</strong></div><div class="stat"><span>저장한 대화</span><strong>${saved.length} / 5</strong></div><div class="stat"><span>자동 보관</span><strong>12h</strong></div></div><div class="history-tabs">${button('최근 대화','history-recent',historyTab==='recent'?'active':'','clock')}${button('저장한 대화','history-saved',historyTab==='saved'?'active':'','bookmark')}</div><section class="panel">${list.length?list.map(r=>archiveRow(d,r,u.id,historyTab==='saved')).join(''):`<div class="empty"><div class="avatar big">${I(historyTab==='recent'?'archive':'bookmark')}</div><h2>${historyTab==='recent'?'최근 대화가 없어요.':'저장한 대화가 없어요.'}</h2><p class="muted">${historyTab==='recent'?'대화 종료 후 12시간이 지나면 자동 삭제됩니다.':'최근 대화에서 저장하기를 누르면 최대 5개까지 보관할 수 있어요.'}</p></div>`}</section>`}
const PUSH_PREVIEW=false;
let pushBusy=false,pushDemoEnabled=false,pushRegistrationPromise=null,pendingPushRoom='';
function pushSupported(){return typeof navigator!=='undefined'&&'serviceWorker' in navigator&&typeof Notification!=='undefined'&&typeof PushManager!=='undefined'&&globalThis.isSecureContext===true}
function pushPanel(d,u){
 if(u.status!=='approved')return '';
 const enabled=PUSH_PREVIEW?pushDemoEnabled:!!d.pushEnabled,supported=PUSH_PREVIEW||pushSupported();
 return `<section class="panel push-panel"><div class="spread"><div><h2>새 메시지 알림</h2><p class="subtitle">앱을 닫아도 새 메시지를 알려줘요.</p></div>${badge(enabled?'켜짐':'꺼짐',enabled?'live':'')}</div><p class="muted small">알림에는 상대방의 닉네임과 대화 내용이 표시되지 않아요. 아이폰은 홈 화면에 연어팅을 추가한 뒤 알림을 켜 주세요.</p>${!supported?'<p class="muted tiny">이 브라우저에서는 알림을 지원하지 않아요. 홈 화면에 추가하거나 지원 브라우저에서 열어 주세요.</p>':''}${button(enabled?'알림 끄기':'알림 켜기',enabled?'push-disable':'push-enable',enabled?'full':'primary full','',pushBusy||!supported&&!enabled?'disabled':'')}${button('설치하기','app-install-open','full','logo')}${PUSH_PREVIEW?button('알림 예시 보기','push-demo','ghost full'):' '}</section>`
}
function pushRegistration(){
 if(!pushSupported())return Promise.reject(Error('지원 브라우저 또는 홈 화면에 설치한 앱에서 이용해 주세요.'));
 if(!pushRegistrationPromise)pushRegistrationPromise=navigator.serviceWorker.register('/sw.js',{scope:'/'}).then(()=>navigator.serviceWorker.ready).catch(e=>{pushRegistrationPromise=null;throw e});
 return pushRegistrationPromise
}
function pushKeyBytes(s){return Uint8Array.from(atob(s.replace(/-/g,'+').replace(/_/g,'/')+'='.repeat((4-s.length%4)%4)),c=>c.charCodeAt(0))}
function pushKeysMatch(sub,key){const actual=sub?.options?.applicationServerKey;return !actual||Array.from(new Uint8Array(actual)).join(',')===Array.from(key).join(',')}
async function togglePush(enable){
 if(pushBusy)return;
 if(PUSH_PREVIEW){pushDemoEnabled=enable;render();toast(enable?'미리보기 알림을 켰어요.':'미리보기 알림을 껐어요.');return}
 if(!liveId||liveId==='master'||!currentUser(read())||enable&&!pushSupported())return toast('지원 브라우저에서 로그인한 뒤 설정해 주세요.');
 const account=liveId;pushBusy=true;
 try{
  if(enable){
   // Call permission directly during the user's tap, before any asynchronous request.
   const permission=Notification.permission==='granted'?'granted':await Notification.requestPermission();
   if(permission!=='granted')throw Error('알림이 허용되지 않았어요. 기기의 브라우저 설정에서 알림을 허용해 주세요.');
   if(liveId!==account)return;
   const config=await liveRequest('push-config',{},false),key=pushKeyBytes(config.state.pushPublicKey),reg=await pushRegistration();
   if(liveId!==account)return;
   let sub=await reg.pushManager.getSubscription();
   if(sub&&!pushKeysMatch(sub,key)){await sub.unsubscribe();sub=null}
   if(!sub)sub=await reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:key});
   if(liveId!==account){await sub.unsubscribe();return}
   await liveRequest('push-subscribe',{subscription:sub.toJSON()},true);
  }else{
   await liveRequest('push-unsubscribe',{},true);
   if(pushSupported())try{const reg=await pushRegistration(),sub=await reg.pushManager.getSubscription();if(sub)await sub.unsubscribe()}catch{}
  }
 }catch(e){toast(e.message||'알림 설정을 완료하지 못했어요. 잠시 뒤 다시 시도해 주세요.')}
 finally{pushBusy=false;if(liveId===account&&page==='profile')render()}
}
function pushDemo(){modal('알림 미리보기','<div class="push-example"><strong>연어팅</strong><span>지금</span><p>연어팅에서 새 메시지가 도착했어요.</p></div><p class="muted tiny">체험 화면에서는 실제 휴대폰 알림이 전송되지 않아요.</p>',button('확인','modal-close','primary full'))}
function initPushRouting(){
 if(PUSH_PREVIEW)return;
 try{const url=new URL(window.location.href),room=url.searchParams.get('chat');if(room&&/^[A-Za-z0-9_-]{1,80}$/.test(room)){pendingPushRoom=room;url.searchParams.delete('chat');window.history.replaceState(null,'',url.href)}}catch{}
 if(pushSupported()){pushRegistration().catch(()=>{});navigator.serviceWorker.addEventListener('message',e=>{const room=e.data?.roomId;if(e.data?.type==='salmon-open-chat'&&typeof room==='string'&&/^[A-Za-z0-9_-]{1,80}$/.test(room)){pendingPushRoom=room;liveFetch(null,{},true).catch(()=>{if(liveState.rooms.some(r=>r.id===room)&&openPendingPushRoom(liveState))render()})}})}
}
function openPendingPushRoom(d){
 if(!pendingPushRoom||!liveId||liveId==='master'||currentUser(d)?.status!=='approved')return false;
 const room=d.rooms.find(r=>r.id===pendingPushRoom&&r.pair.includes(liveId));pendingPushRoom='';
 closeModal();chatMenuRoomId=null;
 if(room&&!room.ended&&now(d)<room.expires){selectedChatId=room.id;page='chat'}
 else{page='history';historyTab='recent';toast('해당 대화가 종료되었어요.')}
 return true
}
function pushViewingQuery(){
 const r=page==='chat'&&!modalOpen&&document.visibilityState==='visible'&&liveId&&liveId!=='master'?currentChat(liveState,liveId):null;
 return r&&!r.ended&&now(liveState)<r.expires?'view='+encodeURIComponent(r.id):''
}

const APP_INSTALL_SEEN='salmonchat-app-install-offer-v1',APP_INSTALL_WRAPPER='salmonchat-android-wrapper-v1';
const APP_INSTALL_APK='/downloads/salmonchat.apk';
let appInstallReady=false,appInstallOffered=false,appInstallWrapper=false,appInstallShowing=false;
function appInstallPlatform(){
 const n=typeof navigator==='undefined'?{}:navigator,ua=n.userAgent||'';
 if(/Android/i.test(ua))return 'android';
 if(/iPhone|iPad|iPod/i.test(ua)||/Mac/i.test(n.platform||'')&&Number(n.maxTouchPoints)>1)return 'ios';
 return 'desktop';
}
function isInstalledApp(){
 if(appInstallWrapper)return true;
 try{if(navigator.standalone===true||window.matchMedia?.('(display-mode: standalone)').matches||window.matchMedia?.('(display-mode: fullscreen)').matches)return true}catch{}
 return false
}
function markAppInstallSeen(){
 appInstallOffered=true;
 // A single non-sensitive flag survives refreshes, new tabs and browser restarts.
 try{localStorage.setItem(APP_INSTALL_SEEN,'1')}catch{}
 try{sessionStorage.setItem(APP_INSTALL_SEEN,'1')}catch{}
}
function hasSeenAppInstall(){
 if(appInstallOffered)return true;
 try{if(localStorage.getItem(APP_INSTALL_SEEN)==='1'){appInstallOffered=true;return true}}catch{}
 // Upgrade a previous session-only dismissal or use it when durable storage is blocked.
 try{if(sessionStorage.getItem(APP_INSTALL_SEEN)==='1'){markAppInstallSeen();return true}}catch{}
 return false
}
function initAppInstall(){
 hasSeenAppInstall();
 try{appInstallWrapper=sessionStorage.getItem(APP_INSTALL_WRAPPER)==='1'}catch{}
 try{
  const url=new URL(window.location.href);
  // Android launcher supplies a one-tab hint; it is never a login token or server permission.
  if(url.searchParams.get('from')==='android-app'||/^android-app:\/\/com\.salmonchat\.salmon(?:\/|$)/.test(document.referrer||'')){
   appInstallWrapper=true;
   try{sessionStorage.setItem(APP_INSTALL_WRAPPER,'1')}catch{}
   if(url.searchParams.get('from')==='android-app'){url.searchParams.delete('from');window.history.replaceState(null,'',url.href)}
  }
 }catch{}
 if(isInstalledApp())markAppInstallSeen();
 window.addEventListener('appinstalled',()=>{appInstallWrapper=true;markAppInstallSeen();if(appInstallShowing)closeModal()});
 window.addEventListener('storage',e=>{if(e.key===APP_INSTALL_SEEN&&e.newValue==='1')appInstallOffered=true})
}
function appInstallPanel(){
 return `<section class="panel app-install-card"><div><h2>연어팅 앱 설치</h2><p class="subtitle">홈 화면에서 바로 연어팅을 열어 보세요.</p></div>${button('설치하기','app-install-open','full','logo')}</section>`
}
function showAppInstall(manual=false){
 if(modalOpen)return false;
 const platform=appInstallPlatform();
 if(!manual){
  if(isInstalledApp()){markAppInstallSeen();return false}
  if(hasSeenAppInstall()||platform==='desktop'&&!PUSH_PREVIEW)return false
 }
 markAppInstallSeen();
 const android=platform!=='ios',ios=platform!=='android';
 const androidHTML=android?`<div class="app-install-steps"><strong>안드로이드 · 갤럭시</strong>APK를 내려받은 뒤 다운로드한 파일을 열고 설치를 진행해 주세요. 앱 설치는 휴대폰에서 직접 승인해야 해요.</div><a class="btn primary app-install-download" href="${APP_INSTALL_APK}" download="salmonchat.apk">앱 설치하기 (APK 다운로드)</a>`:'';
 const iosHTML=ios?`<div class="app-install-steps"><strong>아이폰 · 아이패드</strong>Safari에서 연어팅을 열고 공유 버튼 → 홈 화면에 추가 → 추가를 눌러 주세요. 아이폰은 APK를 설치할 수 없어요.</div>`:'';
 modal(manual?'연어팅 설치하기':'연어팅 앱을 설치하시겠습니까?',`<div class="app-install-intro"><span class="app-install-icon">${I('logo')}</span><div><strong>연어팅</strong><p>홈 화면에서 바로 접속하고 기존 계정으로 이용할 수 있어요.</p></div></div>${androidHTML}${iosHTML}<div class="app-install-actions">${button(platform==='ios'?'확인':'나중에','modal-close','ghost app-install-later')}</div>`);
 appInstallShowing=true;
 return true
}
function maybeAppInstall(){
 // Never replace a question, swipe notice, an active chat or game with an installation prompt.
 if(!appInstallReady||modalOpen||pendingPushRoom||liveId==='master'||page!=='home'||!liveId&&authTab!=='login'||document.visibilityState==='hidden'||document.activeElement?.matches?.('input,textarea,select'))return false;
 return showAppInstall()
}

const BLOCK_STATUS={pending:'승인 대기',approved:'차단 완료',rejected:'반려'};
function blockProfilePanel(d,u){
 if(u.status!=='approved')return '';
 const requests=d.myBlockRequests||[];
 return `<section class="panel block-profile-panel"><div class="spread"><div><h2>차단 설정</h2><p class="subtitle">매칭을 원하지 않는 회원을 요청할 수 있어요.</p></div></div>${button('차단하기','block-request-open','full','shield')}${requests.length?`<div class="block-request-history">${requests.map(q=>`<div class="spread"><span>${E(q.targetName)}</span>${badge(BLOCK_STATUS[q.status]||'확인 중',q.status==='pending'?'wait':q.status==='approved'?'live':'')}</div>`).join('')}</div>`:''}</section>`
}
function openBlockRequest(){
 if(currentUser(read())?.status!=='approved')return;
 modal('차단 요청하기',`<form class="form" id="block-request-form"><p class="muted small">가입 닉네임과 차단 사유를 입력해 주세요. 마스터가 승인하면 해당 회원과 매칭되지 않아요.</p><div class="field"><label for="block-name">차단할 이름</label><input id="block-name" name="name" maxlength="80" required placeholder="가입 닉네임"></div><div class="field"><label for="block-reason">차단 사유</label><textarea id="block-reason" name="reason" maxlength="500" required rows="4" placeholder="차단하고 싶은 이유"></textarea></div><div class="status-error" id="modal-error"></div><button type="submit" class="btn primary full">차단 요청하기</button></form>`)
}
function confirmChatBlock(){
 const d=read(),u=currentUser(d),r=u&&currentChat(d,u.id);if(!r||r.chatBlockStatus||now(d)>=r.expires)return;
 setChatMenu(null);
 if(!r.reportSubmitted)return toast('먼저 채팅방 상단의 신고하기를 눌러 주세요.');
 document.getElementById('message-input')?.blur?.();
 ask('상대방 차단을 요청할까요?','마스터가 신고 내용을 검토하고 승인해야 차단됩니다. 승인 전에는 대화가 유지되며, 승인되면 대화가 종료되고 이후 매칭되지 않아요.','차단 요청하기','chat-block-confirm','data-room-id="'+E(r.id)+'"')
}
function blockMemberLabel(d,id){const u=user(d,id);return u?u.nick+(u.alias?' · '+u.alias:''):'탈퇴 회원'}
function adminBlockOptions(d,memberId,selected='',omitBlocked=false){
 const blocked=new Set((d.pairBlocks||[]).filter(q=>q.pair.includes(memberId)).map(q=>q.pair.find(x=>x!==memberId)));
 return '<option value="">회원 선택</option>'+d.users.filter(u=>u.id!==memberId&&!u.demoBot&&(!omitBlocked||!blocked.has(u.id))).sort((a,b)=>a.nick.localeCompare(b.nick,'ko')).map(u=>`<option value="${E(u.id)}" ${u.id===selected?'selected':''}>${E(blockMemberLabel(d,u.id))}</option>`).join('')
}
function openAdminBlockMember(id){
 const d=read(),u=user(d,id);if(!isMaster()||!u)return;
 const blocks=(d.pairBlocks||[]).filter(q=>q.pair.includes(id));
 modal('회원 차단 설정',`<div class="block-detail"><strong>${E(blockMemberLabel(d,id))}</strong><p class="muted small">매칭되지 않을 상대를 선택하세요. 현재 연결된 대화도 종료됩니다.</p></div><form class="form" id="admin-block-form" data-member-id="${E(id)}"><div class="field"><label for="admin-block-target">매칭 제외 상대</label><select id="admin-block-target" name="targetId" required>${adminBlockOptions(d,id,'',true)}</select></div><div class="status-error" id="modal-error"></div><button type="submit" class="btn primary full">차단하기</button></form><h3 class="block-subheading">현재 차단된 상대 (${blocks.length})</h3><div class="block-request-history">${blocks.length?blocks.map(q=>`<div class="block-existing"><div><strong>${E(blockMemberLabel(d,q.pair.find(x=>x!==id)))}</strong><p class="muted tiny">${q.source==='master'?'마스터 설정':'회원 차단'}</p></div>${q.source==='master'?button('해제','admin-unblock','ghost small','','data-block-id="'+E(q.id)+'" data-member-id="'+E(id)+'"'):badge('차단 유지','wait')}</div>`).join(''):'<p class="muted tiny">차단된 상대가 없어요.</p>'}</div>`,button('닫기','modal-close','ghost full'))
}
function linkedBlockReport(d,q){
 if(q.source!=='chat')return '';
 const report=(d.chatReports||[]).find(r=>r.id===q.reportId);
 return report?button('신고 대화 열람','report-view','ghost small','eye','data-report-id="'+E(report.id)+'"'):'<p class="muted tiny">연결된 신고 기록의 보관 기간이 지났거나 삭제되었어요.</p>'
}
function adminBlocks(d){
 const requests=d.blockRequests||[],blocks=d.pairBlocks||[];
 return header('차단 관리','회원 차단 요청을 확인하고 매칭 제외 관계를 관리합니다.')+`<div class="stack"><section class="panel block-request-list"><h2>차단 요청</h2>${requests.length?requests.map(q=>`<article class="report-card"><div class="spread"><strong>${E(q.requesterNick||blockMemberLabel(d,q.requesterId))} → ${E(q.targetName)}</strong>${badge(BLOCK_STATUS[q.status]||'확인 중',q.status==='pending'?'wait':q.status==='approved'?'live':'')}</div><p class="block-reason"><span class="muted">사유</span> ${E(q.reason)}</p>${q.source==='chat'?'<p class="muted tiny">채팅 신고 연계 요청</p>':''}<p class="muted tiny">${E(dateFmt(q.createdAt))}${q.targetId?' · 대상 '+E(blockMemberLabel(d,q.targetId)):''}</p>${linkedBlockReport(d,q)}${q.status==='pending'?`<div class="row">${button('검토하기','block-request-review','primary small','eye','data-request-id="'+E(q.id)+'"')}${button('반려','block-request-reject','ghost small','','data-request-id="'+E(q.id)+'"')}</div>`:''}</article>`).join(''):'<p class="muted small">차단 요청이 없어요.</p>'}</section><section class="panel block-request-list"><div class="spread"><h2>적용된 차단 (${blocks.length})</h2>${button('회원 선택','nav','ghost small','users','data-page="members"')}</div>${blocks.length?blocks.map(q=>`<div class="block-existing"><div><strong>${E(blockMemberLabel(d,q.pair[0]))} ↔ ${E(blockMemberLabel(d,q.pair[1]))}</strong><p class="muted tiny">${q.source==='master'?'마스터 설정':q.source==='request'?'회원 요청 승인':'대화 중 차단'}</p></div>${q.source==='master'?button('해제','admin-unblock','ghost small','','data-block-id="'+E(q.id)+'"'):''}</div>`).join(''):'<p class="muted small">설정된 차단이 없어요.</p>'}</section></div>`
}
function openBlockRequestReview(id){
 const d=read(),q=(d.blockRequests||[]).find(q=>q.id===id&&q.status==='pending');if(!isMaster()||!q)return;
 modal('차단 요청 검토',`<div class="block-detail"><p>신고자: <strong>${E(q.requesterNick)}</strong></p><p>${q.source==='chat'?'신고 대상':'입력한 이름'}: <strong>${E(q.source==='chat'?blockMemberLabel(d,q.targetId):q.targetName)}</strong></p><p class="block-reason">${E(q.reason)}</p>${linkedBlockReport(d,q)}</div><form class="form" id="block-review-form" data-request-id="${E(q.id)}">${q.source==='chat'?`<input type="hidden" name="targetId" value="${E(q.targetId)}"><p class="muted small">신고된 상대에게만 차단이 적용됩니다. 승인되면 두 회원의 현재 대화가 종료돼요.</p>`:`<div class="field"><label for="block-review-target">차단할 실제 회원</label><select id="block-review-target" name="targetId" required>${adminBlockOptions(d,q.requesterId,q.targetId||'')}</select></div>`}<div class="status-error" id="modal-error"></div><button type="submit" class="btn primary full">승인하고 차단하기</button></form>`,button('반려','block-request-reject','ghost','', 'data-request-id="'+E(q.id)+'"')+button('닫기','modal-close','ghost'))
}
function profileMember(d,u){return header('내 프로필','자기소개서는 언제든 수정할 수 있어요.')+`<div class="profile-grid"><section class="panel profile-identity">${avatar(u.nick,'big')}<div class="label">가입 닉네임</div><h2>${E(u.nick)}</h2>${badge(u.status==='approved'?'승인 완료':'승인 대기',u.status==='approved'?'live':'wait')}<div class="alias-card"><div class="label">내 익명 닉네임</div><p>${E(u.alias||'승인 후 부여')}</p></div><p class="small muted tiny">익명 닉네임은 마스터만 변경할 수 있어요.</p>${button('비밀번호 변경','change-password','small','lock')}</section><section class="panel"><h2 style="margin-bottom:17px">자기소개서</h2><form class="form" id="profile-form">${bioFields(u)}<div id="form-error" class="status-error"></div><button type="submit" class="btn primary">변경사항 저장 ${I('check')}</button></form></section>${blockProfilePanel(d,u)}${pushPanel(d,u)}${u.status!=='approved'?appInstallPanel():''}</div>`}
function adminStats(d){let us=d.users.filter(u=>!u.demoBot);return `<div class="stat-grid"><div class="stat"><span>전체 가입자</span><strong>${us.length}</strong></div><div class="stat"><span>승인 대기</span><strong>${us.filter(u=>u.status==='pending').length}</strong></div><div class="stat"><span>진행 중 매칭</span><strong>${(d.activeMatchCount??d.rooms.filter(r=>!r.ended).length)}</strong></div></div>`}
let reportNoticeSeen=new Set(),reportViewBusy=false;
function reportPerson(q,id){return q.participants?.find(p=>p.id===id)||{nick:'탈퇴 회원',alias:''}}
function reportPersonLabel(q,id){const p=reportPerson(q,id);return p.nick+(p.alias?' ('+p.alias+')':'')}
function adminReports(d){
 const reports=d.chatReports||[];
 return header('신고 관리','신고 접수 시점의 대화 전문을 확인할 수 있어요. 신고 기록은 7일 보관됩니다.')+
 `<section class="panel report-list">${reports.length?reports.map(q=>`<article class="report-card"><div class="spread"><strong>신고 접수</strong>${badge(q.viewedAt==null?'미열람':'열람 완료',q.viewedAt==null?'red':'')}</div><p><span class="muted">신고자</span> ${E(reportPersonLabel(q,q.reporterId))}</p><p><span class="muted">신고 대상</span> ${E(reportPersonLabel(q,q.peerId))}</p><p class="muted tiny">${E(dateFmt(q.createdAt))} · 메시지 ${q.messageCount}개</p><div class="row">${button('열람하기','report-view','primary small','eye','data-report-id="'+E(q.id)+'"')}${button('기록 삭제','report-delete','ghost small','trash','data-report-id="'+E(q.id)+'"')}</div></article>`).join(''):`<div class="empty"><div class="avatar">${I('shield')}</div><h3>접수된 신고가 없어요.</h3></div>`}</section>`
}
function maybeChatReportNotice(d){
 if(!isMaster()||modalOpen||reportViewBusy)return false;
 const q=(d.chatReports||[]).find(q=>q.viewedAt==null&&!reportNoticeSeen.has(q.id));
 if(!q)return false;
 reportNoticeSeen.add(q.id);
 modal('신고가 들어왔습니다.',`<p>대화 내용을 열람하시겠습니까?</p><p class="muted tiny">접수: ${E(dateFmt(q.createdAt))}</p><div class="status-error" id="modal-error"></div>`,button('나중에','modal-close','ghost')+button('열람하기','report-view','primary','eye','data-report-id="'+E(q.id)+'"'));
 return true
}
function showChatReport(q){
 if(!isMaster()||!q)return;
 const photoSrc=p=>PUSH_PREVIEW?previewAPI.reportPhotoUrl(q.id,p.id):'/api/photo?report='+encodeURIComponent(q.id)+'&id='+encodeURIComponent(p.id);
 const transcript=q.messages.map(m=>`<article class="report-message ${m.system?'system':''}"><div class="spread"><strong>${m.system?'시스템':E(reportPersonLabel(q,m.from))}</strong><span class="muted tiny">${E(dateFmt(m.time))}${m.editedAt?' · 수정됨':''}</span></div>${m.photo?`<a href="${E(photoSrc(m.photo))}" target="_blank" rel="noopener noreferrer" aria-label="신고에 포함된 사진 크게 보기"><img src="${E(photoSrc(m.photo))}" alt="신고에 포함된 사진" loading="lazy" decoding="async"></a>`:`<p>${E(m.text||'')}</p>`}</article>`).join('');
 modal('신고된 대화 전문',`<div class="report-details"><p>신고자: <strong>${E(reportPersonLabel(q,q.reporterId))}</strong></p><p>신고 대상: <strong>${E(reportPersonLabel(q,q.peerId))}</strong></p><p class="muted tiny">${E(dateFmt(q.createdAt))} 접수 · 신고 시점까지의 내용</p></div><div class="report-transcript" aria-label="신고된 대화 전문">${transcript||'<p class="muted">신고 시점에 메시지가 없어요.</p>'}</div>`,(()=>{const request=(read().blockRequests||[]).find(x=>x.source==='chat'&&x.reportId===q.id&&x.status==='pending');return (request?button('차단 요청 검토','block-request-review','primary','shield','data-request-id="'+E(request.id)+'"'):'')+button('닫기','modal-close',request?'ghost':'primary full')})());
}
async function openChatReport(id){
 if(!isMaster()||reportViewBusy||livePending)return;
 reportViewBusy=true;
 try{const data=await liveRequest('report-view',{reportId:id});if(isMaster()&&data.report)showChatReport(data.report);else if(isMaster())toast('신고 기록을 확인할 수 없어요.')}
 catch(e){error(e.message||'신고 기록을 열 수 없어요.')}
 finally{reportViewBusy=false}
}
function confirmChatReport(roomId){
 const d=read(),u=currentUser(d),r=u&&currentChat(d,u.id);
 if(!r||r.id!==roomId||r.reportSubmitted)return;
 document.getElementById('message-input')?.blur?.();
 ask('상대방을 신고할까요?','신고 시점까지의 전체 대화와 사진이 리더진에게 전달되며, 신고 기록은 최대 7일간 보관돼요. 상대에게는 신고 여부가 표시되지 않아요.','신고하기','chat-report-confirm','data-room-id="'+E(roomId)+'"');
}
function adminHome(d){let waiting=d.users.filter(u=>u.status==='pending'&&!u.demoBot);return header('마스터 대시보드','가입 승인, 선물 지급 및 매칭 기록을 관리합니다.')+adminStats(d)+swipeHomePanel(d,true)+`<div class="dashboard-grid"><section class="panel"><div class="spread"><h2>승인 대기 회원</h2>${button('전체 관리','nav','ghost small','arrow','data-page="members"')}</div><div style="margin-top:15px">${waiting.length?waiting.map(u=>`<div class="archive-row">${avatar(u.nick)}<div class="name"><strong>${E(u.nick)}</strong><p>${E(u.appeal)}</p></div>${button('승인','approve','primary small','check',`data-id="${u.id}"`)}</div>`).join(''):`<div class="empty" style="min-height:135px"><div class="avatar">${I('check')}</div><h3>대기 회원이 없어요.</h3></div>`}</div></section><section class="panel"><h2>서비스 운영 상태</h2><div class="rules">${rule('clock','매칭 운영 시간','목·금·토 21:00~24:00 사전 신청 / 금·토·일 00:00~09:00 실시간 매칭 (KST)')}${rule('users','랜덤 매칭',`${matchWindow(now(d)).phase==='pre'?'사전 신청': '매칭 대기'} ${d.queue.length}명${d.queueSlot?' · '+dateFmt(d.queueSlot)+' 회차':''}`)}${rule('lock','계정 보안','비밀번호 원문은 표시하지 않으며 재설정만 가능')}${rule('archive','대화 보관','종료 12시간 이후 미저장 메시지 삭제')}</div></section></div><div class="section-title"><h2>토요일 질문</h2>${button('질문 관리','nav','ghost small','arrow','data-page="questions"')}</div><section class="panel"><div class="spread"><div><h3>${d.saturdayQuestion?E(d.saturdayQuestion.text):'등록된 질문이 없어요.'}</h3><p class="subtitle">${d.saturdayQuestion?'토요일 매칭 질문 등록 완료':'마스터가 질문과 세 가지 선택지를 등록해 주세요.'}</p></div>${badge(d.saturdayQuestion?'등록 완료':'미등록',d.saturdayQuestion?'live':'wait')}</div></section><div class="section-title"><h2>우선 매칭 요청</h2>${button('선물 관리','nav','ghost small','arrow','data-page="gifts"')}</div>${priorityCards(d)}<div class="section-title"><h2>최근 매칭 기록</h2>${button('전체 결과','nav','ghost small','arrow','data-page="logs"')}</div>${logTable(d,d.rooms.slice(-4).reverse())}`}
function logTable(d,rooms){return rooms.length?`<div class="table-wrap"><table><thead><tr><th>매칭 일시</th><th>회원 A</th><th>회원 B</th><th>매칭 방식</th><th>상태</th><th>정체 공개</th><th>연장</th></tr></thead><tbody>${rooms.map(r=>`<tr><td>${dateFmt(r.started)}</td><td><strong>${E(r.nicks[r.pair[0]])}</strong><p class="muted tiny">${E(r.aliases[r.pair[0]])}</p></td><td><strong>${E(r.nicks[r.pair[1]])}</strong><p class="muted tiny">${E(r.aliases[r.pair[1]])}</p></td><td>${r.kind==='designated'?'상대 지정':r.kind==='priority'?'우선 매칭':r.kind==='swipe'?'스와이핑 상호 좋아요':r.kind==='swipe-oneway'?'스와이핑 한쪽 좋아요':r.matchMode==='swipe-fallback'?'스와이핑 랜덤 매칭':r.pair.includes('bot')?'데모':r.matchMode==='scheduled'?'자정 자동 매칭':r.matchMode==='live'?'실시간 랜덤':'랜덤'}${r.saturday?'<p class="tiny muted">토요일 질문 매칭</p>':''}</td><td>${r.ended?badge('종료'):badge('진행 중','live')}</td><td>${identityLabel(r)}</td><td>${r.swipeDeadline?'12시간 · 연장 불가':r.extended?'48시간':'24시간'}</td></tr>`).join('')}</tbody></table></div>`:`<section class="panel empty" style="min-height:175px"><div class="avatar">${I('log')}</div><h3>아직 매칭 기록이 없어요.</h3><p class="muted tiny">회원이 매칭되면 이곳에 기록이 남아요.</p></section>`}
function adminMembers(d){let all=d.users.filter(u=>!u.demoBot),list=all.filter(u=>(adminFilter==='all'||u.status===adminFilter)&&(`${u.nick} ${u.alias} ${u.appeal}`).toLowerCase().includes(search.toLowerCase()));return header('가입자 관리','회원의 자기소개서를 확인하고 가입 및 익명 닉네임을 관리해요.')+adminStats(d)+`<section class="panel alias-bulk-panel"><div class="spread"><div><h2>익명 닉네임 자동 생성</h2><p class="subtitle">가입 승인 시 활동 + 동물 이름이 자동으로 지급돼요. 동물 이름은 중복되지 않아요.</p></div>${button('일괄 수정하기','alias-bulk','primary','spark',all.length?'':'disabled')}</div></section><div class="spread" style="align-items:flex-start;flex-wrap:wrap"><div class="history-tabs">${[['all','전체'],['pending','승인 대기'],['approved','승인 완료']].map(([k,l])=>button(l,'filter-members',adminFilter===k?'active':'','',`data-filter="${k}"`)).join('')}</div><input class="admin-search" id="member-search" value="${E(search)}" placeholder="닉네임 또는 자기소개 검색" aria-label="회원 검색"></div><div class="card-grid" id="member-list">${memberCards(list)}</div>`}
function memberCards(list){return list.length?list.map(u=>`<article class="person"><div class="row">${avatar(u.nick)}<div class="info"><strong>${E(u.nick)}</strong><p class="alias">익명: ${E(u.alias||'미부여')} · ${dateFmt(u.created)}</p></div>${badge(u.status==='approved'?'승인 완료':'대기',u.status==='approved'?'live':'wait')}</div><dl class="bio" style="margin:0"><div><dt>애인 유무</dt><dd>${E(u.relationship)}</dd></div><div><dt>포지션</dt><dd>${E(u.position)}</dd></div><div><dt>어필 한 줄</dt><dd>${E(u.appeal)}</dd></div><div><dt>비밀번호</dt><dd>•••••••• (원문 보호)</dd></div></dl><div class="person-actions">${u.status==='pending'?button('가입 승인','approve','primary small','check',`data-id="${u.id}"`):button('익명 수정','alias','small','user',`data-id="${u.id}"`)}${u.status==='approved'?button('선물 지급','gift-grant','small','gift',`data-id="${u.id}"`):''}${button('비번 재설정','reset-password','small','lock',`data-id="${u.id}"`)}${button('차단','admin-block-open','small','shield',`data-id="${E(u.id)}"`)}${button('탈퇴 처리','delete-member','danger small','trash',`data-id="${u.id}"`)}</div></article>`).join(''):`<div class="panel empty" style="grid-column:1/-1"><h3>일치하는 회원이 없어요.</h3></div>`}
const MATCH_RESULT_TABS=[['swipe','스와이핑 매칭'],['fri','금요일 매칭'],['sat','토요일 매칭'],['sun','일요일 매칭'],['other','기타 매칭']];
const PARTICIPANT_STATUS={matched:'매칭 완료',waiting:'신청 완료',unmatched:'미매칭',cancelled:'신청 취소',priority:'우선 매칭 요청',ineligible:'대상 제외',deadline:'정산 시간 경과'};
function resultMethod(r){
 return r.kind==='designated'?'매칭 상대 지정':r.kind==='priority'?'우선 매칭':r.kind==='swipe'?'상호 좋아요':r.kind==='swipe-oneway'?'한쪽 좋아요':r.matchMode==='swipe-fallback'?'스와이핑 랜덤':r.matchMode==='scheduled'?'자정 자동 매칭':r.matchMode==='live'?'실시간 랜덤':'랜덤'
}
function resultPairRow(r){
 const person=id=>`<div class="match-result-person"><strong>${E(r.nicks?.[id]||'탈퇴 회원')}</strong><small>${E(r.aliases?.[id]||'')}</small></div>`;
 return `<article class="match-result-row"><div class="match-result-pair">${person(r.pair[0])}<span class="match-result-connector">${I('heart')}</span>${person(r.pair[1])}</div><div class="match-result-meta"><span>${E(dateFmt(r.started))} · ${E(resultMethod(r))}${r.saturday?' · 토요일 질문':''}</span><span>${r.swipeDeadline?'12시간':r.extended?'48시간':'24시간'} · 정체 ${identityLabel(r)}</span></div><div class="match-result-actions">${r.ended?badge('종료'):badge('진행 중','live')}${button('삭제','match-result-delete','danger small','trash',`data-room-id="${E(r.id)}" aria-label="매칭 기록 삭제"`)}</div></article>`
}
function swipeParticipantsPanel(report){
 if(!report)return '';
 const rows=report.participants||[],stats=report.stats||{},active=report.settledAt===null,missing=!report.complete;
 return `<div class="match-report-summary"><div class="match-result-metrics"><div><span>투표 참여</span><strong>${report.participantCount??'확인 불가'}${report.participantCount==null?'':'명'}</strong></div><div><span>매칭 신청</span><strong>${report.joinedCount??'확인 불가'}${report.joinedCount==null?'':'명'}</strong></div><div><span>${active?'진행 상태':'매칭 완료'}</span><strong>${active?'진행 중':(report.matchedCount/2)+'쌍'}</strong></div></div>${!active&&report.joinedCount!=null?`<p class="tiny muted">미매칭 ${Math.max(0,report.joinedCount-report.matchedCount)}명 · 상호 좋아요 ${stats.mutual||0}쌍 · 한쪽 좋아요 ${stats.oneway||0}쌍 · 랜덤 ${stats.random||0}쌍${stats.relaxed?' (조건 완화 '+stats.relaxed+'쌍)':''}</p>`:''}${missing?'<p class="tiny muted">이전 버전에서 전체 참여자 명단을 보관하지 않아 확인 가능한 매칭 회원만 표시해요.</p>':''}<details class="match-participants" ${active?'open':''}><summary>스와이핑 참여자 명단 (${rows.length}명)</summary><div class="match-participant-list">${rows.length?rows.map(p=>`<div class="match-participant"><div><strong>${E(p.nick)}</strong><small>익명: ${E(p.alias||'미부여')}${p.position?' · '+E(p.position):''}</small></div>${badge(PARTICIPANT_STATUS[p.status]||'확인 불가',p.status==='matched'||p.status==='waiting'?'live':'wait')}</div>`).join(''):'<p class="muted tiny">아직 참여한 회원이 없어요.</p>'}</div></details></div>`
}
function adminLogs(d){
 const groups=d.matchGroups||[],tabs=MATCH_RESULT_TABS.filter(([k])=>k!=='other'||groups.some(g=>g.type==='other')||adminLogType==='other'),visible=groups.filter(g=>g.type===adminLogType),byId=new Map(d.rooms.map(r=>[r.id,r]));
 return header('매칭 결과','매칭 종류와 회차별 결과 및 스와이핑 참여자 명단을 확인합니다.')+adminStats(d)+`<div class="history-tabs match-results-tabs">${tabs.map(([k,label])=>button(label,'match-results-tab',adminLogType===k?'active':'','',`data-type="${k}"`)).join('')}</div><div class="match-result-groups">${visible.length?visible.map(g=>{
  const rooms=g.roomIds.map(id=>byId.get(id)).filter(Boolean).sort((a,b)=>b.started-a.started);
  const report=g.report,canDelete=g.type!=='swipe'||report?.settledAt!=null;
  return `<section class="panel match-result-group"><div class="spread match-result-heading"><div><h2>${E(g.date)}${g.type==='swipe'?' 시작':''}</h2><p class="subtitle">${g.type==='swipe'&&report?E(dateFmt(report.start))+' ~ '+E(dateFmt(report.end)):'한국시간 매칭 회차'} · 기록 ${rooms.length}쌍</p></div>${canDelete?button('회차 삭제','match-result-delete','danger small','trash',`data-group-key="${E(g.key)}"`):badge('이벤트 진행 중','live')}</div>${g.type==='swipe'?swipeParticipantsPanel(report):''}<div class="match-result-list">${rooms.length?rooms.map(resultPairRow).join(''):'<p class="muted tiny">표시할 매칭 기록이 없어요.</p>'}</div></section>`
 }).join(''):`<section class="panel empty"><div class="avatar">${I('log')}</div><h3>해당 매칭 기록이 없어요.</h3></section>`}</div>`
}
// Patch only the received chat UI. Replacing or reparenting the composer
// interrupts native keyboard selection and Korean IME composition, even when
// its text value is restored. Leave its original nodes connected at all times.
function patchActiveChat(markup,form){
 if(!form?.dataset.roomId||!app.querySelector||!document.createElement)return false;
 const liveShell=app.querySelector('.chat-shell'),liveChat=liveShell?.querySelector('.chat-page > .chat');
 if(!liveChat||liveChat.querySelector('#message-form')!==form)return false;
 const template=document.createElement('template');template.innerHTML=markup;
 const nextShell=template.content.querySelector('.chat-shell'),nextChat=nextShell?.querySelector('.chat-page > .chat');
 if(!nextChat||nextChat.dataset.roomId!==form.dataset.roomId||liveChat.dataset.roomId!==form.dataset.roomId||!nextChat.querySelector('#message-form'))return false;
 const pairs=['.side','.topbar','.mobile-nav'].map(key=>[liveShell.querySelector(key),nextShell.querySelector(key)]);
 pairs.push([liveChat.querySelector('.chat-header'),nextChat.querySelector('.chat-header')],[liveChat.querySelector('#messages'),nextChat.querySelector('#messages')]);
 if(pairs.some(([old,fresh])=>!old||!fresh))return false;
 const oldReq=liveChat.querySelector('.chat-requests'),nextReq=nextChat.querySelector('.chat-requests'),messageList=liveChat.querySelector('#messages');
 // Only sibling regions change. The live textarea's value, selection, scroll,
 // keyboard, undo history, pending submit state and composition are untouched.
 for(const [old,fresh] of pairs)if(old.innerHTML!==fresh.innerHTML)old.innerHTML=fresh.innerHTML;
 if(oldReq&&nextReq){if(oldReq.innerHTML!==nextReq.innerHTML)oldReq.innerHTML=nextReq.innerHTML}
 else if(oldReq)oldReq.remove();
 else if(nextReq)liveChat.insertBefore(nextReq.cloneNode(true),messageList);
 return true
}
function render(){let d=read();if(clean(d))write(d);let sid=getSession(),u=currentUser(d),master=isMaster();if(chatMenuRoomId&&(page!=='chat'||!u||master||currentChat(d,u.id)?.id!==chatMenuRoomId))chatMenuRoomId=null;if(sid&&!master&&!u){setSession(null);sid=null;}applyPersonalization(master?null:u);document.documentElement?.classList?.toggle('number-game-active',!!(sid&&!master&&u?.status==='approved'&&page==='numbergame'));if(!sid){const auth=app.querySelector?.('.auth'),form=auth?.querySelector('form'),nextId=authTab==='signup'?'signup-form':authTab==='master'?'master-form':'login-form';if(form?.id===nextId){const marker=auth.querySelector('[data-auth-gate]');if(marker)marker.innerHTML=matchingBadge(d);maybeAppInstall();return}app.innerHTML=renderAuth(d);updateChatViewport();maybeAppInstall();return}if(!(page==='swipe'&&(master||u?.status==='approved'))&&!(['blockgame','numbergame','spidergame','omokgame','minesgame','sudokugame','pvpgame'].includes(page)&&!master&&u?.status==='approved')&&!navItems(master,u,d).some(x=>x[0]===page))page='home';rememberChatDraft();const oldMineScroll=captureMineScroll();const oldForm=document.getElementById('message-form'),oldRoomId=oldForm?.dataset.roomId,oldInput=document.getElementById('message-input');const oldMessages=document.getElementById('messages'),oldScroll=oldMessages?oldMessages.scrollTop:0,nearEnd=oldMessages?oldMessages.scrollHeight-oldMessages.clientHeight-oldScroll<70:true,focused=!!oldInput&&document.activeElement===oldInput,selection=focused?{start:oldInput.selectionStart,end:oldInput.selectionEnd,direction:oldInput.selectionDirection,scroll:oldInput.scrollTop,value:oldInput.value}:null;const markup=shell(d,u,master?(page==='members'?adminMembers(d):page==='logs'?adminLogs(d):page==='reports'?adminReports(d):page==='blocks'?adminBlocks(d):page==='gifts'?adminGifts(d):page==='questions'?adminQuestions(d):page==='swipe'?swipePage(d,true):page==='board'?boardPage(d,true):adminHome(d)):(page==='chat'?chatMember(d,u):page==='swipe'?swipePage(d):page==='board'?boardPage(d,false):page==='history'?historyMember(d,u):page==='profile'?profileMember(d,u):page==='gifts'?memberGifts(d,u):page==='blockgame'?blockGameScreen(d,u):page==='numbergame'?numberGameScreen(d,u):page==='spidergame'?spiderGameScreen(d,u):page==='omokgame'?omokGameScreen(d,u):page==='minesgame'?puzzleScreen(d,u,'mines'):page==='sudokugame'?puzzleScreen(d,u,'sudoku'):page==='pvpgame'?pvpGameScreen(d,u):homeMember(d,u)));const keptChat=page==='chat'&&!master&&sid===lastRenderedSession&&patchActiveChat(markup,oldForm);if(!keptChat)app.innerHTML=markup;updateChatViewport();restoreMineScroll(oldMineScroll);const newMessages=document.getElementById('messages');const sameRoom=oldRoomId===document.getElementById('message-form')?.dataset.roomId;if(newMessages)newMessages.scrollTop=nearEnd||!sameRoom?newMessages.scrollHeight:oldScroll;if(focused&&sameRoom&&!keptChat&&sid===lastRenderedSession){const input=document.getElementById('message-input');if(input){input.focus({preventScroll:true});if(selection&&input.value===selection.value&&Number.isInteger(selection.start)){input.setSelectionRange?.(selection.start,selection.end,selection.direction||'none');input.scrollTop=selection.scroll||0}}}if(page==='blockgame')paintBlockGame();if(page==='numbergame')paintNumberGame();lastRenderedSession=sid;lastActiveRoomId=u?currentChat(d,u.id)?.id||null:null;if(!master&&u){maybeSaturdayPrompt(d,u);maybeSwipeNotice(d,u);}maybeAppInstall();if(master)maybeChatReportNotice(d);syncReadReceipts();}
function error(message){const el=document.querySelector('.modal #modal-error')||document.getElementById('form-error');if(el)el.textContent=message;else toast(message)}
function enter(id){finalizeBeforeAccountChange();shownSaturdayPrompt='';setSession(id);page='home';giftView='inventory';historyTab='recent';authTab='login';search='';typingDraft='';const old=document.getElementById('message-input');if(old)old.value='';closeModal();render()}
function match(d,u,bot=false){if(!u||u.status!=='approved')return toast('승인된 회원만 매칭할 수 있어요.');if(!open(d))return toast('지금은 매칭 운영 시간이 아니에요.');if(activeInSlot(d,u.id,matchWindow(now(d)).slot))return navTo('chat');if(!saturdayEligible(d,u.id)){if(d.saturdayQuestion)questionPrompt(d,u,true);else toast('마스터의 토요일 질문 등록을 기다려 주세요.');return}if(pendingPriority(d,u.id))return toast('마스터의 우선 매칭을 기다리는 중이에요.');if(bot){createRoom(d,u.id,'bot');write(d);navTo('chat');toast('자동 응답 데모 상대와 연결됐어요.');return}let candidates=d.queue.filter(id=>id!==u.id&&user(d,id)?.status==='approved'&&!activeInSlot(d,id,matchWindow(now(d)).slot)&&!activeRooms(d,u.id).some(r=>r.pair.includes(id))&&!pendingPriority(d,id)&&compatiblePositions(u.position,user(d,id)?.position)&&sameSaturdayAnswer(d,u.id,id));if(candidates.length){let p=candidates[Math.floor(Math.random()*candidates.length)];createRoom(d,u.id,p);write(d);navTo('chat');toast('상대와 연결됐어요.')}else{if(!d.queue.includes(u.id))d.queue.push(u.id);write(d);render();toast('매칭 대기열에 등록했어요.')}}
function addNote(r,text,t){r.messages.push({system:true,text,time:t})}
function hasIdentityAccess(r,id){return !!(r?.reveal?.accepted||r?.identityChecks?.[id]?.status==='accepted')}
function identityRequest(r,id){const q=r?.identityChecks?.[id];return q?.status==='pending'?q:null}
function pendingExtension(r){return r?.extensionRequest?.status==='pending'?r.extensionRequest:null}
function identityLabel(r){let n=r.pair.filter(id=>hasIdentityAccess(r,id)).length;return n===2?'상호 확인':n===1?'한쪽 확인':'익명'}
function canRequestIdentity(d,r,id){return !!(r&&!r.ended&&r.pair.includes(id)&&now(d)<r.expires&&!hasIdentityAccess(r,id)&&!identityRequest(r,id)&&countGift(d,id,'identity')>0)}
function canRequestExtension(d,r,id){return !!(r&&!r.ended&&r.pair.includes(id)&&now(d)<r.expires&&!r.swipeDeadline&&!r.extended&&!pendingExtension(r)&&countGift(d,id,'extend')>0)}
function refundChatTicket(d,q,type){if(q?.reserved){q.reserved=false;if(user(d,q.requester))giftChange(d,q.requester,type,1,'반환')}}
function refundPendingChatTickets(d,r){let q=pendingExtension(r);if(q){refundChatTicket(d,q,'extend');q.status='expired';q.resolvedAt=now(d);r.extend=[]}for(const q of Object.values(r.identityChecks||{})){if(q.status==='pending'){refundChatTicket(d,q,'identity');q.status='expired';q.resolvedAt=now(d)}}}
function requestIdentity(d,r,id){if(!canRequestIdentity(d,r,id))return false;giftChange(d,id,'identity',-1,'사용');(r.identityChecks??={})[id]={requester:id,status:'pending',reserved:true,requestedAt:now(d)};addNote(r,'정체 확인하기 티켓 요청이 전송되었습니다.',now(d));return true}
function acceptReveal(d,r,id){if(!r||r.ended||!r.pair.includes(id)||now(d)>=r.expires)return false;let q=identityRequest(r,opposite(r,id));if(!q)return false;q.status='accepted';q.reserved=false;q.resolvedAt=now(d);addNote(r,'정체 확인 요청에 동의했습니다. 요청자에게만 상대의 가입 닉네임이 공개되었습니다.',now(d));return true}
function declineIdentity(d,r,id){if(!r||r.ended||!r.pair.includes(id)||now(d)>=r.expires)return false;let q=identityRequest(r,opposite(r,id));if(!q)return false;refundChatTicket(d,q,'identity');q.status='declined';q.resolvedAt=now(d);addNote(r,'정체 확인 요청이 거절되었습니다. 티켓은 요청자에게 반환되었습니다.',now(d));return true}
function extendRoom(d,r,id){if(!r||r.ended||r.swipeDeadline||r.extended||!r.pair.includes(id)||now(d)>=r.expires)return false;let q=pendingExtension(r);if(q){if(q.requester===id)return false;q.status='accepted';q.reserved=false;q.resolvedAt=now(d);r.extend=[q.requester,id];r.extended=true;r.expires=r.started+48*H;addNote(r,'대화 연장에 동의했습니다. 두 사람 모두 매칭 시작 시점부터 총 48시간 동안 대화할 수 있어요.',now(d));return true}if(!canRequestExtension(d,r,id))return false;giftChange(d,id,'extend',-1,'사용');r.extensionRequest={requester:id,status:'pending',reserved:true,requestedAt:now(d)};r.extend=[id];addNote(r,'대화 연장권 사용 요청이 전송되었습니다.',now(d));return true}
function declineExtension(d,r,id){if(!r||r.ended||r.swipeDeadline||r.extended||!r.pair.includes(id)||now(d)>=r.expires)return false;let q=pendingExtension(r);if(!q||q.requester===id)return false;refundChatTicket(d,q,'extend');q.status='declined';q.resolvedAt=now(d);r.extend=[];addNote(r,'대화 연장 요청이 거절되었습니다. 연장권은 요청자에게 반환되었습니다.',now(d));return true}

function botLater(roomId,kind,text=''){setTimeout(()=>{let d=read();if(clean(d))write(d);let r=d.rooms.find(x=>x.id===roomId);if(!r||r.ended||!r.pair.includes('bot'))return;if(kind==='reveal'){if(!acceptReveal(d,r,'bot'))return}else if(kind==='extend'){if(!extendRoom(d,r,'bot'))return}else{let replies=['그렇군요! 이야기해 주셔서 고마워요.','저도 편안하게 이야기 나누고 싶어요.','주말은 어떻게 보내고 계세요?','좋은 이야기네요. 천천히 알아가요.'];let response=/안녕|반가/.test(text)?'반가워요! 좋은 주말 보내고 계신가요?':/이름|닉네임/.test(text)?'지금은 익명으로 대화하고 있어요. 정체 공개 요청으로 확인할 수 있어요.':replies[Math.floor(Math.random()*replies.length)];r.messages.push({from:'bot',text:response,time:now(d)})}write(d);if(getSession()&&r.pair.includes(getSession())&&page==='chat'&&!modalOpen)render()},700)}
function readRoom(d,u,id,saved){const r=saved?(d.saves[u.id]||[]).find(x=>x.id===id):recentRooms(d,u.id).find(x=>x.id===id);if(!r)return toast('대화 보관 시간이 지났거나 삭제됐어요.');currentReadId=id;modal(`${saved?r.peer:peerName(r,u.id)}님과의 대화`,`<p>${saved?'저장한 대화입니다.':`종료 후 ${duration(r.ended+12*H-now(d)).slice(0,5)} 동안 확인할 수 있어요.`}</p><div class="chat-read">${messages(r,u.id)}</div>`,button('닫기','modal-close','ghost')+(!saved?button(isSaved(d,u.id,id)?'저장 완료':'대화 저장하기','save-room','primary','bookmark',`data-id="${id}" ${isSaved(d,u.id,id)?'disabled':''}`):''))}
function saveRoom(d,u,id){let r=recentRooms(d,u.id).find(r=>r.id===id);if(!r)return toast('보관 시간이 지난 대화는 저장할 수 없어요.');let list=d.saves[u.id]||(d.saves[u.id]=[]);if(list.some(x=>x.id===id))return toast('이미 저장한 대화예요.');if(list.length>=5)return toast('최대 5개까지 저장할 수 있어요.');list.unshift({...structuredClone(r),peer:peerName(r,u.id),savedAt:now(d)});write(d);closeModal();render();toast('대화를 저장했어요.')}
function settings(d){modal('미리보기 설정',`<p>실제 운영에서는 제거되는 테스트 메뉴입니다. 다른 회원 체험 및 시간 경과를 빠르게 확인할 수 있어요.</p><div class="preview-control"><div class="field"><label>매칭 운영 시간</label><div class="formactions">${[['real','실제 시간'],['open','금·일 모드'],['sat','토요일 모드'],['closed','평일 모드']].map(([k,l])=>button(l,'set-day',d.dayMode===k?'primary small':'small','',`data-mode="${k}"`)).join('')}</div></div><div class="field"><label>시간 경과 테스트 (현재 ${dateFmt(now(d))})</label><div class="formactions">${[12,24,48,60].map(h=>button(`+${h}시간`,'advance','small','',`data-hours="${h}"`)).join('')}${button('시간 원복','reset-clock','small')}</div></div><div class="field"><label>계정 전환</label><div class="formactions">${button('회원 A','demo-a','small')}${button('회원 B','demo-b','small')}${button('마스터','demo-master','small')}</div></div>${currentUser(d)?.status==='approved'?`<div class="field"><label>코인 상점 테스트</label><p class="tiny muted">미리보기 전용 테스트 코인이에요.</p>${button('+1,000 테스트 코인','coin-test-credit','small','coins')}</div>`:''}<div class="line"></div>${button('데모 데이터 초기화','reset-demo','danger small','trash')}</div>`,button('닫기','modal-close','ghost'))}
function aliasDialog(u,approve){
 if(approve){ask('가입 승인',u.nick+' 회원을 승인할까요? 익명 닉네임은 중복되지 않는 동물 이름으로 자동 지급됩니다.','승인 완료','alias-auto-approve',`data-id="${E(u.id)}"`);return}
 modal('익명 닉네임 수정',`<p><strong>${E(u.nick)}</strong> 회원의 익명 닉네임을 직접 수정하거나 새 이름을 자동 생성할 수 있어요.</p><form class="form" id="alias-form" data-id="${E(u.id)}" data-approve="false">${formField('익명 닉네임','alias','예: 수박 먹는 수달',u.alias||'','text','required minlength="1" maxlength="30"')}<div id="modal-error" class="status-error"></div><button type="submit" class="btn primary">수정 저장</button></form>`,button('새 이름 자동 생성','alias-auto-one','full','spark',`data-id="${E(u.id)}"`))
}
function passwordDialog(u,admin){modal(admin?'비밀번호 재설정':'비밀번호 변경',`<p>${admin?`<strong>${E(u.nick)}</strong> 회원의 새 임시 비밀번호를 설정해 주세요. 원래 비밀번호는 확인할 수 없습니다.`:'기존 비밀번호를 확인한 뒤 새 비밀번호를 설정합니다.'}</p><form id="password-form" class="form" data-id="${u.id}" data-admin="${admin}">${admin?'':formField('기존 비밀번호','old','기존 비밀번호','','password','required maxlength="80"')}${formField('새 비밀번호','password','4자 이상 입력','','password','required minlength="4" maxlength="80"')}<div id="modal-error" class="status-error"></div><button class="btn primary" type="submit">${admin?'임시 비밀번호 설정':'변경 저장'}</button></form>`)}
const GIFT_TYPES={designated:{name:'매칭 상대 지정권',icon:'target',description:'승인된 회원들의 자기소개서를 확인하고, 원하는 상대를 직접 지정해 매칭할 수 있어요.'},priority:{name:'우선 매칭권',icon:'bolt',description:'마스터에게 우선 매칭을 요청해 운영 시간 전에도 상대를 연결받을 수 있어요.'},extend:{name:'대화 연장권',icon:'clock',description:'대화 중 연장권을 사용하고 상대가 동의하면 두 사람 모두 총 48시간까지 대화할 수 있어요.'},identity:{name:'정체 확인하기 티켓',icon:'eye',description:'대화 중 티켓을 사용하고 상대가 동의하면 나에게만 상대의 가입 닉네임이 공개돼요.'},theme:{name:'테마 변경권',icon:'palette',description:'배경, 카드, 포인트, 글자 색상을 원하는 RGB로 설정해 나만의 테마를 꾸며요.'},font:{name:'글꼴 변경권',icon:'type',description:'15가지 글꼴을 미리 비교하고 마음에 드는 글꼴을 내 화면에 적용해요.'},gamepass:{name:'게임 횟수 추가권',icon:'blocks',description:'사용한 날 혼자 하는 미니게임 횟수를 2회 추가해요. 추가 횟수는 한국시간 자정에 초기화돼요.'}};
function countGift(d,id,type){return Math.max(0,Number(d.gifts?.[id]?.[type])||0)}
function totalGifts(d,id){return Object.keys(GIFT_TYPES).reduce((sum,type)=>sum+countGift(d,id,type),0)}
function pendingPriority(d,id){return (d.priorityRequests||[]).find(x=>x.userId===id&&x.status==='pending')}
function giftChange(d,id,type,delta,action){let bag=d.gifts[id]||(d.gifts[id]={});bag[type]=countGift(d,id,type)+delta;d.giftLogs.unshift({id:uid(),userId:id,nick:user(d,id)?.nick||'탈퇴 회원',type,delta,action,time:now(d)})}
function grantGift(d,t,type,qty){if(t.status!=='approved'||t.demoBot||!GIFT_TYPES[type]||!Number.isInteger(qty)||qty<1||qty>99)return false;giftChange(d,t.id,type,qty,'지급');return true}
function giftLogRows(logs,admin=false){return logs.length?'<div class="gift-history">'+logs.slice(0,40).map(x=>`<div class="gift-history-row"><span class="gift-emblem mini ${x.type==='priority'?'green':''}">${I(GIFT_TYPES[x.type]?.icon||'gift')}</span><div><strong>${E(GIFT_TYPES[x.type]?.name||'아이템')} · ${E(x.action)}</strong><p class="muted tiny">${admin?E(x.nick)+' · ':''}${dateFmt(x.time)}</p></div><span class="amount ${x.delta<0?'negative':''}">${x.delta>0?'+':''}${x.delta}개</span></div>`).join('')+'</div>':'<div class="empty" style="min-height:140px"><div class="avatar">'+I('gift')+'</div><h3>아직 선물 기록이 없어요.</h3></div>'}
function memberGifts(d,u){if(giftView==='shop')return memberShop(d,u);let req=pendingPriority(d,u.id),rooms=activeRooms(d,u.id),r=currentChat(d,u.id);return header('선물함','지급받거나 구매한 아이템을 확인하고 사용할 수 있어요.')+giftShopTabs(d,u)+`<div class="gift-grid">${Object.entries(GIFT_TYPES).map(([type,g])=>{let count=countGift(d,u.id,type),chatItem=type==='identity'||type==='extend',personalItem=type==='theme'||type==='font'||type==='gamepass',blocked=false,reason='';if(!count){blocked=true;reason='보유한 아이템이 없어요.'}else if(personalItem){reason=type==='gamepass'?'혼자 하기 +2회 · 오늘 자정까지 사용 가능':'내 계정에만 적용돼요.'}else if(chatItem){if(!r){blocked=true;reason='매칭된 대화방에서 사용할 수 있어요.'}else if(rooms.length>1){reason='사용할 대화방을 먼저 선택해 주세요.'}else if(type==='extend'&&r.swipeDeadline){blocked=true;reason='스와이핑 이벤트 대화는 연장할 수 없어요.'}else if(type==='extend'&&r.extended){blocked=true;reason='이미 대화가 연장되었어요.'}else if(type==='extend'&&pendingExtension(r)){blocked=true;reason='대화 연장 요청을 처리 중이에요.'}else if(type==='identity'&&hasIdentityAccess(r,u.id)){blocked=true;reason='이미 상대의 정체를 확인했어요.'}else if(type==='identity'&&identityRequest(r,u.id)){blocked=true;reason='상대의 동의를 기다리는 중이에요.'}else{reason='상대방의 동의가 필요해요.'}}else if(r){blocked=true;reason='현재 대화가 끝난 후 사용할 수 있어요.'}else if(req){blocked=true;reason='우선 매칭 요청 처리 후 사용할 수 있어요.'}else if(!normalizePosition(u.position)){blocked=true;reason='프로필에서 포지션을 먼저 수정해 주세요.'}else if(!saturdayEligible(d,u.id)){blocked=true;reason='토요일 질문에 먼저 답변해야 해요.'}else if(type==='designated'&&!open(d)){blocked=true;reason='금·토·일 00:00~09:00 실시간 매칭 시간에 사용 가능해요.'}return `<section class="panel gift-card ${type==='priority'?'priority':chatItem?'chat-item':personalItem?'personal-item':''}"><div class="spread"><span class="gift-emblem ${type==='priority'?'green':''}">${I(g.icon)}</span><span class="gift-qty">${count}<small>개</small></span></div><div><h2>${g.name}</h2><p>${g.description}</p>${type==='theme'?themeSummary(u):type==='font'?(`<div class="gift-scope">현재 글꼴: ${E(findFont(u.personalFont)?.display||'기본 글꼴')}</div>`):''}</div><div>${chatItem?button('대화방에서 사용',rooms.length>1?'chat-rooms':'nav','primary full',g.icon,`data-page="chat" ${blocked?'disabled':''}`):button('사용하기','gift-use-'+type,'primary full',g.icon,blocked?'disabled':'')}${reason?`<p class="gift-scope" style="min-height:0;margin-top:8px">${reason}</p>`:''}</div></section>`}).join('')}</div>${req?`<div class="section-title"><h2>우선 매칭 진행 상태</h2></div><section class="panel gift-request-info"><div class="spread" style="flex-wrap:wrap"><div><h3 class="gift-request-title">${I('clock')} 마스터 처리 대기 중</h3><p>${dateFmt(req.requestedAt)} 요청 · 마스터가 연결하면 대화가 시작됩니다.</p></div>${button('요청 취소','priority-cancel','small','close',`data-id="${req.id}"`)}</div></section>`:''}<div class="section-title"><h2>선물 기록</h2></div><section class="panel">${giftLogRows(d.giftLogs.filter(x=>x.userId===u.id))}</section>`}
function giftGrantForm(d,selected=''){let members=d.users.filter(x=>x.status==='approved'&&!x.demoBot);return members.length?`<form class="form" id="gift-grant-form"><div class="field"><label for="gift-member">받는 회원</label><select id="gift-member" name="member" required><option value="">회원 선택</option>${members.map(x=>`<option value="${x.id}" ${x.id===selected?'selected':''}>${E(x.nick)} · ${E(x.alias)}</option>`).join('')}</select></div><div class="gift-form-row"><div class="field"><label for="gift-type">아이템</label><select id="gift-type" name="type">${Object.entries(GIFT_TYPES).map(([k,g])=>`<option value="${k}">${g.name}</option>`).join('')}</select></div><div class="field"><label for="gift-qty">수량</label><input id="gift-qty" type="number" name="quantity" value="1" min="1" max="99" step="1" required></div></div><div id="modal-error" class="status-error"></div><button class="btn primary" type="submit">${I('gift')} 선물 지급하기</button></form>`:'<p class="muted">선물을 지급할 승인 회원이 없어요.</p>'}
function giftGrantDialog(d,t){modal('회원에게 선물 지급',giftGrantForm(d,t?.id||''))}
function priorityCards(d){let list=d.priorityRequests.filter(x=>x.status==='pending');return list.length?list.map(q=>{let u=user(d,q.userId);if(!u)return '';return `<div class="gift-request">${avatar(u.nick,'green')}<div class="who"><strong>${E(u.nick)} <span class="muted tiny">· ${E(u.alias)}</span></strong><p>${dateFmt(q.requestedAt)} 요청 · ${!normalizePosition(u.position)?'포지션 수정 필요':saturdayEligible(d,u.id)?'우선 매칭 대기':'토요일 질문 미응답'}</p></div><div class="actions">${button('상대 지정','priority-pick','primary small','users',`data-id="${q.id}" ${normalizePosition(u.position)&&saturdayEligible(d,u.id)&&!active(d,u.id)?'':'disabled'}`)}${button('요청 취소','priority-cancel','small','close',`data-id="${q.id}"`)}</div></div>`}).join(''):`<section class="panel empty" style="min-height:125px"><div class="avatar">${I('bolt')}</div><h3>대기 중인 우선 매칭 요청이 없어요.</h3></section>`}
function adminGifts(d){let pending=d.priorityRequests.filter(x=>x.status==='pending'),grants=d.giftLogs.filter(x=>x.action==='지급').reduce((n,x)=>n+x.delta,0),used=d.giftLogs.filter(x=>x.action==='사용').reduce((n,x)=>n-x.delta,0);return header('선물 관리','회원에게 아이템을 지급하고 우선 매칭 요청을 처리해요.')+`<div class="stat-grid"><div class="stat"><span>총 선물 지급</span><strong>${grants}</strong></div><div class="stat"><span>아이템 사용</span><strong>${used}</strong></div><div class="stat"><span>우선 매칭 대기</span><strong>${pending.length}</strong></div></div><div class="gift-admin-grid"><section class="panel"><h2>선물 지급</h2>${giftGrantForm(d)}</section><section class="panel"><div class="spread"><h2>우선 매칭 요청</h2>${badge(pending.length+'건',pending.length?'wait':'')}</div><p class="gift-scope" style="margin-bottom:12px">운영 시간 전에도 승인 회원을 선택해 즉시 연결할 수 있어요.</p>${priorityCards(d)}</section></div><div class="section-title"><h2>아이템 상점</h2></div>${shopPriceAdmin(d)}<div class="section-title"><h2>선물 지급 · 사용 기록</h2></div><section class="panel">${giftLogRows(d.giftLogs,true)}</section>`}
function pairMatchBlock(d,targetId,requesterId){
 if(!requesterId)return '';
 const target=user(d,targetId),projected=target?.matchBlocked||pendingPriority(d,requesterId)?.matchBlockedTargets?.[targetId];if(projected)return projected;
 const week=kstWeekStart(now(d)),end=week+7*DAY;
 const rooms=d.rooms.filter(r=>r.pair.includes(requesterId)&&r.pair.includes(targetId));
 if(rooms.some(r=>!r.ended))return '이미 연결된 상대';
 return rooms.some(r=>Number.isFinite(r.started)&&r.started>=week&&r.started<end)?'이번 주 이미 매칭된 상대':''
}
function selectionStatus(d,x,allowPriority,requesterId){const repeat=requesterId&&pairMatchBlock(d,x.id,requesterId);if(repeat)return repeat;if(!allowPriority&&(x.priorityPending||pendingPriority(d,x.id)))return '우선 매칭 대기';if(requesterId&&!compatiblePositions(user(d,requesterId)?.position,x.position))return '포지션 불일치';if(requesterId&&isSaturday(d)){if(!saturdayEligible(d,x.id)||!saturdayEligible(d,requesterId))return '질문 미응답';if(!sameSaturdayAnswer(d,requesterId,x.id))return '답변 불일치'}return ''}
function canUseDesignated(d,u){return u?.status==='approved'&&!!normalizePosition(u.position)&&!active(d,u.id)&&!pendingPriority(d,u.id)&&countGift(d,u.id,'designated')>0&&open(d)&&saturdayEligible(d,u.id)}
function approvedOthers(d,id){return d.users.filter(x=>x.id!==id&&x.status==='approved'&&!x.demoBot)}
function pickerCard(d,x,admin=false,requestId='',requesterId=''){let blocked=selectionStatus(d,x,admin,requesterId),display=admin?x.nick:x.alias;return `<article class="person ${blocked?'disabled':''}"><div class="row">${avatar(display,admin?'green':'')}<div style="flex:1;min-width:0"><strong class="gift-pick-name">${E(display)}</strong>${admin?`<p class="alias">${E(x.alias)}</p>`:''}</div>${blocked?badge(blocked,'wait'):badge(x.busy||active(d,x.id)?'대화 중 · 추가 연결 가능':'매칭 가능','live')}</div><dl class="bio" style="margin:0"><div><dt>애인 유무</dt><dd>${E(x.relationship)}</dd></div><div><dt>포지션</dt><dd>${E(x.position)}</dd></div><div><dt>어필 한 줄</dt><dd>${E(x.appeal)}</dd></div></dl>${button('이 상대 선택하기',admin?'priority-pair':'gift-designated-pick','small full','check',`data-id="${x.id}" ${admin?`data-request="${requestId}"`:''} ${blocked?'disabled':''}`)}</article>`}
function designatedPicker(d,u){if(!canUseDesignated(d,u))return toast('현재 매칭 상대 지정권을 사용할 수 없어요.');let list=approvedOthers(d,u.id);modal('매칭 상대 지정',`<p>승인 회원의 자기소개서를 확인하고 원하는 상대를 선택해 주세요. 가입 닉네임은 공개되지 않아요. 이미 대화 중인 회원도 선택할 수 있으며 기존 대화는 유지됩니다. 이번 주에 매칭된 상대는 선택할 수 없어요.</p><div class="gift-picker">${list.length?list.map(x=>pickerCard(d,x,false,'',u.id)).join(''):'<div class="empty"><h3>선택할 수 있는 회원이 없어요.</h3></div>'}</div><p class="gift-scope">매칭 확정 시에만 지정권 1개가 차감됩니다.</p>`,button('닫기','modal-close','ghost'))}
function designatedConfirm(d,u,t){if(!canUseDesignated(d,u)||!approvedOthers(d,u.id).some(x=>x.id===t.id)||selectionStatus(d,t,false,u.id))return toast('현재 선택한 상대와 매칭할 수 없어요.');ask('매칭 상대 확정',`${t.alias}님과 바로 대화방을 만들까요? 지정권 1개가 사용되며 취소할 수 없어요.`,'지정권 사용','gift-designated-confirm',`data-id="${t.id}"`)}
function finishDesignation(d,u,t){if(!canUseDesignated(d,u)||!approvedOthers(d,u.id).some(x=>x.id===t.id)||selectionStatus(d,t,false,u.id)){toast('매칭 조건이 변경됐어요. 아이템은 차감되지 않습니다.');closeModal();render();return false;}createRoom(d,u.id,t.id,'designated');giftChange(d,u.id,'designated',-1,'사용');write(d);navTo('chat');toast('지정권을 사용해 매칭했어요.');return true}
function requestPriority(d,u){if(!u||u.status!=='approved'||!normalizePosition(u.position)||active(d,u.id)||pendingPriority(d,u.id)||countGift(d,u.id,'priority')<1||!saturdayEligible(d,u.id)){toast('현재 우선 매칭권을 사용할 수 없어요.');closeModal();render();return false;}giftChange(d,u.id,'priority',-1,'사용');d.priorityRequests.push({id:uid(),userId:u.id,status:'pending',requestedAt:now(d)});d.queue=d.queue.filter(x=>x!==u.id);write(d);navTo('gifts');toast('마스터에게 우선 매칭을 요청했어요.');return true}
function priorityPicker(d,id){let q=d.priorityRequests.find(x=>x.id===id&&x.status==='pending'),u=q&&user(d,q.userId);if(!u||u.status!=='approved'||active(d,u.id))return toast('이 요청은 현재 처리할 수 없어요.');if(!normalizePosition(u.position))return toast('요청 회원이 포지션을 수정할 때까지 기다려 주세요.');if(!saturdayEligible(d,u.id))return toast('요청 회원이 토요일 질문에 답변할 때까지 기다려 주세요.');let list=approvedOthers(d,u.id);modal('우선 매칭 상대 선택',`<p><strong>${E(u.nick)}</strong>님의 매칭 상대를 선택해 주세요. 이미 대화 중인 회원에게도 기존 대화를 유지한 채 새 대화방을 추가할 수 있어요. 이번 주에 매칭된 상대는 제외됩니다.</p><div class="gift-picker">${list.length?list.map(x=>pickerCard(d,x,true,q.id,u.id)).join(''):'<div class="empty"><h3>매칭할 수 있는 회원이 없어요.</h3></div>'}</div>`,button('닫기','modal-close','ghost'))}
function validPriority(d,requestId,targetId){let q=d.priorityRequests.find(x=>x.id===requestId&&x.status==='pending'),u=q&&user(d,q.userId),t=user(d,targetId);return u&&t&&u.id!==t.id&&!u.demoBot&&!t.demoBot&&u.status==='approved'&&t.status==='approved'&&!active(d,u.id)&&compatiblePositions(u.position,t.position)&&sameSaturdayAnswer(d,u.id,t.id)&&!pairMatchBlock(d,t.id,u.id)?{q,u,t}:null}
function priorityConfirm(d,requestId,targetId){let v=validPriority(d,requestId,targetId);if(!v)return toast('현재 선택한 상대와 매칭할 수 없어요.');ask('우선 매칭 확정',`${v.u.nick}님과 ${v.t.nick}님을 즉시 연결할까요? 현재 매칭 운영 시간과 관계없이 24시간 대화가 시작됩니다.`,'매칭 확정','priority-pair-confirm',`data-request="${requestId}" data-id="${targetId}"`)}
function finishPriority(d,requestId,targetId){if(!isMaster())return false;let v=validPriority(d,requestId,targetId);if(!v){toast('매칭 조건이 변경됐어요. 요청은 유지됩니다.');closeModal();render();return false;}let r=createRoom(d,v.u.id,v.t.id,'priority');for(let request of d.priorityRequests){if(request.status==='pending'&&r.pair.includes(request.userId)){request.status='completed';request.resolvedAt=now(d);request.roomId=r.id}}write(d);closeModal();render();toast('우선 매칭을 완료했어요.');return true}
function cancelPriority(d,id,u){let q=d.priorityRequests.find(x=>x.id===id&&x.status==='pending');if(!q||(!isMaster()&&u?.id!==q.userId))return false;q.status='cancelled';q.resolvedAt=now(d);if(user(d,q.userId))giftChange(d,q.userId,'priority',1,'반환');write(d);closeModal();render();toast('요청이 취소되어 우선 매칭권을 반환했어요.');return true}

// Saturday questions use Korea Standard Time and a question revision per date.
let shownSaturdayPrompt='', questionDraft=null;
function isSaturday(d){let k=new Date(now(d)+9*H),day=k.getUTCDay(),hour=k.getUTCHours();return (day===5&&hour>=21)||(day===6&&hour<21)}
function nextSaturdayDate(d){let t=now(d);return new Date(t+((6-dayIdx(t)+7)%7)*24*H+9*H).toISOString().slice(0,10)}
function saturdayKey(d){return d.saturdayQuestion?`${nextSaturdayDate(d)}|${d.saturdayQuestion.id}`:null}
function saturdayAnswers(d){let key=saturdayKey(d);return key?(d.saturdayAnswers[key]||{}):{}}
function satAnswer(d,id){if(!isSaturday(d)||!d.saturdayQuestion)return null;let a=saturdayAnswers(d)[id];return Number.isInteger(a?.choice)&&a.choice>=0&&a.choice<3?a.choice:null}
function saturdayEligible(d,id){return !isSaturday(d)||satAnswer(d,id)!==null}
function sameSaturdayAnswer(d,a,b){return !isSaturday(d)||(satAnswer(d,a)!==null&&satAnswer(d,a)===satAnswer(d,b))}
function questionPrompt(d,u,manual=false){if(!u||u.status!=='approved'||!isSaturday(d)||!d.saturdayQuestion||satAnswer(d,u.id)!==null)return false;let mark=u.id+'|'+saturdayKey(d);if(!manual&&(modalOpen||shownSaturdayPrompt===mark))return false;shownSaturdayPrompt=mark;let q=d.saturdayQuestion,w=matchWindow(now(d)),auto=w.phase!=='closed'&&!activeInSlot(d,u.id,w.slot)&&!pendingPriority(d,u.id)&&!!normalizePosition(u.position),notice=swipeOpenNow(d)?(auto?'답변은 일반 매칭에도 적용돼요. 스와이핑 카드 선택 시 별도로 오전 9시 이벤트 매칭에 신청돼요.':'스와이핑 이벤트는 답변 제출 후 카드를 선택하면 오전 9시 매칭에 신청돼요.'):auto?(w.phase==='pre'?'답변을 제출하면 토요일 자정 매칭에 자동 신청돼요.':'답변을 제출하면 자동으로 매칭을 신청해요.'):w.phase==='closed'?'오늘 신규 매칭 신청은 오전 9시에 종료되었어요. 답변만 저장돼요.':'현재 상태에서는 답변만 저장돼요. 홈에서 매칭 가능 여부를 확인해 주세요.';modal('토요일 매칭 질문',`<div class="sat-popup-header">${badge('토요일 전용','live')}<p>같은 답을 고른 회원끼리 매칭돼요. ${notice}</p></div><form id="saturday-answer-form" class="form" data-question="${q.id}" data-date="${nextSaturdayDate(d)}"><h2 class="sat-question-text">${E(q.text)}</h2><div class="sat-options">${q.options.map((opt,i)=>`<label class="sat-choice"><input type="radio" name="choice" value="${i}" required><span class="sat-index">${i+1}</span><span>${E(opt)}</span></label>`).join('')}</div><div id="modal-error" class="status-error"></div><button class="btn primary full" type="submit">${auto?'답변 제출 및 자동 신청':'답변 제출하기'}</button><button class="btn ghost full small" data-action="modal-close" type="button">나중에 답변할게요</button></form>`);return true}
function maybeSaturdayPrompt(d,u){questionPrompt(d,u)}

function memberSaturdayPanel(d,u){if(!isSaturday(d))return '';let q=d.saturdayQuestion,answer=satAnswer(d,u.id);return `<section class="panel sat-panel"><div class="spread"><div class="row"><span class="gift-emblem mini">${I('question')}</span><div><h2>토요일 질문</h2><p class="subtitle">${answer!==null?'답변 완료':q?'이번 토요일의 매칭 질문':'마스터 등록 대기'}</p></div></div>${q&&answer===null?button('답변하기','saturday-answer','primary small','arrow'):answer!==null?badge('완료','live'):''}</div>${q?`<h3 class="sat-panel-question">${E(q.text)}</h3>${answer!==null?`<div class="sat-selected">${I('check')} ${E(q.options[answer])}</div><p class="subtitle">같은 답을 선택한 회원과만 새 매칭이 가능해요.</p>`:'<p class="subtitle">답변을 제출하면 운영 시간에 자동으로 매칭 신청돼요.</p>'}`:'<p class="subtitle">질문이 등록된 후 토요일 매칭을 시작할 수 있어요.</p>'}</section>`}
function adminQuestions(d){let q=d.saturdayQuestion,answers=saturdayAnswers(d),members=d.users.filter(u=>u.status==='approved'&&!u.demoBot),counts=[0,0,0];for(const m of members){let a=answers[m.id];if(a&&Number.isInteger(a.choice)&&a.choice>=0&&a.choice<3)counts[a.choice]++}let total=counts.reduce((a,b)=>a+b,0);return header('토요일 질문 관리','금요일 오후 9시부터 회원에게 표시할 토요일 질문과 3개의 선택지를 등록하세요.')+`<div class="sat-admin-grid"><section class="panel"><h2>${q?'질문 수정':'새 질문 등록'}</h2><p class="subtitle" style="margin-bottom:16px">등록한 질문은 변경하기 전까지 매주 금요일 오후 9시에 열립니다.</p><form class="form" id="saturday-question-form"><div class="field"><label for="sat-question">질문</label><textarea id="sat-question" name="question" maxlength="160" required placeholder="예: 어떤 분위기의 대화를 좋아하나요?">${E(q?.text||'')}</textarea></div>${[0,1,2].map(i=>formField('선택지 '+(i+1),'option'+i,['예: 편안한 수다','예: 깊은 이야기','예: 재치 있는 농담'][i],q?.options[i]||'','text','required maxlength="80"')).join('')}<div class="status-error" id="form-error"></div><button class="btn primary full" type="submit">${I('check')} ${q?'질문 변경 저장':'질문 등록하기'}</button>${q?'<p class="gift-scope">문항이나 선택지를 변경하면 기존 응답은 새 질문에 적용되지 않으며, 토요일 사전 신청과 실시간 대기열은 초기화됩니다.</p>':''}</form></section><section class="panel"><div class="spread"><h2>질문 미리보기</h2>${badge(q?'등록 완료':'미등록',q?'live':'wait')}</div>${q?`<div class="sat-preview"><p class="tiny muted">토요일 ${nextSaturdayDate(d)}</p><h2 class="sat-question-text">${E(q.text)}</h2><div class="sat-options">${q.options.map((x,i)=>`<div class="sat-choice sat-preview-choice"><span class="sat-index">${i+1}</span><span>${E(x)}</span></div>`).join('')}</div></div><div class="line"></div><div class="spread"><h3>응답 현황</h3><span class="muted tiny">${total} / ${members.length}명</span></div><div class="sat-results">${q.options.map((x,i)=>`<div><div class="spread"><span>${E(x)}</span><strong>${counts[i]}명</strong></div><div class="sat-result-track"><i style="width:${total?100*counts[i]/total:0}%"></i></div></div>`).join('')}</div>`:`<div class="empty"><span class="gift-emblem">${I('question')}</span><h3>아직 등록된 질문이 없어요.</h3><p class="muted tiny">질문이 등록될 때까지 토요일 신규 매칭은 대기합니다.</p></div>`}</section></div>`}
function saveSaturdayQuestion(d,draft){if(!isMaster()||!draft||!draft.text||draft.options.length!==3||new Set(draft.options.map(x=>x.toLowerCase())).size!==3||draft.options.some(x=>!x))return false;let old=d.saturdayQuestion;if(old&&old.text===draft.text&&old.options.every((x,i)=>x===draft.options[i])){closeModal();toast('변경된 내용이 없어요.');return true}d.saturdayQuestion={id:uid(),text:draft.text,options:draft.options,updatedAt:now(d)};if(isSaturday(d))d.queue=[];write(d);questionDraft=null;closeModal();render();toast('토요일 질문을 등록했어요.');return true}

const THEME_SOURCE_COLORS=["#09090b","#151416","#1d1a1e","#352d34","#a99ea6","#f9f5f8","#ff84b2","#ed5895","#ffadd0","#ff9bb3","#03030463","#101012","#3c333b","#81757e","#1e1018","#ff72a840","#a596a0","#252126","#453743","#382b37","#5a4655","#211018","#ff70a523","#ffa9c9","#28212a","#3f202e","#66334a","#ffb1c8","#282329","#ded2da","#351b2a","#ffc0d8","#342229","#ffc3d1","#482334","#ffb4cd","#dbd1d8","#392331","#ffd0e3","#604052","#3b2431","#ffb9d1","#674457","#493742","#3d2434","#1f1720","#120f13","#ffffff06","#ffc4db","#b6aab3","#f881b039","#ffa7c955","#ffa7c966","#f57aaa37","#ff84b285","#28121d","#ffabc9","#ffabc95c","#f6a0be","#c1b5bd","#342631","#fff2f7","#111012","#b8acb5","#211c22","#ffc5dc","#33212d","#583849","#512e43","#ffcee0","#8b7e88","#1c191d","#a298a0","#422638","#241a23","#55364b","#ff84b228","#ff84b20a","#ff84b207","#baadb6","#3e323b","#94858f","#ffd0e1","#623f56","#e2b2c7","#4a3645","#1b181c","#1e1b1f","#b4a7b1","#ffd1e2","#42343f","#4b3a46","#231d24","#baadb7","#2a232a","#ff91b9","#9b8c96","#171417","#30202c","#71465d","#e7c3d4","#3b2735","#7b4b65","#bdb0ba","#a2949e","#e6dfe4","#b0a2ac","#201b21","#32212d","#56384a","#ae9faa","#050306b7","#1e191e","#654154","#c1b3be","#342734","#6d4c60","#d997b5","#141115","#593c4d","#30212d","#2e2129","#5b3d50","#4d2b42","#87506c","#ffcce1","#ffbbd6","#402537","#76465e","#bbadb7","#ffdce9","#2e2029","#c8b0bd","#4f3d49","#c0b1bb","#714960","#2c2028","#f2c4d6","#c7acbb","#ffb9d4","#151416f5","#a3949e","#ffcade","#34232e","#2e1c2a","#45283b","#493743","#3b2433","#352b33","#593747","#ffbdd6","#49243b","#80506f","#ffcee2"];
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
const findFont=key=>PERSONAL_FONTS.find(f=>f.key===key);
const hexOK=x=>typeof x==='string'&&/^#[0-9a-f]{6}$/i.test(x);
const colorRGB=x=>[1,3,5].map(i=>parseInt(x.slice(i,i+2),16));
const rgbHex=rgb=>'#'+rgb.map(x=>Math.max(0,Math.min(255,Math.round(x))).toString(16).padStart(2,'0')).join('');
function mixColor(a,b,t){let x=colorRGB(a),y=colorRGB(b);return rgbHex(x.map((v,i)=>v+(y[i]-v)*Math.max(0,Math.min(1,t))))}
function luminance(hex){const [r,g,b]=colorRGB(hex).map(n=>{n/=255;return n<=.04045?n/12.92:((n+.055)/1.055)**2.4});return .2126*r+.7152*g+.0722*b}
function contrastRatio(a,b){let x=luminance(a),y=luminance(b);return (Math.max(x,y)+.05)/(Math.min(x,y)+.05)}
// Retain the selected colors in the profile. Derive readable foregrounds
// separately for each surface, including light and dark surfaces in one theme.
function contrastText(preferred,bg,min=4.5){
 if(contrastRatio(preferred,bg)>=min)return preferred;
 const target=contrastRatio('#000000',bg)>=contrastRatio('#ffffff',bg)?'#000000':'#ffffff';
 // Moving toward black/white is monotonic after the point that meets
 // the required contrast; binary-search for the smallest visible change.
 let lo=1,hi=256;
 while(lo<hi){const n=(lo+hi)>>1;if(contrastRatio(mixColor(preferred,target,n/256),bg)>=min)hi=n;else lo=n+1}
 const shade=mixColor(preferred,target,hi/256);
 return contrastRatio(shade,bg)>=min?shade:target;
}
function onColor(bg){const preferred=contrastRatio('#171217',bg)>=contrastRatio('#fffafc',bg)?'#171217':'#fffafc';return contrastText(preferred,bg)}
function surfaceText(theme,bg){return {ink:contrastText(theme.text,bg),muted:contrastText('#a99ea6',bg),accent:contrastText(theme.accent,bg)}}
const THEME_TEXT_SURFACES=['#09090b','#151416','#1d1a1e','#101012','#111012','#1c191d','#1b181c','#1e1b1f','#1e191e','#342734','#141115','#231d24','#2a232a','#171417','#252126','#382b37','#28212a','#211c22','#342631','#201b21','#33212d','#34232e','#2e2029','#30202c','#2c2028','#32212d','#3b2735','#3b2433','#282329','#351b2a','#342229','#482334','#3f202e','#3d2434','#422638','#30212d','#2e2129','#2e1c2a'];
const THEME_GRADIENT_STOPS=['#3d2434','#1f1720','#120f13','#422638','#241a23','#1c191d','#30212d','#2e2129','#30202c','#2e1c2a','#1d1a1e'];
// Keep custom-theme gradients in a contrast-safe range around the panel.
function safePanelTint(theme,source){
 const base=theme.panel,desired=mapThemeColor(source,theme),texts=Object.values(surfaceText(theme,base));
 for(let i=0;i<=32;i++){
  const candidate=mixColor(desired,base,i/32);
  if([0,.25,.5,.75,1].every(r=>texts.every(c=>contrastRatio(c,mixColor(base,candidate,r))>=4.5)))return candidate
 }
 return base
}
function themeTextStyles(theme){
 const result={};
 for(const source of THEME_TEXT_SURFACES){
  const key=source.slice(1),colors=surfaceText(theme,mapThemeColor(source,theme));
  for(const [role,color] of Object.entries(colors))result['--personal-'+role+'-h'+key]=color;
 }
 for(const source of THEME_GRADIENT_STOPS)result['--personal-gradient-h'+source.slice(1)]=safePanelTint(theme,source);
 return result;
}
function themeSampleStyles(t){
 const main=surfaceText(t,t.background),card=surfaceText(t,t.panel);
 return {'--sample-bg':t.background,'--sample-panel':t.panel,'--sample-accent':t.accent,'--sample-text':main.ink,'--sample-panel-text':card.ink,'--sample-muted':card.muted,'--sample-on':onColor(t.accent),'--sample-border':mixColor(t.panel,card.ink,.18)};
}
function readableColor(c,bg,text,min=3.5){if(contrastRatio(c,bg)>=min)return c;for(let n=1;n<=20;n++){let m=mixColor(c,text,n/20);if(contrastRatio(m,bg)>=min)return m}return contrastRatio(text,bg)>=min?text:onColor(bg)}
function getPersonalTheme(u){let t=u?.personalTheme;return t&&THEME_ROLES.every(([k])=>hexOK(t[k]))?Object.fromEntries(THEME_ROLES.map(([k])=>[k,t[k].toLowerCase()])):null}
function themeError(t){if(!t||!THEME_ROLES.every(([k])=>hexOK(t[k])))return '네 가지 색상을 RGB 0~255 범위에서 선택해 주세요.';return ''}
function mapThemeColor(source,p){let raw=source.slice(1),alpha=raw.length===8?raw.slice(6):'',base='#'+raw.slice(0,6);let {background:bg,panel,accent,text}=p;if(alpha){if(['#030304','#050306'].includes(base))return '#000000'+alpha;if(base==='#ffffff')return text+alpha;if(base==='#151416')return panel+alpha;return accent+alpha}const exact={'#09090b':bg,'#151416':panel,'#f9f5f8':text,'#a99ea6':contrastText('#a99ea6',bg),'#ff84b2':accent,'#211018':onColor(accent),'#1e1018':onColor(accent),'#28121d':onColor(accent),'#ff91b9':accent,'#ffabc9':accent,'#ffa9c9':mixColor(accent,onColor(accent),.07),'#ed5895':mixColor(accent,onColor(accent),.15)};if(exact[base])return exact[base];let [r,g,b]=colorRGB(base),avg=(r+g+b)/3,warm=r-g;let clamp=(n,a,z)=>Math.min(z,Math.max(a,n));if(avg<25&&warm<11)return mixColor(bg,panel,clamp((avg-8)/14,0,1));if(avg<119){if(warm>=12)return mixColor(panel,accent,clamp((r-22)/230,.07,.48));return mixColor(panel,text,clamp((avg-20)/200,.015,.40))}if(warm>=24){let tinted=mixColor(accent,text,.20+clamp((avg-165)/200,0,.28));return readableColor(tinted,panel,text,4.2)}return readableColor(mixColor(panel,text,clamp((avg-20)/225,.54,1)),panel,text,3.8)}
function fontStack(f){return f?`'${f.family}', 'Malgun Gothic', 'Apple SD Gothic Neo', ${f.fallback}`:''}
function loadPersonalFonts(fonts,id){if(!document.head||!document.createElement)return;let url='https://fonts.googleapis.com/css2?'+fonts.map(f=>'family='+encodeURIComponent(f.family).replace(/%20/g,'+')+(f.weights?':'+f.weights:'')).join('&')+'&display=swap';let link=document.getElementById(id);if(!link){link=document.createElement('link');link.id=id;link.rel='stylesheet';document.head.appendChild(link)}if(link.getAttribute('href')!==url)link.setAttribute('href',url)}
let appliedPersonalization='';
function applyPersonalization(u){let root=document.documentElement;if(!root?.style)return;let theme=getPersonalTheme(u),f=findFont(u?.personalFont),sig=JSON.stringify([theme,f?.key]);if(sig===appliedPersonalization)return;appliedPersonalization=sig;for(const c of THEME_SOURCE_COLORS){let name='--theme-h'+c.slice(1);if(theme)root.style.setProperty(name,mapThemeColor(c,theme));else root.style.removeProperty(name)}if(theme){root.setAttribute('data-custom-theme','true');for(const [name,color] of Object.entries(themeTextStyles(theme)))root.style.setProperty(name,color);root.style.setProperty('--personal-accent-text',contrastText(theme.accent,theme.background));root.style.setProperty('--personal-on-accent',onColor(theme.accent));root.style.setProperty('--personal-accent-line',mixColor(theme.accent,theme.text,.15));let meta=document.querySelector('meta[name="theme-color"]');if(meta)meta.content=theme.background}else{root.removeAttribute('data-custom-theme');for(const source of THEME_GRADIENT_STOPS)root.style.removeProperty('--personal-gradient-h'+source.slice(1));for(const source of THEME_TEXT_SURFACES)for(const role of ['ink','muted','accent'])root.style.removeProperty('--personal-'+role+'-h'+source.slice(1));root.style.removeProperty('--personal-accent-text');root.style.removeProperty('--personal-on-accent');root.style.removeProperty('--personal-accent-line');let meta=document.querySelector('meta[name="theme-color"]');if(meta)meta.content=DEFAULT_THEME.background}if(f){loadPersonalFonts([f],'personal-font-stylesheet');root.style.setProperty('--sans',fontStack(f))}else{root.style.removeProperty('--sans');document.getElementById('personal-font-stylesheet')?.remove()}}
function themeSummary(u){let t=getPersonalTheme(u)||DEFAULT_THEME;return `<div class="custom-theme-swatches">${THEME_ROLES.map(([k,label])=>`<span style="background:${t[k]}" title="${label}: ${t[k]}" aria-label="${label}: ${t[k]}"></span>`).join('')}</div>`}
function themeRow(k,label,color){let [r,g,b]=colorRGB(color);return `<div class="theme-role"><label for="theme-${k}">${label}</label><div class="theme-rgb-row"><input type="color" name="${k}" id="theme-${k}" data-color-role="${k}" value="${color}" aria-label="${label} 색상 선택"><div class="theme-rgb-inputs">${['R','G','B'].map((x,i)=>`<label><span>${x}</span><input type="number" required min="0" max="255" step="1" data-rgb-role="${k}" data-channel="${i}" value="${[r,g,b][i]}" aria-label="${label} ${x}"></label>`).join('')}</div></div></div>`}
function previewThemeMarkup(t){const css=Object.entries(themeSampleStyles(t)).map(([k,v])=>k+':'+v).join(';');return `<div class="theme-sample" id="personal-theme-preview" style="${css}"><div class="theme-sample-head"><span class="theme-sample-logo">${I('logo')}</span><strong>연어팅</strong></div><div class="theme-sample-card"><strong>오늘의 대화</strong><p>새로운 인연을 만나보세요.</p><span class="theme-sample-button">랜덤 매칭 시작</span></div></div>`}
function themeEditor(d,u){if(u?.status!=='approved'||countGift(d,u.id,'theme')<1)return toast('테마 변경권을 보유하고 있어야 해요.');let t=getPersonalTheme(u)||DEFAULT_THEME;modal('테마 변경권 사용',`<p>색상 4가지를 RGB로 직접 설정하세요. 글자가 잘 안 보이는 경우 화면에 표시되는 글자색만 자동 보정해요. 저장하면 내 계정에 적용되며 변경권 1개가 차감됩니다.</p><form id="personal-theme-form" class="form"><div class="theme-editor-grid">${THEME_ROLES.map(([k,label])=>themeRow(k,label,t[k])).join('')}</div>${previewThemeMarkup(t)}<div class="status-error" id="theme-live-error" aria-live="polite">${E(themeError(t))}</div><div class="formactions">${button('기본 색상','theme-default','small','', 'type="button"')}<button class="btn primary" type="submit">테마 적용하기</button></div><div class="status-error" id="modal-error"></div></form>`)}
function readThemeDraft(form){let result={};for(const [key] of THEME_ROLES){let fields=[...form.querySelectorAll('[data-rgb-role="'+key+'"]')];if(fields.length!==3||fields.some(e=>e.value===''||!Number.isInteger(Number(e.value))||Number(e.value)<0||Number(e.value)>255))return null;result[key]=rgbHex(fields.map(e=>Number(e.value)))}return result}
function updateThemePreview(form){
 const t=readThemeDraft(form),errorEl=form.querySelector('#theme-live-error'),submit=form.querySelector('button[type="submit"]');
 if(!t){if(errorEl)errorEl.textContent='RGB는 0부터 255까지 입력해 주세요.';if(submit)submit.disabled=true;return}
 for(const [key] of THEME_ROLES){const input=form.querySelector('[data-color-role="'+key+'"]');if(input)input.value=t[key]}
 const pv=form.querySelector('#personal-theme-preview');if(pv)for(const [name,color] of Object.entries(themeSampleStyles(t)))pv.style.setProperty(name,color);
 if(errorEl)errorEl.textContent=themeError(t);if(submit)submit.disabled=!!themeError(t)
}
function setThemeDraft(form,t){for(const [key] of THEME_ROLES){const input=form.querySelector('[data-color-role="'+key+'"]');if(input)input.value=t[key];let rgb=colorRGB(t[key]);for(const el of form.querySelectorAll('[data-rgb-role="'+key+'"]'))el.value=rgb[Number(el.dataset.channel)]}updateThemePreview(form)}
function savePersonalTheme(d,u,t){u=u&&user(d,u.id);if(!u||u.status!=='approved'||countGift(d,u.id,'theme')<1)return '테마 변경권을 보유하고 있어야 해요.';let err=themeError(t);if(err)return err;let current=getPersonalTheme(u)||DEFAULT_THEME;if(THEME_ROLES.every(([k])=>current[k]===t[k]))return '현재 색상과 동일해요. 변경권은 차감되지 않았습니다.';if(THEME_ROLES.every(([k])=>DEFAULT_THEME[k]===t[k]))delete u.personalTheme;else u.personalTheme={...t};giftChange(d,u.id,'theme',-1,'사용');write(d);closeModal();render();toast('나만의 테마를 적용했어요.');return ''}
function fontEditor(d,u){if(u?.status!=='approved'||countGift(d,u.id,'font')<1)return toast('글꼴 변경권을 보유하고 있어야 해요.');loadPersonalFonts(PERSONAL_FONTS,'personal-font-preview-stylesheet');modal('글꼴 변경권 사용',`<p>15가지 글꼴 중 하나를 선택하세요. 적용하면 내 계정 화면의 글꼴이 변경되고 변경권 1개가 차감됩니다.</p><form id="personal-font-form" class="form"><div class="font-picker-grid">${PERSONAL_FONTS.map(f=>`<label class="font-option"><input type="radio" name="font" value="${f.key}" required ${u.personalFont===f.key?'checked':''}><span class="font-option-name">${E(f.display)}${u.personalFont===f.key?' · 사용 중':''}</span><span class="font-option-sample" style="font-family:${E(fontStack(f))}">연어팅<br><span>오늘도 반가워요!</span></span></label>`).join('')}</div><div class="status-error" id="modal-error"></div><button class="btn primary full" type="submit">글꼴 적용하기</button></form>`)}
function savePersonalFont(d,u,key){u=u&&user(d,u.id);if(!u||u.status!=='approved'||countGift(d,u.id,'font')<1)return '글꼴 변경권을 보유하고 있어야 해요.';let f=findFont(key);if(!f)return '글꼴을 하나 선택해 주세요.';if(u.personalFont===key)return '현재 사용 중인 글꼴이에요. 변경권은 차감되지 않았습니다.';u.personalFont=key;giftChange(d,u.id,'font',-1,'사용');write(d);closeModal();render();toast('나만의 글꼴을 적용했어요.');return ''}

const DIFFICULTY_REWARDS=[[1,'쉬움',20],[2,'보통',30],[4,'어려움',50]];
const MINI_GAMES=[
 {id:'blocks',name:'연어 블록',kind:'낙하형 블록 퍼즐',icon:'blocks',reward:{metric:'lines',unit:'줄',tiers:[[30,10],[50,20],[70,30],[100,50]]}},
 {id:'number',name:'연어 숫자 퍼즐',kind:'2048 계열 숫자 퍼즐',icon:'number',reward:{metric:'score',unit:'점',tiers:[[3000,10],[5000,20],[7000,30],[10000,50]],tileBonus:{threshold:2048,coins:50}}},
 {id:'omok',name:'오목',kind:'AI 대전',icon:'omok',reward:{metric:'win',difficultyRewards:DIFFICULTY_REWARDS}},
 {id:'spider',name:'스파이더 카드게임',kind:'카드게임',icon:'cards',reward:{metric:'win',difficultyRewards:DIFFICULTY_REWARDS}},
 {id:'mines',name:'지뢰찾기',kind:'논리 퍼즐',icon:'mines',reward:{metric:'win',difficultyRewards:DIFFICULTY_REWARDS}},
 {id:'sudoku',name:'스도쿠',kind:'숫자 논리 퍼즐',icon:'sudoku',reward:{metric:'win',difficultyRewards:DIFFICULTY_REWARDS}}
];
function gameMaxReward(game){return game.reward.metric==='win'?(game.reward.difficultyRewards?Math.max(...game.reward.difficultyRewards.map(x=>x[2])):game.reward.coins):game.reward.tiers.reduce((sum,t)=>sum+t[1],0)+(game.reward.tileBonus?.coins||0)}
function calculateGameReward(gameId,result){let game=MINI_GAMES.find(g=>g.id===gameId);if(!game||!result||typeof result!=='object')return null;let rule=game.reward;if(rule.metric==='win'){if(typeof result.won!=='boolean')return null;let coins=rule.coins;if(rule.difficultyRewards){let tier=rule.difficultyRewards.find(x=>x[0]===result.difficulty);if(!tier)return null;coins=tier[2]}return result.won?coins:0}let amount=result[rule.metric];if(!Number.isSafeInteger(amount)||amount<0)return null;if(rule.tileBonus&&result.highest!==undefined&&(!Number.isSafeInteger(result.highest)||result.highest<0))return null;return rule.tiers.reduce((sum,[threshold,coins])=>sum+(amount>=threshold?coins:0),0)+tileBonusReward(rule,result)}
function tileBonusReward(rule,result){return rule.tileBonus&&Number.isSafeInteger(result.highest)&&result.highest>=rule.tileBonus.threshold?rule.tileBonus.coins:0}
// Future minigame completion hook. No game or public reward trigger is implemented yet.
function settleMiniGameReward(d,userId,gameId,roundId,result){let u=user(d,userId),g=MINI_GAMES.find(x=>x.id===gameId);if(!u||u.demoBot||u.status!=='approved'||!g||typeof roundId!=='string'||!roundId.trim()||roundId.length>128)return {ok:false,reason:'invalid'};let coins=calculateGameReward(gameId,result);if(coins===null)return {ok:false,reason:'invalid_result'};if(d.miniGameResults.some(x=>x.userId===userId&&x.gameId===gameId&&x.roundId===roundId))return {ok:false,reason:'already_paid'};let bonusCoins=tileBonusReward(g.reward,result),value=g.reward.metric==='win'?result.won:result[g.reward.metric],detail=g.name+(g.reward.difficultyRewards?' · '+g.reward.difficultyRewards.find(x=>x[0]===result.difficulty)[1]:'')+' · '+(g.reward.metric==='win'?(value?'승리':'미승리'):coinFmt(value)+g.reward.unit)+(bonusCoins?' · 2048 타일 달성 +'+bonusCoins+'코인':'');if(coins&&!coinChange(d,userId,coins,'미니게임 보상',detail))return {ok:false,reason:'wallet_error'};d.miniGameResults.push({id:uid(),userId,gameId,roundId,metric:g.reward.metric,value,coins,...(g.reward.difficultyRewards?{difficulty:result.difficulty}:{}),...(g.reward.tileBonus?{highest:result.highest??0,bonusCoins}:{}),finishedAt:now(d)});write(d);return {ok:true,coins,balance:coinBalance(d,userId),...(g.reward.tileBonus?{bonusCoins}: {})}}
function gameRewardTable(g){let rule=g.reward,max=gameMaxReward(g),sum=0;return `<div class="reward-box"><div class="reward-head"><span>한 판 최대 보상</span><strong>${I('coins')} ${max}코인</strong></div>${rule.difficultyRewards?`<table><thead><tr><th>난이도</th><th>승리 보상</th></tr></thead><tbody>${rule.difficultyRewards.map(([n,label,coins])=>`<tr><td>${label}</td><td>+${coins} 코인</td></tr>`).join('')}<tr><td>승리하지 못함</td><td>0 코인</td></tr></tbody></table><p class="reward-note">선택한 난이도의 승리 보상을 지급합니다.</p>`:rule.metric==='win'?`<table><thead><tr><th>게임 결과</th><th>획득 코인</th></tr></thead><tbody><tr><td>승리</td><td>+${rule.coins} 코인</td></tr><tr><td>승리하지 못함</td><td>0 코인</td></tr></tbody></table><p class="reward-note">한 판 승리 시 ${rule.coins}코인을 지급합니다.</p>`:`<table><thead><tr><th>달성 기준</th><th>추가 보상</th><th>누적 보상</th></tr></thead><tbody>${rule.tiers.map(([threshold,coins])=>{sum+=coins;return `<tr><td>${coinFmt(threshold)}${rule.unit} 이상</td><td>+${coins} 코인</td><td>${sum} 코인</td></tr>`}).join('')}${rule.tileBonus?`<tr><td>${coinFmt(rule.tileBonus.threshold)} 타일 달성</td><td>+${rule.tileBonus.coins} 코인</td><td>별도 합산</td></tr>`:''}</tbody></table><p class="reward-note">달성한 모든 구간의 보상${rule.tileBonus?'과 타일 달성 보너스(한 판당 1회)':''}를 합산하여 한 판당 최대 ${max}코인을 지급합니다.</p>`}</div>`}

function coinBalance(d,id){const value=Number(d.coins?.[id]||0);return Number.isSafeInteger(value)&&value>=0?value:0}
function coinPrice(d,type){const n=Number(d.coinPrices?.[type]);return Number.isSafeInteger(n)&&n>0&&n<=1000000?n:null}
const coinFmt=n=>new Intl.NumberFormat('ko-KR').format(n);
function coinChange(d,id,delta,action,detail=''){if(!Number.isSafeInteger(delta)||!delta||!user(d,id))return false;let next=coinBalance(d,id)+delta;if(!Number.isSafeInteger(next)||next<0)return false;d.coins[id]=next;d.coinLogs.unshift({id:uid(),userId:id,nick:user(d,id).nick,delta,action,detail,time:now(d),balance:next});return true}
function coinsPill(d,id){return `<span class="coin-pill">${I('coins')} <strong>${coinFmt(coinBalance(d,id))}</strong><span>코인</span></span>`}
function miniGameArt(g){if(g.icon==='mines')return '<span class="mini-art art-mines" aria-hidden="true"><b>1</b><b>⚑</b><b>2</b><b>✹</b></span>';if(g.icon==='sudoku')return '<span class="mini-art art-sudoku" aria-hidden="true"><b>1</b><b>3</b><b>7</b><b>9</b></span>';if(g.icon==='blocks')return '<span class="mini-art art-blocks" aria-hidden="true"><i></i><i></i><i></i><i></i></span>';if(g.icon==='number')return '<span class="mini-art art-number" aria-hidden="true"><b>2</b><b>4</b><b>8</b><b>16</b></span>';if(g.icon==='omok')return '<span class="mini-art art-omok" aria-hidden="true"><i></i><i></i><i></i></span>';return '<span class="mini-art art-cards" aria-hidden="true"><i>♠</i><i>♠</i></span>'}
const DAILY_GAME_LIMIT=5,ATTENDANCE_REWARD=10;
function dailyUsageView(d,id){let date=new Date(now(d)+9*H).toISOString().slice(0,10),u=d.dailyUsage?.[id];return u?.date===date?u:{date,solo:0,pvp:0,soloBonus:0,attended:false}}
function dailyLimit(d,id,mode){return DAILY_GAME_LIMIT+(mode==='solo'?(dailyUsageView(d,id).soloBonus||0):0)}
function dailyRemaining(d,id,mode){return Math.max(0,dailyLimit(d,id,mode)-(dailyUsageView(d,id)[mode]||0))}
function dailyGameButton(label,action,cls='',icon='',attrs='',mode='solo'){let d=read(),left=dailyRemaining(d,getSession(),mode);return button(left>0?label:'오늘 횟수 소진',action,cls,icon,attrs+(left>0?'':' disabled'))}
function attendancePanel(d,u){let status=dailyUsageView(d,u.id);return `<section class="panel attendance-panel"><div class="row"><span class="gift-emblem mini">${I('check')}</span><div><h2>오늘의 출석</h2><p class="subtitle">${status.attended?'오늘 보상을 받았어요.':'하루 한 번 · '+ATTENDANCE_REWARD+'코인'}</p></div></div>${button(status.attended?'출석 완료':'출석하기 +10코인','attendance',status.attended?'small':'primary small',status.attended?'check':'coins',status.attended?'disabled':'')}</section>`}
function dailyGameCounters(d,u){return `<div class="daily-game-counters"><div><span>혼자 하기 잔여</span><strong>${dailyRemaining(d,u.id,'solo')}<small> / ${dailyLimit(d,u.id,'solo')}회</small></strong></div><div><span>유저 대결 잔여</span><strong>${dailyRemaining(d,u.id,'pvp')}<small> / 5회</small></strong></div></div>`}
function quotaHeading(d,u,mode){return `<span class="daily-quota-chip" data-quota-mode="${mode}">오늘 잔여 <strong>${dailyRemaining(d,u.id,mode)}/${dailyLimit(d,u.id,mode)}회</strong></span>`}
function miniGamePanel(d,u){return `<section class="panel mini-panel"><div class="spread mini-title"><h2>미니게임</h2>${coinsPill(d,u.id)}</div>${dailyGameCounters(d,u)}${countGift(d,u.id,'gamepass')?button('횟수 추가권 사용 (보유 '+countGift(d,u.id,'gamepass')+'개)','gift-use-gamepass','full small','blocks'):''}<div class="mini-grid">${MINI_GAMES.map(g=>`<button class="mini-choice" data-action="mini-select" data-game="${g.id}" aria-label="${E(g.name)} 선택" ${dailyRemaining(d,u.id,'solo')||(g.id==='number'||isPuzzleGame(g.id))&&['playing','paused'].includes(puzzleState(g.id)?.status)?'':'disabled'}>${miniGameArt(g)}<span><strong>${E(g.name)}</strong><small>${E(g.kind)}</small><small class="mini-reward">${I('coins')} ${g.reward.difficultyRewards?'승리 시 '+Math.min(...g.reward.difficultyRewards.map(x=>x[2]))+'~'+gameMaxReward(g)+'코인':(g.reward.metric==='win'?'승리 시':'최대')+' '+gameMaxReward(g)+'코인'}</small></span><span class="mini-arrow">${I('arrow')}</span></button>`).join('')}</div><div class="pvp-home-row">${button('블록 유저 대결','pvp-open','small','',`data-game="blocks" ${dailyRemaining(d,u.id,'pvp')?'':'disabled'}`)}${button('오목 유저 대결','pvp-open','small','',`data-game="omok" ${dailyRemaining(d,u.id,'pvp')?'':'disabled'}`)}</div><div class="mini-panel-foot"><p class="tiny muted">한국시간 매일 자정 횟수 초기화</p>${button('아이템 상점','coin-shop','full','shopping')}</div></section>`}
function selectMiniGame(d,u,id){let g=MINI_GAMES.find(x=>x.id===id);if(!g||u?.status!=='approved')return;if(g.id==='blocks'){openBlockGame(d,u);return}if(g.id==='number'){openNumberGame(d,u);return}if(g.id==='spider'){openSpiderGame(d,u);return}if(g.id==='omok'){openOmokGame(d,u);return}if(isPuzzleGame(g.id)){openPuzzleGame(d,u,g.id);return}modal(g.name,`<div class="mini-selected"><div class="mini-selected-art">${miniGameArt(g)}</div><div><h2>${E(g.name)}</h2><p class="subtitle">${E(g.kind)} · 준비 중</p></div></div>${gameRewardTable(g)}<p class="tiny muted">게임은 준비 중입니다. 실제 게임 제작 후 한 판이 종료되면 해당 보상이 지급됩니다.</p>`,button('닫기','modal-close','ghost'))}
function giftShopTabs(d,u){return `<div class="shop-top"><div class="history-tabs shop-tabs">${button('보유 아이템','gift-inventory',giftView==='inventory'?'active':'','gift')}${button('코인 상점','coin-shop',giftView==='shop'?'active':'','shopping')}</div>${coinsPill(d,u.id)}</div>`}
function coinLogRows(logs){return logs.length?`<div class="gift-history">${logs.slice(0,20).map(x=>`<div class="gift-history-row"><span class="gift-emblem mini">${I('coins')}</span><div><strong>${E(x.action)}${x.detail?' · '+E(x.detail):''}</strong><p class="muted tiny">${dateFmt(x.time)} · 잔액 ${coinFmt(x.balance)} 코인</p></div><span class="amount ${x.delta<0?'negative':''}">${x.delta>0?'+':''}${coinFmt(x.delta)}</span></div>`).join('')}</div>`:'<div class="empty" style="min-height:115px"><h3>아직 코인 이용 기록이 없어요.</h3></div>'}
const WEEKLY_ITEM_LIMIT=2;
function kstWeekStart(t=Date.now()){
 const k=new Date(t+9*H),day=k.getUTCDay();
 return Date.UTC(k.getUTCFullYear(),k.getUTCMonth(),k.getUTCDate()-((day+6)%7))-9*H;
}
function weeklyItemRemaining(d,id,type,t=now(d)){
 const record=d.weeklyPurchases?.[id],used=record?.start===kstWeekStart(t)?Number(record.counts?.[type])||0:0;
 return Math.max(0,Math.min(WEEKLY_ITEM_LIMIT,WEEKLY_ITEM_LIMIT-used));
}
function memberShop(d,u){
 let balance=coinBalance(d,u.id);
 return header('코인 상점','아이템별 주 2개 구매 가능 · 매주 월요일 00:00 (한국시간) 재고 충전')+giftShopTabs(d,u)+`<div class="gift-grid shop-grid">${Object.entries(GIFT_TYPES).map(([type,g])=>{
  let price=coinPrice(d,type),left=weeklyItemRemaining(d,u.id,type),soldOut=left===0,blocked=price===null||balance<price||soldOut;
  const reason=soldOut?'다음 주 월요일에 다시 구매할 수 있어요.':price===null?'마스터가 가격을 등록한 뒤 구매할 수 있어요.':'보유 코인이 부족해요.';
  return `<section class="panel gift-card shop-item"><div class="spread"><span class="gift-emblem">${I(g.icon)}</span>${price===null?badge('가격 미등록','wait'):`<span class="coin-pill">${I('coins')} <strong>${coinFmt(price)}</strong> 코인</span>`}</div><div><h2>${g.name}</h2><p>${g.description}</p></div><div><div class="shop-stock-row"><span class="gift-scope">보유 ${countGift(d,u.id,type)}개</span><span class="shop-stock ${soldOut?'sold-out':''}">이번 주 재고 <strong>${left}/${WEEKLY_ITEM_LIMIT}개</strong></span></div>${button(soldOut?'이번 주 품절':'구매하기','coin-buy','primary full','shopping',`data-type="${type}" ${blocked?'disabled':''}`)}${blocked?`<p class="gift-scope" style="min-height:0;margin-top:8px">${reason}</p>`:''}</div></section>`
 }).join('')}</div><div class="section-title"><h2>코인 이용 내역</h2></div><section class="panel">${coinLogRows(d.coinLogs.filter(x=>x.userId===u.id))}</section>`
}
function openCoinShop(){giftView='shop';page='gifts';closeModal();render()}
function purchaseDialog(d,u,type){let price=coinPrice(d,type),item=GIFT_TYPES[type];if(!u||u.status!=='approved'||!item||price===null||coinBalance(d,u.id)<price)return toast('현재 구매할 수 없는 아이템이에요.');if(!weeklyItemRemaining(d,u.id,type))return toast('이번 주 구매 한도를 모두 사용했어요.');ask('아이템 구매',`${item.name} 1개를 ${coinFmt(price)}코인으로 구매할까요? 구매 후 잔액은 ${coinFmt(coinBalance(d,u.id)-price)}코인입니다.`,'구매 확정','coin-buy-confirm',`data-type="${type}" data-price="${price}"`)}
function finishCoinPurchase(d,u,type,expectedPrice){if(u?.status!=='approved'||!weeklyItemRemaining(d,u.id,type)||livePending)return false;liveAct('buy',{type,price:expectedPrice});return true}
function shopPriceAdmin(d){return `<section class="panel"><div class="spread"><h2>코인 상점 가격 설정</h2>${badge(Object.keys(GIFT_TYPES).filter(k=>coinPrice(d,k)!==null).length+'종 판매')}</div><p class="subtitle" style="margin-bottom:14px">아이템 1개당 코인 가격을 설정하세요. 빈칸인 아이템은 판매하지 않습니다.</p><form id="shop-price-form" class="form"><div class="shop-price-grid">${Object.entries(GIFT_TYPES).map(([type,g])=>`<div class="field"><label for="price-${type}">${g.name}</label><div class="row"><input id="price-${type}" name="price_${type}" type="number" min="1" max="1000000" step="1" placeholder="미판매" value="${coinPrice(d,type)??''}"><span class="muted tiny">코인</span></div></div>`).join('')}</div><div id="form-error" class="status-error"></div><button class="btn primary" type="submit">${I('check')} 가격 저장</button></form></section>`}
function saveShopPrices(d,form){if(!isMaster())return false;let next={};for(const type of Object.keys(GIFT_TYPES)){let value=String(form['price_'+type]??'').trim();if(!value)continue;let price=Number(value);if(!Number.isSafeInteger(price)||price<1||price>1000000){error('가격은 1~1,000,000 사이의 정수로 입력해 주세요.');return false}next[type]=price}d.coinPrices=next;write(d);render();toast('코인 상점 가격을 저장했어요.');return true}

// Original nine-column falling-block puzzle. Uses an original mixed-size shape bag.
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
let blockSession=null,blockHoldDelay=null,blockHoldRepeat=null;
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
function blockIsActive(){return blockSession&&(blockSession.status==='playing'||blockSession.status==='paused')}
function stopBlockHold(){if(blockHoldDelay!==null)clearTimeout(blockHoldDelay);if(blockHoldRepeat!==null)clearInterval(blockHoldRepeat);blockHoldDelay=blockHoldRepeat=null}
function openBlockGame(d,u){if(u?.status!=='approved')return;stopBlockHold();blockSession=newBlockState(u.id);page='blockgame';closeModal();render()}
function finalizeBeforeAccountChange(){pvpAccountExit();if(blockIsActive())finishBlockRound('계정 전환으로 종료',false);if(numberIsActive())finishNumberRound('계정 전환으로 종료',false);if(spiderIsActive())finishSpiderRound('계정 전환으로 종료',false);if(omokIsActive())finishOmokRound('계정 전환으로 종료',false);stopOmokAI();omokSession=null;spiderSession=null;spiderDrag=null;stopBlockHold();blockSession=null;numberSession=null;numberSwipe=null}
function blockEndConfirm(){if(!blockIsActive())return;ask('게임 종료 및 보상 정산',`지금까지 제거한 ${blockSession.lines}줄의 보상 ${calculateGameReward('blocks',{lines:blockSession.lines})}코인을 정산할까요?`,'종료 및 정산','block-finish-confirm')}
function blockFrame(g){let values=g.board.map(row=>row.map(v=>v?'block-cell occupied shade-'+v:'block-cell'));if(g.piece){let p=g.piece,dist=blockDropDistance(g);if(dist>0)for(const [x,y] of p.cells)values[p.y+y+dist][p.x+x]='block-cell ghost-piece';for(const [x,y] of p.cells)values[p.y+y][p.x+x]='block-cell occupied live-piece shade-'+(p.kind+1)}return values.flat()}
function blockPreviewMarkup(kind){let shape=kind===null?null:BLOCK_SHAPES[kind],cells=new Set(shape?.map(([x,y])=>x+','+y)||[]);return Array.from({length:16},(_,i)=>`<i class="${cells.has(i%4+','+Math.floor(i/4))?'occupied shade-'+(kind+1):''}"></i>`).join('')}
function blockNextMarkup(g){return blockPreviewMarkup(g.next)}
function blockHoldMarkup(g){return blockPreviewMarkup(g.held)}
function blockOverlay(g){if(g.status==='playing')return '';if(g.status==='ready')return `<div class="block-overlay"><div class="block-overlay-card"><span class="block-overlay-icon">${I('blocks')}</span><h2>연어 블록</h2><p>가로 9칸을 채워 줄을 제거해요.</p>${dailyGameButton('게임 시작','block-start','primary','arrow')}${button('유저 대결','pvp-open','small','', 'data-game="blocks"')}</div></div>`;if(g.status==='paused')return `<div class="block-overlay"><div class="block-overlay-card"><h2>일시정지</h2><p>준비되면 이어서 플레이하세요.</p>${button('계속하기','block-pause','primary','arrow')}</div></div>`;let won=g.settlement?.ok?g.settlement.coins:0,settled=g.settlement?.ok;return `<div class="block-overlay"><div class="block-overlay-card"><h2>게임 종료</h2><p>${E(g.reason)}</p><div class="block-result"><span>${I('coins')} ${settled?'획득 보상':'정산 상태'}</span><strong>${settled?coinFmt(won)+'코인':'정산 실패'}</strong></div><p>${g.lines}줄 제거 · ${coinFmt(g.score)}점</p>${dailyGameButton('다시 플레이','block-start','primary','spark')}</div></div>`}
const BLOCK_CONTROLS=[['left','←','왼쪽'],['rotate','↻','회전'],['right','→','오른쪽'],['down','↓','내리기'],['hold','⇄','홀드'],['drop','⇊','낙하']];
function blockGameScreen(d,u){if(!blockSession||blockSession.ownerId!==u.id)blockSession=newBlockState(u.id);let g=blockSession;return `<div class="block-game"><div class="block-game-heading"><div class="row">${button('','nav','ghost small','arrow-left','data-page="home" aria-label="홈으로 돌아가기"')}<div><h1>연어 블록</h1><p class="muted tiny">낙하형 블록 퍼즐</p></div></div>${quotaHeading(d,u,'solo')}${coinsPill(d,u.id)}</div><div class="block-layout"><section class="panel block-play"><div class="block-quick-stats"><div><span>제거한 줄</span><strong id="block-lines">${g.lines}</strong></div><div><span>스코어</span><strong id="block-score">${coinFmt(g.score)}</strong></div><div><span>레벨</span><strong id="block-level">${g.level}</strong></div><div class="block-hold-compact"><span>홀드</span><div class="block-next mini-next" id="block-hold-preview" role="img" aria-label="${g.held===null?'보관된 블록 없음':'보관한 블록'}">${blockHoldMarkup(g)}</div></div><div class="block-next-compact"><span>다음 블록</span><div class="block-next mini-next" id="block-next-mini">${blockNextMarkup(g)}</div></div></div><div class="block-board-wrap"><div class="block-board" id="block-board" aria-label="9칸 가로, 18칸 세로 블록 보드" role="img">${blockFrame(g).map(cls=>`<i class="${cls}"></i>`).join('')}</div>${blockOverlay(g)}</div><div class="block-controls" aria-label="게임 조작">${BLOCK_CONTROLS.map(([key,symbol,label])=>`<button class="block-control ${key==='drop'?'drop-control':''}" data-action="block-control" data-control="${key}" aria-label="${key==='hold'?'홀드 (Shift)':label}" ${key==='hold'?'id="block-hold-button"':''} ${g.status==='playing'&&(key!=='hold'||!g.holdUsed)?'':'disabled'}><span>${symbol}</span><small>${label}</small></button>`).join('')}</div><div class="block-actions">${blockIsActive()?button(g.status==='paused'?'계속하기':'일시정지','block-pause','small',g.status==='paused'?'arrow':'pause')+button('종료·정산','block-finish','danger small','exit'):button('홈으로','nav','small','home','data-page="home"')}</div></section><aside class="block-info"><section class="panel block-next-panel"><div><h2>다음 블록</h2><p class="subtitle">기본 4칸 블록 7종이 나와요.</p></div><div class="block-next" id="block-next">${blockNextMarkup(g)}</div></section><section class="panel"><h2>조작 방법</h2><div class="block-key-guide"><span><kbd>←</kbd> <kbd>→</kbd> 이동</span><span><kbd>↑</kbd> 회전</span><span><kbd>Shift</kbd> 홀드</span><span><kbd>↓</kbd> 한 칸 내리기</span><span><kbd>Space</kbd> 즉시 낙하</span><span><kbd>P</kbd> 일시정지</span></div><p class="subtitle">홀드는 블록마다 한 번 사용할 수 있어요. 블록이 바닥에 고정되면 다시 사용할 수 있습니다. 모바일에서는 게임판 아래의 버튼으로 조작하세요.</p></section>${gameRewardTable(MINI_GAMES.find(x=>x.id==='blocks'))}</aside></div></div>`}
function paintBlockGame(){let g=blockSession;if(!g||page!=='blockgame')return;let board=document.getElementById('block-board');if(board){let frame=blockFrame(g);for(let i=0;i<frame.length;i++)if(board.children[i])board.children[i].className=frame[i]}for(const [id,value] of [['block-lines',g.lines],['block-score',coinFmt(g.score)],['block-level',g.level]]){let el=document.getElementById(id);if(el)el.textContent=value}for(const id of ['block-next','block-next-mini']){let next=document.getElementById(id);if(next&&next.dataset.shape!==String(g.next)){next.innerHTML=blockNextMarkup(g);next.dataset.shape=String(g.next)}}let hold=document.getElementById('block-hold-preview');if(hold&&hold.dataset.shape!==String(g.held)){hold.innerHTML=blockHoldMarkup(g);hold.dataset.shape=String(g.held);hold.setAttribute('aria-label',g.held===null?'보관된 블록 없음':'보관한 블록')}let holdButton=document.getElementById('block-hold-button');if(holdButton){holdButton.disabled=g.status!=='playing'||g.holdUsed;holdButton.setAttribute('aria-label',g.holdUsed?'홀드 (이번 블록에서 이미 사용함)':'홀드 (Shift)')}}

// Original 5×5 wave-merging puzzle, with a multi-merge bonus and periodic wave tiles.
const NUMBER_SIZE=5;
let numberSession=null,numberSwipe=null,numberTouchGuard=null;
const numberPaintCache=new WeakMap();
const NUMBER_DIRECTIONS=['left','up','down','right'];
function newNumberState(owner){return {ownerId:owner,roundId:uid(),board:Array.from({length:NUMBER_SIZE},()=>Array(NUMBER_SIZE).fill(0)),score:0,moves:0,highest:0,lastGain:0,merges:0,mergedCells:[],spawned:null,status:'ready',reason:'',settlement:null}}
function numberIsActive(){return !!(numberSession&&(numberSession.status==='playing'||numberSession.status==='paused'))}
function mergeNumberLine(line){let nonzero=line.filter(Boolean),out=[],merged=[],gain=0;for(let i=0;i<nonzero.length;i++){if(i+1<nonzero.length&&nonzero[i]===nonzero[i+1]&&Number.isSafeInteger(nonzero[i]*2)){let value=nonzero[i]*2;merged.push(out.length);out.push(value);gain+=value;i++}else out.push(nonzero[i])}while(out.length<NUMBER_SIZE)out.push(0);return {values:out,gain,merged}}
function numberCoordinates(line,direction){let coords=[];for(let k=0;k<NUMBER_SIZE;k++){let reverse=NUMBER_SIZE-1-k;coords.push(direction==='left'?[line,k]:direction==='right'?[line,reverse]:direction==='up'?[k,line]:[reverse,line])}return coords}
function numberCanMove(board){for(let r=0;r<NUMBER_SIZE;r++)for(let c=0;c<NUMBER_SIZE;c++){let x=board[r][c];if(!x||c+1<NUMBER_SIZE&&x===board[r][c+1]&&Number.isSafeInteger(x*2)||r+1<NUMBER_SIZE&&x===board[r+1][c]&&Number.isSafeInteger(x*2))return true}return false}
function numberSpawn(g,initial=false){let empty=[];for(let r=0;r<NUMBER_SIZE;r++)for(let c=0;c<NUMBER_SIZE;c++)if(!g.board[r][c])empty.push([r,c]);if(!empty.length)return false;let [r,c]=empty[Math.floor(Math.random()*empty.length)],value=initial?2:g.moves%7===0?8:Math.random()<.88?2:4;g.board[r][c]=value;g.spawned=r*NUMBER_SIZE+c;g.highest=Math.max(g.highest,value);return true}
function applyNumberMove(g,direction){if(!NUMBER_DIRECTIONS.includes(direction))return false;let next=Array.from({length:NUMBER_SIZE},()=>Array(NUMBER_SIZE).fill(0)),score=0,mergedCells=[];for(let line=0;line<NUMBER_SIZE;line++){let coords=numberCoordinates(line,direction),result=mergeNumberLine(coords.map(([r,c])=>g.board[r][c]));score+=result.gain;for(let k=0;k<coords.length;k++){let [r,c]=coords[k];next[r][c]=result.values[k];if(result.merged.includes(k))mergedCells.push(r*NUMBER_SIZE+c)}}let changed=next.some((row,r)=>row.some((v,c)=>v!==g.board[r][c]));if(!changed)return false;g.board=next;g.moves++;g.mergedCells=mergedCells;g.merges=mergedCells.length;g.lastGain=score+Math.max(0,g.merges-1)*20;g.score+=g.lastGain;g.highest=Math.max(g.highest,...next.flat());g.spawned=null;numberSpawn(g);return true}
function openNumberGame(d,u){if(u?.status!=='approved')return;if(blockIsActive())finishBlockRound('다른 미니게임으로 이동',false);stopBlockHold();blockSession=null;const saved=liveSoloState?.game==='number'?liveSoloState.g:null;numberSession=saved?.ownerId===u.id&&['playing','paused'].includes(saved.status)?saved:newNumberState(u.id);numberSwipe=null;numberTouchGuard=null;page='numbergame';closeModal();render()}
function numberEndConfirm(){if(!numberIsActive())return;ask('게임 종료 및 보상 정산',`현재 점수 ${coinFmt(numberSession.score)}점의 보상 ${calculateGameReward('number',{score:numberSession.score,highest:numberSession.highest})}코인을 정산할까요?`,'종료 및 정산','number-finish-confirm')}
function numberTileClass(value){if(!value)return 'number-tile empty-tile';let power=Math.floor(Math.log2(value)),tier=Math.min(9,Math.max(1,power));return 'number-tile n-tier-'+tier+(value>=10000?' wide-number':'')}
function numberTileColors(value,p){
 let level=Math.min(9,Math.max(1,Math.floor(Math.log2(value))));
 let bg=level<=5?mixColor(p.panel,p.accent,[0,.12,.23,.35,.52,.73][level]):level===6?p.accent:level===7?mixColor(p.accent,p.text,.2):level===8?mixColor(p.accent,p.text,.42):p.text;
 // Preserve the chosen text color whenever readable, with a contrast-safe
 // fallback for tiles close to the text color or a light/dark accent.
 let fg=contrastRatio(p.text,bg)>=4.5?p.text:onColor(bg);
 if(contrastRatio(fg,bg)<4.5)fg=contrastRatio('#000000',bg)>=contrastRatio('#ffffff',bg)?'#000000':'#ffffff';
 return {bg,fg};
}
// Palette belongs to account presentation, not the replaceable server game snapshot.
function numberBoardMarkup(g,palette=DEFAULT_THEME){return g.board.flat().map((v,i)=>{let colors=v?numberTileColors(v,palette):null;return `<div class="${numberTileClass(v)}${g.spawned===i?' number-spawned':''}${g.mergedCells.includes(i)?' number-merged':''}" ${colors?`style="--tile-bg:${colors.bg};--tile-fg:${colors.fg}"`:''} aria-label="${v||'빈칸'}">${v||''}</div>`}).join('')}
function numberBonusText(g){if(g.status==='finished')return g.settlement?.bonusCoins?'2048 달성 보너스 +50코인 지급 완료':'2048 타일 달성 보너스 +50코인';return g.highest>=2048?'2048 달성! +50코인 정산 예정':'2048 타일 달성 시 +50코인'}
function numberOverlay(g){if(g.status==='playing')return '';if(g.status==='ready')return `<div class="block-overlay number-overlay"><div class="block-overlay-card"><span class="block-overlay-icon">${I('numbers')}</span><h2>연어 숫자 퍼즐</h2><p>같은 숫자를 합쳐 더 큰 숫자를 만들어요.</p>${dailyGameButton('게임 시작','number-start','primary','arrow')}</div></div>`;if(g.status==='paused')return `<div class="block-overlay number-overlay"><div class="block-overlay-card"><h2>일시정지</h2><p>준비되면 이어서 플레이하세요.</p>${button('계속하기','number-pause','primary','arrow')}</div></div>`;let ok=g.settlement?.ok;return `<div class="block-overlay number-overlay"><div class="block-overlay-card"><h2>게임 종료</h2><p>${E(g.reason)}</p><div class="block-result"><span>${I('coins')} ${ok?'획득 보상':'정산 상태'}</span><strong>${ok?coinFmt(g.settlement.coins)+'코인':'정산 실패'}</strong></div><p>${coinFmt(g.score)}점 · 최고 숫자 ${coinFmt(g.highest)}</p>${g.settlement?.bonusCoins?'<p class="number-bonus-earned">2048 달성 보너스 +50코인 포함</p>':''}${dailyGameButton('다시 플레이','number-start','primary','spark')}</div></div>`}
function numberDirectionControls(g){
 return '<div class="number-direction-pad" role="group" aria-label="숫자 퍼즐 방향 버튼">'+[['left','←','왼쪽'],['up','↑','위'],['down','↓','아래'],['right','→','오른쪽']].map(([direction,arrow,label])=>button('<span class="number-direction-arrow" aria-hidden="true">'+arrow+'</span><small>'+label+'</small>','number-direction','number-direction','',`data-direction="${direction}" aria-label="${label} 이동" ${g.status==='playing'?'':'disabled'}`)).join('')+'</div>'
}
function numberGameScreen(d,u){if(!numberSession||numberSession.ownerId!==u.id)numberSession=newNumberState(u.id);let g=numberSession,palette=getPersonalTheme(u)||DEFAULT_THEME;return `<div class="block-game number-game"><div class="block-game-heading"><div class="row">${button('','nav','ghost small','arrow-left','data-page="home" aria-label="홈으로 돌아가기"')}<div><h1>연어 숫자 퍼즐</h1><p class="muted tiny">5×5 숫자 합치기</p></div></div>${quotaHeading(d,u,'solo')}${coinsPill(d,u.id)}</div><div class="block-layout number-layout"><section class="panel number-play"><div class="number-stats"><div><span>스코어</span><strong id="number-score">${coinFmt(g.score)}</strong></div><div><span>최고 숫자</span><strong id="number-highest">${coinFmt(g.highest)}</strong></div><div><span>이동 횟수</span><strong id="number-moves">${g.moves}</strong></div></div><div class="number-wave"><span id="number-gain">${g.lastGain?('+'+coinFmt(g.lastGain)+'점'+(g.merges>1?' · 연속 합치기 보너스':'')):'같은 숫자를 합쳐 스코어를 올리세요.'}</span><span id="number-wave">${g.moves%7===0&&g.moves>0?'물결 타일 등장!':'물결 타일까지 '+(7-g.moves%7)+'회'}</span></div><div class="number-goal-bonus ${g.highest>=2048?'achieved':''}" id="number-goal-bonus">${I('coins')} <span id="number-bonus-text">${numberBonusText(g)}</span></div><div class="number-board-wrap"><div class="number-board" id="number-board" role="img" aria-label="5×5 숫자 퍼즐. 아래 방향 버튼, 밀기 또는 키보드 방향키를 사용하세요.">${numberBoardMarkup(g,palette)}</div>${numberOverlay(g)}</div>${numberDirectionControls(g)}<p class="number-swipe-hint">방향 버튼 또는 게임판을 밀어서 이동</p><div class="block-actions">${numberIsActive()?button(g.status==='paused'?'계속하기':'일시정지','number-pause','small',g.status==='paused'?'arrow':'pause')+button('종료·정산','number-finish','danger small','exit'):button('홈으로','nav','small','home','data-page="home"')}</div></section><aside class="block-info number-info"><section class="panel"><h2>플레이 방법</h2><div class="block-key-guide"><span><kbd>←</kbd> <kbd>↑</kbd> <kbd>↓</kbd> <kbd>→</kbd> 숫자 이동</span><span><kbd>P</kbd> 일시정지</span></div><p class="subtitle">방향 버튼을 누르거나 게임판을 밀어 숫자를 이동하세요. PC에서는 키보드 방향키도 사용할 수 있어요.</p><div class="line"></div><div class="number-rules"><p>같은 숫자끼리 합치면 두 배가 되고 그 값만큼 스코어를 얻어요.</p><p>한 번에 여러 쌍을 합치면 추가 점수가 쌓여요.</p><p>성공한 이동 7회마다 숫자 8의 물결 타일이 등장해요.</p></div></section>${gameRewardTable(MINI_GAMES.find(x=>x.id==='number'))}</aside></div></div>`}
function paintNumberGame(){let g=numberSession;if(!g||page!=='numbergame')return;
 // The server replaces the game object after every move and poll. Read the
 // current account theme directly, including theme changes on another device.
 const u=currentUser(liveState),palette=getPersonalTheme(u)||DEFAULT_THEME;
 applyPersonalization(u);
 let board=document.getElementById('number-board');if(board){const key=JSON.stringify([g.roundId,g.moves,g.board,g.spawned,g.mergedCells,palette]);if(numberPaintCache.get(board)!==key){board.innerHTML=numberBoardMarkup(g,palette);numberPaintCache.set(board,key)}}let values=[['number-score',coinFmt(g.score)],['number-highest',coinFmt(g.highest)],['number-moves',g.moves],['number-bonus-text',numberBonusText(g)],['number-gain',g.lastGain?'+'+coinFmt(g.lastGain)+'점'+(g.merges>1?' · 연속 합치기 보너스':''):'같은 숫자를 합쳐 스코어를 올리세요.'],['number-wave',g.moves%7===0&&g.moves>0?'물결 타일 등장!':'물결 타일까지 '+(7-g.moves%7)+'회']];for(let [id,value] of values){let el=document.getElementById(id);if(el&&el.textContent!==String(value))el.textContent=value}let bonus=document.getElementById('number-goal-bonus');if(bonus)bonus.classList.toggle('achieved',g.highest>=2048)}

const SPIDER_COLUMNS=10,SPIDER_SETS=8,SPIDER_DECK_VERSION=2,SPIDER_SUITS=['♠','♥','♣','♦'],SPIDER_RANKS=['','A','2','3','4','5','6','7','8','9','10','J','Q','K'];
let spiderSession=null,spiderDrag=null,spiderClickUntil=0;
function newSpiderState(owner,difficulty=1){return {ownerId:owner,roundId:uid(),deckVersion:SPIDER_DECK_VERSION,difficulty:[1,2,4].includes(difficulty)?difficulty:1,columns:Array.from({length:SPIDER_COLUMNS},()=>[]),stock:[],completed:[],moves:0,status:'ready',selection:null,hint:null,undo:[],message:'',settlement:null,reason:''}}
function spiderIsActive(){return !!(spiderSession&&['playing','paused'].includes(spiderSession.status))}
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
function spiderPlayable(){let g=spiderSession;return page==='spidergame'&&g&&g.status==='playing'&&!modalOpen&&getSession()===g.ownerId}
function openSpiderGame(d,u){if(u?.status!=='approved')return;spiderSession=newSpiderState(u.id);spiderDrag=null;spiderClickUntil=0;page='spidergame';closeModal();render()}
function spiderSetDifficulty(n){if(page!=='spidergame'||!spiderSession||spiderIsActive()||![1,2,4].includes(n))return;spiderSession.difficulty=n;render()}
function spiderEndConfirm(){if(!spiderIsActive())return;ask('게임을 종료할까요?','모든 카드 세트를 완성하기 전에는 보상을 받을 수 없어요.','게임 종료','spider-finish-confirm')}
function spiderRefresh(){if(spiderWon(spiderSession)){finishSpiderRound();return}render()}
function spiderHintAction(){if(!spiderPlayable())return;let g=spiderSession;g.selection=null;g.hint=findSpiderHint(g);g.message=g.hint?'강조된 카드 묶음을 강조된 열로 옮겨 보세요.':g.stock.length?'새 카드를 받아 보세요.':'추천할 이동이 없어요. 실행 취소를 시도해 보세요.';render()}
function spiderTap(col,index=null){if(!spiderPlayable()||!Number.isInteger(col)||col<0||col>=SPIDER_COLUMNS)return;let g=spiderSession,old=g.selection;if(old&&old.from!==col&&spiderMove(old.from,old.index,col))return;if(index!==null&&spiderRun(g.columns[col],index,g)){g.selection=old&&old.from===col&&old.index===index?null:{from:col,index};g.message=g.selection?'옮길 카드 또는 빈 열을 선택하세요.':''}else if(old){g.selection=null;g.message='옮길 수 있는 카드 묶음을 선택하세요.'}else{g.message=spiderRequiresSuit(g)?'같은 무늬로 이어진 공개 카드만 함께 옮길 수 있어요.':'무늬와 관계없이 숫자가 내림차순으로 이어진 공개 카드를 함께 옮길 수 있어요.'}g.hint=null;render()}
function spiderCardLabel(card){return SPIDER_RANKS[card.rank]+SPIDER_SUITS[card.suit]}
function spiderBoardMarkup(g){return g.columns.map((col,c)=>{let up=0,down=0,entries=col.map((card,i)=>{let style='--up:'+up+';--down:'+down,classes='spider-card '+(card.up?'face-up suit-'+card.suit:'face-down');if(card.up){if(g.selection?.from===c&&i>=g.selection.index)classes+=' selected';if(g.hint?.from===c&&i>=g.hint.index)classes+=' hint-source'}if(card.up)up++;else down++;let name=card.up?spiderCardLabel(card):'뒤집힌 카드';return `<button type="button" class="${classes}" style="${style}" data-action="spider-card" data-col="${c}" data-index="${i}" aria-label="${name}" ${g.status==='playing'?'':'disabled'}>${card.up?`<span class="spider-card-corner"><b>${SPIDER_RANKS[card.rank]}</b><span>${SPIDER_SUITS[card.suit]}</span></span><span class="spider-card-pip" aria-hidden="true">${SPIDER_SUITS[card.suit]}</span>`:'<span class="spider-back-mark" aria-hidden="true">✦</span>'}</button>`});if(col.length){if(col.at(-1).up)up--;else down--}return `<div class="spider-column ${g.hint?.to===c?'hint-target':''}" data-spider-column="${c}" data-action="spider-column" data-col="${c}" style="--up:${up};--down:${down}" aria-label="${c+1}번째 열"><div class="spider-empty-slot" aria-hidden="true">${col.length?'':'+'}</div>${entries.join('')}</div>`}).join('')}
function spiderDifficultyMarkup(g){
 return `<div class="spider-difficulty spider-rule-choices" role="group" aria-label="난이도별 규칙">${DIFFICULTY_REWARDS.map(([n,label,coins])=>{
  const selected=g.difficulty===n,hard=n===4;
  const summary=n===1?'무늬 무관 · 3장 공개':n===2?'무늬 무관 · 1장 공개':'같은 무늬만 · 1장 공개';
  return `<button type="button" class="spider-rule-choice ${selected?'selected':''}" data-action="spider-difficulty" data-level="${n}" aria-pressed="${selected}">
   <span class="spider-rule-choice-head"><strong>${label}</strong><span class="spider-rule-coin">${I('coins')} ${coins}코인</span>${selected?I('check'):''}</span>
   <span class="spider-rule-summary">${summary}</span>
   <span class="spider-rule-line"><span>이동</span><span>${hard?'내림차순 묶음과 내려놓는 카드 모두 같은 무늬':'내림차순 카드 묶음은 무늬와 상관없이 이동'}</span></span>
   <span class="spider-rule-line"><span>완성</span><span>${hard?'같은 무늬 K~A만 세트 인정':'무늬와 상관없이 K~A 세트 인정'}</span></span>
  </button>`
 }).join('')}</div>`
}
function spiderLobby(g){
 const ready=g.status==='ready';
 return `<section class="panel spider-lobby">
  ${ready?'':`<div class="spider-lobby-result"><h2>${g.won?'승리!':'게임 종료'}</h2><p class="muted">${E(g.reason)}</p><strong class="spider-result">${g.settlement?.ok?coinFmt(g.settlement.coins)+'코인':'정산 실패'}</strong><p class="muted tiny">${g.moves}회 이동 · ${g.completed.length}/8세트 완성</p></div>`}
  <div class="spider-lobby-heading"><h2>난이도 선택</h2><p class="muted">♠ ♥ ♣ ♦ 104장 · 열마다 최초 공개 카드 수가 달라요. K~A 8세트 완성 시 승리</p></div>
  ${spiderDifficultyMarkup(g)}
  <p class="spider-lobby-common">공통 규칙: 한 단계 높은 카드나 빈 열에 놓을 수 있어요. 빈 열이 있어도 새 카드 10장을 받을 수 있어요.</p>
  ${dailyGameButton(ready?'게임 시작':'다시 플레이','spider-start','primary full','arrow')}
 </section>`
}
function spiderOverlay(g){if(g.status!=='paused')return '';return `<div class="spider-overlay"><div class="spider-overlay-card"><h2>일시정지</h2>${button('계속하기','spider-pause','primary','arrow')}</div></div>`}

function spiderGameHeading(d,u,g){return `<div class="block-game-heading"><div class="row">${button('','nav','ghost small','arrow-left','data-page="home" aria-label="홈으로 돌아가기"')}<div><h1>스파이더 카드게임</h1><p class="muted tiny">${DIFFICULTY_REWARDS.find(x=>x[0]===g.difficulty)[1]} · 승리 시 ${calculateGameReward('spider',{won:true,difficulty:g.difficulty})}코인</p></div></div>${quotaHeading(d,u,'solo')}${coinsPill(d,u.id)}</div>`}
function spiderGameScreen(d,u){if(!spiderSession||spiderSession.ownerId!==u.id)spiderSession=newSpiderState(u.id);let g=spiderSession,playing=g.status==='playing',left=g.stock.length/SPIDER_COLUMNS;if(g.status==='ready'||g.status==='finished')return `<div class="block-game spider-game spider-entry">${spiderGameHeading(d,u,g)}${spiderLobby(g)}</div>`;return `<div class="block-game spider-game">${spiderGameHeading(d,u,g)}<section class="panel spider-play"><div class="spider-top"><div class="spider-progress"><span>완성</span><strong>${g.completed.length}<small> / 8</small></strong><div class="spider-completed" aria-label="완성된 카드 세트">${Array.from({length:8},(_,i)=>`<i class="${i<g.completed.length?'filled':''}">${i<g.completed.length?(SPIDER_SUITS[g.completed[i]]||'✓'):'·'}</i>`).join('')}</div></div><div class="spider-move-stat"><span>이동</span><strong>${g.moves}</strong></div><button class="spider-stock" data-action="spider-deal" aria-label="새 카드 받기, ${left}회 남음" ${playing&&left?'':'disabled'}><span class="spider-stock-art">✦</span><span><b>새 카드</b><small>${left}회 남음</small></span></button></div><div class="spider-table-wrap"><div class="spider-table" id="spider-table">${spiderBoardMarkup(g)}</div>${spiderOverlay(g)}</div><div class="spider-drag-preview" id="spider-drag-preview" hidden aria-hidden="true"></div><div class="spider-message" role="status" aria-live="polite">${E(g.message||'카드를 끌거나 선택한 뒤 옮길 열을 눌러 주세요.')}</div><div class="spider-tools">${button('실행 취소','spider-undo','small','',playing&&g.undo.length?'':'disabled')}${button('힌트','spider-hint','small','',playing?'':'disabled')}${spiderIsActive()?button(g.status==='paused'?'계속하기':'일시정지','spider-pause','small','')+button('종료','spider-finish','danger small',''):button('홈으로','nav','small','home','data-page="home"')}</div></section><div class="spider-info"><section class="panel"><h2>플레이 방법</h2><p class="subtitle">${g.deckVersion!==SPIDER_DECK_VERSION?'이전 덱으로 시작한 게임입니다. 새 판부터 무늬와 숫자 조합마다 두 장씩 나오는 104장 덱과 새 규칙이 적용돼요.':g.difficulty===4?'같은 무늬의 연속 카드만 이동할 수 있으며 내려놓는 카드도 같은 무늬여야 해요.':'무늬가 달라도 숫자가 한 단계씩 이어지면 묶어서 이동하고, 높은 숫자 카드 위에 놓을 수 있어요.'} 빈 열에도 옮길 수 있어요.</p><p class="subtitle">${spiderRequiresSuit(g)?'같은 무늬의 K부터 A까지':'무늬와 상관없이 K부터 A까지'} 한 세트를 완성하면 자동으로 사라져요. <strong>빈 열이 있어도 새 카드 10장을 받을 수 있어요.</strong></p></section>${gameRewardTable(MINI_GAMES.find(x=>x.id==='spider'))}</div></div>`}
function spiderPointerDown(e){if(!spiderPlayable()||e.button>0||e.isPrimary===false||spiderDrag)return;let el=e.target.closest?.('.spider-card.face-up');if(!el)return;let from=Number(el.dataset.col),index=Number(el.dataset.index);if(!spiderRun(spiderSession.columns[from]||[],index,spiderSession))return;spiderDrag={id:e.pointerId,from,index,x:e.clientX,y:e.clientY,roundId:spiderSession.roundId,dragging:false,el};try{el.setPointerCapture?.(e.pointerId)}catch{}}
function spiderPointerMove(e){let drag=spiderDrag;if(!drag||drag.id!==e.pointerId||!spiderPlayable())return;if(!drag.dragging&&Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<9)return;drag.dragging=true;drag.el.classList?.add('dragging');let ghost=document.getElementById('spider-drag-preview');if(ghost){let col=spiderSession.columns[drag.from],card=col[drag.index],count=col.length-drag.index;ghost.hidden=false;ghost.classList.toggle('red-suit',card.suit===1||card.suit===3);ghost.style.width=Math.max(36,drag.el.getBoundingClientRect?.().width||36)+'px';ghost.style.left=e.clientX+'px';ghost.style.top=e.clientY+'px';ghost.innerHTML=spiderCardLabel(card)+(count>1?'<small>'+count+'장</small>':'')}let table=document.getElementById('spider-table');if(table){let target=document.elementFromPoint?.(e.clientX,e.clientY)?.closest?.('[data-spider-column]');for(let column of table.querySelectorAll?.('[data-spider-column]')||[])column.classList.toggle('drag-target',column===target&&spiderCanMove(spiderSession,drag.from,drag.index,Number(column.dataset.spiderColumn)))}}
function spiderPointerUp(e){let drag=spiderDrag;if(!drag||drag.id!==e.pointerId)return;spiderDrag=null;drag.el.classList?.remove('dragging');let ghost=document.getElementById('spider-drag-preview');if(ghost)ghost.hidden=true;if(!drag.dragging&&Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<9)return;spiderClickUntil=Date.now()+350;if(!spiderPlayable()||spiderSession.roundId!==drag.roundId)return;let target=document.elementFromPoint?.(e.clientX,e.clientY)?.closest?.('[data-spider-column]');let to=target?Number(target.dataset.spiderColumn):-1;if(to>=0&&spiderMove(drag.from,drag.index,to))return;spiderSession.selection=null;spiderSession.hint=null;spiderSession.message='이동할 수 있는 카드나 빈 열에 놓아 주세요.';render()}
function spiderPointerCancel(e){if(spiderDrag?.id!==e.pointerId)return;spiderDrag.el.classList?.remove('dragging');spiderDrag=null;if(page==='spidergame')render()}

const OMOK_SIZE=15,OMOK_DIRS=[[0,1],[1,0],[1,1],[1,-1]];
let omokSession=null,omokTimer=null;
function newOmokState(owner,difficulty=1){return {ownerId:owner,roundId:uid(),difficulty:[1,2,4].includes(difficulty)?difficulty:1,board:Array.from({length:OMOK_SIZE},()=>Array(OMOK_SIZE).fill(0)),moves:[],turn:1,status:'ready',winner:null,winningLine:[],settlement:null,reason:''}}
function omokIn(r,c){return Number.isInteger(r)&&Number.isInteger(c)&&r>=0&&c>=0&&r<OMOK_SIZE&&c<OMOK_SIZE}
function omokLineWin(board,r,c,side){if(!omokIn(r,c)||board[r][c]!==side)return [];for(let [dr,dc] of OMOK_DIRS){let line=[[r,c]];for(let sign of [-1,1])for(let n=1;n<OMOK_SIZE;n++){let rr=r+dr*n*sign,cc=c+dc*n*sign;if(!omokIn(rr,cc)||board[rr][cc]!==side)break;line.push([rr,cc])}if(line.length>=5)return line}return []}
function omokIsActive(){return !!(omokSession&&['playing','paused'].includes(omokSession.status))}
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
function stopOmokAI(){if(omokTimer!==null)clearTimeout(omokTimer);omokTimer=null}
function omokPlayable(){return page==='omokgame'&&omokSession?.status==='playing'&&!modalOpen&&getSession()===omokSession.ownerId}
function openOmokGame(d,u){if(u?.status!=='approved')return;stopOmokAI();omokSession=newOmokState(u.id);page='omokgame';closeModal();render()}
function omokSetDifficulty(n){if(page!=='omokgame'||!omokSession||omokIsActive()||![1,2,4].includes(n))return;omokSession.difficulty=n;render()}
function omokEndConfirm(){if(!omokIsActive())return;ask('게임을 종료할까요?','승리하기 전 게임을 종료하면 코인을 획득하지 못해요.','게임 종료','omok-finish-confirm')}
function omokDifficultyMarkup(g){return `<div class="omok-difficulty" aria-label="난이도 선택">${DIFFICULTY_REWARDS.map(([n,label,coins])=>`<button class="btn small ${g.difficulty===n?'primary':''}" data-action="omok-difficulty" data-level="${n}" aria-pressed="${g.difficulty===n}">${label}<small>${coins}코인</small></button>`).join('')}</div>`}
function omokBoardMarkup(g,action='omok-place',canPlay=g.status==='playing'&&g.turn===1){let last=g.moves.at(-1),win=new Set(g.winningLine.map(([r,c])=>r*OMOK_SIZE+c)),playing=canPlay;return g.board.flat().map((side,i)=>{let r=Math.floor(i/OMOK_SIZE),c=i%OMOK_SIZE,star=(r===7&&c===7)||([3,11].includes(r)&&[3,11].includes(c));let cls='omok-cell'+(r===0?' edge-top':'')+(r===14?' edge-bottom':'')+(c===0?' edge-left':'')+(c===14?' edge-right':'')+(star?' star':'')+(side?' occupied':' vacant')+(last?.r===r&&last.c===c?' last-stone':'')+(win.has(i)?' win-stone':'');return `<button type="button" class="${cls}" aria-label="${r+1}행 ${c+1}열 ${side===1?'흑돌':side===2?'백돌':'빈 교차점'}" data-action="${action}" data-row="${r}" data-col="${c}" ${playing&&!side?'':'disabled'}>${side?`<span class="omok-stone ${side===1?'black':'white'}"></span>`:star?'<span class="omok-star"></span>':''}</button>`}).join('')}
function omokOverlay(g){if(g.status==='ready')return `<div class="omok-overlay"><div class="omok-overlay-card"><div class="omok-duo"><i class="omok-stone black"></i><i class="omok-stone white"></i></div><h2>AI와 오목 대결</h2><p>난이도를 선택하고 시작하세요.</p>${omokDifficultyMarkup(g)}${dailyGameButton('게임 시작','omok-start','primary full','arrow')}${button('유저 대결','pvp-open','small full','', 'data-game="omok"')}</div></div>`;if(g.status==='paused')return `<div class="omok-overlay"><div class="omok-overlay-card"><h2>일시정지</h2>${button('계속하기','omok-pause','primary','arrow')}</div></div>`;return ''}
function omokGameScreen(d,u){if(!omokSession||omokSession.ownerId!==u.id)omokSession=newOmokState(u.id);let g=omokSession,tier=DIFFICULTY_REWARDS.find(x=>x[0]===g.difficulty),finished=g.status==='finished',message=g.status==='ready'?'난이도를 선택하세요.':g.status==='paused'?'일시정지 중':finished?(g.winner===1?'승리!':g.winner===2?'패배':g.winner===0?'무승부':'게임 종료'):g.turn===1?'내 차례':'AI가 생각 중…';return `<div class="block-game omok-game"><div class="block-game-heading"><div class="row">${button('','nav','ghost small','arrow-left','data-page="home" aria-label="홈으로 돌아가기"')}<div><h1>오목</h1><p class="muted tiny">${tier[1]} · 승리 시 ${tier[2]}코인</p></div></div>${quotaHeading(d,u,'solo')}${coinsPill(d,u.id)}</div><div class="omok-layout"><section class="panel omok-play"><div class="omok-players"><div class="omok-player ${g.status==='playing'&&g.turn===1?'active-player':''}"><i class="omok-stone black"></i><div><strong>나</strong><small>흑돌</small></div></div><div class="omok-turn" aria-live="polite"><strong>${message}</strong><small>${g.moves.length}수 진행</small></div><div class="omok-player ${g.status==='playing'&&g.turn===2?'active-player':''}"><i class="omok-stone white"></i><div><strong>AI</strong><small>백돌</small></div></div></div><div class="omok-board-wrap"><div class="omok-board ${g.status==='playing'&&g.turn===1?'player-turn':''}" id="omok-board" aria-label="15×15 오목판">${omokBoardMarkup(g)}</div>${omokOverlay(g)}</div>${finished?`<div class="omok-result" role="status"><div><strong>${message}</strong><p>${E(g.reason)}</p></div><b>${g.settlement?.ok?coinFmt(g.settlement.coins)+'코인':'정산 실패'}</b></div>${omokDifficultyMarkup(g)}`:''}<div class="block-actions">${omokIsActive()?dailyGameButton(g.status==='paused'?'계속하기':'일시정지','omok-pause','small','pause')+button('종료','omok-finish','danger small','exit'):finished?button('다시 플레이','omok-start','primary small','spark')+button('홈으로','nav','small','home','data-page="home"'):button('홈으로','nav','small','home','data-page="home"')}</div></section><aside class="omok-info"><section class="panel"><h2>게임 규칙</h2><p class="subtitle">흑돌(나)이 먼저 두고 AI와 번갈아 한 수씩 놓아요. 가로, 세로 또는 대각선으로 먼저 5개 이상 연결하면 승리합니다.</p><p class="subtitle">삼삼·사사 금수는 적용하지 않아요.</p><div class="omok-ai-levels"><div><strong>쉬움</strong><span>가벼운 공격과 방어</span></div><div><strong>보통</strong><span>연결·위협 판단</span></div><div><strong>어려움</strong><span>복합 위협·여러 수 예측·전략 변화</span></div></div></section>${gameRewardTable(MINI_GAMES.find(x=>x.id==='omok'))}</aside></div></div>`}

const PVP_KEY=KEY+'-pvp-v1',PVP_LOCK=PVP_KEY+'-write',PVP_TARGET=30,PVP_REWARD=30,PVP_HEARTBEAT=5000,PVP_TIMEOUT=90000;
let pvpFallback={queue:[],matches:[]},pvpGame='blocks',pvpMatchId=null,pvpRequestedAt=0,pvpRenderKey='',pvpTickBusy=false,pvpHoldDelay=null,pvpHoldRepeat=null;
function normalizePvpShapes(s){for(let m of s.matches){if(m.game==='blocks'&&m.status==='playing'&&m.players.some(id=>m.boards?.[id]?.shapeVersion!==BLOCK_SHAPE_VERSION)){pvpFinish(m,null,'블록 조각 업데이트로 대결 종료');}}return s}
function writePvp(s){}
function pvpEligible(d,id){let u=user(d,id);return !!(u&&u.status==='approved'&&!u.demoBot)}
function pvpActiveMatch(s,id){return s.matches.find(m=>m.status==='playing'&&m.players.includes(id))||null}
function pvpOther(m,id){return m.players.find(x=>x!==id)}
function pvpName(m,id){return m.playerNames?.[id]||(id===getSession()?currentUser(read())?.nick||'나':'상대 회원')}
function pvpFinish(m,winner,reason,t=Date.now()){if(m.status!=='playing')return false;m.status='finished';m.winner=winner||null;m.reason=reason;m.ended=t;m.settled=false;if(m.game==='blocks')for(let g of Object.values(m.boards)){g.status='finished';g.piece=null}return true}
function pvpSettle(m){if(m.status!=='finished'||m.settled)return false;let d=read(),changed=false;for(let id of m.players){if(!pvpEligible(d,id)||d.miniGameResults.some(r=>r.userId===id&&r.gameId===m.game&&r.roundId===m.id))continue;let won=m.winner===id,coins=won?PVP_REWARD:0;if(coins&&!coinChange(d,id,coins,'미니게임 보상',MINI_GAMES.find(x=>x.id===m.game).name+' · 유저 대결 승리'))continue;d.miniGameResults.push({id:uid(),userId:id,gameId:m.game,roundId:m.id,mode:'pvp',metric:'win',value:won,coins,finishedAt:now(d)});changed=true}if(changed)write(d);m.settled=m.players.every(id=>!pvpEligible(d,id)||d.miniGameResults.some(r=>r.userId===id&&r.gameId===m.game&&r.roundId===m.id));return changed||m.settled}
function pvpTransact(fn){const run=()=>{let s=readPvp(),changed=!!fn(s);for(let m of s.matches)if(m.status==='finished'&&!m.settled)changed=pvpSettle(m)||changed;if(changed){let finished=s.matches.filter(m=>m.status==='finished'&&m.settled);if(finished.length>60){let drop=new Set(finished.slice(0,finished.length-60).map(m=>m.id));s.matches=s.matches.filter(m=>!drop.has(m.id))}writePvp(s)}return s};if(typeof navigator!=='undefined'&&navigator.locks?.request)return navigator.locks.request(PVP_LOCK,run);try{return Promise.resolve(run())}catch(e){return Promise.reject(e)}}
function newPvpMatch(game,players,t=Date.now()){let m={id:uid(),game,players:[...players],status:'playing',created:t,seen:Object.fromEntries(players.map(id=>[id,t])),winner:null,reason:'',settled:false};if(game==='blocks'){let seed=(Math.random()*4294967295)>>>0||1;m.boards={};for(let id of players){let g=newBlockState(id);g.rng=seed;g.status='playing';g.lastGravity=t;spawnBlock(g);m.boards[id]=g}}else{m.omok=newOmokState(players[0]);m.omok.status='playing'}return m}
function pvpPruneQueue(s,d,t){let len=s.queue.length;s.queue=s.queue.filter(q=>t-q.seen<PVP_TIMEOUT&&pvpEligible(d,q.id)&&!pvpActiveMatch(s,q.id));return len!==s.queue.length}
function pvpJoinState(s,d,id,game,t=Date.now()){if(!['blocks','omok'].includes(game)||!pvpEligible(d,id)||pvpActiveMatch(s,id))return false;pvpPruneQueue(s,d,t);s.queue=s.queue.filter(q=>q.id!==id);let rival=s.queue.find(q=>q.game===game&&q.id!==id);if(rival){s.queue=s.queue.filter(q=>q.id!==rival.id);s.matches.push(newPvpMatch(game,[rival.id,id],t))}else s.queue.push({id,game,seen:t});return true}
function pvpLeaveState(s,id,reason='기권'){let len=s.queue.length;s.queue=s.queue.filter(q=>q.id!==id);let m=pvpActiveMatch(s,id);if(m)pvpFinish(m,pvpOther(m,id),reason);return len!==s.queue.length||!!m}
function pvpDecideBlocks(m){if(m.status!=='playing')return false;let [a,b]=m.players,x=m.boards[a],y=m.boards[b];if(x.lines>=PVP_TARGET||y.lines>=PVP_TARGET){let winner=x.lines>=PVP_TARGET&&y.lines>=PVP_TARGET?(x.lines===y.lines?null:x.lines>y.lines?a:b):x.lines>=PVP_TARGET?a:b;return pvpFinish(m,winner,'30줄 달성')}if(x.status==='finished'||y.status==='finished'){let winner=x.status==='finished'&&y.status==='finished'?(x.lines!==y.lines?(x.lines>y.lines?a:b):x.score!==y.score?(x.score>y.score?a:b):null):x.status==='finished'?b:a;return pvpFinish(m,winner,'블록 게임오버')}return false}
function pvpAdvanceBlocks(m,t){if(m.status!=='playing'||m.game!=='blocks')return false;let changed=false;for(let n=0;n<180;n++){let next=Math.min(...m.players.map(id=>{let g=m.boards[id];return g.status==='playing'?g.lastGravity+blockGravity(g):Infinity}));if(!Number.isFinite(next)||next>t)break;for(let id of m.players){let g=m.boards[id];if(g.status==='playing'&&g.lastGravity+blockGravity(g)<=next){g.lastGravity=next;if(!shiftBlock(g,0,1)&&!lockBlock(g)){g.status='finished';g.piece=null}changed=true}}if(pvpDecideBlocks(m))return true}return changed}
function pvpApplyBlock(m,id,action,t=Date.now()){if(m.status!=='playing'||m.game!=='blocks'||!m.players.includes(id))return false;let changed=pvpAdvanceBlocks(m,t);if(m.status!=='playing')return changed;let g=m.boards[id];if(!g.piece||g.status!=='playing')return changed;let alive=true,moved=false;if(action==='left')moved=shiftBlock(g,-1,0);else if(action==='right')moved=shiftBlock(g,1,0);else if(action==='rotate')moved=rotateBlock(g);else if(action==='hold'){if(g.holdUsed)return changed;alive=holdBlock(g);g.lastGravity=t;moved=true}else if(action==='down'){if(shiftBlock(g,0,1))g.score++;else alive=lockBlock(g);g.lastGravity=t;moved=true}else if(action==='drop'){let n=blockDropDistance(g);g.piece.y+=n;g.score+=n*2;alive=lockBlock(g);g.lastGravity=t;moved=true}else return changed;if(!alive){g.status='finished';g.piece=null}pvpDecideBlocks(m);return moved||changed}
function pvpApplyOmok(m,id,r,c){if(m.game!=='omok'||m.status!=='playing')return false;let side=m.players.indexOf(id)+1;if(!side||!applyOmokStone(m.omok,r,c,side))return false;if(m.omok.winner!==null)pvpFinish(m,m.omok.winner?m.players[m.omok.winner-1]:null,m.omok.winner?'오목 완성':'무승부');return true}
function pvpTouch(s,d,id,t=Date.now()){let changed=pvpPruneQueue(s,d,t),q=s.queue.find(x=>x.id===id);if(q&&t-q.seen>=PVP_HEARTBEAT){q.seen=t;changed=true}let m=pvpActiveMatch(s,id);if(!m)return changed;let rival=pvpOther(m,id),selfStale=t-m.seen[id]>=PVP_TIMEOUT,rivalStale=t-m.seen[rival]>=PVP_TIMEOUT;if(selfStale&&rivalStale){pvpFinish(m,null,'양측 접속 종료',t);return true}if(!pvpEligible(d,rival)||rivalStale){pvpFinish(m,id,'상대 접속 종료',t);return true}if(selfStale){pvpFinish(m,rival,'상대 접속 종료',t);return true}if(t-m.seen[id]>=PVP_HEARTBEAT){m.seen[id]=t;changed=true}return pvpAdvanceBlocks(m,t)||changed}
function pvpStopHold(){if(pvpHoldDelay!==null)clearTimeout(pvpHoldDelay);if(pvpHoldRepeat!==null)clearInterval(pvpHoldRepeat);pvpHoldDelay=pvpHoldRepeat=null}
function openPvpLobby(game){let d=read(),u=currentUser(d);if(!u||!pvpEligible(d,u.id)||!['blocks','omok'].includes(game))return;if(blockIsActive()||omokIsActive()||numberIsActive()||spiderIsActive())return;stopBlockHold();stopOmokAI();blockSession=null;omokSession=null;pvpStopHold();let s=readPvp(),m=pvpActiveMatch(s,u.id),q=s.queue.find(x=>x.id===u.id);pvpGame=m?.game||q?.game||game;pvpMatchId=m?.id||null;pvpRequestedAt=q?.seen||0;pvpRenderKey='';page='pvpgame';closeModal();render();pvpTick()}
function pvpCurrent(s,id){let active=pvpActiveMatch(s,id);if(active){pvpMatchId=active.id;pvpGame=active.game;return active}if(!pvpMatchId&&pvpRequestedAt&&!s.queue.some(q=>q.id===id)){let finished=s.matches.findLast(m=>m.status==='finished'&&m.game===pvpGame&&m.created>=pvpRequestedAt&&m.players.includes(id));if(finished)pvpMatchId=finished.id}return pvpMatchId?s.matches.find(m=>m.id===pvpMatchId&&m.players.includes(id))||null:null}
function pvpKeyFor(s,id,m){let q=s.queue.find(x=>x.id===id);return m?m.id+'|'+m.status+'|'+(m.game==='omok'?m.omok.moves.length:0)+'|'+m.settled+'|'+JSON.stringify(m.playerNames||{}):'lobby|'+pvpGame+'|'+(q?.game||'')}
function pvpSync(s=readPvp()){if(page!=='pvpgame')return;let id=getSession(),m=pvpCurrent(s,id),key=pvpKeyFor(s,id,m);if(m?.status==='finished')pvpStopHold();if(modalOpen)return;if(key!==pvpRenderKey){render();return}if(m?.game==='blocks'&&m.status==='playing')paintPvpBlocks(m,id)}
function pvpResult(m,id){if(m.status!=='finished')return '';let won=m.winner===id,draw=!m.winner;return `<div class="pvp-result"><div><strong>${won?'승리!':draw?'무승부':'패배'}</strong><p>${E(m.reason)}</p></div><b>${won?(m.settled?'30코인':'정산 중'):'0코인'}</b></div>`}
function pvpPlayerStats(d,m,id){let other=pvpOther(m,id),a=m.boards[id],b=m.boards[other];return `<div class="pvp-versus"><div><span class="pvp-player-name" title="${E(pvpName(m,id))}">${E(pvpName(m,id))} (나)</span><strong id="pvp-my-lines">${a.lines} / 30줄</strong><small id="pvp-my-score">${coinFmt(a.score)}점</small></div><b>VS</b><div><span class="pvp-player-name" title="${E(pvpName(m,other))}">${E(pvpName(m,other))}</span><strong id="pvp-peer-lines">${b.lines} / 30줄</strong><small id="pvp-peer-score">${coinFmt(b.score)}점</small></div></div>`}
function paintPvpBlocks(m,id){let a=m.boards[id],b=m.boards[pvpOther(m,id)];for(let [elId,g] of [['pvp-block-board',a],['pvp-peer-board',b]]){let el=document.getElementById(elId);if(el){let frame=blockFrame(g);for(let i=0;i<frame.length;i++)if(el.children[i])el.children[i].className=frame[i]}}for(let [elId,value] of [['pvp-my-lines',a.lines+' / 30줄'],['pvp-peer-lines',b.lines+' / 30줄'],['pvp-my-score',coinFmt(a.score)+'점'],['pvp-peer-score',coinFmt(b.score)+'점'],['pvp-level',a.level]]){let el=document.getElementById(elId);if(el)el.textContent=value}for(let [elId,kind] of [['pvp-next',a.next],['pvp-hold',a.held]]){let el=document.getElementById(elId);if(el&&el.dataset.shape!==String(kind)){el.innerHTML=blockPreviewMarkup(kind);el.dataset.shape=String(kind)}}let h=document.getElementById('pvp-hold-button');if(h)h.disabled=a.holdUsed}
function pvpActions(m){return `<div class="block-actions">${m.status==='playing'?button('기권','pvp-quit','danger small','exit'):dailyGameButton('다시 매칭','pvp-join','primary small','spark','','pvp')+button('홈으로','nav','small','home','data-page="home"')}</div>`}
function pvpBlockScreen(d,u,m){let a=m.boards[u.id],b=m.boards[pvpOther(m,u.id)],playing=m.status==='playing';return `<div class="block-layout"><section class="panel block-play">${pvpPlayerStats(d,m,u.id)}<div class="pvp-block-previews"><div><span>레벨</span><strong id="pvp-level">${a.level}</strong></div><div><span>홀드</span><div class="block-next mini-next" id="pvp-hold">${blockHoldMarkup(a)}</div></div><div><span>다음</span><div class="block-next mini-next" id="pvp-next">${blockNextMarkup(a)}</div></div></div><div class="block-board-wrap"><div class="block-board" id="pvp-block-board" aria-label="내 블록 게임판">${blockFrame(a).map(cls=>`<i class="${cls}"></i>`).join('')}</div></div><div class="block-controls">${BLOCK_CONTROLS.map(([key,symbol,label])=>`<button class="block-control ${key==='drop'?'drop-control':''}" data-action="pvp-block-control" data-control="${key}" ${key==='hold'?'id="pvp-hold-button"':''} ${playing&&(key!=='hold'||!a.holdUsed)?'':'disabled'} aria-label="${label}"><span>${symbol}</span><small>${label}</small></button>`).join('')}</div>${pvpResult(m,u.id)}${pvpActions(m)}</section><aside class="block-info"><section class="panel pvp-peer-panel"><h2>상대 게임판</h2><div class="block-board pvp-mini-board" id="pvp-peer-board">${blockFrame(b).map(cls=>`<i class="${cls}"></i>`).join('')}</div></section><section class="panel"><h2>대결 규칙</h2><p class="subtitle">같은 블록 순서로 시작해 먼저 30줄을 지우거나 상대가 게임오버되면 승리해요. 대결 중에는 일시정지할 수 없어요.</p><p class="subtitle">승리 보상 30코인 · 패배와 무승부 0코인</p></section></aside></div>`}
function pvpOmokScreen(d,u,m){let g=m.omok,side=m.players.indexOf(u.id)+1,playing=m.status==='playing',message=playing?(g.turn===side?'내 차례':'상대 차례'):m.winner===u.id?'승리!':m.winner?'패배':'무승부';return `<div class="omok-layout"><section class="panel omok-play"><div class="omok-players"><div class="omok-player ${playing&&g.turn===side?'active-player':''}"><i class="omok-stone ${side===1?'black':'white'}"></i><div><strong class="pvp-player-name" title="${E(pvpName(m,u.id))}">${E(pvpName(m,u.id))} (나)</strong><small>${side===1?'흑돌':'백돌'}</small></div></div><div class="omok-turn" aria-live="polite"><strong>${message}</strong><small>${g.moves.length}수 진행</small></div><div class="omok-player ${playing&&g.turn!==side?'active-player':''}"><i class="omok-stone ${side===1?'white':'black'}"></i><div><strong class="pvp-player-name" title="${E(pvpName(m,pvpOther(m,u.id)))}">${E(pvpName(m,pvpOther(m,u.id)))}</strong><small>${side===1?'백돌':'흑돌'}</small></div></div></div><div class="omok-board-wrap"><div class="omok-board ${playing&&g.turn===side?'player-turn':''}" id="pvp-omok-board">${omokBoardMarkup(g,'pvp-omok-place',playing&&g.turn===side)}</div></div>${pvpResult(m,u.id)}${pvpActions(m)}</section><aside class="omok-info"><section class="panel"><h2>대결 규칙</h2><p class="subtitle">두 회원이 번갈아 돌을 두고 가로·세로·대각선 5개 이상을 먼저 연결하면 승리합니다. 금수는 적용하지 않아요.</p><p class="subtitle">승리 보상 30코인 · 패배와 무승부 0코인</p></section></aside></div>`}
function pvpGameScreen(d,u){let s=readPvp(),m=pvpCurrent(s,u.id),q=s.queue.find(x=>x.id===u.id);pvpRenderKey=pvpKeyFor(s,u.id,m);let game=MINI_GAMES.find(x=>x.id===pvpGame);return `<div class="block-game pvp-game"><div class="block-game-heading"><div class="row">${button('','nav','ghost small','arrow-left','data-page="home" aria-label="홈으로 돌아가기"')}<div><h1>${E(game.name)} 유저 대결</h1><p class="muted tiny">승리 시 30코인 · 1 대 1</p></div></div>${quotaHeading(d,u,'pvp')}${coinsPill(d,u.id)}</div>${m?(m.game==='blocks'?pvpBlockScreen(d,u,m):pvpOmokScreen(d,u,m)):`<section class="panel pvp-lobby"><div class="pvp-lobby-art">${miniGameArt(game)}</div><h2>${q?'상대를 기다리는 중':'유저 대결'}</h2><p class="muted">${q?'다른 승인 회원이 같은 게임의 대결을 신청하면 시작해요.':pvpGame==='blocks'?'같은 블록 순서로 30줄 달성에 도전하세요.':'다른 회원과 번갈아 돌을 두며 대결하세요.'}</p>${q?'<span class="queue-spin" aria-hidden="true"></span>':''}<div class="pvp-lobby-actions">${q?button('대기 취소','pvp-cancel','small','close'):dailyGameButton('대결 상대 찾기','pvp-join','primary','spark','','pvp')}${button('홈으로','nav','small','home','data-page="home"')}</div><p class="tiny muted">대결 중에는 서로의 가입 닉네임이 표시됩니다.</p></section>`}</div>`}

let composingChatInput=null;
function resizeChatInput(field){if(!field?.style)return;field.style.height='44px';if(field.value)field.style.height=Math.min(110,Math.max(44,field.scrollHeight))+'px'}
app.addEventListener('compositionstart',e=>{if(e.target.id==='message-input')composingChatInput=e.target});
app.addEventListener('compositionend',e=>{if(e.target===composingChatInput){composingChatInput=null;rememberChatDraft()}});
app.addEventListener('input',e=>{if(e.target.id==='member-search'){search=e.target.value;let d=read(),list=d.users.filter(u=>!u.demoBot&&(adminFilter==='all'||u.status===adminFilter)&&(`${u.nick} ${u.alias} ${u.appeal}`).toLowerCase().includes(search.toLowerCase()));document.getElementById('member-list').innerHTML=memberCards(list)}if(e.target.id==='message-input'){rememberChatDraft();typingDraft=e.target.value;resizeChatInput(e.target)}});
app.addEventListener('keydown',e=>{if(e.target.id==='message-input'&&e.key==='Enter'&&!e.shiftKey&&!e.isComposing&&e.keyCode!==229&&e.target!==composingChatInput){e.preventDefault();document.getElementById('message-form').requestSubmit()}});
document.addEventListener('change',e=>{if(e.target?.id==='chat-photo-file')selectedChatPhoto(e.target)});
document.addEventListener('input',e=>{if(e.target.id==='board-message'){const count=document.getElementById('board-char-count');if(count)count.textContent=e.target.value.length+' / 500'}});
document.addEventListener('input',e=>{const field=e.target,form=field.closest?.('#personal-theme-form');if(!form)return;if(field.dataset.colorRole&&hexOK(field.value)){let rgb=colorRGB(field.value),key=field.dataset.colorRole;for(const el of form.querySelectorAll('[data-rgb-role="'+key+'"]'))el.value=rgb[Number(el.dataset.channel)];}if(field.dataset.colorRole||field.dataset.rgbRole)updateThemePreview(form)});
function touchUiEvent(e){return e.pointerType==='touch'||window.matchMedia?.('(any-pointer: coarse)')?.matches===true}
function isEditableTarget(target){return !!target?.closest?.('input,textarea,select,[contenteditable="true"],[contenteditable="plaintext-only"]')}
function protectTouchUi(e){if(touchUiEvent(e)&&!isEditableTarget(e.target))e.preventDefault()}
document.addEventListener('contextmenu',protectTouchUi,{capture:true});
document.addEventListener('selectstart',protectTouchUi,{capture:true});
document.addEventListener('dragstart',protectTouchUi,{capture:true});
document.addEventListener('pointerdown',e=>{
 const card=e.target.closest?.('[data-swipe-card]');if(!card||page!=='swipe'||modalOpen||swipeBusy||swipeDrag||e.button>0||e.isPrimary===false)return;
 swipeDrag={id:e.pointerId,x:e.clientX,y:e.clientY,card,token:card.dataset.token};try{card.setPointerCapture?.(e.pointerId)}catch{}
});
document.addEventListener('pointermove',e=>{
 const s=swipeDrag;if(!s||s.id!==e.pointerId)return;
 const dx=e.clientX-s.x,dy=e.clientY-s.y;if(Math.abs(dx)<Math.abs(dy))return;
 s.card.style.transform=`translateX(${Math.max(-120,Math.min(120,dx))}px) rotate(${Math.max(-12,Math.min(12,dx/10))}deg)`;
 const stamp=s.card.querySelector('.swipe-stamp');if(stamp){stamp.textContent=dx>0?'좋아요 ♥':'패스';stamp.style.opacity=Math.min(1,Math.abs(dx)/65)}
});
function resetSwipeDrag(){const s=swipeDrag;swipeDrag=null;if(s){s.card.style.transform='';const stamp=s.card.querySelector('.swipe-stamp');if(stamp)stamp.style.opacity=0}return s}
document.addEventListener('pointerup',e=>{const s=swipeDrag;if(!s||s.id!==e.pointerId)return;resetSwipeDrag();const dx=e.clientX-s.x,dy=e.clientY-s.y;if(Math.abs(dx)>=50&&Math.abs(dx)>Math.abs(dy)*1.25)sendSwipeChoice(dx>0,s.token)});
document.addEventListener('pointercancel',e=>{if(swipeDrag?.id===e.pointerId)resetSwipeDrag()});
window.addEventListener('blur',resetSwipeDrag);
document.addEventListener('keydown',e=>{if(page==='swipe'&&!modalOpen&&!e.repeat&&!e.isComposing&&!['INPUT','TEXTAREA','SELECT'].includes(e.target?.tagName)&&['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();sendSwipeChoice(e.key==='ArrowRight')}});
document.addEventListener('pointerdown',spiderPointerDown);
document.addEventListener('pointermove',spiderPointerMove);
document.addEventListener('pointerup',spiderPointerUp);
document.addEventListener('pointercancel',spiderPointerCancel);
document.addEventListener('lostpointercapture',spiderPointerCancel);
function beginNumberTouch(e){
 if(page!=='numbergame'||modalOpen||e.touches?.length!==1){numberTouchGuard=null;return}
 const touch=e.touches[0];numberTouchGuard={id:touch.identifier,startY:touch.clientY,board:!!e.target?.closest?.('.number-board-wrap')};
}
function protectNumberTouch(e){
 if(!numberTouchGuard||page!=='numbergame'||modalOpen||e.touches?.length!==1||!e.cancelable)return;
 const t=e.touches[0];if(t.identifier!==numberTouchGuard.id)return;
 const atTop=Math.max(window.scrollY||0,document.documentElement?.scrollTop||0,document.body?.scrollTop||0)<=0;
 if(numberTouchGuard.board||atTop&&t.clientY>numberTouchGuard.startY)e.preventDefault();
}
function endNumberTouch(){numberTouchGuard=null}
document.addEventListener('touchstart',beginNumberTouch,{passive:true,capture:true});
document.addEventListener('touchmove',protectNumberTouch,{passive:false,capture:true});
document.addEventListener('touchend',endNumberTouch,{passive:true,capture:true});
document.addEventListener('touchcancel',endNumberTouch,{passive:true,capture:true});
document.addEventListener('pointerdown',e=>{let board=e.target.closest?.('.number-board-wrap');if(!board||page!=='numbergame'||numberSession?.status!=='playing'||modalOpen||e.button>0||e.isPrimary===false||numberSwipe)return;numberSwipe={id:e.pointerId,x:e.clientX,y:e.clientY,roundId:numberSession.roundId};try{board.setPointerCapture?.(e.pointerId)}catch{}});
document.addEventListener('pointerup',e=>{let s=numberSwipe;if(!s||s.id!==e.pointerId)return;numberSwipe=null;if(page!=='numbergame'||numberSession?.status!=='playing'||numberSession.roundId!==s.roundId||modalOpen)return;let dx=e.clientX-s.x,dy=e.clientY-s.y;if(Math.max(Math.abs(dx),Math.abs(dy))<20)return;numberMove(Math.abs(dx)>Math.abs(dy)?(dx<0?'left':'right'):(dy<0?'up':'down'))});
document.addEventListener('pointercancel',e=>{if(numberSwipe?.id===e.pointerId)numberSwipe=null});
document.addEventListener('lostpointercapture',e=>{if(numberSwipe?.id===e.pointerId)numberSwipe=null});
document.addEventListener('keydown',e=>{if(page!=='numbergame'||!numberSession||modalOpen||e.isComposing||['INPUT','TEXTAREA','SELECT'].includes(e.target?.tagName))return;let key=e.key.toLowerCase(),direction=({arrowleft:'left',arrowright:'right',arrowup:'up',arrowdown:'down',a:'left',d:'right',w:'up',s:'down'})[key];if(direction&&numberSession.status==='playing'){e.preventDefault();numberMove(direction)}else if((key==='p'||key==='escape')&&numberIsActive()&&!e.repeat){e.preventDefault();toggleNumberPause()}});
document.addEventListener('pointerdown',e=>{let b=e.target.closest?.('[data-action="pvp-block-control"]');if(!b||b.disabled||page!=='pvpgame'||e.button>0)return;e.preventDefault();pvpStopHold();let a=b.dataset.control;if(pvpBlockAction(a)&&['left','right','down'].includes(a)){pvpHoldDelay=setTimeout(()=>{pvpHoldRepeat=setInterval(()=>{if(!pvpBlockAction(a))pvpStopHold()},a==='down'?80:100)},180)}});
document.addEventListener('pointerup',pvpStopHold);document.addEventListener('pointercancel',pvpStopHold);
document.addEventListener('keydown',e=>{if(page!=='pvpgame'||pvpGame!=='blocks'||modalOpen||e.isComposing||['INPUT','TEXTAREA','SELECT'].includes(e.target?.tagName))return;let a=({ArrowLeft:'left',ArrowRight:'right',ArrowUp:'rotate',ArrowDown:'down',Shift:'hold',' ':'drop'})[e.key];if(a&&pvpActiveMatch(readPvp(),getSession())){e.preventDefault();if(!['drop','hold'].includes(a)||!e.repeat)pvpBlockAction(a)}});
document.addEventListener('pointerdown',e=>{let b=e.target.closest?.('[data-action="block-control"]');if(!b||b.disabled||page!=='blockgame'||e.button>0)return;e.preventDefault();stopBlockHold();let action=b.dataset.control;let moved=blockAction(action);if(moved&&['left','right','down'].includes(action)){blockHoldDelay=setTimeout(()=>{blockHoldRepeat=setInterval(()=>{if(!blockAction(action))stopBlockHold()},action==='down'?65:90)},180)}});
document.addEventListener('pointerup',stopBlockHold);document.addEventListener('pointercancel',stopBlockHold);window.addEventListener('blur',stopBlockHold);
document.addEventListener('keydown',e=>{if(page!=='blockgame'||!blockSession||modalOpen||e.isComposing||['INPUT','TEXTAREA','SELECT'].includes(e.target?.tagName))return;let action=({ArrowLeft:'left',ArrowRight:'right',ArrowUp:'rotate',ArrowDown:'down',Shift:'hold',' ':'drop'})[e.key];if(action&&blockSession.status==='playing'){e.preventDefault();if(!['drop','hold'].includes(action)||!e.repeat)blockAction(action)}else if((e.key.toLowerCase()==='p'||e.key==='Escape')&&blockIsActive()&&!e.repeat){e.preventDefault();toggleBlockPause()}});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&modalOpen){if(swipeNotice)respondSwipeNotice(false);else closeModal()}else if(e.key==='Escape'&&chatMenuRoomId){e.preventDefault();setChatMenu(null,true)}});
document.addEventListener('click',e=>{if(chatMenuRoomId&&!e.target.closest('.chat-menu'))setChatMenu(null);let b=e.target.closest('[data-action]');if(!b||b.disabled)return;let a=b.dataset.action;if(a==='chat-menu-toggle'){toggleChatMenu(b);return}if(b.closest('.chat-menu-panel'))setChatMenu(null);if(liveHandleClick(a,b))return;if((a==='spider-card'||a==='spider-column')&&Date.now()<spiderClickUntil)return;if(a==='modal-bg'){if(e.target===b){if(swipeNotice)respondSwipeNotice(false);else{closeModal();render()}}return}let d=read();if(clean(d))write(d);let u=currentUser(d),r=u&&currentChat(d,u.id),id=b.dataset.id,target=user(d,id);switch(a){case 'auth-login':case 'auth-signup':case 'auth-master':authTab=a.split('-')[1];render();break;case 'demo-a':case 'demo-b':{const demoId=a==='demo-a'?'sample1':'sample2';if(!user(d,demoId))return toast('체험 계정이 삭제되었어요. 데이터를 초기화해 주세요.');enter(demoId);break;}case 'demo-master':enter('master');break;case 'logout':finalizeBeforeAccountChange();setSession(null);authTab='login';page='home';closeModal();render();break;case 'nav':navTo(b.dataset.page);break;case 'chat-peer-profile':if(u&&page==='chat')showPeerProfile(d,u,r);break;case 'chat-rooms':if(u)chatRoomList(d,u);break;case 'chat-switch':if(u)switchChatRoom(d,u,b.dataset.roomId);break;case 'modal-close':closeModal();if(u)maybeSaturdayPrompt(d,u);break;case 'preview-settings':settings(d);break;case 'set-day':d.dayMode=b.dataset.mode;write(d);render();settings(d);break;case 'advance':d.clockOffset+=Number(b.dataset.hours)*H;clean(d);write(d);render();settings(d);toast('테스트 시간을 변경했어요.');break;case 'reset-clock':d.clockOffset=0;write(d);render();settings(d);break;case 'reset-demo':ask('데모 초기화','모든 가입자·대화·저장 및 테스트 시간을 초기 상태로 되돌립니다.','초기화','reset-demo-confirm');break;case 'reset-demo-confirm':stopBlockHold();blockSession=null;numberSession=null;numberSwipe=null;spiderSession=null;spiderDrag=null;stopOmokAI();omokSession=null;pvpStopHold();pvpMatchId=null;writePvp({queue:[],matches:[]});write(initial());setSession(null);page='home';authTab='login';closeModal();render();toast('초기화했어요.');break;case 'saturday-answer':if(u)questionPrompt(d,u,true);break;
case 'saturday-question-confirm':if(isMaster())saveSaturdayQuestion(d,questionDraft);break;
case 'mini-select':if(u)selectMiniGame(d,u,b.dataset.game);break;
case 'pvp-open':openPvpLobby(b.dataset.game);break;
case 'pvp-join':pvpJoin();break;
case 'pvp-cancel':pvpCancel();break;
case 'pvp-quit':pvpExitConfirm('home');break;
case 'pvp-leave-confirm':pvpExit(b.dataset.page||'home');break;
case 'pvp-block-control':if(!e.detail)pvpBlockAction(b.dataset.control);break;
case 'pvp-omok-place':pvpOmokAction(Number(b.dataset.row),Number(b.dataset.col));break;
case 'omok-start':startOmokRound();break;
case 'omok-difficulty':omokSetDifficulty(Number(b.dataset.level));break;
case 'omok-place':omokPlayerMove(Number(b.dataset.row),Number(b.dataset.col));break;
case 'omok-pause':toggleOmokPause();break;
case 'omok-finish':omokEndConfirm();break;
case 'omok-finish-confirm':finishOmokRound();break;
case 'omok-nav-confirm':finishOmokRound('직접 종료',false);closeModal();navTo(b.dataset.page);break;
case 'spider-start':startSpiderRound();break;
case 'spider-difficulty':spiderSetDifficulty(Number(b.dataset.level));break;
case 'spider-card':spiderTap(Number(b.dataset.col),Number(b.dataset.index));break;
case 'spider-column':spiderTap(Number(b.dataset.col));break;
case 'spider-deal':spiderDeal();break;
case 'spider-undo':spiderUndoAction();break;
case 'spider-hint':spiderHintAction();break;
case 'spider-pause':toggleSpiderPause();break;
case 'spider-finish':spiderEndConfirm();break;
case 'spider-finish-confirm':finishSpiderRound();break;
case 'spider-nav-confirm':finishSpiderRound('직접 종료',false);closeModal();navTo(b.dataset.page);break;
case 'number-start':startNumberRound();break;
case 'number-pause':toggleNumberPause();break;
case 'number-finish':numberEndConfirm();break;
case 'number-finish-confirm':finishNumberRound('직접 종료 및 정산');break;
case 'number-nav-confirm':finishNumberRound('직접 종료 및 정산',false);closeModal();navTo(b.dataset.page);break;
case 'block-start':startBlockRound();break;
case 'block-pause':toggleBlockPause();break;
case 'block-finish':blockEndConfirm();break;
case 'block-finish-confirm':finishBlockRound('직접 종료 및 정산');break;
case 'block-nav-confirm':finishBlockRound('직접 종료 및 정산',false);closeModal();navTo(b.dataset.page);break;
case 'block-control':if(!e.detail)blockAction(b.dataset.control);break;
case 'coin-shop':if(u?.status==='approved')openCoinShop();break;
case 'gift-inventory':if(u?.status==='approved'){giftView='inventory';page='gifts';closeModal();render()}break;
case 'coin-buy':if(u)purchaseDialog(d,u,b.dataset.type);break;
case 'coin-buy-confirm':if(u)finishCoinPurchase(d,u,b.dataset.type,Number(b.dataset.price));break;
case 'coin-test-credit':if(u?.status==='approved'&&coinChange(d,u.id,1000,'미리보기 테스트 지급')){write(d);render();settings(d);toast('테스트 코인 1,000개를 받았어요.')}break;
case 'gift-use-theme':if(u)themeEditor(d,u);break;case 'gift-use-font':if(u)fontEditor(d,u);break;case 'theme-default':{let f=document.getElementById('personal-theme-form');if(f)setThemeDraft(f,DEFAULT_THEME);break;}case 'gift-grant':if(isMaster())giftGrantDialog(d,target);break;
case 'gift-use-designated':if(u?.status==='approved')designatedPicker(d,u);break;
case 'gift-designated-pick':if(u?.status==='approved'&&target)designatedConfirm(d,u,target);break;
case 'gift-designated-confirm':if(u?.status==='approved'&&target)finishDesignation(d,u,target);break;
case 'gift-use-priority':if(u?.status==='approved'&&normalizePosition(u.position)&&countGift(d,u.id,'priority')>0&&!active(d,u.id)&&!pendingPriority(d,u.id)&&saturdayEligible(d,u.id))ask('우선 매칭권 사용','아이템 1개를 사용해 마스터에게 우선 매칭을 요청합니다. 마스터가 신규 매칭 운영 시간 외에도 먼저 연결할 수 있어요.','요청하기','gift-priority-confirm');break;
case 'gift-priority-confirm':if(u?.status==='approved')requestPriority(d,u);break;
case 'priority-pick':if(isMaster())priorityPicker(d,id);break;
case 'priority-pair':if(isMaster())priorityConfirm(d,b.dataset.request,id);break;
case 'priority-pair-confirm':if(isMaster())finishPriority(d,b.dataset.request,id);break;
case 'priority-cancel':{let q=d.priorityRequests.find(x=>x.id===id&&x.status==='pending');if(q&&(isMaster()||u?.id===q.userId))ask('우선 매칭 요청 취소','요청을 취소하고 사용한 우선 매칭권 1개를 회원에게 돌려줍니다.','요청 취소','priority-cancel-confirm',`data-id="${id}"`);break;}
case 'priority-cancel-confirm':cancelPriority(d,id,u);break;
case 'match':match(d,u);break;case 'demo-match':match(d,u,true);break;case 'cancel-match':if(u){d.queue=d.queue.filter(x=>x!==u.id);write(d);render();toast('매칭 대기를 취소했어요.')}break;case 'reveal':if(r&&canRequestIdentity(d,r,u.id))ask('정체 확인하기 티켓 사용','티켓 1개를 사용하여 상대에게 정체 확인을 요청합니다. 상대가 동의하면 나에게만 상대의 가입 닉네임이 공개돼요. 거절하거나 대화가 끝날 때까지 미응답이면 티켓이 반환됩니다.','티켓 사용','reveal-confirm',`data-room-id="${E(r.id)}"`);break;
case 'reveal-confirm':if(requestIdentity(d,r,u?.id)){write(d);closeModal();render();if(r.pair.includes('bot'))botLater(r.id,'reveal');toast('정체 확인 요청을 보냈어요.')}else{closeModal();render();toast('티켓이 부족하거나 이미 요청했어요.')}break;
case 'reveal-accept':if(acceptReveal(d,r,u?.id)){write(d);render();toast('요청자에게 내 가입 닉네임을 공개했어요.')}break;
case 'reveal-decline':if(declineIdentity(d,r,u?.id)){write(d);render();toast('정체 확인 요청을 거절했어요.')}break;
case 'extend':if(r&&canRequestExtension(d,r,u.id))ask('대화 연장권 사용','연장권 1개를 사용하여 대화 연장을 요청합니다. 상대가 동의하면 매칭 시작부터 총 48시간 대화할 수 있어요. 거절하거나 대화가 끝날 때까지 미응답이면 연장권이 반환됩니다.','연장권 사용','extend-confirm',`data-room-id="${E(r.id)}"`);break;
case 'extend-confirm':if(canRequestExtension(d,r,u?.id)&&extendRoom(d,r,u.id)){write(d);closeModal();render();if(r.pair.includes('bot'))botLater(r.id,'extend');toast('대화 연장 요청을 보냈어요.')}else{closeModal();render();toast('연장권이 부족하거나 이미 요청했어요.')}break;
case 'extend-accept':if(r&&pendingExtension(r)?.requester!==u?.id&&pendingExtension(r)&&extendRoom(d,r,u.id)){write(d);render();toast('두 사람의 대화가 48시간으로 연장됐어요.')}break;
case 'extend-decline':if(declineExtension(d,r,u?.id)){write(d);render();toast('대화 연장 요청을 거절했어요.')}break;
case 'leave':if(r)ask('대화방 나가기','이 대화방만 양쪽에서 종료돼요. 다른 대화방은 유지되며 종료된 대화는 12시간 동안 확인할 수 있어요.','대화 종료','leave-confirm',`data-room-id="${E(r.id)}"`);break;case 'leave-confirm':if(r){endRoom(d,r,now(d),'나가기');write(d);historyTab='recent';navTo('history');toast('대화가 종료됐어요.')}break;case 'history-recent':historyTab='recent';render();break;case 'history-saved':historyTab='saved';render();break;case 'read-room':if(u)readRoom(d,u,id,b.dataset.saved==='true');break;case 'save-room':if(u)saveRoom(d,u,id);break;case 'unsave':ask('저장 대화 삭제','내 보관함에서 해당 대화를 삭제할까요?','삭제','unsave-confirm',`data-id="${id}"`);break;case 'unsave-confirm':if(u){d.saves[u.id]=(d.saves[u.id]||[]).filter(x=>x.id!==id);write(d);closeModal();render();toast('저장한 대화를 삭제했어요.')}break;case 'filter-members':if(isMaster()){adminFilter=b.dataset.filter;render()}break;case 'approve':case 'alias':if(isMaster()&&target)aliasDialog(target,a==='approve');break;case 'reset-password':if(isMaster()&&target)passwordDialog(target,true);break;case 'change-password':if(u)passwordDialog(u,false);break;case 'delete-member':if(isMaster()&&target)ask('회원 탈퇴 처리',`${target.nick} 계정을 삭제하고 현재 대화가 있으면 종료합니다. 기존 매칭 로그는 유지됩니다.`, '탈퇴 처리','delete-confirm',`data-id="${id}"`);break;case 'delete-confirm':if(isMaster()&&target){let ar=active(d,id);if(ar)endRoom(d,ar,now(d),'회원 탈퇴');d.users=d.users.filter(x=>x.id!==id);d.queue=d.queue.filter(x=>x!==id);delete d.saves[id];delete d.gifts[id];delete d.coins[id];for(const responses of Object.values(d.saturdayAnswers)){delete responses[id]}for(const request of d.priorityRequests){if(request.userId===id&&request.status==='pending'){request.status='cancelled';request.resolvedAt=now(d);request.reason='회원 탈퇴'}}write(d);closeModal();render();toast('회원 탈퇴 처리를 완료했어요.')}break}});
// Production transport: the browser renders scoped state; only the server mutates accounts, rooms, rewards and game boards.
let puzzleRound=null,puzzleSelected=-1,puzzleFlag=false,puzzleMemo=false,mineCompact=false,mineHold=null,mineSuppress=null;
const puzzlePage=game=>game==='mines'?'minesgame':'sudokugame';
const isPuzzleGame=game=>game==='mines'||game==='sudoku';
function puzzleGameAtPage(){return page==='minesgame'?'mines':page==='sudokugame'?'sudoku':null}
function puzzleState(game){return liveSoloState?.game===game?liveSoloState.g:null}
function resetPuzzleUI(){puzzleRound=null;puzzleSelected=-1;puzzleFlag=false;puzzleMemo=false;mineCompact=false;mineHold=null;mineSuppress=null}
function openPuzzleGame(d,u,game){if(u?.status!=='approved')return;resetPuzzleUI();page=puzzlePage(game);closeModal();render()}
function sudokuConflicts(g,index){let n=g.board[index];if(!n)return false;let row=Math.floor(index/9),col=index%9;return g.board.some((v,i)=>i!==index&&v===n&&(Math.floor(i/9)===row||i%9===col||Math.floor(i/27)===Math.floor(index/27)&&Math.floor(i%9/3)===Math.floor(col/3)))}
function puzzleScreen(d,u,game){
 const meta=MINI_GAMES.find(x=>x.id===game),g=puzzleState(game),mines=game==='mines',remaining=dailyRemaining(d,u.id,'solo'),playing=g&&['playing','paused'].includes(g.status),level=g&&DIFFICULTY_REWARDS.find(x=>x[0]===g.difficulty);
 if(g&&puzzleRound!==g.roundId){resetPuzzleUI();puzzleRound=g.roundId}
 let rules=mines?'숫자는 주변 8칸의 지뢰 개수예요. 첫 칸과 주변은 안전하며, 안전한 칸을 모두 열면 승리합니다. 닫힌 칸은 짧게 터치해 열고, 길게 눌러 깃발을 꽂거나 해제해요. 깃발은 직접 표시해야 해요. 숫자 칸을 터치하면 주변에 직접 표시한 깃발 수가 숫자와 같을 때만 나머지 칸을 열어요. 잘못된 깃발은 지뢰를 열 수 있어요. PC는 우클릭으로 깃발을 꽂을 수 있어요.':'가로·세로·3×3 영역에 1~9가 한 번씩 들어가도록 채우세요. 고정 숫자는 수정할 수 없어요. 메모 모드와 지우개를 사용할 수 있습니다.';
 const head='<div class="block-game-heading"><div class="row">'+button('','nav','ghost small','arrow-left','data-page="home" aria-label="홈으로 돌아가기"')+'<div><h1>'+meta.name+'</h1><p class="muted tiny">'+(level&&playing?level[1]+' · 클리어 '+level[2]+'코인':meta.kind)+'</p></div></div>'+quotaHeading(d,u,'solo')+coinsPill(d,u.id)+'</div>';
 const choices='<div class="puzzle-entry panel"><h2>난이도 선택</h2><p class="muted">'+rules+'</p><div class="puzzle-levels">'+DIFFICULTY_REWARDS.map(([n,label,coins],i)=>'<button class="puzzle-level" data-action="puzzle-start" data-game="'+game+'" data-level="'+n+'" '+(remaining?'':'disabled')+'><strong>'+label+'</strong><span>'+(mines?['9×9 · 지뢰 10개','12×12 · 지뢰 24개','16×16 · 지뢰 40개'][i]:['9×9 · 기본 문제','9×9 · 중급 문제','9×9 · 고급 문제'][i])+'</span><b>+'+coins+' 코인</b></button>').join('')+'</div><p class="tiny muted">'+(remaining?'클리어했을 때 보상이 지급돼요.':'오늘 혼자 하기 횟수를 모두 사용했어요.')+'</p></div>';
 if(!playing){let result=g?.status==='finished'?'<div class="panel puzzle-result"><h2>'+(g.won?'클리어!':'게임 종료')+'</h2><p>'+E(g.reason||'')+'</p><strong>+'+Number(g.settlement?.coins||0)+' 코인</strong></div>':'';let board=mines&&g?.lost?mineBoard(g,true):'';return '<div class="block-game puzzle-game'+(mines?' mines-game':'')+'">'+head+result+board+choices+'</div>'}
 let stats=mines?'<div class="puzzle-stat"><span>남은 깃발</span><strong>'+(g.mineCount-g.flags)+'</strong></div><div class="puzzle-stat"><span>안전한 칸</span><strong>'+g.revealed+' / '+(g.cells.length-g.mineCount)+'</strong></div>':'<div class="puzzle-stat"><span>채운 칸</span><strong>'+g.board.filter(Boolean).length+' / 81</strong></div><div class="puzzle-stat"><span>기본 숫자</span><strong>'+g.clues+'</strong></div>';
 let controls=mines?'<div class="puzzle-controls">'+button('칸 열기','puzzle-mode',puzzleFlag?'':'primary','','data-mode="open" aria-pressed="'+!puzzleFlag+'"')+button('⚑ 깃발','puzzle-mode',puzzleFlag?'primary':'','','data-mode="flag" aria-pressed="'+puzzleFlag+'"')+'</div>':sudokuControls(g);
 return '<div class="block-game puzzle-game'+(mines?' mines-game':'')+'">'+head+'<section class="panel puzzle-play"><div class="puzzle-stats">'+stats+'</div>'+(g.status==='paused'?'<div class="puzzle-result"><h2>일시정지</h2>'+button('계속하기','puzzle-resume','primary full')+'</div>':(mines?controls+mineBoard(g,false):sudokuBoard(g)+controls))+'<div class="row puzzle-footer">'+button('게임 종료','puzzle-finish','ghost small')+'<span class="tiny muted">'+(mines?'짧게 열기 · 길게 깃발 · 깃발 수 일치 시 숫자 터치':'숫자 키 / 방향키 사용 가능')+'</span></div></section></div>'
}
function captureMineScroll(){let el=document.getElementById('mine-board-scroll');return el?{round:el.dataset.round,layout:el.dataset.layout,left:el.scrollLeft,top:el.scrollTop}:null}
function restoreMineScroll(old){let el=document.getElementById('mine-board-scroll');if(old&&el&&el.dataset.round===old.round&&el.dataset.layout===old.layout){el.scrollLeft=old.left;el.scrollTop=old.top}}
function mineBoard(g,finished){
 let layout=mineCompact?'fit':'large';
 const toolbar='<div class="mine-view-bar"><span>게임판 크기</span><div class="mine-view-options">'+button('큰 칸','mine-view',mineCompact?'small':'primary small','','data-layout="large" aria-pressed="'+!mineCompact+'"')+button('전체 보기','mine-view',mineCompact?'primary small':'small','','data-layout="fit" aria-pressed="'+mineCompact+'"')+'</div></div>';
 return '<div class="mine-zone">'+toolbar+(!mineCompact?'<p class="muted tiny mine-scroll-hint">게임판을 밀어서 이동할 수 있어요.</p>':'')+'<div id="mine-board-scroll" class="mine-board-scroll" data-round="'+E(g.roundId)+'" data-layout="'+layout+'" tabindex="0" role="region" aria-label="지뢰찾기 게임판 이동"><div class="mine-board mine-layout-'+layout+'" style="--mine-size:'+g.size+';--mine-min-width:'+(g.size*42+8)+'px;--mine-max-width:'+Math.max(490,g.size*44+8)+'px" role="group" aria-label="지뢰찾기 게임판">'+g.cells.map((cell,i)=>{let type=typeof cell==='number'?'open':cell,display=typeof cell==='number'?(cell||''):cell==='flag'?'⚑':cell==='mine'||cell==='hit'?'✹':cell==='wrong-flag'?'×':'',label=(Math.floor(i/g.size)+1)+'행 '+(i%g.size+1)+'열 '+(typeof cell==='number'?'주변 지뢰 '+cell+'개'+(cell?' · 주변 깃발 수 일치 시 열기':''):cell==='flag'?'깃발':cell==='hidden'?'닫힌 칸':cell==='wrong-flag'?'잘못된 깃발':'지뢰');return '<button class="mine-cell mine-'+type+'" data-action="mine-cell" data-cell="'+i+'" aria-label="'+label+'" '+(finished||cell===0?'disabled':'')+'>'+display+'</button>'}).join('')+'</div></div></div>'}
function sudokuBoard(g){return '<div class="sudoku-board" role="group" aria-label="스도쿠 게임판">'+g.board.map((n,i)=>{let classes=['sudoku-cell',g.puzzle[i]?'given':'',puzzleSelected===i?'selected':'',sudokuConflicts(g,i)?'conflict':'',i%9===2||i%9===5?'box-right':'',Math.floor(i/9)===2||Math.floor(i/9)===5?'box-bottom':''].filter(Boolean).join(' '),notes=g.notes[i]||[];return '<button class="'+classes+'" data-action="sudoku-cell" data-cell="'+i+'" aria-label="'+(Math.floor(i/9)+1)+'행 '+(i%9+1)+'열 '+(n||'빈칸')+(g.puzzle[i]?' 고정':'')+'" aria-pressed="'+(puzzleSelected===i)+'">'+(n||'<span class="sudoku-notes">'+Array.from({length:9},(_,j)=>'<i>'+(notes.includes(j+1)?j+1:'')+'</i>').join('')+'</span>')+'</button>'}).join('')+'</div>'}
function sudokuControls(g){let disabled=puzzleSelected<0||!!g.puzzle[puzzleSelected];return '<div class="sudoku-pad">'+Array.from({length:9},(_,i)=>button(String(i+1),'sudoku-number','', '', 'data-value="'+(i+1)+'" '+(disabled?'disabled':''))).join('')+'</div><div class="puzzle-controls">'+button('지우기','sudoku-number','ghost','','data-value="0" '+(disabled?'disabled':''))+button('메모 '+(puzzleMemo?'ON':'OFF'),'puzzle-mode',puzzleMemo?'primary':'','','data-mode="memo" aria-pressed="'+puzzleMemo+'"')+'</div>'}
function puzzleMove(game,action,index,value){if(livePending||modalOpen||puzzleState(game)?.status!=='playing')return;return liveSoloAction(game,action,{index,...(value===undefined?{}:{value})},true)}
function sudokuInput(value){let g=puzzleState('sudoku');if(!g||puzzleSelected<0||g.puzzle[puzzleSelected]||puzzleMemo&&value&&g.board[puzzleSelected])return;return puzzleMove('sudoku',puzzleMemo&&value&&g.board[puzzleSelected]===0?'note':'set',puzzleSelected,value)}
function mineCanChord(g,index){
 const count=g.cells[index];if(typeof count!=='number'||count<=0)return false;
 let row=Math.floor(index/g.size),col=index%g.size,flags=0,hidden=0;
 for(let dr=-1;dr<=1;dr++)for(let dc=-1;dc<=1;dc++){
  if(!(dr||dc)||row+dr<0||row+dr>=g.size||col+dc<0||col+dc>=g.size)continue;
  let cell=g.cells[(row+dr)*g.size+col+dc];if(cell==='flag')flags++;else if(cell==='hidden')hidden++;
 }
 return flags===count&&hidden>0
}
function puzzleHandleClick(a,b){
 const game=puzzleGameAtPage();
 if(!game)return false;
 if(a==='puzzle-start'){resetPuzzleUI();liveSoloStart(game,Number(b.dataset.level));return true}
 if(a==='mine-view'&&game==='mines'){if(['large','fit'].includes(b.dataset.layout)){mineCompact=b.dataset.layout==='fit';render()}return true}
 if(a==='puzzle-mode'){if(b.dataset.mode==='memo')puzzleMemo=!puzzleMemo;else puzzleFlag=b.dataset.mode==='flag';render();return true}
 if(a==='mine-cell'){const g=puzzleState('mines'),index=Number(b.dataset.cell),cell=g?.cells[index];
  if(mineSuppress&&mineSuppress.round===g?.roundId&&mineSuppress.index===index&&Date.now()<mineSuppress.until){mineSuppress=null;return true}
  if(typeof cell==='number'){if(mineCanChord(g,index))puzzleMove('mines','chord',index)}
  else if(puzzleFlag||cell==='hidden')puzzleMove('mines',puzzleFlag?'flag':'open',index);
  return true}
 if(a==='sudoku-cell'){puzzleSelected=Number(b.dataset.cell);render();return true}
 if(a==='sudoku-number'){sudokuInput(Number(b.dataset.value));return true}
 if(a==='puzzle-resume'){liveSoloAction(game,'pause',{},true);return true}
 if(a==='puzzle-finish'){ask('게임을 종료할까요?','클리어하지 않으면 코인이 지급되지 않아요.','게임 종료',game+'-finish-confirm');return true}
 return false
}
// Mobile hold is committed on release; horizontal/vertical scrolling and
// cancelled pointers never trigger a flag. Suppress the synthetic click.
document.addEventListener('pointerdown',e=>{
 if(page!=='minesgame'||modalOpen||!['touch','pen'].includes(e.pointerType)||e.isPrimary===false)return;
 const b=e.target?.closest?.('.mine-cell'),g=puzzleState('mines'),index=Number(b?.dataset.cell);
 if(!b||b.disabled||g?.status!=='playing')return;
 mineSuppress=null;mineHold={id:e.pointerId,index,round:g.roundId,x:e.clientX,y:e.clientY,started:Date.now(),moved:false};
});
document.addEventListener('pointermove',e=>{if(mineHold?.id===e.pointerId&&Math.hypot(e.clientX-mineHold.x,e.clientY-mineHold.y)>10)mineHold.moved=true});
document.addEventListener('pointercancel',e=>{if(mineHold?.id===e.pointerId)mineHold=null});
document.addEventListener('pointerup',e=>{
 const hold=mineHold;if(!hold||hold.id!==e.pointerId)return;mineHold=null;
 const g=puzzleState('mines');if(page!=='minesgame'||g?.roundId!==hold.round)return;
 const moved=hold.moved||Math.hypot(e.clientX-hold.x,e.clientY-hold.y)>10;
 if(moved||Date.now()-hold.started>=380){
  mineSuppress={round:hold.round,index:hold.index,until:Date.now()+800};
  if(!moved&&['hidden','flag'].includes(g.cells[hold.index]))puzzleMove('mines','flag',hold.index)
 }
});
document.addEventListener('contextmenu',e=>{if(page!=='minesgame')return;const b=e.target?.closest?.('.mine-cell');if(!b||b.disabled)return;e.preventDefault();if(e.pointerType==='mouse'||(e.pointerType!=='touch'&&e.pointerType!=='pen'&&!touchUiEvent(e))){const index=Number(b.dataset.cell),g=puzzleState('mines');if(['hidden','flag'].includes(g?.cells[index]))puzzleMove('mines','flag',index)}});

document.addEventListener('keydown',e=>{if(page!=='sudokugame'||modalOpen||e.isComposing||['INPUT','TEXTAREA','SELECT'].includes(e.target?.tagName)||puzzleState('sudoku')?.status!=='playing')return;let key=e.key;if(/^[0-9]$/.test(key)||key==='Backspace'||key==='Delete'){e.preventDefault();sudokuInput(/^\d$/.test(key)?Number(key):0);return}let delta={ArrowLeft:-1,ArrowRight:1,ArrowUp:-9,ArrowDown:9}[key];if(delta!==undefined){e.preventDefault();puzzleSelected=puzzleSelected<0?0:Math.min(80,Math.max(0,puzzleSelected+delta));render()}else if(key.toLowerCase()==='n'){e.preventDefault();puzzleMemo=!puzzleMemo;render()}});

let liveGate='',liveRevision=-1,liveSoloState=null,livePending=0,liveChain=Promise.resolve(),livePollBusy=false,liveConnected=false,liveTimer=null;
function liveStatus(ok){liveConnected=ok;const el=document.getElementById('live-connection');if(el)el.hidden=ok}
function liveResetGames(){resetPuzzleUI();stopBlockHold();pvpStopHold();stopOmokAI();blockSession=numberSession=spiderSession=omokSession=null;numberSwipe=null;numberTouchGuard=null;spiderDrag=null;pvpMatchId=null;pvpRequestedAt=0}
function liveApply(data,force=false){if(!data.state)return;let oldId=liveId,oldData=liveState,oldSolo=liveSoloState,oldPvp=livePvp;liveId=data.id||null;liveRevision=data.revision;liveState=data.state;livePvp=data.pvp||{queue:[],matches:[]};liveSoloState=data.solo||null;
 if(oldId!==liveId){reportNoticeSeen.clear();reportViewBusy=false;liveResetGames();boardLimit=20;adminLogType='swipe';page='home';authTab='login';giftView='inventory';typingDraft='';chatDrafts.clear();selectedChatId=null;chatMenuRoomId=null;const old=document.getElementById('message-input');if(old)old.value='';shownSaturdayPrompt='';swipeNoticeShown='';closeModal();force=true}
 if(data.goto){page=data.goto;if(page==='history')historyTab='recent';if(page==='gifts')giftView='inventory';force=true}
 if(liveId&&liveId!=='master'){
  if(oldId===liveId&&user(oldData,liveId)?.status==='pending'&&user(liveState,liveId)?.status==='approved'){
   if(page==='home'||page==='swipe'){closeModal();force=true}
   if(swipeOpenNow(liveState))toast('가입 승인이 완료됐어요. 지금 진행 중인 스와이핑 이벤트에 참여할 수 있어요!');
  }
  const prevRooms=activeRooms(oldData,liveId),curRooms=activeRooms(liveState,liveId),newRooms=curRooms.filter(room=>!prevRooms.some(old=>old.id===room.id)),prev=prevRooms.find(room=>room.id===selectedChatId),cur=currentChat(liveState,liveId);
  if(prev&&!curRooms.some(room=>room.id===prev.id)){if(document.querySelector('.modal [data-room-id]'))closeModal();chatDrafts.delete(prev.id);chatMenuRoomId=null;selectedChatId=cur?.id||null;force=true}
  if(newRooms.length){if(appInstallShowing)closeModal();if(data.goto==='chat'||!prevRooms.length&&['home','gifts','chat','history','swipe'].includes(page)){selectedChatId=newRooms.at(-1).id;page='chat';force=true}else if(oldId===liveId){toast('새 매칭이 완료됐어요. '+curRooms.length+'개의 대화방을 이용할 수 있어요.');if(page==='chat'&&!modalOpen)force=true}}
  if(page==='chat'&&!curRooms.length){page='history';historyTab='recent';force=true}
  if(openPendingPushRoom(liveState))force=true;
 }

 let current=liveSoloState?.g,game=liveSoloState?.game;let old=oldSolo?.g;let same=old?.roundId===current?.roundId&&old?.status===current?.status;let gamePage={blocks:'blockgame',number:'numbergame',spider:'spidergame',omok:'omokgame',mines:'minesgame',sudoku:'sudokugame'}[game];
 if(current&&page===gamePage){if(game==='blocks')blockSession=current;if(game==='number')numberSession=current;if(game==='spider'){let sel=spiderSession?.roundId===current.roundId&&spiderSession?.moves===current.moves?spiderSession.selection:null;current.selection=sel;spiderSession=current}if(game==='omok')omokSession=current}
 let changed=JSON.stringify(oldData)!==JSON.stringify(liveState),pvpChanged=JSON.stringify(oldPvp)!==JSON.stringify(livePvp),soloChanged=JSON.stringify(oldSolo)!==JSON.stringify(liveSoloState);
 if(swipeNotice&&(!swipeOpenNow(liveState)||liveState.swipe.start!==swipeNotice.start)){closeModal();force=true}
 if(modalOpen&&!force)return;
 if(page==='pvpgame'&&!force){if(pvpChanged||changed)pvpSync();return}
 if(page===gamePage&&same&&current?.status==='playing'&&!force){if(game==='blocks'){paintBlockGame();return}if(game==='number'){paintNumberGame();return}}
 if(page==='profile'&&!force){
  if(JSON.stringify(oldData.myBlockRequests)!==JSON.stringify(liveState.myBlockRequests)){
   const panel=app.querySelector?.('.block-profile-panel'),u=currentUser(liveState);
   if(panel&&u&&document.createElement){const t=document.createElement('template');t.innerHTML=blockProfilePanel(liveState,u);const next=t.content.firstElementChild;if(next)panel.replaceWith(next)}
  }
  return
 }
 if(force||changed||soloChanged&&page===gamePage||pvpChanged&&page==='home')render();
 else if(liveId&&liveId!=='master')maybeSwipeNotice(liveState,currentUser(liveState));
}
async function liveFetch(action,payload={},force=false){let isPoll=!action;let url=isPoll?(force?'/api/state':'/api/state?since='+liveRevision+'&as='+encodeURIComponent(liveId||'')):'/api/action';const view=isPoll&&pushViewingQuery();if(view)url+=(url.includes('?')?'&':'?')+view;try{let response=await fetch(url,{method:isPoll?'GET':'POST',credentials:'same-origin',cache:'no-store',...(isPoll?{}:{headers:{'content-type':'application/json'},body:JSON.stringify({action,payload})})});let data;try{data=await response.json();if(!data||typeof data!=='object'||Array.isArray(data)||!data.state&&!data.unchanged&&!data.error)throw new Error('Invalid API response')}catch{liveStatus(false);throw new Error('채팅 서버 응답을 받지 못했어요. Pages Functions와 서버 연결을 확인해 주세요.')}if(!data.state&&!data.unchanged&&data.error){liveStatus(false);throw new Error(data.error)}liveStatus(true);if(isPoll&&(livePending||Number(data.revision)<liveRevision))return data;if(Number.isFinite(data.serverNow))serverClockOffset=data.serverNow-Date.now();if(data.error){liveApply(data,force);throw new Error(data.error)}if(!data.unchanged)liveApply(data,force);if(data.message&&!isPoll)toast(data.message);return data}catch(err){if(err instanceof TypeError)liveStatus(false);throw err}}
function liveRequest(action,payload={},force=false,onSuccess=null){livePending++;let run=liveChain.then(async()=>{let data=await liveFetch(action,payload,force);if(onSuccess)onSuccess(data);return data});liveChain=run.catch(()=>{});return run.finally(()=>livePending--)}
function liveAct(action,payload={},after=null){return liveRequest(action,payload,false,data=>{closeModal();if(after)after(data);render()}).catch(e=>error(e.message||'서버에 연결하지 못했어요.'))}
let readReceiptRetryAt=0;
function syncReadReceipts(){
 // Only acknowledge received messages that have actually been rendered in the
 // visible, selected chat, not messages fetched for other pages or rooms.
 if(page!=='chat'||modalOpen||livePending||!liveId||liveId==='master'||document.visibilityState!=='visible'||Date.now()<readReceiptRetryAt)return false;
 const r=currentChat(liveState,liveId),list=document.getElementById('messages'),form=document.getElementById('message-form');
 if(!r||r.ended||r.purged||now(liveState)>=r.expires||!list||form?.dataset.roomId!==r.id)return false;
 const bounds=list.getBoundingClientRect?.();if(!bounds||bounds.bottom<=bounds.top)return false;
 const viewport=chatViewportBounds(),top=Math.max(viewport.top,bounds.top),bottom=Math.min(bounds.bottom,Number.isFinite(viewport.height)?viewport.top+viewport.height:bounds.bottom);
 if(bottom<=top)return false;
 const unread=new Set(r.messages.filter(m=>!m.system&&m.from!==liveId&&!Number.isFinite(m.readAt)&&typeof m.id==='string').map(m=>m.id)),ids=[];
 for(const node of list.querySelectorAll?.('[data-receipt-id]')||[]){
  const id=node.dataset.receiptId,rect=node.getBoundingClientRect?.();
  if(!unread.has(id)||!rect||rect.bottom<=rect.top)continue;
  const photo=node.querySelector?.('.chat-photo-thumb img');
  if(photo&&(!photo.complete||!photo.naturalWidth))continue;
  const overlap=Math.min(bottom,rect.bottom)-Math.max(top,rect.top);
  if(overlap>=Math.min(12,rect.bottom-rect.top)){ids.push(id);unread.delete(id);if(ids.length>=100)break}
 }
 if(!ids.length)return false;
 liveRequest('message-read',{roomId:r.id,messageIds:ids}).catch(()=>{readReceiptRetryAt=Date.now()+3000});
 return true
}
document.addEventListener('scroll',e=>{if(e.target?.id==='messages')syncReadReceipts()},true);
window.addEventListener('focus',()=>syncReadReceipts());
function livePoll(){if(livePending||livePollBusy)return;if(syncReadReceipts())return;livePollBusy=true;liveFetch(null).catch(()=>liveStatus(false)).finally(()=>livePollBusy=false)}
function liveSchedule(){clearTimeout(liveTimer);let delay=!liveId?4000:page==='pvpgame'?350:page==='blockgame'&&blockSession?.status==='playing'?250:page==='chat'?1500:2500;liveTimer=setTimeout(()=>{livePoll();liveSchedule()},delay)}
function liveSoloStart(game,level=1){if(livePending)return;if(!dailyRemaining(read(),getSession(),'solo'))return toast('오늘 혼자 하는 미니게임 횟수를 모두 사용했어요.');liveRequest('solo-start',{game,level},true).then(()=>closeModal()).catch(e=>error(e.message))}
function liveSoloAction(game,action,extra={},force=false){let g=isPuzzleGame(game)?puzzleState(game):({blocks:blockSession,number:numberSession,spider:spiderSession,omok:omokSession})[game];if(!g?.roundId||livePending>5)return Promise.resolve(false);return liveRequest('solo-action',{game,roundId:g.roundId,action,...extra},force).catch(e=>{toast(e.message);return false})}
function startBlockRound(){liveSoloStart('blocks')}
function blockAction(action){if(page!=='blockgame'||!blockSession||blockSession.status!=='playing'||modalOpen)return false;liveSoloAction('blocks',action);return true}
function tickBlockGame(){}
function toggleBlockPause(){if(blockIsActive()){stopBlockHold();liveSoloAction('blocks','pause',{},true)}}
function finishBlockRound(){if(blockIsActive())liveSoloAction('blocks','finish',{},true);return true}
function startNumberRound(){liveSoloStart('number')}
function numberMove(direction){if(page!=='numbergame'||numberSession?.status!=='playing'||modalOpen||!NUMBER_DIRECTIONS.includes(direction)||livePending>5)return false;liveSoloAction('number',direction);return true}
function toggleNumberPause(){if(numberIsActive())liveSoloAction('number','pause',{},true)}
function finishNumberRound(){if(numberIsActive())liveSoloAction('number','finish',{},true);return true}
function startSpiderRound(){liveSoloStart('spider',spiderSession?.difficulty||1)}
function spiderMove(from,index,to){if(!spiderPlayable()||livePending||!spiderCanMove(spiderSession,from,index,to))return false;liveSoloAction('spider','move',{from,index,to},true);return true}
function spiderDeal(){if(!spiderPlayable()||livePending||!spiderSession.stock.length)return false;liveSoloAction('spider','deal',{},true);return true}
function spiderUndoAction(){if(!spiderPlayable()||livePending||!spiderSession.undo.length)return false;liveSoloAction('spider','undo',{},true);return true}
function toggleSpiderPause(){if(spiderIsActive())liveSoloAction('spider','pause',{},true)}
function finishSpiderRound(){if(spiderIsActive())liveSoloAction('spider','finish',{},true);return true}
function startOmokRound(){liveSoloStart('omok',omokSession?.difficulty||1)}
function omokPlayerMove(r,c){if(!omokPlayable()||livePending||omokSession.turn!==1||!omokIn(r,c)||omokSession.board[r][c])return false;liveSoloAction('omok','place',{row:r,col:c},true);return true}
function runOmokAI(){return false}
function scheduleOmokAI(){}
function toggleOmokPause(){if(omokIsActive())liveSoloAction('omok','pause',{},true)}
function finishOmokRound(){if(omokIsActive())liveSoloAction('omok','finish',{},true);return true}
function readPvp(){return structuredClone(livePvp)}
function pvpDo(){return Promise.resolve(readPvp())}
function pvpJoin(){if(page!=='pvpgame'||livePending)return;if(!dailyRemaining(read(),getSession(),'pvp'))return toast('오늘 유저 대결 5회를 모두 사용했어요.');pvpMatchId=null;pvpRequestedAt=Date.now();liveRequest('pvp-join',{game:pvpGame},true).catch(e=>toast(e.message))}
function pvpCancel(){pvpRequestedAt=0;liveRequest('pvp-cancel',{},true).catch(e=>toast(e.message))}
function pvpExitConfirm(to='home'){if(pvpActiveMatch(readPvp(),getSession())){ask('대결을 기권할까요?','상대에게 승리 보상 30코인이 지급돼요.','기권하고 나가기','pvp-leave-confirm',`data-page="${E(to)}"`);return}pvpExit(to)}
function pvpExit(to='home'){pvpStopHold();liveRequest('pvp-leave',{},false,()=>{pvpMatchId=null;pvpRequestedAt=0;page=to;closeModal();render()}).catch(e=>toast(e.message))}
function pvpAccountExit(){pvpStopHold();pvpMatchId=null}
function pvpBlockAction(action){let m=pvpActiveMatch(readPvp(),getSession());if(!m||m.game!=='blocks'||page!=='pvpgame'||modalOpen||livePending>5)return false;liveRequest('pvp-block',{match:m.id,action}).catch(e=>toast(e.message));return true}
function pvpOmokAction(r,c){let m=pvpActiveMatch(readPvp(),getSession());if(!m||m.game!=='omok'||page!=='pvpgame'||modalOpen||livePending||m.omok.turn!==m.players.indexOf(getSession())+1||m.omok.board[r]?.[c]!==0)return;liveRequest('pvp-omok',{match:m.id,row:r,col:c}).catch(e=>toast(e.message))}
function pvpTick(){}
function liveHandleClick(a,b){
 if(a==='block-request-open'){openBlockRequest();return true}
 if(a==='chat-block'){confirmChatBlock();return true}
 if(a==='chat-block-confirm'){if(!isMaster()&&!livePending)liveAct('chat-block',{roomId:b.dataset.roomId});return true}
 if(a==='admin-block-open'){openAdminBlockMember(b.dataset.id);return true}
 if(a==='admin-unblock'){if(isMaster())ask('차단을 해제할까요?','마스터가 설정한 매칭 제외 관계를 해제합니다.','해제하기','admin-unblock-confirm','data-block-id="'+E(b.dataset.blockId)+'" data-member-id="'+E(b.dataset.memberId||'')+'"');return true}
 if(a==='admin-unblock-confirm'){if(isMaster()&&!livePending)liveAct('admin-unblock',{blockId:b.dataset.blockId},()=>{if(b.dataset.memberId)openAdminBlockMember(b.dataset.memberId)});return true}
 if(a==='block-request-review'){openBlockRequestReview(b.dataset.requestId);return true}
 if(a==='block-request-reject'){if(isMaster())ask('차단 요청을 반려할까요?','이 요청에는 차단을 적용하지 않아요.','반려하기','block-request-reject-confirm','data-request-id="'+E(b.dataset.requestId)+'"');return true}
 if(a==='block-request-reject-confirm'){if(isMaster()&&!livePending)liveAct('block-request-reject',{requestId:b.dataset.requestId});return true}

 if(a==='chat-report'){confirmChatReport(b.dataset.roomId);return true}
 if(a==='chat-report-confirm'){if(!isMaster()&&!livePending)liveAct('chat-report',{roomId:b.dataset.roomId});return true}
 if(a==='report-view'){openChatReport(b.dataset.reportId);return true}
 if(a==='report-delete'){if(isMaster())ask('신고 기록을 삭제할까요?','신고 전문과 기록을 삭제합니다. 실제 대화방에 영향을 주지 않아요.','삭제하기','report-delete-confirm','data-report-id="'+E(b.dataset.reportId)+'"');return true}
 if(a==='report-delete-confirm'){if(isMaster()&&!livePending)liveAct('report-delete',{reportId:b.dataset.reportId});return true}

 if(a==='chat-photo-pick'){pickChatPhoto();return true}
 if(a==='chat-photo-send'){sendChatPhoto();return true}
 if(a==='chat-photo-view'){viewChatPhoto(b.dataset.roomId,b.dataset.photoId);return true}
 if(a==='chat-photo-back'){const d=read(),u=currentUser(d);if(u)readRoom(d,u,b.dataset.id,b.dataset.saved==='true');return true}
 if(a==='alias-bulk'){
  if(isMaster()&&read().users.some(u=>!u.demoBot))ask('익명 닉네임 일괄 수정','가입자 전체(승인 대기 포함)의 익명 닉네임을 중복되지 않는 동물 이름으로 새로 정할까요? 진행 중인 대화에도 새 이름이 적용됩니다.','일괄 수정하기','alias-bulk-confirm');
  return true
 }
 if(a==='alias-bulk-confirm'){if(isMaster()&&!livePending)liveAct('alias-bulk');return true}
 if(a==='alias-auto-one'){
  const u=user(read(),b.dataset.id);if(isMaster()&&u)ask('새 익명 닉네임 생성',u.nick+' 회원에게 다른 동물 이름을 자동으로 지급할까요?','새 이름 생성','alias-auto-confirm',`data-id="${E(u.id)}"`);
  return true
 }
 if(a==='alias-auto-confirm'||a==='alias-auto-approve'){
  if(isMaster()&&!livePending)liveAct('alias-auto',{id:b.dataset.id,approve:a==='alias-auto-approve'});
  return true
 }
if(a==='app-install-open'){showAppInstall(true);return true}if(a==='number-direction'){numberMove(b.dataset.direction);return true}if(puzzleHandleClick(a,b))return true;let id=b.dataset.id,type=b.dataset.type;
 if(a==='gift-use-gamepass'){const d=read(),u=currentUser(d);if(u?.status==='approved'&&countGift(d,u.id,'gamepass')>0&&!livePending)ask('게임 횟수 추가권 사용','아이템 1개를 사용해 혼자 하기 횟수를 2회 추가할까요? 사용한 날 한국시간 자정까지 적용됩니다.','사용하기','gamepass-confirm');return true}
 if(a==='swipe-notice-open'||a==='swipe-notice-later'||a==='modal-close'&&swipeNotice){respondSwipeNotice(a==='swipe-notice-open');return true}
 if(a==='match-results-tab'){if(isMaster()&&MATCH_RESULT_TABS.some(([k])=>k===type)){adminLogType=type;if(page==='logs')render();else navTo('logs')}return true}
 if(a==='match-result-delete'){if(isMaster()){const groupKey=b.dataset.groupKey,roomId=b.dataset.roomId;ask(groupKey?'회차 기록 삭제':'매칭 기록 삭제',groupKey?(groupKey.startsWith('swipe:')?'이 회차의 매칭 결과와 스와이핑 참여자 명단을 삭제할까요? 실제 대화방과 저장한 대화는 유지돼요.':'이 회차의 모든 매칭 결과 기록을 삭제할까요? 실제 대화방은 유지돼요.'):'이 매칭 결과 기록을 삭제할까요? 실제 대화방은 유지돼요.','삭제하기','match-result-delete-confirm',groupKey?`data-group-key="${E(groupKey)}"`:`data-room-id="${E(roomId)}"`)}return true}
 if(a==='match-result-delete-confirm'){if(isMaster()&&!livePending)liveAct('match-result-delete',b.dataset.groupKey?{groupKey:b.dataset.groupKey}:{roomId:b.dataset.roomId});return true}
 if(a==='push-enable'||a==='push-disable'){togglePush(a==='push-enable');return true}
 if(a==='push-demo'){if(PUSH_PREVIEW)pushDemo();return true}
 if(a==='identity-guess'||a==='identity-guess-back'){const d=read(),u=currentUser(d),r=u&&(a==='identity-guess-back'?activeRooms(d,u.id).find(x=>x.id===b.dataset.roomId):currentChat(d,u.id));if(u&&r)openIdentityGuess(d,u,r);return true}
 if(a==='identity-guess-pick'){const d=read();confirmIdentityGuess(d,currentUser(d),b.dataset.roomId,b.dataset.nick);return true}
 if(a==='identity-guess-confirm'){if(livePending)return true;const roomId=b.dataset.roomId,nick=b.dataset.nick,d=read(),u=currentUser(d),r=u&&activeRooms(d,u.id).find(x=>x.id===roomId);if(!r?.canGuessIdentity||now(d)>=r.expires||!(d.identityGuessCandidates||[]).includes(nick)){toast('도전할 수 없어요. 대화방을 다시 확인해 주세요.');closeModal();render();return true}b.disabled=true;liveRequest('identity-guess',{roomId,nick},false).then(()=>{const result=read().rooms.find(x=>x.id===roomId);closeModal();render();showIdentityGuessResult(result)}).catch(e=>error(e.message||'정체 맞추기를 완료하지 못했어요.')).finally(()=>{b.disabled=false});return true}
 if(a==='message-edit'){const d=read();openMessageEdit(d,currentUser(d),b.dataset.roomId,b.dataset.messageId);return true}
 if(a==='swipe-open-page'){openSwipePage();return true}
 if(a==='swipe-choice'){sendSwipeChoice(b.dataset.liked==='true');return true}
 if(a==='swipe-enrollment'){const sw=read().swipe;if(sw?.phase==='open'&&!livePending)liveAct('swipe-enrollment',{start:sw.start,joined:b.dataset.joined==='true'});return true}
 if(a==='swipe-schedule-open'){openSwipeSchedule(read());return true}
 if(a==='board-write'){let d=read();openBoardComposer(d,currentUser(d));return true}
 if(a==='board-more'){boardLimit+=20;render();return true}
 if(a==='board-delete'){const post=(read().boardPosts||[]).find(p=>p.id===id);if(post?.canDelete)ask('코멘트 삭제','이 코멘트는 게시판에서 사라지고 복구할 수 없어요.','삭제하기','board-delete-confirm',`data-id="${E(id)}"`);return true}
 let mapped={
 'attendance':['attendance',{}],'gamepass-confirm':['gamepass',{}],'board-delete-confirm':['board-delete',{id}],
 'match':['match',{}],'cancel-match':['cancel-match',{}],'reveal-confirm':['identity-request',{}],'reveal-accept':['identity-accept',{}],'reveal-decline':['identity-decline',{}],
 'extend-confirm':['extend-request',{}],'extend-accept':['extend-accept',{}],'extend-decline':['extend-decline',{}],'leave-confirm':['leave',{}],
 'save-room':['save-room',{id}],'unsave-confirm':['unsave',{id}],'coin-buy-confirm':['buy',{type,price:Number(b.dataset.price)}],
 'gift-designated-confirm':['designate',{id}],'gift-priority-confirm':['priority',{}],'priority-pair-confirm':['priority-pair',{id,request:b.dataset.request}],
 'priority-cancel-confirm':['priority-cancel',{id}],'delete-confirm':['delete',{id}],'saturday-question-confirm':['question',questionDraft]
 };
 if(mapped[a]){if(['attendance','coin-buy-confirm','gamepass-confirm','board-delete-confirm'].includes(a)&&livePending)return true;let [cmd,payload]=mapped[a];if(['identity-request','identity-accept','identity-decline','extend-request','extend-accept','extend-decline','leave'].includes(cmd))payload={...payload,roomId:b.dataset.roomId||b.closest?.('[data-room-id]')?.dataset.roomId};liveAct(cmd,payload,()=>{if(a==='saturday-question-confirm')questionDraft=null});return true}
 if(a==='logout'){liveAct('logout');return true}
 if(['demo-a','demo-b','demo-master','demo-match','preview-settings','set-day','advance','reset-clock','reset-demo','reset-demo-confirm','coin-test-credit'].includes(a))return true;
 let m=a.match(/^(block|number|spider|omok|mines|sudoku)-(nav|finish)-confirm$/);if(m){let game=m[1]==='block'?'blocks':m[1];liveSoloAction(game,'finish',{},true).then(result=>{if(!result)return;closeModal();if(m[2]==='nav'){page=b.dataset.page||'home';render()}else render()});return true}
 if(a==='modal-close'){closeModal();render();return true}
 return false
}
document.addEventListener('submit',async e=>{let form=e.target;if(!form.id)return;e.preventDefault();let v=Object.fromEntries(new FormData(form)),submit=form.querySelector('button[type=submit]');if(submit)submit.disabled=true;try{let cmd,payload=v,force=true;
 switch(form.id){
 case 'swipe-schedule-form':cmd='swipe-schedule';payload={date:v.date};break;
 case 'board-post-form':cmd='board-post';payload={message:v.message};break;
 case 'signup-form':cmd='signup';break;
 case 'login-form':cmd='login';break;
 case 'master-form':cmd='master-login';break;
 case 'profile-form':cmd='profile';break;
 case 'block-request-form':cmd='block-request';payload={name:v.name,reason:v.reason};break;
 case 'admin-block-form':cmd='admin-block';payload={memberId:form.dataset.memberId,targetId:v.targetId};break;
 case 'block-review-form':cmd='block-request-approve';payload={requestId:form.dataset.requestId,targetId:v.targetId};break;
 case 'alias-form':cmd='alias';payload={id:form.dataset.id,alias:v.alias,approve:form.dataset.approve==='true'};break;
 case 'password-form':cmd='password';payload={id:form.dataset.id,password:v.password,old:v.old};break;
 case 'gift-grant-form':cmd='grant';payload={member:v.member,type:v.type,quantity:Number(v.quantity)};break;
 case 'shop-price-form':cmd='prices';payload=Object.fromEntries(Object.keys(GIFT_TYPES).map(k=>[k,v['price_'+k]||null]));break;
 case 'personal-theme-form':cmd='theme';payload={theme:readThemeDraft(form)};break;
 case 'personal-font-form':cmd='font';payload={font:v.font};break;
 case 'saturday-answer-form':cmd='answer';payload={choice:Number(v.choice),question:form.dataset.question,date:form.dataset.date};break;
 case 'saturday-question-form':{cmd='question';payload={text:v.question,options:[v.option0,v.option1,v.option2]};let d=read();if(d.saturdayQuestion&&Object.keys(saturdayAnswers(d)).length&&(d.saturdayQuestion.text!==payload.text||d.saturdayQuestion.options.some((x,i)=>x!==payload.options[i]))){questionDraft=payload;ask('토요일 질문 변경','변경 시 기존 토요일 사전 신청 및 대기열이 취소되어 새 질문에 답변하면 자동으로 다시 신청돼요(운영 시간에 한함).','변경하기','saturday-question-confirm');return}break}
 case 'message-form':cmd='message';payload={message:v.message,roomId:form.dataset.roomId};force=false;break;
 case 'message-edit-form':cmd='message-edit';payload={message:v.message,roomId:form.dataset.roomId,messageId:form.dataset.messageId};force=false;break;
 default:return}
 await liveRequest(cmd,payload,false);if(cmd==='message'){let field=document.getElementById('message-input'),currentForm=document.getElementById('message-form');if(chatDrafts.get(payload.roomId)===payload.message)chatDrafts.delete(payload.roomId);if(currentForm?.dataset.roomId===payload.roomId&&field?.value===payload.message){field.value='';resizeChatInput(field);typingDraft=''}}closeModal();render();if(cmd==='admin-block'&&isMaster())openAdminBlockMember(payload.memberId);
 }catch(err){error(err.message||'서버에 연결하지 못했어요.')}finally{if(submit)submit.disabled=form.id==='board-post-form'&&!boardIsMonday(now(read()))||form.id==='message-edit-form'&&now(read())>=Number(form.dataset.editUntil)}});
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden'&&liveId){let game=liveSoloState?.game;if(liveSoloState?.g?.status==='playing'&&game&&game!=='number'&&!isPuzzleGame(game))liveSoloAction(game,'hide')}else livePoll()});
function refreshClockAndGates(){
 const d=read(),t=now(d),w=matchWindow(t),gate=new Date(t+9*H).toISOString().slice(0,10)+'|'+w.phase+'|'+w.slot+'|'+isSaturday(d)+'|'+saturdayKey(d),u=currentUser(d);
 if(gate!==liveGate){
  let previousGate=liveGate;liveGate=gate;
  if(previousGate.includes('|pre|')&&w.phase==='live'&&isSaturday(d)&&u&&!saturdayEligible(d,u.id))shownSaturdayPrompt='';
  if(modalOpen&&document.getElementById('saturday-answer-form')&&!isSaturday(d))closeModal();
  const boardForm=document.getElementById('board-post-form');if(boardForm&&!boardIsMonday(t)){const submit=boardForm.querySelector('button[type=submit]');if(submit)submit.disabled=true;const message=document.getElementById('modal-error');if(message)message.textContent='월요일이 지나 코멘트 작성이 종료되었어요.'}
  const soloPage=['blockgame','numbergame','spidergame','omokgame','minesgame','sudokugame'].includes(page),soloIdle=soloPage&&(!liveSoloState?.g||['ready','finished'].includes(liveSoloState.g.status)),pvpIdle=page==='pvpgame'&&!pvpActiveMatch(readPvp(),liveId);
  if(!modalOpen&&(!liveId||!['profile','blockgame','numbergame','spidergame','omokgame','minesgame','sudokugame','pvpgame'].includes(page)||soloIdle||pvpIdle))render();
  const quota=document.querySelector('.daily-quota-chip');if(quota&&u){let n=quota.querySelector('strong');if(n)n.textContent=dailyRemaining(d,u.id,quota.dataset.quotaMode)+'/'+dailyLimit(d,u.id,quota.dataset.quotaMode)+'회'}
  livePoll();
 }
 const swipeTime=document.getElementById('swipe-time');if(swipeTime&&d.swipe?.end){swipeTime.textContent=duration(Math.max(0,d.swipe.end-t));if(t>=d.swipe.end)livePoll()}
 refreshMessageEditControls(t);
 const r=u&&currentChat(d,u.id),el=document.getElementById('countdown');
 if(el&&r){
  let ms=r.expires-now(d);el.textContent=duration(ms>0?ms+999:0);const form=document.getElementById('message-form');
  if(form&&ms<=0){form.querySelectorAll('textarea,button').forEach(x=>x.disabled=true);form.dataset.timeExpired='1';livePoll()}
  else if(form?.dataset.timeExpired){form.querySelectorAll('textarea,button').forEach(x=>x.disabled=false);delete form.dataset.timeExpired}
 }
}
setInterval(refreshClockAndGates,1000);
initAppInstall();initPushRouting();render();liveFetch(null,true).catch(()=>liveStatus(false)).finally(()=>{appInstallReady=true;maybeAppInstall()});liveSchedule();