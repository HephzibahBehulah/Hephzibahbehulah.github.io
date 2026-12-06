import {readFile} from 'node:fs/promises';
import assert from 'node:assert/strict';
import test from 'node:test';
const source=await readFile(new URL('../app/guided-learning.js',import.meta.url),'utf8');
const {COURSES,gradeCheckpoint}=await import('data:text/javascript;base64,'+Buffer.from(source).toString('base64'));
test('original courses have unique checkpoint IDs, distinct answer choices and supported sources',()=>{
 const ids=new Set();assert.equal(COURSES.length,3);
 for(const c of COURSES){assert.equal(c.lessons.length,3);for(const l of c.lessons){assert.ok(!ids.has(l.id));ids.add(l.id);assert.equal(new Set(l.options).size,3);assert.ok(l.explanation&&l.evidence&&l.feedback);assert.equal(new URL(l.source).protocol,'https:');assert.ok(l.answer>=0&&l.answer<3);}}
 assert.equal(ids.size,9);
});
test('grading accepts only the correct integer option',()=>{for(const c of COURSES)for(const l of c.lessons){assert.equal(gradeCheckpoint(l,l.answer),true);for(const a of [-1,3,NaN,null,String(l.answer),...l.options.keys()])if(a!==l.answer)assert.equal(gradeCheckpoint(l,a),false);}});
test('browser curriculum has no network command execution or unsafe HTML insertion',()=>{assert.doesNotMatch(source.slice(source.indexOf('export function gradeCheckpoint')),/\bfetch\(|\beval\(|innerHTML|XMLHttpRequest|sendBeacon/);assert.match(source,/textContent=text/);assert.match(source,/storage=null/);});
