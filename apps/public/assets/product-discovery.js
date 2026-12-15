(() => {
  const main = document.querySelector('[data-product-discovery]');
  if (!main) return;
  const catalog = window.HB_PHASE0_CATALOG;
  const grid = document.getElementById('discoveryGrid');
  const form = document.getElementById('catalog-filters');
  const fields = form.elements;
  const result = document.getElementById('catalog-results');
  const dialog = document.getElementById('discoveryDialog');
  const key = name => name.toLowerCase().replace(/[^a-z0-9]/g, '');
  const brands = [
    { id: 'Elektroniker', icon: '⚡', colour: '#22d3ee', slug: 'elektroniker' },
    { id: 'Trading', icon: '📈', colour: '#67d2a2', slug: 'trading' },
    { id: 'AI', icon: '🤖', colour: '#b7a0ff', slug: 'ai' },
    { id: 'Evangelist', icon: '✝️', colour: '#dfbd73', slug: 'evangelist' },
    { id: 'Politics', icon: '🏛️', colour: '#f9a56d', slug: 'politics' }
  ];
  let products = [], discovery = { products: {}, missions: [] }, films = [], ready = false;
  const make = (tag, text, className) => {
    const node = document.createElement(tag);
    if (text !== undefined) node.textContent = text;
    if (className) node.className = className;
    return node;
  };
  const graphic = (kind = 'arrow') => {
    const icon = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    icon.setAttribute('viewBox', '0 0 16 16'); icon.setAttribute('width', '14'); icon.setAttribute('height', '14'); icon.setAttribute('aria-hidden', 'true');
    const line = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    line.setAttribute('d', kind === 'play' ? 'M5 3 13 8 5 13Z' : 'M3 13 13 3M3 3h10v10'); line.setAttribute('fill', kind === 'play' ? 'currentColor' : 'none'); line.setAttribute('stroke', 'currentColor'); line.setAttribute('stroke-width', '1.5'); icon.append(line); return icon;
  };
  const meta = product => {
    const info = discovery.products[key(product.name)] || { headline: product.name, pitch: product.desc, skills: [], steps: [], missions: [] };
    return { ...info, ...(info.locales?.[document.documentElement.lang] || {}) };
  };
  const productBrands = product => [product.division, ...(product.relatedDivisions || [])];
  const destination = product => {
    const address = product.workspaceUrl || product.url;
    if (!address || product.teaser) return '';
    try { const url = new URL(address, location.origin); return url.protocol === 'https:' || url.origin === location.origin ? url.href : ''; } catch { return ''; }
  };
  const filmFor = product => films.find(film => film.id === 'product-' + key(product.name));
  const pause = () => { for (const video of main.querySelectorAll('video')) video.pause(); };
  function readURL() {
    const params = new URLSearchParams(location.search);
    fields.q.value = params.get('q') || '';
    fields.brand.value = brands.some(brand => brand.id === params.get('brand')) ? params.get('brand') : '';
    fields.mission.value = discovery.missions.some(item => item.id === params.get('mission')) ? params.get('mission') : '';
    fields.availability.value = ['ready', 'soon'].includes(params.get('availability')) ? params.get('availability') : '';
  }
  function writeURL(replace = false) {
    const url = new URL(location.href);
    for (const name of ['q', 'brand', 'mission', 'availability']) {
      const value = fields[name].value.trim();
      if (value) url.searchParams.set(name, value); else url.searchParams.delete(name);
    }
    if (url.href !== location.href) history[replace ? 'replaceState' : 'pushState'](null, '', url.pathname + url.search + url.hash);
  }
  function reset() {
    for (const name of ['q', 'brand', 'mission', 'availability']) fields[name].value = '';
    writeURL(); render();
  }
  function preview(product, container, film) {
    pause();
    const video = make('video'); video.controls = true; video.playsInline = true; video.preload = 'none';
    video.src = film.src; video.preload = 'metadata';
    video.poster = film.poster; video.setAttribute('aria-label', product.name + ' film');
    if (film.captions) {
      const track = make('track'); track.kind = 'captions'; track.src = film.captions; track.srclang = 'en'; track.label = 'English'; video.append(track);
    }
    container.replaceChildren(video);
    video.load();
    video.play().catch(() => { /* Native controls remain available if playback requires another gesture. */ });
  }
  function card(product) {
    const info = meta(product), film = filmFor(product), url = destination(product);
    const brand = brands.find(item => item.id === product.division);
    const article = make('article', undefined, 'discovery-card' + (url ? '' : ' is-coming-soon'));
    article.dataset.product = product.name;
    article.style.setProperty('--product-accent', brand?.colour || '#b7a0ff');
    const head = make('div', undefined, 'discovery-card-head');
    head.append(make('span', (brand?.icon || '✦') + ' ' + (brand?.id || 'Across the company'), 'discovery-card-brand'), make('span', url ? 'Open workspace' : (info.status || 'Coming soon'), 'discovery-card-status'));
    const media = make('div', undefined, 'discovery-media');
    const poster = product.capture || product.campaignArt || film?.poster;
    const picture = poster ? make('img') : make('div', brand?.icon || '✦', 'discovery-media-fallback');
    if (poster) {
      picture.src = new URL(poster, location.origin).href;
      picture.alt = product.captureAlt || product.campaignArtAlt || product.name + ' preview';
      picture.width = 960; picture.height = 540; picture.loading = 'lazy'; picture.decoding = 'async';
      picture.addEventListener('error', () => {
        picture.replaceWith(make('div', brand?.icon || '✦', 'discovery-media-fallback'));
      }, { once: true });
    }
    if (film) {
      const button = make('button', undefined, 'discovery-preview'); button.type = 'button';
      button.setAttribute('aria-label', 'Play ' + product.name + (film.status === 'coming-soon' ? ' coming-soon announcement' : ' film'));
      button.append(picture);
      const overlay = make('span', undefined, 'discovery-preview-play'); overlay.setAttribute('aria-hidden', 'true'); const playIcon = make('span'); playIcon.append(graphic('play')); overlay.append(playIcon); button.append(overlay);
      button.addEventListener('click', () => preview(product, media, film)); media.append(button);
    } else media.append(picture);
    const body = make('div', undefined, 'discovery-card-body');
    body.append(make('h3', product.name), make('p', info.headline, 'discovery-card-headline'), make('p', info.pitch || product.desc || 'More details are coming soon.', 'discovery-card-pitch'));
    const skills = make('div', undefined, 'discovery-skills'); skills.setAttribute('aria-label', 'Explore these topics');
    skills.append(...info.skills.map(skill => make('span', skill))); body.append(skills);
    if (url && info.steps.length) {
      const details = make('details'), summary = make('summary', 'Your first mission'), list = make('ol');
      list.append(...info.steps.map(step => make('li', step))); details.append(summary, list); body.append(details);
    }
    const actions = make('div', undefined, 'discovery-card-actions');
    const launch = make('a', url ? 'Open workspace' : (info.brandLabel || 'Explore brand'), 'discovery-launch');
    launch.href = url || (brand ? '/brands/' + brand.slug : '/brands'); launch.append(graphic()); actions.append(launch);
    if (film) {
      const filmLink = make('a', film.status === 'coming-soon' ? 'Film coming soon' : 'View film', 'discovery-film-link');
      filmLink.href = '/films#product-' + key(product.name); actions.append(filmLink);
    }
    body.append(actions); article.append(head, media, body); return article;
  }
  function render() {
    if (!ready) return;
    const terms = fields.q.value.trim().toLowerCase().split(/\s+/).filter(Boolean);
    const matches = products.filter(product => {
      const info = meta(product);
      if (fields.brand.value && !productBrands(product).includes(fields.brand.value)) return false;
      if (fields.mission.value && !info.missions.includes(fields.mission.value)) return false;
      if (fields.availability.value && (fields.availability.value === 'ready') !== Boolean(destination(product))) return false;
      const text = [product.name, product.desc, product.division, info.headline, info.pitch, ...info.skills].join(' ').toLowerCase();
      return terms.every(term => text.includes(term));
    });
    pause(); grid.replaceChildren(...matches.map(card));
    for (const button of document.querySelectorAll('[data-discovery-brand]')) button.setAttribute('aria-pressed', String(button.dataset.discoveryBrand === fields.brand.value));
    for (const button of document.querySelectorAll('[data-discovery-mission]')) button.setAttribute('aria-pressed', String(button.dataset.discoveryMission === fields.mission.value));
    result.textContent = matches.length + (matches.length === 1 ? ' product' : ' products') + ' · ' + (fields.mission.value ? discovery.missions.find(item => item.id === fields.mission.value).title : 'Your next idea starts here');
    document.getElementById('discoveryEmpty').hidden = matches.length > 0;
    const brand = brands.find(item => item.id === fields.brand.value);
    const link = document.getElementById('discoveryBrandLink'); link.hidden = !brand;
    if (brand) { link.href = '/brands/' + brand.slug; link.textContent = 'Explore ' + brand.id + ' ↗'; }
    document.getElementById('discoveryEmptyText').textContent = brand && !products.some(p => productBrands(p).includes(brand.id)) ? 'New product experiences are on the horizon for ' + brand.id + '. Explore the brand, or try another world.' : 'Try another mission or clear the filters.';
  }
  new MutationObserver(() => { if (ready) render(); }).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
  form.addEventListener('submit', event => { event.preventDefault(); if (!ready) return; writeURL(); render(); });
  let searchTimer;
  fields.q.addEventListener('input', () => { clearTimeout(searchTimer); searchTimer = setTimeout(() => { if (ready) { writeURL(true); render(); } }, 180); });
  fields.availability.addEventListener('change', () => { writeURL(); render(); });
  for (const id of ['discoveryReset', 'discoveryEmptyReset']) document.getElementById(id).addEventListener('click', reset);
  window.addEventListener('popstate', () => { if (ready) { readURL(); render(); } });
  main.addEventListener('play', event => { if (event.target instanceof HTMLVideoElement) for (const video of main.querySelectorAll('video')) if (video !== event.target) video.pause(); }, true);
  document.addEventListener('visibilitychange', () => { if (document.hidden) pause(); });
  const voltage = document.getElementById('sparkVoltage'), resistance = document.getElementById('sparkResistance');
  function calculate() {
    const v = Number(voltage.value), r = Number(resistance.value), i = v / r;
    document.getElementById('sparkVoltageValue').value = v + ' V';
    document.getElementById('sparkResistanceValue').value = r + ' Ω';
    document.getElementById('sparkCurrent').value = (i * 1000).toFixed(i < .1 ? 1 : 0) + ' mA';
    const power = v * i;
    document.getElementById('sparkPower').value = power < 1 ? (power * 1000).toFixed(1) + ' mW' : power.toFixed(2) + ' W';
    document.querySelector('.spark-lab').style.setProperty('--spark-speed', Math.max(.35, Math.min(5, .25 / i)) + 's');
  }
  voltage.addEventListener('input', calculate); resistance.addEventListener('input', calculate); calculate();
  document.getElementById('sparkFind').addEventListener('click', () => {
    if (!ready) return;
    fields.mission.value = 'build'; fields.brand.value = ''; fields.q.value = ''; fields.availability.value = 'ready'; writeURL(); render();
    document.getElementById('explore-products').scrollIntoView({ block: 'start', behavior: 'instant' });
  });
  document.getElementById('discoverySurprise').addEventListener('click', () => {
    const choices = products.filter(product => destination(product) && meta(product).steps.length);
    if (!choices.length) return;
    const product = choices[Math.floor(Math.random() * choices.length)], info = meta(product);
    document.getElementById('discoveryDialogTitle').textContent = product.name;
    document.getElementById('discoveryDialogPitch').textContent = info.pitch;
    document.getElementById('discoveryDialogSteps').replaceChildren(...info.steps.map(step => make('li', step)));
    document.getElementById('discoveryDialogLaunch').href = destination(product);
    pause(); dialog.showModal();
  });
  document.getElementById('discoveryDialogClose').addEventListener('click', () => dialog.close());
  const get = path => fetch(path).then(response => { if (!response.ok) throw Error(path); return response.json(); });
  Promise.allSettled([get('/assets/product-discovery.json'), get('/assets/film-library.json'), get('/assets/approved-products.json')]).then(([content, filmData, approved]) => {
    if (!catalog?.products || content.status !== 'fulfilled') throw Error('catalog');
    discovery = content.value;
    films = filmData.status === 'fulfilled' ? filmData.value.films : [];
    const merged = new Map(catalog.products.map(product => [key(product.name), product]));
    if (approved.status === 'fulfilled') for (const product of approved.value.products || []) {
      if (product.approvedListing) {
        const existing = merged.get(key(product.name));
        merged.set(key(product.name), existing ? { ...existing, name: product.name,
          desc: product.desc, division: product.division, url: product.url, teaser: false } : product);
      }
    }
    products = [...merged.values()];
    for (const mission of discovery.missions) {
      const button = make('button', undefined, 'discovery-mission'); button.type = 'button'; button.dataset.discoveryMission = mission.id;
      const icon = make('span', mission.icon); icon.setAttribute('aria-hidden', 'true'); button.append(icon, make('span', mission.title));
      button.addEventListener('click', () => { fields.mission.value = fields.mission.value === mission.id ? '' : mission.id; writeURL(); render(); });
      document.getElementById('discoveryMissions').append(button);
    }
    for (const brand of [{ id: '', icon: '✦', title: 'All worlds' }, ...brands]) {
      const button = make('button', undefined, 'discovery-brand'); button.type = 'button'; button.dataset.discoveryBrand = brand.id;
      const count = brand.id ? products.filter(p => productBrands(p).includes(brand.id)).length : products.length;
      button.append(make('span', brand.icon + ' ' + (brand.title || brand.id)), make('small', String(count)));
      button.addEventListener('click', () => { fields.brand.value = brand.id; writeURL(); render(); }); document.getElementById('discoveryBrands').append(button);
    }
    ready = true; document.getElementById('discoveryTotal').textContent = products.length;
    document.getElementById('discoverySurprise').disabled = false;
    readURL(); render();
  }).catch(() => {
    result.textContent = 'The product explorer could not load. Reload to try again, or browse the brands.';
    const link = make('a', 'Explore all brands ↗', 'discovery-primary'); link.href = '/brands'; grid.replaceChildren(link);
  });
})();
