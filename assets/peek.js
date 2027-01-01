// The red panda that climbs up behind the hill of the Services section when the search above it has found something.
// Two short films: the way up once, then a round of looking about and waving, again and again. Every film frame holds three pictures: the colours, the see-through mask, and a mask of the paws.
// The body is painted on a canvas behind the hill. The paws are painted on a second one in front of it, so they hold on to the edge.
const back = document.querySelector('.peek.back'), front = document.querySelector('.peek.front'), calm = matchMedia('(prefers-reduced-motion: reduce)'), pen = front.getContext('2d');
const SIZE = [896, 710], FILM = (name) => new URL(name, import.meta.url).href;
let gl, part, up, on, now = null, raf = 0, ready = false, asked = false, here = false, out = false, pic = null, drawn = -1, wait = 0, hop = -9, sharp = 1, slow = 0.016, last = 0;

function setup() {
  gl = back.getContext('webgl', { alpha: true, antialias: false, premultipliedAlpha: true }); if (!gl) return false; const p = gl.createProgram();
  for (const [k, src] of [[gl.VERTEX_SHADER, 'attribute vec2 a; varying vec2 v; void main() { v = vec2(a.x * .5 + .5, .5 - a.y * .5); gl_Position = vec4(a, 0., 1.); }'], [gl.FRAGMENT_SHADER, `precision highp float; varying vec2 v; uniform sampler2D t; uniform float part;
    void main() { vec2 q = vec2(v.x, clamp(v.y, .002, .998) / 3.); float m = clamp((texture2D(t, q + vec2(0., part / 3.)).g - .03) / .94, 0., 1.), all = clamp((texture2D(t, q + vec2(0., 1. / 3.)).g - .03) / .94, 0., 1.); vec3 c = min(texture2D(t, q).rgb, vec3(all)); gl_FragColor = vec4(c * m / max(all, .004), m); }`]]) { const s = gl.createShader(k); gl.shaderSource(s, src); gl.compileShader(s); gl.attachShader(p, s); }
  gl.bindAttribLocation(p, 0, 'a'); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) { gl = null; return false; } gl.useProgram(p); part = gl.getUniformLocation(p, 'part');
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); for (const [k, x] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, x);
  back.addEventListener('webglcontextlost', (e) => { e.preventDefault(); gl = null; stop(); clear(); }); return true;
}
const clear = () => { pen.clearRect(0, 0, front.width, front.height); back.style.visibility = front.style.visibility = 'hidden'; };
function measure() { const k = Math.min(devicePixelRatio || 1, 2, (SIZE[0] / back.clientWidth) * 1.2) * sharp, w = Math.round(back.clientWidth * k), h = Math.round(back.clientHeight * k); if (w && (back.width !== w || back.height !== h)) { back.width = front.width = w; back.height = front.height = h; gl?.viewport(0, 0, w, h); drawn = -1; } }
function paint(src) {
  if (!gl) return; try { gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, src); } catch { gl = null; return clear(); }
  gl.uniform1f(part, 2); gl.drawArrays(gl.TRIANGLES, 0, 3); pen.clearRect(0, 0, front.width, front.height); pen.drawImage(back, 0, 0); gl.uniform1f(part, 1); gl.drawArrays(gl.TRIANGLES, 0, 3); back.style.visibility = front.style.visibility = '';
}
function loop(t) {
  raf = 0; if (!here || !gl) return; const dt = Math.min(0.1, (t - last) / 1000); last = t; slow = slow * 0.95 + dt * 0.05; if (slow > 0.034 && sharp > 0.6) { sharp *= 0.8; slow = 0.016; measure(); }   // a slow computer gets a softer picture, not a slower one
  if (now.readyState > 1 && now.currentTime !== drawn) { drawn = now.currentTime; paint(now); }
  const a = (t - hop) / 1000; back.style.transform = a < 0.7 ? `translateY(${(-Math.sin(Math.min(1, a / 0.34) * Math.PI) * 5 + (a > 0.34 ? Math.sin(((a - 0.34) / 0.36) * Math.PI) * 0.9 : 0)).toFixed(2)}%)` : ''; raf = requestAnimationFrame(loop);
}
function stop() { cancelAnimationFrame(raf); raf = 0; up?.pause(); on?.pause(); }
// The panda comes up when the search has found something. After that, every new find makes it hop
function climb() {
  if (!asked || !ready || !here || !gl) return; if (out) { hop = performance.now(); return; } out = true; clearTimeout(wait); measure(); now = up; drawn = -1; up.currentTime = on.currentTime = 0;
  up.play().then(() => { if (here && !raf) { last = performance.now(); raf = requestAnimationFrame(loop); } }, picture);
}
function picture() {   // for people who switched movement off, and for films that don't load
  stop(); if (!gl || pic) return; pic = new Image(); pic.crossOrigin = 'anonymous'; pic.onload = () => { measure(); paint(pic); }; pic.src = FILM('peek.webp');
}
function load() {
  if (up || pic || (!gl && !setup())) return; measure(); if (calm.matches || navigator.connection?.saveData) return picture();
  const small = back.clientWidth * Math.min(devicePixelRatio || 1, 2) < 680 ? '-s' : '', film = (n) => Object.assign(document.createElement('video'), { crossOrigin: 'anonymous', muted: true, playsInline: true, preload: 'auto', src: FILM(`peek-${n}${small}.mp4`) });
  up = film('up'); on = film('on'); on.loop = true; let n = 0; const late = setTimeout(() => ready || picture(), 9000);
  for (const v of [up, on]) { v.addEventListener('canplaythrough', () => { if (++n === 2 && !pic) { ready = true; clearTimeout(late); climb(); } }, { once: true }); v.addEventListener('error', () => { ready = false; clearTimeout(late); picture(); }, { once: true }); v.load(); }
  up.addEventListener('ended', () => { if (here) on.play().then(() => { now = on; drawn = -1; }, () => {}); });
}
clear();
document.addEventListener('pj:found', () => { asked = true; climb(); });
new IntersectionObserver((es) => { if (es.some((e) => e.isIntersecting)) load(); }, { rootMargin: '120% 0px' }).observe(back);
// Out of sight it goes back down, and waits for the next search
new IntersectionObserver(([e]) => {
  const was = here; here = e.isIntersecting; if (here && !was) asked ? climb() : (wait = setTimeout(() => { asked = true; climb(); }, 6000));
  if (!here && was) { clearTimeout(wait); stop(); asked = out = false; if (up && !pic) clear(); document.dispatchEvent(new CustomEvent('pj:gone')); }
}).observe(back);
new ResizeObserver(() => { if (!gl) return; measure(); if (pic?.complete) paint(pic); else if (out && now) { drawn = -1; if (!raf) paint(now); } }).observe(back);
calm.addEventListener('change', () => { if (calm.matches) { load(); picture(); } else { pic = null; clear(); asked = true; out = false; up ? climb() : load(); } });
