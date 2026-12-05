import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
const shell=JSON.parse(fs.readFileSync(new URL('./company-shell.json',import.meta.url)));
test('all corporate public pages use the identical approved header and footer',()=>{
 let count=0;
 for(const file of fs.readdirSync(new URL('../apps/public/',import.meta.url)).filter(n=>n.endsWith('.html'))){
  const html=fs.readFileSync(new URL('../apps/public/'+file,import.meta.url),'utf8');if(!html.includes('<header class="cinema-header">'))continue;
  assert.equal(html.match(/<header class="cinema-header">[\s\S]*?<\/header>/)?.[0],shell.header,file+' header');
  assert.equal(html.match(/<footer class="footer"[\s\S]*?<\/footer>/)?.[0],shell.footer,file+' footer');
  assert.ok(html.includes('/assets/company-shell.css')&&html.includes('/assets/company-shell.js'),file+' shared runtime');count++;
 }
 assert.ok(count>=10);
});
