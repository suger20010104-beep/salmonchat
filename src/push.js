// Dependency-free Web Push for Workers: RFC 8291 aes128gcm and RFC 8292 VAPID.
// Keys are generated once on the server, saved in the private D1 state, never projected.
const enc=new TextEncoder();
export const b64url=bytes=>btoa(String.fromCharCode(...new Uint8Array(bytes))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
export const unb64=s=>Uint8Array.from(atob(s.replace(/-/g,'+').replace(/_/g,'/')+'='.repeat((4-s.length%4)%4)),c=>c.charCodeAt(0));
const concat=(...parts)=>{const out=new Uint8Array(parts.reduce((n,p)=>n+p.length,0));let pos=0;for(const p of parts){out.set(p,pos);pos+=p.length}return out};
const point=s=>typeof s==='string'&&/^[A-Za-z0-9_-]{87}$/.test(s)&&unb64(s).length===65&&unb64(s)[0]===4;
const authKey=s=>typeof s==='string'&&/^[A-Za-z0-9_-]{22}$/.test(s)&&unb64(s).length===16;
export function allowedEndpoint(value){
 if(typeof value!=='string'||value.length>2048)return false;
 try{
  const u=new URL(value),h=u.hostname.toLowerCase();
  if(u.protocol!=='https:'||u.username||u.password||u.port||u.hash||u.pathname==='/')return false;
  // Only browser-operated Web Push endpoints; never arbitrary URLs or redirects.
  return (h==='fcm.googleapis.com'&&/^\/(fcm\/send|wp)\//.test(u.pathname))||
   (h==='updates.push.services.mozilla.com'&&u.pathname.startsWith('/wpush/'))||
   (h.endsWith('.push.apple.com')&&u.pathname.length>1)||
   h==='web.push.apple.com'||
   (h.endsWith('.notify.windows.com')&&u.pathname.length>1);
 }catch{return false}
}
export async function validateSubscription(v){
 try{
  if(!allowedEndpoint(v?.endpoint)||!point(v?.keys?.p256dh)||!authKey(v?.keys?.auth))return null;
  await crypto.subtle.importKey('raw',unb64(v.keys.p256dh),{name:'ECDH',namedCurve:'P-256'},false,[]);
  return {endpoint:v.endpoint,p256dh:v.keys.p256dh,auth:v.keys.auth};
 }catch{return null}
}
export async function generateVapid(){
 const pair=await crypto.subtle.generateKey({name:'ECDSA',namedCurve:'P-256'},true,['sign','verify']);
 return {publicKey:b64url(await crypto.subtle.exportKey('raw',pair.publicKey)),privateJwk:await crypto.subtle.exportKey('jwk',pair.privateKey)};
}
const hkdf=async(ikm,salt,info,len)=>{
 const k=await crypto.subtle.importKey('raw',ikm,'HKDF',false,['deriveBits']);
 return new Uint8Array(await crypto.subtle.deriveBits({name:'HKDF',hash:'SHA-256',salt,info},k,len*8));
};
export async function encryptPush(sub,payload){
 const peer=unb64(sub.p256dh),auth=unb64(sub.auth),salt=crypto.getRandomValues(new Uint8Array(16));
 const ephemeral=await crypto.subtle.generateKey({name:'ECDH',namedCurve:'P-256'},true,['deriveBits']);
 const their=await crypto.subtle.importKey('raw',peer,{name:'ECDH',namedCurve:'P-256'},false,[]);
 const ours=new Uint8Array(await crypto.subtle.exportKey('raw',ephemeral.publicKey));
 const secret=new Uint8Array(await crypto.subtle.deriveBits({name:'ECDH',public:their},ephemeral.privateKey,256));
 const ikm=await hkdf(secret,auth,concat(enc.encode('WebPush: info\0'),peer,ours),32);
 const key=await hkdf(ikm,salt,enc.encode('Content-Encoding: aes128gcm\0'),16);
 const nonce=await hkdf(ikm,salt,enc.encode('Content-Encoding: nonce\0'),12);
 const plaintext=concat(enc.encode(JSON.stringify(payload)),new Uint8Array([2]));
 if(plaintext.length>3900)throw Error('Push payload too large');
 const aes=await crypto.subtle.importKey('raw',key,'AES-GCM',false,['encrypt']);
 const encrypted=new Uint8Array(await crypto.subtle.encrypt({name:'AES-GCM',iv:nonce},aes,plaintext));
 const header=new Uint8Array(21);header.set(salt);new DataView(header.buffer).setUint32(16,4096);header[20]=ours.length;
 return concat(header,ours,encrypted)
}
export async function vapidAuthorization(keys,endpoint,subject,t=Date.now()){
 if(!allowedEndpoint(endpoint))throw Error('Unsupported push endpoint');
 const header=b64url(enc.encode(JSON.stringify({typ:'JWT',alg:'ES256'})));
 const body=b64url(enc.encode(JSON.stringify({aud:new URL(endpoint).origin,exp:Math.floor(t/1000)+3600,sub:subject})));
 const input=header+'.'+body,key=await crypto.subtle.importKey('jwk',keys.privateJwk,{name:'ECDSA',namedCurve:'P-256'},false,['sign']);
 const signature=await crypto.subtle.sign({name:'ECDSA',hash:'SHA-256'},key,enc.encode(input));
 return 'vapid t='+input+'.'+b64url(signature)+', k='+keys.publicKey
}
export async function sendPush(keys,sub,roomId,subject='https://salmonchat.pages.dev/',fetcher=fetch){
 if(!allowedEndpoint(sub.endpoint))return {status:400};
 const body=await encryptPush(sub,{roomId}),authorization=await vapidAuthorization(keys,sub.endpoint,subject);
 const response=await fetcher(sub.endpoint,{method:'POST',redirect:'manual',headers:{Authorization:authorization,'Content-Encoding':'aes128gcm','Content-Type':'application/octet-stream',TTL:'300',Urgency:'high'},body,signal:AbortSignal.timeout(7000)});
 const status=response.status;try{await response.body?.cancel()}catch{}return {status}
}
// All subscription and queue changes are made inside the serialized DO transaction.
export function normalizePush(d){d.pushKeys??=null;d.pushSubscriptions??={};d.pushQueue??={};return d}
export function subscriptionActive(d,s,id,t=Date.now()){return d.sessions[s.sessionHash]?.id===id&&d.sessions[s.sessionHash].expires>t}
export function pushDeviceEnabled(d,id,hash){return !!hash&&(d.pushSubscriptions?.[id]||[]).some(s=>s.sessionHash===hash&&subscriptionActive(d,s,id))}
export function removePushSession(d,hash){if(!hash)return false;let changed=false;for(const [id,list] of Object.entries(d.pushSubscriptions||{})){const next=list.filter(s=>s.sessionHash!==hash);if(next.length!==list.length){changed=true;if(next.length)d.pushSubscriptions[id]=next;else delete d.pushSubscriptions[id]}}return changed}
export function prunePush(d,t=Date.now()){
 let changed=false;
 for(const [id,list] of Object.entries(d.pushSubscriptions||{})){const next=list.filter(s=>subscriptionActive(d,s,id,t)&&d.users.some(u=>u.id===id&&u.status==='approved'));if(next.length!==list.length){changed=true;if(next.length)d.pushSubscriptions[id]=next;else delete d.pushSubscriptions[id]}}
 return changed
}
export function addPushSubscription(d,id,hash,sub,t=Date.now()){
 normalizePush(d);
 for(const [owner,list] of Object.entries(d.pushSubscriptions)){const next=list.filter(s=>s.endpoint!==sub.endpoint||owner===id&&s.sessionHash===hash);if(next.length)d.pushSubscriptions[owner]=next;else delete d.pushSubscriptions[owner]}
 const list=(d.pushSubscriptions[id]||[]).filter(s=>s.sessionHash!==hash&&s.endpoint!==sub.endpoint);
 list.push({...sub,sessionHash:hash,updatedAt:t});d.pushSubscriptions[id]=list.slice(-8)
}
export function queueMessagePush(d,r,sender,message,t=Date.now()){
 const id=r.pair.find(p=>p!==sender);
 if(!id||!(d.pushSubscriptions?.[id]||[]).some(s=>subscriptionActive(d,s,id,t)))return;
 normalizePush(d);
 const key=r.id+':'+id,previous=d.pushQueue[key];
 d.pushQueue[key]={roomId:r.id,id,messageId:message.id,sentAt:t,dueAt:previous?.dueAt??t+3500}
}
export function nextPushBoundary(d){return Math.min(Infinity,...Object.values(d.pushQueue||{}).map(q=>q.dueAt))}
export function takeDuePush(d,t=Date.now(),isViewing=()=>false){
 const jobs=[];let changed=false;
 for(const [key,q] of Object.entries(d.pushQueue||{})){
  if(q.dueAt>t)continue;delete d.pushQueue[key];changed=true;
  const r=d.rooms.find(x=>x.id===q.roomId),m=r?.messages.find(x=>x.id===q.messageId);
  if(!r||r.ended||r.expires<=t||!m||Number.isFinite(m.readAt)||isViewing(q)||t-q.sentAt>300000)continue;
  for(const sub of d.pushSubscriptions?.[q.id]||[])if(subscriptionActive(d,sub,q.id,t))jobs.push({roomId:r.id,id:q.id,sub:structuredClone(sub)});
 }
 return {jobs,changed}
}
export function removeStalePush(d,id,sub){const list=d.pushSubscriptions?.[id]||[],next=list.filter(s=>s.endpoint!==sub.endpoint||s.updatedAt!==sub.updatedAt||s.sessionHash!==sub.sessionHash);if(next.length===list.length)return false;if(next.length)d.pushSubscriptions[id]=next;else delete d.pushSubscriptions[id];return true}
