// The map lines behind Services, like the ones behind the menu. They move slowly and stay still with reduced motion.
const calm = matchMedia('(prefers-reduced-motion: reduce)'), $ = (s) => document.querySelector(s);
const LINES = ['#ffffff26', '#ff9df2b8'];   // on blue: thin lines, bold lines
// Services itself, and the curved edge at the top of the next section, where the lines run on
const ZONES = [['.serv', false], ['.who', true]].map(([q, only]) => { const el = $(q), box = document.createElement('div'), cv = document.createElement('canvas'), e = el.querySelector('.cut'); box.className = 'flow'; box.setAttribute('aria-hidden', 'true'); box.append(cv); e.after(box); return { el, box, cv, c: cv.getContext('2d'), edge: e, only }; });

let W = 0, H = 0, k = 1, top = -1, last = 0, dirty = true;
function measure() {
  W = document.documentElement.clientWidth; H = innerHeight; const d = devicePixelRatio || 1; k = d >= 2 ? 1 : d;
  for (const z of ZONES) {
    const b = z.box.getBoundingClientRect(), s = z.el.getBoundingClientRect(), p = z.edge.querySelector('path'), m = p.getScreenCTM(); z.y = b.top + scrollY; z.h = z.only ? z.edge.getBoundingClientRect().height : b.height; z.sy = s.top + scrollY; z.sh = s.height;
    z.path = new Path2D(); z.path.addPath(new Path2D(p.getAttribute('d')), new DOMMatrix([m.a, m.b, m.c, m.d, m.e, m.f + scrollY])); if (!z.only) z.path.rect(0, z.sy, W, z.sh);
  }
  dirty = true;
}
// The height lines of a slow, endless landscape, in pixel steps
const LEVELS = [-1.15, -0.85, -0.55, -0.25, 0.05, 0.35, 0.65, 0.95, 1.25];
function lines(t, y0, h) {
  const G = 14, nx = Math.ceil(W / G) + 1, j0 = Math.floor(y0 / G), ny = Math.ceil(h / G) + 2, f = new Float32Array(nx * ny), s = 2.3 / Math.min(1250, Math.max(620, W)), thin = new Path2D(), bold = new Path2D();
  for (let j = 0; j < ny; j++) { const Y = (j + j0) * G * s; for (let i = 0; i < nx; i++) { const X = i * G * s, u = X + 0.5 * Math.sin(Y * 1.1 + t * 0.07), v = Y - t * 0.05 + 0.55 * Math.sin(X * 1.3 - t * 0.05); f[j * nx + i] = Math.sin(u * 2.1) * Math.cos(v * 1.7) + 0.55 * Math.sin(u * 1.2 + v * 2.3 + 1.7) + 0.3 * Math.cos(u * 3.4 - v * 1.1); } }
  LEVELS.forEach((l, n) => { const p = n % 3 === 1 ? bold : thin; for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx; i++) { const a = f[j * nx + i] > l, x = i * G, y = (j + j0) * G; if (i + 1 < nx && a !== f[j * nx + i + 1] > l) { p.moveTo(x + G, y); p.lineTo(x + G, y + G); } if (a !== f[(j + 1) * nx + i] > l) { p.moveTo(x, y + G); p.lineTo(x + G, y + G); } } });
  return [thin, bold];
}
// Two screens' worth is drawn at a time and moves with the page, so scrolling stays smooth
function paint(now) {
  const t = calm.matches ? 4 : now / 1000, h = H * 2; let L;
  for (const z of ZONES) {
    const near = z.y < top + h && z.y + z.h > top; z.cv.style.display = near ? '' : 'none'; if (!near) continue;
    const a = Math.max(top, Math.floor(z.y)), b = Math.min(top + h, Math.ceil(z.y + z.h)), w = Math.round(W * k), hh = Math.round((b - a) * k), c = z.c; if (z.cv.width !== w || z.cv.height !== hh) { z.cv.width = w; z.cv.height = hh; z.cv.style.width = W + 'px'; z.cv.style.height = b - a + 'px'; } z.cv.style.top = a - z.y + 'px';
    c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, w, hh); c.setTransform(k, 0, 0, k, 0, -a * k); c.lineCap = 'square'; c.save(); c.clip(z.path);
    (L ||= lines(t, top, h)).forEach((p, i) => { c.lineWidth = 2 + i; c.strokeStyle = LINES[i]; c.stroke(p); }); c.restore();
  }
}
function tick(now) {
  requestAnimationFrame(tick); if (!H) return; const move = top < 0 || (top > 0 && scrollY < top + H * 0.08) || scrollY > top + H * 0.92; if (move) top = Math.max(0, Math.floor((scrollY - H / 2) / 56) * 56);
  if (!move && !dirty && (calm.matches || now - last < 62)) return; last = now; dirty = false; paint(now);   // about 16 steps a second is plenty
}
new ResizeObserver(measure).observe(document.body); addEventListener('resize', measure); document.fonts.ready.then(measure); measure(); requestAnimationFrame(tick);
