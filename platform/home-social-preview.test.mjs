import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {generateSeo} from './seo.mjs';
const root=new URL('../',import.meta.url),home=fs.readFileSync(new URL('apps/public/index.html',root),'utf8');
const title='Hephzibah Behulah | Five Brands. One Universe.';
const description='⚡ Elektroniker | 📈 Trading | 🤖 AI | ✝️ Evangelist | 🏛️ Politics. Explore. Create. Discover what connects us.';
const image='https://hephzibahbehulah.com/assets/social/hephzibah-behulah-universe-v1.jpg';
function meta(html,name){const tags=[...html.matchAll(/<meta\b[^>]*>/gi)].map(m=>m[0]).filter(tag=>new RegExp(`(?:property|name)="${name.replaceAll(':','\\:')}"`).test(tag));assert.equal(tags.length,1,`${name} has exactly one value`);return tags[0].match(/content="([^"]*)"/)[1];}
function jpegSize(bytes){assert.equal(bytes.readUInt16BE(0),0xffd8);for(let offset=2;offset<bytes.length;){assert.equal(bytes[offset],255);const marker=bytes[offset+1],length=bytes.readUInt16BE(offset+2);if([0xc0,0xc1,0xc2,0xc3].includes(marker))return{width:bytes.readUInt16BE(offset+7),height:bytes.readUInt16BE(offset+5)};offset+=2+length;}throw Error('JPEG size not found');}
test('homepage sharing names the five actual brands and uses a large, accessible image',()=>{
 assert.equal(meta(home,'og:title'),title);assert.equal(meta(home,'twitter:title'),title);
 assert.equal(meta(home,'description'),description);assert.equal(meta(home,'og:description'),description);assert.equal(meta(home,'twitter:description'),description);
 assert.equal(meta(home,'og:image'),image);assert.equal(meta(home,'twitter:image'),image);assert.equal(meta(home,'og:image:secure_url'),image);
 assert.equal(meta(home,'twitter:card'),'summary_large_image');assert.equal(meta(home,'og:image:type'),'image/jpeg');
 assert.equal(meta(home,'og:image:width'),'1200');assert.equal(meta(home,'og:image:height'),'630');
 for(const name of ['Elektroniker','Trading','AI','Evangelist','Politics'])assert.ok(meta(home,'og:image:alt').includes(name));
 assert.equal(meta(home,'twitter:image:alt'),meta(home,'og:image:alt'));
});
test('sharing artwork is a real, correctly sized JPEG small enough for chat previews',()=>{
 const bytes=fs.readFileSync(new URL('apps/public/assets/social/hephzibah-behulah-universe-v1.jpg',root));
 assert.deepEqual(jpegSize(bytes),{width:1200,height:630});assert.ok(bytes.length>10000&&bytes.length<512000);
});
test('release SEO retains the approved preview and canonical homepage without duplicate tags',()=>{
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'hb-home-preview-'));
 try{fs.writeFileSync(path.join(dir,'index.html'),home);generateSeo(dir);generateSeo(dir);const html=fs.readFileSync(path.join(dir,'index.html'),'utf8');
  assert.equal(meta(html,'og:title'),title);assert.equal(meta(html,'og:description'),description);assert.equal(meta(html,'og:image'),image);assert.equal(meta(html,'twitter:card'),'summary_large_image');assert.equal(meta(html,'og:url'),'https://hephzibahbehulah.com/');
  assert.equal((html.match(/rel="canonical"/g)||[]).length,1);assert.match(html,/<link rel="canonical" href="https:\/\/hephzibahbehulah\.com\/">/);
 }finally{fs.rmSync(dir,{recursive:true,force:true});}
});
