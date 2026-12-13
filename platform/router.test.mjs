import test from 'node:test';
import assert from 'node:assert/strict';
import {resolveRoute,createPlatform as platformFactory} from './router.mjs';
const createPlatform=options=>platformFactory({...options,memberAuth:{gate:async()=>({allowed:true})}});
import cyberAI from './cyber-ai.mjs';
import publicAI from './public-ai.mjs';
const root='hephzibahbehulah.com';
for(const [host,app]of [['engineering','engineering'],['cyber','cyber']]){
 test(host+' root resolves only its application',()=>{const route=resolveRoute(new URL('https://'+host+'.'+root+'/'));if(app==='engineering')assert.equal(route.kind,'retired');else assert.equal(route.path,'/_apps/'+app+'/index.html');});
 test(host+' cannot reach admin APIs',()=>assert.equal(resolveRoute(new URL('https://'+host+'.'+root+'/api/admin/agent')).status,404));
 test(host+' cannot reach internal assets',()=>assert.equal(resolveRoute(new URL('https://'+host+'.'+root+'/_apps/engineering/index.html')).status,404));
}
test('old account links lead to the central account page and preserve their intended destination',async()=>{const worker=createPlatform({});const r=await worker.fetch(new Request('https://engineering.'+root+'/account.html?next=/'));assert.equal(r.status,302);const target=new URL(r.headers.get('location'));assert.equal(target.origin,'https://'+root);assert.equal(target.pathname,'/account');assert.equal(target.searchParams.get('next'),'https://engineering.'+root+'/');});
test('unknown host cannot obtain any application',()=>assert.equal(resolveRoute(new URL('https://example.com/')).status,404));
test('global public chat resolves only on the global host',()=>{
 assert.equal(resolveRoute(new URL('https://'+root+'/api/chat')).kind,'public-ai');
 assert.equal(resolveRoute(new URL('https://adiguncabinlighting.'+root+'/api/chat')).status,404);
});
test('global Adigun Bot reaches its public AI handler without a member session',async()=>{
 let called=false;
 const worker=platformFactory({memberAuth:{gate:async()=>{throw Error('Public bot must not require a member session');}},publicAIService:{fetch:async request=>{called=true;assert.equal(new URL(request.url).pathname,'/api/chat');return new Response('bot-ready');}}});
 const response=await worker.fetch(new Request('https://'+root+'/api/chat',{method:'POST'}),{});
 assert.equal(response.status,200);assert.equal(await response.text(),'bot-ready');assert.equal(called,true);
});
test('encoded path traversal is rejected',()=>assert.equal(resolveRoute(new URL('https://cyber.'+root+'/%2e%2e%2fadmin.html')).status,404));
test('malformed percent escapes are rejected',()=>assert.equal(resolveRoute(new URL('https://cyber.'+root+'/%zz')).status,400));
test('public static requests do not call private authentication',async()=>{let touched=false;const worker=createPlatform({verifyAdmin:async()=>{touched=true;},legacy:{}});const r=await worker.fetch(new Request('https://cyber.'+root+'/style.css'),{ASSETS:{fetch:async r=>new Response(new URL(r.url).pathname)}});assert.equal(await r.text(),'/_apps/cyber/style.css');assert.equal(touched,false);});
test('the public homepage retains its existing content',async()=>{const worker=createPlatform({verifyAdmin:async()=>({ok:true}),legacy:{fetch:async()=>new Response('existing tools')}});assert.equal(await(await worker.fetch(new Request('https://'+root+'/'))).text(),'existing tools');});
test('authenticated main-domain root explicitly serves its original index with asset HTML handling disabled',async()=>{
 const worker=createPlatform({verifyAdmin:async()=>({ok:true}),legacy:{fetch:async request=>new URL(request.url).pathname==='/index.html'?new Response('<h1>Original platform</h1>',{headers:{'content-type':'text/html'}}):new Response(null,{status:404})}});
 for(const method of ['GET','HEAD']){const response=await worker.fetch(new Request('https://'+root+'/?from=home',{method}),{});assert.equal(response.status,200);assert.equal(response.headers.get('cache-control'),'private, no-store');}
});
test('asset POST requests cannot turn into mutations',async()=>{const worker=createPlatform({});assert.equal((await worker.fetch(new Request('https://cyber.'+root+'/style.css',{method:'POST'}),{})).status,405);});
test('the retired engineering assistant API returns 404',async()=>{const worker=createPlatform({});for(const path of ['/api/engineering/chat','/api/engineering/health'])assert.equal((await worker.fetch(new Request('https://engineering.'+root+path,{method:'POST'}),{})).status,404);});
test('tutor does not claim availability without AI binding',async()=>assert.equal((await cyberAI.fetch(new Request('https://cyber.'+root+'/api/cyber/chat',{method:'POST'}),{})).status,503));
test('tutor rejects foreign origins',async()=>assert.equal((await cyberAI.fetch(new Request('https://cyber.'+root+'/api/cyber/chat',{method:'POST',headers:{origin:'https://example.com'}}),{})).status,403));
test('tutor enforces limiter before inference',async()=>{let inferred=false;const r=await cyberAI.fetch(new Request('https://cyber.'+root+'/api/cyber/chat',{method:'POST'}),{AI:{run(){inferred=true;}},API_LIMITER:{limit:async()=>({success:false})}});assert.equal(r.status,429);assert.equal(inferred,false);});
test('tutor bounds request size',async()=>{const r=await cyberAI.fetch(new Request('https://cyber.'+root+'/api/cyber/chat',{method:'POST',body:'x'.repeat(13000)}),{AI:{},API_LIMITER:{limit:async()=>({success:true})}});assert.equal(r.status,413);});
test('tutor returns actual inference output',async()=>{const r=await cyberAI.fetch(new Request('https://cyber.'+root+'/api/cyber/chat',{method:'POST',body:JSON.stringify({question:'What is DNS?'})}),{AI:{run:async()=>({response:'DNS maps names to records.'})},API_LIMITER:{limit:async()=>({success:true})}});assert.equal((await r.json()).answer,'DNS maps names to records.');});

test('the workers.dev origin canonicalizes to the main domain',async()=>{const worker=createPlatform({});const r=await worker.fetch(new Request('https://hephzibahbehulah-github-io.hephzibah-behulah.workers.dev/?from=worker'),{});assert.equal(r.status,308);assert.equal(r.headers.get('location'),'https://'+root+'/?from=worker');});

test('public engineering and legacy HTML receive the global language system',async()=>{
 const original=globalThis.HTMLRewriter;
 class TestHTMLRewriter{
  on(selector,handlers){this.handlers=handlers;return this;}
  transform(response){let markup='';this.handlers.element({prepend(value){markup+=value;}});return response.text().then(html=>new Response(html.replace('<head>','<head>'+markup),{status:response.status,headers:response.headers}));}
 }
 globalThis.HTMLRewriter=TestHTMLRewriter;
 try{
  const worker=createPlatform({legacy:{fetch:async()=>new Response('<html><head></head><body></body></html>',{headers:{'content-type':'text/html'}})}});
  for(const url of ['https://'+root+'/ai-agent']){
   const r=await worker.fetch(new Request(url),{ASSETS:{fetch:async()=>new Response('<html><head></head><body></body></html>',{headers:{'content-type':'text/html'}})}});
   assert.equal(r.status,200);
   assert.ok((await r.text()).includes('<script src="/_hb/language-system.js?v=20261024-1" defer></script>'));
  }
 }finally{if(original===undefined)delete globalThis.HTMLRewriter;else globalThis.HTMLRewriter=original;}
});

for(const path of ['/','/tools','/engineering','/simulator','/plc','/electcad','/breadboard','/electrical','/oscilloscope','/Oscilloscope','/simulator/child','/electcad/index.html','/breadboard.html','/electrical-canvas','/electrical-canvas.html','/oscilloscope.html','/voltpro-plc/','/voltpro-plc/index.html','/voltPro-ElectCAD/','/voltpro-electcad/index.html','/engineering.html?vp_embed=1']){
 test('removed engineering surface '+path+' returns 404',()=>assert.equal(resolveRoute(new URL('https://engineering.'+root+path)).status,404));
}
test('removed engineering surfaces return genuine 404 responses for GET and HEAD',async()=>{
 const worker=createPlatform({});
 for(const path of ['/tools','/','/plc','/electcad','/breadboard','/electrical','/Oscilloscope','/simulator','/electrical-canvas.html'])for(const method of ['GET','HEAD']){
  const response=await worker.fetch(new Request('https://engineering.'+root+path,{method}),{});
  assert.equal(response.status,404,method+' '+path);assert.equal(response.headers.get('location'),null,method+' '+path);
 }
});

test('public website and public chat never require a member session',async()=>{
 const worker=platformFactory({
  memberAuth:{gate:async()=>{throw Error('Public website must not call the membership gate');}},
  publicAIService:{fetch:async()=>new Response('bot-ready')},
  legacy:{fetch:async request=>new Response(new URL(request.url).pathname)},
 });
 for(const [path,method] of [['/','GET'],['/about','GET'],['/api/chat','POST']]){
  const response=await worker.fetch(new Request('https://'+root+path,{method}),{});
  assert.equal(response.status,200,path);
 }
});

test('standalone public preview works only when configured and rejects private and member routes',async()=>{
 const host='hephzibahbehulah-public.hephzibah-behulah.workers.dev';
 const env={HB_PUBLIC_PREVIEW_HOST:host};
 const worker=platformFactory({
  legacy:{fetch:async()=>new Response('Public preview')},
  memberAuth:{gate:async()=>{throw Error('Preview must not issue member cookies');}},
 });
 const request=path=>new Request('https://'+host+path);
 assert.equal((await worker.fetch(request('/'),{})).status,404);
 assert.equal((await worker.fetch(request('/'),env)).status,200);
 for(const path of ['/api/member/session','/api/admin/accounts','/_hb/admin-cinema/knowledge-library.json']){
  assert.equal((await worker.fetch(request(path),env)).status,404,path);
 }
});


test('public campaign range requests stream correct bytes even if the asset binding returns the whole film',async()=>{
 const data=Uint8Array.from({length:20},(_,i)=>i);let receivedRange,receivedEncoding;
 const worker=createPlatform({legacy:{fetch:async request=>{receivedRange=request.headers.get('range');receivedEncoding=request.headers.get('accept-encoding');return new Response(data,{headers:{'content-type':'video/mp4','content-length':'20'}});}}});
 const response=await worker.fetch(new Request('https://'+root+'/assets/film-campaigns/native-film.mp4',{headers:{range:'bytes=5-9'}}),{});
 assert.equal(receivedRange,'bytes=5-9');assert.equal(receivedEncoding,'identity');assert.equal(response.status,206);assert.equal(response.headers.get('content-range'),'bytes 5-9/20');assert.equal(response.headers.get('content-length'),'5');assert.equal(response.headers.get('accept-ranges'),'bytes');assert.equal(response.headers.get('cache-control'),'private, no-store');assert.deepEqual(new Uint8Array(await response.arrayBuffer()),Uint8Array.from([5,6,7,8,9]));
});
