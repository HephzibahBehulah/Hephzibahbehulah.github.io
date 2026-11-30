import fs from 'node:fs/promises';
import { approvedProducts } from './approved-products.mjs';

const owner = 'HephzibahBehulahHQ';
const manifestPath = new URL('./approved-products.json', import.meta.url);
const manifest = JSON.parse(await fs.readFile(manifestPath, 'utf8'));
const requested = process.argv[2];
const token = process.env.PRODUCT_DISCOVERY_TOKEN;

async function request(url, options = {}) {
  return fetch(url, { ...options, redirect: 'error', signal: AbortSignal.timeout(8000) });
}

async function repositories() {
  if (requested) return [requested];
  const found = [];
  const headers = { accept: 'application/vnd.github+json' };
  if (token) headers.authorization = `Bearer ${token}`;
  for (let page = 1; ; page++) {
    const response = await request(`https://api.github.com/orgs/${owner}/repos?per_page=100&page=${page}`, { headers });
    if (!response.ok) throw Error(`GitHub repository discovery returned ${response.status}`);
    const batch = await response.json();
    found.push(...batch.filter(repo => !repo.archived && !repo.fork).map(repo => repo.full_name));
    if (batch.length < 100) return found;
  }
}

async function findListing(repository) {
  const match = /^HephzibahBehulahHQ\/([a-z][a-z0-9-]{0,62})$/i.exec(repository);
  if (!match) return null;
  const slug = match[1].toLowerCase();
  if (['admin', 'admin-preview', 'www', 'engineering', 'cyber'].includes(slug)) return null;
  const url = `https://${slug}.hephzibahbehulah.com/`;
  try {
    const metadata = await request(new URL('/.well-known/hb-product.json', url));
    if (!metadata.ok || !metadata.headers.get('content-type')?.includes('application/json')) return null;
    const { name, description, division, status } = await metadata.json();
    const listing = { repository, name, description, division, status, url };
    if (!approvedProducts({ version: 1, products: [listing] }).length) return null;
    const page = await request(url);
    await page.body?.cancel();
    if (!page.ok || !page.headers.get('content-type')?.includes('text/html')) return null;
    return listing;
  } catch {
    return null;
  }
}

const candidates = await repositories();
const listings = new Map(manifest.products.map(product => [product.repository.toLowerCase(), product]));
for (let start = 0; start < candidates.length; start += 8) {
  const batch = await Promise.all(candidates.slice(start, start + 8).map(findListing));
  if (requested && !batch[0]) throw Error('The requested product has no valid, live public listing.');
  for (const listing of batch) {
    if (listing) listings.set(listing.repository.toLowerCase(), listing);
  }
}
const products = [...listings.values()].sort((a, b) => a.repository.localeCompare(b.repository, 'en'));
const next = { version: 1, products };
if (approvedProducts(next).length !== products.length) throw Error('The reconciled catalog contains invalid or duplicate listings.');
await fs.writeFile(manifestPath, JSON.stringify(next, null, 2) + '\n');
