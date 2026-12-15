import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {generateSeo,publicUrl} from './seo.mjs';

test('build adds descriptions and learning metadata to corporate pages without hosting migrated apps',()=>{
 const root=fs.mkdtempSync(path.join(os.tmpdir(),'hb-seo-main-'));
 try{
  fs.writeFileSync(path.join(root,'learning.html'),'<html><head><title>Learning about our products</title></head><body><h1>Explore practical technology</h1></body></html>');
  const urls=generateSeo(root),html=fs.readFileSync(path.join(root,'learning.html'),'utf8');
  assert.match(html,/<meta name="description"/);assert.match(html,/<meta property="og:title"/);assert.match(html,/"@type":"LearningResource"/);
  assert.ok(urls.includes('https://hephzibahbehulah.com/learning'));
  assert.equal(fs.existsSync(path.join(root,'_apps/cyber')),false);
  assert.doesNotMatch(fs.readFileSync(path.join(root,'sitemap.xml'),'utf8'),/cyber\.hephzibahbehulah\.com/);
 }finally{fs.rmSync(root,{recursive:true,force:true});}
});

test('sitemap omits private pages and uses the public app host routes',()=>{
 assert.equal(publicUrl('admin.html'),null);
 assert.equal(publicUrl('_apps/cyber/index.html'),null);
});

test('generated sitemap excludes account and administrator entry points',()=>{
 const root=fs.mkdtempSync(path.join(os.tmpdir(),'hb-seo-private-'));
 try{
  for(const name of ['index.html','admin.html','account.html'])fs.writeFileSync(path.join(root,name),'<html><head><title>'+name+'</title></head></html>');
  generateSeo(root);
  const sitemap=fs.readFileSync(path.join(root,'sitemap.xml'),'utf8');
  assert.match(sitemap,/https:\/\/hephzibahbehulah\.com\//);
  assert.doesNotMatch(sitemap,/admin|account/i);
 }finally{fs.rmSync(root,{recursive:true,force:true});}
});

test('root sitemap cross-submits live catalog product pages and omits drafts and private hosts',()=>{
 const root=fs.mkdtempSync(path.join(os.tmpdir(),'hb-seo-cross-site-'));
 try{
  fs.mkdirSync(path.join(root,'assets'),{recursive:true});
  fs.writeFileSync(path.join(root,'index.html'),'<html><head><title>Home</title></head></html>');
  fs.writeFileSync(path.join(root,'assets/phase0-public-catalog.js'),`window.HB_PHASE0_CATALOG=${JSON.stringify({products:[
   {url:'https://adiguncabinlighting.hephzibahbehulah.com/',teaser:false},
   {url:'https://adigunpowerlab.hephzibahbehulah.com/#POWERGRID',teaser:false},
   {url:'https://adigunmachinelearning.hephzibahbehulah.com/',teaser:true},
   {url:'https://admin.hephzibahbehulah.com/admin/',teaser:false},
   {url:'http://adigunexample.hephzibahbehulah.com/',teaser:false},
   {url:'https://example.com/',teaser:false}
  ]})};`);
  fs.writeFileSync(path.join(root,'assets/approved-products.json'),JSON.stringify({products:[{url:'https://adigunnewproduct.hephzibahbehulah.com/',approvedListing:true}]}));
  generateSeo(root);
  const sitemap=fs.readFileSync(path.join(root,'sitemap.xml'),'utf8');
  assert.match(sitemap,/<loc>https:\/\/adiguncabinlighting\.hephzibahbehulah\.com\/<\/loc>/);
  assert.match(sitemap,/<loc>https:\/\/adigunpowerlab\.hephzibahbehulah\.com\/<\/loc>/);
  assert.match(sitemap,/<loc>https:\/\/adigunnewproduct\.hephzibahbehulah\.com\/<\/loc>/);
  const locations=[...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map(([,url])=>url);
  assert.ok(locations.every(url=>!/(?:^|\.)admin(?:-|\.)|machinelearning|http:\/\/|example\.com|#POWERGRID/i.test(url)));
 }finally{fs.rmSync(root,{recursive:true,force:true});}
});

