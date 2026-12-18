const divisions = new Set(['Elektroniker', 'Trading', 'AI', 'Evangelist', 'Politics']);

// Explicit company brand assignments remain authoritative during automated refreshes.
const companyBrands = new Map([
  ['adigungamesbank', 'Trading'],
  ['adigungta2027', 'Trading'],
  ['adigunfifa2027', 'Trading'],
  ['adigunmultieditor', 'Elektroniker'],
]);

export function approvedProducts(document) {
  if (document?.version !== 1 || !Array.isArray(document.products) || document.products.length > 10000) return [];
  const names = new Set();
  return document.products.flatMap(entry => {
    if (entry?.status !== 'published' || !divisions.has(entry.division)) return [];
    const repository = /^HephzibahBehulahHQ\/([a-z][a-z0-9-]{0,62})$/i.exec(entry.repository ?? '');
    const name = typeof entry.name === 'string' ? entry.name.trim() : '';
    const desc = typeof entry.description === 'string' ? entry.description.trim() : '';
    if (!repository || !name || name.length > 80 || !desc || desc.length > 350) return [];
    const slug = repository[1].toLowerCase();
    if (['admin','admin-preview','adiguncontrol','www','engineering','cyber'].includes(slug) || names.has(name.toLowerCase())) return [];
    const url = 'https://' + slug + '.hephzibahbehulah.com/';
    if (entry.url !== url) return [];
    names.add(name.toLowerCase());
    const listing = {name, desc, division:companyBrands.get(slug) ?? entry.division, url, approvedListing:true};
    const captureAlt = typeof entry.captureAlt === 'string' ? entry.captureAlt.trim() : '';
    if (captureAlt && captureAlt.length <= 160) {
      listing.capture = `assets/product-captures/live/${slug}.webp`;
      listing.captureAlt = captureAlt;
    }
    return [listing];
  });
}
