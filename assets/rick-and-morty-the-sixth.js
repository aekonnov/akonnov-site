(() => {
  const film = document.querySelector('#film video'), pop = document.querySelector('#scene');
  if (!film || !pop || typeof pop.showModal !== 'function') return;
  const clip = pop.querySelector('video');
  let from = 0, to = 60, tick;
  const stop = () => cancelAnimationFrame(tick);
  function range() {
    stop();
    if (clip.paused || !pop.open) return;
    if (!clip.seeking && clip.currentTime >= to) { clip.pause(); return; }
    tick = requestAnimationFrame(range);
  }
  function play() {
    film.pause();
    clip.currentTime = from;
    clip.play().catch(() => { /* Keep native controls if the browser blocks playback. */ });
  }
  document.querySelectorAll('.six-clip').forEach(button => button.addEventListener('click', e => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    e.preventDefault();
    from = Number(button.dataset.from);
    to = Number(button.dataset.to);
    pop.querySelector('strong').textContent = button.dataset.title;
    pop.showModal();
    if (!clip.hasAttribute('src')) clip.src = film.src.split('#')[0];
    play();
  }));
  clip.addEventListener('play', () => {
    if (!clip.seeking && (clip.currentTime >= to || clip.currentTime < from)) clip.currentTime = from;
    range();
  });
  clip.addEventListener('pause', stop);
  clip.addEventListener('seeked', range);
  film.addEventListener('play', () => clip.pause());
  pop.querySelector('.six-repeat').addEventListener('click', play);
  pop.querySelectorAll('.six-close,.six-back').forEach(b => b.addEventListener('click', () => pop.close()));
  pop.addEventListener('click', event => { if (event.target === pop) pop.close(); });
  pop.addEventListener('close', () => { clip.pause(); stop(); });
})();
