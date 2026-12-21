import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {onRequest} from '../functions/api/[[path]].js';

const url='https://salmonchat.pages.dev';
const json=(body,status=200,headers={})=>new Response(JSON.stringify(body),{status,headers:{'content-type':'application/json',...headers}});
test('Pages project and backend configuration use one private backend plus existing D1/DO',()=>{
 const pages=JSON.parse(readFileSync(new URL('../wrangler.jsonc',import.meta.url)));
 const backend=JSON.parse(readFileSync(new URL('../backend/wrangler.jsonc',import.meta.url)));
 const routes=JSON.parse(readFileSync(new URL('../public/_routes.json',import.meta.url)));
 assert.equal(pages.name,'salmonchat');assert.equal(pages.pages_build_output_dir,'./public');
 assert.equal(pages.env.production.services[0].service,backend.name);
 assert.deepEqual(pages.env.preview.services,[]);
 assert.equal(pages.env.production.services[0].binding,'SALMON_BACKEND');
 assert.equal(backend.d1_databases[0].database_id,'525fba64-0346-4b1e-803c-760c1ab019c6');
 assert.equal(backend.durable_objects.bindings[0].name,'SALMON_STATE');
 assert.equal(backend.migrations[0].tag,'v1');
 assert.equal(backend.workers_dev,false);
 assert.deepEqual(routes.include,['/api/*']);
});
test('Pages service binding forwards the original login request and preserves same-origin session cookie',async()=>{
 const body={action:'master-login',payload:{nick:'master',password:'1234'}};
 const req=new Request(url+'/api/action',{method:'POST',headers:{origin:url,'content-type':'application/json',cookie:'__Host-salmon_session=old'},body:JSON.stringify(body)});
 let env={SALMON_BACKEND:{fetch:async request=>{
  assert.equal(request,req);assert.equal(request.url,url+'/api/action');assert.equal(request.headers.get('origin'),url);assert.equal(request.headers.get('cookie'),'__Host-salmon_session=old');
  assert.deepEqual(await request.json(),body);
  return json({id:'master',state:{}},200,{'set-cookie':'__Host-salmon_session=abc; Path=/; HttpOnly; Secure; SameSite=Strict'})
 }}};
 const response=await onRequest({request:req,env});
 assert.equal(response.status,200);assert.match(response.headers.get('set-cookie'),/HttpOnly; Secure/);assert.equal((await response.json()).id,'master');
});
test('Pages proxies state queries and original server errors; missing binding and non-JSON get clear JSON errors',async()=>{
 const req=new Request(url+'/api/state?since=5&as=u1',{headers:{cookie:'session=abc'}});
 let r=await onRequest({request:req,env:{SALMON_BACKEND:{fetch:async request=>{
  assert.equal(new URL(request.url).search,'?since=5&as=u1');return json({unchanged:true,revision:5})
 }}}});
 assert.equal((await r.json()).unchanged,true);
 r=await onRequest({request:req,env:{SALMON_BACKEND:{fetch:async()=>json({error:'DB unavailable'},503)}}});
 assert.equal(r.status,503);assert.equal((await r.json()).error,'DB unavailable');
 r=await onRequest({request:req,env:{}});assert.equal(r.status,503);assert.match((await r.json()).error,/SALMON_BACKEND/);
 r=await onRequest({request:req,env:{SALMON_BACKEND:{fetch:async()=>new Response('<html>bad</html>',{status:404,headers:{'content-type':'text/html'}})}}});
 assert.equal(r.status,502);assert.match((await r.json()).error,/백엔드 Worker/);
 r=await onRequest({request:new Request(url+'/api/whatever'),env:{}});assert.equal(r.status,404);
 r=await onRequest({request:new Request(url+'/api/state',{method:'POST'}),env:{}});assert.equal(r.status,405);
});
