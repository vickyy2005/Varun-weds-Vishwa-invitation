(() => {
  const root = document.documentElement;
  const gate = document.getElementById('gate');
  const opening = document.getElementById('opening-film');
  const hero = document.getElementById('hero-film');
  const begin = document.getElementById('begin');
  const cue = document.getElementById('film-scroll');
  let started = false;
  let unlocked = false;
  let scrollRequested = false;
  root.classList.add('film-lock');

  function enableBegin(fallback = false) {
    begin.disabled = false;
    begin.classList.add('ready');
    gate.classList.toggle('needs-label', fallback);
  }

  function showCue() {
    cue.classList.add('visible');
    cue.removeAttribute('aria-hidden');
    cue.tabIndex = 0;
  }

  function finishHero() {
    if (unlocked) return;
    unlocked = true;
    root.classList.remove('film-lock');
    document.body.classList.remove('locked');
    showCue();
    window.dispatchEvent(new Event('invitation:warm'));
    if (scrollRequested) document.getElementById('moments').scrollIntoView();
  }

  cue.addEventListener('click', event => {
    if (!unlocked) {
      event.preventDefault();
      scrollRequested = true;
    }
  });
  opening.controls = hero.controls = false;
  opening.muted = hero.muted = true;
  opening.addEventListener('ended', () => enableBegin());
  opening.addEventListener('error', () => enableBegin(true));
  function startOpening() {
    if (document.hidden || started || !begin.disabled) return;
    if (opening.ended) { enableBegin(); return; }
    opening.play().catch(error => {
      if (!started && !document.hidden && error.name !== 'AbortError') enableBegin(true);
    });
  }
  document.addEventListener('visibilitychange', startOpening);
  startOpening();

  window.heroFilm = {
    start(openGate) {
      if (started || begin.disabled) return;
      started = true;
      let revealed = false;
      function reveal() {
        if (revealed) return;
        revealed = true;
        gate.classList.add('handoff');
        openGate();
        opening.pause();
        hero.closest('.film-hero').classList.add('blend');
      }
      function recover() {
        reveal();
        finishHero();
      }
      hero.addEventListener('playing', reveal, {once: true});
      hero.addEventListener('timeupdate', () => {
        if (hero.currentTime > 0) reveal();
        if (Number.isFinite(hero.duration) && hero.duration - hero.currentTime <= 2.5) showCue();
      });
      hero.addEventListener('ended', () => { reveal(); finishHero(); }, {once: true});
      hero.addEventListener('error', recover, {once: true});
      // Keep the last opening frame visible while the first hero frame buffers.
      // Invoke play directly inside the original tap, before the audio is started.
      if (hero.error) recover();
      else hero.play().catch(recover);
    }
  };
})();
