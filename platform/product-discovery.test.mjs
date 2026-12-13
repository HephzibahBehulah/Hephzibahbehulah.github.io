import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
const root=path.resolve(import.meta.dirname,'..');
const read=name=>fs.readFileSync(path.join(root,name),'utf8');
const data=JSON.parse(read('apps/public/assets/product-discovery.json'));
const key=name=>name.toLowerCase().replace(/[^a-z0-9]/g,'');
const context={window:{}};vm.runInNewContext(read('apps/public/assets/phase0-public-catalog.js'),context);
const products=new Map(context.window.HB_PHASE0_CATALOG.products.map(p=>[key(p.name),p]));
for(const p of JSON.parse(read('platform/approved-products.json')).products)if(data.products[key(p.name)]&&!products.has(key(p.name)))products.set(key(p.name),p);
test('learning explorer covers every curated published or announced product',()=>{
 assert.deepEqual(new Set(Object.keys(data.products)),new Set(products.keys()));
 assert.equal(data.version,1);
 for(const [id,product]of products){const profile=data.products[id];assert.equal(profile.name,product.name);assert.ok(profile.headline&&profile.pitch);assert.ok(profile.skills.length>=2);}
});
test('learning missions reference real categories and do not invent tasks for coming-soon tools',()=>{
 const missions=new Set(data.missions.map(m=>m.id));assert.equal(missions.size,data.missions.length);
 for(const [id,product]of products){
  const profile=data.products[id];assert.ok(profile.missions.length>0);
  for(const mission of profile.missions)assert.ok(missions.has(mission),product.name+' category');
  const available=!product.teaser&&Boolean(product.workspaceUrl||product.url);
  assert.equal(profile.steps.length,available?3:0,product.name+' mission readiness');
  for(const step of profile.steps)assert.ok(step.length>10);
 }
});

test('new automated listings use the existing honest description-only fallback',()=>{
 const script=read('apps/public/assets/product-discovery.js');
 assert.ok(script.includes('headline: product.name, pitch: product.desc, skills: [], steps: [], missions: []'));
 assert.ok(script.includes("get('/assets/approved-products.json')"));
});

test('released PanelMaster uses its native Elektroniker workspace, four-language learning and genuine full-screen film',()=>{
 const product=products.get('adigunpanelmaster'),profile=data.products.adigunpanelmaster;
 assert.equal(product.division,'Elektroniker');assert.equal(product.teaser,false);
 assert.equal(product.url,'https://adigunpanelmaster.hephzibahbehulah.com/');
 assert.equal(product.workspaceUrl,product.url+'#studio');assert.ok(product.capture.includes('panel-native-poster-'));
 assert.equal(profile.steps.length,3);assert.deepEqual(Object.keys(profile.locales),['en','de','yo','pcm']);
 assert.match(profile.headline,/Native preview/);assert.match(profile.pitch,/accounts, server trials and AI services are unavailable/);
 assert.match(product.story,/Online accounts, server trials and AI services are unavailable/);
 for(const locale of Object.values(profile.locales)){
  assert.ok(locale.headline&&locale.pitch);assert.ok(locale.skills.length>=2);assert.equal(locale.steps.length,3);
  assert.ok(!/coming soon|no application|not released/i.test(locale.headline+' '+locale.pitch));
 }
 const film=JSON.parse(read('apps/public/assets/film-library.json')).films.find(f=>f.id==='product-adigunpanelmaster');
 assert.equal(film.brand,'Elektroniker');assert.equal(film.status,'available');assert.equal(film.destination,product.workspaceUrl);
 assert.equal(film.sourceKind,'verified-recording');assert.equal(film.duration,78.68);
 assert.equal(film.sha256,'58c247bb62cb7f9251891ea7c2e334b21932f2c3bf5f1089bd2cf6a35a91714c');
 assert.deepEqual(film.demonstration.viewport,{width:1440,height:900});assert.equal(film.demonstration.visibleCursor,true);
 assert.ok(film.story.some(s=>/ZIP/.test(s)));assert.ok(film.story.some(s=>/properties/i.test(s)));
 assert.equal(film.demonstration.steps.at(-1).end,film.duration);
});
