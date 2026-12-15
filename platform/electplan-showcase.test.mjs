import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const read=p=>fs.readFileSync(new URL('../'+p,import.meta.url),'utf8');
const context={window:{}};vm.runInNewContext(read('apps/public/assets/phase0-public-catalog.js'),context);
const product=context.window.HB_PHASE0_CATALOG.products.find(p=>p.name==='AdigunElectPlan');
const film=JSON.parse(read('apps/public/assets/film-library.json')).films.find(f=>f.id==='product-adigunelectplan');
test('ElectPlan has a genuine complete Studio image, hook and film under Elektroniker',()=>{
 assert.equal(product.division,'Elektroniker');assert.equal(product.teaser,false);
 assert.equal(product.campaignHeadline,'One project. Every connection.');
 assert.equal(film.brand,product.division);assert.equal(film.destination,product.workspaceUrl);
 assert.equal('/'+product.capture,film.poster);assert.equal(film.sourceKind,'verified-recording');
 assert.equal(film.demonstration.viewport.width,1280);assert.equal(film.demonstration.viewport.height,800);
 assert.ok(film.demonstration.visibleCursor&&film.demonstration.completed);
 assert.ok(film.story.some(s=>s.includes('3D')));assert.ok(film.story.some(s=>s.includes('project stays mounted')));
 const image=fs.readFileSync(new URL('../apps/public'+film.poster,import.meta.url));
 assert.equal(image.readUInt32BE(16),1280);assert.equal(image.readUInt32BE(20),800);
});
test('ElectPlan learning text supports all four company languages and retains pinned source evidence',()=>{
 const profile=JSON.parse(read('apps/public/assets/product-discovery.json')).products.adigunelectplan;
 assert.deepEqual(Object.keys(profile.locales),['en','de','yo','pcm']);
 for(const locale of Object.values(profile.locales)){assert.ok(locale.headline&&locale.pitch);assert.equal(locale.steps.length,3);}
 const proof=JSON.parse(read('apps/public/assets/film-campaigns/electplan-native-provenance.json'));
 assert.equal(proof.sha256,film.sha256);assert.equal(proof.duration,film.duration);
 assert.equal(proof.sourceCommit,film.demonstration.sourceCommit);assert.match(proof.nativeWasmSha256,/^[a-f0-9]{64}$/);
 assert.equal(film.demonstration.steps.at(-1).end,film.duration);
});
