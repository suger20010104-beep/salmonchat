import {DurableObject} from 'cloudflare:workers';
import {nextMatchBoundary,nextSwipeBoundary} from './engine.js';
import {D1Store,initializeD1} from './storage.js';
import {nextPushBoundary,takeDuePush,sendPush,removeStalePush} from './push.js';
import {freshState,normalizeState,authenticate,authCommand,command,maintain,project,digest,SESSION_AGE,ApiError,CHAT_PHOTO_REQUEST_LIMIT,canViewChatPhoto,canViewReportedPhoto,CHAT_REPORT_AGE} from './service.js';
const COOKIE='__Host-salmon_session';
const json=(body,status=200,headers={})=>new Response(JSON.stringify(body),{status,headers:{'content-type':'application/json; charset=utf-8','cache-control':'no-store','x-content-type-options':'nosniff',...headers}});
function getToken(req){return (req.headers.get('cookie')||'').match(/(?:^|;\s*)__Host-salmon_session=([a-f0-9]{64})(?:;|$)/)?.[1]||''}
function cookie(value,age){return COOKIE+'='+value+'; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age='+age}
const authActions=new Set(['signup','login','master-login','logout']);
export class SalmonState extends DurableObject{
 constructor(ctx,env){super(ctx,env);this.ctx=ctx;this.env=env;this.tail=Promise.resolve();this.rate=new Map();this.chatPresence=new Map();this.data=null;this.store=null}
 async ensureLoaded(){
  if(this.data)return;
  const sql=this.ctx.storage.sql;
  sql.exec('CREATE TABLE IF NOT EXISTS salmon_d1_migration (id INTEGER PRIMARY KEY CHECK(id=1))');
  const migrated=[...sql.exec('SELECT id FROM salmon_d1_migration WHERE id=1')].length>0;
  const store=new D1Store(this.env.DB);
  const data=await initializeD1(store,{
   migrated,
   readLegacy:()=>{sql.exec('CREATE TABLE IF NOT EXISTS snapshot (part INTEGER PRIMARY KEY, value TEXT NOT NULL)');const rows=[...sql.exec('SELECT value FROM snapshot ORDER BY part')];return rows.length?JSON.parse(rows.map(r=>r.value).join('')):null},
   markMigrated:()=>this.ctx.storage.transactionSync(()=>{sql.exec('INSERT OR IGNORE INTO salmon_d1_migration(id) VALUES (1)');sql.exec('DELETE FROM snapshot')}),
   fresh:freshState,normalize:normalizeState
  });
  this.store=store;this.data=data;
  try{await this.planAlarm()}catch(e){this.data=null;this.store=null;throw e}
 }
 async commit(photoWrite=null){await this.planAlarm();await this.store.save(this.data,photoWrite)}
 resetAfterFailure(){this.data=null;this.store=null}
 async planAlarm(){let now=Date.now(),next=Math.min(now+60*60*1000,nextMatchBoundary(now),nextSwipeBoundary(this.data,now),nextPushBoundary(this.data));for(let r of this.data.rooms){if(!r.ended)next=Math.min(next,r.expires);else if(!r.purged)next=Math.min(next,r.ended+12*3600000)}for(let m of this.data.pvp.matches)if(m.status==='playing')next=Math.min(next,Math.max(...Object.values(m.seen))+90000);for(const q of this.data.chatReports||[])next=Math.min(next,q.createdAt+CHAT_REPORT_AGE);let at=Math.max(Date.now()+100,next);let old=await this.ctx.storage.getAlarm();if(old===null||old>at||old<=Date.now())await this.ctx.storage.setAlarm(at)}
 serial(fn){const p=this.tail.then(fn,fn);this.tail=p.catch(()=>{});return p}
 recordChatPresence(d,id,view,t=Date.now()){
  if(id&&view&&d.rooms.some(r=>r.id===view&&!r.ended&&t<r.expires&&r.pair.includes(id)))this.chatPresence.set(id+':'+view,t);
  if(this.chatPresence.size>600)for(const [k,v] of this.chatPresence)if(t-v>15000)this.chatPresence.delete(k)
 }
 async deliverPushJobs(jobs,keys){
  if(!keys||!jobs.length)return;
  const stale=[];
  // Bound simultaneous network requests. Never hold the chat serialization
  // lock while waiting for a browser push service.
  for(let start=0;start<jobs.length;start+=5)await Promise.all(jobs.slice(start,start+5).map(async j=>{
   try{const {status}=await sendPush(keys,j.sub,j.roomId,this.env.VAPID_SUBJECT||'https://salmonchat.pages.dev/');if(status===404||status===410)stale.push(j)}catch{/* chat delivery is independent of best-effort notifications */}
  }));
  if(stale.length)await this.serial(async()=>{try{await this.ensureLoaded();let dirty=false;for(const j of stale)dirty=removeStalePush(this.data,j.id,j.sub)||dirty;if(dirty){this.data.revision++;await this.commit()}}catch(e){this.resetAfterFailure();throw e}})
 }
 alarm(){return this.serial(async()=>{try{
  await this.ensureLoaded();const t=Date.now(),dirty=maintain(this.data),batch=takeDuePush(this.data,t,q=>{const seen=this.chatPresence.get(q.id+':'+q.roomId);return Number.isFinite(seen)&&seen>=q.sentAt&&t-seen<=5000});
  if(dirty||batch.changed){this.data.revision++;await this.commit()}else await this.planAlarm();
  if(batch.jobs.length)this.ctx.waitUntil(this.deliverPushJobs(batch.jobs,structuredClone(this.data.pushKeys)).catch(()=>{}));
 }catch(e){this.resetAfterFailure();throw e}})}
 fetch(req){return this.serial(async()=>{try{await this.ensureLoaded();return await this.handle(req)}catch(e){this.resetAfterFailure();console.error('Salmon storage/request failed',e);return json({error:'서버 저장소 처리 중 오류가 발생했어요. 잠시 뒤 다시 시도해 주세요.'},503)}})}
 async handle(req){let url=new URL(req.url),d=this.data,token=getToken(req),hash=token?await digest(token):'',id=authenticate(d,hash);let dirty=maintain(d,id);let responseHeaders={},message='',goto,error=null,photoWrite=null,report;
  if(url.pathname==='/api/state'&&req.method==='GET'){
   this.recordChatPresence(d,id,url.searchParams.get('view'));
   if(dirty){d.revision++;await this.commit()}
   const since=url.searchParams.get('since'),as=url.searchParams.get('as');if(since!==null&&Number(since)===d.revision&&as===(id||''))return json({unchanged:true,id:id||null,revision:d.revision,serverNow:Date.now()});
   return json(project(d,id,hash))
  }
  if(url.pathname==='/api/photo'&&req.method==='GET'){
   if(dirty){d.revision++;await this.commit()}
   const room=url.searchParams.get('room'),photo=url.searchParams.get('id'),reportId=url.searchParams.get('report');
   if(!(reportId===null?canViewChatPhoto(d,id,room,photo):canViewReportedPhoto(d,id,reportId,photo)))return json({error:'사진을 볼 수 없어요.'},404);
   const data=await this.store.getPhoto(photo);
   if(!data)return json({error:'사진을 찾을 수 없어요.'},404);
   return new Response(Uint8Array.from(atob(data),c=>c.charCodeAt(0)),{headers:{'content-type':'image/jpeg','cache-control':'private, no-store','x-content-type-options':'nosniff','cross-origin-resource-policy':'same-origin','referrer-policy':'no-referrer','content-disposition':'inline'}});
  }
  if(url.pathname!=='/api/action'||req.method!=='POST'){if(dirty){d.revision++;await this.commit()}return json({error:'Not found'},404)}
  try{
   let reader=req.body?.getReader(),decoder=new TextDecoder(),raw='',size=0;
   if(reader)try{while(true){const {done,value}=await reader.read();if(done)break;size+=value.byteLength;if(size>CHAT_PHOTO_REQUEST_LIMIT){await reader.cancel();throw new ApiError('요청이 너무 커요.',413)}raw+=decoder.decode(value,{stream:true})}raw+=decoder.decode()}finally{reader.releaseLock()}
   let input;try{input=JSON.parse(raw)}catch{throw new ApiError('올바르지 않은 요청이에요.')}
   const action=input?.action,payload=input?.payload??{};if(action!=='message-photo'&&raw.length>18000)throw new ApiError('요청이 너무 커요.',413);if(typeof action!=='string'||!payload||typeof payload!=='object'||Array.isArray(payload))throw new ApiError('요청을 확인해 주세요.');
   // Limit bursts from each session. Authentication attempts also have a persistent IP/nickname limiter.
   const rk=id||req.headers.get('cf-connecting-ip')||'unknown',t=Date.now();let rl=this.rate.get(rk);if(!rl||t-rl.start>10000){rl={start:t,count:0};this.rate.set(rk,rl)}if(++rl.count>180)throw new ApiError('요청이 너무 많아요. 잠시 기다려 주세요.',429);
   if(this.rate.size>1000)for(let [k,v] of this.rate)if(t-v.start>10000)this.rate.delete(k);
   if(authActions.has(action)){if(id&&action!=='logout')throw new ApiError('먼저 로그아웃해 주세요.',409);dirty=true;const a=await authCommand(d,action,payload,this.env,req.headers.get('cf-connecting-ip')||'unknown',hash);id=a.id;message=a.message;if(a.token){hash=await digest(a.token);responseHeaders['set-cookie']=cookie(a.token,SESSION_AGE/1000)}if(a.clearCookie)responseHeaders['set-cookie']=cookie('',0)}
   else{if(!id)throw new ApiError('로그인이 필요해요.',401);const r=await command(d,id,action,payload,{sessionHash:hash});message=r?.message||'';goto=r?.goto;photoWrite=r?.photoWrite||null;report=r?.report;dirty=true}
   dirty=maintain(d,id)||dirty
  }catch(e){if(!(e instanceof ApiError))throw e;error=e}
  // Commit separately from business errors: a failed D1 write must never
  // trigger a second save, return a success cookie, or expose uncommitted data.
  if(dirty){d.revision++;await this.commit(photoWrite)}
  if(error)return json({...project(d,id,hash),error:error.message},error.status);
  return json({...project(d,id,hash),message,goto,report},200,responseHeaders)
 }
}
export default {async fetch(req,env){let url=new URL(req.url);if(url.pathname.startsWith('/api/')){
 if(req.method==='POST'){const origin=req.headers.get('origin');if(origin!==url.origin||!req.headers.get('content-type')?.includes('application/json'))return json({error:'허용되지 않은 요청'},403);const len=Number(req.headers.get('content-length')||0);if(len>CHAT_PHOTO_REQUEST_LIMIT)return json({error:'요청이 너무 커요.'},413)}
 return env.SALMON_STATE.get(env.SALMON_STATE.idFromName('salmon-main-v1')).fetch(req)
 }
 if(!env.ASSETS)return json({error:'Not found'},404);
 const asset=await env.ASSETS.fetch(req);let headers=new Headers(asset.headers);headers.set('X-Content-Type-Options','nosniff');headers.set('Referrer-Policy','same-origin');headers.set('X-Frame-Options','DENY');headers.set('Permissions-Policy','camera=(), microphone=(), geolocation=()');headers.set('Content-Security-Policy',"default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com data:; img-src 'self' data: blob:; connect-src 'self'; frame-ancestors 'none'; base-uri 'self'; form-action 'self'");return new Response(asset.body,{status:asset.status,statusText:asset.statusText,headers})
}};
