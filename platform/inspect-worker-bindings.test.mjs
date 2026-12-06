import test from 'node:test';
import assert from 'node:assert/strict';
import {inspectWorkerBindings} from './inspect-worker-bindings.mjs';

const accountId='a'.repeat(32);
function fixture(denyRoutes=false) {
  const calls=[];
  const request=async(url,options)=>{
    calls.push({url,method:options.method});
    assert.equal(options.method,'GET');
    let result;
    if(url.endsWith('/workers/domains'))result=[{hostname:'adigunlightdesign.hephzibahbehulah.com',service:'adigunlightdesign-account-preview',environment:'production'},{hostname:'internal.example',service:'internal-worker'}];
    else if(url.endsWith('/settings'))result={bindings:[{name:'ASSETS',type:'assets'},{name:'PRIVATE_KEY',type:'secret_text',text:'must-not-print'},{name:'PUBLIC_OR_PRIVATE_VAR',type:'plain_text',text:'also-do-not-print'},{name:'ACCOUNT_LIMITER',type:'ratelimit',namespace_id:'60'}]};
    else if(url.endsWith('/deployments'))result={deployments:[{id:'current',versions:[{version_id:'version-1',percentage:100}],annotations:{privateNote:'not relevant'}}]};
    else if(url.includes('/zones?')){if(denyRoutes)return {ok:false,status:403};result=[{id:'zone-1',account:{id:accountId}}];}
    else result=[{pattern:'adigunelectrocad.hephzibahbehulah.com/*',script:'adigunelectrocad-account-preview'},{pattern:'*.hephzibahbehulah.com/api/*',script:'shared-routing-worker'},{pattern:'private.example/*',script:'private-worker'}];
    return {ok:true,json:async()=>({success:true,result})};
  };
  return {request,calls};
}
test('all inspection requests are GET and no binding values or private unrelated routes are reported',async()=>{
  const f=fixture(), result=await inspectWorkerBindings({accountId,token:'never-print-this-token',request:f.request});
  const text=JSON.stringify(result);
  assert.equal(result.workers.length,3);assert.equal(result.workers[2].name,'adiguncabinlighting-product');assert.equal(result.routes.length,2);assert.equal(result.customDomains.length,1);
  for(const secret of ['never-print-this-token','must-not-print','also-do-not-print','privateNote','private.example','internal.example'])assert.equal(text.includes(secret),false,secret);
  assert.ok(f.calls.every(call=>call.method==='GET'));
  assert.equal(result.workers[0].bindings.find(b=>b.name==='ACCOUNT_LIMITER').namespace_id,'60');
});
test('unavailable route permission is explicit, never a configuration mutation',async()=>{
  const f=fixture(true), result=await inspectWorkerBindings({accountId,token:'token',request:f.request});
  assert.match(result.routeInspection,/HTTP 403/);assert.deepEqual(result.routes,[]);assert.ok(f.calls.every(call=>call.method==='GET'));
});
test('missing credentials fail before any request',async()=>{
  let called=false;await assert.rejects(inspectWorkerBindings({accountId,request:async()=>{called=true;}}),/credentials/);assert.equal(called,false);
});
