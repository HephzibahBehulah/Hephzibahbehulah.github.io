import fs from 'node:fs';
import vm from 'node:vm';
import {approvedProducts} from './approved-products.mjs';
import {homepageProducts} from './public-product-sync.mjs';
const read=path=>fs.readFileSync(new URL('../'+path,import.meta.url),'utf8');
const manifest=JSON.parse(read('platform/approved-products.json'));
const context={window:{}};vm.runInNewContext(read('apps/public/assets/phase0-public-catalog.js'),context);
const expected={
 'approved-products':{products:approvedProducts(manifest)},
 'home-products':homepageProducts(context.window.HB_PHASE0_CATALOG.products,manifest)
};
for(const [name,value]of Object.entries(expected)){
 const response=await fetch(`https://hephzibahbehulah.com/assets/${name}.json`,{cache:'no-store',signal:AbortSignal.timeout(12000)});
 const live=response.ok?await response.json():null;
 if(JSON.stringify(value)!==JSON.stringify(live)){console.error(`Public ${name} is awaiting release.`);process.exitCode=3;}
}
