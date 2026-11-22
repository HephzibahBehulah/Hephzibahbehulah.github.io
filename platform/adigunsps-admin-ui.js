import {createAdigunSPsAdminClient} from './adigunsps-admin-client.mjs';
const translations={
 en:{title:'AdigunSPs administration',note:'A separate AdigunSPs session is required. Only AdigunSPs recipe submissions are loaded here.',email:'AdigunSPs email',password:'Password',signIn:'Sign in',close:'Close',signOut:'Sign out of AdigunSPs',refresh:'Refresh reviews',loading:'Loading…',empty:'No recipe submissions.',pending:'Pending',approved:'Approved',rejected:'Rejected',approve:'Approve',reject:'Reject',comment:'Review comment',confirm:'Confirm decision',cancel:'Cancel',scope:'Review the fixed input snapshot. This decision is not engineering or safety certification.',tag:'Tag',value:'Submitted value',self:'You cannot review your own submission.',saved:'Decision recorded.',error:'Request could not finish.'},
 de:{title:'AdigunSPs-Verwaltung',note:'Eine eigene AdigunSPs-Sitzung ist erforderlich. Hier werden nur AdigunSPs-Rezepte geladen.',email:'AdigunSPs-E-Mail',password:'Passwort',signIn:'Anmelden',close:'Schließen',signOut:'Bei AdigunSPs abmelden',refresh:'Prüfungen aktualisieren',loading:'Wird geladen…',empty:'Keine eingereichten Rezepte.',pending:'Ausstehend',approved:'Genehmigt',rejected:'Abgelehnt',approve:'Genehmigen',reject:'Ablehnen',comment:'Prüfkommentar',confirm:'Entscheidung bestätigen',cancel:'Abbrechen',scope:'Festgeschriebene Eingänge prüfen. Keine technische oder Sicherheitszertifizierung.',tag:'Variable',value:'Eingereichter Wert',self:'Eigene Einreichungen können Sie nicht prüfen.',saved:'Entscheidung gespeichert.',error:'Anfrage nicht abgeschlossen.'},
 yo:{title:'Ìṣàkóso AdigunSPs',note:'Ìwọlé AdigunSPs tirẹ̀ ni a nílò. Àwọn ètò AdigunSPs nìkan ni a ń gbà níbí.',email:'Ímeèlì AdigunSPs',password:'Ọ̀rọ̀ aṣínà',signIn:'Wọlé',close:'Pa',signOut:'Jáde kúrò ní AdigunSPs',refresh:'Tún àwọn àyẹ̀wò gbà',loading:'A ń gbà á…',empty:'Kò sí ètò tí a fi ránṣẹ́.',pending:'Ó ń dúró',approved:'A fọwọ́ sí i',rejected:'A kọ̀ ọ́',approve:'Fọwọ́ sí i',reject:'Kọ̀ ọ́',comment:'Ọ̀rọ̀ àyẹ̀wò',confirm:'Jẹ́rìí ìpinnu',cancel:'Fagilé',scope:'Ṣàyẹ̀wò ẹ̀dà ìwọlé tó dúró ṣinṣin. Kì í ṣe ìwé ẹ̀rí ẹ̀rọ tàbí ààbò.',tag:'Àmì',value:'Iye tí a fi ránṣẹ́',self:'O kò lè ṣàyẹ̀wò ohun tí ìwọ fúnra rẹ fi ránṣẹ́.',saved:'A ti gba ìpinnu sílẹ̀.',error:'Ìbéèrè kò parí.'},
 pcm:{title:'AdigunSPs administration',note:'You need separate AdigunSPs sign-in. Na only AdigunSPs recipe submissions this panel dey load.',email:'AdigunSPs email',password:'Password',signIn:'Sign in',close:'Close',signOut:'Sign out of AdigunSPs',refresh:'Refresh reviews',loading:'E dey load…',empty:'No recipe submission yet.',pending:'Dey wait',approved:'Approved',rejected:'Rejected',approve:'Approve',reject:'Reject',comment:'Review comment',confirm:'Confirm decision',cancel:'Cancel',scope:'Check the fixed inputs. This decision no be engineering or safety certificate.',tag:'Tag',value:'Value wey person submit',self:'You no fit review your own submission.',saved:'Decision don record.',error:'Request no finish.'}
};
export function adminCopy(language){return translations[language]||translations.en;}
const make=(tag,text)=>{const node=document.createElement(tag);if(text!==undefined)node.textContent=String(text);return node;};
const button=(text,action)=>{const node=make('button',text);node.type='button';node.onclick=action;return node;};
const productAccountEndpoints={
 'admin.hephzibahbehulah.com':'https://adigunsps.hephzibahbehulah.com/api/account',
 'adigun-control-rebrand-hephzibahbehulah-github-io.hephzibah-behulah.workers.dev':
   'https://adigunsps-account-preview.hephzibah-behulah.workers.dev/api/account'
};
const emailCodeCopy={
 en:['Email code','Verify code','Enter the code we emailed you.'],
 de:['E-Mail-Code','Code prüfen','Geben Sie den zugesandten Code ein.'],
 yo:['Kóòdù ímeèlì','Ṣàyẹ̀wò kóòdù','Tẹ kóòdù tá a fi ránṣẹ́ sí ímeèlì rẹ.'],
 pcm:['Email code','Check code','Put di code we send go your email.']
};
export function openAdigunSPsAdmin(){
 const accountEndpoint=document.querySelector('meta[name=hb-adigunsps-account][content=verified]')
  ? productAccountEndpoints[location.hostname] : null;
 if(location.hostname!=='admin.hephzibahbehulah.com'&&!accountEndpoint)return;
 const existing=document.querySelector('#hb-adigunsps-admin');if(existing){existing.focus();return;}
 const language=document.documentElement.lang.split('-')[0];
 const copy=adminCopy(language),codeCopy=emailCodeCopy[language]||emailCodeCopy.en;
 const client=createAdigunSPsAdminClient({accountEndpoint});
 const dialog=make('dialog'),style=make('style'),head=make('header'),status=make('p'),body=make('div');let active=true,revision=0,currentUser=null;
 dialog.id='hb-adigunsps-admin';dialog.className='hb-platform-dialog';dialog.setAttribute('aria-label',copy.title);dialog.setAttribute('translate','no');status.setAttribute('role','status');
 style.textContent='#hb-adigunsps-admin{width:min(94vw,72rem);max-height:90dvh;overflow:auto}#hb-adigunsps-admin header,#hb-adigunsps-admin .actions{display:flex;align-items:center;flex-wrap:wrap;gap:12px}#hb-adigunsps-admin header h2{flex:1}#hb-adigunsps-admin label{display:grid;gap:6px;margin:12px 0;min-width:0}#hb-adigunsps-admin input,#hb-adigunsps-admin textarea{max-width:100%;box-sizing:border-box}#hb-adigunsps-admin details{padding:12px;border:1px solid currentColor;margin:12px 0}#hb-adigunsps-admin table{border-collapse:collapse;width:100%}#hb-adigunsps-admin th,#hb-adigunsps-admin td{padding:8px;text-align:left;overflow-wrap:anywhere}';
 head.append(make('h2',copy.title),button(copy.close,()=>dialog.close()));dialog.append(style,head,make('p',copy.note),status,body);
 dialog.addEventListener('close',()=>{active=false;revision++;void client.signOut();dialog.remove();},{once:true});
 function field(label,type){const wrap=make('label',label),input=make('input');input.type=type;input.required=true;wrap.append(input);return {wrap,input};}
 function showLogin(){
  revision++;currentUser=null;body.replaceChildren();const form=make('form'),email=field(copy.email,'email'),password=field(copy.password,'password'),submit=make('button',copy.signIn);
  email.input.autocomplete='username';password.input.autocomplete='current-password';submit.type='submit';form.append(email.wrap,password.wrap,submit);body.append(form);
  form.onsubmit=async event=>{event.preventDefault();if(!form.reportValidity())return;submit.disabled=true;status.textContent=copy.loading;const credential=password.input.value;password.input.value='';try{if(accountEndpoint){await client.beginSignIn(email.input.value,credential);if(active)showCode();return;}const user=await client.signIn(email.input.value,credential);if(!active){void client.signOut();return;}currentUser=user;await loadReviews();}catch(error){if(active)status.textContent=error.message||copy.error;}finally{submit.disabled=false;}};
 }
 function showCode(){
  body.replaceChildren();status.textContent=codeCopy[2];
  const form=make('form'),code=field(codeCopy[0],'text'),submit=make('button',codeCopy[1]);
  code.input.autocomplete='one-time-code';code.input.inputMode='numeric';code.input.pattern='[0-9]{6,10}';
  code.input.maxLength=10;submit.type='submit';form.append(code.wrap,submit,button(copy.signIn,showLogin));body.append(form);code.input.focus();
  form.onsubmit=async event=>{
   event.preventDefault();if(!form.reportValidity())return;submit.disabled=true;status.textContent=copy.loading;
   try{const user=await client.verifySignIn(code.input.value);if(!active){void client.signOut();return;}currentUser=user;await loadReviews();}
   catch(error){if(active)status.textContent=error.message||copy.error;}finally{submit.disabled=false;}
  };
 }
 function snapshot(values){const wrap=make('div'),table=make('table'),heading=make('tr');wrap.style.overflow='auto';heading.append(make('th',copy.tag),make('th',copy.value));table.append(heading);for(const [tag,value]of Object.entries(values||{})){const row=make('tr');row.append(make('td',tag),make('td',value));table.append(row);}wrap.append(table);return wrap;}
 function confirmDecision(row,decision){
  const panel=make('section'),comment=make('textarea'),label=make('label',copy.comment),actions=make('div');comment.maxLength=1000;label.append(comment);actions.className='actions';
  const confirm=button(copy.confirm,async()=>{confirm.disabled=true;try{await client.decide(row.id,decision,comment.value);if(active){status.textContent=copy.saved;await loadReviews();}}catch(error){if(active)status.textContent=error.message||copy.error;confirm.disabled=false;}});
  panel.append(make('h3',copy[decision]),make('p',row.project_name+' · '+row.recipe_name+' · v'+row.recipe_version),snapshot(row.recipe_values),make('p',copy.scope),label,actions);actions.append(button(copy.cancel,()=>void loadReviews()),confirm);body.replaceChildren(panel);
 }
 async function loadReviews(){
  const request=++revision;status.textContent=copy.loading;
  try{const rows=await client.listReviews();if(!active||request!==revision)return;if(!Array.isArray(rows))throw Error(copy.error);body.replaceChildren();const controls=make('div');controls.className='actions';controls.append(button(copy.refresh,()=>void loadReviews()),button(copy.signOut,async()=>{revision++;await client.signOut();if(active){status.textContent='';showLogin();}}));body.append(controls);
   if(!rows.length)body.append(make('p',copy.empty));
   for(const row of rows){const result=Array.isArray(row.adigun_recipe_decisions)?row.adigun_recipe_decisions[0]:row.adigun_recipe_decisions,details=make('details'),summary=make('summary',row.project_name+' · '+row.recipe_name+' · v'+row.recipe_version+' · '+copy[result?.decision||'pending']);details.append(summary,snapshot(row.recipe_values));if(result){details.append(make('p',result.comment||''));}else if(row.user_id===currentUser.id){details.append(make('p',copy.self));}else{const actions=make('div');actions.className='actions';actions.append(button(copy.approve,()=>confirmDecision(row,'approved')),button(copy.reject,()=>confirmDecision(row,'rejected')));details.append(actions);}body.append(details);}status.textContent=currentUser.email;
  }catch(error){if(active&&request===revision)status.textContent=error.message||copy.error;}
 }
 document.body.append(dialog);showLogin();dialog.showModal();
}
