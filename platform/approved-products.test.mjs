import assert from 'node:assert/strict';
import test from 'node:test';
import {approvedProducts} from './approved-products.mjs';

const product = {name:'Example', repository:'HephzibahBehulahHQ/Example', division:'AI', description:'Public product description', status:'published', url:'https://example.hephzibahbehulah.com/'};

test('only approved company product listings are emitted', () => {
  const result = approvedProducts({version:1,products:[
    {...product,status:'draft'}, {...product,division:'Unknown'},
    {...product,repository:'other/Example'}, {...product,url:'https://admin.hephzibahbehulah.com/'},
    {...product,repository:'HephzibahBehulahHQ/Admin',url:'https://admin.hephzibahbehulah.com/'},
    product, {...product,name:'EXAMPLE'}
  ]});
  assert.deepEqual(result,[{name:'Example',desc:'Public product description',division:'AI',url:product.url,approvedListing:true}]);
});

test('published product metadata is accepted without hard-coded product-name exclusions', () => {
 for (const name of ['AdigunOscilloscope','AdigunCyberSpace','AdigunMachineLearning']) {
  const entry={...product,name,repository:'HephzibahBehulahHQ/'+name,url:'https://'+name.toLowerCase()+'.hephzibahbehulah.com/'};
  assert.equal(approvedProducts({version:1,products:[entry]}).length,1,name+' published metadata is eligible');
  for (const status of ['unlisted','draft','coming-soon']) assert.deepEqual(approvedProducts({version:1,products:[{...entry,status}]}),[],name+' '+status+' stays excluded');
 }
});

test('live homepage registry emits only explicitly published metadata', async()=>{
 const fs=await import('node:fs');
 const registry=JSON.parse(fs.readFileSync(new URL('./approved-products.json',import.meta.url),'utf8'));
 for(const listing of approvedProducts(registry))assert.ok(registry.products.some(entry=>entry.status==='published'&&entry.name===listing.name&&entry.url===listing.url));
});
