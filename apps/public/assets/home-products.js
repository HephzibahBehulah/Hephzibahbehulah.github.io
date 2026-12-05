(()=>{
 const section=document.getElementById('home-products');if(!section)return;
 const grid=section.querySelector('[data-home-products]'),filter=section.querySelector('select');
 const brands={Elektroniker:'⚡',Trading:'📈',AI:'🤖',Evangelist:'✝️',Politics:'🏛️'};
 const make=(tag,text,className)=>{const el=document.createElement(tag);if(text)el.textContent=text;if(className)el.className=className;return el;};
 function valid(item){
  try{const u=new URL(item.url);return Object.hasOwn(brands,item.division)&&typeof item.name==='string'&&item.name.length>0&&item.name.length<=80&&typeof item.description==='string'&&item.description.length>0&&item.description.length<=350&&u.protocol==='https:'&&/^adigun[a-z0-9-]+\.hephzibahbehulah\.com$/.test(u.hostname)&&u.pathname==='/'&&!u.username&&!u.password&&!u.port&&!u.search&&!u.hash;}catch{return false;}
 }
 fetch('/assets/home-products.json',{cache:'no-cache'}).then(response=>{if(!response.ok)throw Error('catalogue');return response.json();}).then(data=>{
  if(data.version!==1||!Array.isArray(data.products))return;
  const unique=new Map();for(const item of data.products)if(valid(item)&&!unique.has(item.url))unique.set(item.url,item);
  const products=[...unique.values()];if(!products.length)return;
  function render(){
   const matches=products.filter(p=>!filter.value||p.division===filter.value).slice(0,3);
   grid.replaceChildren();
   for(const product of matches){
    const card=make('article',null,'home-product-card');
    card.append(make('p',brands[product.division]+' '+product.division,'home-kicker'),make('h3',product.name),make('p',product.description));
    const link=make('a','Open '+product.name+' ↗','home-button');link.href=product.url;card.append(link);grid.append(card);
   }
   if(!matches.length){const empty=make('p','New experiences are on the way. Explore this brand to learn more.');const link=make('a','Explore '+filter.value+' ›','home-button');link.href='/brands/'+filter.value.toLowerCase();grid.append(empty,link);}
  }
  filter.addEventListener('change',render);render();section.hidden=false;
 }).catch(()=>{section.hidden=true;});
})();
