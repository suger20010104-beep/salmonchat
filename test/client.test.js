import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import fs from 'node:fs';
import {webcrypto} from 'node:crypto';
import {freshState,authCommand,command,project,maintain,digest} from '../src/service.js';
const code=fs.readFileSync(new URL('../public/app.js',import.meta.url),'utf8');
const env={MASTER_PASSWORD:'test-only-admin-secret-123',MASTER_NICK:'master'};
function client(d,opts={}){let id=null,sessionHash='',handlers={},sessions=new Map(),els={app:{innerHTML:'',addEventListener(){}},'modal-root':{innerHTML:''},toast:{innerHTML:'',classList:{add(){},remove(){}}}};
 const fetch=async(url,opts)=>{try{if(opts.method==='GET'){maintain(d,id);return {json:async()=>project(d,id,sessionHash)}}let {action,payload}=JSON.parse(opts.body);let result={};if(['signup','login','master-login','logout'].includes(action)){result=await authCommand(d,action,payload,env,'mock-client-'+(id||payload.nick),sessionHash);id=result.id;if(result.token)sessionHash=await digest(result.token);if(result.clearCookie)sessionHash=''}else result=await command(d,id,action,payload,{sessionHash});maintain(d,id);d.revision++;return {json:async()=>({...project(d,id,sessionHash),message:result?.message,goto:result?.goto,report:result?.report})}}catch(e){return {json:async()=>({...project(d,id,sessionHash),error:e.message})}}};
 let ctx=vm.createContext({console,crypto:webcrypto,TextEncoder,Uint8Array,atob,btoa,Intl,Date,Math,structuredClone,fetch,URL,localStorage:opts.localStorage||{getItem(){throw Error('localStorage unavailable')},setItem(){throw Error('localStorage unavailable')}},sessionStorage:opts.sessionStorage||{getItem(){return null},setItem(){},removeItem(){}},navigator:opts.navigator,document:{getElementById:n=>els[n]||null,querySelector:()=>null,addEventListener(n,f){(handlers[n]??=[]).push(f)},activeElement:null,visibilityState:'visible'},window:{addEventListener(){},...opts.window},setInterval(){return 1},clearInterval(){},setTimeout(){return 1},clearTimeout(){},FormData:class{constructor(f){return Object.entries(f.values)}},assert,handlers});vm.runInContext(code,ctx);return x=>vm.runInContext(x,ctx)
}
test('production app renders and uses server sessions and game state',async()=>{let d=freshState(),a=client(d),master=client(d);await new Promise(r=>setTimeout(r,5));a("assert(app.innerHTML.includes('회원가입'));assert(!app.innerHTML.includes('마스터 체험'))");await a("liveRequest('signup',{nick:'프로필A',password:'goodpass123',relationship:'없음',position:'M',appeal:'인사'},true)");let id=a('getSession()');assert(id);a("assert(app.innerHTML.includes('승인 대기 중'))");await master("liveRequest('master-login',{nick:'master',password:'test-only-admin-secret-123'},true)");await master("liveRequest('alias',{id:"+JSON.stringify(id)+",alias:'달빛',approve:true},true)");await a("liveFetch(null,true)");a("assert(app.innerHTML.includes('미니게임'));assert(!app.innerHTML.includes('미리보기 설정'));assert(!app.innerHTML.includes('데모 상대와 체험'));openBlockGame(read(),currentUser(read()));assert(page==='blockgame')");await a("liveRequest('solo-start',{game:'blocks'},true)");a("assert.equal(blockSession.status,'playing');assert.equal(blockSession.piece.cells.length,4)");await a("liveSoloAction('blocks','hold')");a("assert(blockSession.holdUsed)");await a("liveSoloAction('blocks','finish',{},true)");a("assert.equal(blockSession.status,'finished');navTo('home');assert.equal(page,'home');openPvpLobby('omok');assert(app.innerHTML.includes('대결 상대 찾기'))");await a("liveRequest('pvp-join',{game:'omok'},true)");a("assert(app.innerHTML.includes('상대를 기다리는 중'))");await a("liveRequest('logout',{},true)");a("assert(!getSession());assert(app.innerHTML.includes('로그인'))")})


test('touch long-press prevention keeps form editing menus and desktop context menus',async()=>{
 const a=client(freshState());await new Promise(r=>setTimeout(r,5));
 a(`assert(app.innerHTML.includes('아이디 (가입 닉네임)'));
 assert(app.innerHTML.includes('autocomplete="username"'));
 assert(app.innerHTML.includes('autocapitalize="none"'));
 assert(app.innerHTML.includes('autocomplete="current-password"'));
 let blocked=0;
 const outside={closest:()=>null},inside={closest:()=>({})};
 const event=(target,pointerType)=>({target,pointerType,preventDefault(){blocked++}});
 handlers.contextmenu[0](event(outside,'touch'));assert.equal(blocked,1);
 handlers.selectstart[0](event(outside,'touch'));assert.equal(blocked,2);
 handlers.dragstart[0](event(outside,'touch'));assert.equal(blocked,3);
 handlers.contextmenu[0](event(inside,'touch'));assert.equal(blocked,3);
 handlers.contextmenu[0](event(outside,'mouse'));assert.equal(blocked,3);
 window.matchMedia=()=>({matches:true});
 handlers.contextmenu[0](event(outside,undefined));assert.equal(blocked,4);
 handlers.contextmenu[0](event(inside,undefined));assert.equal(blocked,4);
 `);
});

test('client matching status follows KST windows and shows pre-registration controls',async()=>{
 const a=client(freshState());await new Promise(r=>setTimeout(r,5));
 a(`assert.equal(matchWindow(Date.parse('2026-12-17T20:59:59+09:00')).phase,'closed');
 assert.equal(matchWindow(Date.parse('2026-12-17T21:00:00+09:00')).phase,'pre');
 assert.equal(matchWindow(Date.parse('2026-12-18T00:00:00+09:00')).phase,'live');
 assert.equal(matchWindow(Date.parse('2026-12-18T09:00:00+09:00')).phase,'closed');
 assert.equal(matchWindow(Date.parse('2026-12-18T21:00:00+09:00')).phase,'pre');
 assert.equal(matchWindow(Date.parse('2026-12-19T21:00:00+09:00')).phase,'pre');
 assert.equal(matchWindow(Date.parse('2026-12-20T21:00:00+09:00')).phase,'closed');
 let fake=initial(),u={id:'test',nick:'테스트',alias:'익명',status:'approved',position:'M'};
 fake.users.push(u);fake.clockOffset=Date.parse('2026-12-17T21:10:00+09:00')-Date.now();
 assert(matchHero(fake,u).includes('자정 매칭 사전 신청'));
 fake.queue=['test'];fake.queueSlot=Date.parse('2026-12-18T00:00:00+09:00');assert(matchHero(fake,u).includes('사전 신청 취소'));
 fake.clockOffset=Date.parse('2026-12-18T08:30:00+09:00')-Date.now();assert(matchHero(fake,u).includes('오전 9시까지'));
 fake.queue=[];fake.clockOffset=Date.parse('2026-12-18T21:10:00+09:00')-Date.now();assert(isSaturday(fake));assert(matchHero(fake,u).includes('질문 등록 대기'));
 fake.clockOffset=Date.parse('2026-12-19T21:10:00+09:00')-Date.now();assert(!isSaturday(fake));assert(matchHero(fake,u).includes('자정 매칭 사전 신청'));
 `)
});

test('home attendance and independent daily quotas render and update from server',async()=>{
 let d=freshState(),a=client(d),master=client(d);await new Promise(r=>setTimeout(r,5));
 await a("liveRequest('signup',{nick:'출석회원',password:'goodpass123',relationship:'없음',position:'M',appeal:'안녕'},true)");
 const id=a('getSession()');await master("liveRequest('master-login',{nick:'master',password:'test-only-admin-secret-123'},true)");
 await master("liveRequest('alias',{id:"+JSON.stringify(id)+",alias:'출석연어',approve:true},true)");await a("liveFetch(null,true)");
 a("assert(app.innerHTML.includes('출석하기 +10코인'));assert(app.innerHTML.includes('혼자 하기 잔여'));assert(app.innerHTML.includes('유저 대결 잔여'))");
 await a("liveRequest('attendance',{},true)");
 a("assert(app.innerHTML.includes('출석 완료'));assert.equal(coinBalance(read(),getSession()),10)");
 await a("liveRequest('solo-start',{game:'number'},true)");
 a("assert.equal(dailyRemaining(read(),getSession(),'solo'),4);assert.equal(dailyRemaining(read(),getSession(),'pvp'),5)");
});

test('number game reward table and tile achievement status include 50-coin bonus',async()=>{
 const a=client(freshState());await new Promise(r=>setTimeout(r,5));
 a(`const bonusGame=MINI_GAMES.find(x=>x.id==='number');assert.equal(gameMaxReward(bonusGame),160);
 assert(gameRewardTable(bonusGame).includes('160코인'));assert(gameRewardTable(bonusGame).includes('타일 달성'));
 assert.equal(calculateGameReward('number',{score:7000,highest:2048}),110);
 assert(numberBonusText({highest:2048,status:'playing'}).includes('정산 예정'));
 assert(numberBonusText({highest:4096,status:'finished',settlement:{bonusCoins:50}}).includes('지급 완료'));
 assert.equal(calculateGameReward('number',{score:10000,highest:4096}),160);`);
});

test('login, signup, password-reset fields allow four characters and avatars preserve full emoji graphemes',async()=>{
 const a=client(freshState());await new Promise(r=>setTimeout(r,5));
 a(`assert(app.innerHTML.includes('minlength="4"'));
 assert(!app.innerHTML.includes('minlength="8"'));
 for(const kind of ['signup','master','login']){
  authTab=kind;let html=renderAuth(read());assert(html.includes('minlength="4"'));assert(html.includes('minlength="1"'));
  if(kind==='signup'){assert(html.includes('4자 이상 입력'));assert(html.includes('🐟'))}
 }
 assert(avatar('연').includes('>연</div>'));
 assert(avatar('🐟').includes('>🐟</div>'));
 assert(avatar('👩🏽‍🚀').includes('>👩🏽‍🚀</div>'));
 passwordDialog({id:'a',nick:'🐟'},true);
 assert(document.getElementById('modal-root').innerHTML.includes('minlength="4"'));
 aliasDialog({id:'a',nick:'연',alias:'🐟'},false);
 assert(document.getElementById('modal-root').innerHTML.includes('minlength="1"'));
 assert(document.getElementById('modal-root').innerHTML.includes('🐟'));
 `);
});

test('client gives readable backend connection errors instead of raw JSON parser failures',async()=>{
 const a=client(freshState());await new Promise(r=>setTimeout(r,5));
 await a(`(async()=>{
   fetch=async()=>({json:async()=>{throw new SyntaxError('Unexpected end of JSON input')}});
   await assert.rejects(liveFetch('master-login',{nick:'master',password:'1234'}),/Pages Functions/);
   assert.equal(liveConnected,false);
   fetch=async()=>({json:async()=>({error:'SALMON_BACKEND 서비스 바인딩을 확인해 주세요.'})});
   await assert.rejects(liveFetch('master-login',{nick:'master',password:'1234'}),/SALMON_BACKEND/);
   assert.equal(liveConnected,false);
 })()`);
});

test('position inputs, profile correction notice, and incompatible picker states',async()=>{
 const a=client(freshState());await new Promise(r=>setTimeout(r,5));
 a(`assert(bioFields().includes('T / M / B / TM / BM'));
 assert(bioFields({position:'tm'}).includes('value="TM"'));
 assert(compatiblePositions('T','tm'));assert(!compatiblePositions('b','B'));
 let d=initial(),u={id:'a',nick:'a',alias:'a',status:'approved',position:'previous'},other={id:'b',nick:'b',alias:'b',status:'approved',position:'T'};
 d.users=[u,other];d.clockOffset=Date.parse('2026-12-18T01:00:00+09:00')-Date.now();
 assert(matchHero(d,u).includes('포지션 수정 필요'));
 u.position='t';assert.equal(selectionStatus(d,other,false,'a'),'포지션 불일치');
 other.position='tm';assert.equal(selectionStatus(d,other,false,'a'),'');
 `);
});

test('active chat shows a compact countdown and accessible toggle menu, preserving ticket confirmation actions',async()=>{
 const d=freshState(),a=client(d);await new Promise(r=>setTimeout(r,5));
 a(`let fixture=initial(),me={id:'a',nick:'회원A',alias:'연어',status:'approved',position:'T'},peer={id:'b',nick:'회원B',alias:'🐟',status:'approved',position:'B'};
 fixture.users=[me,peer];fixture.gifts.a={extend:1,identity:2};
 const room=createRoom(fixture,'a','b');room.messages.push({from:'b',text:'안녕하세요',time:Date.now()});
 let html=chatMember(fixture,me);
 assert(html.includes('남은 시간'));assert(html.includes('id="countdown"'));
 assert(!html.includes('종료 예정'));assert(!html.includes('chat-dates'));assert(!html.includes('time-meter'));assert(!html.includes('chat-ticket-counts'));
 assert(html.includes('aria-expanded="false"'));assert(html.includes('id="chat-menu-panel"'));
 assert(html.includes('role="group" aria-label="대화 기능" hidden'));
 assert(html.includes('data-action="extend"'));assert(html.includes('data-action="reveal"'));assert(html.includes('data-action="leave"'));
 assert(html.includes('보유 연장권 1개'));assert(html.includes('보유 티켓 2개'));
 const originalGet=document.getElementById;
 const panel={hidden:true},toggle={dataset:{roomId:room.id,action:'chat-menu-toggle'},attr:{},setAttribute(k,v){this.attr[k]=v},focus(){this.focused=true}};
 document.getElementById=id=>id==='chat-menu-panel'?panel:id==='chat-menu-toggle'?toggle:originalGet(id);
 toggleChatMenu(toggle);assert.equal(chatMenuRoomId,room.id);assert.equal(panel.hidden,false);assert.equal(toggle.attr['aria-expanded'],'true');
 html=chatMember(fixture,me);assert(html.includes('aria-expanded="true"'));assert(!html.includes('role="group" aria-label="대화 기능" hidden'));
 // Hide on repeat, outside click, and Escape.
 toggleChatMenu(toggle);assert.equal(panel.hidden,true);
 toggleChatMenu(toggle);
 handlers.click[0]({target:{closest:()=>null}});assert.equal(panel.hidden,true);assert.equal(chatMenuRoomId,null);
 toggleChatMenu(toggle);for(const f of handlers.keydown)f({key:'Escape',preventDefault(){}});assert.equal(panel.hidden,true);assert(toggle.focused);
 // Incoming consent is still visible without opening the menu.
 room.extensionRequest={requester:'b',status:'pending',reserved:true};
 room.identityChecks.b={requester:'b',status:'pending',reserved:true};
 html=chatMember(fixture,me);assert(html.includes('class="chat-requests"'));assert(html.includes('data-action="extend-accept"'));assert(html.includes('data-action="extend-decline"'));assert(html.includes('data-action="reveal-accept"'));assert(html.includes('data-action="reveal-decline"'));
 assert(html.includes('동의하시겠습니까?'));
 fixture.gifts.a={extend:0,identity:0};html=chatMember(fixture,me);assert.match(html,/data-action="extend" disabled/);assert.match(html,/data-action="reveal" disabled/);
 document.getElementById=originalGet;
 `);
});

test('active chat uses flex viewport layout and old mobile message-height cap is removed',()=>{
 const html=fs.readFileSync(new URL('../public/index.html',import.meta.url),'utf8');
 assert(html.includes('.chat-shell>.main{flex:1 1 0;height:auto;min-height:0;'));
 assert(html.includes('.chat-shell .topbar,.chat-shell .side{display:none}'));
 assert(html.includes('.chat-shell .chat-page .chat-messages{flex:1 1 0;min-height:0;max-height:none;'));
 assert(html.includes('.chat-shell .mobile-nav{display:none}'));
 assert(html.includes('(pointer:coarse) and (max-width:1400px)'));
 assert(html.includes('.chat-shell .chat-messages .msg{flex-direction:row;'));
 assert(html.includes('padding:6px 9px;gap:3px'));
 assert(html.includes('height:var(--chat-viewport-height,100dvh)'));
 assert(html.includes('calc(5px + var(--chat-bottom-inset,var(--safe-bottom)))'));
 assert(html.includes('.chat-shell .chat-back.btn{display:flex;'));
 assert(!html.includes('100dvh - 370px'));
});

test('multiple rooms have independent messages, drafts and visible switch controls',async()=>{
 const a=client(freshState());await new Promise(r=>setTimeout(r,5));
 a(`let fixture=initial(),me={id:'a',nick:'회원A',alias:'연어',status:'approved',position:'M'},first={id:'b',nick:'회원B',alias:'별빛',status:'approved',position:'M'},second={id:'c',nick:'회원C',alias:'달빛',status:'approved',position:'M'};
 fixture.users=[me,first,second];
 let oldRoom=createRoom(fixture,'a','b');oldRoom.messages.push({from:'b',text:'첫번째방만',time:Date.now()});
 liveApply({id:'a',state:structuredClone(fixture),revision:1},true);assert.equal(selectedChatId,oldRoom.id);
 chatDrafts.set(oldRoom.id,'첫번째 임시 메시지');
 let newRoom=createRoom(fixture,'c','a','priority');newRoom.messages.push({from:'c',text:'두번째방만',time:Date.now()});
 liveApply({id:'a',state:structuredClone(fixture),revision:2},true);
 assert.equal(selectedChatId,oldRoom.id);assert(app.innerHTML.includes('첫번째방만'));assert(!app.innerHTML.includes('두번째방만'));
 assert(app.innerHTML.includes('대화방 전환, 2개'));assert(app.innerHTML.includes('홈으로 돌아가기 (대화 유지)'));
 assert(app.innerHTML.includes('첫번째 임시 메시지'));assert(app.innerHTML.includes('class="meta msg-time"'));
 chatRoomList(fixture,me);let list=document.getElementById('modal-root').innerHTML;assert(list.includes('별빛')&&list.includes('달빛'));
 switchChatRoom(fixture,me,newRoom.id);assert.equal(selectedChatId,newRoom.id);assert(app.innerHTML.includes('두번째방만'));assert(!app.innerHTML.includes('첫번째방만'));assert(!app.innerHTML.includes('첫번째 임시 메시지'));
 chatDrafts.set(newRoom.id,'두번째 임시 메시지');
 switchChatRoom(fixture,me,oldRoom.id);assert(app.innerHTML.includes('첫번째 임시 메시지'));assert(!app.innerHTML.includes('두번째 임시 메시지'));
 oldRoom.ended=Date.now();liveApply({id:'a',state:structuredClone(fixture),revision:3},true);assert.equal(selectedChatId,newRoom.id);assert(app.innerHTML.includes('두번째 임시 메시지'));assert(!app.innerHTML.includes('대화방 전환, 2개'));
 `);
});

test('home keeps next-day matching available while previous extended rooms continue',async()=>{
 const a=client(freshState());await new Promise(r=>setTimeout(r,5));
 a(`let d=initial(),u={id:'a',nick:'A',alias:'연어',status:'approved',position:'M'},v={id:'b',nick:'B',alias:'별',status:'approved',position:'M'};d.users=[u,v];
 d.clockOffset=Date.parse('2026-12-18T08:00:00+09:00')-Date.now();let r=createRoom(d,'a','b');r.extended=true;r.expires=r.started+48*H;
 d.clockOffset=Date.parse('2026-12-18T08:30:00+09:00')-Date.now();assert(!matchHero(d,u).includes('실시간 매칭 신청'));
 d.clockOffset=Date.parse('2026-12-18T21:10:00+09:00')-Date.now();assert(matchHero(d,u).includes('질문 등록 대기'));
 d.clockOffset=Date.parse('2026-12-19T21:10:00+09:00')-Date.now();assert(matchHero(d,u).includes('자정 매칭 사전 신청'));assert(matchHero(d,u).includes('대화방 입장'));
 `);
});

test('chat menu opens the current peer bio without name or account details, and refuses expired rooms',async()=>{
 const a=client(freshState());await new Promise(r=>setTimeout(r,5));
 a(`let d=initial(),me={id:'a',nick:'가입자A',alias:'연어',status:'approved',position:'M'},b={id:'b',nick:'비밀가입명B',alias:'익명별빛',status:'approved',position:'BM'},c={id:'c',nick:'비밀가입명C',alias:'익명달빛',status:'approved',position:'T'};d.users=[me,b,c];
 let r=createRoom(d,'a','b'),second=createRoom(d,'a','c','priority');r.peerProfile={relationship:'있음',position:'BM',appeal:'<b>첫방의 소개</b>',nick:'비밀가입명B',password:'숨긴 비번'};second.peerProfile={relationship:'없음',position:'T',appeal:'두번째방의 소개'};
 selectedChatId=r.id;let html=chatMember(d,me);
 assert(html.includes('상대 프로필 보기'));assert(html.includes('data-action="chat-peer-profile"'));assert(!html.includes('첫방의 소개'));
 showPeerProfile(d,me);let popup=document.getElementById('modal-root').innerHTML;
 assert(popup.includes('상대 프로필'));assert(popup.includes('애인 유무'));assert(popup.includes('있음'));assert(popup.includes('BM'));assert(popup.includes('&lt;b&gt;첫방의 소개&lt;/b&gt;'));
 for(const secret of ['비밀가입명B','익명별빛','숨긴 비번','두번째방의 소개'])assert(!popup.includes(secret));
 closeModal();selectedChatId=second.id;showPeerProfile(d,me);popup=document.getElementById('modal-root').innerHTML;assert(popup.includes('두번째방의 소개'));assert(!popup.includes('첫방의 소개'));
 closeModal();second.expires=now(d)-1;showPeerProfile(d,me);assert.equal(document.getElementById('modal-root').innerHTML,'');
 delete r.peerProfile;selectedChatId=r.id;assert.match(chatMember(d,me),/data-action="chat-peer-profile" disabled/);
 `);
});

test('Spider interface describes new levels and displays mixed-suit completions correctly',async()=>{
 const a=client(freshState());await new Promise(r=>setTimeout(r,5));
 a(`let d=initial(),u={id:'a',nick:'A',alias:'연어',status:'approved',position:'M'};d.users=[u];spiderSession=newSpiderState('a',1);
 let html=spiderGameScreen(d,u);assert(html.includes('무늬 무관 · 3장 공개'));assert(html.includes('무늬 무관 · 1장 공개'));assert(!html.includes('1무늬'));assert(!html.includes('2무늬'));
 spiderSession.status='playing';spiderSession.completed=[-1];html=spiderGameScreen(d,u);assert(html.includes('>✓</i>'));assert(html.includes('무늬와 상관없이 K부터 A까지'));assert(!html.includes('>undefined</i>'));
 spiderSession.difficulty=4;html=spiderGameScreen(d,u);assert(html.includes('내려놓는 카드도 같은 무늬여야'));
 let source=[{rank:5,suit:1,up:true},{rank:4,suit:2,up:true}];assert(!spiderRun(source,0,spiderSession));spiderSession.difficulty=2;assert(spiderRun(source,0,spiderSession));
 `);
});


test('Spider entry and replay display all rules before consuming a daily play',async()=>{
 const a=client(freshState());await new Promise(r=>setTimeout(r,5));
 a(`let d=initial(),u={id:'a',nick:'A',alias:'연어',status:'approved',position:'M'};d.users=[u];spiderSession=newSpiderState('a',1);page='spidergame';
 let html=spiderGameScreen(d,u);
 assert(html.includes('난이도 선택'));assert(html.includes('104장'));assert(html.includes('8세트 완성 시 승리'));
 for(const rule of ['무늬 무관 · 3장 공개','무늬 무관 · 1장 공개','같은 무늬만 · 1장 공개','내림차순 카드 묶음은 무늬와 상관없이 이동','내림차순 묶음과 내려놓는 카드 모두 같은 무늬','무늬와 상관없이 K~A 세트 인정','같은 무늬 K~A만 세트 인정','빈 열이 있어도 새 카드 10장','20코인','30코인','50코인'])assert(html.includes(rule),rule);
 assert.equal((html.match(/data-action="spider-difficulty"/g)||[]).length,3);
 assert(html.includes('data-level="1" aria-pressed="true"'));assert(html.includes('data-action="spider-start"'));assert(!html.includes('id="spider-table"'));
 const before=JSON.stringify(spiderSession);spiderSetDifficulty(4);assert.equal(spiderSession.status,'ready');assert.equal(spiderSession.difficulty,4);assert.equal(JSON.stringify({...spiderSession,difficulty:1}),before);
 html=spiderGameScreen(d,u);assert(html.includes('data-level="4" aria-pressed="true"'));assert(html.includes('data-level="1" aria-pressed="false"'));
 spiderSession.status='finished';spiderSession.won=true;spiderSession.settlement={ok:true,coins:50};spiderSession.reason='모든 세트 완성';spiderSession.completed=Array(8).fill(0);
 html=spiderGameScreen(d,u);assert(html.includes('승리!'));assert(html.includes('다시 플레이'));assert(html.includes('난이도별 규칙'));assert(!html.includes('id="spider-table"'));
 spiderSession.status='paused';html=spiderGameScreen(d,u);assert(html.includes('계속하기'));assert(!html.includes('난이도별 규칙'));
 `);
});

test('shop shows personal stock separately from inventory, disables only exhausted items, and refills at Monday KST',async()=>{
 const a=client(freshState());await new Promise(r=>setTimeout(r,5));
 a(`let d=initial(),u={id:'a',nick:'A',status:'approved'};d.users=[u];d.coins.a=10000;d.gifts.a={extend:7};const boundary=Date.parse('2026-12-21T00:00:00+09:00');
 d.clockOffset=boundary-1000-Date.now()-serverClockOffset;d.weeklyPurchases.a={start:boundary-7*DAY,counts:{extend:2,identity:1}};
 assert.equal(weeklyItemRemaining(d,'a','extend'),0);assert.equal(weeklyItemRemaining(d,'a','identity'),1);assert.equal(weeklyItemRemaining(d,'a','font'),2);
 let html=memberShop(d,u);assert(html.includes('매주 월요일 00:00'));assert(html.includes('보유 7개'));assert(html.includes('0/2개'));assert(html.includes('1/2개'));assert(html.includes('2/2개'));assert(html.includes('이번 주 품절'));
 assert.match(html,/data-action="coin-buy"[^>]*data-type="extend" disabled/);assert(!/data-action="coin-buy"[^>]*data-type="identity" disabled/.test(html));
 d.clockOffset=boundary+1000-Date.now()-serverClockOffset;
 html=memberShop(d,u);assert(!html.includes('이번 주 품절'));assert.equal(weeklyItemRemaining(d,'a','extend'),2);assert(html.includes('보유 7개'));
 `);
});

test('submitting Saturday question through the actual form automatically queues and opens a matching chat without another click',async()=>{
 const d=freshState(),old=Date.now;
 Date.now=()=>Date.parse('2026-12-26T00:15:00+09:00');
 try{
  const a=client(d),b=client(d);await new Promise(r=>setTimeout(r,5));
  await a("liveRequest('signup',{nick:'토요A',password:'goodpass123',relationship:'없음',position:'M',appeal:'인사'},true)");
  await b("liveRequest('signup',{nick:'토요B',password:'goodpass123',relationship:'없음',position:'M',appeal:'인사'},true)");
  const aid=a('getSession()'),bid=b('getSession()');
  await command(d,'master','alias',{id:aid,alias:'연어',approve:true});
  await command(d,'master','alias',{id:bid,alias:'별빛',approve:true});
  await command(d,'master','question',{text:'질문',options:['A','B','C']});
  await a("liveFetch(null,{},true)");await b("liveFetch(null,{},true)");
  const submit=`handlers.submit[0]({preventDefault(){},target:{id:'saturday-answer-form',dataset:{question:read().saturdayQuestion.id,date:nextSaturdayDate(read())},values:{choice:'0'},querySelector(){return null}}})`;
  a("questionPrompt(read(),currentUser(read()),true);assert(document.getElementById('modal-root').innerHTML.includes('답변 제출 및 자동 신청'))");
  await a(submit);
  assert.deepEqual(d.queue,[aid]);assert.equal(d.rooms.length,0);
  a("assert(app.innerHTML.includes('매칭 대기 중'));assert(app.innerHTML.includes('대기 취소'))");
  b("questionPrompt(read(),currentUser(read()),true)");
  await b(submit);
  assert.equal(d.rooms.length,1);assert(d.rooms[0].pair.includes(aid)&&d.rooms[0].pair.includes(bid));assert.equal(d.queue.length,0);
  b("assert.equal(page,'chat');assert(app.innerHTML.includes('같은 답변을 선택해 연결된 대화'))");
  await a("liveFetch(null,{},true)");a("assert.equal(page,'chat')");
 }finally{Date.now=old}
});

test('anonymous board navigation, Monday form submission, reader isolation and master deletion work through the live UI',async()=>{
 const d=freshState(),old=Date.now;
 const monday=Date.parse('2026-12-28T00:00:00+09:00');
 Date.now=()=>monday;
 try{
  const a=client(d),b=client(d),master=client(d);await new Promise(r=>setTimeout(r,5));
  await a("liveRequest('signup',{nick:'게시판A',password:'goodpass123',relationship:'없음',position:'M',appeal:'안녕'},true)");
  await b("liveRequest('signup',{nick:'게시판B',password:'goodpass123',relationship:'없음',position:'M',appeal:'안녕'},true)");
  const aid=a('getSession()'),bid=b('getSession()');
  a("assert(!navItems(false,currentUser(read()),read()).some(x=>x[0]==='board'))");
  await master("liveRequest('master-login',{nick:'master',password:'test-only-admin-secret-123'},true)");
  await command(d,'master','alias',{id:aid,alias:'익명1',approve:true});
  await command(d,'master','alias',{id:bid,alias:'익명2',approve:true});
  await a("liveFetch(null,{},true)");await b("liveFetch(null,{},true)");
  a("assert(app.innerHTML.includes('게시판 열기'));navTo('board');assert(app.innerHTML.includes('월요일 이벤트 진행 중'));assert(app.innerHTML.includes('익명 코멘트 남기기'));openBoardComposer(read(),currentUser(read()));assert(document.getElementById('modal-root').innerHTML.includes('board-post-form'))");
  await a(`handlers.submit[0]({preventDefault(){},target:{id:'board-post-form',dataset:{},values:{message:'<script>내 어필 🐟</script>'},querySelector(){return null}}})`);
  assert.equal(d.boardPosts.length,1);const pid=d.boardPosts[0].id;
  a("assert(app.innerHTML.includes('&lt;script&gt;내 어필 🐟&lt;/script&gt;'));assert(!app.innerHTML.includes('<script>내 어필'));assert(app.innerHTML.includes('내 글'));assert(app.innerHTML.includes('코멘트 삭제'))");
  await b("liveFetch(null,{},true)");b("navTo('board');assert(app.innerHTML.includes('내 어필 🐟'));assert(!app.innerHTML.includes('내 글'));assert(!app.innerHTML.includes('data-action=\"board-delete\"'));assert(!JSON.stringify(read().boardPosts).includes('authorId'))");
  Date.now=()=>monday+86400000;
  b("refreshClockAndGates();assert(app.innerHTML.includes('열람 전용'));assert(app.innerHTML.includes('월요일에 작성 가능'));assert(app.innerHTML.includes('내 어필 🐟'));assert(!app.innerHTML.includes('익명 코멘트 남기기'));assert.match(app.innerHTML,/data-action=\"board-write\" disabled/)");
  await master("liveFetch(null,{},true)");master("navTo('board');assert(app.innerHTML.includes('익명 게시판 관리'));assert(app.innerHTML.includes('코멘트 삭제'));assert(!app.innerHTML.includes('익명 코멘트 남기기'))");
  master("liveHandleClick('board-delete',{dataset:{id:"+JSON.stringify(pid)+"}});assert(document.getElementById('modal-root').innerHTML.includes('복구할 수 없어요'))");
  master("liveHandleClick('board-delete-confirm',{dataset:{id:"+JSON.stringify(pid)+"}})");await master("liveChain");
  assert.equal(d.boardPosts.length,0);
  await b("liveFetch(null,{},true)");b("assert(app.innerHTML.includes('아직 코멘트가 없어요'))");
 }finally{Date.now=old}
});

test('2048 tiles use the current account theme after server moves, polling, cross-device theme changes and reset',async()=>{
 const d=freshState(),a=client(d);await new Promise(r=>setTimeout(r,5));
 await a("liveRequest('signup',{nick:'2048테마',password:'goodpass123',relationship:'없음',position:'M',appeal:'안녕'},true)");
 const id=a('getSession()');
 await command(d,'master','alias',{id,alias:'연어',approve:true});
 await command(d,'master','grant',{member:id,type:'theme',quantity:3});
 const blue={background:'#061420',panel:'#163049',accent:'#45c9f1',text:'#f4fbff'},green={background:'#e9f7f0',panel:'#ffffff',accent:'#218d5b',text:'#133a26'};
 const reset={background:'#09090b',panel:'#151416',accent:'#ff84b2',text:'#f9f5f8'};
 await command(d,id,'theme',{theme:blue});await a("liveFetch(null,{},true)");
 a(`const oldGet=document.getElementById,painted={innerHTML:''},rootProps=new Map();
 document.getElementById=n=>n==='number-board'?painted:oldGet(n);
 document.documentElement={style:{setProperty(k,v){rootProps.set(k,v)},removeProperty(k){rootProps.delete(k)}},setAttribute(){},removeAttribute(){}};
 openNumberGame(read(),currentUser(read()));
 `);
 await a("liveRequest('solo-start',{game:'number'},true)");
 a(`assert.equal(numberSession.status,'playing');
 assert(painted.innerHTML.includes('--tile-bg:'+numberTileColors(2,getPersonalTheme(currentUser(read()))).bg));
 assert(app.innerHTML.includes('--tile-bg:'+numberTileColors(2,getPersonalTheme(currentUser(read()))).bg));
 assert(!Object.hasOwn(liveSoloState.g,'palette'));
 `);
 // Deterministic valid board, then exercise the live server's merge path.
 const game=d.solos[id].g;game.board=Array.from({length:5},()=>Array(5).fill(0));game.board[0][0]=game.board[0][1]=2;
 await a("liveFetch(null,{},false)");await a("liveSoloAction('number','left')");
 a(`assert.equal(numberSession.board[0][0],4);
 let expected=numberTileColors(4,getPersonalTheme(currentUser(read())));
 assert(painted.innerHTML.includes('--tile-bg:'+expected.bg+';--tile-fg:'+expected.fg));
 assert(!painted.innerHTML.includes('--tile-bg:'+numberTileColors(4,DEFAULT_THEME).bg));
 assert(!Object.hasOwn(liveSoloState.g,'palette'));
 `);
 // The profile can be changed on another device while a round is running.
 await command(d,id,'theme',{theme:green});await a("liveFetch(null,{},false)");
 a(`expected=numberTileColors(4,getPersonalTheme(currentUser(read())));
 assert(painted.innerHTML.includes('--tile-bg:'+expected.bg+';--tile-fg:'+expected.fg));
 assert.equal(rootProps.get('--theme-hff84b2'),'#218d5b');
 assert.equal(numberSession.board[0][0],4);assert.equal(numberSession.score,4);
 for(const p of [DEFAULT_THEME,getPersonalTheme(currentUser(read())),{background:'#000000',panel:'#767676',accent:'#818181',text:'#ffffff'}]){
  for(let n=1;n<=12;n++){let c=numberTileColors(2**n,p);assert(contrastRatio(c.fg,c.bg)>=4.5)}
 }
 `);
 await command(d,id,'theme',{theme:reset});await a("liveFetch(null,{},false)");
 a(`assert(painted.innerHTML.includes('--tile-bg:'+numberTileColors(4,DEFAULT_THEME).bg));assert.equal(rootProps.get('--theme-hff84b2'),'#ff84b2');assert.equal(numberSession.board[0][0],4);assert.equal(numberSession.score,4)`);
});

test('swipe admin date form, member cards, touch gesture and button connect mutual likes through live API',async()=>{
 const d=freshState(),old=Date.now,anchor=Date.parse('2027-01-11T21:00:00+09:00');Date.now=()=>anchor-3600000;
 try{
  const a=client(d),b=client(d),master=client(d);await new Promise(r=>setTimeout(r,5));
  await a("liveRequest('signup',{nick:'스와이프A',password:'goodpass123',relationship:'없음',position:'M',appeal:'<b>매력 A</b>'},true)");
  await b("liveRequest('signup',{nick:'스와이프B',password:'goodpass123',relationship:'없음',position:'M',appeal:'<b>매력 B</b>'},true)");
  const aid=a('getSession()'),bid=b('getSession()');
  await command(d,'master','alias',{id:aid,alias:'연어A',approve:true});
  await command(d,'master','alias',{id:bid,alias:'연어B',approve:true});
  await master("liveRequest('master-login',{nick:'master',password:'test-only-admin-secret-123'},true)");
  master("assert(app.innerHTML.includes('이벤트 관리'));navTo('swipe');assert.equal(page,'swipe');openSwipeSchedule(read());assert(document.getElementById('modal-root').innerHTML.includes('swipe-schedule-form'));assert(document.getElementById('modal-root').innerHTML.includes('요일 제한 없음'));assert(!app.innerHTML.includes('2주'))");
  await master("handlers.submit[0]({preventDefault(){},target:{id:'swipe-schedule-form',dataset:{},values:{date:'2027-01-11'},querySelector(){return null}}})");
  assert.equal(d.swipeStart,anchor);
  await a("liveFetch(null,{},true)");a("assert(app.innerHTML.includes('스와이핑 열기'));navTo('swipe');assert(app.innerHTML.includes('다음 이벤트를 기다려'))");
  Date.now=()=>anchor;await a("liveFetch(null,{},true)");await b("liveFetch(null,{},true)");
  a(`assert.equal(page,'swipe');assert(app.innerHTML.includes('&lt;b&gt;매력 B&lt;/b&gt;'));assert(app.innerHTML.includes('좋아요 ♥'));assert(app.innerHTML.includes('← 패스'));assert(!app.innerHTML.includes('스와이프B'));assert(!app.innerHTML.includes('연어B'));
  const fakeCard={dataset:{token:read().swipe.card.token},style:{},querySelector(){return null}};
  const startGesture=handlers.pointerdown.find(f=>f.toString().includes('[data-swipe-card]')),endGesture=handlers.pointerup.find(f=>f.toString().includes('sendSwipeChoice'));
  startGesture({target:{closest:()=>fakeCard},pointerId:3,clientX:90,clientY:120,button:0});
  endGesture({pointerId:3,clientX:180,clientY:125});`);
  await a("liveChain");await new Promise(r=>setTimeout(r,0));
  assert(d.swipeRound.joined.includes(aid));assert.equal(d.queue.length,0);a("assert.equal(read().swipe.remaining,0);assert(app.innerHTML.includes('모든 카드를 확인했어요'));assert(app.innerHTML.includes('매칭 신청 취소'));liveHandleClick('swipe-enrollment',{dataset:{joined:'false'}})");
  await a("liveChain");await new Promise(r=>setTimeout(r,0));assert(!d.swipeRound.joined.includes(aid));a("assert(app.innerHTML.includes('매칭 다시 신청'));liveHandleClick('swipe-enrollment',{dataset:{joined:'true'}})");await a("liveChain");await new Promise(r=>setTimeout(r,0));assert(d.swipeRound.joined.includes(aid));
  b("navTo('swipe');liveHandleClick('swipe-choice',{dataset:{liked:'true'}})");
  await b("liveChain");await new Promise(r=>setTimeout(r,0));
  assert(d.swipeRound.joined.includes(bid));assert.equal(d.queue.length,0);assert.equal(d.rooms.length,0);
  Date.now=()=>anchor+10800000;await a("liveFetch(null,{},true)");assert.equal(d.rooms.length,0);
  Date.now=()=>anchor+43200000;await a("liveFetch(null,{},true)");await b("liveFetch(null,{},true)");
  assert.equal(d.rooms[0].kind,'swipe');assert.equal(d.giftLogs.length,1);
  a("assert.equal(page,'chat');assert(app.innerHTML.includes('서로 좋아요를 선택해 연결'))");b("assert.equal(page,'chat')");
  await master("liveFetch(null,{},true)");master("assert(app.innerHTML.includes('상호 좋아요 매칭 1쌍'));assert(app.innerHTML.includes('지급'));assert(app.innerHTML.includes('다음 일정 미등록'))");
 }finally{Date.now=old}
});

test('theme editor accepts low contrast, previews independent readable text, and applies per-surface colors without altering selected RGB',async()=>{
 const d=freshState(),a=client(d);await new Promise(r=>setTimeout(r,5));
 await a("liveRequest('signup',{nick:'테마가독성',password:'goodpass123',relationship:'없음',position:'M',appeal:'안녕'},true)");
 const id=a('getSession()');
 await command(d,'master','alias',{id,alias:'연어',approve:true});
 await command(d,'master','grant',{member:id,type:'theme',quantity:2});await a("liveFetch(null,{},true)");
 a(`const props=new Map(),previewProps=new Map(),attrs=new Set();
 document.documentElement={style:{setProperty(k,v){props.set(k,v)},removeProperty(k){props.delete(k)}},setAttribute(k){attrs.add(k)},removeAttribute(k){attrs.delete(k)}};
 const low={background:'#ffffff',panel:'#101010',accent:'#ffffff',text:'#ffffff'};
 assert.equal(themeError(low),'');assert.equal(themeError({...low,text:'#x'}),'네 가지 색상을 RGB 0~255 범위에서 선택해 주세요.');
 assert.equal(contrastText('#ffffff','#000000'),'#ffffff');
 for(const p of [low,{background:'#101010',panel:'#ffffff',accent:'#101010',text:'#101010'},{background:'#777777',panel:'#777777',accent:'#777777',text:'#777777'},{background:'#92d3ff',panel:'#ffe1ee',accent:'#aaaaaa',text:'#eeeeee'},DEFAULT_THEME]){
  const vars=themeTextStyles(p);
  for(const source of THEME_TEXT_SURFACES){
   const bg=mapThemeColor(source,p);
   for(const role of ['ink','muted','accent'])assert(contrastRatio(vars['--personal-'+role+'-h'+source.slice(1)],bg)>=4.5,source+' '+role);
  }
  const sample=themeSampleStyles(p);assert.equal(sample['--sample-bg'],p.background);assert.equal(sample['--sample-panel'],p.panel);assert.equal(sample['--sample-accent'],p.accent);
  assert(contrastRatio(sample['--sample-text'],p.background)>=4.5);assert(contrastRatio(sample['--sample-panel-text'],p.panel)>=4.5);assert(contrastRatio(sample['--sample-muted'],p.panel)>=4.5);
  assert(contrastRatio(sample['--sample-on'],p.accent)>=4.5);
 }
 const preview=previewThemeMarkup(low);assert(preview.includes('--sample-muted:'));assert(preview.includes('--sample-panel-text:'));
 themeEditor(read(),currentUser(read()));assert(document.getElementById('modal-root').innerHTML.includes('자동 보정'));
 const submit={disabled:false},err={textContent:''},rgbFields=Object.fromEntries(THEME_ROLES.map(([k])=>[k,colorRGB(low[k]).map(value=>({value:String(value)}))]));
 const draft={id:'personal-theme-form',values:{},querySelector(sel){if(sel.includes('submit'))return submit;if(sel==='#theme-live-error')return err;if(sel==='#personal-theme-preview')return {style:{setProperty(k,v){previewProps.set(k,v)}}};return null},querySelectorAll(sel){const k=sel.split('"')[1];return rgbFields[k]||[]}};
 updateThemePreview(draft);assert.equal(submit.disabled,false);assert.equal(err.textContent,'');assert(contrastRatio(previewProps.get('--sample-muted'),low.panel)>=4.5);
 rgbFields.text[0].value='256';updateThemePreview(draft);assert(submit.disabled);assert(err.textContent.includes('0부터 255'));
 rgbFields.text[0].value='255';updateThemePreview(draft);assert.equal(submit.disabled,false);
 `);
 await a("handlers.submit[0]({target:draft,preventDefault(){}})");
 assert.deepEqual(d.users.find(u=>u.id===id).personalTheme,{background:'#ffffff',panel:'#101010',accent:'#ffffff',text:'#ffffff'});
 assert.equal(d.gifts[id].theme,1);
 a(`assert(attrs.has('data-custom-theme'));assert.equal(props.get('--theme-h09090b'),low.background);assert.equal(props.get('--theme-h151416'),low.panel);assert.equal(props.get('--theme-hf9f5f8'),low.text);assert.equal(props.get('--theme-hff84b2'),low.accent);
 assert(contrastRatio(props.get('--personal-muted-h09090b'),low.background)>=4.5);assert(contrastRatio(props.get('--personal-muted-h151416'),low.panel)>=4.5);assert.notEqual(props.get('--personal-muted-h09090b'),props.get('--personal-muted-h151416'));
 assert(contrastRatio(props.get('--personal-ink-h09090b'),low.background)>=4.5);
 `);
 await a("liveRequest('logout',{},true)");a("assert(!attrs.has('data-custom-theme'));assert(!props.has('--personal-muted-h151416'));assert(!props.has('--personal-ink-h09090b'));assert(!props.has('--personal-gradient-h422638'))");
});

test('연어팅 name is consistent in login, brand, mobile metadata and personalization previews without changing deployment identifiers',async()=>{
 const a=client(freshState());await new Promise(r=>setTimeout(r,5));
 const html=fs.readFileSync(new URL('../public/index.html',import.meta.url),'utf8');
 assert(html.includes('<title>연어팅 · 주말 랜덤채팅</title>'));
 assert(html.includes('name="application-name" content="연어팅"'));
 assert(html.includes('name="apple-mobile-web-app-title" content="연어팅"'));
 assert(html.includes(encodeURIComponent('연어팅')));
 assert(!html.includes('연어채팅'));assert(!code.includes('연어채팅'));
 a(`assert(brand().includes('연어팅'));assert(app.innerHTML.includes('연어팅'));assert(previewThemeMarkup(DEFAULT_THEME).includes('연어팅'))`);
 const worker=fs.readFileSync(new URL('../backend/wrangler.jsonc',import.meta.url),'utf8');
 const pages=fs.readFileSync(new URL('../wrangler.jsonc',import.meta.url),'utf8');
 assert(worker.includes('"name": "salmon-chat"'));assert(worker.includes('"database_name": "salmonchat"'));assert(pages.includes('"service": "salmon-chat"'));
});

test('new puzzle games render six home choices, live mine/flag controls and Sudoku keypad',async()=>{
 let d=freshState(),a=client(d);await new Promise(r=>setTimeout(r,5));
 await a("liveRequest('signup',{nick:'퍼즐',password:'goodpass123',relationship:'없음',position:'M',appeal:'인사'},true)");let id=a('getSession()');await command(d,'master','alias',{id,alias:'퍼즐',approve:true});await a("liveFetch(null,true)");
 a("assert(app.innerHTML.includes('지뢰찾기'));assert(app.innerHTML.includes('스도쿠'));selectMiniGame(read(),currentUser(read()),'mines');assert.equal(page,'minesgame');assert(app.innerHTML.includes('난이도 선택'));assert(app.innerHTML.includes('16×16'))");
 await a("liveRequest('solo-start',{game:'mines',level:1},true)");
 a("assert(app.innerHTML.includes('mine-board'));assert.equal((app.innerHTML.match(/data-action=\"mine-cell\"/g)||[]).length,81);assert(!('mines' in puzzleState('mines')))");
 await a("puzzleMove('mines','open',0)");a("assert.equal(puzzleState('mines').cells[0],0);assert(app.innerHTML.includes('mine-open'));liveHandleClick('puzzle-mode',{dataset:{mode:'flag'}});assert(puzzleFlag)");
 await a("liveSoloAction('mines','finish',{},true)");a("navTo('home');selectMiniGame(read(),currentUser(read()),'sudoku');assert.equal(page,'sudokugame')");
 await a("liveRequest('solo-start',{game:'sudoku',level:2},true)");
 a("assert.equal((app.innerHTML.match(/data-action=\"sudoku-cell\"/g)||[]).length,81);assert(app.innerHTML.includes('sudoku-pad'));assert(!('solution' in puzzleState('sudoku')));puzzleSelected=puzzleState('sudoku').puzzle.indexOf(0)");
 await a("sudokuInput(5)");a("assert.equal(puzzleState('sudoku').board[puzzleSelected],5)");
 await a("sudokuInput(0)");a("assert.equal(puzzleState('sudoku').board[puzzleSelected],0);puzzleMemo=true");
 await a("sudokuInput(3)");a("assert.equal(puzzleState('sudoku').notes[puzzleSelected][0],3);assert(app.innerHTML.includes('sudoku-notes'));assert.equal(dailyRemaining(read(),getSession(),'solo'),3)");
});

test('game pass appears in shop and inventory, confirm use adds two to UI and enables solo games',async()=>{
 let d=freshState(),a=client(d);await new Promise(r=>setTimeout(r,5));
 await a("liveRequest('signup',{nick:'추가권',password:'goodpass123',relationship:'없음',position:'M',appeal:'인사'},true)");
 let id=a('getSession()');await command(d,'master','alias',{id,alias:'연어',approve:true});d.coins[id]=300;await a("liveFetch(null,true)");
 a("openCoinShop();assert(app.innerHTML.includes('게임 횟수 추가권'));assert(app.innerHTML.includes('300'));assert(app.innerHTML.includes('data-type=\"gamepass\"'))");
 await a("liveRequest('buy',{type:'gamepass',price:300},true)");
 a("giftView='inventory';render();assert(app.innerHTML.includes('data-action=\"gift-use-gamepass\"'));navTo('home');assert(app.innerHTML.includes('횟수 추가권 사용'))");
 for(let i=0;i<5;i++)await a("liveRequest('solo-start',{game:'number'},true)");
 a("assert.equal(dailyRemaining(read(),getSession(),'solo'),0);assert.equal(dailyRemaining(read(),getSession(),'pvp'),5);liveHandleClick('gift-use-gamepass',{dataset:{}});assert(document.getElementById('modal-root').innerHTML.includes('2회 추가'));assert(document.getElementById('modal-root').innerHTML.includes('gamepass-confirm'))");
 a("liveHandleClick('gamepass-confirm',{dataset:{}})");await a("liveChain");await new Promise(r=>setTimeout(r,5));
 a("assert.equal(dailyLimit(read(),getSession(),'solo'),7);assert.equal(dailyRemaining(read(),getSession(),'solo'),2);assert.equal(dailyLimit(read(),getSession(),'pvp'),5);assert(app.innerHTML.includes(' / 7회'));assert(!app.innerHTML.includes('횟수 추가권 사용'));assert(quotaHeading(read(),currentUser(read()),'solo').includes('2/7회'));assert.equal(countGift(read(),getSession(),'gamepass'),0)");
});

test('minefield defaults to large tap targets for each difficulty, switches view without changing game, preserves viewport on updates',async()=>{
 let d=freshState(),a=client(d);await new Promise(r=>setTimeout(r,5));
 await a("liveRequest('signup',{nick:'큰칸',password:'goodpass123',relationship:'없음',position:'M',appeal:'인사'},true)");
 let id=a('getSession()');await command(d,'master','alias',{id,alias:'연어',approve:true});
 await a("liveFetch(null,true)");a("selectMiniGame(read(),currentUser(read()),'mines')");
 for(const [level,size,width] of [[1,9,386],[2,12,512],[4,16,680]]){
  await a(`liveRequest('solo-start',{game:'mines',level:${level}},true)`);
  a(`assert(app.innerHTML.includes('mine-layout-large'));assert(app.innerHTML.includes('--mine-min-width:${width}px'));assert.equal((app.innerHTML.match(/data-action="mine-cell"/g)||[]).length,${size*size});assert(app.innerHTML.indexOf('data-mode="flag"')<app.innerHTML.indexOf('id="mine-board-scroll"'))`);
 }
 a(`let mineId=puzzleState('mines').roundId,mineTurns=dailyRemaining(read(),getSession(),'solo');
 let viewport={dataset:{round:mineId,layout:'large'},scrollLeft:185,scrollTop:110};
 const getFixture=document.getElementById;document.getElementById=id=>id==='mine-board-scroll'?viewport:getFixture(id);
 let markup=app.innerHTML;
 Object.defineProperty(app,'innerHTML',{configurable:true,get(){return markup},set(value){markup=value;viewport={dataset:{round:mineId,layout:mineCompact?'fit':'large'},scrollLeft:0,scrollTop:0}}});
 render();assert.equal(viewport.scrollLeft,185);assert.equal(viewport.scrollTop,110);
 `);
 await a("puzzleMove('mines','flag',254)");
 await a("puzzleMove('mines','open',255)");
 a(`assert.equal(viewport.scrollLeft,185);assert.equal(viewport.scrollTop,110);assert.equal(puzzleState('mines').cells[255],0);
 liveHandleClick('mine-view',{dataset:{layout:'fit'}});assert(mineCompact);assert(app.innerHTML.includes('mine-layout-fit'));assert.equal(viewport.scrollLeft,0);assert.equal(viewport.scrollTop,0);
 liveHandleClick('mine-view',{dataset:{layout:'large'}});assert(!mineCompact);assert(app.innerHTML.includes('mine-layout-large'));assert.equal(puzzleState('mines').roundId,mineId);assert.equal(dailyRemaining(read(),getSession(),'solo'),mineTurns);
 const snapshot=captureMineScroll();snapshot.round='other-round';snapshot.left=300;snapshot.top=300;restoreMineScroll(snapshot);assert.equal(viewport.scrollLeft,0);assert.equal(viewport.scrollTop,0);
 let hidden=puzzleState('mines').cells.indexOf('hidden'),target={closest:()=>({dataset:{cell:String(hidden)},disabled:false})};assert(hidden>=0);
 const context=handlers.contextmenu.at(-1);
 window.matchMedia=()=>({matches:true});context({target,preventDefault(){}});assert.equal(livePending,0);
 context({target,pointerType:'mouse',preventDefault(){}})`);
 await a("liveChain");await new Promise(r=>setTimeout(r,5));
 a("assert.equal(puzzleState('mines').cells[hidden],'flag')");
});

test('minefield styles reserve forty pixel targets in normal view and constrain overflow to the board',()=>{
 let css=fs.readFileSync(new URL('../public/index.html',import.meta.url),'utf8');
 assert.match(css,/\.mine-board-scroll\{[^}]*overflow:auto[^}]*touch-action:pan-x pan-y/);
 assert.match(css,/\.mine-board-scroll \.mine-board\.mine-layout-large\{min-width:var\(--mine-min-width\)\}/);
 assert.match(css,/\.mine-board-scroll \.mine-board\.mine-layout-fit\{min-width:0\}/);
 assert.match(css,/\.mine-board-scroll \.mine-board\{[^}]*gap:2px;padding:3px/);
 assert.match(css,/\.puzzle-game\.mines-game\{[^}]*grid-template-columns:minmax\(0,1fr\)/);
});

test('2048 direction buttons send validated moves, stable polling does not repaint tiles, and a second device resumes the same round',async()=>{
 const d=freshState(),a=client(d);await new Promise(r=>setTimeout(r,5));
 await a("liveRequest('signup',{nick:'2048버튼',password:'goodpass123',relationship:'없음',position:'M',appeal:'안녕'},true)");let id=a('getSession()');
 await command(d,'master','alias',{id,alias:'연어',approve:true});
 await a("liveFetch(null,true)");
 a(`let boardWrites=0,boardHTML='',numberBoardFixture={get innerHTML(){return boardHTML},set innerHTML(v){boardWrites++;boardHTML=v}},rootClasses=new Set(),previousGet=document.getElementById;
 document.getElementById=n=>n==='number-board'?numberBoardFixture:previousGet(n);
 document.documentElement={classList:{toggle(k,v){if(v)rootClasses.add(k);else rootClasses.delete(k)}},scrollTop:0};
 openNumberGame(read(),currentUser(read()));
 assert(rootClasses.has('number-game-active'));
 assert.equal((app.innerHTML.match(/data-action="number-direction"/g)||[]).length,4);
 assert.equal((app.innerHTML.match(/data-action="number-direction"[^>]*disabled/g)||[]).length,4)`);
 for(let i=0;i<5;i++)await a("liveRequest('solo-start',{game:'number'},true)");
 const g=d.solos[id].g;g.board=Array.from({length:5},()=>Array(5).fill(0));g.board[0][0]=g.board[0][1]=2;
 await a("liveFetch(null,{},false)");
 a(`assert.equal((app.innerHTML.match(/data-action="number-direction"[^>]*disabled/g)||[]).length,0);assert.equal(dailyRemaining(read(),getSession(),'solo'),0);
 let writesBefore=boardWrites;paintNumberGame();paintNumberGame();assert.equal(boardWrites,writesBefore);
 for(const direction of ['left','up','down','right'])assert(app.innerHTML.includes('data-direction="'+direction+'"'));
 liveHandleClick('number-direction',{dataset:{direction:'left'}})`);
 await a("liveChain");await new Promise(r=>setTimeout(r,5));
 a(`assert.equal(numberSession.board[0][0],4);assert.equal(numberSession.score,4);assert.equal(numberSession.moves,1);assert(boardWrites>writesBefore);writesBefore=boardWrites`);
 await a("liveFetch(null,{},false)");a("assert.equal(boardWrites,writesBefore)");
 a("assert.equal(numberMove('fake'),false);document.visibilityState='hidden';handlers.visibilitychange.at(-1)();assert.equal(livePending,0);document.visibilityState='visible'");
 assert.equal(d.solos[id].g.status,'playing');
 const b=client(d);await new Promise(r=>setTimeout(r,5));await b("liveRequest('login',{nick:'2048버튼',password:'goodpass123'},true)");
 b(`assert(!/data-game="number"[^>]*disabled/.test(app.innerHTML));selectMiniGame(read(),currentUser(read()),'number');assert.equal(page,'numbergame');assert.equal(numberSession.status,'playing');assert.equal(numberSession.moves,1);assert.equal(numberSession.score,4);assert.equal(dailyRemaining(read(),getSession(),'solo'),0)`);
 assert.equal(b('numberSession.roundId'),g.roundId);
});

test('2048 touch guard suppresses pull to refresh and board browser gestures, allows normal page scroll and clears on exit',async()=>{
 const a=client(freshState());await new Promise(r=>setTimeout(r,5));
 a(`page='numbergame';document.documentElement={scrollTop:0};document.body={scrollTop:0};window.scrollY=0;let prevented=0;
 const boardTarget={closest:s=>s==='.number-board-wrap'?{}:null},outsideTarget={closest:()=>null};
 const touch=(y,target=outsideTarget,cancelable=true)=>({touches:[{identifier:4,clientY:y}],target,cancelable,preventDefault(){prevented++}});
 beginNumberTouch(touch(100,boardTarget));protectNumberTouch(touch(70,boardTarget));protectNumberTouch(touch(130,boardTarget));assert.equal(prevented,2);endNumberTouch();
 beginNumberTouch(touch(100));protectNumberTouch(touch(70));assert.equal(prevented,2);protectNumberTouch(touch(140));assert.equal(prevented,3);
 window.scrollY=90;protectNumberTouch(touch(160));assert.equal(prevented,3);
 endNumberTouch();protectNumberTouch(touch(180));assert.equal(prevented,3);
 window.scrollY=0;beginNumberTouch(touch(100,boardTarget));page='home';protectNumberTouch(touch(150,boardTarget));assert.equal(prevented,3);
 page='numbergame';beginNumberTouch(touch(100,boardTarget));protectNumberTouch(touch(150,boardTarget,false));assert.equal(prevented,3);
 endNumberTouch();assert.equal(numberTouchGuard,null)
 `);
 const css=fs.readFileSync(new URL('../public/index.html',import.meta.url),'utf8');
 assert.match(css,/html\.number-game-active,html\.number-game-active body\{overscroll-behavior-y:none/);
 assert.match(css,/\.number-direction-pad\{[^}]*grid-template-columns:repeat\(4,minmax\(0,1fr\)\)/);
 assert.match(css,/\.number-direction-pad \.number-direction\{[^}]*min-height:52px/);
 assert.match(code,/addEventListener\('touchmove',protectNumberTouch,\{passive:false,capture:true\}\)/);
});

test('mobile mine hold toggles flag without opening, drag cancels, short tap reveals, and number tap requires manual flags',async()=>{
 const d=freshState(),a=client(d);await new Promise(r=>setTimeout(r,5));
 await a("liveRequest('signup',{nick:'지뢰터치',password:'goodpass123',relationship:'없음',position:'M',appeal:'테스트'},true)");
 const id=a('getSession()');await command(d,'master','alias',{id,alias:'연어',approve:true});await a("liveFetch(null,true)");
 a("selectMiniGame(read(),currentUser(read()),'mines')");await a("liveRequest('solo-start',{game:'mines',level:1},true)");
 a(`assert(app.innerHTML.includes('길게 깃발'));
 const down=handlers.pointerdown.find(f=>f.toString().includes('mineHold={'));
 const up=handlers.pointerup.find(f=>f.toString().includes('const hold=mineHold'));
 const move=handlers.pointermove.find(f=>f.toString().includes('mineHold.moved'));
 const buttonAt=i=>({dataset:{cell:String(i)},disabled:false});
 const eventAt=(i,x=20,y=20)=>({pointerType:'touch',isPrimary:true,pointerId:12,clientX:x,clientY:y,target:{closest:()=>buttonAt(i)}});
 down(eventAt(0));mineHold.started-=500;up(eventAt(0));liveHandleClick('mine-cell',buttonAt(0));`);
 await a("liveChain");await new Promise(r=>setTimeout(r,0));
 a(`assert.equal(puzzleState('mines').cells[0],'flag');down(eventAt(0));mineHold.started-=500;up(eventAt(0));liveHandleClick('mine-cell',buttonAt(0));`);
 await a("liveChain");await new Promise(r=>setTimeout(r,0));
 a(`assert.equal(puzzleState('mines').cells[0],'hidden');down(eventAt(0));mineHold.started-=500;move(eventAt(0,70,20));up(eventAt(0,70,20));liveHandleClick('mine-cell',buttonAt(0));assert.equal(livePending,0);
 down(eventAt(0));up(eventAt(0));liveHandleClick('mine-cell',buttonAt(0));`);
 await a("liveChain");await new Promise(r=>setTimeout(r,0));a("assert.equal(puzzleState('mines').cells[0],0)");
 // Set a deterministic visible number/hidden-neighbor situation, then use
 // the same clickable number and actual service command to resolve it.
 const g=d.solos[id].g;g.mines=Array(81).fill(false);g.mines[0]=true;for(let i=72;i<81;i++)g.mines[i]=true;
 g.cells=Array(81).fill('hidden');for(const i of [10,1,2,9,11,18,19,20])g.cells[i]=[10,1,9].includes(i)?1:0;g.revealed=8;g.flags=0;
 await a("liveFetch(null,{},true)");
 a("assert(app.innerHTML.includes('주변 지뢰 1개 · 주변 깃발 수 일치 시 열기'));liveHandleClick('mine-cell',buttonAt(10));assert.equal(livePending,0)");
 await a("liveChain");await new Promise(r=>setTimeout(r,0));a("assert.equal(puzzleState('mines').cells[0],'hidden');assert.equal(puzzleState('mines').flags,0)");
 // With manually placed flags and unopened safe neighbors, number taps open them.
 g.cells=Array(81).fill('hidden');g.cells[10]=1;g.revealed=1;
 await a("liveFetch(null,{},true)");
 a("down(eventAt(0));mineHold.started-=500;up(eventAt(0));liveHandleClick('mine-cell',buttonAt(0))");
 await a("liveChain");await new Promise(r=>setTimeout(r,0));
 a("assert.equal(puzzleState('mines').cells[0],'flag');assert(mineCanChord(puzzleState('mines'),10));liveHandleClick('mine-cell',buttonAt(10))");
 await a("liveChain");await new Promise(r=>setTimeout(r,0));
 a("assert.equal(typeof puzzleState('mines').cells[1],'number');assert.equal(typeof puzzleState('mines').cells[9],'number');assert(!puzzleState('mines').lost)");
});

test('swipe display uses 09:00 matching and 21:00 chat end everywhere, never ordinary midnight for joined members', async()=>{
 const a=client(freshState());await new Promise(r=>setTimeout(r,5));
 a(`
 const u={id:'copy-user',nick:'테스트',alias:'달',status:'approved',position:'M'},d=initial(),start=Date.parse('2027-01-08T21:00:00+09:00');
 d.users.push(u);d.saturdayQuestion={id:'q',text:'질문',options:['A','B','C']};
 const sw={start,end:start+12*H,chatEnd:start+24*H,nextStart:start,phase:'open',joined:true,hasVoted:true,canVote:true,total:2,remaining:1,card:{token:'t',relationship:'없음',position:'M',appeal:'테스트'}};
 d.swipe=sw;
 function verifyEventMarkup(markup){assert(markup.includes('오전 9시'));assert(!markup.includes('자정'));assert(!markup.includes('24:00'))}
 for(const hours of [0,4,11]){
  d.clockOffset=start+hours*H-Date.now();verifyEventMarkup(matchHero(d,u));verifyEventMarkup(swipeHomePanel(d));verifyEventMarkup(swipePage(d));verifyEventMarkup(swipePage(d,true));verifyEventMarkup(swipeStatusBadge(d));assert(swipePage(d).includes('오후 9시'));assert(!matchHero(d,u).includes('일반 자동 매칭'));assert(!matchHero(d,u).includes('00:00'));assert(matchHero(d,u).includes('스와이핑 자동 매칭'));
 }
 d.swipe={...sw,remaining:0,card:null};verifyEventMarkup(swipePage(d));assert(swipePage(d).includes('오전 9시에 자동 매칭'));
 d.swipe={...sw,joined:false};d.clockOffset=start+H-Date.now();d.saturdayAnswers[saturdayKey(d)]={[u.id]:{choice:0}};assert(matchHero(d,u).includes('일반 자동 매칭'));assert(matchHero(d,u).includes('자정'));
 d.swipe={...sw,joined:false,phase:'scheduled'};d.clockOffset=start-H-Date.now();verifyEventMarkup(swipeHomePanel(d));verifyEventMarkup(swipePage(d));
 `);
});

test('block and omok PvP screens show both signup nicknames and escape markup',async()=>{
 for(const game of ['blocks','omok']){
  const d=freshState(),a=client(d),b=client(d);
  await new Promise(r=>setTimeout(r,5));
  await a("liveRequest('signup',{nick:'🐟연어A',password:'goodpass123',relationship:'없음',position:'M',appeal:'안녕'},true)");
  await b("liveRequest('signup',{nick:'<B>연어',password:'goodpass123',relationship:'없음',position:'M',appeal:'안녕'},true)");
  const aid=a('getSession()'),bid=b('getSession()');
  await command(d,'master','alias',{id:aid,alias:'익명백합',approve:true});await command(d,'master','alias',{id:bid,alias:'익명장미',approve:true});
  await a("liveFetch(null,{},true)");await b("liveFetch(null,{},true)");
  a(`openPvpLobby('${game}');assert(app.innerHTML.includes('서로의 가입 닉네임이 표시됩니다'))`);b(`openPvpLobby('${game}')`);
  await a(`liveRequest('pvp-join',{game:'${game}'},true)`);await b(`liveRequest('pvp-join',{game:'${game}'},true)`);
  await a("liveFetch(null,{},true)");
  a(`assert.equal(page,'pvpgame');assert(app.innerHTML.includes('🐟연어A (나)'));assert(app.innerHTML.includes('&lt;B&gt;연어'));assert(!app.innerHTML.includes('익명장미'));assert(!app.innerHTML.includes('<B>연어'))`);
  b(`assert(app.innerHTML.includes('&lt;B&gt;연어 (나)'));assert(app.innerHTML.includes('🐟연어A'));assert(!app.innerHTML.includes('익명백합'))`);
  await b("liveRequest('pvp-leave',{},true)");await a("liveFetch(null,{},true)");
  a("assert(app.innerHTML.includes('승리!'));assert(app.innerHTML.includes('&lt;B&gt;연어'))");
 }
});

test('swipe new-card popup follows approvals after completion; later preserves cards and confirm opens the deck',async()=>{
 const d=freshState(),old=Date.now,start=Date.parse('2027-01-11T21:00:00+09:00');Date.now=()=>start;
 try {
  const a=client(d),b=client(d),c=client(d),e=client(d);await new Promise(r=>setTimeout(r,5));
  for(const [ce,n] of [[a,'A'],[b,'B']]){
   await ce(`liveRequest('signup',{nick:'카드${n}',password:'goodpass123',relationship:'없음',position:'M',appeal:'소개${n}'},true)`);
   await command(d,'master','alias',{id:ce('getSession()'),alias:'익명'+n,approve:true});
  }
  d.swipeStart=start;maintain(d);await a("liveFetch(null,{},true)");
  a("navTo('swipe');liveHandleClick('swipe-choice',{dataset:{liked:'true'}})");
  await a("liveChain");await new Promise(r=>setTimeout(r,0));
  a("assert.equal(read().swipe.remaining,0);navTo('home');assert(!modalOpen)");
  await c("liveRequest('signup',{nick:'카드C',password:'goodpass123',relationship:'없음',position:'M',appeal:'새로 등록된 C'},true)");
  await a("liveFetch(null,{},true)");a("assert(!modalOpen)");
  await command(d,'master','alias',{id:c('getSession()'),alias:'익명C',approve:true});
  await a("liveFetch(null,{},true)");
  a("assert(modalOpen);assert(document.getElementById('modal-root').innerHTML.includes('다른 사람의 카드가 추가되었어요. 확인하시겠어요?'));assert(app.innerHTML.includes('남은 카드 확인하기'));liveHandleClick('swipe-notice-later',{dataset:{}})");
  await a("liveChain");await new Promise(r=>setTimeout(r,0));await a("liveFetch(null,{},true)");
  a("assert(!modalOpen);assert.equal(read().swipe.remaining,1);assert.equal(read().swipe.newCardCount,0);assert.equal(page,'home');navTo('swipe');assert(app.innerHTML.includes('새로 등록된 C'));assert(!app.innerHTML.includes('카드C'));assert(!app.innerHTML.includes('익명C'));liveHandleClick('swipe-choice',{dataset:{liked:'true'}})");
  await a("liveChain");await new Promise(r=>setTimeout(r,0));
  a("assert.equal(read().swipe.remaining,0);navTo('home')");
  await e("liveRequest('signup',{nick:'카드E',password:'goodpass123',relationship:'없음',position:'M',appeal:'새로 등록된 E'},true)");
  await command(d,'master','alias',{id:e('getSession()'),alias:'익명E',approve:true});
  await a("liveFetch(null,{},true)");a("assert(modalOpen);liveHandleClick('swipe-notice-open',{dataset:{}})");
  await a("liveChain");await new Promise(r=>setTimeout(r,0));
  a("assert(!modalOpen);assert.equal(page,'swipe');assert(app.innerHTML.includes('새로 등록된 E'));assert.equal(read().swipe.remaining,1);assert.equal(read().swipe.newCardCount,0)");
  await a("liveFetch(null,{},true)");a("assert(!modalOpen)");
 }finally{Date.now=old}
});


test('mid-event signup gets the complete existing deck immediately after approval without logging in again',async()=>{
 const d=freshState(),old=Date.now,start=Date.parse('2027-01-11T21:00:00+09:00');Date.now=()=>start-3600000;
 try {
  const a=client(d),b=client(d),newbie=client(d);await new Promise(r=>setTimeout(r,5));
  for(const [ce,n] of [[a,'A'],[b,'B']]){
   await ce(`liveRequest('signup',{nick:'기존${n}',password:'1234',relationship:'없음',position:'M',appeal:'기존 소개 ${n}'},true)`);
   await command(d,'master','alias',{id:ce('getSession()'),alias:'별명'+n,approve:true});
  }
  d.swipeStart=start;Date.now=()=>start;maintain(d);
  await a("liveFetch(null,{},true)");a("navTo('swipe');liveHandleClick('swipe-choice',{dataset:{liked:'true'}})");await a("liveChain");await new Promise(r=>setTimeout(r,0));
  Date.now=()=>start+5*3600000;
  await newbie("liveRequest('signup',{nick:'새 가입자',password:'1234',relationship:'없음',position:'m',appeal:'신규 소개'},true)");
  const nid=newbie('getSession()');
  newbie("assert(app.innerHTML.includes('승인 대기'));assert.equal(read().swipe,null)");
  await command(d,'master','alias',{id:nid,alias:'새 별명',approve:true});
  await newbie("liveFetch(null,{},false)");
  newbie("assert.equal(getSession(),"+JSON.stringify(nid)+");assert.equal(page,'home');assert(app.innerHTML.includes('스와이핑 참여하기'));assert(app.innerHTML.includes('확인할 카드 2장'));liveHandleClick('swipe-open-page',{dataset:{}})");
  await new Promise(r=>setTimeout(r,0));
  newbie("assert.equal(page,'swipe');assert.equal(read().swipe.remaining,2);assert(app.innerHTML.includes('프로필 1 / 2'));assert(app.innerHTML.includes('기존 소개'));assert(!app.innerHTML.includes('별명A'));liveHandleClick('swipe-choice',{dataset:{liked:'true'}})");
  await newbie("liveChain");await new Promise(r=>setTimeout(r,0));
  newbie("assert.equal(read().swipe.remaining,1);assert(app.innerHTML.includes('프로필 2 / 2'));liveHandleClick('swipe-choice',{dataset:{liked:'false'}})");
  await newbie("liveChain");await new Promise(r=>setTimeout(r,0));
  newbie("assert.equal(read().swipe.remaining,0);assert(read().swipe.joined);assert(app.innerHTML.includes('신청 완료'))");
  await a("liveFetch(null,{},true)");a("assert(modalOpen);assert.equal(read().swipe.remaining,1)");
 }finally{Date.now=old}
});

test('Saturday newcomer sees an anonymous profile before answering then swipes after answering with the existing match constraint',async()=>{
 const d=freshState(),old=Date.now,start=Date.parse('2027-01-08T21:00:00+09:00');Date.now=()=>start-3600000;
 try{
  const a=client(d),b=client(d);await new Promise(r=>setTimeout(r,5));
  await a("liveRequest('signup',{nick:'기존 회원',password:'1234',relationship:'없음',position:'M',appeal:'기존 프로필'},true)");
  await command(d,'master','alias',{id:a('getSession()'),alias:'기존 별명',approve:true});
  d.swipeStart=start;await command(d,'master','question',{text:'오늘 질문',options:['A','B','C']});
  Date.now=()=>start+2*3600000;maintain(d);
  await b("liveRequest('signup',{nick:'새 회원',password:'1234',relationship:'없음',position:'M',appeal:'신규 프로필'},true)");
  await command(d,'master','alias',{id:b('getSession()'),alias:'새 별명',approve:true});
  await b("liveFetch(null,{},false)");
  b("assert(modalOpen);closeModal();liveHandleClick('swipe-open-page',{dataset:{}})");
  await new Promise(r=>setTimeout(r,0));
  b(`assert.equal(page,'swipe');assert.equal(read().swipe.canVote,false);assert(app.innerHTML.includes('기존 프로필'));assert(app.innerHTML.includes('토요일 질문 답변하기'));assert(app.innerHTML.includes('data-liked="true" disabled'));assert(!app.innerHTML.includes('기존 별명'));questionPrompt(read(),currentUser(read()),true)`);
  const question=d.saturdayQuestion.id,date='2027-01-09';
  await b(`handlers.submit[0]({preventDefault(){},target:{id:'saturday-answer-form',dataset:{question:${JSON.stringify(question)},date:${JSON.stringify(date)}},values:{choice:'0'},querySelector(){return null}}})`);
  b(`assert.equal(page,'swipe');assert.equal(read().swipe.canVote,true);assert(app.innerHTML.includes('기존 프로필'));assert(!app.innerHTML.includes('data-liked="true" disabled'));liveHandleClick('swipe-choice',{dataset:{liked:'true'}})`);
  await b("liveChain");await new Promise(r=>setTimeout(r,0));assert(d.swipeRound.joined.includes(b('getSession()')));
 }finally{Date.now=old}
});

test('chat message edit UI uses the original deadline, persists edits to the recipient, and hides the action after five minutes',async()=>{
 const d=freshState(),old=Date.now,at=Date.parse('2027-01-07T15:00:00Z');Date.now=()=>at;
 try{
  const a=client(d),b=client(d);await new Promise(r=>setTimeout(r,5));
  for(const [ce,n] of [[a,'A'],[b,'B']]){
   await ce(`liveRequest('signup',{nick:'수정${n}',password:'1234',position:'M',relationship:'없음',appeal:'인사'},true)`);
   await command(d,'master','alias',{id:ce('getSession()'),alias:'연어'+n,approve:true});
  }
  await a("liveRequest('match',{},true)");await b("liveRequest('match',{},true)");await a("liveFetch(null,{},true)");
  const r=d.rooms[0],roomId=r.id;assert(r);
  await a(`handlers.submit[0]({preventDefault(){},target:{id:'message-form',dataset:{roomId:${JSON.stringify(roomId)}},values:{message:'<b>수정 전</b>'},querySelector(){return null}}})`);
  await b("liveFetch(null,{},true)");
  const id=r.messages[0].id;
  a("assert.equal(page,'chat');assert(app.innerHTML.includes('data-action=\"message-edit\"'));assert(app.innerHTML.includes('&lt;b&gt;수정 전&lt;/b&gt;'))");
  b("assert(!app.innerHTML.includes('data-action=\"message-edit\"'));assert(app.innerHTML.includes('&lt;b&gt;수정 전&lt;/b&gt;'))");
  Date.now=()=>at+60000;
  a(`liveHandleClick('message-edit',{dataset:{roomId:${JSON.stringify(roomId)},messageId:${JSON.stringify(id)}}});assert(modalOpen);assert(document.getElementById('modal-root').innerHTML.includes('&lt;b&gt;수정 전&lt;/b&gt;'));assert(document.getElementById('modal-root').innerHTML.includes('04:00'))`);
  await a(`handlers.submit[0]({preventDefault(){},target:{id:'message-edit-form',dataset:{roomId:${JSON.stringify(roomId)},messageId:${JSON.stringify(id)},editUntil:${at+300000}},values:{message:'새 내용 🐟'},querySelector(){return null}}})`);
  await b("liveFetch(null,{},false)");
  a("assert(!modalOpen);assert(app.innerHTML.includes('새 내용 🐟'));assert(app.innerHTML.includes('수정됨'));assert(app.innerHTML.includes('data-action=\"message-edit\"'))");
  b("assert(app.innerHTML.includes('새 내용 🐟'));assert(app.innerHTML.includes('수정됨'));assert(!app.innerHTML.includes('수정 전'));assert(!app.innerHTML.includes('data-action=\"message-edit\"'))");
  Date.now=()=>at+299999;
  a(`liveHandleClick('message-edit',{dataset:{roomId:${JSON.stringify(roomId)},messageId:${JSON.stringify(id)}}});assert(modalOpen);assert(document.getElementById('modal-root').innerHTML.includes('00:01'))`);
  Date.now=()=>at+300000;
  a(`let editButton={dataset:{editUntil:String(${at+300000})},hidden:false,disabled:false},saveButton={disabled:false},clock={textContent:''},err={textContent:''},form={dataset:{editUntil:String(${at+300000})},querySelector:()=>saveButton};
  const getElement=document.getElementById;document.getElementById=n=>({'message-edit-form':form,'message-edit-countdown':clock,'modal-error':err}[n]||getElement(n));
  document.querySelectorAll=()=>[editButton];refreshMessageEditControls(now(read()));assert(editButton.hidden&&editButton.disabled);assert(saveButton.disabled);assert.equal(clock.textContent,'00:00');assert(err.textContent.includes('지났어요'));document.getElementById=getElement;document.querySelectorAll=()=>[];closeModal();render();assert(!app.innerHTML.includes('data-action=\"message-edit\"'));assert(app.innerHTML.includes('수정됨'))`);
  a(`liveHandleClick('message-edit',{dataset:{roomId:${JSON.stringify(roomId)},messageId:${JSON.stringify(id)}}});assert(!modalOpen)`);
 }finally{Date.now=old}
});

test('master result tabs display dates, participant lists and delete records without ending chat rooms',async()=>{
 const d=freshState(),old=Date.now,start=Date.parse('2027-01-07T21:00:00+09:00');Date.now=()=>start;
 try{
  const master=client(d),a=client(d),b=client(d);await new Promise(r=>setTimeout(r,5));
  for(const [ce,n] of [[a,'A'],[b,'B']]){
   await ce(`liveRequest('signup',{nick:'결과${n}',password:'1234',position:'M',relationship:'없음',appeal:'인사'},true)`);
   await command(d,'master','alias',{id:ce('getSession()'),alias:'연어'+n,approve:true});
  }
  d.swipeStart=start;maintain(d);
  for(const ce of [a,b]){await ce("liveFetch(null,{},true)");ce("navTo('swipe');liveHandleClick('swipe-choice',{dataset:{liked:'false'}})");await ce("liveChain");await new Promise(r=>setTimeout(r,0))}
  await master("liveRequest('master-login',{nick:'master',password:'test-only-admin-secret-123'},true)");
  master("navTo('logs');assert(app.innerHTML.includes('매칭 결과'));assert(app.innerHTML.includes('스와이핑 매칭'));assert(app.innerHTML.includes('금요일 매칭'));assert(app.innerHTML.includes('토요일 매칭'));assert(app.innerHTML.includes('일요일 매칭'));assert(app.innerHTML.includes('스와이핑 참여자 명단 (2명)'));assert(app.innerHTML.includes('결과A'));assert(app.innerHTML.includes('결과B'))");
  Date.now=()=>start+12*3600000;await master("liveFetch(null,{},true)");
  const room=d.rooms[0];assert(room);
  master("assert(app.innerHTML.includes('2027-01-07 시작'));assert(app.innerHTML.includes('매칭 완료'));assert(app.innerHTML.includes('스와이핑 랜덤'));liveHandleClick('match-results-tab',{dataset:{type:'fri'}});assert(app.innerHTML.includes('해당 매칭 기록이 없어요'));liveHandleClick('match-results-tab',{dataset:{type:'swipe'}})");
  master(`liveHandleClick('match-result-delete',{dataset:{roomId:${JSON.stringify(room.id)}}});assert(modalOpen);assert(document.getElementById('modal-root').innerHTML.includes('실제 대화방은 유지'));liveHandleClick('match-result-delete-confirm',{dataset:{roomId:${JSON.stringify(room.id)}}})`);
  await master("liveChain");await new Promise(r=>setTimeout(r,0));
  master("assert(!app.innerHTML.includes('class=\"match-result-row\"'));assert(app.innerHTML.includes('스와이핑 참여자 명단 (2명)'))");
  assert(!room.ended);await a("liveFetch(null,{},true)");a("assert.equal(page,'chat');assert(!('matchGroups' in read()))");
  master(`liveHandleClick('match-result-delete',{dataset:{groupKey:'swipe:'+ ${start}}});liveHandleClick('match-result-delete-confirm',{dataset:{groupKey:'swipe:'+ ${start}}})`);
  await master("liveChain");await new Promise(r=>setTimeout(r,0));
  master("assert(app.innerHTML.includes('해당 매칭 기록이 없어요'))");assert(!room.ended);
 }finally{Date.now=old}
});

test('chat identity guessing menu opens nickname list, confirm and private reward result; repeat is disabled',async()=>{
 const d=freshState(),a=client(d);await new Promise(r=>setTimeout(r,5));
 await a("liveRequest('signup',{nick:'추리자',password:'goodpass123',relationship:'없음',position:'M',appeal:'인사'},true)");
 const id=a('getSession()');await command(d,'master','alias',{id,alias:'달',approve:true});
 d.users.push({id:'guess-peer',nick:'정답🐟',alias:'별',status:'approved',position:'M'},{id:'guess-extra',nick:'다른 회원',alias:'바다',status:'approved',position:'M'});
 const {createRoom}=await import('../src/engine.js');const room=createRoom(d,id,'guess-peer');
 await a("liveFetch(null,{},true)");
 a(`assert(app.innerHTML.includes('정체 맞추기'));assert(app.innerHTML.indexOf('정체 확인하기')<app.innerHTML.indexOf('정체 맞추기'));liveHandleClick('identity-guess',{dataset:{}});assert(document.getElementById('modal-root').innerHTML.includes('정답🐟'));assert(document.getElementById('modal-root').innerHTML.includes('다른 회원'));assert(!document.getElementById('modal-root').innerHTML.includes('guess-peer'));assert(!document.getElementById('modal-root').innerHTML.includes('추리자'));`);
 a(`liveHandleClick('identity-guess-pick',{dataset:{roomId:${JSON.stringify(room.id)},nick:'정답🐟'}});assert(document.getElementById('modal-root').innerHTML.includes('다시 선택'));assert(document.getElementById('modal-root').innerHTML.includes('도전 기회가 사용됩니다'));`);
 a(`liveHandleClick('identity-guess-confirm',{dataset:{roomId:${JSON.stringify(room.id)},nick:'정답🐟'},disabled:false})`);
 await a("liveChain");await new Promise(r=>setTimeout(r,0));
 a(`assert(document.getElementById('modal-root').innerHTML.includes('정답이에요!'));assert(document.getElementById('modal-root').innerHTML.includes('1개 획득'));assert(app.innerHTML.includes('data-action="identity-guess" disabled'));assert(app.innerHTML.includes('성공 ·'));assert.equal(currentChat(read(),getSession()).nicks['guess-peer'],'')`);
});

test('read receipts render only on sent messages and acknowledge only received messages visible in the selected foreground chat',async()=>{
 const d=freshState(),a=client(d);await new Promise(r=>setTimeout(r,5));
 await a("liveRequest('signup',{nick:'읽는사람',password:'goodpass123',relationship:'없음',position:'M',appeal:'테스트'},true)");
 const id=a('getSession()');await command(d,'master','alias',{id,alias:'달',approve:true});
 d.users.push({id:'read-peer',nick:'보낸사람',alias:'별',status:'approved',position:'M'},{id:'read-other',nick:'다른사람',alias:'바다',status:'approved',position:'M'});
 const {createRoom}=await import('../src/engine.js'),other=createRoom(d,id,'read-other'),room=createRoom(d,id,'read-peer');
 const t=Date.now();
 room.messages.push({id:'received-visible',from:'read-peer',text:'현재 화면',time:t},{id:'received-below',from:'read-peer',text:'화면 밖',time:t},{id:'sent-unread',from:id,text:'안 읽은 답장',time:t},{id:'sent-read',from:id,text:'읽은 답장',time:t,readAt:t});
 other.messages.push({id:'other-msg',from:'read-other',text:'다른 방',time:t});
 await a("liveFetch(null,{},true)");
 a(`assert(app.innerHTML.includes('class="msg-read-status is-unread">안읽음'));assert(app.innerHTML.includes('class="msg-read-status is-read">읽음'));assert.equal((app.innerHTML.match(/class="msg-read-status/g)||[]).length,2);assert(app.innerHTML.includes('data-receipt-id="received-visible"'));assert(app.innerHTML.includes('data-receipt-id="received-below"'));`);
 a(`const originalGet=document.getElementById, readForm={dataset:{roomId:${JSON.stringify(room.id)}}},mockNodes=[
  {dataset:{receiptId:'received-visible'},getBoundingClientRect:()=>({top:60,bottom:95})},
  {dataset:{receiptId:'received-below'},getBoundingClientRect:()=>({top:810,bottom:850})},
  {dataset:{receiptId:'sent-unread'},getBoundingClientRect:()=>({top:100,bottom:130})},
  {dataset:{receiptId:'other-msg'},getBoundingClientRect:()=>({top:140,bottom:170})}
 ],mockList={scrollHeight:1000,clientHeight:700,scrollTop:0,getBoundingClientRect:()=>({top:30,bottom:730}),querySelectorAll:()=>mockNodes};document.getElementById=n=>n==='message-form'?readForm:n==='messages'?mockList:originalGet(n);
 document.visibilityState='hidden';assert(!syncReadReceipts());document.visibilityState='visible';modalOpen=true;assert(!syncReadReceipts());modalOpen=false;
 page='home';assert(!syncReadReceipts());page='chat';readForm.dataset.roomId=${JSON.stringify(other.id)};assert(!syncReadReceipts());readForm.dataset.roomId=${JSON.stringify(room.id)};assert(syncReadReceipts());`);
 await a("liveChain");await new Promise(r=>setTimeout(r,0));
 assert(Number.isFinite(room.messages[0].readAt));assert.equal(room.messages[1].readAt,undefined);assert.equal(room.messages[2].readAt,undefined);assert.equal(other.messages[0].readAt,undefined);
 a(`assert(!syncReadReceipts());mockNodes[1].getBoundingClientRect=()=>({top:120,bottom:160});assert(syncReadReceipts());`);
 await a("liveChain");await new Promise(r=>setTimeout(r,0));
 assert(Number.isFinite(room.messages[1].readAt));assert.equal(other.messages[0].readAt,undefined);
 a("document.getElementById=originalGet;assert(!syncReadReceipts())");
});

test('profile opt-in requests permission on tap, subscribes the current browser and disables it; notification routes to the right room',async()=>{
 const d=freshState(),a=client(d);await new Promise(r=>setTimeout(r,5));
 await a("liveRequest('signup',{nick:'알림테스트',password:'goodpass123',relationship:'없음',position:'M',appeal:'테스트'},true)");
 const id=a('getSession()');await command(d,'master','alias',{id,alias:'달',approve:true});
 const peer={id:'push-client-peer',nick:'상대방',alias:'별',status:'approved',position:'M'};d.users.push(peer);
 const {createRoom}=await import('../src/engine.js'),room=createRoom(d,id,peer.id);
 await a("liveFetch(null,{},true)");
 const P=await import('../src/push.js'),pair=await crypto.subtle.generateKey({name:'ECDH',namedCurve:'P-256'},true,['deriveBits']),sub={endpoint:'https://fcm.googleapis.com/fcm/send/client-test',keys:{p256dh:P.b64url(await crypto.subtle.exportKey('raw',pair.publicKey)),auth:P.b64url(crypto.getRandomValues(new Uint8Array(16)))}};
 a(`globalThis.isSecureContext=true;globalThis.PushManager=function(){};let requestCount=0,registered=false,subscription=null;
 globalThis.Notification={permission:'default',requestPermission(){requestCount++;this.permission='granted';return Promise.resolve('granted')}};
 const manager={async getSubscription(){return subscription},async subscribe(opts){assert(opts.userVisibleOnly);assert.equal(opts.applicationServerKey.length,65);subscription={options:{applicationServerKey:opts.applicationServerKey},toJSON:()=>(${JSON.stringify(sub)}),unsubscribe:async()=>{subscription=null;return true}};return subscription}};
 const reg={pushManager:manager};globalThis.navigator={serviceWorker:{register:async(path)=>{assert.equal(path,'/sw.js');registered=true;return reg},ready:Promise.resolve(reg),addEventListener(){}}};
 page='profile';render();assert(app.innerHTML.includes('새 메시지 알림'));assert(app.innerHTML.includes('알림 켜기'));
 `);
 const enable=a("togglePush(true)");a("assert.equal(requestCount,1)");await enable;
 a("assert(registered);assert(subscription);assert(read().pushEnabled);assert(app.innerHTML.includes('알림 끄기'))");assert(d.pushSubscriptions[id]?.length===1);
 await a("togglePush(false)");a("assert(!subscription);assert(!read().pushEnabled);assert(app.innerHTML.includes('알림 켜기'))");assert(!d.pushSubscriptions[id]);
 a(`pendingPushRoom=${JSON.stringify(room.id)};assert(openPendingPushRoom(read()));assert.equal(page,'chat');assert.equal(selectedChatId,${JSON.stringify(room.id)});assert(pushViewingQuery().includes(encodeURIComponent(selectedChatId)));document.visibilityState='hidden';assert.equal(pushViewingQuery(),'');document.visibilityState='visible';modalOpen=true;assert.equal(pushViewingQuery(),'');modalOpen=false`);
});

test('Android first visit offers real public APK once; profile install button can reopen manually',async()=>{
 const storage=new Map(),sessionStorage={getItem:k=>storage.get(k)||null,setItem:(k,v)=>storage.set(k,v),removeItem:k=>storage.delete(k)};
 const a=client(freshState(),{navigator:{userAgent:'Mozilla/5.0 (Linux; Android 15; SM-S928N)'},sessionStorage});
 await new Promise(r=>setTimeout(r,10));
 a("assert(appInstallReady);assert(appInstallShowing);assert(modalOpen);assert(document.getElementById('modal-root').innerHTML.includes('연어팅 앱을 설치하시겠습니까?'));assert(document.getElementById('modal-root').innerHTML.includes('href=\"/downloads/salmonchat.apk\"'));assert(document.getElementById('modal-root').innerHTML.includes('download=\"salmonchat.apk\"'));assert(!document.getElementById('modal-root').innerHTML.includes('아이폰 · 아이패드'));assert(!app.innerHTML.includes('data-action=\"app-install-open\"'))");
 assert.equal(storage.get('salmonchat-app-install-offer-v1'),'1');
 a("liveHandleClick('modal-close',{dataset:{}});assert(!modalOpen);render();assert(!modalOpen);assert(liveHandleClick('app-install-open',{dataset:{}}));assert(appInstallShowing);closeModal()");
 const b=client(freshState(),{navigator:{userAgent:'Android'},sessionStorage});
 await new Promise(r=>setTimeout(r,10));
 b("assert(!modalOpen);assert(appInstallOffered);assert(!maybeAppInstall())");
});

test('iPhone/iPad get Safari installation directions rather than APK; desktop does not interrupt login',async()=>{
 const i=client(freshState(),{navigator:{userAgent:'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X)'}});
 const ipad=client(freshState(),{navigator:{userAgent:'Macintosh',platform:'MacIntel',maxTouchPoints:5}});
 const pc=client(freshState(),{navigator:{userAgent:'Mozilla/5.0 (Windows NT 10.0; Win64; x64)'}});
 await new Promise(r=>setTimeout(r,10));
 for(const a of [i,ipad])a("assert(appInstallShowing);assert(document.getElementById('modal-root').innerHTML.includes('홈 화면에 추가'));assert(!document.getElementById('modal-root').innerHTML.includes('href=\"/downloads/salmonchat.apk\"'))");
 pc("assert(!modalOpen);assert(liveHandleClick('app-install-open',{dataset:{}}));assert(document.getElementById('modal-root').innerHTML.includes('홈 화면에 추가'));assert(document.getElementById('modal-root').innerHTML.includes('href=\"/downloads/salmonchat.apk\"'))");
});

test('APK launch, standalone iOS, ongoing chat and matching notice never display competing install popups',async()=>{
 const storage=new Map(),sessionStorage={getItem:k=>storage.get(k)||null,setItem:(k,v)=>storage.set(k,v)};
 const location={href:'https://salmonchat.pages.dev/?from=android-app&chat=room123'},history={replaceState:(a,b,url)=>{location.href=url}};
 const a=client(freshState(),{navigator:{userAgent:'Android'},window:{location,history},sessionStorage});
 const pwa=client(freshState(),{navigator:{userAgent:'iPhone',standalone:true}});
 await new Promise(r=>setTimeout(r,10));
 a("assert(appInstallWrapper);assert(!modalOpen);assert.equal(pendingPushRoom,'room123');assert(!maybeAppInstall())");
 assert.equal(location.href,'https://salmonchat.pages.dev/');
 assert.equal(storage.get('salmonchat-android-wrapper-v1'),'1');
 pwa("assert(!modalOpen);assert(isInstalledApp())");
 a("appInstallWrapper=false;pendingPushRoom='';appInstallOffered=false;page='chat';assert(!maybeAppInstall());page='home';modal('토요일 질문','먼저 답해주세요');assert(!maybeAppInstall());assert(document.getElementById('modal-root').innerHTML.includes('토요일 질문'));closeModal();assert(!maybeAppInstall());assert(appInstallOffered)");
});

test('public APK lives in the static Pages output and has download-specific headers',()=>{
 const apk=fs.readFileSync(new URL('../public/downloads/salmonchat.apk',import.meta.url));
 const headers=fs.readFileSync(new URL('../public/_headers',import.meta.url),'utf8');
 const routes=JSON.parse(fs.readFileSync(new URL('../public/_routes.json',import.meta.url),'utf8'));
 assert.equal(apk.subarray(0,4).toString('hex'),'504b0304');
 assert(apk.includes(Buffer.from('APK Sig Block 42')));
 assert(apk.includes(Buffer.from('https://salmonchat.pages.dev/?from=android-app')));
 assert.match(headers,/\/downloads\/salmonchat\.apk\s+Content-Type: application\/vnd\.android\.package-archive\s+Content-Disposition: attachment; filename="salmonchat\.apk"\s+Cache-Control: no-cache/);
 assert.deepEqual(routes.include,['/api/*']);
 assert.match(code,/APP_INSTALL_APK='\/downloads\/salmonchat\.apk'/);
});

test('master approval no longer requires typing a name; bulk action confirms and rerolls all accounts through server',async()=>{
 const d=freshState(),a=client(d);
 await new Promise(r=>setTimeout(r,5));
 await a("liveRequest('master-login',{nick:'master',password:'test-only-admin-secret-123'},true)");
 d.users.push({id:'pending-animal',nick:'새 회원',alias:'',status:'pending',position:'M',relationship:'없음',appeal:'소개',created:Date.now()},{id:'old-animal',nick:'기존',alias:'별빛',status:'approved',position:'M',relationship:'없음',appeal:'소개',created:Date.now()});
 await a("liveFetch(null,{},true)");a("page='members';render();assert(app.innerHTML.includes('일괄 수정하기'));aliasDialog(user(read(),'pending-animal'),true);assert(!document.getElementById('modal-root').innerHTML.includes('alias-form'));assert(document.getElementById('modal-root').innerHTML.includes('alias-auto-approve'));assert(liveHandleClick('alias-auto-approve',{dataset:{id:'pending-animal'}}))");
 await new Promise(r=>setTimeout(r,20));assert.equal(d.users[0].status,'approved');const oldAliases=d.users.map(u=>u.alias);
 a("assert(liveHandleClick('alias-bulk',{dataset:{}}));assert(document.getElementById('modal-root').innerHTML.includes('승인 대기 포함'));assert(liveHandleClick('alias-bulk-confirm',{dataset:{}}))");
 await new Promise(r=>setTimeout(r,20));assert(d.users.every((u,i)=>u.alias!==oldAliases[i]));
 a("assert(!modalOpen);assert(app.innerHTML.includes('일괄 수정하기'))");
});
test('designated and master priority picker displays the weekly exclusion from scoped server projection',async()=>{
 const d=freshState(),a=client(d);await new Promise(r=>setTimeout(r,5));
 a(`const p={id:'p',nick:'마스터요청자',position:'M',status:'approved'},x={id:'x',alias:'수박 먹는 수달',nick:'상대',position:'M',status:'approved',matchBlocked:'이번 주 이미 매칭된 상대'},state={...initial(),users:[p,x],rooms:[]};assert.equal(selectionStatus(state,x,false,p.id),'이번 주 이미 매칭된 상대');assert(pickerCard(state,x,false,'',p.id).includes('이번 주 이미 매칭된 상대'));assert(pickerCard(state,x,false,'',p.id).includes('disabled'));delete x.matchBlocked;state.priorityRequests=[{id:'q',userId:'p',status:'pending',matchBlockedTargets:{x:'이번 주 이미 매칭된 상대'}}];assert.equal(selectionStatus(state,x,true,p.id),'이번 주 이미 매칭된 상대');assert.equal(validPriority(state,'q','x'),null)`);
});

test('chat composer has a photo picker; confirmed image is sent as its own message, enlarged and not text-editable',async()=>{
 const d=freshState(),a=client(d);
 await new Promise(r=>setTimeout(r,5));
 await a("liveRequest('signup',{nick:'사진보내기',password:'1234',relationship:'없음',position:'M',appeal:'소개'})");
 const id=a('getSession()');d.users.find(u=>u.id===id).status='approved';d.users.push({id:'photo-peer',nick:'상대',alias:'수박 먹는 수달',status:'approved',position:'M',relationship:'없음',appeal:'소개'});
 const Engine=await import('../src/engine.js');const room=Engine.createRoom(d,id,'photo-peer');await a("liveFetch(null,{},true)");a("page='chat';render();assert(app.innerHTML.includes('data-action=\"chat-photo-pick\"'));assert(app.innerHTML.includes('aria-label=\"사진 첨부하기\"'))");
 const fixture=fs.readFileSync(new URL('./photo.test.js',import.meta.url),'utf8').match(/const JPEG='([^']+)'/)[1];
 await a(`prepareChatPhoto=async()=>({data:'data:image/jpeg;base64,${fixture}',base64:'${fixture}'});selectedChatPhoto({files:[{size:500,type:'image/jpeg'}],dataset:{roomId:'${room.id}',owner:getSession()},value:'test.jpg'})`);
 a("assert(modalOpen);assert(document.getElementById('modal-root').innerHTML.includes('사진 보내기'));assert(document.getElementById('modal-root').innerHTML.includes('보낼 사진 미리보기'))");
 assert.equal(room.messages.length,0);await a("sendChatPhoto()");assert.equal(room.messages.length,1);const m=room.messages[0];assert(m.photo);
 a(`assert(!modalOpen);assert(app.innerHTML.includes('chat-photo-thumb'));assert(app.innerHTML.includes('/api/photo?room='));assert(!canEditChatMessage(currentChat(read(),getSession()),getSession(),currentChat(read(),getSession()).messages[0],Date.now()));viewChatPhoto('${room.id}','${m.id}');assert(document.getElementById('modal-root').innerHTML.includes('사진 보기'));assert(document.getElementById('modal-root').innerHTML.includes('chat-photo-full'));closeModal()`);
});

test('one automatic installation offer persists across browser tabs and restarts, migrates the old session flag, and is not offered in installed app',async()=>{
 const durable=new Map(),localStorage={getItem:k=>durable.get(k)||null,setItem:(k,v)=>durable.set(k,v)};
 const navigator={userAgent:'Android'};
 const a=client(freshState(),{navigator,localStorage});
 await new Promise(r=>setTimeout(r,10));
 a("assert(appInstallShowing);assert(modalOpen);closeModal()");
 assert.equal(durable.get('salmonchat-app-install-offer-v1'),'1');
 // Fresh client with no shared sessionStorage, only persisted browser storage.
 const b=client(freshState(),{navigator,localStorage});
 await new Promise(r=>setTimeout(r,10));
 b(`assert(appInstallOffered);assert(!modalOpen);assert(!maybeAppInstall());
 const u={id:'me',nick:'회원',alias:'연어',status:'approved',position:'M'},profile=profileMember(initial(),u);
 const push=profile.indexOf('data-action="push-enable"'),install=profile.indexOf('data-action="app-install-open"');
 assert(push>=0&&install>push);assert(profile.slice(install).includes('설치하기'));
 assert.equal(profile.match(/data-action="app-install-open"/g).length,1);
 assert(liveHandleClick('app-install-open',{dataset:{}}));assert(document.getElementById('modal-root').innerHTML.includes('연어팅 설치하기'));closeModal();assert(!maybeAppInstall());
 `);
 // The former tab-only dismissal is promoted to durable storage on upgrade.
 durable.clear();
 const oldSession={getItem:k=>k==='salmonchat-app-install-offer-v1'?'1':null,setItem(){}};
 const c=client(freshState(),{navigator,localStorage,sessionStorage:oldSession});
 await new Promise(r=>setTimeout(r,10));c("assert(!modalOpen);assert(appInstallOffered)");
 assert.equal(durable.get('salmonchat-app-install-offer-v1'),'1');
 durable.clear();
 const installed=client(freshState(),{navigator:{userAgent:'iPhone',standalone:true},localStorage});
 await new Promise(r=>setTimeout(r,10));installed("assert(isInstalledApp());assert(!modalOpen);assert(appInstallOffered)");
 assert.equal(durable.get('salmonchat-app-install-offer-v1'),'1');
});

test('incoming messages and receipts update chat siblings without replacing the composer or moving Korean IME caret',async()=>{
 const a=client(freshState());await new Promise(r=>setTimeout(r,5));
 a(`{const fixture=initial(),me={id:'a',nick:'회원A',alias:'연어',status:'approved',position:'M'},peer={id:'b',nick:'회원B',alias:'수달',status:'approved',position:'M'};
 fixture.users=[me,peer];const room=createRoom(fixture,'a','b');const t=Date.now();
 room.messages.push({id:'p0',from:'a',text:'먼저 보낸 메세지',time:t});
 liveApply({id:'a',state:structuredClone(fixture),revision:1},true);
 assert.equal(page,'chat');assert.equal(lastRenderedSession,'a');
 let rootWrites=0,focusCalls=0,selectionCalls=0,composerWrites=0;
 const originalMarkup=app.innerHTML;
 Object.defineProperty(app,'innerHTML',{get:()=>originalMarkup,set:()=>{rootWrites++},configurable:true});
 const input={id:'message-input',value:'한글 입력 중입니다',selectionStart:3,selectionEnd:4,selectionDirection:'forward',scrollTop:6,style:{height:'66px'},focus(){focusCalls++},setSelectionRange(){selectionCalls++}};
 const form={dataset:{roomId:room.id},querySelector:()=>input};
 Object.defineProperty(form,'innerHTML',{set(){composerWrites++}});
 const list={id:'messages',innerHTML:'먼저 보낸 메세지',scrollHeight:500,clientHeight:300,scrollTop:200};
 const nodes=()=>({'.side':{innerHTML:'side'},'.topbar':{innerHTML:'top'},'.mobile-nav':{innerHTML:'nav'}});
 const regions=nodes(),head={innerHTML:'header'};let request=null;
 const currentChatNode={dataset:{roomId:room.id},querySelector:sel=>({'#message-form':form,'#messages':list,'.chat-header':head,'.chat-requests':request})[sel]||null,insertBefore(el,target){assert.equal(target,list);request=el}};
 const shell={querySelector:sel=>sel==='.chat-page > .chat'?currentChatNode:regions[sel]||null};
 app.querySelector=sel=>sel==='.chat-shell'?shell:null;
 const getOld=document.getElementById;document.getElementById=id=>({'messages':list,'message-form':form,'message-input':input})[id]||getOld(id);
 document.activeElement=input;document.createElement=tag=>{
  assert.equal(tag,'template');let markup='';
  const template={set innerHTML(s){markup=s},content:{querySelector(sel){assert.equal(sel,'.chat-shell');const n=nodes();
    const m=markup.match(/<div class="chat-messages" id="messages">([\\s\\S]*?)<form id="message-form"/);assert(m);
    const newList={innerHTML:m[1]},newHead={innerHTML:markup.slice(markup.indexOf('<div class="chat-header">'),markup.indexOf('<div class="chat-messages"'))};
    const rq=markup.includes('class="chat-requests"')?{innerHTML:'받은 요청',cloneNode(){return {innerHTML:this.innerHTML,remove(){request=null}}}}:null;
    const newChat={dataset:{roomId:room.id},querySelector:k=>({'#message-form':{dataset:{roomId:room.id}},'#messages':newList,'.chat-header':newHead,'.chat-requests':rq})[k]||null};
    return {querySelector:k=>k==='.chat-page > .chat'?newChat:n[k]||null}
  }}};
  return template
 };
 // Simulate an ongoing Korean syllable composition and a selected substring.
 composingChatInput=input;
 room.messages.push({id:'p1',from:'b',text:'지금 답장 도착',time:t+1});room.messages[0].readAt=t+1;
 liveApply({id:'a',state:structuredClone(fixture),revision:2},false);
 assert(list.innerHTML.includes('지금 답장 도착'));assert(list.innerHTML.includes('읽음'));
 assert.equal(rootWrites,0);assert.equal(composerWrites,0);assert.equal(focusCalls,0);assert.equal(selectionCalls,0);
 assert.equal(document.activeElement,input);assert.equal(composingChatInput,input);assert.equal(input.value,'한글 입력 중입니다');
 assert.equal(input.selectionStart,3);assert.equal(input.selectionEnd,4);assert.equal(input.selectionDirection,'forward');assert.equal(input.style.height,'66px');assert.equal(input.scrollTop,6);
 assert.equal(chatDrafts.get(room.id),input.value);
 input.value='한글 입력 중입니다!';input.selectionStart=6;input.selectionEnd=6;
 room.messages.push({id:'p2',from:'b',text:'다음 메시지',time:t+2});
 liveApply({id:'a',state:structuredClone(fixture),revision:3},true);
 assert(list.innerHTML.includes('다음 메시지'));assert.equal(rootWrites,0);assert.equal(input.selectionStart,6);assert.equal(input.value,'한글 입력 중입니다!');
 }`);
});

test('mobile chat follows the iOS visual viewport height and pan offset, preserves message scroll, and restores after keyboard dismissal',async()=>{
 const callbacks={},visualViewport={height:844,width:390,offsetTop:0,scale:1,addEventListener(type,cb){callbacks[type]=cb}};
 const a=client(freshState(),{window:{innerHeight:844,innerWidth:390,visualViewport}});
 await new Promise(r=>setTimeout(r,5));
 a(`const values={},flags={},root={style:{setProperty(k,v){values[k]=v}},classList:{toggle(k,v){flags[k]=v}}};
 document.documentElement=root;
 const input={id:'message-input',value:'답장을 쓰는 중',selectionStart:3,selectionEnd:3,focus(){throw Error('must not refocus input')}};
 const getOld=document.getElementById,list={scrollHeight:1000,clientHeight:640,scrollTop:360};
 document.getElementById=id=>id==='messages'?list:id==='message-input'?input:getOld(id);
 updateChatViewport();assert.equal(values['--chat-viewport-height'],'844px');assert.equal(values['--chat-viewport-top'],'0px');assert.equal(flags['chat-keyboard-open'],false);
 document.activeElement=input;handlers.focusin[0]({target:input});
 `);
 // Safari reports the keyboard resize and viewport scroll separately.
 visualViewport.height=512;
 callbacks.resize();
 a(`assert.equal(values['--chat-viewport-height'],'512px');assert.equal(flags['chat-keyboard-open'],true);assert.equal(list.scrollTop,1000);list.clientHeight=380;list.scrollTop=620`);
 visualViewport.offsetTop=212;
 callbacks.scroll();
 a(`assert.equal(values['--chat-viewport-top'],'212px');assert.equal(values['--chat-viewport-height'],'512px');
 assert.equal(input.value,'답장을 쓰는 중');assert.equal(input.selectionStart,3);assert.equal(document.activeElement,input);
 // A user scrolling old messages must not jump down on subsequent viewport events.
 list.scrollTop=70`);
 visualViewport.offsetTop=186;
 callbacks.scroll();
 a("assert.equal(values['--chat-viewport-top'],'186px');assert.equal(list.scrollTop,70)");
 // Keyboard dismissal restores the full rectangle, even when offset changes first.
 visualViewport.offsetTop=0;callbacks.scroll();
 visualViewport.height=844;callbacks.resize();
 a(`document.activeElement=null;handlers.focusout[0]({target:input});
 assert.equal(values['--chat-viewport-top'],'0px');assert.equal(values['--chat-viewport-height'],'844px');assert.equal(flags['chat-keyboard-open'],false);assert.equal(list.scrollTop,70);
 // Android's resizes-content path also removes the gap above the keyboard.
 document.activeElement=input;window.innerHeight=500;window.visualViewport.height=500;updateChatViewport();
 assert.equal(values['--chat-viewport-height'],'500px');assert(flags['chat-keyboard-open']);
 // Rotation resets the previous portrait baseline.
 document.activeElement=null;window.innerHeight=390;window.innerWidth=844;window.visualViewport.height=390;window.visualViewport.width=844;updateChatViewport();assert.equal(flags['chat-keyboard-open'],false);
 // Home and other pages must not retain a keyboard class.
 document.getElementById=getOld;updateChatViewport();assert.equal(flags['chat-keyboard-open'],false);
 `);
 const html=fs.readFileSync(new URL('../public/index.html',import.meta.url),'utf8');
 assert(html.includes('.chat-shell{position:fixed;top:var(--chat-viewport-top,0px);'));
 assert(html.includes('.chat-shell>.main:has(.composer textarea:focus){padding-bottom:0}'));
 assert(html.includes('html.chat-keyboard-open .chat-shell{--chat-bottom-inset:0px}'));
 assert(html.includes('height:100%;min-height:0;overflow:hidden;overscroll-behavior:none'));
});

test('read receipt viewport clipping uses offset as well as height on iOS',async()=>{
 const a=client(freshState(),{window:{visualViewport:{height:300,offsetTop:180,scale:1,width:390,addEventListener(){}}}});
 await new Promise(r=>setTimeout(r,5));
 a(`const {height,top}=chatViewportBounds();assert.equal(top,180);assert.equal(height,300);
 let fixture=initial();fixture.users=[{id:'a',nick:'회원A',alias:'연어',status:'approved',position:'M'},{id:'b',nick:'회원B',alias:'수달',status:'approved',position:'M'}];
 const room=createRoom(fixture,'a','b');room.messages.push(...['above','visible','below'].map(id=>({from:'b',id,text:id,time:Date.now()})));
 liveApply({id:'a',state:fixture,revision:1},true);
 const getOld=document.getElementById,form={dataset:{roomId:room.id}},nodes=[['above',130,160],['visible',400,440],['below',510,540]].map(([id,top,bottom])=>({dataset:{receiptId:id},getBoundingClientRect:()=>({top,bottom})}));
 const list={getBoundingClientRect:()=>({top:100,bottom:560}),querySelectorAll:()=>nodes};
 document.getElementById=id=>id==='messages'?list:id==='message-form'?form:getOld(id);
 let sent=null;liveRequest=(action,payload)=>{sent={action,payload};return Promise.resolve()};
 assert(syncReadReceipts());assert.equal(sent.action,'message-read');assert.deepEqual(Array.from(sent.payload.messageIds),['visible']);
 `);
});

test('chat header report action, member confirmation, master popup and report list respect explicit transcript viewing',async()=>{
 const a=client(freshState());await new Promise(r=>setTimeout(r,5));
 await a(`(async()=>{
 const d=initial(),me={id:'a',nick:'회원A',alias:'연어',status:'approved',position:'M'},peer={id:'b',nick:'회원B',alias:'수달',status:'approved',position:'M'};
 d.users=[me,peer];const r=createRoom(d,'a','b');r.messages.push({id:'first',from:'b',text:'대화 전문 <확인>',time:Date.now()});
 liveApply({id:'a',state:d,revision:1},true);
 assert(app.innerHTML.includes('class="btn chat-report-btn"'));assert(app.innerHTML.indexOf('data-action="chat-report"')<app.innerHTML.indexOf('id="chat-menu-toggle"'));
 confirmChatReport(r.id);let modalHtml=document.getElementById('modal-root').innerHTML;
 assert(modalHtml.includes('신고 시점까지의 전체 대화와 사진'));assert(modalHtml.includes('data-action="chat-report-confirm"'));closeModal();
 r.reportSubmitted=true;assert.match(chatMember(d,me),/class="btn chat-report-btn"[^>]+disabled/);delete r.reportSubmitted;
 const q={id:'report1',roomId:r.id,reporterId:'a',peerId:'b',participants:[{id:'a',nick:'회원A',alias:'연어'},{id:'b',nick:'회원B',alias:'수달'}],createdAt:Date.now(),viewedAt:null,messageCount:1};
 const admin=initial();admin.chatReports=[];admin.users=[me,peer];
 liveApply({id:'master',state:structuredClone(admin),revision:2},true);assert(!modalOpen);
 admin.chatReports=[q];liveApply({id:'master',state:structuredClone(admin),revision:3},false);
 modalHtml=document.getElementById('modal-root').innerHTML;
 assert(modalHtml.includes('신고가 들어왔습니다.'));assert(modalHtml.includes('대화 내용을 열람하시겠습니까?'));assert(!modalHtml.includes('대화 전문 &lt;확인&gt;'));
 closeModal();render();assert(!modalOpen);page='reports';render();assert(app.innerHTML.includes('신고 관리'));assert(app.innerHTML.includes('미열람'));assert(!app.innerHTML.includes('대화 전문 &lt;확인&gt;'));
 const detail={...q,viewedAt:Date.now(),messages:r.messages};
 const oldRequest=liveRequest;let requested=false;liveRequest=async(action,payload)=>{assert.equal(action,'report-view');assert.equal(payload.reportId,q.id);requested=true;return {report:detail}};
 await openChatReport(q.id);assert(requested);modalHtml=document.getElementById('modal-root').innerHTML;
 assert(modalHtml.includes('신고된 대화 전문'));assert(modalHtml.includes('대화 전문 &lt;확인&gt;'));assert(modalHtml.includes('회원B (수달)'));
 liveRequest=oldRequest;
 })()`);
});

test('block controls render above notification settings, in chat menu, and master member and request management',async()=>{
 const a=client(freshState());await new Promise(r=>setTimeout(r,5));
 a(`
 const d=initial(),me={id:'a',nick:'회원A',alias:'연어',status:'approved',position:'M'},peer={id:'b',nick:'회원B',alias:'수달',status:'approved',position:'M'};
 d.users=[me,peer];const r=createRoom(d,'a','b');
 d.myBlockRequests=[{id:'q',targetName:'회원B',reason:'사유',status:'pending'}];
 liveApply({id:'a',state:d,revision:1},true);page='profile';render();
 assert(app.innerHTML.indexOf('data-action="block-request-open"')>=0);
 assert(app.innerHTML.indexOf('data-action="block-request-open"')<app.innerHTML.indexOf('새 메시지 알림'));
 assert(app.innerHTML.includes('승인 대기'));openBlockRequest();
 let markup=document.getElementById('modal-root').innerHTML;
 assert(markup.includes('name="name"'));assert(markup.includes('name="reason"'));assert(markup.includes('차단 요청하기'));closeModal();
 page='chat';chatMenuRoomId=r.id;render();
 assert.match(app.innerHTML,/data-action="chat-block" disabled/);assert(app.innerHTML.includes('먼저 신고하기를 눌러 주세요'));confirmChatBlock();assert(!modalOpen);
 r.reportSubmitted=true;render();assert.match(app.innerHTML,/data-action="chat-block" >/);confirmChatBlock();
 markup=document.getElementById('modal-root').innerHTML;assert(markup.includes('data-action="chat-block-confirm"'));assert(markup.includes('승인 전에는 대화가 유지'));closeModal();
 r.chatBlockStatus='pending';render();assert.match(app.innerHTML,/data-action="chat-block" disabled/);assert(app.innerHTML.includes('차단 승인 대기'));confirmChatBlock();assert(!modalOpen);
 r.chatBlockStatus='rejected';render();assert.match(app.innerHTML,/data-action="chat-block" disabled/);assert(app.innerHTML.includes('차단 요청 반려'));
 d.blockRequests=[{id:'q',requesterId:'a',requesterNick:'회원A',targetName:'회원B',targetId:'b',reason:'사유 <확인>',status:'pending',createdAt:Date.now()}];d.pairBlocks=[];
 liveApply({id:'master',state:d,revision:2},true);page='members';render();
 assert(app.innerHTML.includes('data-action="admin-block-open"'));
 openAdminBlockMember('a');markup=document.getElementById('modal-root').innerHTML;
 assert(markup.includes('회원 차단 설정'));assert(markup.includes('value="b"'));assert(!markup.includes('value="a"'));closeModal();
 page='blocks';render();assert(app.innerHTML.includes('차단 요청'));assert(app.innerHTML.includes('사유 &lt;확인&gt;'));openBlockRequestReview('q');
 markup=document.getElementById('modal-root').innerHTML;assert(markup.includes('value="b" selected'));assert(markup.includes('승인하고 차단하기'));closeModal();
 d.blockRequests.push({id:'chatq',source:'chat',reportId:'rep1',roomId:r.id,requesterId:'a',requesterNick:'회원A',targetName:'수달',targetId:'b',reason:'대화 중 신고 후 차단 요청',status:'pending',createdAt:Date.now()});
 d.chatReports=[{id:'rep1',viewedAt:Date.now(),createdAt:Date.now(),participants:[],messageCount:1}];render();
 assert(app.innerHTML.includes('채팅 신고 연계 요청'));assert(app.innerHTML.includes('신고 대화 열람'));openBlockRequestReview('chatq');
 markup=document.getElementById('modal-root').innerHTML;assert(markup.includes('신고 대화 열람'));assert(markup.includes('type="hidden" name="targetId" value="b"'));assert(!markup.includes('<select'));assert(markup.includes('승인하고 차단하기'));
 `);
});
