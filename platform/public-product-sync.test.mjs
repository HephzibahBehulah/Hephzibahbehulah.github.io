import test from 'node:test';
import assert from 'node:assert/strict';
import {productMetadata,mergeProductMetadata,homepageProducts} from './public-product-sync.mjs';
const repository='HephzibahBehulahHQ/AdigunExample';
const metadata={version:1,repository,name:'Example',description:'Build and explore a real circuit.',division:'Elektroniker',status:'published',url:'https://adigunexample.hephzibahbehulah.com/'};
test('only explicit published metadata on owned product origins can be listed',()=>{
 assert.equal(productMetadata(repository,metadata).name,'Example');
 const {repository:ignored,...withoutRepository}=metadata;assert.equal(productMetadata(repository,withoutRepository).name,'Example');
 assert.equal(productMetadata(repository.toLowerCase().replace('hephzibahbehulahhq','HephzibahBehulahHQ'),metadata).name,'Example');
 for(const patch of [{version:0},{repository:'Other/Repo'},{status:'draft'},{division:'Other'},{url:'https://evil.example/'},{url:metadata.url+'?token=secret'}])assert.equal(productMetadata(repository,{...metadata,...patch}),null);
 for(const repo of ['other/AdigunExample','HephzibahBehulahHQ/Adigun-admin','HephzibahBehulahHQ/Adigunpreview','HephzibahBehulahHQ/Adigun-staging'])assert.equal(productMetadata(repo,{...metadata,repository:repo}),null);
 const safe=productMetadata(repository,{...metadata,secret:'never copy',commit:'private commit',internalComment:'private'});
 assert.deepEqual(Object.keys(safe).sort(),['description','division','name','repository','status','url']);
});
test('updates existing products, adds new products, and leaves transient failures unchanged',()=>{
 const first=mergeProductMetadata([],[productMetadata(repository,metadata)],'2026-12-01');
 assert.equal(first.length,1);
 assert.deepEqual(mergeProductMetadata(first,[null,productMetadata(repository,metadata)],'2026-12-02'),first);
 const second=mergeProductMetadata(first,[productMetadata(repository,{...metadata,description:'An updated public benefit.'})],'2026-12-03');
 assert.equal(second[0].publicChangedAt,'2026-12-03');assert.equal(second[0].description,'An updated public benefit.');
});
test('homepage prioritises changes, deduplicates URLs, withdraws unlisted products and emits no operational fields',()=>{
 const baseline=[{name:'Old',desc:'Old description',division:'Elektroniker',url:metadata.url},{name:'Planned',desc:'Soon',teaser:true,url:'https://adigunplanned.hephzibahbehulah.com/'}];
 const entry={...productMetadata(repository,metadata),publicChangedAt:'2026-12-01',internalNote:'private'};
 const result=homepageProducts(baseline,{products:[entry]});
 assert.equal(result.products.length,1);assert.equal(result.products[0].name,'Example');
 assert.deepEqual(Object.keys(result.products[0]).sort(),['description','division','name','url']);
 assert.deepEqual(homepageProducts(baseline,{products:[{repository,status:'unlisted',url:metadata.url}]}).products,[]);
});

test('domain discovery reconciles new and existing deployed metadata end to end',async()=>{
 const fs=await import('node:fs/promises'),os=await import('node:os'),path=await import('node:path'),{spawnSync}=await import('node:child_process');
 const temp=await fs.mkdtemp(path.join(os.tmpdir(),'hb-public-sync-'));
 try{
  for(const name of ['reconcile-product-listings.mjs','public-product-sync.mjs','approved-products.mjs'])await fs.copyFile(new URL('./'+name,import.meta.url),path.join(temp,name));
  await fs.writeFile(path.join(temp,'approved-products.json'),JSON.stringify({version:1,products:[{...metadata,description:'Old public description.'}]}));
  const loader=`globalThis.fetch=async input=>{const u=new URL(input);if(u.hostname==='api.cloudflare.com'){if(u.pathname.endsWith('/workers/domains'))return Response.json({success:true,result:[{hostname:'adigunexample.hephzibahbehulah.com'},{hostname:'adigunnew.hephzibahbehulah.com'},{hostname:'adiguninternal.hephzibahbehulah.com'}]});return Response.json({success:true,result:[],result_info:{total_pages:1}});}if(u.pathname==='/.well-known/hb-product.json'){if(u.hostname.startsWith('adiguninternal.'))return new Response('missing',{status:404});const name=u.hostname.startsWith('adigunnew.')?'AdigunNew':'AdigunExample';return Response.json({version:1,repository:'HephzibahBehulahHQ/'+name,name,description:'Updated public capabilities.',division:'AI',status:'published',url:u.origin+'/'});}return new Response('<title>Product</title>',{headers:{'content-type':'text/html'}});};`;
  await fs.writeFile(path.join(temp,'mock.mjs'),loader);
  const run=()=>spawnSync(process.execPath,['--import',path.join(temp,'mock.mjs'),path.join(temp,'reconcile-product-listings.mjs')],{encoding:'utf8',env:{...process.env,CLOUDFLARE_ACCOUNT_ID:'a'.repeat(32),CLOUDFLARE_API_TOKEN:'test-only'}});
  const result=run();assert.equal(result.status,0,result.stderr);
  const first=await fs.readFile(path.join(temp,'approved-products.json'),'utf8'),data=JSON.parse(first);
  assert.equal(data.products.length,2);assert.ok(data.products.every(p=>p.description==='Updated public capabilities.'&&p.publicChangedAt));
  assert.equal(run().status,0);assert.equal(await fs.readFile(path.join(temp,'approved-products.json'),'utf8'),first,'unchanged metadata creates no churn');
 }finally{await fs.rm(temp,{recursive:true,force:true});}
});

test('automatic refresh retains the owner-assigned brand and accepts new public capabilities', () => {
  const repo='HephzibahBehulahHQ/AdigunGamesBank';
  const stale={...metadata,repository:repo,name:'Adigun GamesBank',division:'AI',
    description:'Updated native game capabilities.',url:'https://adigungamesbank.hephzibahbehulah.com/'};
  const incoming=productMetadata(repo,stale);
  assert.ok(incoming);
  const old={...incoming,division:'Trading',description:'Old public description.'};
  const merged=mergeProductMetadata([old],[incoming],'2026-12-06T00:00:00Z');
  const publicFeed=homepageProducts([],{version:1,products:merged});
  assert.equal(publicFeed.products[0].division,'Trading');
  assert.equal(publicFeed.products[0].description,stale.description);
  assert.deepEqual(mergeProductMetadata(merged,[incoming],'2026-12-07T00:00:00Z'),merged);
  const withdrawn=mergeProductMetadata(merged,[productMetadata(repo,{...stale,status:'unlisted'})],'2026-12-07T00:00:00Z');
  assert.deepEqual(homepageProducts([],{version:1,products:withdrawn}).products,[]);
});
