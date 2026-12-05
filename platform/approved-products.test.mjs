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

test('planned products are excluded from the live homepage registry', async()=>{
 const fs=await import('node:fs');
 const registry=JSON.parse(fs.readFileSync(new URL('./approved-products.json',import.meta.url),'utf8'));
 for(const product of approvedProducts(registry))assert.doesNotMatch(product.name,/Adigun(?:Oscilloscope|CyberSpace|MachineLearning)/i);
});
