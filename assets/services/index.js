// The ten services: the list on the page, and the animation on every card. Only cards on the screen are drawn.
import { setPen, W } from './ink.js';
import { design, build, solid, meta, google } from './one.js';
import { copy, graphic, crm, video, social } from './two.js';

const LIST = [
  ['Web Design', 'Looks so good they forget to leave.', 'We plan and design every page, so visitors see what you do and know what to do next.', ['Page layouts', 'Colours and type', 'Phone and desktop'], design, 'A plain page outline turns into a colourful website, one click at a time'],
  ['Web Development', 'Fast, sturdy and zero drama.', 'We build the design into a real website that loads quickly and works on every screen.', ['Build', 'Speed', 'Every screen'], build, 'Lines of code turn into parts of a website, which then goes live'],
  ['3D Animations', 'Flat is so last season.', 'Products, characters and whole scenes in 3D, made to move on your website and in your ads.', ['Products', 'Characters', 'Website scenes'], solid, 'Loose cubes come together as a red panda with sunglasses and turn round'],
  ['Meta Ads', 'Thumbs stop. Chats start.', 'Ads on Facebook and Instagram that make people stop scrolling and take a look.', ['Facebook', 'Instagram', 'Audiences', 'Results'], meta, 'A phone feed rolls by, stops at an ad, and customers start to chat'],
  ['Google Ads', 'Be there when they’re searching.', 'Show up when someone nearby is searching for what you sell. We write, run and watch the ads.', ['Keywords', 'Ad writing', 'Budget', 'Results'], google, 'Someone searches, and an ad climbs to the top of the results'],
  ['Content & Copy', 'Words that wink, then sell.', 'Clear words for your pages and ads, so people understand what you do and what to do next.', ['Headlines', 'Web pages', 'Ads'], copy, 'A dull sentence breaks into pixels and becomes a better one'],
  ['Graphic Design', 'Pretty with a purpose.', 'Logos, posters, social posts and everything else that carries your name, all in one look.', ['Logos', 'Posters', 'Social posts'], graphic, 'A pen draws a logo, which then appears on a poster, a card and a badge'],
  ['CRM Software', 'No lead left on read.', 'Software that keeps every enquiry and customer in one place, built around how you work.', ['Contacts', 'Enquiries', 'Follow-ups'], crm, 'New enquiries get an answer and move along a board until they are won'],
  ['Video Editing', 'Cut the boring. Keep the boom.', 'We turn your raw clips into short, sharp videos with titles, music and a clear point.', ['Cuts', 'Titles', 'Music'], video, 'The boring part of a film is cut out, and the best part goes boom'],
  ['Social Commercials', 'Tiny films, big noise.', 'Short ad films made for phones, from the first idea to the finished cut.', ['Reels', 'Stories', 'Ad films'], social, 'Three phones play short films with a nodding red panda'],
];
const two = (n) => String(n).padStart(2, '0');
export const cards = LIST.map(([name, punch, text, tags, scene, alt], i) => `<article class="sv"><div><small>${two(i + 1)} <i>/ ${LIST.length}</i></small><h3>${name.replace('&', '&amp;')}</h3><p class="punch">${punch}</p><p>${text}</p><ul class="tags">${tags.map((t) => `<li>${t}</li>`).join('')}</ul></div><div class="fr" style="background:${scene.bg}"><canvas role="img" aria-label="${alt}"></canvas></div></article>`).join('');
export const count = LIST.length;

const calm = matchMedia('(prefers-reduced-motion: reduce)'), im = {}, file = (n) => new URL(`../${n}.webp`, import.meta.url).href;
export function play(box) {
  const list = [...box.querySelectorAll('.fr canvas')].map((el, i) => ({ el, c: el.getContext('2d'), scene: LIST[i][4], t: 0, on: false, k: 0 })); let last = 0, raf = 0, n = 0, ready = false, mx = 0, my = 0, tx = 0, ty = 0;
  const draw = (o) => { const w = Math.round(o.el.clientWidth * Math.min(devicePixelRatio || 1, 2)); if (!w) return; if (o.el.width !== w) { o.el.width = w; o.el.height = Math.round((w * 2) / 3); } const { c } = o, k = w / W; c.setTransform(k, 0, 0, k, 0, 0); c.globalAlpha = 1; setPen(c); c.save(); o.scene.draw(calm.matches ? o.scene.still : o.t % o.scene.loop, im, calm.matches ? 0 : mx, calm.matches ? 0 : my); c.restore(); };
  const tick = (now) => {
    raf = 0; const live = list.filter((o) => o.on); if (!live.length || !ready) { last = 0; return; } if (calm.matches) { live.forEach(draw); return; } raf = requestAnimationFrame(tick); const dt = last ? Math.min(0.1, (now - last) / 1000) : 0; last = now; n++; if (document.documentElement.classList.contains('covered')) return;
    mx += (tx - mx) * Math.min(1, dt * 6); my += (ty - my) * Math.min(1, dt * 6); const main = live.reduce((a, b) => (b.k > a.k ? b : a)); live.forEach((o, i) => { o.t += dt; if (o === main || (n + i) % 3 === 0) draw(o); });   // the card in the middle runs at full speed
  };
  const wake = () => { raf ||= requestAnimationFrame(tick); };
  const load = new IntersectionObserver((es) => { if (!es.some((e) => e.isIntersecting)) return; load.disconnect(); Promise.all([...['400 40px Bowlby', '600 20px Figtree', '700 20px Figtree', '800 20px Figtree'].map((f) => document.fonts.load(f)), ...[['hero', 'hero'], ['fire', 'rockstar'], ['nod', 'nod-s'], ['swing', 'swing-s']].map(([k, f]) => { const i = (im[k] = new Image()); i.src = file(f); return i.decode().catch(() => 0); })]).then(() => { ready = true; wake(); }); }, { rootMargin: '900px' }); load.observe(box);
  const seen = new IntersectionObserver((es) => { for (const e of es) { const o = list.find((x) => x.el === e.target), on = e.intersectionRatio > 0.12; o.k = e.intersectionRatio; if (on && !o.on) o.t = 0; o.on = on; } wake(); }, { threshold: [0, 0.12, 0.3, 0.5, 0.7, 0.9, 1] }); list.forEach((o) => seen.observe(o.el));
  addEventListener('resize', wake); calm.addEventListener('change', wake); box.addEventListener('pointermove', (e) => { if (e.pointerType !== 'mouse') return; tx = (e.clientX / innerWidth) * 2 - 1; ty = (e.clientY / innerHeight) * 2 - 1; }, { passive: true }); box.addEventListener('pointerleave', () => { tx = ty = 0; });
}
