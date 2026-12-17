// Public addresses and asset filenames are intentionally separate.
export const publicPages = Object.freeze({
  '/': '/index.html',
  '/hephzibahbehulah': '/index.html',
  '/brands': '/brands.html',
  '/brands/elektroniker': '/brand-elektroniker.html',
  '/brands/trading': '/brand-trading.html',
  '/brands/ai': '/brand-ai.html',
  '/brands/evangelist': '/brand-evangelist.html',
  '/brands/politics': '/brand-politics.html',
  '/products': '/products.html',
  '/films': '/films.html',
  '/about': '/about.html',
  '/contact': '/contact.html',
  '/profile-tools': '/profile-tools.html',
  '/ai-agent': '/ai-agent.html',
});

const aliases = new Map(Object.entries(publicPages).flatMap(([route, asset]) => [
  [route, route], [asset, route], [asset.slice(0, -5), route],
]));
aliases.set('/index.html','/');
aliases.set('/index','/');
aliases.set('/ai', '/ai-agent');
aliases.set('/ai.html', '/ai-agent');
aliases.set('/account', '/account');
aliases.set('/account.html', '/account');

export function canonicalPublicPath(pathname) {
  const key = pathname.replace(/\/+$/, '').toLowerCase() || '/';
  return aliases.get(key) ?? null;
}
