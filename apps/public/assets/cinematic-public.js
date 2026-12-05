(() => {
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
