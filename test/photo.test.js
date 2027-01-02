import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import {DatabaseSync} from 'node:sqlite';
import * as S from '../src/service.js';
import * as E from '../src/engine.js';
import {D1Store} from '../src/storage.js';
import {onRequest} from '../functions/api/[[path]].js';
const JPEG='/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAYEBQYFBAYGBQYHBwYIChAKCgkJChQODwwQFxQYGBcUFhYaHSUfGhsjHBYWICwgIyYnKSopGR8tMC0oMCUoKSj/2wBDAQcHBwoIChMKChMoGhYaKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCj/wAARCAAMABADASIAAhEBAxEB/8QAHwAAAQUBAQEBAQEAAAAAAAAAAAECAwQFBgcICQoL/8QAtRAAAgEDAwIEAwUFBAQAAAF9AQIDAAQRBRIhMUEGE1FhByJxFDKBkaEII0KxwRVS0fAkM2JyggkKFhcYGRolJicoKSo0NTY3ODk6Q0RFRkdISUpTVFVWV1hZWmNkZWZnaGlqc3R1dnd4eXqDhIWGh4iJipKTlJWWl5iZmqKjpKWmp6ipqrKztLW2t7i5usLDxMXGx8jJytLT1NXW19jZ2uHi4+Tl5ufo6erx8vP09fb3+Pn6/8QAHwEAAwEBAQEBAQEBAQAAAAAAAAECAwQFBgcICQoL/8QAtREAAgECBAQDBAcFBAQAAQJ3AAECAxEEBSExBhJBUQdhcRMiMoEIFEKRobHBCSMzUvAVYnLRChYkNOEl8RcYGRomJygpKjU2Nzg5OkNERUZHSElKU1RVVldYWVpjZGVmZ2hpanN0dXZ3eHl6goOEhYaHiImKkpOUlZaXmJmaoqOkpaanqKmqsrO0tba3uLm6wsPExcbHyMnK0tPU1dbX2Nna4uPk5ebn6Onq8vP09fb3+Pn6/9oADAMBAAIRAxEAPwDvaKKKo/Qj/9k=';
const setup=()=>{const d=S.freshState();d.users=['a','b','c','pending'].map(id=>({id,nick:id,alias:id,status:id==='pending'?'pending':'approved',relationship:'없음',position:'M',appeal:'소개'}));return d};
class LocalD1{constructor(){this.db=new DatabaseSync(':memory:');this.fail=false}prepare(s){const work=(args=[])=>({bind:(...a)=>work(a),run:async()=>this.db.prepare(s).run(...args),all:async()=>({results:this.db.prepare(s).all(...args)}),execute:()=>this.db.prepare(s).run(...args)});return work()}async batch(stmts){this.db.exec('BEGIN');try{for(const s of stmts)s.execute();if(this.fail)throw Error('DB write failed');this.db.exec('COMMIT')}catch(e){this.db.exec('ROLLBACK');throw e}}}
test('photo JPEG is validated, bounded and stripped of metadata before storage',()=>{
 const bytes=Buffer.from(JPEG,'base64'),meta=Buffer.from('GPS:private filename');const header=Buffer.from([255,225,0,meta.length+2]);
 const withMeta=Buffer.concat([bytes.subarray(0,2),header,meta,bytes.subarray(2)]).toString('base64');
 const clean=S.sanitizeChatPhoto(withMeta);
 assert.equal(clean.width,16);assert.equal(clean.height,12);
 assert(!Buffer.from(clean.data,'base64').includes(meta));assert.equal(clean.data,S.sanitizeChatPhoto(JPEG).data);
 for(const bad of ['abc',Buffer.from('<svg></svg>').toString('base64'),bytes.subarray(0,-2).toString('base64'),Buffer.concat([bytes,Buffer.from('tail')]).toString('base64'),'A'.repeat(S.CHAT_PHOTO_REQUEST_LIMIT)])assert.throws(()=>S.sanitizeChatPhoto(bad),S.ApiError);
 const oversized=Buffer.from(bytes);const sof=oversized.indexOf(Buffer.from([255,192]));oversized.writeUInt16BE(1281,sof+7);assert.throws(()=>S.sanitizeChatPhoto(oversized.toString('base64')),S.ApiError);
});
test('photo messages contain only metadata, authorized recipients can read in active/recent/saved rooms, photo cannot be edited',async()=>{
 const d=setup(),r=E.createRoom(d,'a','b'),at=Date.now();
 for(const outsider of ['c','master','pending'])await assert.rejects(S.command(d,outsider,'message-photo',{roomId:r.id,image:JPEG}));
 const out=await S.command(d,'a','message-photo',{roomId:r.id,image:JPEG}),m=r.messages.at(-1),p=m.photo.id;
 assert.equal(out.photoWrite.id,p);assert.equal(m.text,'');assert.equal(m.photo.width,16);
 for(const id of ['a','b'])assert(S.canViewChatPhoto(d,id,r.id,p));
 for(const id of [null,'c','master','pending'])assert(!S.canViewChatPhoto(d,id,r.id,p));
 assert(!S.canViewChatPhoto(d,'a','wrong-room',p));
 assert(!JSON.stringify(S.project(d,'a')).includes(out.photoWrite.data));
 assert.equal(S.project(d,'b').state.rooms[0].messages.at(-1).photo.id,p);
 assert.equal(S.project(d,'master').state.rooms[0].messages.length,0);
 await assert.rejects(S.command(d,'a','message-edit',{roomId:r.id,messageId:m.id,message:'changed'}),/사진/);
 await S.command(d,'b','message-read',{roomId:r.id,messageIds:[m.id]});assert(Number.isFinite(m.readAt));
 await assert.rejects(S.command(d,'a','message-photo',{roomId:r.id,image:JPEG}),/천천히/);
 E.endRoom(d,r,at+1,'종료');assert(S.canViewChatPhoto(d,'b',r.id,p));
 await S.command(d,'a','save-room',{id:r.id});
 E.clean(d,at+12*E.H+2);assert(!S.canViewChatPhoto(d,'b',r.id,p));assert(S.canViewChatPhoto(d,'a',r.id,p));
 await S.command(d,'a','unsave',{id:r.id});assert(!S.canViewChatPhoto(d,'a',r.id,p));
});
test('photo payload and metadata are atomically committed in D1; saved references preserve binary and final removal deletes it',async()=>{
 const db=new LocalD1();try{
  const repo=new D1Store(db);await repo.load();const d=setup(),r=E.createRoom(d,'a','b');await repo.save(d);
  const out=await S.command(d,'a','message-photo',{roomId:r.id,image:JPEG}),p=out.photoWrite.id;
  db.fail=true;await assert.rejects(repo.save(d,out.photoWrite),/DB write failed/);
  const recovered=new D1Store(db);const before=await recovered.load();assert.equal(before.rooms[0].messages.length,0);assert.equal(await recovered.getPhoto(p),null);
  db.fail=false;await recovered.save(d,out.photoWrite);const next=new D1Store(db);const state=await next.load();
  assert.equal(await next.getPhoto(p),out.photoWrite.data);assert(S.canViewChatPhoto(state,'b',r.id,p));
  assert(!JSON.stringify(state).includes(out.photoWrite.data));
  const room=state.rooms[0],ended=Date.now();E.endRoom(state,room,ended,'종료');
  await S.command(state,'a','save-room',{id:room.id});await S.command(state,'b','save-room',{id:room.id});
  E.clean(state,ended+12*E.H+1);await next.save(state);assert(await next.getPhoto(p));
  await S.command(state,'a','unsave',{id:room.id});await next.save(state);assert(await next.getPhoto(p));
  await S.command(state,'b','unsave',{id:room.id});await next.save(state);assert.equal(await next.getPhoto(p),null);
 }finally{db.db.close()}
});
test('worker photo route authenticates both participants and sends binary without exposing it through JSON or the master',async()=>{
 const source=fs.readFileSync(new URL('../src/index.js',import.meta.url),'utf8').replace(/^import .*;\n/gm,'').replace('export class SalmonState','class SalmonState').replace(/export default \{[\s\S]*$/,'');
 const context=vm.createContext({DurableObject:class{},Date,Map,Promise,structuredClone,console,URL,Response,Uint8Array,atob,TextDecoder,...S});
 vm.runInContext(source+'\nglobalThis.Actor=SalmonState;',context);
 const d=setup(),r=E.createRoom(d,'a','b'),actor=new context.Actor({},{});actor.data=d;
 const photoMap=new Map();actor.store={getPhoto:async id=>photoMap.get(id)};actor.commit=async p=>{if(p)photoMap.set(p.id,p.data)};
 const tokens=Object.fromEntries(await Promise.all(['a','b','c','master'].map(async id=>{const token=crypto.randomUUID().replaceAll('-','').repeat(2);d.sessions[await S.digest(token)]={id,expires:Date.now()+E.H};return [id,token]})));
 const req=(id,path,body)=>new Request('https://salmonchat.pages.dev'+path,{headers:{cookie:'__Host-salmon_session='+tokens[id],...(body?{'content-type':'application/json'}:{})},...(body?{method:'POST',body:JSON.stringify(body)}:{})});
 const sent=await actor.handle(req('a','/api/action',{action:'message-photo',payload:{roomId:r.id,image:JPEG}}));assert.equal(sent.status,200);const json=await sent.json();const p=r.messages.at(-1).photo.id;assert(!JSON.stringify(json).includes(JPEG));assert(photoMap.has(p));
 const path='/api/photo?room='+r.id+'&id='+p;
 for(const id of ['a','b']){const res=await actor.handle(req(id,path));assert.equal(res.status,200);assert.equal(res.headers.get('content-type'),'image/jpeg');assert.match(res.headers.get('cache-control'),/no-store/);assert.equal(Buffer.from(await res.arrayBuffer()).toString('base64'),photoMap.get(p))}
 for(const id of ['c','master'])assert.equal((await actor.handle(req(id,path))).status,404);
 // Reports expose their contents only after the authenticated master asks
 // to view this specific report. The standard photo route remains private.
 const submitted=await actor.handle(req('b','/api/action',{action:'chat-report',payload:{roomId:r.id}}));
 assert.equal(submitted.status,200);assert.equal((await submitted.json()).message,'리더진에게 신고가 접수 되었습니다.');
 const reportId=d.chatReports[0].id,reportPath='/api/photo?report='+reportId+'&id='+p;
 assert.equal((await actor.handle(req('master',reportPath))).status,404);
 const state=await (await actor.handle(req('master','/api/state'))).json();assert.equal(state.state.chatReports[0].messageCount,1);assert.equal(state.state.chatReports[0].messages,undefined);
 for(const id of ['a','b','c']){assert.equal((await actor.handle(req(id,reportPath))).status,404);assert.equal((await actor.handle(req(id,'/api/action',{action:'report-view',payload:{reportId}}))).status>=400,true)}
 const reportResponse=await actor.handle(req('master','/api/action',{action:'report-view',payload:{reportId}}));assert.equal(reportResponse.status,200);
 const reportBody=await reportResponse.json();assert.equal(reportBody.report.messages[0].photo.id,p);assert.equal(reportBody.state.chatReports[0].messages,undefined);
 const evidence=await actor.handle(req('master',reportPath));assert.equal(evidence.status,200);assert.equal(Buffer.from(await evidence.arrayBuffer()).toString('base64'),photoMap.get(p));assert.equal((await actor.handle(req('master',path))).status,404);

 const over=await actor.handle(req('a','/api/action',{action:'message',payload:{message:'a'.repeat(19000),roomId:r.id}}));assert.equal(over.status,413);
});
test('Pages only proxies authenticated photo path, preserves JPEG and rejects other binary responses',async()=>{
 const request=new Request('https://salmonchat.pages.dev/api/photo?room=r&id=p'),image=Buffer.from(JPEG,'base64');
 const env={SALMON_BACKEND:{fetch:async req=>{assert.equal(req,request);return new Response(image,{headers:{'content-type':'image/jpeg','cache-control':'private, no-store'}})}}};
 const res=await onRequest({request,env});assert.equal(res.status,200);assert.deepEqual(Buffer.from(await res.arrayBuffer()),image);
 const bad=await onRequest({request:new Request('https://salmonchat.pages.dev/api/state'),env:{SALMON_BACKEND:{fetch:async()=>new Response(image,{headers:{'content-type':'image/jpeg'}})}}});assert.equal(bad.status,502);
 const post=await onRequest({request:new Request(request.url,{method:'POST'}),env});assert.equal(post.status,405);
});

test('chat report snapshots are private, immutable, idempotent and expire after seven days',async()=>{
 const d=setup(),r=E.createRoom(d,'a','b'),t=Date.now();
 r.messages.push({id:'first',from:'b',text:'신고 당시 대화',time:t},{id:'second',from:'a',text:'답장',time:t});
 const res=await S.command(d,'a','chat-report',{roomId:r.id});
 assert.equal(res.message,'리더진에게 신고가 접수 되었습니다.');
 assert.equal(d.chatReports.length,1);
 const q=d.chatReports[0];assert.equal(q.reporterId,'a');assert.equal(q.peerId,'b');assert.equal(q.messages.length,2);assert.equal(q.viewedAt,null);
 await S.command(d,'a','chat-report',{roomId:r.id});assert.equal(d.chatReports.length,1);
 for(const outsider of ['c','pending','master',null])await assert.rejects(S.command(d,outsider,'chat-report',{roomId:r.id}));
 for(const id of ['a','b','c','pending',null]){
  const state=S.project(d,id).state;
  assert.equal(state.chatReports,undefined);
  await assert.rejects(S.command(d,id,'report-view',{reportId:q.id}));
  await assert.rejects(S.command(d,id,'report-delete',{reportId:q.id}));
 }
 assert.equal(S.project(d,'a').state.rooms[0].reportSubmitted,true);
 assert.equal(S.project(d,'b').state.rooms[0].reportSubmitted,false);
 const admin=S.project(d,'master').state;
 assert.equal(admin.chatReports.length,1);assert.equal(admin.chatReports[0].messageCount,2);
 assert(!JSON.stringify(admin).includes('신고 당시 대화'));assert.equal(admin.rooms[0].messages.length,0);
 r.messages[0].text='수정된 대화';r.messages.push({id:'later',from:'b',text:'신고 이후 대화',time:t+1});
 const viewed=(await S.command(d,'master','report-view',{reportId:q.id})).report;
 assert.equal(viewed.messages.length,2);assert.equal(viewed.messages[0].text,'신고 당시 대화');assert(Number.isFinite(viewed.viewedAt));
 assert(!JSON.stringify(viewed).includes('신고 이후 대화'));
 E.endRoom(d,r,t+1,'종료');E.clean(d,t+12*E.H+2);
 assert.equal(r.messages.length,0);assert.equal((await S.command(d,'master','report-view',{reportId:q.id})).report.messages[0].text,'신고 당시 대화');
 await assert.rejects(S.command(d,'a','chat-report',{roomId:r.id}));
 assert(S.maintain(d,null,q.createdAt+S.CHAT_REPORT_AGE));assert.equal(d.chatReports.length,0);
 await assert.rejects(S.command(d,'master','report-view',{reportId:q.id}));
});

test('reported photographs persist in D1 only while a report or original reference survives',async()=>{
 const db=new LocalD1();try{
  const repo=new D1Store(db);await repo.load();const d=setup(),r=E.createRoom(d,'a','b');await repo.save(d);
  const sent=await S.command(d,'a','message-photo',{roomId:r.id,image:JPEG}),p=sent.photoWrite.id;await repo.save(d,sent.photoWrite);
  await S.command(d,'b','chat-report',{roomId:r.id});const q=d.chatReports[0];await repo.save(d);
  assert(!S.canViewChatPhoto(d,'master',r.id,p));assert(!S.canViewReportedPhoto(d,'master',q.id,p));
  await S.command(d,'master','report-view',{reportId:q.id});await repo.save(d);
  assert(S.canViewReportedPhoto(d,'master',q.id,p));assert(!S.canViewReportedPhoto(d,'b',q.id,p));assert(!S.canViewReportedPhoto(d,'master','wrong-report',p));
  E.endRoom(d,r,Date.now(),'종료');E.clean(d,r.ended+12*E.H+1);await repo.save(d);
  assert.equal(r.messages.length,0);assert(await repo.getPhoto(p));
  const next=new D1Store(db),state=await next.load();assert(S.canViewReportedPhoto(state,'master',q.id,p));assert.equal(state.chatReports[0].messages[0].photo.id,p);
  await S.command(state,'master','report-delete',{reportId:q.id});await next.save(state);assert.equal(await next.getPhoto(p),null);assert(!S.canViewReportedPhoto(state,'master',q.id,p));
 }finally{db.db.close()}
});
