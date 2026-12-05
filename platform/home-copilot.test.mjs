import test from 'node:test';import assert from 'node:assert/strict';import {planPublicAction} from '../apps/public/assets/home-copilot-actions.mjs';
const products=[{name:'AdigunSimulator',description:'Circuit workspace',division:'Elektroniker',url:'https://adigunsimulator.hephzibahbehulah.com/'},{name:'AdigunBible',description:'Scripture reader',division:'Evangelist',url:'https://adigunbible.hephzibahbehulah.com/'}];
test('public copilot resolves real pages, products and computations',()=>{
 assert.equal(planPublicAction('open terminal',products).url,'/#terminal');assert.equal(planPublicAction('Open Simulator',products).url,products[0].url);assert.equal(planPublicAction('list products Scripture',products).products[0].name,'AdigunBible');assert.equal(planPublicAction('calculate ohm 12 100',products).command,'ohm 12 100');
});
test('public copilot does not invent product tasks, navigate arbitrary addresses or run remote commands',()=>{
 assert.equal(planPublicAction('complete my PLC project',products),null);assert.equal(planPublicAction('run rm -rf /',products),null);assert.deepEqual(planPublicAction('open https://evil.example',products),{type:'list',products:[]});assert.equal(planPublicAction('open secret',[{name:'secret',description:'private',url:'javascript:alert(1)'}]).products.length,0);
});
