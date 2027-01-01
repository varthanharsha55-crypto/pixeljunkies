// The story cards: each one comes up over the last, and the one behind leans back
const box = document.querySelector('.story'), tales = [...box.querySelectorAll('.tale')], faces = tales.map((t) => t.firstElementChild), calm = matchMedia('(prefers-reduced-motion: reduce)'), one = (x) => Math.min(1, Math.max(0, x)), now = tales.map(() => [1, 0]);
let raf = 0, on = false, last = 0;
function step(t) {
  raf = 0; if (!on) { last = 0; return; } const dt = last ? Math.min(0.05, (t - last) / 1000) : 0.016, k = 1 - Math.exp(-dt * 14), top = parseFloat(getComputedStyle(tales[0]).top) || 0, rect = tales.map((e) => e.getBoundingClientRect()); last = t; let moving = false;
  tales.forEach((e, i) => { const r = rect[i], n = rect[i + 1], come = one((r.top - top) / (innerHeight * 0.85)), back = n ? one(1 - (n.top - top) / r.height) : 0, s = now[i]; [come, back].forEach((v, j) => { const d = v - s[j]; if (Math.abs(d) > 0.0005) moving = true; s[j] = calm.matches ? v : s[j] + d * k; }); const side = i % 2 ? -1 : 1; faces[i].style.transform = calm.matches || (s[0] < 0.001 && s[1] < 0.001) ? '' : `perspective(1500px) translateY(${(-s[1] * 2.5).toFixed(2)}%) rotateX(${(s[1] * 15).toFixed(2)}deg) rotateZ(${(s[1] * 1.7 * side - s[0] * 5 * side).toFixed(2)}deg) scale(${(1 - s[1] * 0.07 - s[0] * 0.05).toFixed(4)})`; });
  if (moving) raf = requestAnimationFrame(step); else last = 0;
}
const wake = () => { raf ||= requestAnimationFrame(step); };
new IntersectionObserver((es) => { on = es[0].isIntersecting; if (on) wake(); }, { rootMargin: '30%' }).observe(box); addEventListener('scroll', wake, { passive: true }); addEventListener('resize', wake);
