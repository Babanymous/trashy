/* Trashy FX: the button reactions and the model slider of Trashy and its about page. Written for Trashy, no libraries.
   - every button squashes while pressed and bounces back (springs);
   - the main buttons (.act.main, a.button, button.button) get an impact when clicked: they flash inverted, a spiky
     burst goes off behind them, shards and little clouds fly off, "ドン!" lands above and two smoke rings rise;
   - <trashy-model-slider>: a slider with named stops (min, max, step, value, label, names="A|B|C"). It fires "input"
     while it moves and "change" when it settles, has .value, works with the keyboard and screen readers (a native
     range input underneath) and is coloured with --fx-card, --fx-ink, --fx-pri, --fx-acc, --fx-bw, --fx-slider-width.
   "Reduce motion" in the system settings turns the drawn effects, the squash and the gliding off. */
(() => {
'use strict';
if (window.TrashyFX) return;

const calmQuery = matchMedia('(prefers-reduced-motion: reduce)');
const calm = () => calmQuery.matches;
const PAL = { paper: '#fffdf8', shade: '#ffc4d9', ink: '#1f1b16', accent: '#ff86b3', deep: '#b4234f' };
const rnd = (a, b) => a + Math.random() * (b - a);
const TAU = Math.PI * 2;

/* ---------- a damped spring: x moves towards `to`; k is stiffness, c damping ---------- */
class Spring {
  constructor(x, k, c) { this.x = x; this.to = x; this.v = 0; this.k = k; this.c = c; }
  /* small sub-steps: stays stable and on time even when frames are slow (dt up to 0.1 s) */
  step(dt) { const n = Math.max(1, Math.ceil(dt / 0.008)), h = dt / n; for (let i = 0; i < n; i++) { this.v += (-this.k * (this.x - this.to) - this.c * this.v) * h; this.x += this.v * h; } return this.x; }
  get still() { return Math.abs(this.x - this.to) < 0.001 && Math.abs(this.v) < 0.01; }
}

/* ---------- the effects layer: one transparent canvas over the page; effects live in page coordinates ---------- */
const layer = (() => {
  let cv = null, cx = null, dpr = 1, raf = 0, last = 0;
  const items = [];
  function ensure() {
    if (cv) return;
    cv = document.createElement('canvas');
    cv.setAttribute('aria-hidden', 'true');
    Object.assign(cv.style, { position: 'fixed', inset: '0', width: '100vw', height: '100vh', pointerEvents: 'none', zIndex: '2147483000' });
    document.body.append(cv); cx = cv.getContext('2d'); size(); addEventListener('resize', size);
  }
  function size() { dpr = Math.min(2, devicePixelRatio || 1); cv.width = Math.round(innerWidth * dpr); cv.height = Math.round(innerHeight * dpr); }
  function frame(ms) {
    const dt = Math.min(0.1, Math.max(0, (ms - last) / 1000)); last = ms;
    cx.setTransform(dpr, 0, 0, dpr, 0, 0); cx.clearRect(0, 0, cv.width, cv.height);
    for (let i = items.length - 1; i >= 0; i--) {
      const it = items[i]; it.t += dt;
      if (it.t >= it.life) { items.splice(i, 1); continue; }
      cx.save(); cx.translate(-scrollX, -scrollY); it.draw(cx, it.t / it.life, dt); cx.restore();
    }
    raf = items.length ? requestAnimationFrame(frame) : 0;
  }
  return {
    add(life, draw) {
      if (calm()) return;
      ensure(); items.push({ t: 0, life, draw });
      if (!raf) { last = performance.now(); raf = requestAnimationFrame(frame); }
    }
  };
})();
const page = (el) => { const b = el.getBoundingClientRect(); return { x: b.left + b.width / 2 + scrollX, y: b.top + b.height / 2 + scrollY, w: b.width, h: b.height, l: b.left + scrollX, t: b.top + scrollY, r: getComputedStyle(el).borderRadius }; };
const ease = { out: (p) => 1 - (1 - p) ** 3, back: (p) => 1 + 2.4 * (p - 1) ** 3 + 1.4 * (p - 1) ** 2 };

/* short marks shooting out from a point, fanned around `dir` (radians) */
function ticks(x, y, { dir = -Math.PI / 2, n = 3, fan = 0.5, gap = 6, len = 14, life = 0.4, col = PAL.ink, w = 2.5 } = {}) {
  layer.add(life, (c, p) => {
    const run = ease.out(p), a = 1 - p;
    c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'round'; c.globalAlpha = a;
    for (let i = 0; i < n; i++) {
      const ang = dir + (n > 1 ? (i / (n - 1) - 0.5) * 2 * fan : 0);
      const r0 = gap + run * 10, r1 = r0 + len * (1 - p * 0.7);
      c.beginPath(); c.moveTo(x + Math.cos(ang) * r0, y + Math.sin(ang) * r0); c.lineTo(x + Math.cos(ang) * r1, y + Math.sin(ang) * r1); c.stroke();
    }
  });
}
/* a ")" mark beside a button that shivers and fades; side = -1 left, 1 right */
function wobble(x, y, { side = 1, r = 14, life = 0.45 } = {}) {
  layer.add(life, (c, p) => {
    const shake = Math.sin(p * 40) * 2 * (1 - p);
    c.strokeStyle = PAL.ink; c.lineWidth = 2.5; c.lineCap = 'round'; c.globalAlpha = 1 - p;
    for (const k of [0, 1]) {
      const rr = r + k * 7, cx0 = x + side * (shake + k * 4) - side * rr;
      c.beginPath(); c.arc(cx0, y, rr, side > 0 ? -0.7 : Math.PI - 0.7, side > 0 ? 0.7 : Math.PI + 0.7); c.stroke();
    }
  });
}
/* a spiky star behind a button: drawn round it with a hole cut where the button is */
function burst(el, { spikes = 16, reach = 70, life = 0.42 } = {}) {
  const b = page(el), rad = parseFloat(b.r) || 0, seed = Array.from({ length: spikes * 2 }, () => rnd(0.75, 1.15));
  layer.add(life, (c, p) => {
    const grow = ease.back(Math.min(1, p * 2.2)), fade = p < 0.6 ? 1 : 1 - (p - 0.6) / 0.4;
    const R = (Math.max(b.w, b.h) / 2 + reach) * grow, r0 = Math.max(b.w, b.h) / 2 * 0.7;
    c.save();
    /* cut the button out: the burst looks as if it sits behind it */
    c.beginPath(); c.rect(scrollX - 4000, scrollY - 4000, 8000 + innerWidth, 8000 + innerHeight);
    c.roundRect ? c.roundRect(b.l, b.t, b.w, b.h, Math.min(rad, b.h / 2)) : c.rect(b.l, b.t, b.w, b.h);
    c.clip('evenodd');
    c.globalAlpha = fade; c.beginPath();
    for (let i = 0; i < spikes * 2; i++) {
      const ang = (i / (spikes * 2)) * TAU + p * 0.3, rr = (i % 2 ? r0 + (R - r0) * 0.45 : R) * seed[i];
      const px = b.x + Math.cos(ang) * rr * (b.w > b.h ? 1.15 : 1), py = b.y + Math.sin(ang) * rr * 0.75;
      i ? c.lineTo(px, py) : c.moveTo(px, py);
    }
    c.closePath(); c.fillStyle = PAL.shade; c.fill(); c.lineWidth = 2.5; c.strokeStyle = PAL.ink; c.lineJoin = 'round'; c.stroke();
    c.restore();
  });
}
/* small triangles thrown outwards, falling with gravity */
function shards(x, y, { n = 10, speed = 240, size = 8, life = 0.9, grav = 320 } = {}) {
  const bits = Array.from({ length: n }, (_, i) => { const a = (i / n) * TAU + rnd(-0.3, 0.3), s = speed * rnd(0.55, 1.1); return { vx: Math.cos(a) * s, vy: Math.sin(a) * s - 60, rot: rnd(0, TAU), spin: rnd(-9, 9), sz: size * rnd(0.6, 1.2), col: i % 3 ? PAL.ink : PAL.accent }; });
  layer.add(life, (c, p) => {
    const t = p * life;
    for (const s of bits) {
      const px = x + s.vx * t, py = y + s.vy * t + 0.5 * grav * t * t;
      c.save(); c.translate(px, py); c.rotate(s.rot + s.spin * t); c.globalAlpha = 1 - p;
      c.beginPath(); c.moveTo(0, -s.sz); c.lineTo(s.sz * 0.8, s.sz * 0.6); c.lineTo(-s.sz * 0.8, s.sz * 0.6); c.closePath();
      c.fillStyle = s.col; c.fill(); c.restore();
    }
  });
}
/* a comic cloud of a few round bumps that drifts and shrinks away */
function cloud(x, y, { size = 13, vx = 0, vy = -10, life = 0.8 } = {}) {
  const bumps = Array.from({ length: 5 }, (_, i) => ({ dx: (i - 2) * size * 0.55 + rnd(-3, 3), dy: rnd(-size * 0.35, size * 0.2), r: size * rnd(0.55, 0.85) }));
  layer.add(life, (c, p) => {
    const t = p * life, k = p < 0.25 ? ease.back(p / 0.25) : 1 - (p - 0.25) / 0.75 * 0.85;
    c.globalAlpha = 1 - p * 0.8; c.lineWidth = 2; c.strokeStyle = PAL.ink; c.fillStyle = PAL.paper;
    const ox = x + vx * t, oy = y + vy * t;
    c.beginPath(); for (const b of bumps) { c.moveTo(ox + b.dx + b.r * k, oy + b.dy); c.arc(ox + b.dx, oy + b.dy, b.r * k, 0, TAU); } c.stroke();
    c.beginPath(); for (const b of bumps) { c.moveTo(ox + b.dx + b.r * k, oy + b.dy); c.arc(ox + b.dx, oy + b.dy, b.r * k, 0, TAU); } c.fill();
  });
}
/* a rising, widening ring of smoke */
function ring(x, y, { r = 20, vx = 0, vy = -45, life = 1 } = {}) {
  layer.add(life, (c, p) => {
    const t = p * life, rr = r * (0.6 + ease.out(p) * 0.8);
    c.globalAlpha = (1 - p) * 0.9; c.lineWidth = 6 * (1 - p) + 1.5; c.strokeStyle = PAL.ink;
    c.beginPath(); c.ellipse(x + vx * t, y + vy * t, rr, rr * 0.45, 0, 0, TAU); c.stroke();
    c.lineWidth = Math.max(0.5, 6 * (1 - p) - 2.5); c.strokeStyle = PAL.paper; c.stroke();
  });
}
/* a sound word that slams in, sits for a moment and floats away */
function word(text, x, y, { size = 64, rot = -0.12, life = 1 } = {}) {
  layer.add(life, (c, p) => {
    const s = p < 0.18 ? 1.6 - 0.6 * ease.back(p / 0.18) : 1, drift = p > 0.6 ? (p - 0.6) * 40 : 0;
    c.save(); c.translate(x, y - drift); c.rotate(rot); c.scale(s, s); c.globalAlpha = p > 0.7 ? 1 - (p - 0.7) / 0.3 : 1;
    c.font = `900 ${size}px "Yu Gothic","Hiragino Sans","Noto Sans JP","Meiryo",system-ui,sans-serif`;
    c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round';
    c.lineWidth = size * 0.16; c.strokeStyle = PAL.ink; c.strokeText(text, 0, 0);
    c.lineWidth = size * 0.07; c.strokeStyle = PAL.paper; c.strokeText(text, 0, 0);
    c.fillStyle = PAL.accent; c.fillText(text, 0, 0);
    c.restore();
  });
}

/* ---------- buttons: squash while pressed, bounce on release; main buttons get the impact ---------- */
document.head.append(Object.assign(document.createElement('style'), { textContent: '.fx-inv{filter:invert(1) hue-rotate(180deg)}' }));
const MAIN = '.act.main, a.button, button.button';
const PRESSABLE = 'button, a.button, a.ghost, [data-fx]';
const moving = new Map();
let looping = false, prev = 0;
function springsOf(el) {
  let q = moving.get(el);
  if (!q) {
    const main = el.matches(MAIN);
    q = { y: new Spring(1, 520, 15), pop: new Spring(1, 300, 12), tilt: new Spring(0, 260, 10), low: main ? 0.62 : 0.82, wide: main ? 0.24 : 0.3, seq: 0 };
    moving.set(el, q); el.style.transition = 'none';
  }
  if (!looping) { looping = true; prev = performance.now(); requestAnimationFrame(tick); }
  return q;
}
function tick(ms) {
  const dt = Math.min(0.1, Math.max(0, (ms - prev) / 1000)); prev = ms;
  for (const [el, q] of moving) {
    const y = q.y.step(dt), p = q.pop.step(dt), r = q.tilt.step(dt);
    if (q.y.to === 1 && q.y.still && q.pop.still && Math.abs(r) < 0.02) { el.style.transform = ''; el.style.transition = ''; moving.delete(el); continue; }
    el.style.transform = `rotate(${r}deg) scale(${(1 + (1 - y) * q.wide) * p}, ${y * p})`;
  }
  if (moving.size) requestAnimationFrame(tick); else looping = false;
}
const pressable = (e) => { const el = e.target.closest?.(PRESSABLE); return el && !el.disabled && !el.closest('[data-nofx]') ? el : null; };

addEventListener('pointerdown', (e) => {
  const el = pressable(e); if (!el || calm() || e.button > 0) return;
  const q = springsOf(el); q.y.to = q.low;
  if (el.matches(MAIN)) { const b = page(el); ticks(b.x, b.t - 4, { n: 3, gap: 4, len: 12, fan: 0.45, life: 0.3 }); wobble(b.l - 6, b.y, { side: -1, r: 10, life: 0.3 }); wobble(b.l + b.w + 6, b.y, { side: 1, r: 10, life: 0.3 }); }
}, true);
const letGo = () => { for (const q of moving.values()) q.y.to = 1; };
addEventListener('pointerup', letGo, true); addEventListener('pointercancel', letGo, true);
addEventListener('pointerleave', (e) => { const q = moving.get(e.target); if (q) q.y.to = 1; }, true);

/* click (also Enter and Space): the main buttons get the impact, the rest a hop and three marks */
addEventListener('click', (e) => {
  const el = pressable(e); if (!el || calm()) return;
  if (el.matches(MAIN)) return impact(el);
  const q = springsOf(el); q.y.to = 1; q.y.x = Math.min(q.y.x, 0.86); q.y.v += 3;
  const b = page(el); ticks(b.l + b.w - 4, b.t + 2, { dir: -1.05, n: 3, gap: 4, len: 12, fan: 0.36, life: 0.45 });
}, true);

function impact(el) {
  const q = springsOf(el), b = page(el), n = ++q.seq;
  q.y.to = 1; q.y.x = Math.min(q.y.x, 0.6); q.pop.x = 1.2; q.tilt.x = -4;
  el.classList.add('fx-inv'); setTimeout(() => el.classList.remove('fx-inv'), 190);
  burst(el, { spikes: 17, reach: 72, life: 0.46 });
  shards(b.x, b.y, { n: 10, speed: 240, size: 8, life: 0.9 });
  for (const [dx, dy] of [[-1, -0.5], [1, -1], [-1, 0.9], [1, 1]]) cloud(b.x + dx * (b.w / 2 + 6), b.y + dy * 22, { size: rnd(11, 15), vx: dx * 42, vy: dy * 28 - 6, life: rnd(0.7, 1) });
  word('ドン!', b.x + 8, b.t - 46, { size: Math.min(64, Math.max(40, b.w * 0.42)), life: 1 });
  setTimeout(() => {
    if (n !== q.seq) return;
    q.y.x = 1.18; wobble(b.l - 8, b.y, { side: -1 }); wobble(b.l + b.w + 8, b.y, { side: 1 });
    ring(b.x + 6, b.y - 40, { r: 24, vx: 22, vy: -48, life: 1.15 });
    setTimeout(() => ring(b.x + 46, b.y - 44, { r: 14, vx: 32, vy: -36, life: 1 }), 90);
  }, 200);
}

/* ---------- <trashy-model-slider> ---------- */
const SLIDER_CSS = `
:host{display:block;width:var(--fx-slider-width,auto);max-width:100%;box-sizing:border-box;--bw:var(--fx-bw,2px);--ink:var(--fx-ink,${PAL.ink});--card:var(--fx-card,${PAL.paper});--pri:var(--fx-pri,${PAL.accent});--acc:var(--fx-acc,${PAL.deep});-webkit-tap-highlight-color:transparent;touch-action:pan-y}
.sl{position:relative;height:46px;margin:0 12px;cursor:pointer}
.trk{position:absolute;left:-12px;right:-12px;bottom:12px;height:8px;border:var(--bw) solid var(--ink);border-radius:8px;background:var(--card);box-sizing:border-box;overflow:hidden}
.fill{position:absolute;inset:0 auto 0 0;width:calc(12px + var(--t,0) * (100% - 24px));background:var(--pri)}
.th{position:absolute;left:calc(var(--t,0) * 100%);bottom:4px;width:24px;height:24px;margin-left:-12px;border:var(--bw) solid var(--ink);border-radius:50%;background:var(--card);box-sizing:border-box;transform:scale(var(--sx,1),var(--sy,1));transform-origin:50% 100%}
.bub{position:absolute;left:calc(var(--t,0) * 100%);top:-12px;transform:translateX(-50%) scale(var(--bs,1));transform-origin:50% 100%;padding:2px 7px;border:var(--bw) solid var(--ink);border-radius:7px;background:var(--card);color:var(--ink);font:500 12px/16px "JetBrains Mono",ui-monospace,Consolas,monospace;white-space:nowrap;pointer-events:none}
.bub::after{content:"";position:absolute;left:50%;top:100%;margin-left:-6px;border:6px solid transparent;border-top-color:var(--ink);border-bottom:0}
input{position:absolute;inset:0;width:100%;height:100%;margin:0;opacity:0;pointer-events:none}
input:focus-visible~.th{outline:3px solid var(--acc);outline-offset:3px}`;
class ModelSlider extends HTMLElement {
  static get observedAttributes() { return ['min', 'max', 'step', 'value', 'label', 'names']; }
  constructor() {
    super();
    const root = this.attachShadow({ mode: 'open' });
    root.innerHTML = `<style>${SLIDER_CSS}</style><div class="sl" part="slider"><div class="trk"><i class="fill"></i></div><input type="range"><span class="th"></span><span class="bub"></span></div>`;
    this.box = root.querySelector('.sl'); this.r = root.querySelector('input'); this.th = root.querySelector('.th'); this.bub = root.querySelector('.bub');
    this.t = new Spring(0, 700, 38); this.sx = new Spring(1, 520, 14); this.bs = new Spring(1, 420, 13);
    this.raf = 0; this.prev = 0; this.drag = null;
    /* the keyboard (and screen readers) use the native input; its events are passed on from the slider itself */
    this.r.addEventListener('input', (e) => { e.stopPropagation(); this.settle(true); this.emit('input'); });
    this.r.addEventListener('change', (e) => { e.stopPropagation(); this.emit('change'); });
    this.box.addEventListener('pointerdown', (e) => this.down(e));
  }
  connectedCallback() { for (const a of ['min', 'max', 'step']) if (this.hasAttribute(a)) this.r.setAttribute(a, this.getAttribute(a)); if (this.hasAttribute('value')) this.r.value = this.getAttribute('value'); this.settle(false); }
  attributeChangedCallback(n, o, v) {
    if (n === 'label') this.r.setAttribute('aria-label', v || '');
    else if (n === 'names') this.label();
    else { if (n === 'value') this.r.value = v; else this.r.setAttribute(n, v); this.settle(this.isConnected && o != null); }
  }
  get value() { return this.r.value; }
  set value(v) { this.r.value = v; this.settle(true); }
  get names() { return (this.getAttribute('names') || '').split('|'); }
  get min() { return +this.r.min || 0; }
  get max() { return +this.r.max || 100; }
  stopT() { return (+this.r.value - this.min) / ((this.max - this.min) || 1); }
  label() { const name = this.names[+this.r.value - this.min] || this.r.value; if (this.bub.textContent !== name) this.bub.textContent = name; this.r.setAttribute('aria-valuetext', name); }
  emit(type) { this.dispatchEvent(new Event(type, { bubbles: true })); }
  /* move the thumb to the current stop; with `glide` on springs, otherwise at once */
  settle(glide) {
    const before = this.bub.textContent;
    this.label(); this.t.to = this.stopT();
    if (!glide || calm()) { this.t.x = this.t.to; this.t.v = 0; this.paint(); return; }
    if (before && before !== this.bub.textContent) this.land();
    this.run();
  }
  /* landing on a new stop: the thumb squashes, the bubble pops, three marks fly up */
  land() {
    this.sx.x = 1.35; this.sx.v = 0; this.bs.x = 1.28; this.bs.v = 0;
    if (calm()) return;
    const b = this.bub.getBoundingClientRect();
    ticks(b.left + b.width / 2 + scrollX, b.top + scrollY - 2, { n: 3, gap: 3, len: 9, fan: 0.55, life: 0.35, col: getComputedStyle(this).getPropertyValue('--fx-ink').trim() || PAL.ink, w: 2 });
  }
  down(e) {
    if (e.button > 0) return;
    e.preventDefault(); this.r.focus({ preventScroll: true, focusVisible: false });   /* the ring is for keyboard use */
    const start = this.r.value, move = (ev) => {
      const b = this.box.getBoundingClientRect(), f = Math.max(0, Math.min(1, (ev.clientX - b.left) / (b.width || 1)));
      const steps = Math.round(f * (this.max - this.min) / (+this.r.step || 1)), v = this.min + steps * (+this.r.step || 1);
      this.t.to = f; if (calm()) this.t.x = f;
      if (String(v) !== this.r.value) { this.r.value = v; const was = this.bub.textContent; this.label(); if (was !== this.bub.textContent) this.land(); this.emit('input'); }
      this.run();
    };
    const up = () => {
      this.box.removeEventListener('pointermove', move); this.box.removeEventListener('pointerup', up); this.box.removeEventListener('pointercancel', up);
      this.box.classList.remove('drag'); this.settle(true);
      if (this.r.value !== start) this.emit('change');
    };
    this.box.setPointerCapture(e.pointerId); this.box.classList.add('drag');
    this.box.addEventListener('pointermove', move); this.box.addEventListener('pointerup', up); this.box.addEventListener('pointercancel', up);
    move(e);
  }
  run() { if (!this.raf) { this.prev = performance.now(); this.raf = requestAnimationFrame((ms) => this.frame(ms)); } }
  frame(ms) {
    const dt = Math.min(0.1, Math.max(0, (ms - this.prev) / 1000)); this.prev = ms;
    this.t.step(dt); this.sx.step(dt); this.bs.step(dt); this.paint();
    this.raf = (this.t.still && this.sx.still && this.bs.still) ? 0 : requestAnimationFrame((m) => this.frame(m));
  }
  paint() {
    const s = this.box.style, sq = this.sx.x;
    s.setProperty('--t', Math.max(0, Math.min(1, this.t.x)).toFixed(4));
    s.setProperty('--sx', sq.toFixed(3)); s.setProperty('--sy', (1 / Math.max(0.5, sq)).toFixed(3)); s.setProperty('--bs', this.bs.x.toFixed(3));
  }
}
customElements.define('trashy-model-slider', ModelSlider);

window.TrashyFX = { Spring, ticks, wobble, burst, shards, cloud, ring, word, impact, calm };
})();
