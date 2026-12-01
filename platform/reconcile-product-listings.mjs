import fs from 'node:fs/promises';
import { approvedProducts } from './approved-products.mjs';

const owner = 'HephzibahBehulahHQ';
const manifestPath = new URL('./approved-products.json', import.meta.url);
const manifest = JSON.parse(await fs.readFile(manifestPath, 'utf8'));
const requested = process.argv[2];
const account = process.env.CLOUDFLARE_ACCOUNT_ID;
const token = process.env.CLOUDFLARE_API_TOKEN;
const domain = 'hephzibahbehulah.com';
const bundledCatalog = await fs.readFile(new URL('../apps/public/assets/phase0-public-catalog.js', import.meta.url), 'utf8');
const bundledProducts = JSON.parse(bundledCatalog.slice(bundledCatalog.indexOf('=') + 1).trim().replace(/;$/, '')).products;
const alreadyListed = new Set(bundledProducts.filter(product => !product.teaser && product.url).map(product => new URL(product.url).hostname));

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

function titleText(value) {
  return value.replace(/&amp;/gi, '&').replace(/&quot;/gi, '"').replace(/(?:&#39;|&apos;)/gi, "'")
    .replace(/&nbsp;/gi, ' ').replace(/\s+/g, ' ').trim();
}

function inferDivision(slug) {
  if (/bible|scripture|evangel|revelation/.test(slug)) return 'Evangelist';
  if (/trading|finance|stocks|markets/.test(slug)) return 'Trading';
  if (/civic|politic|governance/.test(slug)) return 'Politics';
  if (/^adigunai|machinelearning|^adiguncyber|editor/.test(slug)) return 'AI';
  return 'Elektroniker';
}

async function findListing(repository) {
  const match = /^HephzibahBehulahHQ\/([a-z][a-z0-9-]{0,62})$/i.exec(repository);
  if (!match) return null;
  const slug = match[1].toLowerCase();
  const hostname = `${slug}.${domain}`;
  if (alreadyListed.has(hostname)) return null;
  const url = `https://${hostname}/`;
  try {
    const page = await request(url);
    if (!page.ok || !page.headers.get('content-type')?.includes('text/html')) return null;
    const metadata = await request(new URL('/.well-known/hb-product.json', url)).catch(() => null);
    if (metadata?.ok && metadata.headers.get('content-type')?.includes('application/json')) {
      const { name, description, division, status } = await metadata.json();
      const entry = { repository, name, description, division, status, url };
      return approvedProducts({ version: 1, products: [entry] }).length ? entry : null;
    }
    const html = await page.text();
    const name = titleText(html.match(/<title\b[^>]*>([^<]+)<\/title\s*>/i)?.[1] ?? '').split(/\s+[|·–—]\s+/)[0];
    if (name.replace(/[^a-z0-9]/gi, '').toLowerCase() !== slug.replaceAll('-', '') || name.length > 80) return null;
    const description = titleText(html.match(/<meta\s+[^>]*name=["']description["'][^>]*content=["']([^"']+)["']/i)?.[1] ?? '').slice(0, 350);
    return { repository, name, description: description || `Open the ${name} workspace.`, division: inferDivision(slug), status: 'published', url };
  } catch {
    return null;
  }
}

const candidates = await repositories();
if (requested && !candidates.length) throw Error('The requested product has no matching public Worker domain.');
const listings = new Map(manifest.products.map(product => [product.repository.toLowerCase(), product]));
for (let start = 0; start < candidates.length; start += 8) {
  const pending = candidates.slice(start, start + 8).filter(candidate => !listings.has(candidate.toLowerCase()) || requested);
  if (!pending.length) continue;
  const batch = await Promise.all(pending.map(findListing));
  if (requested && !batch[0]) throw Error('The requested product has no valid, live public listing.');
  for (const listing of batch) {
    if (listing) {
      const key = listing.repository.toLowerCase();
      listings.set(key, { ...listings.get(key), ...listing });
    }
  }
}
const products = [...listings.values()].sort((a, b) => a.repository.localeCompare(b.repository, 'en'));
const next = { version: 1, products };
if (approvedProducts(next).length !== products.length) throw Error('The reconciled catalog contains invalid or duplicate listings.');
await fs.writeFile(manifestPath, JSON.stringify(next, null, 2) + '\n');
const discovered = new Set(candidates.map(candidate => candidate.toLowerCase()));
const coverage = manifest.products.filter(product => discovered.has(product.repository.toLowerCase())).length;
console.log(`Checked ${candidates.length} eligible product domains, including ${coverage} of ${manifest.products.length} existing managed listings; ${products.length} products in the public catalog.`);
