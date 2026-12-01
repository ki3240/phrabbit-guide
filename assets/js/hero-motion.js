(() => {
  const canvas = document.querySelector('.hero-motion');
  const context = canvas.getContext('2d');
  if (!context || !window.IntersectionObserver) return;

  // Coordinates use the original 720px-wide screenshots. Compact pictures are
  // vertical crops of the same screen. Spanish starts on the 0:40 waveform row.
  const shots = {
    en:        { a: 261, b: 346, crop: 264, total: 8, rowSeconds: 8 },
    ko:        { a: 255, b: 408, crop: 268, total: 5 },
    ja:        { a: 255, b: 408, crop: 268, total: 5 },
    'zh-Hans': { a: 257, b: 397, crop: 268, total: 5 },
    'zh-Hant': { a: 257, b: 397, crop: 268, total: 5, yOffset: 2 },
    es:        { a: 260, b: 380, crop: 392, total: 66, rowTime: 40, rowOffset: 120 },
    vi:        { a: 134, b: 240, crop: 268, total: 66 },
    'pt-BR':   { a: 134, b: 240, crop: 268, total: 66 }
  };
  const shot = shots[document.documentElement.lang];
  if (!shot) return;

  const img = canvas.parentElement.querySelector('img');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const plate = new Image();
  const navy = '#2d4e76';
  const orange = '#c76a0d';
  const top = 290 + (shot.yOffset || 0) + (shot.rowOffset || 0);
  const rowSeconds = x => (shot.rowTime || 0) + (x - 134) * (shot.rowSeconds || 5) / 450;
  const pass = (rowSeconds(shot.b) - rowSeconds(shot.a)) * 1000;
  const playAt = 1400;
  const endAt = playAt + 2 * pass;
  const clamp = value => Math.max(0, Math.min(value, 1));

  function box(x, y, width, height, radius, color) {
    context.fillStyle = color;
    context.beginPath();
    context.roundRect(x, y, width, height, radius);
    context.fill();
  }

  function handle(x, label, color) {
    box(x - 1.8, top + 29, 3.6, 82, 1, color);
    box(x - 20, top, 40, 37, 8, color);
    context.beginPath();
    context.moveTo(x - 8, top + 36);
    context.lineTo(x, top + 45);
    context.lineTo(x + 8, top + 36);
    context.fill();
    context.fillStyle = 'white';
    context.textAlign = 'center';
    context.font = 'bold 26px system-ui';
    context.fillText(label, x, top + 28);
  }

  function transport(time, b, playing) {
    const y = 675 + (shot.yOffset || 0);
    const paper = '#f6f1e9';
    const trackX = seconds => 111 + 497 * seconds / shot.total;
    const thumb = trackX(time);
    // Cover the frozen slider, elapsed time and transport glyph in the poster.
    context.fillStyle = paper;
    context.fillRect(94, y - 23, 524, 45);
    context.fillRect(105, y + 19, 69, 30);
    box(110, y - 4, 499, 8, 4, '#e0d8ca');
    box(110, y - 4, trackX(rowSeconds(b)) - 110, 8, 4, orange);
    box(110, y - 4, thumb - 110, 8, 4, navy);
    context.save();
    context.shadowColor = '#0005';
    context.shadowBlur = 5;
    context.shadowOffsetY = 2;
    box(thumb - 10, y - 10, 20, 20, 10, 'white');
    context.restore();
    context.textAlign = 'left';
    context.fillStyle = '#8c8983';
    context.font = '18px system-ui';
    context.fillText('0:' + String(Math.floor(time)).padStart(2, '0'), 110, y + 41);

    const cy = 799 + (shot.yOffset || 0);
    box(58, cy - 18, 39, 36, 3, '#1b2436');
    if (playing) {
      box(66, cy - 12, 8, 24, 2, 'white');
      box(80, cy - 12, 8, 24, 2, 'white');
    } else {
      context.fillStyle = 'white';
      context.beginPath();
      context.moveTo(69, cy - 13);
      context.lineTo(90, cy);
      context.lineTo(69, cy + 13);
      context.fill();
    }
  }

  function draw(ms) {
    context.clearRect(0, 0, canvas.width, canvas.height);
    context.save();
    if (canvas.height < 1561) context.translate(0, -shot.crop);
    // The transparent plate contains only the bare waveform and neutral caption.
    context.drawImage(plate, 0, 0, 720, 850, 0, 0, 720, 850);
    context.globalAlpha = 1 - clamp((ms - 220) / 350);
    context.drawImage(plate, 0, 850, 720, plate.height - 850, 0, 850, 720, plate.height - 850);
    context.globalAlpha = 1;

    const trim = clamp((ms - 620) / 650);
    const b = shot.b + 72 * (1 - trim * trim * (3 - 2 * trim));
    const playing = ms >= playAt && ms < endAt;
    const progress = playing ? ((ms - playAt) % pass) / pass : 0;
    const head = shot.a + (shot.b - shot.a) * progress;
    context.globalAlpha = clamp((ms - 290) / 240);
    box(shot.a, top, b - shot.a, 111, 0, 'rgba(45,78,118,.22)');
    if (playing) box(head - 2, top + 1, 4, 110, 2, '#17283e');
    handle(shot.a, 'A', navy);
    handle(b, 'B', orange);
    context.globalAlpha = 1;
    transport(rowSeconds(head), b, playing);
    context.restore();
  }

  let elapsed = 0;
  let lastFrame;
  let frame;
  let visible = false;
  let ready = false;
  function tick(now) {
    elapsed = Math.min(endAt, elapsed + (lastFrame === undefined ? 0 : now - lastFrame));
    draw(elapsed);
    lastFrame = now;
    frame = elapsed < endAt ? requestAnimationFrame(tick) : undefined;
  }

  function update() {
    cancelAnimationFrame(frame);
    lastFrame = undefined;
    if (reduced.matches) {
      context.clearRect(0, 0, canvas.width, canvas.height);
      return;
    }
    if (!visible || document.hidden || !img.naturalHeight) return;
    if (!plate.src) {
      plate.src = canvas.dataset.plate;
      plate.decode().then(() => { ready = true; update(); }).catch(() => {}); // Keep the poster on failure.
    }
    if (!ready) return;
    if (canvas.height !== img.naturalHeight) canvas.height = img.naturalHeight;
    frame = requestAnimationFrame(tick);
  }

  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    update();
  }, { threshold: 0.2 }).observe(canvas.parentElement);
  img.addEventListener('load', update);
  reduced.addEventListener('change', update);
  document.addEventListener('visibilitychange', update);
})();
