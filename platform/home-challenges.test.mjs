import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const context={window:{}};
vm.runInNewContext(fs.readFileSync(new URL('../apps/public/assets/home-challenges.js',import.meta.url),'utf8'),context);
test('five challenge banks contain distinct, valid questions and explanations',()=>{
 const banks=context.window.HB_HOME_CHALLENGES;
 assert.deepEqual(Object.keys(banks),['engineering','web','data','cyber','osint']);
 for(const [topic,bank] of Object.entries(banks)){
  assert.ok(bank.length>=12,topic);
  assert.equal(new Set(bank.map(q=>q.question)).size,bank.length,topic);
  for(const q of bank){assert.ok(q.question.length>10);assert.equal(q.answers.length,3);assert.equal(new Set(q.answers).size,3);assert.ok(Number.isInteger(q.correct)&&q.correct>=0&&q.correct<3);assert.ok(q.explanation.length>20);}
 }
});
test('parameterised resistor and mean questions have mathematically correct answers',()=>{
 for(const q of context.window.HB_HOME_CHALLENGES.engineering){
  const match=q.question.match(/ideal (\d+) Ω resistor has (\d+) V/);if(match)assert.equal(parseFloat(q.answers[q.correct]),Number(match[2])/Number(match[1]));
 }
 for(const q of context.window.HB_HOME_CHALLENGES.data){
  const match=q.question.match(/mean of (\d+), (\d+) and (\d+)/);if(match)assert.equal(Number(q.answers[q.correct]),match.slice(1).map(Number).reduce((a,b)=>a+b)/3);
 }
});
