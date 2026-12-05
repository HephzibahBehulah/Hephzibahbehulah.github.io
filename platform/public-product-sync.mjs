import {approvedProducts} from './approved-products.mjs';

// Only these editorial fields may cross from a product into the public catalogue.
export function productMetadata(repository, document) {
 const match=/^HephzibahBehulahHQ\/(adigun[a-z0-9-]{0,57})$/i.exec(repository||'');
 if(!match||match[1].toLowerCase()==='adiguncontrol'||/(?:admin|internal|preview|staging|sandbox|private|test)(?:-|$)/i.test(match[1]))return null;
 const url=`https://${match[1].toLowerCase()}.hephzibahbehulah.com/`;
 if(document?.version!==1||document?.url!==url)return null;
 if(document.repository!==undefined&&(typeof document.repository!=='string'||document.repository.toLowerCase()!==repository.toLowerCase()))return null;
 if(document.status==='unlisted')return {repository,status:'unlisted',url};
 const entry={repository,name:document.name,description:document.description,division:document.division,status:document.status,url};
 return approvedProducts({version:1,products:[entry]}).length?entry:null;
}

export function mergeProductMetadata(existing, incoming, now) {
 const entries=new Map(existing.map(entry=>[entry.repository.toLowerCase(),entry]));
 for(const item of incoming){
  if(!item)continue;
  const key=item.repository.toLowerCase(),previous=entries.get(key);
  const fields=['name','description','division','status','url'];
  if(previous&&fields.every(field=>previous[field]===item[field]))continue;
  entries.set(key,{...previous,...item,publicChangedAt:now});
 }
 return [...entries.values()].sort((a,b)=>a.repository.localeCompare(b.repository,'en'));
}

export function homepageProducts(baseline, manifest) {
 const items=new Map();
 for(const product of baseline){
  if(product.teaser||!product.url)continue;
  try{const u=new URL(product.url);if(u.protocol!=='https:'||!/^adigun[a-z0-9-]+\.hephzibahbehulah\.com$/.test(u.hostname)||u.pathname!=='/')continue;
   if(!product.name||!product.desc)continue;
   items.set(u.origin+'/',{name:product.name,description:product.desc,division:product.division,url:u.origin+'/',order:''});
  }catch{}
 }
 for(const entry of manifest.products){
  if(entry.status==='unlisted'){items.delete(entry.url);continue;}
  const [product]=approvedProducts({version:1,products:[entry]});if(!product)continue;
  items.set(product.url,{name:product.name,description:product.desc,division:product.division,url:product.url,order:entry.publicChangedAt||''});
 }
 return {version:1,products:[...items.values()].sort((a,b)=>b.order.localeCompare(a.order)||a.name.localeCompare(b.name)).map(({order,...publicFields})=>publicFields)};
}
