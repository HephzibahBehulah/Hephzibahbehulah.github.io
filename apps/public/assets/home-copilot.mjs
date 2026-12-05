import {planPublicAction,calculationCommands} from './home-copilot-actions.mjs';
let products=[];
const ready=fetch('/assets/home-products.json',{cache:'no-cache'}).then(r=>r.ok?r.json():{}).then(d=>{products=Array.isArray(d.products)?d.products:[];}).catch(()=>{});
async function execute(text){
 await ready;const plan=planPublicAction(text,products);if(!plan)return null;
 if(plan.type==='navigate'){
  const url=new URL(plan.url,location.origin);
  if(url.origin===location.origin&&url.pathname===location.pathname){location.hash=url.hash;document.getElementById(url.hash.slice(1))?.scrollIntoView();}
  else location.assign(plan.url);
  return {ok:true,answer:'Opening '+plan.label+'.',source:'public-navigation'};
 }
 if(plan.type==='list')return {ok:true,answer:plan.products.length?plan.products.slice(0,20).map(p=>`[${p.name}](${p.url}) — ${p.description}`).join('\n\n'):'No matching published product found. Try “list products” or open a brand.',source:'public-catalogue'};
 if(plan.type==='theme'){
  const button=document.querySelector('[data-site-theme]');if(!button)return {ok:false,answer:'Theme control is unavailable.'};
  // Use the preference controller so persistence and accessible names stay in sync.
  for(let i=0;i<3;i++){if(document.documentElement.dataset.theme===plan.value)break;button.click();}
  return {ok:true,answer:'Theme updated using the page’s theme control.',source:'page-control'};
 }
 if(plan.type==='calculate'){
  location.hash='terminal';const input=document.getElementById('hbTerminalInput'),out=document.getElementById('hbTerminalOutput');if(!input||!out)return {ok:false,answer:'Open the homepage terminal to run this command.'};
  const before=out.children.length;input.value=plan.command;input.dispatchEvent(new KeyboardEvent('keydown',{key:'Enter',bubbles:true,cancelable:true}));await new Promise(r=>setTimeout(r,0));
  const result=[...out.children].slice(before).map(el=>el.textContent).join('\n');
  return {ok:Boolean(result),answer:result||'No result was produced; check the command syntax.',source:'browser-terminal'};
 }
 return null;
}
window.HBHomeCopilot={execute,capabilities:()=>({navigation:true,productDiscovery:true,terminalCommands:[...calculationCommands],productTaskExecution:false})};
const input=document.getElementById('hbTerminalInput');
input?.addEventListener('keydown',event=>{
 if(event.key==='Tab'){
  const matches=[...calculationCommands,'list products','open products','open films','open bible quiz'].filter(s=>s.startsWith(input.value.toLowerCase()));
  if(matches.length===1){event.preventDefault();input.value=matches[0]+' ';}return;
 }
 if(event.key!=='Enter'||! /^(?:open|launch|go to|list products|find products|show products)\b/i.test(input.value.trim()))return;
 const text=input.value.trim();event.preventDefault();event.stopImmediatePropagation();input.value='';
 execute(text).then(result=>{const out=document.getElementById('hbTerminalOutput');const line=document.createElement('div');line.textContent=result?.answer||'Use “open products” or “list products”.';out.append(line);});
},true);
