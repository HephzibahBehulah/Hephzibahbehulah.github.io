(() => {
  const stage = document.querySelector('[data-film-library]');
  if (!stage) return;
  const player = document.getElementById('filmPlayer');
  const library = document.getElementById('filmCollections');
  const form = document.getElementById('filmFilters');
  const query = form.elements.q;
  const kind = form.elements.kind;
  const message = document.getElementById('filmMessage');
  const status = document.getElementById('filmResults');
  const tabs = document.getElementById('filmBrands');
  const heading = document.getElementById('screeningTitle');
  let data, selected, matches = [], brand = 'All';
  const aliases = { 'brand-film': 'brand-elektroniker' };
  const make = (tag, text, className) => {
    const element = document.createElement(tag);
    if (text !== undefined) element.textContent = text;
    if (className) element.className = className;
    return element;
  };
  const label = film => film.status === 'coming-soon' ? 'Coming soon · Teaser' : film.kind === 'brand' ? 'Brand campaign' : film.kind === 'product' ? (film.demonstration ? 'Product walkthrough' : 'Product film') : 'Studio story';
  const duration = film => `${Math.round(film.duration)} sec`;
  function readFilters() {
    const url = new URL(location.href);
    const value = url.searchParams.get('brand') || 'All';
    brand = ['All', 'Company', ...data.brands.map(item => item.id)].find(id => id.toLowerCase() === value.toLowerCase()) || 'All';
    query.value = url.searchParams.get('q') || '';
    kind.value = ['all', 'brand', 'product', 'story', 'coming-soon'].includes(url.searchParams.get('kind')) ? url.searchParams.get('kind') : 'all';
  }
  function writeURL(hash) {
    const url = new URL(location.href);
    for (const [key, value] of [['brand', brand === 'All' ? '' : brand], ['q', query.value.trim()], ['kind', kind.value === 'all' ? '' : kind.value]]) {
      if (value) url.searchParams.set(key, value); else url.searchParams.delete(key);
    }
    if (hash !== undefined) url.hash = hash;
    if (url.href !== location.href) history.pushState(null, '', url.pathname + url.search + url.hash);
  }
  function related(film, id) { return film.brand === id || (film.relatedBrands || []).includes(id); }
  function setSelectedCards() {
    for (const video of library.querySelectorAll('[data-film]')) video.classList.toggle('film-card-selected', video.dataset.film === selected?.id);
  }
  function select(film, { play = false, write = false } = {}) {
    if (!film) return;
    const changed = selected?.id !== film.id;
    if (changed) {
      player.pause();
      document.getElementById('filmRetry').hidden = true;
      player.poster = film.poster;
      player.querySelectorAll('track').forEach(track => track.remove());
      if (player.dataset.filmId !== film.id) {
        player.src = film.src;
        player.load();
      }
      if (film.captions) {
        const track = make('track');
        track.kind = 'captions'; track.src = film.captions; track.srclang = 'en'; track.label = 'English';
        player.append(track);
      }
      player.dataset.filmId = film.id;
      player.setAttribute('aria-label', film.title + ' · ' + label(film));
      heading.textContent = film.title;
      document.getElementById('screeningBrand').textContent = film.brand === 'Company' ? 'HEPHZIBAH BEHULAH' : film.brand;
      document.getElementById('screeningType').textContent = label(film);
      document.getElementById('screeningDuration').textContent = duration(film);
      const download = document.getElementById('filmDownload');
      download.href = film.src;
      download.download = film.id + '.mp4';
      download.setAttribute('aria-label', 'Download ' + film.title + ' as MP4');
      document.getElementById('filmLinkFallback').hidden = true;
      const destination = document.getElementById('screeningDestination');
      if (film.destination) {
        destination.href = film.destination;
        destination.textContent = film.kind === 'product' ? 'Explore product' : film.kind === 'brand' ? 'Explore brand' : 'Explore the story';
        destination.hidden = false;
      } else destination.hidden = true;
      message.textContent = film.status === 'coming-soon' ? 'Coming soon. This is a preview announcement.' : '';
      selected = film;
      setSelectedCards();
    }
    if (write) writeURL(film.id);
    if (play) {
      player.play().then(() => { message.textContent = film.status === 'coming-soon' ? 'Playing the coming-soon teaser.' : 'Playing ' + film.title; }).catch(() => { message.textContent = 'Press Play on the video to begin.'; });
    }

  }
  function card(film, brandData) {
    const article = make('article', undefined, 'film-card');
    article.style.setProperty('--film-accent', brandData?.color || '#d4af37');
    const watch = make('video', undefined, 'film-card-video');
    watch.dataset.film = film.id;
    watch.controls = true; watch.playsInline = true; watch.preload = 'none';
    watch.poster = film.poster; watch.width = 1280; watch.height = 720;
    watch.setAttribute('aria-label', film.title + ' · ' + label(film));
    const source = make('source'); source.src = film.src; source.type = 'video/mp4';
    watch.append(source);
    if (film.captions) {
      const track = make('track'); track.kind = 'captions'; track.src = film.captions;
      track.srclang = 'en'; track.label = 'English'; watch.append(track);
    }
    watch.addEventListener('play', () => writeURL(film.id));
    const info = make('div', undefined, 'film-card-info');
    info.append(make('span', film.status === 'coming-soon' ? 'Coming soon' : film.brand, 'film-eyebrow'), make('h3', film.title));
    const actions = make('div', undefined, 'film-card-actions');
    const explore = make('a', film.kind === 'product' ? 'Open product' : film.kind === 'brand' ? 'Explore brand' : 'Explore');
    if (film.destination) { explore.href = film.destination; actions.append(explore); }
    const download = make('a', '↓ Download');
    download.href = film.src; download.download = film.id + '.mp4';
    download.setAttribute('aria-label', 'Download ' + film.title + ' as MP4');
    actions.append(download); info.append(actions);
    if (brandData && film.brand !== brandData.id) info.append(make('small', 'Shared product · ' + film.brand, 'film-shared'));
    article.append(watch, info);
    return article;
  }
  function render() {
    const words = query.value.trim().toLowerCase().split(/\s+/).filter(Boolean);
    matches = data.films.filter(film => {
      if (brand !== 'All' && (brand === 'Company' ? data.brands.some(item => item.id === film.brand) : !related(film, brand))) return false;
      if (kind.value !== 'all' && (kind.value === 'coming-soon' ? film.status !== 'coming-soon' : kind.value === 'story' ? !['story', 'company'].includes(film.kind) : film.kind !== kind.value)) return false;
      const text = [film.id, film.productId, film.title, film.brand, film.description, ...film.story].join(' ').toLowerCase();
      return words.every(word => text.includes(word));
    });
    for (const button of tabs.querySelectorAll('button')) button.setAttribute('aria-pressed', String(button.dataset.brand === brand));
    const sections = [];
    for (const item of [...data.brands, { id: 'Company', slug: 'company', icon: '✦', color: '#d4af37', tagline: 'Tools and stories that connect the whole company.' }]) {
      const films = matches.filter(film => item.id === 'Company' ? !data.brands.some(b => b.id === film.brand) : related(film, item.id));
      if (!films.length) continue;
      const section = make('section', undefined, 'film-collection');
      section.id = 'collection-' + item.slug;
      section.setAttribute('aria-labelledby', 'collection-title-' + item.slug);
      section.style.setProperty('--film-accent', item.color);
      const head = make('div', undefined, 'film-collection-head');
      const titleWrap = make('div');
      const title = make('h2', item.id === 'Company' ? 'Across the company' : item.icon + ' ' + item.id);
      title.id = 'collection-title-' + item.slug;
      titleWrap.append(title);
      head.append(titleWrap, make('span', films.length + (films.length === 1 ? ' film' : ' films'), 'film-collection-count'));
      section.append(head);
      const grid = make('div', undefined, 'film-grid');
      grid.append(...films.map(film => card(film, item))); section.append(grid);
      sections.push(section);
    }
    for (const video of library.querySelectorAll('video')) video.pause();
    library.replaceChildren(...sections);
    document.getElementById('filmEmpty').hidden = matches.length > 0;
    status.textContent = matches.length + (matches.length === 1 ? ' unique film' : ' unique films') + (brand === 'All' ? ' across the company' : ' in this collection');
    document.getElementById('filmNext').disabled = matches.length < 2;
  }
  function restore() {
    readFilters(); render();
    let id;
    try { id = decodeURIComponent(location.hash.slice(1)); } catch { id = ''; }
    const film = data.films.find(film => film.id === (aliases[id] || id));
    const inline = film && [...library.querySelectorAll('video[data-film]')].find(video => video.dataset.film === film.id);
    select(data.films.find(item => item.id === data.featured) || data.films[0]);
    if (inline) inline.scrollIntoView({ block: 'nearest', behavior: 'instant' });

  }
  form.addEventListener('submit', event => { event.preventDefault(); if (!data) return; writeURL(); render(); });
  kind.addEventListener('change', () => { if (!data) return; writeURL(); render(); });
  document.getElementById('filmReset').addEventListener('click', () => { if (!data) return; brand = 'All'; query.value = ''; kind.value = 'all'; writeURL(); render(); });
  document.getElementById('filmNext').addEventListener('click', () => {
    if (matches.length < 2) return;
    select(matches[(matches.findIndex(film => film.id === selected?.id) + 1) % matches.length], { play: true, write: true });
  });
  document.getElementById('filmTheatre').addEventListener('click', event => {
    const active = stage.classList.toggle('film-theatre');
    event.currentTarget.setAttribute('aria-pressed', String(active));
    event.currentTarget.textContent = active ? 'Standard view' : 'Theatre view';
  });
  document.getElementById('filmCopy').addEventListener('click', async () => {
    if (!selected) return;
    const url = new URL(location.href); url.hash = selected.id;
    try { await navigator.clipboard.writeText(url.href); message.textContent = 'Film link copied.'; }
    catch {
      const field = document.getElementById('filmLinkFallback'); field.value = url.href; field.hidden = false; field.focus(); field.select();
      message.textContent = 'Select and copy the film link.';
    }
  });
  player.addEventListener('error', () => { message.textContent = 'This film could not load. Check your connection and choose Retry.'; document.getElementById('filmRetry').hidden = false; });
  document.getElementById('filmRetry').addEventListener('click', event => { player.load(); event.currentTarget.hidden = true; message.textContent = 'Retrying the selected film. Press Play when it is ready.'; });
  player.addEventListener('loadeddata', () => { document.getElementById('filmRetry').hidden = true; });
  // Native players stay in their cards. Only one film produces sound at a time.
  stage.addEventListener('play', event => {
    if (!(event.target instanceof HTMLVideoElement)) return;
    for (const video of stage.querySelectorAll('video')) if (video !== event.target) video.pause();
  }, true);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) for (const video of stage.querySelectorAll('video')) video.pause();
  });
  window.addEventListener('popstate', () => { if (data) restore(); });
  window.addEventListener('hashchange', () => { if (data) restore(); });
  fetch('/assets/film-library.json').then(response => { if (!response.ok) throw Error('catalog'); return response.json(); }).then(manifest => {
    if (manifest.version !== 1 || !Array.isArray(manifest.films) || !Array.isArray(manifest.brands)) throw Error('catalog');
    data = manifest;
    for (const item of [{ id: 'All', icon: '✦' }, ...data.brands, { id: 'Company', icon: '◈' }]) {
      const button = make('button', item.id === 'All' ? 'All brands' : item.id === 'Company' ? 'Shared & company' : item.icon + ' ' + item.id);
      button.type = 'button'; button.dataset.brand = item.id;
      button.addEventListener('click', () => { brand = item.id; writeURL(); render(); }); tabs.append(button);
    }
    document.getElementById('filmTotal').textContent = data.films.length;
    document.getElementById('filmProductTotal').textContent = new Set(data.films.filter(film => film.kind === 'product').map(film => film.productId || film.id)).size;
    document.getElementById('filmLoading').hidden = true;
    form.hidden = false; tabs.hidden = false;
    restore();
  }).catch(() => { document.getElementById('filmLoading').textContent = 'The film library could not load. The featured film above is still available; reload to try again.'; });
})();

