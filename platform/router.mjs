import {publicVideoRange,publicVideoRequest} from './public-video-range.mjs';
import {publicAuth} from './public-auth.mjs';
import {publicServiceWorker} from './public-sw.mjs';
import {assetCacheHeaders} from './cache-policy.mjs';
import publicAI from './public-ai.mjs';
import {publicPages,canonicalPublicPath} from '../apps/public/assets/company-routes.mjs';
const ROOT='hephzibahbehulah.com';
const PUBLIC=new Map([['engineering.'+ROOT,'engineering']]);
const WORKERS_DEV='hephzibahbehulah-github-io.hephzibah-behulah.workers.dev';
const MAIN=new Set([ROOT,'www.'+ROOT]);
const reply=(status,message)=>new Response(message,{status,headers:{'content-type':'text/plain; charset=utf-8','cache-control':'no-store','x-content-type-options':'nosniff'}});

export function resolveRoute(url,previewHost){
  const host=url.hostname.toLowerCase(),path=url.pathname;
  const mainHost=MAIN.has(host)||host===previewHost;
  if(host==='www.'+ROOT)return {kind:'redirect',privateHost:false,location:'https://'+ROOT+path};
  if(host===WORKERS_DEV)return {kind:'redirect',privateHost:false,location:'https://'+ROOT+path};
  if(!PUBLIC.has(host)&&!mainHost)return {kind:'reject',status:404};
  let decoded;try{decoded=decodeURIComponent(path);}catch{return {kind:'reject',status:400};}
  if(decoded.includes('\\')||decoded.split('/').some(x=>x==='..'||x==='.')||decoded.includes('\0')||decoded.startsWith('/_apps/'))return {kind:'reject',status:404};
  if((decoded==='/_hb/admin-cinema'||decoded.startsWith('/_hb/admin-cinema/')))return {kind:'reject',status:404};
  if((decoded.startsWith('/api/admin/')||['/admin','/admin/','/admin.html','/admin-tools.html','/api/automation/demo'].includes(decoded)))return {kind:'reject',status:404};
  if(path.startsWith('/api/member/'))return {kind:'member',privateHost:false};
  if(path==='/api/chat'&&mainHost)return {kind:'public-ai',privateHost:false};
  if(mainHost){
    if(path==='/'&&url.searchParams.has('entered')){const params=new URLSearchParams(url.search);params.delete('entered');return {kind:'redirect',privateHost:false,location:'/hephzibahbehulah',search:params.toString()};}
    const canonical=canonicalPublicPath(decoded);
    if(canonical&&canonical!==path)return {kind:'redirect',privateHost:false,location:canonical};
    if(canonical==='/account')return {kind:'account',privateHost:false};
    if(canonical)return {kind:'legacy',privateHost:false,path:canonical==='/'?'/intro-preview.html':publicPages[canonical]};
  }
  if(['/account','/account/','/account.html'].includes(path))return {kind:'account',privateHost:false};
  if(['/_hb/admin-accounts-ui.js','/_hb/admin-security-ui.js','/_hb/adigunsps-admin-ui.js','/_hb/adigunsps-admin-client.mjs'].includes(decoded))return {kind:'reject',status:404};
  if(path.startsWith('/_hb/')&&path!=='/_hb/release.json')return {kind:'shared',privateHost:false,path};
  if(path==='/_hb/release.json')return {kind:'status',privateHost:false};
  if(path==='/api/cyber/chat')return {kind:'cyber-ai',privateHost:false};
  if(path.startsWith('/api/')&&!mainHost)return {kind:'reject',status:404};
  if(mainHost)return {kind:'legacy',privateHost:false};
  const app=PUBLIC.get(host);
  if(app==='engineering')return {kind:'retired',privateHost:false,status:404};
  const relative=path||'/';
  if(relative.endsWith('.html'))return {kind:'redirect',privateHost:false,location:relative.replace(/\/index\.html$/,'/').replace(/\.html$/,'')||'/'};
  const asset=relative.endsWith('/')?relative+'index.html':/\.[^/]+$/.test(relative)?relative:relative+'.html';
  return {kind:'app',privateHost:false,app,prefix:'',base:asset.slice(0,asset.lastIndexOf('/')+1),path:'/_apps/'+app+asset};
}

export function createPlatform({legacy,cyberAI,publicAIService=publicAI,memberAuth=publicAuth}){
  const handler={async fetch(request,env,ctx){
    const url=new URL(request.url),route=resolveRoute(url,env?.HB_PUBLIC_PREVIEW_HOST);
    const preview=url.hostname===env?.HB_PUBLIC_PREVIEW_HOST;
    if(preview&&route.kind==='member')return reply(404,'Not found');
    const releaseMeta='<script src="/_hb/release-update.js" defer></script>';
    if(route.kind==='reject'||route.kind==='retired')return reply(route.status,'Not found');
    if(route.kind==='status'){
      if(!['GET','HEAD'].includes(request.method))return reply(405,'Method not allowed');
      let build={};
      try{const response=await env.ASSETS.fetch(new Request(new URL('/_hb/status-build.json',url.origin)));if(response.ok)build=await response.json();}catch{}
      const body=JSON.stringify({version:build.version||'Unknown',commitHash:build.commitHash||'Unknown',buildTimestamp:build.buildTimestamp||null,deploymentTimestamp:env.DEPLOYMENT_TIMESTAMP||null});
      return new Response(request.method==='HEAD'?null:body,{headers:{'content-type':'application/json; charset=utf-8','cache-control':'no-store','cloudflare-cdn-cache-control':'no-store','x-content-type-options':'nosniff'}});
    }
    if(['GET','HEAD'].includes(request.method)&&/\/(?:sw|service-worker|serviceworker)\.js$/.test(url.pathname))return new Response(request.method==='HEAD'?null:publicServiceWorker,{headers:{'content-type':'text/javascript; charset=utf-8','cache-control':'no-store'}});
    if(route.kind==='member')return memberAuth.endpoint(request,env);
    if(route.kind==='public-ai')return publicAIService.fetch(request,env,ctx);
    if(route.kind==='account'){
      if(url.hostname!==ROOT){const target=new URL('https://'+ROOT+'/account');let destination=new URL(url.searchParams.get('next')||'/',url.origin);if(destination.origin!==url.origin)destination=new URL(url.origin+'/');target.searchParams.set('next',destination.href);return Response.redirect(target,302);}
      const asset=new URL(request.url);asset.pathname='/_hb/account.html';return env.ASSETS.fetch(new Request(asset,{method:request.method,headers:request.headers})).then(response=>new Response(response.body,{status:response.status,headers:assetCacheHeaders(response)}));
    }
    const isPage=route.kind==='app'&&route.path.endsWith('.html')||route.kind==='legacy'&&(!/\.[a-z0-9]+$/i.test(url.pathname)||url.pathname.endsWith('.html'));
    if(['GET','HEAD'].includes(request.method)&&isPage){const headers=new Headers(request.headers);headers.delete('if-none-match');headers.delete('if-modified-since');request=new Request(request,{headers});}
    if(route.kind==='redirect'){const next=new URL(route.location,url);next.search=route.search===undefined?url.search:route.search;next.hash=url.hash;return Response.redirect(next.toString(),308);}
    let visit;
    const publicStatusPage=url.hostname==='engineering.'+ROOT&&url.pathname==='/status';
    if(url.hostname!==ROOT&&!preview&&!publicStatusPage&&(isPage||url.pathname.startsWith('/api/'))){
      try{visit=await memberAuth.gate(request,env);}catch{return reply(503,'Public account sessions are temporarily unavailable. Please retry.');}
      if(!visit.allowed){if(url.pathname.startsWith('/api/'))return Response.json({error:'Sign in to continue',account:'https://'+ROOT+'/account'},{status:401,headers:{'cache-control':'no-store'}});const target=new URL('https://'+ROOT+'/account');target.searchParams.set('next',url.href);return Response.redirect(target,302);}
    }
    const withVisit=response=>{if(!visit?.cookie)return response;const headers=new Headers(response.headers);headers.append('set-cookie',visit.cookie);return new Response(response.body,{status:response.status,headers});};
    if(route.kind==='cyber-ai')return withVisit(await cyberAI.fetch(request,env,ctx));
    if(route.kind==='legacy'){
      // Asset HTML handling is disabled so application mounts keep their own
      // routing. Explicitly resolve the original main-domain landing file.
      let legacyRequest=request;
      if(route.path&& !['GET','HEAD'].includes(request.method))return reply(405,'Method not allowed');
      if(route.path&&['GET','HEAD'].includes(request.method)){
        const landing=new URL(request.url);landing.pathname=route.path;
        legacyRequest=new Request(landing,request);
      }
      const response=publicVideoRange(legacyRequest,await legacy.fetch(publicVideoRequest(legacyRequest),env,ctx));
      const headers=assetCacheHeaders(response);headers.set('cache-control','private, no-store');if(visit?.cookie)headers.append('set-cookie',visit.cookie);
      if(headers.get('content-type')?.includes('text/html')){headers.delete('etag');headers.delete('last-modified');headers.delete('content-length');}
      let result=new Response(response.body,{status:response.status,headers});
      if(response.ok&&request.method==='GET'&&['/brands/elektroniker','/brands/trading','/brands/ai','/brands/evangelist','/brands/politics'].includes(url.pathname)&&headers.get('content-type')?.includes('text/html')){const html=(await result.text()).replace('</head>','<link rel="stylesheet" href="/assets/brand-orbit-preview.css"></head>').replace('</body>','<script type="module" src="/assets/brand-orbit-preview.mjs"></script></body>');result=new Response(html,{status:response.status,headers});}
      if(response.ok&&request.method==='GET'&&['/products','/films'].includes(url.pathname)&&headers.get('content-type')?.includes('text/html')){const html=(await result.text()).replace('</head>','<link rel="stylesheet" href="/assets/brand-orbit-preview.css"></head>').replace('</body>','<script type="module" src="/assets/catalog-cinema-stage.mjs"></script></body>');result=new Response(html,{status:response.status,headers});}
      if(response.ok&&request.method==='GET'&&url.pathname==='/hephzibahbehulah'&&headers.get('content-type')?.includes('text/html')){const html=(await result.text()).replaceAll('href="/#','href="/hephzibahbehulah#').replace('</head>','<link rel="stylesheet" href="/assets/home-cinema-preview.css"></head>').replace('</body>','<script type="module" src="/assets/home-cinema-preview.mjs"></script></body>');result=new Response(html,{status:response.status,headers});}

      if(response.ok&&headers.get('content-type')?.includes('text/html')&&typeof HTMLRewriter!=='undefined')result=new HTMLRewriter().on('head',{element(el){el.prepend(releaseMeta+'<base href="/"><link rel="stylesheet" href="/_hb/platform.css"><link rel="stylesheet" href="/assets/company-footer.css"><script type="module" src="/assets/company-footer.mjs"></script><link rel="stylesheet" href="/_hb/member.css">'+(!publicStatusPage?'<script src="/_hb/member.js" defer></script>':'')+'<script src="/_hb/platform.js" defer></script><link rel="stylesheet" href="/_hb/experience.css"><script src="/_hb/experience.js" defer></script>'+(!route.privateHost?'<script src="/_hb/language-system.js?v=20261024-1" defer></script>':''),{html:true});}}).transform(result);
      return result;
    }
    if(!['GET','HEAD'].includes(request.method))return reply(405,'Method not allowed');
    const next=new URL(request.url);next.pathname=route.path;
    const response=await env.ASSETS.fetch(new Request(next,{method:request.method,headers:request.headers}));
    const headers=assetCacheHeaders(response);headers.set('x-content-type-options','nosniff');
    if(visit?.cookie)headers.append('set-cookie',visit.cookie);
    if(route.kind==='app'&&headers.get('content-type')?.includes('text/html')){headers.delete('etag');headers.delete('last-modified');headers.delete('content-length');headers.set('cache-control','private, no-store');}
    let result=new Response(response.body,{status:response.status,headers});
    if(route.kind==='app'&&response.ok&&headers.get('content-type')?.includes('text/html')&&typeof HTMLRewriter!=='undefined'){
      const base=route.base,embedded=url.searchParams.get('vp_embed')==='1';
      const globalScripts=embedded?'':'<link rel="stylesheet" href="/_hb/member.css">'+(!publicStatusPage?'<script src="/_hb/member.js" defer></script>':'')+'<script src="/_hb/platform.js" defer></script><link rel="stylesheet" href="/_hb/experience.css"><script src="/_hb/experience.js" defer></script>'+(!route.privateHost?'<script src="/_hb/language-system.js?v=20261024-1" defer></script>':'');
      result=new HTMLRewriter().on('head',{element(el){el.prepend(releaseMeta+'<base href="'+base+'"><link rel="stylesheet" href="/_hb/platform.css">'+globalScripts,{html:true});}}).transform(result);
    }
    return result;
  }};
  return handler;
}
