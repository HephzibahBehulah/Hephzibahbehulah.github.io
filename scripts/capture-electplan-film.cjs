/* Record the real, pinned product distribution; never replace the native editor. */
const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),assert=require('assert');
(async()=>{
 const base=process.env.ELECTPLAN_CAPTURE_URL||'http://127.0.0.1:8766/';
 const receipt=await (await fetch(new URL('release.json',base))).json();
 assert.equal(receipt.source_commit,'e783e0550d60f1c15afba8f65905e40f2946ba8f','serve the pinned product release');
 assert.equal(receipt.native_archive_sha256,'cd7566b419ca904e0990c7f00eb6e02800837ea6a281aa1d486207897e0d7cf3');
 const output=process.env.ELECTPLAN_CAPTURE_OUTPUT||'/tmp/electplan-film';fs.mkdirSync(output,{recursive:true});
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader']});
 try{
  const context=await browser.newContext({viewport:{width:1280,height:800},recordVideo:{dir:output,size:{width:1280,height:800}}});
  await context.addInitScript(()=>{
   function pointer(e){try{const host=window.top.document;let cursor=host.getElementById('recorded-pointer');if(!cursor){cursor=host.createElement('div');cursor.id='recorded-pointer';cursor.setAttribute('aria-hidden','true');cursor.style.cssText='position:fixed;z-index:2147483647;width:16px;height:16px;border:2px solid #d4af37;border-radius:50%;box-shadow:0 0 0 2px #071119;pointer-events:none;transform:translate(-50%,-50%)';host.documentElement.append(cursor)}const r=window===window.top?{left:0,top:0}:window.frameElement.getBoundingClientRect();cursor.style.left=(e.clientX+r.left)+'px';cursor.style.top=(e.clientY+r.top)+'px'}catch{}}
   document.addEventListener('mousemove',pointer);
  });
  const page=await context.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto(base+'#studio');const f=page.frameLocator('#editor');await f.locator('canvas').waitFor({state:'visible',timeout:120000});await f.locator('#loading').waitFor({state:'detached',timeout:120000});
  await f.locator('canvas').click({position:{x:700,y:300}});await page.waitForFunction(()=>document.querySelector('#editor').contentDocument.title.includes('Demo conveyor'));await page.waitForTimeout(800);
  const started=Date.now(),steps=[];
  const mark=text=>steps.push({start:(Date.now()-started)/1000,text});
  async function click(x,y){await page.mouse.move(x,y,{steps:20});await page.waitForTimeout(250);await page.mouse.click(x,y);await page.waitForTimeout(500)}
  const wait=ms=>page.waitForTimeout(ms);
  mark('One project. Every connection. Explore the real conveyor example.');await wait(3000);await page.screenshot({path:path.join(output,'power.png')});
  mark('Follow the native control-circuit drawing.');await click(100,418);await wait(3000);await page.screenshot({path:path.join(output,'control.png')});
  mark('Open the same project’s PLC input and output page.');await click(100,454);await wait(3000);await page.screenshot({path:path.join(output,'plc.png')});
  mark('Inspect its native bill-of-materials page.');await click(100,481);await wait(2500);await page.screenshot({path:path.join(output,'bom.png')});
  mark('Move from the drawing pages to the mounting layout.');await click(100,609);await click(390,113);await click(335,166);await wait(2500);await page.screenshot({path:path.join(output,'layout.png')});
  mark('Switch the actual cabinet from its mounting plate into 3D.');await click(876,173);await click(876,238);await wait(2000);await page.screenshot({path:path.join(output,'poster.png')});
  mark('Orbit the native cabinet and inspect the same assembly.');await page.mouse.move(790,500,{steps:20});await page.mouse.down();await page.mouse.move(750,470,{steps:60});await page.mouse.up();await wait(3000);await page.screenshot({path:path.join(output,'orbit.png')});
  assert.notDeepEqual(fs.readFileSync(path.join(output,'poster.png')),fs.readFileSync(path.join(output,'orbit.png')),'camera view changes');
  mark('Return home, then reopen Studio: the project stays mounted.');const prior=await page.locator('#editor').getAttribute('src');await page.locator('.studio-bar a[href="#home"]').click();await wait(1500);await page.locator('a[href="#studio"]').first().click();await wait(2500);assert.equal(await page.locator('#editor').getAttribute('src'),prior);assert((await page.locator('#editor').evaluate(el=>el.contentDocument.title)).includes('Demo conveyor'));
  mark('AdigunElectPlan. Explore the Studio. Built-in example; no live hardware.');await wait(3000);
  const duration=(Date.now()-started)/1000;steps.forEach((s,i)=>s.end=steps[i+1]?.start??duration);assert.deepEqual(errors,[]);
  const video=page.video();await context.close();const recording=await video.path();
  fs.writeFileSync(path.join(output,'capture.json'),JSON.stringify({recording,duration,viewport:{width:1280,height:800},visibleCursor:true,steps},null,2));
  console.log('Recorded actual native editor walkthrough:',duration.toFixed(2),'seconds');
 }finally{await browser.close()}
})().catch(error=>{console.error(error);process.exitCode=1});
