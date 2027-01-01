// The four step pictures. Each one rests as a sharp picture. Point at it and it turns into pixels that burst
// apart and dodge the cursor. Move away and every pixel flies home, from the bottom row up, then the picture is back.
import { mosaic } from './mosaic.js';                         // the colours of each picture on a 32 by 32 grid, '...' is empty
const N = 32, ROOM = 0.55;                                    // ROOM: free space around the picture, as a share of its size
const still = matchMedia('(prefers-reduced-motion: reduce)');

export function shatter(box, name) {
  const img = box.querySelector('img'), canvas = box.querySelector('canvas'), c = canvas.getContext('2d'), bits = [], map = mosaic[name];
  let S = 0, u = 1, pad = 0, k = 1, broken = false, awake = false, last = 0, heal = 0, clean = 0, since = 0, mx = 0, my = 0;

  // Some neighbouring pixels join into bigger ones, so the pieces have different sizes
  const at = (x, y) => map.substr((y * N + x) * 3, 3), add = (x, y, w, color) => bits.push({ gx: x, gy: y, w, color, x: 0, y: 0, vx: 0, vy: 0, seed: Math.random() * 6.28, wait: 0 });
  for (let y = 0; y < N; y += 2) for (let x = 0; x < N; x += 2) {
    const four = [[x, y], [x + 1, y], [x, y + 1], [x + 1, y + 1]].map(([a, b]) => [a, b, at(a, b)]).filter((q) => q[2] !== '...');
    if (four.length === 4 && Math.random() < 0.4) add(x, y, 2, '#' + [0, 1, 2].map((i) => Math.round(four.reduce((s, q) => s + parseInt(q[2][i], 16), 0) / 4).toString(16)).join(''));
    else for (const [a, b, color] of four) add(a, b, 1, '#' + color);
  }

  const wipe = () => c.clearRect(0, 0, canvas.width, canvas.height);
  const draw = () => { wipe(); for (const q of bits) { const w = Math.ceil(q.w * u); c.fillStyle = q.color; c.fillRect(Math.round(q.x), Math.round(q.y), w, w); } };
  const whole = () => { img.style.opacity = 1; clearTimeout(clean); clean = setTimeout(wipe, 260); };   // the sharp picture fades back in over the pixels
  function size() {
    const w = box.clientWidth; if (!w) return;
    k = Math.min(devicePixelRatio || 1, 2); S = Math.round(w * k); u = S / N; pad = Math.round(S * ROOM);
    canvas.width = canvas.height = S + pad * 2; canvas.style.width = canvas.style.height = canvas.width / k + 'px'; canvas.style.left = canvas.style.top = -pad / k + 'px';
    broken = false; img.style.opacity = 1; for (const q of bits) { q.hx = pad + q.gx * u; q.hy = pad + q.gy * u; q.x = q.hx; q.y = q.hy; q.vx = q.vy = 0; }
  }

  function step(now) {
    const dt = Math.min(0.03, (now - last) / 1000 || 0.016), max = canvas.width; last = now; let busy = broken;
    for (const q of bits) {
      if (broken) {
        const dx = q.x - mx, dy = q.y - my, d = Math.hypot(dx, dy) || 1, near = S * 0.32, drag = Math.exp(-3.4 * dt);
        if (d < near) { const push = (1 - d / near) * S * 9 * dt; q.vx += (dx / d) * push; q.vy += (dy / d) * push; }
        q.vx = q.vx * drag + Math.sin(now / 520 + q.seed) * S * 0.22 * dt; q.vy = q.vy * drag + Math.cos(now / 610 + q.seed * 2) * S * 0.22 * dt;
        q.x += q.vx * dt; q.y += q.vy * dt;
        if (q.x < 0 || q.x > max - q.w * u) { q.x = Math.max(0, Math.min(max - q.w * u, q.x)); q.vx *= -0.5; } if (q.y < 0 || q.y > max - q.w * u) { q.y = Math.max(0, Math.min(max - q.w * u, q.y)); q.vy *= -0.5; }
      } else if (now - since < q.wait) { busy = true; const drag = Math.exp(-5 * dt); q.vx *= drag; q.vy *= drag; q.x += q.vx * dt; q.y += q.vy * dt; } else {
        q.vx += ((q.hx - q.x) * 130 - q.vx * 17) * dt; q.vy += ((q.hy - q.y) * 130 - q.vy * 17) * dt; q.x += q.vx * dt; q.y += q.vy * dt;
        if (Math.abs(q.hx - q.x) + Math.abs(q.hy - q.y) < 1.2 && Math.abs(q.vx) + Math.abs(q.vy) < 24) { q.x = q.hx; q.y = q.hy; q.vx = q.vy = 0; } else busy = true;
      }
    }
    draw(); if (busy) requestAnimationFrame(step); else { awake = false; whole(); }
  }
  const wake = () => { if (!awake) { awake = true; last = performance.now(); requestAnimationFrame(step); } };
  const point = (e) => { const b = canvas.getBoundingClientRect(); mx = (e.clientX - b.left) * k; my = (e.clientY - b.top) * k; };

  function crack(e) {
    if (still.matches || !S) return; clearTimeout(heal); clearTimeout(clean); point(e); broken = true; draw(); img.style.opacity = 0;
    for (const q of bits) { const a = Math.atan2(q.y - my, q.x - mx) + (Math.random() - 0.5) * 1.1, v = S * (0.5 + Math.random() * 1.9); q.vx = Math.cos(a) * v; q.vy = Math.sin(a) * v * (Math.sin(a) > 0 ? 0.6 : 1) - S * 0.3; }
    wake();
  }
  const mend = () => { broken = false; since = performance.now(); for (const q of bits) q.wait = (1 - q.gy / N) * 380 + Math.random() * 110; wake(); };

  box.addEventListener('pointerenter', crack); box.addEventListener('pointermove', point, { passive: true });
  for (const end of ['pointerleave', 'pointercancel']) box.addEventListener(end, (e) => { if (!broken) return; clearTimeout(heal); if (e.pointerType === 'mouse') mend(); else { mx = my = -1e4; heal = setTimeout(mend, 1100); } });   // a tap stays broken for a moment
  new ResizeObserver(size).observe(box); size();
}
