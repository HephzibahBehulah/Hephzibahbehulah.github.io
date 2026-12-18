(() => {
  const grid = document.querySelector('[data-cinematic-catalog]');
  const mapBranches = document.querySelectorAll('[data-cinematic-map-brand]');
  const catalog = window.HB_PHASE0_CATALOG;
  if ((!grid && !mapBranches.length) || !catalog) return;

  const form = document.querySelector('#catalog-filters');
  const status = document.querySelector('#catalog-results');
  const filter = form?.elements.brand;
  const search = form?.elements.q;
  let products = catalog.products.filter(product => !product.teaser || product.name === 'AdigunOscilloscope');
  const productBrands = product => [product.division, ...(product.relatedDivisions || [])];

  if (filter) {
    for (const division of catalog.divisions) filter.add(new Option(division.name, division.id));
  }

  function restoreFilters() {
    const query = new URLSearchParams(location.search);
    const brand = query.get('brand') || '';
    if (filter) filter.value = catalog.divisions.some(division => division.id === brand) ? brand : '';
    if (search) search.value = query.get('q') || '';
  }

  function productCard(product) {
    const card = document.createElement('article');
    card.dataset.product = product.name;
    card.dataset.campaignStatus = product.campaignStatus || '';
    const thumbnail = product.capture || product.campaignArt;
    if (thumbnail) {
      const media = document.createElement('div'); media.className = 'catalog-product-media';
      const image = document.createElement('img');
      image.src = new URL(thumbnail, location.origin).href;
      image.alt = product.captureAlt || product.campaignArtAlt || '';
      image.loading = 'lazy';
      image.decoding = 'async';
      if (product.approvedListing) {
        image.width = 960;
        image.height = 540;
        image.addEventListener('error', () => image.remove(), { once: true });
      }
      image.width = 960; image.height = 540;
      media.append(image);
      if (product.teaser) {
        const badge = document.createElement('span'); badge.className = 'catalog-coming-soon'; badge.textContent = 'Coming soon'; media.append(badge);
      }
      card.append(media);
    }
    const title = document.createElement('h2');
    title.textContent = product.name;
    const description = document.createElement('p');
    description.textContent = product.desc;
    card.append(title);
    if (product.campaignHeadline) {
      const headline = document.createElement('p');
      headline.className = 'catalog-campaign-headline';
      headline.textContent = product.campaignHeadline;
      card.append(headline);
    }
    card.append(description);

    const filmLink = document.createElement('a');
    filmLink.href = '/films#product-' + product.name.toLowerCase().replace(/[^a-z0-9]/g, '');
    filmLink.textContent = 'Watch product campaign';
    if (!product.approvedListing && product.campaignStatus !== 'unavailable') card.append(filmLink);

    if (product.name === 'AdigunPowerLab') {
      const experiment = document.createElement('a');
      experiment.href = '/#powergrid-experiment';
      experiment.textContent = 'Try the POWERGRID experiment';
      card.append(experiment);
    }
    const destination = product.workspaceUrl || product.url;
    if (!product.teaser && destination) {
      const link = document.createElement('a');
      link.href = destination;
      link.textContent = product.name === 'AdigunPowerLab' ? 'Open POWERGRID' : product.ctaLabel || `Open ${product.name}`;
      card.append(link);
    }
    return card;
  }

  function render() {
    for (const list of mapBranches) {
      const brand = list.dataset.cinematicMapBrand;
      const previousLinks = new Map([...list.querySelectorAll('a')].map(link => [link.textContent, link]));
      const matches = products.filter(product => productBrands(product).includes(brand));
      for (const product of matches) {
        if (previousLinks.has(product.name)) continue;
        const row = document.createElement('li');
        const link = document.createElement('a');
        link.textContent = product.name;
        link.href = product.workspaceUrl || product.url || `/products?${new URLSearchParams({ brand, q: product.name })}`;
        row.append(link);
        list.append(row);
      }
    }
    if (!grid) return;
    const brand = grid.dataset.cinematicCatalog || filter?.value;
    const terms = search?.value.trim().toLowerCase().split(/\s+/).filter(Boolean) || [];
    const matches = products.filter(product => {
      const brands = productBrands(product);
      if (brand && !brands.includes(brand)) return false;
      const text = [product.name, product.desc, product.story, ...brands].join(' ').toLowerCase();
      return terms.every(term => text.includes(term));
    });
    grid.replaceChildren(...matches.map(productCard));
    if (status) status.textContent = matches.length ? `${matches.length} ${matches.length === 1 ? 'product' : 'products'}` : 'No products match this selection.';
  }

  if (form) {
    restoreFilters();
    form.addEventListener('submit', event => {
      event.preventDefault();
      const url = new URL(location.href);
      for (const field of [filter, search]) {
        const value = field.value.trim();
        if (value) url.searchParams.set(field.name, value);
        else url.searchParams.delete(field.name);
      }
      if (url.href !== location.href) history.pushState(null, '', url);
      render();
    });
    window.addEventListener('popstate', () => {
      restoreFilters();
      render();
    });
  }
  render();

  fetch('/assets/approved-products.json', { cache: 'no-store' })
    .then(response => response.ok ? response.json() : null)
    .then(data => {
      if (!Array.isArray(data?.products)) return;
      const listingKey = name => name.toLowerCase().replace(/[^a-z0-9]/g, '');
      const listings = new Map(products.map(product => [listingKey(product.name), product]));
      for (const product of data.products) {
        if (!product?.approvedListing || typeof product.name !== 'string') continue;
        const key = listingKey(product.name);
        const existing = listings.get(key);
        // Refresh public editorial fields while preserving authored media and lessons.
        listings.set(key, existing ? { ...existing, name: product.name, desc: product.desc,
          division: product.division, url: product.url, teaser: false } : product);
      }
      products = [...listings.values()];
      render();
    })
    .catch(() => { /* The bundled catalog remains available offline. */ });
})();
