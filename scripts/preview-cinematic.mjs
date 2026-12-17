// Read-only front-end preview using the production public route table.
import http from 'node:http';
import {readFile} from 'node:fs/promises';
import {resolve,extname,sep} from 'node:path';
import {publicPages,canonicalPublicPath} from '../apps/public/assets/company-routes.mjs';
const root=resolve(import.meta.dirname,'../apps/public');
const types={'.html':'text/html; charset=utf-8','.css':'text/css','.js':'text/javascript','.mjs':'text/javascript','.json':'application/json','.svg':'image/svg+xml','.png':'image/png','.jpg':'image/jpeg','.mp4':'video/mp4','.vtt':'text/vtt'};
http.createServer(async(req,res)=>{
 if(!['GET','HEAD'].includes(req.method)){res.writeHead(405);res.end('Read-only front-end preview');return;}
 const url=new URL(req.url,'http://preview.local');
 if(url.pathname.startsWith('/api/')){res.writeHead(503,{'Content-Type':'application/json'});res.end(JSON.stringify({error:'Backend unavailable in this front-end preview'}));return;}
 if(url.pathname==='/'&&url.searchParams.has('entered')){url.searchParams.delete('entered');res.writeHead(308,{Location:'/hephzibahbehulah'+url.search});res.end();return;}
 const canonical=canonicalPublicPath(url.pathname);
 if(canonical&&canonical!==url.pathname){res.writeHead(308,{Location:canonical+url.search});res.end();return;}
 let base=root; let asset=publicPages[canonical]||url.pathname; if(url.pathname==='/')asset='/intro-preview.html';
 if(asset.startsWith('/css/'))base=resolve(root,'../../packages/shared-ui');
 if(asset.startsWith('/js/'))base=resolve(root,'../../');
 if(url.pathname==='/account'){base=resolve(root,'../../platform');asset='/account.html';}
 const path=resolve(base,'.'+asset);
 if(!path.startsWith(base+sep)){res.writeHead(404);res.end();return;}
 try{let data;try{data=await readFile(path);}catch(error){if(asset.startsWith('/js/'))data=await readFile(resolve(root,'../../packages/shared-ui','.'+asset));else throw error;}if(asset==='/index.html'&&url.pathname==='/hephzibahbehulah'){data=Buffer.from(data.toString().replaceAll('href="/#','href="/hephzibahbehulah#').replace('</head>','<link rel="stylesheet" href="/assets/home-cinema-preview.css"></head>').replace('</body>','<script type="module" src="/assets/home-cinema-preview.mjs"></script></body>'));}if(url.pathname.startsWith('/brands/')&&asset.endsWith('.html')){data=Buffer.from(data.toString().replace('</head>','<link rel="stylesheet" href="/assets/brand-orbit-preview.css"></head>').replace('</body>','<script type="module" src="/assets/brand-orbit-preview.mjs"></script></body>'));}if(['/products','/films'].includes(url.pathname)&&asset.endsWith('.html')){data=Buffer.from(data.toString().replace('</head>','<link rel="stylesheet" href="/assets/brand-orbit-preview.css"></head>').replace('</body>','<script type="module" src="/assets/catalog-cinema-stage.mjs"></script></body>'));}if(asset.endsWith('.html'))data=Buffer.from(data.toString().replace('</head>','<link rel="stylesheet" href="/assets/company-footer.css"><script type="module" src="/assets/company-footer.mjs"></script></head>'));res.writeHead(200,{'Content-Type':types[extname(path)]||'application/octet-stream','Cache-Control':'no-store'});res.end(req.method==='HEAD'?undefined:data);}catch{res.writeHead(404);res.end('Page unavailable in this front-end preview');}
}).listen(8792,'0.0.0.0',()=>console.log('Read-only cinematic preview on 0.0.0.0:8792'));
