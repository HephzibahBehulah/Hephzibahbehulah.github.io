/** Record authentic product workflows. Requires Playwright, Chromium and ffmpeg.
 * Run from repo root: node platform/record-product-films.mjs /tmp/hb-recordings [product-key]
 * No product state is fabricated. A failed assertion never publishes a recording.
 */
import fs from 'node:fs';
import path from 'node:path';
import {createRequire} from 'node:module';
import {execFileSync} from 'node:child_process';
import {performance} from 'node:perf_hooks';
const require=createRequire(import.meta.url),{chromium}=require('playwright');
const root=path.resolve(import.meta.dirname,'..');
const output=path.resolve(process.argv[2]||'/tmp/hb-product-recordings');fs.mkdirSync(output,{recursive:true});
const requested=process.argv[3];
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'/usr/bin/chromium',headless:true,args:['--no-sandbox']});
const cursor=()=>{
 const mount=()=>{if(document.getElementById('hb-recording-cursor'))return;const el=document.createElement('div');el.id='hb-recording-cursor';el.setAttribute('popover','manual');el.setAttribute('aria-hidden','true');el.style.cssText='position:fixed;left:0;top:0;right:auto;bottom:auto;margin:0;padding:0;border:0;background:transparent;overflow:visible;width:30px;height:36px;pointer-events:none;z-index:2147483647;filter:drop-shadow(0 1px 2px #000);transform:translate(-100px,-100px)';el.innerHTML='<svg viewBox="0 0 30 36"><path d="M3 2 3 28 10 21 16 34 22 31 16 19 27 19Z" fill="white" stroke="#07121f" stroke-width="2"/></svg>';document.documentElement.append(el);el.showPopover();document.addEventListener('pointermove',e=>{el.style.transform=`translate(${e.clientX}px,${e.clientY}px)`;el.hidePopover();el.showPopover()},true);document.addEventListener('pointerdown',e=>{const ring=document.createElement('div');ring.setAttribute('popover','manual');ring.style.cssText=`position:fixed;right:auto;bottom:auto;margin:0;padding:0;left:${e.clientX-22}px;top:${e.clientY-22}px;width:44px;height:44px;border:3px solid #22d3ee;border-radius:50%;pointer-events:none;z-index:2147483646;background:#22d3ee22`;document.documentElement.append(ring);ring.showPopover();setTimeout(()=>ring.remove(),650)},true)};
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',mount);else mount();
};
const jobs=[
 {key:'adiguntokencalculator',title:'AdigunTokenCalculator',url:'https://adiguntokencalculator.hephzibahbehulah.com/',async run({p,step,click,type}){
  await step('Count your prompt before you use it.',async()=>{await click(p.locator('textarea[name="text"]'));});
  await step('Enter the text you want to measure.',async()=>{await type(p.locator('textarea[name="text"]'),'Explain how a solar panel turns sunlight into electricity.');});
  await step('Choose a tokenizer, then calculate.',async()=>{await click(p.locator('select[name="encoding"]'));await p.keyboard.press('Escape');await click(p.getByRole('button',{name:'Calculate',exact:true}));});
  await step('See the token count and the text breakdown.',async()=>{await p.getByText('Count tokens to see the breakdown here.',{exact:true}).waitFor({state:'hidden',timeout:15000});await p.getByText('10',{exact:true}).waitFor({state:'visible'});await p.screenshot({path:path.join(output,'token-result.png')});});
  await step('Clear the input and start your next calculation.',async()=>{await click(p.getByRole('button',{name:'Clear',exact:true}));if(await p.locator('textarea[name="text"]').inputValue())throw Error('Clear failed');});
 }},
 {key:'adiguncabinlighting',title:'AdigunCabinLighting',url:'https://adiguncabinlighting.hephzibahbehulah.com/studio',async run({p,step,click,type}){
  await step('Create a cabin lighting project.',async()=>{await click(p.getByRole('button',{name:'Create new project',exact:true}));});
  const dialog=p.getByRole('dialog');
  if(await dialog.count()){console.log('CABIN DIALOG',await dialog.innerText());throw Error('New project dialog needs a reviewed workflow');}
  await step('Start with the Sunrise lighting scene.',async()=>{await click(p.getByRole('button',{name:/^Sunrise/}).first());});
  await step('Select the central ceiling lighting zone.',async()=>{await click(p.locator('#zone-picker'));await p.locator('#zone-picker').selectOption('ceiling_cove');});
  await step('Set the red channel to 65 percent.',async()=>{await type(p.getByRole('spinbutton',{name:'R percent',exact:true}),'65');await p.keyboard.press('Tab');});
  await step('Apply the change to the simulated cabin.',async()=>{await click(p.getByRole('button',{name:'Apply & set keyframe',exact:true}));if(await p.getByRole('spinbutton',{name:'R percent',exact:true}).inputValue()!=='65')throw Error('Channel value was not applied');});
  await step('Save your scene for the next design session.',async()=>{await click(p.getByRole('button',{name:'Save scene',exact:true}).first());if(!await p.evaluate(()=>localStorage.length>0))throw Error('No local save found');});
 }},
 {key:'adigunsps',title:'AdigunSPs',url:'https://adigunsps.hephzibahbehulah.com/',async prepare(p){await p.getByRole('link',{name:/Launch Studio/}).first().click();await p.waitForTimeout(5000);const next=p.getByRole('button',{name:'Continue',exact:true});if(await next.isVisible())await next.click();},async run({p,step,click,type}){
  await step('Start a new PLC learning project.',async()=>{await click(p.locator('[data-action="new"]'));});
  await step('Choose an editable example from the library.',async()=>{await click(p.locator('[data-action="examples"]').first());await p.locator('.example-row').first().waitFor({state:'visible'});});
  console.log('SPS EXAMPLE',await p.locator('.example-row').first().innerText());
  await step('Open the first control-logic example.',async()=>{await click(p.locator('.example-row').first());});
  await step('Run the program in the educational simulator.',async()=>{await click(p.getByRole('button',{name:'Run',exact:true}));});
  await step('Open I/O and enable InputA.',async()=>{await click(p.locator('[data-action="io"]').first());await click(p.locator('[data-mobile-input="InputA"]'));});
  await step('Pulse InputB twice to complete the cycle.',async()=>{const input=p.locator('[data-mobile-input="InputB"]');for(let i=0;i<2;i++){await click(input);await click(input);}});
  await step('The timer and counter light the cycle-complete output.',async()=>{const lamp=p.locator('dialog .io-row').filter({has:p.locator('.io-name',{hasText:'Core001CycleLamp'})}).locator('.io-lamp');await p.waitForTimeout(1000);if(!/(on|active|true)/.test(await lamp.getAttribute('class')))throw Error('Cycle lamp did not light: '+await lamp.getAttribute('class'));});
 }}
];
const failures=[];
try{for(const job of jobs){if(requested&&job.key!==requested)continue;
 const context=await browser.newContext({viewport:{width:1440,height:810},ignoreHTTPSErrors:true,acceptDownloads:true,recordVideo:{dir:output,size:{width:1440,height:810}}});await context.addInitScript(cursor);
 const created=performance.now()/1000,p=await context.newPage();p.setDefaultTimeout(12000);let steps=[],start,end,successful=false;
 p.on('dialog',d=>d.accept(d.type()==='prompt'?'Sunrise campaign':''));
 const click=async locator=>{let box=await locator.boundingBox();if(!box)throw Error('Target is not visible');if(box.y<0||box.y+box.height>810){await locator.scrollIntoViewIfNeeded();box=await locator.boundingBox();}await p.mouse.move(box.x+box.width/2,box.y+box.height/2,{steps:20});await p.waitForTimeout(300);await p.mouse.click(box.x+box.width/2,box.y+box.height/2);await p.waitForTimeout(450);};
 const type=async(locator,value)=>{await click(locator);await p.keyboard.press('ControlOrMeta+A');if(job.key==='adiguncabinlighting')await p.keyboard.insertText(value);else await p.keyboard.type(value,{delay:55});};
 const step=async(text,action)=>{console.log('STEP',job.key,text);const at=performance.now()/1000;await action();steps.push({at,text});await p.waitForTimeout(2800);};
 try{await p.goto(job.url,{waitUntil:'domcontentloaded',timeout:30000});await p.waitForTimeout(1800);if(job.prepare)await job.prepare(p);start=performance.now()/1000;await job.run({p,step,click,type});await p.waitForTimeout(1500);end=performance.now()/1000;successful=true;}
 catch(e){failures.push({product:job.key,error:e.message});console.log('FAILED',job.key,e.message);await p.screenshot({path:path.join(output,job.key+'-failure.png')}).catch(()=>{});}
 const video=p.video();const closed=performance.now()/1000;await context.close();const raw=await video.path();
 if(successful){const duration=Number(execFileSync('ffprobe',['-v','error','-show_entries','format=duration','-of','default=nw=1:nk=1',raw],{encoding:'utf8'}));const offset=closed-duration;
 const result={key:job.key,title:job.title,url:job.url,raw,trim:Math.max(0,start-offset),duration:end-start,viewport:{width:1440,height:810},completed:true,visibleCursor:true,steps:steps.map((s,i)=>({start:Math.max(0,s.at-start),end:(steps[i+1]?.at||end)-start,text:s.text})),recordedAt:new Date().toISOString()};fs.writeFileSync(path.join(output,job.key+'.json'),JSON.stringify(result,null,2));console.log('RECORDED',job.key,result.duration);}
}}
finally{await browser.close();fs.writeFileSync(path.join(output,'failures-'+(requested||'all')+'.json'),JSON.stringify(failures,null,2));}
if(failures.length)process.exitCode=1;
