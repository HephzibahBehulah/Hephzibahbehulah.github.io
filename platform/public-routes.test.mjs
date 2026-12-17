import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createPlatform,resolveRoute} from './router.mjs';
import {publicPages} from '../apps/public/assets/company-routes.mjs';
import {publicUrl} from './seo.mjs';

const origin='https://hephzibahbehulah.com';
test('every public page resolves to its exact asset for GET and HEAD without a membership gate',async()=>{
 const seen=[];
 const worker=createPlatform({legacy:{fetch:async request=>{seen.push(request);return new Response('page',{headers:{'content-type':'text/html'}});}},memberAuth:{gate(){throw Error('Public pages must not require sign in');}}});
 for(const [route,asset] of Object.entries(publicPages))for(const method of ['GET','HEAD']){
  const response=await worker.fetch(new Request(origin+route+'?lang=de',{method}),{});
  assert.equal(response.status,200,route);
  assert.equal(new URL(seen.at(-1).url).pathname,route==='/'?'/intro-preview.html':asset);
  assert.equal(new URL(seen.at(-1).url).search,'?lang=de');
  assert.equal(seen.at(-1).method,method);
  assert.match(response.headers.get('cache-control'),/no-store/);
 }
});
test('legacy HTML links redirect permanently while preserving filters and fragments',async()=>{
 const worker=createPlatform({});
 for(const [path,clean] of [['/products.html','/products'],['/brand-ai.html','/brands/ai'],['/films.html','/films'],['/about.html','/about'],['/contact.html','/contact'],['/index.html','/'],['/ai.html','/ai-agent'],['/account.html','/account'],['/about/','/about']]){
  for(const method of ['GET','HEAD']){
   const response=await worker.fetch(new Request(origin+path+'?brand=Evangelist#section',{method}),{});
   assert.equal(response.status,308,path);
   assert.equal(response.headers.get('location'),origin+clean+'?brand=Evangelist#section');
  }
 }
});
test('page routing does not expose private paths, rewrite assets or accept writes',async()=>{
 for(const path of ['/api/admin/accounts','/_apps/cyber/index.html','/%2e%2e%2fcontact.html'])assert.equal(resolveRoute(new URL(origin+path)).status,404,path);
 assert.equal(resolveRoute(new URL(origin+'/assets/contact-page.js')).path,undefined);
 assert.equal(resolveRoute(new URL(origin+'/not-a-page')).path,undefined);
 const worker=createPlatform({legacy:{fetch(){throw Error('Static writes must not reach assets');}}});
 assert.equal((await worker.fetch(new Request(origin+'/contact',{method:'POST'}),{})).status,405);
});
test('public navigation source uses clean URLs and clean sitemap entries',()=>{
 for(const file of fs.readdirSync(new URL('../apps/public/',import.meta.url)).filter(name=>name.endsWith('.html'))){
  const html=fs.readFileSync(new URL('../apps/public/'+file,import.meta.url),'utf8');
  assert.doesNotMatch(html,/href=["'](?:https:\/\/(?:www\.)?hephzibahbehulah\.com)?\/?(?:index|about|contact|products|films|brands|brand-[a-z]+|profile-tools|ai-agent)\.html(?:[?#"'])/,file);
 }
 assert.equal(publicUrl('products.html'),origin+'/products');
 assert.equal(publicUrl('brand-elektroniker.html'),origin+'/brands/elektroniker');
 assert.equal(publicUrl('portfolio.html'),null);
 assert.equal(publicUrl('resources.html'),null);
});
test('legacy entered query redirects to clean home and retains other values',async()=>{const worker=createPlatform({});const response=await worker.fetch(new Request(origin+'/?entered=1&lang=de'));assert.equal(response.status,308);assert.equal(response.headers.get('location'),origin+'/hephzibahbehulah?lang=de');assert.equal(resolveRoute(new URL(origin+'/')).path,'/intro-preview.html');assert.equal(resolveRoute(new URL(origin+'/hephzibahbehulah')).path,'/index.html');});
