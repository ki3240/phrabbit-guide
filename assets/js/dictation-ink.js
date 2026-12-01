(() => {
  const demo = document.querySelector('.dictation-demo');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  if (!demo || motion.matches || !window.IntersectionObserver) return;

  const image = demo.querySelector('img');
  const ink = demo.querySelector('.dictation-ink');
  let inView = false;

  function update() {
    const canPlay = inView && !document.hidden && image.complete && image.naturalWidth > 0;
    ink.classList.toggle('is-writing', canPlay);
  }

  const observer = new IntersectionObserver(([entry]) => {
    inView = entry.intersectionRatio >= 0.98;
    update();
  }, { threshold: 0.98, rootMargin: '-80px 0px -24px' });

  function finish() {
    ink.remove();
    observer.disconnect();
    image.removeEventListener('load', update);
    motion.removeEventListener('change', finish);
    document.removeEventListener('visibilitychange', update);
  }

  ink.querySelector('path:last-child').addEventListener('animationend', finish, { once: true });
  image.addEventListener('load', update);
  motion.addEventListener('change', finish);
  document.addEventListener('visibilitychange', update);
  ink.classList.add('is-ready');
  observer.observe(ink.querySelector('.dictation-correction'));
})();
