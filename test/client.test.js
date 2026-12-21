import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import fs from 'node:fs';
import {webcrypto} from 'node:crypto';
import {freshState,authCommand,command,project,maintain} from '../src/service.js';
const code=fs.readFileSync(new URL('../public/app.js',import.meta.url),'utf8');
const env={MASTER_PASSWORD:'test-only-admin-secret-123',MASTER_NICK:'master'};
function client(d){let id=null,handlers={},sessions=new Map(),els={app:{innerHTML:'',addEventListener(){}},'modal-root':{innerHTML:''},toast:{innerHTML:'',classList:{add(){},remove(){}}}};
 const fetch=async(url,opts)=>{try{if(opts.method==='GET'){maintain(d,id);return {json:async()=>project(d,id)}}let {action,payload}=JSON.parse(opts.body);let result={};if(['signup','login','master-login','logout'].includes(action)){result=await authCommand(d,action,payload,env,'mock-client-'+(id||payload.nick));id=result.id}else result=await command(d,id,action,payload);maintain(d,id);d.revision++;return {json:async()=>({...project(d,id),message:result?.message,goto:result?.goto})}}catch(e){return {json:async()=>({...project(d,id),error:e.message})}}};
 let ctx=vm.createContext({console,crypto:webcrypto,TextEncoder,Uint8Array,Intl,Date,Math,structuredClone,fetch,URL,localStorage:{getItem(){throw Error('localStorage must not be used')},setItem(){throw Error('localStorage must not be used')}},sessionStorage:{getItem(){return null},setItem(){},removeItem(){}},document:{getElementById:n=>els[n]||null,querySelector:()=>null,addEventListener(n,f){(handlers[n]??=[]).push(f)},activeElement:null,visibilityState:'visible'},window:{addEventListener(){}},setInterval(){return 1},clearInterval(){},setTimeout(){return 1},clearTimeout(){},FormData:class{constructor(f){return Object.entries(f.values)}},assert,handlers});vm.runInContext(code,ctx);return x=>vm.runInContext(x,ctx)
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
 aliasDialog({id:'a',nick:'연'},true);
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
