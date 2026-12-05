(() => {
  const root = document.querySelector('.home-universe');
  if (!root) return;
  const topics = {
    engineering: {label:'ENGINEERING', title:'From a circuit to understanding.', description:'Start with the physical system. Measure what changes, then test your explanation.', steps:['Observe the circuit','Measure the signal','Test your explanation'], action:'Try an engineering challenge', question:'An ideal 100 Ω resistor has 12 V across it. What current flows?', answers:['0.12 A','12 A','1,200 A'], correct:0, explanation:'Ohm’s law gives I = V / R = 12 / 100 = 0.12 A (120 mA).'},
    web: {label:'WEB & CODE', title:'From an idea to working software.', description:'Build something understandable, test its behaviour and keep a record of what changed.', steps:['Define the behaviour','Build and test','Track the changes'], action:'Try a web challenge', question:'Which HTTP response normally means a request succeeded?', answers:['404 Not Found','200 OK','500 Internal Server Error'], correct:1, explanation:'200 OK means the request succeeded. The meaning of the response body depends on the request.'},
    data: {label:'DATA', title:'From observations to insight.', description:'Ask a clear question, examine the evidence and check whether your conclusion holds up.', steps:['Ask a question','Explore the data','Check your conclusion'], action:'Try a data challenge', question:'How should you check whether a predictive model generalises?', answers:['Evaluate only on its training data','Use a separate, appropriate test set','Choose the model with the biggest file'], correct:1, explanation:'A separate test set helps measure performance on data the model did not learn from. Time-dependent and grouped data need suitable splits.'},
    cyber: {label:'CYBERSECURITY', title:'From understanding to stronger systems.', description:'Learn how systems connect, inspect assumptions and practise in environments you are authorised to use.', steps:['Understand the system','Check the exposure','Strengthen the controls'], action:'Try a security challenge', question:'What is a useful extra defence when an account password is stolen?', answers:['Reusing the password elsewhere','Turning off security updates','Enabling multi-factor authentication'], correct:2, explanation:'Multi-factor authentication adds a separate verification step. Phishing-resistant methods offer stronger protection against many common attacks.'},
    osint: {label:'OSINT', title:'From a claim to evidence.', description:'A practical, repeatable workflow to investigate, verify and reach a well-supported conclusion.', steps:['Find the source','Check the context','Compare evidence'], action:'Try a verification challenge', question:'A viral screenshot claims that an event happened today. What should you do first?', answers:['Share it because many people posted it','Find the original source and check its date and context','Assume that a familiar logo proves it is genuine'], correct:1, explanation:'Popularity and familiar logos are not proof. Trace the original source, check its date and context, and compare independent evidence before reaching a conclusion.'}
  };
  const make = (tag,text) => {const node=document.createElement(tag);if(text!==undefined)node.textContent=text;return node;};
  let active = 'osint';
  const feedback=document.getElementById('home-topic-feedback');
  const picker=make('select');picker.id='homeTopicPicker';picker.setAttribute('aria-label','Choose an Intelligence Tree topic');
  for(const [id,topic]of Object.entries(topics)){const option=make('option',topic.label);option.value=id;picker.append(option);}
  document.querySelector('.home-topics').append(picker);
  function selectTopic(id){
    const topic=topics[id];if(!topic)return;active=id;picker.value=id;
    document.querySelectorAll('[data-topic]').forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.topic===id)));
    document.getElementById('home-topic-label').textContent=topic.label;
    document.getElementById('home-topic-title').textContent=topic.title;
    document.getElementById('home-topic-description').textContent=topic.description;
    document.getElementById('home-topic-steps').replaceChildren(...topic.steps.map((text,i)=>{const li=make('li');li.append(make('b',['⌕','▱','⚖'][i]),make('span',text));return li;}));
    document.getElementById('home-topic-action').textContent=topic.action+' ›';feedback.hidden=true;feedback.replaceChildren();
  }
  document.querySelectorAll('[data-topic]').forEach(button=>button.addEventListener('click',()=>selectTopic(button.dataset.topic)));
  picker.addEventListener('change',()=>selectTopic(picker.value));
  document.querySelectorAll('[data-home-branch]').forEach(link=>link.addEventListener('click',()=>selectTopic(link.dataset.homeBranch)));
  const sessions = new Map();
  const shuffled = values => {const result=[...values];for(let i=result.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[result[i],result[j]]=[result[j],result[i]];}return result;};
  function sessionFor(id){
    if(!sessions.has(id)){
      const bank=window.HB_HOME_CHALLENGES?.[id] || [topics[id]];
      sessions.set(id,{bank,order:shuffled(bank.map((_,i)=>i)),position:0,history:[],answers:new Map(),options:new Map()});
    }
    return sessions.get(id);
  }
  function showChallenge(){
    const topic=topics[active],session=sessionFor(active);
    if(session.history[session.position]===undefined){
      if(!session.order.length){session.order=shuffled(session.bank.map((_,i)=>i));if(session.order.length>1&&session.order[0]===session.history.at(-1))session.order.push(session.order.shift());}
      session.history.push(session.order.shift());
    }
    const question=session.bank[session.history[session.position]],position=session.position;
    feedback.replaceChildren();feedback.hidden=false;
    feedback.setAttribute('role','region');feedback.setAttribute('aria-label',topic.label+' learning challenge');
    feedback.append(make('p',question.question));const status=make('p');status.setAttribute('role','status');
    const saved=session.answers.get(position),answerButtons=[];
    if(!session.options.has(position))session.options.set(position,shuffled(question.answers.map((text,index)=>({text,index}))));
    session.options.get(position).forEach(({text,index})=>{
      const button=make('button',text);button.type='button';button.disabled=saved?.correct===true;
      button.addEventListener('click',()=>{
        const correct=index===question.correct;session.answers.set(position,{correct,index});
        status.textContent=(correct?'Correct. ':'Try again. ')+question.explanation;
        if(correct)answerButtons.forEach(answer=>answer.disabled=true);
      });answerButtons.push(button);feedback.append(button);
    });
    if(saved)status.textContent=(saved.correct?'Correct. ':'Try again. ')+question.explanation;
    feedback.append(status);
    const navigation=make('div');navigation.className='home-challenge-navigation';
    const previous=make('button','‹ Previous'),next=make('button','Next ›');
    previous.type=next.type='button';previous.disabled=position===0;
    previous.addEventListener('click',()=>{session.position--;showChallenge();});
    next.addEventListener('click',()=>{session.position++;showChallenge();});
    navigation.append(previous,next);feedback.append(navigation);
  }
  document.getElementById('home-topic-action').addEventListener('click',showChallenge);
  selectTopic('osint');
  const menu=document.getElementById('public-menu');
  const aliases={'profile-hub':'profile','tree':'intelligence-tree','public-ai-agent':'ai-agent','genzBible':'bible-quiz','top':'main-content'};
  const oldDestinations={products:'/products',campaigns:'/films',creative:'https://adigunpowerlab.hephzibahbehulah.com/#POWERGRID','powergrid-experiment':'https://adigunpowerlab.hephzibahbehulah.com/#POWERGRID'};
  let richAILoaded=false;
  function loadRichAI(){
    if(richAILoaded)return;richAILoaded=true;
    const load=src=>new Promise(resolve=>{const script=document.createElement('script');script.src=src;script.async=true;script.onload=resolve;script.onerror=resolve;document.head.append(script);});
    load('https://cdn.jsdelivr.net/npm/marked@18.0.14/lib/marked.umd.min.js');
    load('https://cdn.jsdelivr.net/npm/dompurify@3.4.16/dist/purify.min.js');
    load('https://cdn.jsdelivr.net/npm/katex@0.18.9/dist/katex.min.js').then(()=>load('https://cdn.jsdelivr.net/npm/katex@0.18.9/dist/contrib/auto-render.min.js'));
    const style=document.createElement('link');style.rel='stylesheet';style.href='https://cdn.jsdelivr.net/npm/katex@0.18.9/dist/katex.min.css';document.head.append(style);
  }
  function restore(){
    let id;try{id=decodeURIComponent(location.hash.slice(1));}catch{id='';}
    if(oldDestinations[id]){location.replace(oldDestinations[id]);return;}
    if(aliases[id]){id=aliases[id];history.replaceState(null,'',location.pathname+location.search+'#'+id);}
    if(id==='ai-agent')loadRichAI();
    const panelId=id.startsWith('project-')?'profile':id;
    document.querySelectorAll('[data-home-panel]').forEach(panel=>{panel.hidden=panel.dataset.homePanel!==panelId;});
    if(id){const target=document.getElementById(id);if(target)requestAnimationFrame(()=>target.scrollIntoView({block:'start',behavior:'instant'}));}
    menu.querySelectorAll('a[href*="#"]').forEach(link=>{if(link.hash==='#'+id)link.setAttribute('aria-current','location');else link.removeAttribute('aria-current');});
  }
  window.addEventListener('hashchange',restore);
  // A second click on an existing hash must still reveal and focus its panel.
  document.addEventListener('click',event=>{const link=event.target.closest('a[href^="#"]');if(link?.dataset.homeBranch)selectTopic(link.dataset.homeBranch);if(link&&link.hash===location.hash)requestAnimationFrame(restore);});
  restore();
})();
