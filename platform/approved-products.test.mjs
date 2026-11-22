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
