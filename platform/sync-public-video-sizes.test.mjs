import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {syncPublicVideoSizes} from './sync-public-video-sizes.mjs';
test('release sizes come from exact owned files and refresh automatically',()=>{
 const root=fs.mkdtempSync(path.join(os.tmpdir(),'hb-video-sizes-'));
 try {const input=path.join(root,'videos');fs.mkdirSync(input);const output=path.join(root,'sizes.mjs');fs.writeFileSync(path.join(input,'native.mp4'),new Uint8Array(37));fs.writeFileSync(path.join(input,'poster.jpg'),'image');fs.writeFileSync(path.join(input,'product-adigunspice-v2.mp4'),'native');
 assert.deepEqual(syncPublicVideoSizes(input,output),{'/assets/film-campaigns/native.mp4':37,'/assets/film-campaigns/product-adigunspice-v2.mp4':6});assert.match(fs.readFileSync(output,'utf8'),/37/);
 fs.writeFileSync(path.join(input,'new.mp4'),new Uint8Array(51));assert.equal(syncPublicVideoSizes(input,output)['/assets/film-campaigns/new.mp4'],51);
 } finally {fs.rmSync(root,{recursive:true,force:true});}
});
test('empty or symlinked media cannot enter the trusted size map',()=>{
 const root=fs.mkdtempSync(path.join(os.tmpdir(),'hb-video-invalid-'));
 try {fs.writeFileSync(path.join(root,'empty.mp4'),'');assert.throws(()=>syncPublicVideoSizes(root,path.join(root,'map.mjs')),/positive/);fs.unlinkSync(path.join(root,'empty.mp4'));fs.writeFileSync(path.join(root,'original'),'x');fs.symlinkSync(path.join(root,'original'),path.join(root,'link.mp4'));assert.throws(()=>syncPublicVideoSizes(root,path.join(root,'map.mjs')),/regular/);
 } finally {fs.rmSync(root,{recursive:true,force:true});}
});
