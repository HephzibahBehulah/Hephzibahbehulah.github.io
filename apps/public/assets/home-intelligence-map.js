(() => {
  const host=document.getElementById('intelTree');if(!host)return;
  const branches=[
    {id:'engineering',name:'Engineering & automation',detail:'Electrical systems, circuit behaviour and PLC logic.',links:[['PLC learning studio','https://adigunsps.hephzibahbehulah.com/'],['Circuit simulation','https://adigunsimulator.hephzibahbehulah.com/'],['Power-system learning','https://adigunpowerlab.hephzibahbehulah.com/#POWERGRID']]},
    {id:'web',name:'Software & design',detail:'Browser workspaces, diagrams and practical software projects.',links:[['Diagram Studio','https://adigundrawsheet.hephzibahbehulah.com/'],['Document workspace','https://adigunfreedoceditor.hephzibahbehulah.com/'],['MultiEditor studio','https://adigunmultieditor.hephzibahbehulah.com/']]},
    {id:'data',name:'Data & analytics',detail:'Three verified public projects: water infrastructure, loan data and SQL.',links:[['Water infrastructure prediction','https://github.com/HephzibahBehulah/Water-Pump-Status-Prediction-ML'],['Loan-data analysis','https://github.com/HephzibahBehulah/ReDI2025_ML_Isaac_Loan_Approval_Project'],['SQL practice','https://github.com/HephzibahBehulah/ML_Isaac_SQL_Assignment']]},
    {id:'cyber',name:'Cybersecurity',detail:'Security learning, network reasoning and evidence-led investigation.',links:[['Cyber Learning','https://adiguncyberspace.hephzibahbehulah.com/'],['Network calculations','#terminal']]},
    {id:'osint',name:'OSINT & verification',detail:'Find original sources, understand their context and compare evidence.',links:[['Practise source verification','#intelligence-tree'],['Public-source framework','https://osintframework.com/']]},
    {id:'ai',name:'AI tools & security',detail:'Ask questions, inspect supplied material and understand prompt tokens.',links:[['ADIGUN assistant','#ai-agent'],['Prompt token calculator','https://adiguntokencalculator.hephzibahbehulah.com/']]},
    {id:'faith',name:'Faith & Scripture',detail:'Scripture reading, passage study and an interactive knowledge quiz.',links:[['AdigunBible','https://adigunbible.hephzibahbehulah.com/'],['Adigun-AiBible','https://adigun-aibible.hephzibahbehulah.com/'],['Bible Quiz','#bible-quiz']]}
  ];
  // Each wire is laid out against the actual, responsive node positions.
  const make=(tag,text)=>{const el=document.createElement(tag);if(text!==undefined)el.textContent=text;return el;};
  host.replaceChildren();host.className='home-connected-map';
  const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');svg.classList.add('home-map-wires');svg.setAttribute('aria-hidden','true');host.append(svg);
  const core=make('button','HEPHZIBAH BEHULAH');core.type='button';core.className='home-map-core';host.append(core);
  const grid=make('div');grid.className='home-map-grid';host.append(grid);
  const info=document.getElementById('nodeInfo');info.setAttribute('role','status');
  function inspect(branch){
    for(const node of grid.querySelectorAll('button'))node.setAttribute('aria-pressed',String(node.dataset.branch===branch.id));
    info.replaceChildren(make('b',branch.name),make('span',branch.detail));
  }
  for(const branch of branches){
    const card=make('article');card.className='home-map-card';
    const button=make('button',branch.name);button.type='button';button.className='home-map-branch';button.dataset.branch=branch.id;button.setAttribute('aria-pressed','false');button.addEventListener('click',()=>inspect(branch));card.append(button);
    const list=make('ul');for(const [title,url]of branch.links){const row=make('li'),link=make('a',title);link.href=url;if(branch.id==='osint'&&url==='#intelligence-tree')link.dataset.homeBranch='osint';if(branch.id==='cyber'&&url==='#intelligence-tree')link.dataset.homeBranch='cyber';row.append(link);list.append(row);}card.append(list);grid.append(card);
  }
  function reset(){grid.querySelectorAll('button').forEach(button=>button.setAttribute('aria-pressed','false'));info.replaceChildren(make('b','Connected fields'),make('span','Choose a branch to understand its focus, then follow a resource to explore the work.'));}
  core.addEventListener('click',reset);document.getElementById('resetTree').addEventListener('click',reset);reset();
  function draw(){
    const box=host.getBoundingClientRect();if(!box.width||!box.height)return;
    svg.setAttribute('viewBox','0 0 '+box.width+' '+box.height);svg.replaceChildren();
    const start=core.getBoundingClientRect(),x=start.x-box.x+start.width/2,y=start.bottom-box.y;
    grid.querySelectorAll('.home-map-branch').forEach(node=>{const r=node.getBoundingClientRect(),endX=r.x-box.x+r.width/2,endY=r.y-box.y;const wire=document.createElementNS('http://www.w3.org/2000/svg','path');wire.setAttribute('d',`M${x} ${y} C${x} ${y+30},${endX} ${endY-35},${endX} ${endY}`);svg.append(wire);});
  }
  new ResizeObserver(draw).observe(host);host.closest('details').addEventListener('toggle',()=>requestAnimationFrame(draw));
})();
