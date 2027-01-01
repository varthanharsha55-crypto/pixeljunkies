// The Pixel Junkies wordmark: our own wide, heavy letters, drawn as shapes. Two details make it ours:
// a two-pixel symbol cut into the P, and a square pixel on top of each I. The movement is in style.css.
const PIXEL = [
  [114, '<path fill-rule="evenodd" d="M0 0H68C98 0 114 13 114 38S98 76 68 76H40V100H0ZM42 24V52H70V24Z"/><g class="chip"><path d="M38 20H56V38H38ZM56 38H74V56H56Z"/></g>'],
  [36, '<path d="M0 38H36V100H0Z"/><path class="dot" d="M0 0H36V30H0Z"/>'],
  [132, '<path d="M0 0H47L66 26 85 0H132L92 50 132 100H85L66 74 47 100H0L40 50Z"/>'],
  [102, '<path d="M0 0H102V27H39V37H94V63H39V73H102V100H0Z"/>'],
  [96, '<path d="M0 0H39V71H96V100H0Z"/>'],
];
const JUNKIES = [
  [102, '<path d="M57 0H102V56C102 85 84 100 51 100S0 86 0 60V54H43V59C43 66 45 69 50 69S57 66 57 59Z"/>'],
  [118, '<path d="M0 0H45V55C45 65 49 69 59 69S73 65 73 55V0H118V55C118 85 96 100 59 100S0 85 0 55Z"/>'],
  [126, '<path d="M0 0H42L82 47V0H126V100H85L44 53V100H0Z"/>'],
  [130, '<path d="M0 0H45V35L76 0H128L83 47 130 100H78L52 68 45 76V100H0Z"/>'],
  [42, '<path d="M0 39H42V100H0Z"/><path class="dot two" d="M0 0H42V30H0Z"/>'],
  [102, '<path d="M0 0H102V28H45V37H95V63H45V72H102V100H0Z"/>'],
  [112, '<path d="M108 32H66C66 28 63 26 55 26C47 26 44 28 44 31C44 35 49 36 60 37C94 40 112 47 112 68C112 90 92 100 56 100C20 100 0 90 0 67H44C44 72 48 75 57 75C66 75 69 73 69 69.500C69 65.500 64 64.500 53 63.500C20 60.500 2 54 2 33C2 11 22 0 55 0C88 0 108 11 108 32Z"/>'],
];
const GAP = 9, SPACE = 40;
const starts = []; let x = 0;
const place = ([w, d], i) => { const at = x + (i === PIXEL.length ? SPACE - GAP : 0); x = at + w + GAP; starts.push(at); return `<g transform="translate(${at} 0)"><g class="lt" data-x="${at + w / 2}" style="--i:${i}">${d}</g></g>`; };
const letters = [...PIXEL, ...JUNKIES].map(place).join('');
export const wordmark = `<svg class="wm" viewBox="0 0 ${x - GAP} 100" aria-hidden="true">${letters}</svg>`;

document.querySelectorAll('[data-logo]').forEach((el) => { el.innerHTML = wordmark; });
document.documentElement.classList.add('drawn');

// The opening (intro.js) runs in its own thread. It ends as soon as the 3D scene is ready, or after 8 seconds if that takes too long
const root = document.documentElement, calm = matchMedia('(prefers-reduced-motion: reduce)').matches, load = document.querySelector('.load'), small = document.querySelector('.top .logo svg');
const view = () => ({ w: innerWidth, h: innerHeight, dpr: devicePixelRatio || 1 }), plan = [...PIXEL, ...JUNKIES].map(([w, d], i) => ({ x: starts[i], w, d: [...d.matchAll(/ d="([^"]+)"/g)].map((m) => m[1]) }));
let show = null, built = false, left = false; root.classList.add('op');
const end = () => { left = true; root.classList.add('shown', 'op-land', 'op-done'); removeEventListener('resize', fit); }, fit = () => show?.size(view());
function leave() {
  if (left || !built || !(root.classList.contains('ready') || root.classList.contains('no-3d') || performance.now() > 8000)) return; left = true; root.classList.add('shown'); if (calm) return end();
  const b = small.getBoundingClientRect(), light = small.querySelector('.lt').classList.contains('light'); show.go({ x: b.left, y: b.top, w: b.width, color: light ? '#fff8e6' : '#5c14ff' });
}
function hear(m) { if (m === 'on') root.classList.add('op-on'); if (m === 'set') { built = true; leave(); } if (m === 'landed') root.classList.add('op-land'); if (m === 'done') { end(); worker?.terminate(); } }
const sheet = () => { const c = document.createElement('canvas'); load.replaceChildren(c); return c; }, options = () => ({ ...view(), letters: plan, split: PIXEL.length, calm });
const here = () => { worker?.terminate(); worker = null; import('./intro.js').then((m) => { show = m.play(sheet(), options(), hear); }).catch(end); };
let worker = null;
try {
  const c = sheet(); if (!c.transferControlToOffscreen) throw 0; worker = new Worker(new URL('intro.js', import.meta.url), { type: 'module' }); const late = setTimeout(here, 1500);
  worker.onerror = () => { clearTimeout(late); if (!root.classList.contains('op-on')) here(); };
  worker.onmessage = ({ data }) => { if (data !== 'hello') return hear(data); clearTimeout(late); if (!worker) return; const off = c.transferControlToOffscreen(); worker.postMessage({ canvas: off, ...options() }, [off]); show = { size: (q) => worker?.postMessage(q), go: (q) => worker?.postMessage({ go: q }) }; };
} catch { here(); }
addEventListener('resize', fit); new MutationObserver(leave).observe(root, { attributes: true, attributeFilter: ['class'] }); setTimeout(leave, 8050); setTimeout(() => root.classList.contains('op-done') || end(), 11000);
