(() => {
  const header = document.querySelector('.cinema-header');
  if (header && typeof ResizeObserver !== 'undefined') {
    new ResizeObserver(() => document.documentElement.style.setProperty('--company-header-height', `${header.getBoundingClientRect().height}px`)).observe(header);
  }
  // Catalogues and tool results can add links after the initial page load.
  import('/assets/company-routes.mjs').then(({ canonicalPublicPath }) => {
    function normalize(link) {
      let url;
      try { url = new URL(link.getAttribute('href'), location.href); } catch { return; }
      if (!['http:', 'https:'].includes(url.protocol)) return;
      const companyHost = url.hostname === 'hephzibahbehulah.com' || url.hostname.endsWith('.hephzibahbehulah.com');
      if (companyHost || url.origin === location.origin) {
        if (link.target === '_blank') link.removeAttribute('target');
      }
      if (url.origin === location.origin || ['hephzibahbehulah.com', 'www.hephzibahbehulah.com'].includes(url.hostname)) {
        const canonical = canonicalPublicPath(url.pathname);
        if (canonical && canonical !== url.pathname) {
          url.pathname = canonical;
          link.href = url.origin === location.origin ? url.pathname + url.search + url.hash : url.href;
        }
      }
    }
    document.querySelectorAll('a[href]').forEach(normalize);
    new MutationObserver(records => {
      const links = new Set();
      for (const record of records) {
        if (record.type === 'attributes') links.add(record.target);
        for (const node of record.addedNodes) {
          if (node.nodeType !== 1) continue;
          if (node.matches('a[href]')) links.add(node);
          node.querySelectorAll('a[href]').forEach(link => links.add(link));
        }
      }
      links.forEach(normalize);
    }).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['href', 'target'] });
  }).catch(() => { /* Source links already use canonical routes. */ });
  const brandGrid = document.getElementById('divisionGrid');
  if (brandGrid) {
    const pauseBrandPreviews = playing => {
      for (const preview of brandGrid.querySelectorAll('video')) {
        if (preview !== playing) preview.pause();
      }
    };
    document.addEventListener('play', event => {
      if (!(event.target instanceof HTMLVideoElement)) return;
      pauseBrandPreviews(event.target);
      if (brandGrid.contains(event.target)) {
        for (const video of document.querySelectorAll('video')) {
          if (video !== event.target) video.pause();
        }
      }
    }, true);
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) pauseBrandPreviews();
    });
  }

  const films = [...document.querySelectorAll('.cinema-feature video')];
  for (const film of films) {
    film.addEventListener('play', () => {
      for (const other of films) if (other !== film) other.pause();
    });
  }
  if (films.length) {
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) for (const film of films) film.pause();
    });
  }

  const menu = document.getElementById('public-menu');
  const menuToggle = document.querySelector('.cinema-menu-toggle');
  if (!menu || !menuToggle) return;

  const mobile = matchMedia('(max-width: 970px)');
  const brands = menu.querySelector('.cinema-brands');

  function setMenu(open) {
    menuToggle.setAttribute('aria-expanded', String(open));
    menu.toggleAttribute('data-collapsed', mobile.matches && !open);
    if (!open && brands) brands.open = false;
  }

  function setLayout() {
    menuToggle.hidden = !mobile.matches;
    setMenu(false);
  }

  menuToggle.addEventListener('click', () => {
    setMenu(menuToggle.getAttribute('aria-expanded') !== 'true');
  });

  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && mobile.matches && menuToggle.getAttribute('aria-expanded') === 'true') {
      setMenu(false);
      menuToggle.focus();
    }
  });
  document.addEventListener('pointerdown', event => {
    if (mobile.matches && !menu.contains(event.target) && !menuToggle.contains(event.target)) setMenu(false);
  });

  menu.addEventListener('keydown', event => {
    if (event.key !== 'Escape') return;
    if (brands?.open) {
      brands.open = false;
      brands.querySelector('summary').focus();
    } else if (mobile.matches) {
      setMenu(false);
      menuToggle.focus();
    }
  });

  menu.addEventListener('click', event => {
    if (!event.target.closest('a')) return;
    setMenu(false);
  });

  mobile.addEventListener('change', setLayout);
  setLayout();
})();
