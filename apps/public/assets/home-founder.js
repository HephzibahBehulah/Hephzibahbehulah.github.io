(() => {
  'use strict';
  const card = document.getElementById('profile-hub');
  if (!card) return;
  const portrait = card.querySelector('#founder-portrait');
  const film = card.querySelector('#founder-film');
  const buttons = card.querySelectorAll('[data-founder-view]');
  buttons.forEach(button => button.addEventListener('click', () => {
    const showFilm = button.dataset.founderView === 'film';
    if (!showFilm) film.pause();
    portrait.hidden = showFilm;
    film.hidden = !showFilm;
    buttons.forEach(item => item.setAttribute('aria-pressed', String(item === button)));
  }));
  // Moving to another homepage panel must stop background playback.
  window.addEventListener('hashchange', () => {
    if (!['#profile', '#profile-hub'].includes(location.hash)) film.pause();
  });
})();
