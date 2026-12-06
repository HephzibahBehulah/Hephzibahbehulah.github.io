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
test('admin target reads only its two named Workers and filters unrelated mappings',async()=>{
  const f=fixture();
  const request=async(url,options)=>{
    if(url.endsWith('/workers/domains')){
      f.calls.push({url,method:options.method});
      assert.equal(options.method,'GET');
      return {ok:true,json:async()=>({success:true,result:[
        {hostname:'admin.hephzibahbehulah.com',service:'adigun-control',environment:'production'},
        {hostname:'control-preview.example',service:'adigun-control-preview',environment:'production'},
        {hostname:'internal.example',service:'internal-worker'},
      ]})};
    }
    return f.request(url,options);
  };
  const result=await inspectWorkerBindings({accountId,token:'never-print-this-token',request,target:'admin-control'});
  assert.equal(result.inspectionTarget,'admin-control');
  assert.deepEqual(result.workers.map(w=>w.name),['adigun-control','adigun-control-preview']);
  assert.equal(result.customDomains.length,2);
  assert.deepEqual(result.routes,[{pattern:'*.hephzibahbehulah.com/api/*',worker:'shared-routing-worker'}]);
  assert.ok(f.calls.every(call=>call.method==='GET'));
  assert.equal(f.calls.some(call=>/adigunlightdesign|adigunelectrocad|adiguncabinlighting/.test(call.url)),false);
  const text=JSON.stringify(result);
  for(const secret of ['never-print-this-token','must-not-print','also-do-not-print','privateNote','private.example','internal.example'])assert.equal(text.includes(secret),false,secret);
});
test('an unsupported inspection target fails before making an HTTP request',async()=>{
  let called=false;
  await assert.rejects(inspectWorkerBindings({accountId,token:'token',target:'unrestricted',request:async()=>{called=true;}}),/Unknown inspection target/);
  assert.equal(called,false);
});
test('admin Access inspection reports policy presence without identities or rules',async()=>{
  const f=fixture();
  const request=async(url,options)=>{
    assert.equal(options.method,'GET');
    if(new URL(url).pathname.endsWith('/access/apps'))return {ok:true,json:async()=>({success:true,result:[
      {id:'access-admin',domain:'admin.hephzibahbehulah.com',privateOwner:'do-not-print-owner'},
      {id:'unrelated',domain:'internal.example'},
    ]})};
    if(new URL(url).pathname.endsWith('/access/apps/access-admin/policies'))return {ok:true,json:async()=>({success:true,result:[
      {id:'policy-private',include:[{email:{email:'private@example.invalid'}}]},
    ]})};
    return f.request(url,options);
  };
  const result=await inspectWorkerBindings({accountId,token:'token',request,target:'admin-control'});
  assert.deepEqual(result.access,{inspection:'available',applications:[{id:'access-admin',domains:['admin.hephzibahbehulah.com'],policyCount:1,policyInspection:'available'}]});
  for(const value of ['private@example.invalid','do-not-print-owner','policy-private','internal.example'])assert.equal(JSON.stringify(result.access).includes(value),false);
});
test('an unavailable admin preview and denied Access read are explicit without blocking other reads',async()=>{
  const f=fixture();
  const request=async(url,options)=>{
    assert.equal(options.method,'GET');
    if(url.endsWith('/adigun-control-preview/settings'))return {ok:false,status:404};
    if(new URL(url).pathname.endsWith('/access/apps'))return {ok:false,status:403};
    return f.request(url,options);
  };
  const result=await inspectWorkerBindings({accountId,token:'token',request,target:'admin-control'});
  assert.equal(result.workers[0].name,'adigun-control');
  assert.ok(result.workers[0].bindings.length);
  assert.deepEqual(result.workers[1],{name:'adigun-control-preview',available:false,inspection:'Read-only Cloudflare query returned HTTP 404'});
  assert.match(result.access.inspection,/HTTP 403/);
});
test('Access discovery and policy counts include subsequent API pages',async()=>{
  const f=fixture(),pages=[];
  const request=async(url,options)=>{
    const parsed=new URL(url),page=Number(parsed.searchParams.get('page'));
    assert.equal(options.method,'GET');
    if(parsed.pathname.endsWith('/access/apps')){
      pages.push('apps-'+page);
      return {ok:true,json:async()=>({success:true,result:page===1?[{id:'unrelated',domain:'internal.example'}]:[{id:'admin-second-page',domain:'admin.hephzibahbehulah.com'}],result_info:{total_pages:2}})};
    }
    if(parsed.pathname.endsWith('/access/apps/admin-second-page/policies')){
      pages.push('policies-'+page);
      return {ok:true,json:async()=>({success:true,result:[{include:[{email:{email:'never-print@example.invalid'}}]}],result_info:{total_pages:2}})};
    }
    return f.request(url,options);
  };
  const result=await inspectWorkerBindings({accountId,token:'token',request,target:'admin-control'});
  assert.deepEqual(pages,['apps-1','apps-2','policies-1','policies-2']);
  assert.equal(result.access.applications[0].policyCount,2);
  assert.equal(JSON.stringify(result).includes('never-print@example.invalid'),false);
});
test('preview Access matching uses discovered enabled Workers.dev identity',async()=>{
  const f=fixture();
  const request=async(url,options)=>{
    const parsed=new URL(url);assert.equal(options.method,'GET');
    let result;
    if(parsed.pathname.endsWith('/workers/subdomain'))result={subdomain:'actual-account'};
    else if(parsed.pathname.endsWith('/adigun-control/subdomain'))result={enabled:false,previews_enabled:false};
    else if(parsed.pathname.endsWith('/adigun-control-preview/subdomain'))result={enabled:true,previews_enabled:false};
    else if(parsed.pathname.endsWith('/access/apps'))result=[{id:'preview-access',domain:'adigun-control-preview.actual-account.workers.dev'}];
    else if(parsed.pathname.endsWith('/access/apps/preview-access/policies'))result=[{include:[{everyone:{}}]}];
    else return f.request(url,options);
    return {ok:true,json:async()=>({success:true,result})};
  };
  const result=await inspectWorkerBindings({accountId,token:'token',request,target:'admin-control'});
  assert.deepEqual(result.workers[0].workersDev,{enabled:false,previewsEnabled:false});
  assert.deepEqual(result.workers[1].workersDev,{enabled:true,previewsEnabled:false,hostname:'adigun-control-preview.actual-account.workers.dev'});
  assert.equal(result.workersDevInspection,'available');
  assert.equal(result.access.applications[0].id,'preview-access');
  assert.equal(result.access.applications[0].policyCount,1);
  assert.equal(JSON.stringify(result).includes('everyone'),false);
});
