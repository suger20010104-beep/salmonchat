// Keep the Pages address and cookie origin: send the original Request to the
// private, same-account Worker via its service binding (not browser CORS).
const json=(error,status)=>new Response(JSON.stringify({error}),{
  status,headers:{'content-type':'application/json; charset=utf-8','cache-control':'no-store','x-content-type-options':'nosniff'}
});
export async function onRequest({request,env}){
  const path=new URL(request.url).pathname;
  if(path!=='/api/state'&&path!=='/api/action'&&path!=='/api/photo')return json('요청 주소를 찾을 수 없어요.',404);
  if((path==='/api/state'||path==='/api/photo')&&request.method!=='GET'||path==='/api/action'&&request.method!=='POST')return json('허용되지 않은 요청 방식이에요.',405);
  if(!env.SALMON_BACKEND)return json('채팅 서버가 아직 연결되지 않았어요. Pages의 SALMON_BACKEND 서비스 바인딩을 확인해 주세요.',503);
  try{
    const response=await env.SALMON_BACKEND.fetch(request);
    const contentType=response.headers.get('content-type')?.toLowerCase()||'';
    if(!contentType.includes('application/json')&&!(path==='/api/photo'&&response.ok&&contentType==='image/jpeg')){
      return json('채팅 서버가 정상 응답하지 않아요. 백엔드 Worker 배포 상태를 확인해 주세요.',502)
    }
    // Preserve status, body, and Set-Cookie. The browser sees this as a
    // same-origin response on salmonchat.pages.dev.
    return response
  }catch(e){
    console.error('Salmon backend forwarding failed',e);
    return json('채팅 서버에 연결할 수 없어요. 잠시 뒤 다시 시도해 주세요.',503)
  }
}
