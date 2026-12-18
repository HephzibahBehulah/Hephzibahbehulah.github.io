import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import path from 'node:path';
import {createHash} from 'node:crypto';
const root=path.resolve(import.meta.dirname,'..');
const read=name=>fs.readFileSync(path.join(root,name),'utf8');
const library=JSON.parse(read('apps/public/assets/film-library.json'));
const key=name=>name.toLowerCase().replace(/[^a-z0-9]/g,'');
test('film library covers every product and brand and validates additional task films',()=>{
 const context={window:{}};vm.runInNewContext(read('apps/public/assets/phase0-public-catalog.js'),context);
 const approved=Object.values(JSON.parse(read('apps/public/assets/product-discovery.json')).products);
 const announcements=new Set(context.window.HB_PHASE0_CATALOG.products.filter(p=>p.teaser&&!p.url&&!p.workspaceUrl).map(p=>key(p.name)));
 const names=new Set([...context.window.HB_PHASE0_CATALOG.products,...approved].filter(p=>!announcements.has(key(p.name))).map(p=>key(p.name)));
 const products=library.films.filter(f=>f.kind==='product');
 const primary=products.filter(f=>!f.productId);
 for(const id of announcements)assert.ok(!primary.some(f=>key(f.title)===id),id+' has no fabricated native film before an application exists');
 const unavailable=library.unavailableProducts || [];
 const unavailableNames=new Set(unavailable.map(p=>key(p.title)));
 assert.deepEqual(new Set([...primary.map(f=>key(f.title)),...unavailableNames]),names);
 assert.equal(primary.length+unavailable.length,names.size);
 for(const entry of unavailable){
  const product=context.window.HB_PHASE0_CATALOG.products.find(p=>key(p.name)===key(entry.title));
  assert.ok(product,entry.title+' is a real catalogue product');
  assert.equal(product.campaignStatus,'unavailable');
  assert.equal(entry.status,'unavailable');
  assert.ok(entry.reason && entry.reason===product.campaignReason);
  assert.equal(entry.productId,'product-'+key(product.name));
  assert.equal(entry.brand,product.division);assert.equal(entry.destination,product.workspaceUrl||product.url);
  assert.ok(!primary.some(f=>key(f.title)===key(entry.title)),entry.title+' has no fabricated campaign');
  for(const field of ['src','poster','captions','duration'])assert.equal(entry[field],undefined);
 }
 for(const product of context.window.HB_PHASE0_CATALOG.products.filter(p=>p.campaignStatus==='unavailable'))assert.ok(unavailableNames.has(key(product.name)));
 const primaryById=new Map(primary.map(f=>[f.id,f]));
 for(const film of products.filter(f=>f.productId)){
  const product=primaryById.get(film.productId);assert.ok(product,film.id+' references a real primary product');
  assert.equal(film.brand,product.brand,film.id+' keeps the approved product brand');
  assert.equal(film.destination,product.destination,film.id+' opens its own product');
  assert.equal(film.sourceKind,'verified-recording');
  assert.ok(film.demonstration?.completed&&film.demonstration?.visibleCursor,film.id+' demonstrates a completed real task');
 }
 assert.equal(library.brands.length,5);
 for(const brand of library.brands)assert.ok(library.films.some(f=>f.kind==='brand'&&f.brand===brand.id),brand.id+' has a brand film');
 assert.equal(new Set(library.films.map(f=>f.id)).size,library.films.length);
 assert.equal(new Set(products.map(f=>f.src)).size,products.length);
});
test('every playable film, poster, caption and download exists with recorded integrity',()=>{
 for(const film of library.films){
  for(const key of ['src','poster','captions']){
   assert.match(film[key],/^\/assets\/[a-zA-Z0-9/_.-]+$/);
   const file=path.join(root,'apps/public',film[key]);assert.ok(fs.statSync(file).size>0,film.id+' '+key);
   if(key==='src'&&film.sha256)assert.equal(createHash('sha256').update(fs.readFileSync(file)).digest('hex'),film.sha256);
   if(key==='captions')assert.match(fs.readFileSync(file,'utf8'),/^WEBVTT/);
  }
  assert.ok(film.duration>0);
  if(film.destination)assert.ok(film.destination.startsWith('/')||new URL(film.destination).protocol==='https:');
  if(film.status==='coming-soon')assert.match(film.story.join(' '),/coming soon/i);
  if(film.demonstration)assert.ok(film.demonstration.completed&&film.demonstration.visibleCursor&&film.demonstration.steps.length>=3);
 }
});
test('film page presents videos and downloads without transcript panels',()=>{
 const page=read('apps/public/films.html'),script=read('apps/public/assets/film-library.js');
 assert.doesNotMatch(page,/<details|Read the (transcript|story)|Narrated|screeningStory|screeningDescription/i);
 assert.match(page,/id="filmDownload"[^>]+download=/);
 assert.match(script,/download\.href = film\.src/);
 assert.match(script,/download\.download = film\.id/);
 assert.match(page,/<video[^>]+controls[^>]+playsinline[^>]+preload="none"/);
 assert.doesNotMatch(page,/<video[^>]+autoplay/);
 for(const brand of library.brands)assert.doesNotMatch(read('apps/public/brand-'+brand.slug+'.html'),/Read the (transcript|visual description)/i);
});
test('featured player and share links resolve to the same downloadable media',()=>{
 const film=library.films.find(f=>f.id===library.featured);assert.ok(film);
 const page=read('apps/public/films.html');
 assert.ok(page.includes('data-film-id="'+film.id+'"'));
 assert.ok(page.includes('<source src="'+film.src+'"'));
 assert.ok(page.includes('poster="'+film.poster+'"'));
 for(const film of library.films.filter(f=>f.sha256)){
  const captions=read('apps/public'+film.captions);
  const times=[...captions.matchAll(/\d{2}:(\d{2}):(\d{2})\.(\d{3})/g)].map(m=>Number(m[1])*60+Number(m[2])+Number(m[3])/1000);
  assert.ok(times.length>=2,film.id+' captions have cues');
  for(const time of times)assert.ok(time<=film.duration+.05,film.id+' caption exceeds film');
 }
});
test('requested product thumbnails exist, including the released Oscilloscope lab',()=>{
 const context={window:{}};vm.runInNewContext(read('apps/public/assets/phase0-public-catalog.js'),context);
 for(const name of ['AdigunSimulator','AdigunCabinLighting','AdigunTokenCalculator','AdigunOscilloscope']){
  const product=context.window.HB_PHASE0_CATALOG.products.find(p=>p.name===name);assert.ok(product,name);
  const asset=product.capture||product.campaignArt;assert.ok(asset,name+' has a thumbnail');
  assert.ok(fs.statSync(path.join(root,'apps/public',asset)).size>0,name+' thumbnail exists');
  if(name==='AdigunOscilloscope')assert.equal(product.teaser,false);
 }
});
test('released education products expose real workspaces and verified walkthroughs',()=>{
 const released=new Set(['adigunoscilloscope','adiguncyberspace','adigunmachinelearning']);
 const context={window:{}};vm.runInNewContext(read('apps/public/assets/phase0-public-catalog.js'),context);
 for(const id of released){
  const film=library.films.find(f=>f.id==='product-'+id);assert.equal(film.status,'available');
  assert.equal(film.sourceKind,'verified-recording');assert.equal(film.demonstration.completed,true);
  assert.doesNotMatch(film.story.join(' '),/coming soon|on the horizon/i);
  const product=context.window.HB_PHASE0_CATALOG.products.find(p=>key(p.name)===id);assert.equal(product.teaser,false);
  assert.ok(product.workspaceUrl&&product.capture);assert.equal(product.workspaceUrl,film.destination);
 }
 for(const film of library.films.filter(f=>f.kind==='product'))assert.equal(film.status,'available',film.title);
});
