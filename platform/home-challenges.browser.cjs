const {chromium,webkit}=require('playwright');
(async()=>{for(const [name,type,options]of [['chromium',chromium,{...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{}),args:['--no-sandbox']}],['webkit',webkit,{...(process.env.WEBKIT_PATH?{executablePath:process.env.WEBKIT_PATH}:{})}]]){
const browser=await type.launch({headless:true,...options});const page=await browser.newPage({viewport:{width:1440,height:1000}});await page.goto((process.env.CHALLENGE_BASE_URL||'http://127.0.0.1:4191')+'/#intelligence-tree',{waitUntil:'commit'});await page.locator('#homeTopicPicker').waitFor({state:'attached'});
for(const topic of ['engineering','web','data','cyber','osint']){
 await page.locator('[data-topic="'+topic+'"]').click();await page.locator('#home-topic-action').click();
 const box=page.locator('#home-topic-feedback'),first=await box.locator(':scope > p').first().innerText();
 await box.getByRole('button',{name:'Next ›',exact:true}).click();if(first===await box.locator(':scope > p').first().innerText())throw Error('Repeated '+topic);
 await box.getByRole('button',{name:'‹ Previous',exact:true}).click();if(first!==await box.locator(':scope > p').first().innerText())throw Error('History '+topic);
 const correct=await page.evaluate(q=>Object.values(window.HB_HOME_CHALLENGES).flat().find(x=>x.question===q).answers[0],first);
 await box.getByRole('button',{name:correct,exact:true}).click();if(!await box.getByRole('status').innerText().then(s=>s.startsWith('Correct.')))throw Error('Answer feedback');
 if(await box.getByRole('button',{name:'Next ›',exact:true}).isDisabled())throw Error('Next disabled after answering');
 await box.getByRole('button',{name:'Next ›',exact:true}).click();await box.getByRole('button',{name:'‹ Previous',exact:true}).click();if(!await box.getByRole('status').innerText().then(s=>s.startsWith('Correct.')))throw Error('Lost answer');
}
await page.setViewportSize({width:320,height:780});await page.locator('#homeTopicPicker').selectOption('data');await page.locator('#home-topic-action').click();
if(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth))throw Error('Mobile overflow');await page.locator('#home-topic-feedback').getByRole('button',{name:'Next ›',exact:true}).click();
console.log(name+' PASS five banks, no immediate repeats, history, answer receipts, active Next, mobile320');await browser.close();}})().catch(e=>{console.error(e);process.exit(1)});
