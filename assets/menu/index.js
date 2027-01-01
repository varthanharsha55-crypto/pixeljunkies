// The open menu: a lamp lights up the word under the cursor (or the finger), and the word shows its funny name.
import { Stage } from './stage.js';
import { Word } from './words.js';
import { Light } from './light.js';
import { torch } from './torch.js';

const one = (x) => Math.min(1, Math.max(0, x)), soft = (x) => 1 - (1 - one(x)) ** 3, calm = matchMedia('(prefers-reduced-motion: reduce)'), add = (nav, name, before) => { const c = document.createElement('canvas'); c.className = name; c.setAttribute('aria-hidden', 'true'); before ? nav.prepend(c) : nav.append(c); return c; };
export function litMenu(nav, MAKE = { torch }, first = 'torch') {
  const links = [...nav.querySelectorAll('li a[data-lit]')], lines = add(nav, 'lines', true), light = new Light(add(nav, 'beam', true), lines), words = links.map((a) => new Word(a)), ready = {};
  let st = null, lamp = null, kind = '', w = 0, h = 0, dpr = 0, tall = false, rows = [], open = false, T = 0, last = 0, raf = 0, pointer = null, held = -1, ax = 0, ay = 0, vx = 0, vy = 0, start = 0;
  try { st = new Stage(add(nav, 'lamp')); } catch { /* no graphics chip: the light works without the torch */ }

  function size(again) {
    if (!again && w === nav.clientWidth && h === nav.clientHeight && dpr === devicePixelRatio) return; w = nav.clientWidth; h = nav.clientHeight; dpr = devicePixelRatio; tall = w < 761 || w / h < 0.9; nav.classList.toggle('tall', tall); light.size(w, h);
    const b = nav.getBoundingClientRect(), pad = links[0].getBoundingClientRect().left - b.left; words.forEach((o) => o.measure(tall ? w - pad * 2 : w * 0.5)); rows = links.map((a, i) => { const r = a.getBoundingClientRect(); return { x: r.left - b.left, y: r.top - b.top + r.height / 2, h: r.height, name: Math.min(words[i].end.w, w * 0.6) }; });
    if (st && lamp) { st.size(w, h, ...lamp.region(w, h, tall)); lamp.place(st, tall); }
  }
  function goal(t) {                                          // where the light goes: the row under the cursor or the finger, else the cursor itself, else it walks along the words
    let i = held; if (i < 0 && pointer && (pointer.x < w * 0.62 || tall)) i = rows.findIndex((r) => Math.abs(pointer.y - r.y) < r.h / 2);
    if (i < 0 && !pointer) i = calm.matches ? start : (start + Math.floor(Math.max(0, t - 1) / 2.3)) % rows.length;
    if (i >= 0) { const r = rows[i], cx = r.x + r.name * 0.47; return [i, pointer && !tall ? cx + Math.max(-90, Math.min(90, (pointer.x - cx) * 0.25)) : cx, r.y]; }
    return [-1, Math.min(pointer.x, w * 0.5), pointer.y];
  }
  function step(dt) {
    T += dt; const still = calm.matches, t = T, [row, gx, gy] = goal(t);
    if (still) { ax = gx; ay = gy; } else { const n = Math.ceil(dt / 0.009) || 1, e = dt / n; for (let i = 0; i < n; i++) { vx += ((gx - ax) * 120 - vx * 17) * e; vy += ((gy - ay) * 120 - vy * 17) * e; ax += vx * e; ay += vy * e; } }
    const enter = still ? 1 : soft(t / 0.55), click = still ? 1 : soft((t - 0.26) / 0.1), on = still ? 1 : t < 0.3 ? 0 : t < 0.36 ? 0.8 : t < 0.42 ? 0.15 : t < 0.5 ? 0.9 : t < 0.54 ? 0.4 : 1, lit = on > 0.5 && row >= 0 && Math.abs(ay - rows[row].y) < rows[row].h * 0.5 ? row : -1;
    words.forEach((o, i) => { o.want = i === lit ? 1 : 0; o.step(dt, still); }); const wide = rows[0].h * (tall ? 1.5 : 1.55);
    if (lamp && st) { lamp.move({ ax, ay, t, dt, on, enter, click, row, calm: still }); light.beam(st.rim(lamp.lamp, lamp.radius), ax, ay, wide, on, t); st.draw(); } else light.spot(ax, ay, w * (tall ? 0.62 : 0.3), wide * 0.9, on, t);
  }
  function tick(now) { if (!open) { raf = 0; return; } raf = requestAnimationFrame(tick); step(Math.min(0.05, (now - last) / 1000)); last = now; }
  function begin() { T = 0; pointer = null; held = -1; vx = vy = 0; size(); ax = w * 0.3; ay = h * 1.05; words.forEach((o) => { o.p = o.want = 0; o.draw(); }); light.clear(); last = performance.now(); if (calm.matches) step(0); if (!raf) raf = requestAnimationFrame(tick); }
  function use(name) { if (st && lamp) st.scene.remove(lamp.obj); lamp = null; kind = name; if (st && MAKE[name]) { lamp = ready[name] ??= MAKE[name](st); st.scene.add(lamp.obj); size(true); lamp.move({ ax: w * 0.3, ay: h * 0.3, t: 0, dt: 0, on: 1, enter: 1, click: 1, row: 0, calm: true }); st.draw(); } else size(true); if (open) begin(); }

  nav.addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse') pointer = { x: e.clientX, y: e.clientY }; }, { passive: true });
  nav.addEventListener('touchmove', (e) => { const y = e.touches[0].clientY; held = rows.findIndex((r) => Math.abs(y - r.y) < r.h / 2); }, { passive: true });
  links.forEach((a, i) => { a.addEventListener('focus', () => { if (a.matches(':focus-visible')) held = i; }); a.addEventListener('blur', () => { held = -1; }); a.addEventListener('pointerdown', (e) => { if (e.pointerType !== 'mouse') held = i; }); });
  let wait = 0; addEventListener('resize', () => { clearTimeout(wait); wait = setTimeout(() => { if (open) { size(); if (calm.matches) step(0); } }, 80); });
  if (first) use(first);
  return {
    start(i = 0) { start = i; open = true; begin(); }, stop() { open = false; }, use, step,
    pick: (a) => { const i = links.indexOf(a); if (i < 0) return 0; held = i; return calm.matches || words[i].p > 0.85 ? 0 : 750; },   // how long to wait, so the light can reach the word that was tapped
    set(o) { if ('pointer' in o) pointer = o.pointer; if ('held' in o) held = o.held; }, get T() { return T; }, words,
  };
}
