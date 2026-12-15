import fs from 'node:fs/promises';
import { approvedProducts } from './approved-products.mjs';
import {productMetadata,mergeProductMetadata} from './public-product-sync.mjs';

const owner = 'HephzibahBehulahHQ';
const manifestPath = new URL('./approved-products.json', import.meta.url);
const manifest = JSON.parse(await fs.readFile(manifestPath, 'utf8'));
const requested = process.argv[2];
const account = process.env.CLOUDFLARE_ACCOUNT_ID;
const token = process.env.CLOUDFLARE_API_TOKEN;
const domain = 'hephzibahbehulah.com';

async function request(url, options = {}) {
  return fetch(url, { ...options, redirect: 'error', signal: AbortSignal.timeout(8000) });
}

async function cloudflare(path, label) {
  const response = await request(`https://api.cloudflare.com/client/v4${path}`, {
    headers: { authorization: `Bearer ${token}`, accept: 'application/json' }
  });
  if (!response.ok) throw Error(`${label} returned HTTP ${response.status}`);
  const body = await response.json();
  if (!body.success || !Array.isArray(body.result)) throw Error(`${label} returned an invalid domain list`);
  return body;
}

async function listPages() {
  const hosts = [];
  for (let page = 1; ; page++) {
    const response = await cloudflare(`/accounts/${account}/pages/projects?per_page=10&page=${page}`, 'Cloudflare Pages discovery');
    hosts.push(...response.result.flatMap(project => Array.isArray(project.domains) ? project.domains : []));
    if (page >= (response.result_info?.total_pages ?? 1)) return hosts;
  }
}

async function listDns() {
  const zones = await cloudflare(`/zones?name=${domain}&account.id=${account}&status=active`, 'Cloudflare zone discovery');
  const zone = zones.result.find(item => item.name === domain)?.id;
  if (!/^[a-f0-9]{32}$/i.test(zone ?? '')) throw Error('Cloudflare did not return the active company zone');
  const hosts = [];
  for (let page = 1; ; page++) {
    const response = await cloudflare(`/zones/${zone}/dns_records?per_page=100&page=${page}&name.endswith=.${domain}`, 'Cloudflare DNS discovery');
    hosts.push(...response.result.filter(record => ['A', 'AAAA', 'CNAME'].includes(record.type)).map(record => record.name));
    if (page >= (response.result_info?.total_pages ?? 1)) return hosts;
  }
}

async function repositories() {
  if (!/^[a-f0-9]{32}$/i.test(account ?? '') || !token) throw Error('The existing Cloudflare deployment credentials are required.');
  const sources = await Promise.allSettled([
    cloudflare(`/accounts/${account}/workers/domains?enabled=true`, 'Cloudflare Worker discovery').then(body => body.result.map(route => route.hostname)),
    listPages(),
    listDns(),
  ]);
  const labels = ['Workers', 'Pages', 'DNS'];
  sources.forEach((source, index) => {
    if (source.status === 'rejected') console.warn(`${labels[index]} discovery unavailable: ${source.reason.message}`);
    else console.log(`${labels[index]}: checked ${source.value.length} domain records.`);
  });
  if (sources.every(source => source.status === 'rejected')) throw Error('All Cloudflare product discovery sources failed.');
  const suffix = `.${domain}`;
  const slugs = sources.flatMap(source => source.status === 'fulfilled' ? source.value : [])
    .map(host => String(host ?? '').toLowerCase())
    .filter(host => host.endsWith(suffix)).map(host => host.slice(0, -suffix.length))
    .filter(slug => /^adigun[a-z0-9-]*$/.test(slug) && !/(?:admin|internal|preview|staging|sandbox|private|test)(?:-|$)/.test(slug));
  const candidates = [...new Set(slugs)].map(slug => `${owner}/${slug}`);
  return requested ? candidates.filter(candidate => candidate.toLowerCase() === requested.toLowerCase()) : candidates;
}

async function findListing(repository) {
  const match = /^HephzibahBehulahHQ\/([a-z][a-z0-9-]{0,62})$/i.exec(repository);
  if (!match) return null;
  const slug = match[1].toLowerCase();
  const hostname = `${slug}.${domain}`;
  const url = `https://${hostname}/`;
  try {
    const metadata = await request(new URL('/.well-known/hb-product.json', url)).catch(() => null);
    if (metadata?.ok && metadata.headers.get('content-type')?.includes('application/json')) {
      const text=await metadata.text();
      if(text.length>16384)return null;
      const entry=productMetadata(repository, JSON.parse(text));
      if(!entry){console.warn(`${repository}: invalid public metadata; listing unchanged.`);return null;}
      if(entry.status==='unlisted')return entry;
      const page=await request(url);
      if(!page.ok||!page.headers.get('content-type')?.includes('text/html'))return null;
      await page.body?.cancel();
      return entry;
    }
    console.warn(`${repository}: public metadata unavailable (HTTP ${metadata?.status ?? 'request failed'}); listing unchanged.`);
    return null;
  } catch (error) {
    console.warn(`${repository}: public metadata rejected (${error.name}); listing unchanged.`);
    return null;
  }
}

const candidates = await repositories();
if (requested && !candidates.length) throw Error('The requested product has no matching public Worker domain.');
const incoming=[];
for(let start=0;start<candidates.length;start+=8){
 const batch=await Promise.all(candidates.slice(start,start+8).map(findListing));
 if(requested&&!batch[0])throw Error('The requested live product has no valid public metadata.');
 incoming.push(...batch.filter(Boolean));
}
const products=mergeProductMetadata(manifest.products,incoming,new Date().toISOString());
const next={version:1,products};
const published=products.filter(product=>product.status==='published');
if(approvedProducts({version:1,products:published}).length!==published.length)throw Error('Invalid or duplicate public product metadata.');
await fs.writeFile(manifestPath,JSON.stringify(next,null,2)+'\n');
console.log(`Checked ${candidates.length} company product domains; ${incoming.length} valid public metadata documents; ${published.length} managed published listings.`);
