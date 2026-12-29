// Everything here is an extra: with no script the pages still show every book and every word.
(() => {
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; };
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
document.documentElement.classList.add(calm.matches ? 'calm' : 'live');

/* ---------- Weather: rain over London, signals over the Lattice ---------- */
function weather(canvas) {
  const c = canvas.getContext('2d'), rain = canvas.dataset.fx === 'rain';
  let w = 0, h = 0, bits = [], on = false, last = 0;
  const R = Math.random;
  const drop = () => ({ x: R() * 1.2 * w, y: R() * h, z: .35 + R() * .65 });
  const node = () => ({ x: R() * w, y: R() * h, vx: (R() - .5) * 9, vy: -3 - R() * 7, r: .8 + R() * 1.8, t: R() * 6 });
  function size() {
    const d = Math.min(devicePixelRatio || 1, 1.5), b = canvas.getBoundingClientRect();
    if (!b.width || (Math.abs(b.width - w) < 1 && Math.abs(b.height - h) < 1)) return;
    w = b.width; h = b.height; canvas.width = w * d; canvas.height = h * d; c.setTransform(d, 0, 0, d, 0, 0);
    bits = Array.from({ length: Math.min(rain ? 260 : 70, w * h / (rain ? 4200 : 14000)) | 0 }, rain ? drop : node);
  }
  function frame(now) {
    if (!on) return;
    const dt = Math.min(.05, (now - last) / 1000 || .016); last = now;
    c.clearRect(0, 0, w, h);
    if (rain) {
      c.lineCap = 'round';
      for (const b of bits) {
        b.y += (620 + 700 * b.z) * dt; b.x -= 130 * b.z * dt;
        if (b.y > h) { b.y = -30; b.x = R() * 1.2 * w; }
        c.strokeStyle = `rgb(214 224 238 / ${.08 + b.z * .2})`; c.lineWidth = .6 + b.z * .8;
        c.beginPath(); c.moveTo(b.x, b.y); c.lineTo(b.x + 3.2 * b.z, b.y - 24 * b.z); c.stroke();
      }
    } else {
      for (const b of bits) {
        b.x += b.vx * dt; b.y += b.vy * dt; b.t += dt;
        if (b.y < -10) { b.y = h + 10; b.x = R() * w; } if (b.x < -10) b.x = w + 10; if (b.x > w + 10) b.x = -10;
      }
      const near = Math.min(150, w * .24); c.lineWidth = .7;
      for (let i = 0; i < bits.length; i++) for (let j = i + 1; j < bits.length; j++) {
        const a = bits[i], b = bits[j], d = Math.hypot(a.x - b.x, a.y - b.y);
        if (d < near) { c.strokeStyle = `rgb(235 246 255 / ${(1 - d / near) * .42})`; c.beginPath(); c.moveTo(a.x, a.y); c.lineTo(b.x, b.y); c.stroke(); }
      }
      for (const b of bits) {
        const g = .55 + .45 * Math.sin(b.t * 1.7);
        c.fillStyle = `rgb(255 244 214 / ${.18 * g})`; c.beginPath(); c.arc(b.x, b.y, b.r * 4.5, 0, 7); c.fill();
        c.fillStyle = `rgb(255 252 240 / ${.5 + .5 * g})`; c.beginPath(); c.arc(b.x, b.y, b.r, 0, 7); c.fill();
      }
    }
    requestAnimationFrame(frame);
  }
  new ResizeObserver(size).observe(canvas);
  new IntersectionObserver(([e]) => { const was = on; on = e.isIntersecting; if (on && !was) { size(); last = performance.now(); requestAnimationFrame(frame); } }).observe(canvas);
}
if (!calm.matches) $$('canvas[data-fx]').forEach(weather);

/* ---------- Sound, made in the browser: rain, and a low chord ---------- */
let ears = null, world = document.body.dataset.world || 'lattice';
const buttons = $$('.sound');
function listen() {
  const a = new (window.AudioContext || window.webkitAudioContext)(), out = a.createGain(), rain = a.createGain(), hum = a.createGain();
  out.gain.value = 0; out.connect(a.destination); rain.gain.value = hum.gain.value = 0; rain.connect(out); hum.connect(out);
  const noise = a.createBuffer(2, a.sampleRate * 5, a.sampleRate);
  for (let ch = 0; ch < 2; ch++) { const d = noise.getChannelData(ch); let low = 0; for (let i = 0; i < d.length; i++) { const n = Math.random() * 2 - 1; low = low * .97 + n * .03; d[i] = n * .16 + low * 1.5 + (Math.random() > .9994 ? n * .7 : 0); } }
  const s = a.createBufferSource(), f = a.createBiquadFilter(); s.buffer = noise; s.loop = true; f.type = 'lowpass'; f.frequency.value = 5200; s.connect(f).connect(rain); s.start();
  const soft = a.createBiquadFilter(); soft.type = 'lowpass'; soft.frequency.value = 620; soft.connect(hum);
  [[82.4, .3], [123.5, .2], [164.8, .15], [246.9, .08], [370, .035]].forEach(([hz, g], i) => {
    const o = a.createOscillator(), v = a.createGain(), l = a.createOscillator(), lg = a.createGain();
    o.type = i < 2 ? 'triangle' : 'sine'; o.frequency.value = hz; o.detune.value = i * 3 - 5; v.gain.value = g; l.frequency.value = .05 + i * .031; lg.gain.value = g * .55;
    l.connect(lg).connect(v.gain); o.connect(v).connect(soft); o.start(); l.start();
  });
  return { a, out, rain, hum, noise };
}
function mix() {
  if (!ears) return;
  const t = ears.a.currentTime, london = world === 'marlowe';
  ears.rain.gain.setTargetAtTime(london ? .5 : 0, t, .7); ears.hum.gain.setTargetAtTime(london ? .08 : .55, t, .7);
}
const audible = () => buttons[0]?.getAttribute('aria-pressed') === 'true';
function go(w) { if (w && w !== world) { world = w; mix(); } }
buttons.forEach(b => {
  if (!(window.AudioContext || window.webkitAudioContext)) return;
  b.hidden = false;
  b.addEventListener('click', () => {
    const on = !audible(); ears ??= listen(); ears.a.resume(); mix();
    ears.out.gain.setTargetAtTime(on ? .5 : 0, ears.a.currentTime, .4);
    buttons.forEach(x => { x.setAttribute('aria-pressed', String(on)); x.textContent = on ? 'Sound on' : 'Sound'; });
  });
});
document.addEventListener('visibilitychange', () => { if (ears) document.hidden ? ears.a.suspend() : audible() && ears.a.resume(); });
function rustle() {
  if (!audible()) return;
  const { a, noise, out } = ears, s = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain(), t = a.currentTime;
  s.buffer = noise; f.type = 'bandpass'; f.Q.value = .7; f.frequency.setValueAtTime(1400, t); f.frequency.linearRampToValueAtTime(4200, t + .35);
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(1.6, t + .12); g.gain.linearRampToValueAtTime(0, t + .5); s.connect(f).connect(g).connect(out); s.start(t, Math.random() * 4, .55);
}

/* ---------- Home: the seam between the worlds follows the pointer ---------- */
const hero = $('.hero');
if (hero && !calm.matches && matchMedia('(hover: hover) and (min-width: 48.01rem)').matches) {
  let want = 50, seam = 50, px = 0, py = 0, mx = 0, my = 0, run = false;
  const step = () => {
    seam += (want - seam) * .07; mx += (px - mx) * .07; my += (py - my) * .07;
    hero.style.setProperty('--seam', seam.toFixed(3) + '%'); hero.style.setProperty('--mx', mx.toFixed(4)); hero.style.setProperty('--my', my.toFixed(4));
    run = Math.abs(want - seam) > .02 || Math.abs(px - mx) > .002 || Math.abs(py - my) > .002;
    if (run) requestAnimationFrame(step);
  };
  const wake = () => { if (!run) { run = true; requestAnimationFrame(step); } };
  hero.addEventListener('pointermove', e => {
    if (e.pointerType === 'touch') return;
    const x = e.clientX / innerWidth, y = e.clientY / innerHeight;
    want = 61 - 22 * x; px = x - .5; py = y - .5; go(x * 100 < seam ? 'lattice' : 'marlowe'); wake();
  });
  hero.addEventListener('pointerleave', () => { want = 50; px = py = 0; wake(); });
  hero.addEventListener('focusin', e => { const s = e.target.closest('.side'); if (s) { want = s.classList.contains('lattice') ? 60 : 40; wake(); } });
}

/* ---------- Home: scenes that move with the scroll ---------- */
const stories = $$('.story');
if (stories.length && !calm.matches) {
  let asked = false;
  const draw = () => {
    asked = false;
    for (const s of stories) {
      const b = s.getBoundingClientRect(), p = clamp(-b.top / (b.height - innerHeight));
      if (b.top > innerHeight * 1.2 || b.bottom < -innerHeight * .2) continue;
      s.style.setProperty('--p', p.toFixed(4));
      const lines = s.querySelectorAll('blockquote p'), n = Math.min(lines.length - 1, Math.floor(p * lines.length * 1.02));
      lines.forEach((l, i) => l.classList.toggle('on', i === n));
      s.classList.toggle('done', n === lines.length - 1);
    }
    const here = $$('main [data-world]').find(x => { const b = x.getBoundingClientRect(); return b.top < innerHeight * .5 && b.bottom > innerHeight * .5; });
    if (here) go(here.dataset.world);
  };
  addEventListener('scroll', () => { if (!asked) { asked = true; requestAnimationFrame(draw); } }, { passive: true });
  addEventListener('resize', draw); draw();
}

/* ---------- A book you can turn in your hands ---------- */
const turn = $('.turn');
if (turn) {
  const book = turn.querySelector('.bk-in');
  let ry = 30, rx = 0, vy = 0, grab = null, moving = false;
  const show = () => { book.style.setProperty('--ry', ry.toFixed(2) + 'deg'); book.style.setProperty('--rx', rx.toFixed(2) + 'deg'); };
  const coast = () => {
    if (grab) { moving = false; return; }
    ry += vy; vy *= .94; rx *= .9; show();
    if (Math.abs(vy) > .05 || Math.abs(rx) > .1) requestAnimationFrame(coast); else moving = false;
  };
  turn.addEventListener('pointerdown', e => { if (e.button) return; grab = { x: e.clientX, y: e.clientY, ry }; vy = 0; turn.setPointerCapture(e.pointerId); turn.classList.add('held'); });
  turn.addEventListener('pointermove', e => { if (!grab) return; const was = ry; ry = grab.ry + (e.clientX - grab.x) * .55; vy = clamp(ry - was, -14, 14); rx = clamp((grab.y - e.clientY) * .12, -14, 14); show(); });
  const drop = () => { if (!grab) return; grab = null; turn.classList.remove('held'); if (calm.matches) vy = 0; if (!moving) { moving = true; requestAnimationFrame(coast); } };
  turn.addEventListener('pointerup', drop); turn.addEventListener('pointercancel', drop); turn.addEventListener('dragstart', e => e.preventDefault());
}

/* ---------- Open the book and leaf through it ---------- */
const reader = $('#reader'), opener = $('#open');
if (reader && opener && reader.showModal) {
  opener.hidden = false;
  let sheets = [], at = 0, wide = true, words = [];
  const d = reader.dataset;
  const book = el('div', 'open-book'), bar = el('div', 'reader-bar'), back = el('button', '', 'Back'), next = el('button', '', 'Turn the page'), count = el('p'), close = el('button', 'close', 'Close');
  [back, next, close].forEach(b => { b.type = 'button'; }); count.setAttribute('role', 'status');
  bar.append(back, count, next); reader.append(close, book, bar);

  function flow() {
    const f = el('div', 'flow');
    const first = document.querySelector('.quote'); if (first) f.append(el('p', 'opening', first.textContent));
    $$('#story p').forEach(p => f.append(el('p', '', p.textContent)));
    const chapter = $('#chapter');
    if (chapter) { f.append(el('h3', '', $('#chapter-title').textContent)); [...chapter.children].forEach(p => f.append(el('p', '', p.textContent))); }
    return f;
  }
  function build() {
    wide = innerWidth > 820 && innerWidth > innerHeight * 1.05;
    let h = Math.min(innerHeight * .78, 780), w = h * .64;
    const most = innerWidth * (wide ? .45 : .88); if (w > most) { w = most; h = Math.min(h, w / .64); }
    const pad = Math.round(w * .115), cw = Math.floor(w - pad * 2), ch = Math.floor(h - pad * 2 - 14);
    book.style.cssText = `--w:${w}px;--h:${h}px;--pad:${pad}px;--cw:${cw}px;--ch:${ch}px`;
    book.replaceChildren(); book.classList.toggle('single', !wide);
    const probe = el('div', 'page'), body = flow(); probe.append(body); probe.style.visibility = 'hidden'; book.append(probe);
    const n = Math.max(1, Math.round((body.scrollWidth + pad * 2) / (cw + pad * 2))); probe.remove();

    const pages = [];
    const page = (cls, ...kids) => { const p = el('div', 'page ' + cls); p.append(...kids); pages.push(p); return p; };
    const img = el('img'); img.src = d.cover; img.alt = '';
    page('board', img);
    if (wide) page('lining');
    page('title', el('h2', '', d.title), el('p', '', 'Emma Lk'), el('p', '', d.place));
    for (let i = 0; i < n; i++) { const f = flow(); f.style.transform = `translateX(${-i * (cw + pad * 2)}px)`; const win = el('div', 'window'); win.append(f); page('text', win, el('span', 'folio', String(i + 1))); }
    const link = (href, text) => { const a = el('a', '', text); a.href = href; return a; };
    const kids = [el('h2', '', 'The story goes on'), link(d.wattpad, 'Find it on Wattpad')];
    if (d.next) kids.push(link(d.next, `Next book: ${d.nextTitle}`));
    page('title last', ...kids);
    words = pages.map(p => p.classList.contains('text') ? p.querySelector('.folio').textContent : '');
    if (wide) { pages.push(el('div', 'page lining')); if (pages.length % 2) pages.push(el('div', 'page board')); }
    sheets = [];
    for (let i = 0; i < pages.length; i += wide ? 2 : 1) {
      const s = el('div', 'sheet'); pages[i].classList.add('face'); s.append(pages[i]);
      const b = wide ? pages[i + 1] : el('div', 'page'); b.classList.add('face', 'verso'); s.append(b); book.append(s); sheets.push(s);
    }
    at = Math.min(at, sheets.length - 1); place();
  }
  function place(moved) {
    sheets.forEach((s, i) => {
      s.classList.toggle('turned', i < at);
      s.style.zIndex = i === moved ? 99 : i < at ? i + 1 : sheets.length - i;
      const [front, rear] = s.children; front.inert = i !== at; rear.inert = i !== at - 1;
    });
    book.classList.toggle('shut', at === 0);
    back.disabled = at === 0; next.disabled = at === sheets.length - 1;
    next.textContent = at === 0 ? 'Open' : 'Turn the page';
    const seen = (wide ? [words[at * 2 - 1], words[at * 2]] : [words[at]]).filter(Boolean), total = words.filter(Boolean).length;
    count.textContent = seen.length ? `${seen.length > 1 ? 'Pages' : 'Page'} ${seen.join(' and ')} of ${total}` : at === 0 ? d.title : '';
  }
  let settle;
  function leaf(step) {
    const to = clamp(at + step, 0, sheets.length - 1); if (to === at) return;
    const moved = step > 0 ? at : to; at = to; rustle(); place(moved);
    clearTimeout(settle); settle = setTimeout(() => place(), calm.matches ? 0 : 950);
  }
  opener.addEventListener('click', () => { at = 0; reader.showModal(); document.documentElement.classList.add('reading'); build(); next.focus(); if (!calm.matches) setTimeout(() => { if (reader.open && at === 0) leaf(1); }, 750); });
  reader.addEventListener('close', () => { document.documentElement.classList.remove('reading'); opener.focus(); });
  close.addEventListener('click', () => reader.close());
  back.addEventListener('click', () => leaf(-1)); next.addEventListener('click', () => leaf(1));
  reader.addEventListener('keydown', e => { if (e.key === 'ArrowRight' || e.key === 'PageDown') leaf(1); if (e.key === 'ArrowLeft' || e.key === 'PageUp') leaf(-1); });
  let from = null;
  book.addEventListener('pointerdown', e => { from = e.clientX; });
  book.addEventListener('pointerup', e => {
    if (from === null || e.target.closest('a')) return;
    const dx = e.clientX - from, b = book.getBoundingClientRect(); from = null;
    if (Math.abs(dx) > 30) leaf(dx < 0 ? 1 : -1);
    else if (Math.abs(dx) < 6 && !String(getSelection())) leaf(e.clientX > b.left + b.width * (wide && at ? .5 : .25) ? 1 : -1);
  });
  reader.addEventListener('click', e => { if (e.target === reader) reader.close(); });
  let sized; addEventListener('resize', () => { if (reader.open) { clearTimeout(sized); sized = setTimeout(build, 150); } });
}
})();
