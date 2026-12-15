import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
class Element {
 constructor(tag){this.tagName=tag;this.children=[];this.dataset={};this.textContent='';}
 append(...items){this.children.push(...items);}
 replaceChildren(...items){this.children=items;}
 addEventListener(){}
}
test('approved metadata refreshes an existing brand and description without losing its media, and adds a new product',async()=>{
 const grid=new Element('div');grid.dataset.cinematicCatalog='Elektroniker';
 const existing={name:'AdigunPanelMaster',division:'AI',desc:'Old preview copy',capture:'assets/real-studio.png',workspaceUrl:'https://adigunpanelmaster.hephzibahbehulah.com/#studio'};
 const incoming=[{...existing,division:'Elektroniker',desc:'Current deployed public description',approvedListing:true,capture:undefined},{name:'AdigunElectPlan',division:'Elektroniker',desc:'Native electrical editor',url:'https://adigunelectplan.hephzibahbehulah.com/',approvedListing:true}];
 const context={window:{HB_PHASE0_CATALOG:{products:[existing],divisions:[]}},document:{querySelector:s=>s==='[data-cinematic-catalog]'?grid:null,querySelectorAll:()=>[],createElement:tag=>new Element(tag)},location:{origin:'https://hephzibahbehulah.com'},URL,URLSearchParams,fetch:async()=>({ok:true,json:async()=>({products:incoming})})};
 vm.runInNewContext(fs.readFileSync(new URL('../apps/public/assets/cinematic-catalog.js',import.meta.url),'utf8'),context);
 await new Promise(resolve=>setImmediate(resolve));
 assert.equal(grid.children.length,2,'both products appear under the refreshed engineering brand');
 const panel=grid.children.find(c=>c.dataset.product==='AdigunPanelMaster');
 assert.ok(panel.children.some(c=>c.textContent==='Current deployed public description'));
 assert.equal(panel.children[0].children[0].src,'https://hephzibahbehulah.com/assets/real-studio.png');
 const elect=grid.children.find(c=>c.dataset.product==='AdigunElectPlan');
 assert.ok(elect.children.some(c=>c.href==='https://adigunelectplan.hephzibahbehulah.com/'));
 assert.ok(!elect.children.some(c=>c.textContent==='Watch product campaign'),'a new listing does not invent a film');
});
test('notifier templates target the verified corporate repository ID after repository transfers',()=>{
 for(const name of ['notify-public-product.yml','notify-public-pages-build.yml']){
  const text=fs.readFileSync(new URL('../.github/workflow-templates/'+name,import.meta.url),'utf8');
  assert.match(text,/CATALOG_REPOSITORY_ID: '1305781235'/);
  assert.match(text,/repositories\/\$CATALOG_REPOSITORY_ID\/dispatches/);
  assert.doesNotMatch(text,/vars\.HB_PUBLIC_CATALOG_REPOSITORY/);
 }
});
