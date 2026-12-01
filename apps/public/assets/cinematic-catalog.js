(() => {
  const grid = document.querySelector('[data-cinematic-catalog]');
  const catalog = window.HB_PHASE0_CATALOG;
  if (!grid || !catalog) return;

  const form = document.querySelector('#catalog-filters');
  const status = document.querySelector('#catalog-results');
  const filter = form?.elements.brand;
  const search = form?.elements.q;
  let products = catalog.products.filter(product => !product.teaser);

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
    if (product.capture) {
      const image = document.createElement('img');
      image.src = new URL(product.capture, location.origin).href;
      image.alt = product.captureAlt || '';
      image.loading = 'lazy';
      card.append(image);
    }
    const title = document.createElement('h2');
    title.textContent = product.name;
    const description = document.createElement('p');
    description.textContent = product.desc;
    card.append(title, description);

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
    const brand = grid.dataset.cinematicCatalog || filter?.value;
    const terms = search?.value.trim().toLowerCase().split(/\s+/).filter(Boolean) || [];
    const matches = products.filter(product => {
      const brands = [product.division, ...(product.relatedDivisions || [])];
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
        if (!listings.has(key) || listings.get(key).teaser) listings.set(key, product);
      }
      products = [...listings.values()];
      render();
    })
    .catch(() => { /* The bundled catalog remains available offline. */ });
})();
