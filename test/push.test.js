import test from 'node:test';
import assert from 'node:assert/strict';
import {createDecipheriv,hkdfSync} from 'node:crypto';
import fs from 'node:fs';
import vm from 'node:vm';
import * as P from '../src/push.js';
import * as E from '../src/engine.js';
import {freshState,normalizeState,command,project,authCommand,maintain} from '../src/service.js';
import {encodeState,decodeState} from '../src/storage.js';
const enc=new TextEncoder(),dec=new TextDecoder();
async function browserSubscription(endpoint='https://fcm.googleapis.com/fcm/send/test-token'){
 const key=await crypto.subtle.generateKey({name:'ECDH',namedCurve:'P-256'},true,['deriveBits']);
 const pub=new Uint8Array(await crypto.subtle.exportKey('raw',key.publicKey)),auth=crypto.getRandomValues(new Uint8Array(16));
 return {key,pub,auth,subscription:{endpoint,keys:{p256dh:P.b64url(pub),auth:P.b64url(auth)}}};
}
test('Web Push encrypted payload independently decrypts and VAPID ES256 verifies with the correct push origin',async()=>{
 const {key,pub,auth,subscription}=await browserSubscription(),sub=await P.validateSubscription(subscription),keys=await P.generateVapid();
 const payload={roomId:'room-123'},body=await P.encryptPush(sub,payload);
 const salt=body.slice(0,16),rs=new DataView(body.buffer).getUint32(16),length=body[20],epub=body.slice(21,21+length);
 assert.equal(rs,4096);assert.equal(length,65);assert.notEqual(P.b64url(epub),keys.publicKey);
 const remote=await crypto.subtle.importKey('raw',epub,{name:'ECDH',namedCurve:'P-256'},false,[]);
 const shared=await crypto.subtle.deriveBits({name:'ECDH',public:remote},key.privateKey,256);
 const ikm=hkdfSync('sha256',Buffer.from(shared),auth,Buffer.concat([Buffer.from('WebPush: info\0'),pub,epub]),32);
 const cek=hkdfSync('sha256',ikm,salt,Buffer.from('Content-Encoding: aes128gcm\0'),16),nonce=hkdfSync('sha256',ikm,salt,Buffer.from('Content-Encoding: nonce\0'),12);
 const cipher=body.slice(21+length),d=createDecipheriv('aes-128-gcm',cek,nonce);d.setAuthTag(cipher.slice(-16));
 const plain=Buffer.concat([d.update(cipher.slice(0,-16)),d.final()]);assert.equal(plain.at(-1),2);assert.deepEqual(JSON.parse(dec.decode(plain.slice(0,-1))),payload);
 const header=await P.vapidAuthorization(keys,sub.endpoint,'https://salmonchat.pages.dev/',1000000);
 const [,jwt,pubKey]=header.match(/^vapid t=([^,]+), k=(.+)$/),[a,b,c]=jwt.split('.');
 assert.equal(pubKey,keys.publicKey);assert.equal(JSON.parse(dec.decode(P.unb64(b))).aud,'https://fcm.googleapis.com');assert.equal(JSON.parse(dec.decode(P.unb64(b))).exp,4600);
 const verify=await crypto.subtle.importKey('raw',P.unb64(pubKey),{name:'ECDSA',namedCurve:'P-256'},false,['verify']);assert(await crypto.subtle.verify({name:'ECDSA',hash:'SHA-256'},verify,P.unb64(c),enc.encode(a+'.'+b)));
 const result=await P.sendPush(keys,sub,'room-123',undefined,async(url,init)=>{assert.equal(url,sub.endpoint);assert.equal(init.redirect,'manual');assert.equal(init.headers['Content-Encoding'],'aes128gcm');assert.equal(init.headers.TTL,'300');assert(init.body.length>86);return new Response(null,{status:201})});
 assert.equal(result.status,201);
});
test('only HTTPS browser push endpoints and valid elliptic-curve and auth keys are accepted',async()=>{
 const {subscription}=await browserSubscription();
 for(const url of ['http://fcm.googleapis.com/fcm/send/a','https://fcm.googleapis.com.evil.test/fcm/send/a','https://fcm.googleapis.com@evil.test/fcm/send/a','https://localhost/a','https://127.0.0.1/a','https://fcm.googleapis.com/other','https://fcm.googleapis.com:444/fcm/send/a','https://evil.test/a'])assert.equal(await P.validateSubscription({...subscription,endpoint:url}),null);
 for(const url of ['https://fcm.googleapis.com/wp/abc','https://updates.push.services.mozilla.com/wpush/v2/abc','https://web.push.apple.com/abc','https://wns2.notify.windows.com/abc'])assert(await P.validateSubscription({...subscription,endpoint:url}));
 assert.equal(await P.validateSubscription({...subscription,keys:{...subscription.keys,auth:'bad'}}),null);
 assert.equal(await P.validateSubscription({...subscription,keys:{...subscription.keys,p256dh:P.b64url(new Uint8Array(65))}}),null);
});
function setup(){const d=freshState();d.users.push({id:'a',nick:'A',alias:'달',status:'approved',position:'M'},{id:'b',nick:'B',alias:'별',status:'approved',position:'M'},{id:'c',nick:'C',alias:'해',status:'pending'});for(const id of ['a','b','c','master'])d.sessions[id+'-session']={id,expires:Date.now()+999999};return d}
test('push config and subscription are member/device scoped; secrets never appear in projections; D1 persistence and logout',async()=>{
 let d=setup();const {subscription}=await browserSubscription();
 await assert.rejects(command(d,'c','push-config',{}, {sessionHash:'c-session'}));
 await assert.rejects(command(d,'b','push-config',{}, {sessionHash:'a-session'}));
 await command(d,'b','push-config',{}, {sessionHash:'b-session'});const key=d.pushKeys.publicKey;
 await command(d,'b','push-config',{}, {sessionHash:'b-session'});assert.equal(d.pushKeys.publicKey,key);
 await command(d,'b','push-subscribe',{subscription},{sessionHash:'b-session'});
 assert(project(d,'b','b-session').state.pushEnabled);assert(!project(d,'b','other').state.pushEnabled);assert(!project(d,'a','a-session').state.pushEnabled);
 for(const id of ['master','a','b',null]){const json=JSON.stringify(project(d,id,id+'-session'));assert(!json.includes('privateJwk'));assert(!json.includes(subscription.endpoint));assert(!json.includes(subscription.keys.auth));assert(!json.includes('pushSubscriptions'))}
 d=normalizeState(decodeState(encodeState(d)));assert.equal(d.pushKeys.publicKey,key);assert(project(d,'b','b-session').state.pushEnabled);
 await command(d,'a','push-subscribe',{subscription},{sessionHash:'a-session'});assert(!project(d,'b','b-session').state.pushEnabled);assert(project(d,'a','a-session').state.pushEnabled);
 await command(d,'a','push-unsubscribe',{}, {sessionHash:'a-session'});assert(!project(d,'a','a-session').state.pushEnabled);
 await command(d,'b','push-subscribe',{subscription},{sessionHash:'b-session'});await authCommand(d,'logout',{}, {},'', 'b-session');assert(!d.pushSubscriptions.b);
});
test('new chat queues only opted-in recipients, coalesces and suppresses read or currently viewed rooms',async()=>{
 const d=setup(),{subscription}=await browserSubscription();await command(d,'b','push-config',{}, {sessionHash:'b-session'});await command(d,'b','push-subscribe',{subscription},{sessionHash:'b-session'});
 const r=E.createRoom(d,'a','b');await command(d,'a','message',{roomId:r.id,message:'내용이 절대 알림에 들어가지 않아요'});
 let q=Object.values(d.pushQueue)[0];assert.equal(q.id,'b');assert(!JSON.stringify(q).includes('내용이'));assert(P.nextPushBoundary(d)>=q.sentAt+3500);
 assert.equal(P.takeDuePush(d,q.dueAt-1).jobs.length,0);assert.equal(P.takeDuePush(d,q.dueAt).jobs.length,1);assert.equal(P.takeDuePush(d,q.dueAt).jobs.length,0);
 let m={id:E.uid(),from:'a',text:'두 번째',time:Date.now()};r.messages.push(m);P.queueMessagePush(d,r,'a',m,m.time);q=Object.values(d.pushQueue)[0];
 await command(d,'b','message-read',{roomId:r.id,messageIds:[m.id]});assert.equal(P.takeDuePush(d,q.dueAt).jobs.length,0);
 m={id:E.uid(),from:'a',text:'세 번째',time:Date.now()};r.messages.push(m);P.queueMessagePush(d,r,'a',m,m.time);q=Object.values(d.pushQueue)[0];assert.equal(P.takeDuePush(d,q.dueAt,()=>true).jobs.length,0);
 m={id:E.uid(),from:'b',text:'답장',time:Date.now()};r.messages.push(m);P.queueMessagePush(d,r,'b',m,m.time);assert.equal(Object.keys(d.pushQueue).length,0);
 d.sessions['b-session'].expires=Date.now()-1;maintain(d);assert(!d.pushSubscriptions.b);
});
test('service worker shows generic lock-screen copy and navigates directly to the authorized room route',async()=>{
 const handlers={},shown=[],opened=[];const self={location:{origin:'https://salmonchat.pages.dev'},addEventListener:(name,fn)=>handlers[name]=fn,registration:{showNotification:(title,options)=>{shown.push({title,options});return Promise.resolve()}},clients:{matchAll:async()=>[],openWindow:async url=>opened.push(url)}};
 const ctx=vm.createContext({self,URL,encodeURIComponent});vm.runInContext(fs.readFileSync(new URL('../public/sw.js',import.meta.url),'utf8'),ctx);
 let promise;handlers.push({data:{json:()=>({roomId:'room-xyz',text:'private',nick:'name'})},waitUntil:p=>promise=p});await promise;
 assert.equal(shown[0].title,'연어팅');assert.equal(shown[0].options.body,'연어팅에서 새 메시지가 도착했어요.');assert(!JSON.stringify(shown).includes('private'));assert(!JSON.stringify(shown).includes('name'));
 handlers.notificationclick({notification:{data:shown[0].options.data,close(){}},waitUntil:p=>promise=p});await promise;assert.equal(opened[0],'https://salmonchat.pages.dev/?chat=room-xyz');
});

test('DO alarm commits notification queue before sending and does not send to a room currently on screen',async()=>{
 const source=fs.readFileSync(new URL('../src/index.js',import.meta.url),'utf8').replace(/^import .*;\n/gm,'').replace('export class SalmonState','class SalmonState').replace(/export default \{[\s\S]*$/,'');
 const waiting=[],sent=[],ctx={waitUntil:p=>waiting.push(p)};
 let committed=false;
 const context=vm.createContext({DurableObject:class{},Date,Map,Promise,structuredClone,console,maintain,nextPushBoundary:P.nextPushBoundary,takeDuePush:P.takeDuePush,removeStalePush:P.removeStalePush,sendPush:async(keys,sub,roomId)=>{assert(committed);sent.push({sub,roomId});return {status:201}}});
 vm.runInContext(source+'\nglobalThis.Actor=SalmonState;',context);
 const actor=new context.Actor(ctx,{}),d=setup(),{subscription}=await browserSubscription();
 await command(d,'b','push-config',{}, {sessionHash:'b-session'});await command(d,'b','push-subscribe',{subscription},{sessionHash:'b-session'});
 const r=E.createRoom(d,'a','b');await command(d,'a','message',{roomId:r.id,message:'새 메시지'});let q=Object.values(d.pushQueue)[0];q.dueAt=Date.now()-1;
 actor.data=d;actor.ensureLoaded=async()=>{};actor.commit=async()=>{committed=true};actor.planAlarm=async()=>{};
 await actor.alarm();await Promise.all(waiting);assert.equal(sent.length,1);assert.equal(sent[0].roomId,r.id);assert.equal(Object.keys(d.pushQueue).length,0);
 const m={id:E.uid(),from:'a',text:'새 메시지 2',time:Date.now()};r.messages.push(m);P.queueMessagePush(d,r,'a',m,m.time);q=Object.values(d.pushQueue)[0];q.dueAt=Date.now()-1;
 actor.recordChatPresence(d,'b',r.id,Date.now());await actor.alarm();await Promise.all(waiting);assert.equal(sent.length,1);
});
