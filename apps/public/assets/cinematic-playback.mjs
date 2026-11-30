/**
 * Coordinates cinematic video within a public page. Native controls can play
 * an existing source. For deferred loading, pair data-src with a button whose
 * data-cinematic-toggle is the video ID. A muted preview additionally has
 * data-cinematic-preview and can supply data-mobile-src.
 */
export function mountCinematicPlayback(videos, page = document) {
  const view = page.defaultView;
  const reducedMotion = view.matchMedia('(prefers-reduced-motion: reduce)');
  const mobile = view.matchMedia('(max-width: 640px)');
  const events = new AbortController();
  const { signal } = events;
  const players = [...videos];
  const preview = players.find(video => video.hasAttribute('data-cinematic-preview'));
  let previewAttempted = false;
  let active;

  function setPreviewPoster() {
    if (!preview?.dataset.mobilePoster) return;
    const poster = mobile.matches ? preview.dataset.mobilePoster : preview.dataset.desktopPoster;
    if (poster) preview.poster = poster;
  }

  setPreviewPoster();
  mobile.addEventListener('change', setPreviewPoster, { signal });

  function prepare(video) {
    if (video.hasAttribute('src')) return;
    const source = mobile.matches && video.dataset.mobileSrc || video.dataset.src;
    if (source) video.src = source;
  }

  const observer = new view.IntersectionObserver(entries => {
    for (const entry of entries) {
      const video = entry.target;
      if (!entry.isIntersecting) {
        video.pause();
        continue;
      }
      if (entry.intersectionRatio < 0.25 || video !== preview || previewAttempted || active || page.hidden ||
          reducedMotion.matches || view.navigator.connection?.saveData) continue;
      previewAttempted = true;
      prepare(video);
      video.play().catch(() => {});
    }
  }, { threshold: 0.25 });

  for (const video of players) {
    const toggle = page.querySelector(`[data-cinematic-toggle="${view.CSS.escape(video.id)}"]`);
    if (video === preview) {
      video.muted = true;
      video.playsInline = true;
      video.loop = false;
    }
    video.addEventListener('play', () => {
      for (const other of players) {
        if (other !== video) other.pause();
      }
      active = video;
      if (toggle) toggle.textContent = toggle.dataset.pauseLabel || 'Pause video';
    }, { signal });
    for (const type of ['pause', 'ended', 'error']) {
      video.addEventListener(type, () => {
        if (active === video) active = undefined;
        if (toggle) toggle.textContent = toggle.dataset.playLabel || 'Play video';
      }, { signal });
    }
    toggle?.addEventListener('click', () => {
      if (video === preview) previewAttempted = true;
      if (video.paused) {
        prepare(video);
        video.play().catch(() => {});
      } else {
        video.pause();
      }
    }, { signal });
    observer.observe(video);
  }

  page.addEventListener('visibilitychange', () => {
    if (page.hidden) for (const video of players) video.pause();
  }, { signal });
  page.addEventListener('play', event => {
    if (event.target instanceof view.HTMLVideoElement && !players.includes(event.target)) {
      active?.pause();
    }
  }, { capture: true, signal });
  reducedMotion.addEventListener('change', () => {
    if (reducedMotion.matches) preview?.pause();
  }, { signal });

  return () => {
    events.abort();
    observer.disconnect();
    for (const video of players) video.pause();
  };
}
