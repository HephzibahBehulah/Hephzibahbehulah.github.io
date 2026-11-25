(()=>{"use strict";
if(window.HBBotChat)return;
const boot=()=>{
  if(document.getElementById("hbBotWindow"))return;
  const cyber=location.hostname.startsWith("cyber.")||location.pathname.startsWith("/cyber/");
  const root=document.createElement("div");
  root.innerHTML=`
<button class="hb-bot-launcher" id="hbBotLauncher" aria-label="Open Adigun Bot" aria-expanded="false" title="Ask Adigun Bot"><span>AI</span><i class="hb-bot-dot"></i></button>
<section class="hb-bot-window" id="hbBotWindow" role="dialog" aria-label="Adigun Bot" aria-hidden="true">
<header class="hb-bot-head"><div class="hb-bot-brand"><div class="hb-bot-core">AI</div><div class="hb-bot-title"><strong>ADIGUN BOT</strong><span>PUBLIC WEBSITE ASSISTANT</span></div></div><div class="hb-bot-actions"><button id="hbBotMin" type="button" aria-label="Minimize Adigun Bot" title="Minimize">−</button><button id="hbBotMax" type="button" aria-label="Maximize Adigun Bot" title="Maximize">□</button><button id="hbBotFull" type="button" title="Open full AI">↗</button><button id="hbBotClear" type="button" title="Clear chat">⌫</button><button id="hbBotClose" type="button" aria-label="Close Adigun Bot" title="Close">×</button></div></header>
<div class="hb-bot-status"><b>● ONLINE</b> · GENERAL KNOWLEDGE · SITE INTELLIGENCE</div>
<div class="hb-bot-messages" id="hbBotMessages"></div>
<div class="hb-bot-suggestions" id="hbBotSuggestions"><button>What is this website?</button><button>Explain cybersecurity</button><button>What can you help me with?</button></div>
<form class="hb-bot-composer" id="hbBotForm"><textarea id="hbBotInput" rows="1" placeholder="Ask ADIGUN anything…" autocomplete="off"></textarea><button class="hb-bot-send" id="hbBotSend" type="submit" aria-label="Send">→</button></form>
<footer class="hb-bot-footer"><span>HEPHZIBAH BEHULAH</span><span>ADIGUN</span></footer>
</section>`;
  document.body.appendChild(root);
  root.querySelector(".hb-bot-title span").textContent=cyber?"CYBER LEARNING":"";
  root.querySelector(".hb-bot-title span").hidden=!cyber;
  root.querySelector(".hb-bot-footer span").textContent="HEPHZIBAH BEHULAH";
  root.querySelector(".hb-bot-status").textContent="ADIGUN · READY FOR YOUR QUESTION";
  const launcher=root.querySelector("#hbBotLauncher"), win=root.querySelector("#hbBotWindow"), msgs=root.querySelector("#hbBotMessages"), input=root.querySelector("#hbBotInput"), form=root.querySelector("#hbBotForm"), send=root.querySelector("#hbBotSend"), minButton=root.querySelector("#hbBotMin"), maxButton=root.querySelector("#hbBotMax");
  const storageKey=`hb-adigun-bot-window:${location.hostname}`;
  const viewport=()=>({width:window.innerWidth,height:window.innerHeight});
  const minimum=()=>viewport().width<560?{width:Math.min(320,viewport().width-20),height:260}:{width:320,height:400};
  const readWindowState=()=>{try{const saved=JSON.parse(localStorage.getItem(storageKey)||"null");return saved&&typeof saved==="object"?saved:{}}catch{return {}}};
  const state=readWindowState();
  const clamp=(value,min,max)=>Math.min(Math.max(value,min),max);
  const saveWindowState=()=>{try{localStorage.setItem(storageKey,JSON.stringify({x:state.x,y:state.y,width:state.width,height:state.height,maximized:Boolean(state.maximized),open:win.classList.contains("open"),minimized:win.classList.contains("minimized")}))}catch{}};
  const applyWindowState=()=>{
    const {width:vw,height:vh}=viewport();
    win.classList.toggle("maximized",Boolean(state.maximized));
    if(state.maximized){win.style.removeProperty("left");win.style.removeProperty("top");win.style.removeProperty("width");win.style.removeProperty("height");maxButton.title="Restore";maxButton.setAttribute("aria-label","Restore Adigun Bot");maxButton.textContent="❐";return;}
    maxButton.title="Maximize";maxButton.setAttribute("aria-label","Maximize Adigun Bot");maxButton.textContent="□";
    const min=minimum(), maxWidth=Math.max(min.width,vw-24), maxHeight=Math.max(min.height,vh-108);
    state.width=clamp(Number(state.width)||Math.min(410,maxWidth),min.width,maxWidth);
    state.height=clamp(Number(state.height)||Math.min(620,maxHeight),min.height,maxHeight);
    if(Number.isFinite(Number(state.x)))state.x=clamp(Number(state.x),12,Math.max(12,vw-state.width-12));
    if(Number.isFinite(Number(state.y)))state.y=clamp(Number(state.y),12,Math.max(12,vh-state.height-12));
    if(Number.isFinite(state.x)){win.style.left=`${state.x}px`;win.style.right="auto";}else{win.style.removeProperty("left");win.style.removeProperty("right");}
    if(Number.isFinite(state.y)){win.style.top=`${state.y}px`;win.style.bottom="auto";}else{win.style.removeProperty("top");win.style.removeProperty("bottom");}
    win.style.width=`${state.width}px`;win.style.height=`${state.height}px`;
    saveWindowState();
  };
  applyWindowState();
  const resizeHandle=document.createElement("button");resizeHandle.className="hb-bot-resize";resizeHandle.type="button";resizeHandle.setAttribute("aria-label","Resize Adigun Bot");resizeHandle.title="Resize";resizeHandle.textContent="⤢";win.appendChild(resizeHandle);
  const add=(text,role="bot")=>{const el=document.createElement("div");el.className="hb-bot-msg "+role;el.textContent=text;msgs.appendChild(el);msgs.scrollTop=msgs.scrollHeight;return el};
  const welcome="Welcome to Hephzibah Behulah. ADIGUN online. I can answer general questions and help you explore the Hephzibah Behulah website, projects, cybersecurity, data, Linux, networking and other technical topics. What would you like to know?";
  add(welcome);
  const open=()=>{win.classList.add("open");win.setAttribute("aria-hidden","false");launcher.setAttribute("aria-expanded","true");applyWindowState();saveWindowState();setTimeout(()=>input.focus(),80)};
  const close=()=>{win.classList.remove("open");win.setAttribute("aria-hidden","true");launcher.setAttribute("aria-expanded","false");saveWindowState();launcher.focus()};
  if(state.open){win.classList.add("open");win.setAttribute("aria-hidden","false");launcher.setAttribute("aria-expanded","true");if(state.minimized){win.classList.add("minimized");minButton.textContent="□";minButton.title="Restore";minButton.setAttribute("aria-label","Restore Adigun Bot");}saveWindowState();}
  launcher.addEventListener("click",()=>{if(!win.classList.contains("open")){open();return;}if(win.classList.contains("minimized")){win.classList.remove("minimized");minButton.textContent="−";minButton.title="Minimize";minButton.setAttribute("aria-label","Minimize Adigun Bot");saveWindowState();input.focus();return;}win.style.zIndex="100001";});
  root.querySelector("#hbBotClose").addEventListener("click",close);
  minButton.addEventListener("click",()=>{const minimized=win.classList.toggle("minimized");minButton.textContent=minimized?"□":"−";minButton.title=minimized?"Restore":"Minimize";minButton.setAttribute("aria-label",minimized?"Restore Adigun Bot":"Minimize Adigun Bot");if(minimized)input.blur();else input.focus();saveWindowState();});
  maxButton.addEventListener("click",()=>{state.maximized=!state.maximized;applyWindowState();saveWindowState();});
  const pointerStart=(event,mode)=>{if(event.button!==undefined&&event.button!==0)return;if(mode==="move"&&event.target.closest("button,input,textarea,select,a"))return;event.preventDefault();const start={x:event.clientX,y:event.clientY,left:win.getBoundingClientRect().left,top:win.getBoundingClientRect().top,width:win.getBoundingClientRect().width,height:win.getBoundingClientRect().height};const move=e=>{const {width:vw,height:vh}=viewport();const min=minimum();if(mode==="move"){state.x=clamp(start.left+e.clientX-start.x,12,Math.max(12,vw-start.width-12));state.y=clamp(start.top+e.clientY-start.y,12,Math.max(12,vh-start.height-12));win.style.left=`${state.x}px`;win.style.top=`${state.y}px`;win.style.right="auto";win.style.bottom="auto";}else{state.width=clamp(start.width+e.clientX-start.x,min.width,Math.max(min.width,vw-24));state.height=clamp(start.height+e.clientY-start.y,min.height,Math.max(min.height,vh-108));win.style.width=`${state.width}px`;win.style.height=`${state.height}px`;}};const finish=()=>{window.removeEventListener("pointermove",move);window.removeEventListener("pointerup",finish);window.removeEventListener("pointercancel",finish);win.classList.remove("dragging","resizing");saveWindowState();};win.classList.add(mode==="move"?"dragging":"resizing");window.addEventListener("pointermove",move);window.addEventListener("pointerup",finish,{once:true});window.addEventListener("pointercancel",finish,{once:true});};
  win.querySelector(".hb-bot-head").addEventListener("pointerdown",event=>{if(window.innerWidth>=560&&!state.maximized)pointerStart(event,"move");});
  resizeHandle.addEventListener("pointerdown",event=>{if(window.innerWidth>=560&&!state.maximized)pointerStart(event,"resize");});
  win.addEventListener("keydown",event=>{if(event.key==="Escape")close();});
  window.addEventListener("resize",()=>{applyWindowState();saveWindowState();});
  root.querySelector("#hbBotFull").addEventListener("click",()=>location.href=cyber?"/#content":"/ai-agent.html");
  root.querySelector("#hbBotClear").addEventListener("click",()=>{if(window.Adigun?.memory)window.Adigun.memory.clear();msgs.innerHTML="";add("Chat memory cleared. Start a new conversation.");});
  root.querySelectorAll("#hbBotSuggestions button").forEach(b=>b.addEventListener("click",()=>{input.value=b.textContent;form.requestSubmit()}));
  input.addEventListener("keydown",e=>{if(e.key==="Enter"&&!e.shiftKey){e.preventDefault();form.requestSubmit()}});
  form.addEventListener("submit",async e=>{
    e.preventDefault();const q=input.value.trim();if(!q||send.disabled)return;
    add(q,"user");input.value="";send.disabled=true;
    const thinking=add("","bot");thinking.innerHTML='<span class="hb-bot-thinking"><i></i><i></i><i></i></span>';
    try{
      let d;
      const path=cyber?"/api/cyber/chat":"/api/chat";
      const body=cyber?{question:q}:{messages:[{role:"user",content:q}],language:window.HBLanguage?.get?.()||"en"};
      const response=await fetch(path,{method:"POST",credentials:"same-origin",headers:{"content-type":"application/json"},body:JSON.stringify(body),signal:AbortSignal.timeout(90000)});
      if(!response.ok)throw Error((await response.json().catch(()=>({}))).error||"Assistant request failed");
      if(response.headers.get("content-type")?.includes("text/event-stream")){
        const reader=response.body.getReader(),decoder=new TextDecoder();let buffer="",answer="";
        while(true){
          const chunk=await reader.read();
          buffer+=decoder.decode(chunk.value||new Uint8Array(),{stream:!chunk.done});
          const lines=buffer.split(/\r?\n/);buffer=lines.pop()||"";
          for(const line of lines){
            if(!line.startsWith("data:"))continue;
            const data=line.slice(5).trim();if(!data||data==="[DONE]")continue;
            try{const piece=JSON.parse(data).response;if(typeof piece==="string"){answer+=piece;thinking.textContent=answer;}}catch{}
          }
          if(chunk.done)break;
        }
        if(!answer)throw Error("The assistant returned an empty response.");
        d={answer};
      }else{d=await response.json();if(d.error&&!d.ok)throw Error(d.error);}

      thinking.remove();
      add(d?.answer||"I could not complete that request. Please try again.");
    }catch(err){thinking.remove();add(String(err.message||"ADIGUN is temporarily unavailable. Please try again shortly."));}
    finally{send.disabled=false;input.focus()}
  });
};
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",boot);else boot();
window.HBBotChat={open:()=>document.getElementById("hbBotLauncher")?.click()};
})();
