// Everything on the page except the 3D: menu, scroll movement, drawings, form.
import { tiles, steps } from './art.js';
import { cards as services, play } from './services/index.js';
import { shatter } from './pixels.js';
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const still = matchMedia('(prefers-reduced-motion: reduce)'), upright = matchMedia('(max-aspect-ratio:95/100),(max-width:760px)'), phone = matchMedia('(max-width:760px)');
const clamp = (x) => Math.min(1, Math.max(0, x)), root = document.documentElement;

$('#tiles').innerHTML = tiles.map((t) => `<li class="s-${t.film}" style="--edge:${t.edge};--bg:${t.bg}"><a class="pic" href="#contact"><video src="assets/spot-${t.film}.mp4" poster="assets/spot-${t.film}.webp" width="${t.size[0]}" height="${t.size[1]}" muted loop playsinline preload="none" aria-hidden="true" tabindex="-1"></video><p><span>${t.say}</span></p></a><b aria-hidden="true">${t.name}</b></li>`).join('');
$('#list').innerHTML = services; play($('#list'));
$('#steps').innerHTML = steps.map((s) => `<li><div class="px" aria-hidden="true"><img src="assets/step-${s.art}.webp" width="720" height="720" alt="" loading="lazy" decoding="async" draggable="false"><canvas></canvas></div><h3>${s.name}</h3><p>${s.text}</p><ul>${s.tags.map((t) => `<li>${t}</li>`).join('')}</ul></li>`).join('');
$$('#steps .px').forEach((box, i) => shatter(box, steps[i].art));
const names = [['Bakeries', 'Bike shops', 'Clinics', 'Florists', 'Cafés'], ['Swim schools', 'Record shops', 'Builders', 'Gyms', 'Salons']].map((n) => n.join('  ·  ') + '  ·  ');
$('#t1').textContent = names[0].repeat(4); $('#t2').textContent = names[1].repeat(4);

const cards = $$('#tiles li'), place = () => cards.forEach((c, i) => { const [l, t, w, h] = tiles[i][phone.matches ? 'b' : upright.matches ? 'c' : 'a']; Object.assign(c.style, { left: l + '%', top: t + '%', width: w + '%', height: h + '%' }); });
place(); for (const m of [upright, phone]) m.addEventListener('change', place);
// Pointing at a spot frames it and pops up a few words that lean a little towards the cursor
cards.forEach((c) => {
  const b = $('b', c); c.addEventListener('pointermove', (e) => { if (e.pointerType === 'touch') return; const r = c.getBoundingClientRect(); b.style.setProperty('--x', ((e.clientX - r.left - r.width / 2) * 0.14).toFixed(1) + 'px'); b.style.setProperty('--y', ((e.clientY - r.top - r.height / 2) * 0.14).toFixed(1) + 'px'); });
});

// The menu. The torch is built quietly after the page has loaded, or at once when the cursor comes near the button
const menu = $('#menu'), nav = $('#nav'), pages = $$('a[data-lit]', nav), isOpen = () => root.classList.contains('open');
let torch = null, build = null, cover = 0, going = false;
const prepare = () => (build ??= Promise.all([import('./menu/index.js'), document.fonts.load('40px Bowlby')]).then(([m]) => { torch = m.litMenu(nav); if (isOpen()) torch.start(here()); }).catch((e) => console.warn('The menu works without the torch.', e)));
const here = () => Math.max(0, pages.findLastIndex((a) => { const o = document.querySelector(a.hash); return o && o.getBoundingClientRect().top < innerHeight * 0.5; }));
const open = (on) => {
  root.classList.toggle('open', on); menu.setAttribute('aria-expanded', on); nav.inert = !on; clearTimeout(cover);
  if (on) { prepare(); torch?.start(here()); cover = setTimeout(() => root.classList.add('covered'), 650); } else { root.classList.remove('covered'); dispatchEvent(new Event('scroll')); cover = setTimeout(() => torch?.stop(), 700); }
};
for (const e of ['pointerenter', 'focus', 'touchstart']) menu.addEventListener(e, prepare, { once: true, passive: true });
addEventListener('load', () => setTimeout(() => (window.requestIdleCallback ?? setTimeout)(prepare), 4000));
menu.addEventListener('click', () => open(!isOpen()));
nav.addEventListener('click', (e) => {
  const a = e.target.closest('a'), wait = a && torch && !going ? torch.pick(a) : 0; if (e.target !== nav && !a) return;
  if (wait) { e.preventDefault(); setTimeout(() => { if (!isOpen()) return; going = true; a.click(); going = false; }, wait); } else open(false);   // after a tap the light goes to the word first
});
addEventListener('keydown', (e) => { if (e.key === 'Escape' && root.classList.contains('open')) { open(false); menu.focus(); } });

for (const [f, o] of [['#ask', '#sent'], ['#loop', '#joined']]) $(f).addEventListener('submit', (e) => { e.preventDefault(); $(o).textContent = 'This is a preview, so nothing was sent.'; });

// Things that wait until you reach them: the icons in the big headings
const arrive = new IntersectionObserver((es) => es.forEach((e) => e.target.classList.toggle('in', e.isIntersecting)), { threshold: 0.4 });
$$('.big').forEach((x) => arrive.observe(x));

const top = $('.top'), tones = $$('[data-tone]'), work = $('.work'), title = $('.work h2'), frames = $$('.fr'), says = $$('.sv>div:first-child'), dots = $$('.dots li'), ribbon = $('.ribbon'), t1 = $('#t1'), t2 = $('#t2');
let last = 0, drift = 0, len = [0, 0], lastY = scrollY;
const measure = () => { len = [t1, t2].map((t) => t.getComputedTextLength() / 4); }; document.fonts.ready.then(measure);

const logo = $('.top .logo'), letters = $$('.lt', logo), wide = $('svg', logo).viewBox.baseVal.width, edges = new Map(tones.filter((s) => s.viewBox).map((s) => [s, { v: s.viewBox.baseVal, path: s.querySelector('.band') || s.querySelector('path') }]));
function behind(x, y, boxes) {
  let tone = 'dark';
  tones.forEach((s, i) => { if (s === hero) return; if (s === work && zoom.on && x > zoom.l && x < zoom.r && y > zoom.t && y < zoom.b) { tone = 'light'; return; } const b = boxes[i], e = edges.get(s); if (b.top > y || b.bottom < y || b.left > x || b.right < x) return; if (!e || e.path.isPointInFill(new DOMPoint(((x - b.left) / b.width) * e.v.width, ((y - b.top) / b.height) * e.v.height))) tone = s.dataset.tone; });
  return tone;
}

// The opening scene shrinks into the middle picture of the collage while you scroll, and grows back when you scroll up
const hero = $('.hero'), pin = $('.hero .pin'), shot = $('.shot'), scene = [...shot.children], words = $('.words'), party = $('#rings'), list = $('#tiles');
// At the end the scene breaks into pixels: the squares shrink away one by one, and some of them fly off in our colours
const bits = ['#ffc400', '#ff9df2', '#35d6a8', '#ff5638'].map((c) => { const e = document.createElement('div'); e.className = 'bit'; e.style.background = c; pin.append(e); return e; }), chance = (n) => { const v = Math.sin(n * 127.1) * 43758.5453; return v - Math.floor(v); };
function crumble(d, l, t, w, h) {
  const on = d > 0 && d < 1; for (const e of bits) e.style.display = on ? 'block' : 'none'; if (!on) return;
  const nx = 12, s = w / nx, ny = Math.ceil(h / s), sq = (x, y, r) => `M${(x - r).toFixed(1)} ${(y - r).toFixed(1)}h${(r * 2).toFixed(1)}v${(r * 2).toFixed(1)}h${(-r * 2).toFixed(1)}z`; const corner = (a, b, x, y, cw, ch) => { const q = Math.min(18, ch * 0.9); return `M${x} ${y - b * q}A${q} ${q} 0 0 ${a * b > 0 ? 1 : 0} ${x - a * q} ${y}H${x - a * (cw + 0.5)}V${y - b * (ch + 0.5)}H${x}z`; }; let keep = ''; const fly = ['', '', '', ''];
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
    const n = j * nx + i + 1, p = clamp((d - chance(n) * 0.3 - (1 - j / ny) * 0.25) / 0.45), x = l + (i + 0.5) * s, y = t + (j + 0.5) * s, r = p < 0.25 ? s / 2 + 0.5 : (s / 2) * (1 - clamp((p - 0.25) / 0.45)); const cx = i === 0 ? -1 : i === nx - 1 ? 1 : 0, cy = j === 0 ? -1 : j === ny - 1 ? 1 : 0; if (cx && cy && p < 0.25) keep += corner(cx, cy, cx < 0 ? l : l + w, cy < 0 ? t : t + h, s, cy < 0 ? s : h - (ny - 1) * s); else if (r > 0.3) keep += sq(x, Math.min(y, t + h - Math.min(r, s / 2) + 0.5), r);
    const c = Math.floor(chance(n + 900) * 11); if (c > 3 || p <= 0.1 || p >= 1) continue; const e = Math.min(1, (p - 0.1) / 0.2), go = p * p, a = Math.atan2(j - ny / 2, i - nx / 2) + chance(n + 70) - 0.5; fly[c] += sq(x + Math.cos(a) * go * s * 4, y + Math.sin(a) * go * s * 4, (s / 2) * 0.8 * e * (1 - clamp((p - 0.35) / 0.65)));
  }
  shot.style.clipPath = `path("${keep || 'M0 0z'}")`; fly.forEach((f, i) => { bits[i].style.clipPath = `path("${f || 'M0 0z'}")`; });
}
const ZOOM = 1.15, io = (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(2 - 2 * x, 3) / 2), out = (x) => 1 - Math.pow(1 - x, 3), mix = (a, b, k) => a + (b - a) * k;
const zoom = { q: null, at: -1, on: true, l: 0, t: 0, r: 1e4, b: 1e4, W: 0, H: 0, box: [0, 0, 1, 1] };
const sizeUp = () => { const c = cards[2]; zoom.W = pin.clientWidth; zoom.H = pin.clientHeight; zoom.box = [c.offsetLeft, c.offsetTop, c.offsetWidth, c.offsetHeight]; zoom.at = -1; }; sizeUp(); addEventListener('resize', sizeUp); for (const m of [upright, phone]) m.addEventListener('change', sizeUp);
function shrink(dt) {
  const { W, H, box } = zoom, goal = clamp(scrollY / (H * ZOOM)); let q = zoom.q === null || still.matches ? goal : mix(zoom.q, goal, 1 - Math.exp(-dt * 9)); if (Math.abs(q - goal) < 0.0004) q = goal;
  zoom.q = q; if (q === zoom.at) return; zoom.at = q;
  // the words leave first
  const w = clamp(1 - q / 0.2); words.style.opacity = w; words.style.transform = `translateY(${((1 - w) * -40).toFixed(1)}px)`; party.style.opacity = w; party.style.transform = words.style.transform; hero.classList.toggle('live', q < 0.04); hero.classList.toggle('gone', !w); words.style.visibility = party.style.visibility = w ? '' : 'hidden'; hero.style.setProperty('--shade', w);
  // then the scene: its frame goes from the whole screen to the middle picture, and fades into it at the end
  const k = still.matches ? 0 : io(clamp((q - 0.08) / 0.84)), a = still.matches ? 1 - clamp((q - 0.25) / 0.3) : 1 - clamp((q - 0.76) / 0.17), l = box[0] * k, t = box[1] * k, cw = mix(W, box[2], k), ch = mix(H, box[3], k), s = Math.max(cw / W, ch / H), on = still.matches ? a > 0 : q < 0.97;
  Object.assign(zoom, { on: a > 0.5, l, t, r: l + cw, b: t + ch }); shot.style.display = on ? '' : 'none'; const d = still.matches ? 0 : clamp((q - 0.74) / 0.23), on2 = d < 1; shot.style.opacity = still.matches ? a : 1; if (!still.matches) shot.style.display = on2 ? '' : 'none';
  shot.style.clipPath = k ? `inset(${t.toFixed(1)}px ${(W - l - cw).toFixed(1)}px ${(H - t - ch).toFixed(1)}px ${l.toFixed(1)}px round ${(18 * clamp(k * 6)).toFixed(1)}px)` : ''; crumble(d, l, t, cw, ch); const move = k ? `translate(${(l + cw / 2 - W / 2).toFixed(2)}px,${(t + ch / 2 - H / 2).toFixed(2)}px) scale(${s.toFixed(4)})` : ''; scene.forEach((e) => { e.style.transform = move; });
  // the other pictures come in from the sides, the title from the right
  list.style.visibility = q > 0.3 ? '' : 'hidden'; cards.forEach((c, i) => { if (i === 2) return; const m = still.matches ? 1 : out(clamp((q - 0.5 - (i % 3) * 0.035) / 0.4)), mid = parseFloat(c.style.left) + parseFloat(c.style.width) / 2, right = Math.abs(mid - 50) < 4 ? i > 0 : mid > 50; c.style.transform = m < 1 ? `translateX(${((1 - m) * (right ? 1 : -1) * (upright.matches ? 105 : 46)).toFixed(2)}vw)` : ''; });
  const m = still.matches ? 1 : out(clamp((q - 0.52) / 0.42)); title.style.transform = m < 1 ? `translateX(${((1 - m) * 62).toFixed(2)}vw)` : ''; title.style.opacity = q > 0.3 ? m : 0; work.classList.toggle('set', q > 0.95);
}

function tick(now) {
  const dt = Math.min(0.05, (now - last) / 1000 || 0.016), H = innerHeight; last = now;
  shrink(dt);
  // The name and the button each take their colour from what is really behind them, curved edges included
  const boxes = tones.map((s) => s.getBoundingClientRect());
  const lr = logo.getBoundingClientRect(), mr = menu.getBoundingClientRect(), ly = lr.top + lr.height / 2;
  menu.classList.toggle('light', behind(mr.left + mr.width / 2, mr.top + mr.height / 2, boxes) === 'light');
  letters.forEach((g) => g.classList.toggle('light', behind(lr.left + g.dataset.x * lr.width / wide, ly, boxes) === 'light'));   // letter by letter, so the colour runs through the name
  top.classList.toggle('slim', scrollY > 30); top.classList.toggle('light', letters[0].classList.contains('light')); top.classList.toggle('foot', boxes[boxes.length - 1].top < 104);

  // Services: the words stay put and swap when the next frame reaches the middle
  let best = 0, dist = 1e9, go = 0;
  frames.forEach((f, i) => { const b = f.getBoundingClientRect(), y = (b.top + b.bottom) / 2 - H / 2, o = Math.max(-1, Math.min(1, y / H)); if (Math.abs(y) < dist) { dist = Math.abs(y); best = i; go = clamp(0.5 - y / (H * 0.75)); } if (b.bottom < -H || b.top > H * 2) return; f.style.transform = still.matches ? '' : `rotate(${(o * (i % 2 ? 5 : -5)).toFixed(2)}deg) scale(${(1 - Math.abs(o) * 0.05).toFixed(3)})`; f.style.opacity = upright.matches ? 1 : (1 - Math.max(0, Math.abs(o) - 0.35) * 0.9).toFixed(2); });
  says.forEach((s, i) => s.classList.toggle('on', i === best));
  dots.forEach((d, i) => { d.classList.toggle('on', i === best); if (i === best) d.style.setProperty('--go', (go * 100).toFixed(0) + '%'); });

  // Ribbon runs by itself and speeds up with the scroll
  const rb = ribbon.getBoundingClientRect(), v = scrollY - lastY; lastY = scrollY;
  if (rb.top < H && rb.bottom > 0 && len[0]) { if (!still.matches) drift += dt * 70 + Math.abs(v) * 0.5; t1.setAttribute('startOffset', 1300 - len[0] + (drift % len[0])); t2.setAttribute('startOffset', 1300 - (drift % len[1])); }

  requestAnimationFrame(tick);
}
requestAnimationFrame(tick);
