const normal=value=>String(value||'').toLowerCase().replace(/[^a-z0-9]+/g,'');
export const publicDestinations={profile:'/#profile',intelligencetree:'/#intelligence-tree',tree:'/#intelligence-tree',terminal:'/#terminal',ai:'/#ai-agent',biblequiz:'/#bible-quiz',quiz:'/#bible-quiz',products:'/products',films:'/films',about:'/about',contact:'/contact',brands:'/brands',elektroniker:'/brands/elektroniker',trading:'/brands/trading',evangelist:'/brands/evangelist',politics:'/brands/politics'};
export const calculationCommands=['ohm','power','energy','cidr','subnet','mean','median','sum','min','max','count','convert','percentile','correlation','json-validate','json-format'];
export function safeProduct(product){try{const u=new URL(product.url);return typeof product.name==='string'&&typeof product.description==='string'&&u.protocol==='https:'&&/^adigun[a-z0-9-]+\.hephzibahbehulah\.com$/.test(u.hostname)&&u.pathname==='/'&&!u.username&&!u.password&&!u.port&&!u.search&&!u.hash;}catch{return false;}}
export function planPublicAction(text,products=[]){
 const query=String(text||'').trim();
 const command=/^(?:run|terminal|calculate)\s+(.+)$/i.exec(query);
 if(command&&calculationCommands.includes(command[1].split(/\s/)[0].toLowerCase()))return {type:'calculate',command:command[1]};
 if(/^(?:list|show|find)\s+(?:all\s+)?products(?:\s+(.+))?$/i.test(query)){
  const term=query.match(/products(?:\s+(.+))?$/i)?.[1]?.toLowerCase()||'';
  return {type:'list',products:products.filter(safeProduct).filter(p=>(p.name+' '+p.description+' '+p.division).toLowerCase().includes(term))};
 }
 const theme=/^(?:set|switch|change)(?:\s+(?:to|theme(?:\s+to)?))?\s+(light|dark)(?:\s+(?:theme|mode))?$/i.exec(query);if(theme)return {type:'theme',value:theme[1].toLowerCase()};
 const nav=/^(?:please\s+)?(?:open|launch|go to|take me to|show me)\s+(.+?)\.?$/i.exec(query);if(!nav)return null;
 const target=normal(nav[1]);if(publicDestinations[target])return {type:'navigate',url:publicDestinations[target],label:nav[1]};
 const available=products.filter(safeProduct),exact=available.filter(p=>normal(p.name)===target||normal(p.name).replace(/^adigun/,'')===target);
 if(exact.length===1)return {type:'navigate',url:exact[0].url,label:exact[0].name};
 const matches=available.filter(p=>target.length>2&&normal(p.name).includes(target));
 if(matches.length===1)return {type:'navigate',url:matches[0].url,label:matches[0].name};
 return {type:'list',products:matches};
}
