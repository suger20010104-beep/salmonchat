// Network-only worker. Never cache private chat pages or API responses.
self.addEventListener('install',e=>e.waitUntil(self.skipWaiting()));
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
function roomKey(value){return typeof value==='string'&&/^[A-Za-z0-9_-]{1,80}$/.test(value)?value:''}
self.addEventListener('push',event=>{
 let roomId='';try{roomId=roomKey(event.data?.json()?.roomId)}catch{}
 event.waitUntil(self.registration.showNotification('연어팅',{
  body:'연어팅에서 새 메시지가 도착했어요.',
  icon:'/icon-192.png',badge:'/badge-96.png',
  tag:roomId?'salmon-chat-'+roomId:'salmon-message',
  renotify:true,data:{roomId}
 }));
});
self.addEventListener('notificationclick',event=>{
 event.notification.close();
 const roomId=roomKey(event.notification.data?.roomId);
 const url=new URL(roomId?'/?chat='+encodeURIComponent(roomId):'/',self.location.origin).href;
 event.waitUntil((async()=>{
  const windows=await self.clients.matchAll({type:'window',includeUncontrolled:true});
  const existing=windows.find(c=>new URL(c.url).origin===self.location.origin);
  if(existing){existing.postMessage({type:'salmon-open-chat',roomId});return existing.focus()}
  return self.clients.openWindow(url);
 })());
});
