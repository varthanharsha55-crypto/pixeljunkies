// The opening. Coloured pixels fly in from all over the screen and build the name. They wait, with a ripple now and then, until the page is ready.
// Then everything breaks into pixels again: the dark screen falls away in squares, and the pixels of the name fly up into the small name at the top.
// It draws in its own thread (a worker), so it stays smooth while the page behind it is being built. Where that is not possible, the page calls play() itself.
const HUES = ['#5c14ff', '#ff9df2', '#ffc400', '#ff5638', '#35d6a8', '#20b4e8'], INK = '#130a4d', CREAM = '#fff8e6', TAU = Math.PI * 2;
const clamp = (x) => Math.min(1, Math.max(0, x)), mix = (a, b, k) => a + (b - a) * k, soft = (x) => x * x * (3 - 2 * x), rgb = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
const ramp = (a, b) => Array.from({ length: 9 }, (_, i) => { const p = rgb(a), q = rgb(b); return `rgb(${p.map((v, j) => Math.round(mix(v, q[j], i / 8))).join()})`; });
const noise = (i, n) => { const x = Math.sin(i * 127.1 + n * 311.7) * 43758.5453; return x - Math.floor(x); };

export function play(canvas, o, tell) {
  const c = canvas.getContext('2d'), frame = (f) => (self.requestAnimationFrame ? self.requestAnimationFrame(f) : setTimeout(() => f(performance.now()), 16)), toCream = HUES.map((h) => ramp(h, CREAM));
  let W, H, k, unit, tall, bits, words, tiles, built = 0, t = 0, last = 0, out = -1, goal = null, toGoal, told = 0, over = false;
  function size(w, h, dpr) {
    k = Math.min(dpr, 2, Math.sqrt(3.6e6 / (w * h))); W = canvas.width = Math.round(w * k); H = canvas.height = Math.round(h * k); tall = w / h < 0.95;
    // where the letters stand: one line, or two on an upright screen
    const cell = tall ? 10 : 100 / 14, all = o.letters.at(-1).x + o.letters.at(-1).w, cut = o.letters[o.split].x, line2 = all - cut, line1 = o.letters[o.split - 1].x + o.letters[o.split - 1].w; unit = tall ? (W * 0.86) / line2 : Math.min(W * 0.84, 1180 * k) / all;
    const ox = (W - (tall ? line2 : all) * unit) / 2, oy = H / 2 - (tall ? 112 : 50) * unit; bits = []; words = []; let n = 0;
    o.letters.forEach((l, li) => {
      const low = tall && li >= o.split, lx = ox + (low ? l.x - cut : l.x + (tall ? (line2 - line1) / 2 : 0)) * unit, ly = oy + (low ? 124 * unit : 0), paths = l.d.map((d) => new Path2D(d)), word = { x: lx, y: ly, paths, full: 0 }; words.push(word);
      for (let y = cell / 2; y < 100; y += cell) for (let x = cell / 2; x < l.w + cell / 2; x += cell) {
        const hit = [[-1, -1], [1, -1], [-1, 1], [1, 1]].filter(([a, b]) => paths.some((p) => c.isPointInPath(p, x + a * cell * 0.25, y + b * cell * 0.25, 'evenodd'))).length; if (hit < 2) continue; const i = n++, r = (j) => noise(i + 1, j), part = (l.x + x) / all;
        const b = { li, hx: lx + x * unit, hy: ly + y * unit, gx: l.x + x, gy: y, part, s: cell * unit, x0: mix(-0.06, 1.06, r(1)) * W, y0: mix(-0.1, 1.1, r(2)) * H, s0: cell * unit * mix(1, 3.4, r(3) ** 2), hue: Math.floor(r(4) * HUES.length), wait: 0.16 + part * 0.5 + r(5) * 0.22, dur: 0.72 + r(6) * 0.22, bend: (r(7) - 0.5) * Math.min(W, H) * 0.5, r: r(8), a: r(9) * TAU, far: r(10) };
        word.full = Math.max(word.full, b.wait + b.dur); bits.push(b);
      }
    });
    bits.cell = cell; bits.all = all; bits.sort((a, b) => a.hue - b.hue); built = Math.max(...words.map((q) => q.full));
    const g = Math.ceil(Math.max(W, H) / (tall ? 17 : 27)), far = Math.hypot(W, H) / 2; tiles = []; for (let y = 0, j = 0; y < H; y += g, j++) for (let x = 0, i = 0; x < W; x += g, i++) { const r = noise(i + 1, j + 50); tiles.push({ x, y, g, wait: 0.04 + (Math.hypot(x + g / 2 - W / 2, y + g / 2 - H / 2) / far) * 0.34 + r * 0.16, hue: noise(i + 9, j + 90) < 0.16 ? HUES[Math.floor(r * 6)] : INK }); }
  }
  const box = (x, y, s) => c.fillRect(Math.round(x - s / 2), Math.round(y - s / 2), Math.ceil(s), Math.ceil(s));

  function ground() {
    if (out < 0) { c.fillStyle = INK; c.fillRect(0, 0, W, H); return; }
    c.clearRect(0, 0, W, H); for (const q of tiles) { const u = clamp((out - q.wait) / 0.34); if (u >= 1) continue; const s = q.g * (1 - u * u * u); c.fillStyle = u > 0 ? q.hue : INK; c.fillRect(Math.round(q.x + (q.g - s) / 2), Math.round(q.y + (q.g - s) / 2 + u * u * q.g * 0.5), Math.ceil(s), Math.ceil(s)); }
  }
  function name() {
    const ripple = t > built + 0.25 ? ((t - built - 0.25) % 1.7) / 1.1 * 1.3 - 0.15 : -9;
    for (const w of words) { w.a = o.calm ? 1 : clamp((t - w.full + 0.06) / 0.16); if (!w.a) continue; c.setTransform(unit, 0, 0, unit, w.x, w.y); c.globalAlpha = w.a; c.fillStyle = CREAM; for (const p of w.paths) c.fill(p, 'evenodd'); } c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; if (o.calm) return;
    for (const b of bits) {
      if (words[b.li].a >= 1) {   // the ripple: some pixels jump out of the letters and drop back
        const d = Math.abs(b.part - ripple - (b.r - 0.5) * 0.05); if (d > 0.075 || b.far < 0.35) continue; const q = soft(1 - d / 0.075); c.fillStyle = INK; box(b.hx, b.hy, b.s + 1); c.fillStyle = toCream[b.hue][Math.round(8 * (1 - q))]; box(b.hx + Math.cos(b.a) * q * b.s * 1.4, b.hy - q * b.s * (1 + b.r * 4), b.s * (1 + q * 0.25)); continue;
      }
      const u = clamp((t - b.wait) / b.dur), e = u < 0.5 ? 4 * u * u * u : 1 - (2 - 2 * u) ** 3 / 2, show = clamp(t * 5 - b.r * 1.1), sx = b.x0 + Math.cos(b.a + t * 1.3) * b.s * 3, sy = b.y0 + Math.sin(b.a + t * 1.1) * b.s * 3, dx = b.hx - sx, dy = b.hy - sy, l = Math.hypot(dx, dy) || 1, arc = Math.sin(e * Math.PI) * b.bend * Math.min(1, l / (W * 0.3)), land = clamp((u - 0.8) / 0.2);
      c.fillStyle = toCream[b.hue][Math.round(land * 8)]; box(sx + dx * e - (dy / l) * arc, sy + dy * e + (dx / l) * arc, Math.max(1, mix(b.s0, b.s, e) * soft(show) * (1 + Math.sin(land * Math.PI) * 0.35)));
    }
  }
  function leave() {   // from the big letters, out in all directions, and into the small name at the top
    const g = (goal.w * k) / bits.all, fade = 1 - clamp((out - 1.06) / 0.14); c.globalAlpha = fade;
    for (const b of bits) {
      const u = clamp((out - b.r * 0.1) / (0.72 + b.far * 0.24)), e = 1 - (1 - u) ** 2.4, push = Math.min(W, H) * mix(0.25, 1.05, b.far), cx = b.hx + Math.cos(b.a) * push * 1.25, cy = b.hy + Math.sin(b.a) * push, tx = goal.x * k + b.gx * g, ty = goal.y * k + b.gy * g, i = 1 - e, s = mix(b.s * (1 + Math.sin(Math.min(1, u * 2.4) * Math.PI) * 1.3 * b.r), bits.cell * g, e);
      c.fillStyle = u < 0.12 ? toCream[b.hue][Math.round((1 - u / 0.12) * 8)] : toGoal[b.hue][Math.round(clamp((u - 0.72) / 0.28) * 8)]; box(i * i * b.hx + 2 * i * e * cx + e * e * tx, i * i * b.hy + 2 * i * e * cy + e * e * ty, Math.max(1, s));
    }
    c.globalAlpha = 1;
  }
  function tick(now) {
    if (over) return; const dt = last ? Math.min(0.045, (now - last) / 1000) : 0; last = now; t += dt; if (out >= 0) out += dt;
    ground(); if (out < 0) name(); else leave();
    if (!told) { told = 1; tell('on'); } if (told === 1 && (o.calm || t > built + 0.3)) { told = 2; tell('set'); } if (told === 2 && out > 1.0) { told = 3; tell('landed'); } if (out > 1.22) { over = true; c.clearRect(0, 0, W, H); tell('done'); return; } frame(tick);
  }
  size(o.w, o.h, o.dpr); frame(tick);
  return { size: (q) => { if (out < 0) size(q.w, q.h, q.dpr); }, go: (q) => { if (out >= 0) return; goal = q; toGoal = HUES.map((h) => ramp(h, q.color)); out = 0; } };
}

// In the worker: the page sends the canvas first, then a new size or the sign to leave
if (typeof document === 'undefined') { let show; self.onmessage = ({ data: q }) => { if (q.canvas) show = play(q.canvas, q, (m) => self.postMessage(m)); else if (q.go) show?.go(q.go); else show?.size(q); }; self.postMessage('hello'); }
