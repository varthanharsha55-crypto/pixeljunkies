// The rock star red panda in the footer. It ducks far away in the dark, its feet catch fire, and it rushes to the front in half a second. It sets off the moment you arrive.
// One canvas draws everything: the beam of light on the floor, the long shadow, the fire's glow, and the panda from two short films (the slide once, then the song again and again).
// Every film frame holds the picture on top and its see-through mask below.
const card = document.querySelector('footer .card'), box = card.querySelector('.runner'), canvas = card.querySelector('.stage'), calm = matchMedia('(prefers-reduced-motion: reduce)');
const clamp = (x) => Math.min(1, Math.max(0, x)), ease = (a, b, x) => { x = clamp((x - a) / (b - a)); return x * x * (3 - 2 * x); };
const GO = 0.117, RUSH = 0.47, AT = [0.731, 0.91];   // when the feet catch fire, how long the slide takes, and where the panda stands inside a film frame
const SHAPE = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAKAAAABYCAAAAABXZaOFAAACN0lEQVR42u1aS3bDMAjEfb0RPhM6Ez0TnIkuar/aiZUospBYaHZxvBgz/AQCmJiYmJiYCA5kwdD8zMwoLD1iMTMz4aBWtH9wRH58IBhRZ7ITpILit2+APMYzpocnCECgKQhBAEJQBdX9F22vpUESi2XAhICHfzFCjDzgRD5P8GtcAj9JP7KKFIGiOeGT4PEkfs43Iwiqw5tjnFACNAt1QeIoMQkjrHEbVTEzEwybZooTzBAXRPqMX+dajGRWza8D1Y/pHQVGczef2Odgwv3jkEQ4lPl2bPzY2SWllh/98UPnmOFafgwAQITOSadeYDqWbjcfxJv8NgE4nsCb06Ezv3oDbqTYuSpfRHBxs7B7sOekji99i4prCTk3DZjxLS4MEnYegGE2OrnIgN78MjSkqLoIguTCo1nLr/mn6/u+XxAg/Qw4v3F5g+PeCMoNH3yR/tqd6nInby7LvOR+bOJricv7B+9tCr+fAta4obfEH1mFXQk2EAgp7vgt+5GxCEJ0gik4wRTcgjqiGN+eIDXMg+oQw00lvk3Quxrf1/iK4dKy4bpdTBbfKL6/6nAudcljGdM0DyYHDZoS1LV9omlbSTSN9mLfXCMdarGujQvq4mDEsltQqgiqdHx37bSTxfKJ4OnQ129fJ8X8TmfBjp0dl/I7fkvny2dI8mxI3MY0fGHsETt35BNJQQBA4mNg9BssZOv/TvF6A8cBLhiSyIubeTxsa1w6daDXIi8wHoh/ZVhhYmJioj9+AYdZI4B7jJSRAAAAAElFTkSuQmCC';
let gl, U, tex, run, ride, pic, next = false, now = null, near = false, here = false, raf = 0, ready = false, clock = 0, last = 0, drawn = -1, filled = 0, W = 0, H = 0, R = null, sharp = 1, slow = 0;

const VERT = 'attribute vec2 a; varying vec2 v; void main() { v = vec2(a.x * .5 + .5, .5 - a.y * .5); gl_Position = vec4(a, 0., 1.); }';
const FRAG = `precision highp float; varying vec2 v; uniform sampler2D t, k2; uniform vec2 film; uniform vec4 r; uniform vec2 z, f; uniform float h, p, s, heat, time, kind;
float n1(float x) { float i = floor(x), k = fract(x); k = k * k * (3. - 2. * k); return mix(fract(sin(i * 91.7) * 4375.5), fract(sin((i + 1.) * 91.7) * 4375.5), k); }
void main() {
  vec2 q = vec2(v.x, v.y * z.y / h); float x = q.x, sway = sin(time * .5) * .008;
  // the beam on the floor: thin and low while the panda is far, wide and close when it has arrived
  float top = mix(.15 + .38 * x + .34 * x * x, -.62 + 1.68 * x - .24 * x * x, p) + sway, low = mix(.36 + .35 * x + 2.1 * x * x, .98 + .6 * x, p) - sway;
  float a = smoothstep(top - .05, top + mix(.13, .17, p), q.y) * (1. - smoothstep(low - mix(.1, .3, p), low + .2, q.y)), k = (q.y - top) / max(.05, low - top);
  float left = smoothstep(.5, 0., x), rays = .86 + .14 * n1(k * 9. + 2.) + .08 * (n1(k * 23.) - .5);
  float gap = exp(-pow((q.y - .26 - x * .5) / .085, 2.)) * smoothstep(.42, .2, x) * p; a *= rays * (1. - .62 * gap) * mix(mix(.62, 1., smoothstep(0., .45, x)), 1., p);
  vec3 c = mix(vec3(.006, .002, .07), vec3(.012, .004, .18), smoothstep(.45, 1., x) * smoothstep(.75, .0, q.y));
  c += a * mix(vec3(.185, .012, .53), vec3(.50, .012, .64), left * smoothstep(.16, .5, q.y + .1 * (1. - p)) * mix(.3, 1., p));
  // the panda's long shadow, falling away from us
  vec2 m = vec2(z.x / h, 1.), e = (q - f) * m / s; float u = -e.y / .62, sx = e.x + u * 1.12, dark = 0.;
  if (u > -.05 && u < 1.1) { float r1 = mix(.004, .026, clamp(u, 0., 1.)); for (int i = 0; i < 12; i++) { float a1 = float(i) * 2.4, r2 = sqrt((float(i) + .5) / 12.) * r1; vec2 o = vec2((sx + cos(a1) * r2) / film.x + ${AT[0]}, ${AT[1]} - (u + sin(a1) * r2) / film.y); dark += texture2D(k2, o).r * step(0., o.x) * step(0., o.y); } } c *= 1. - .9 * (dark / 12.) * mix(1., .8, u);
  // firelight on the floor
  vec2 w = (q - f + vec2(.1, .01) * s) * m / s; c += vec3(1., .30, .05) * heat * (.20 * exp(-dot(w * vec2(1., 3.2), w * vec2(1., 3.2)) * 7.) + .05 * exp(-dot(w, w) * 3.));
  // the panda
  vec2 b = (v - r.xy) / r.zw; if (kind > .5 && b.x > 0. && b.x < 1. && b.y > 0. && b.y < 1.) { vec3 o; float al;
    if (kind > 1.5) { vec4 i = texture2D(t, b); o = i.rgb; al = i.a; } else { vec2 i = vec2(b.x, clamp(b.y, .002, .998) * .5); al = clamp((texture2D(t, i + vec2(0., .5)).g - .02) / .96, 0., 1.); o = min(texture2D(t, i).rgb, vec3(al)); }
    c = o + c * (1. - al); }
  c += (fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233)) + fract(time)) * 43758.5453) - .5) / 170.;   // a little grain, so the dark never shows steps
  gl_FragColor = vec4(c, 1.);
}`;

const plain = () => { stop(); card.classList.add('plain'); };   // no graphics chip: a still picture on a painted background

function setup() {
  gl = canvas.getContext('webgl', { alpha: false, antialias: false, powerPreference: 'high-performance' }); if (!gl) return false;
  const p = gl.createProgram(); for (const [type, src] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]]) { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); gl.attachShader(p, s); }
  gl.bindAttribLocation(p, 0, 'a'); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) { gl = null; return false; } gl.useProgram(p); U = Object.fromEntries(['r', 'z', 'f', 'h', 'p', 's', 'heat', 'time', 'kind', 'k2', 'film'].map((n) => [n, gl.getUniformLocation(p, n)]));
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  const smooth = () => { for (const [k, x] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, x); };
  const shape = gl.createTexture(), im = new Image(); im.onload = () => { if (!gl) return; gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, shape); smooth(); gl.texImage2D(gl.TEXTURE_2D, 0, gl.LUMINANCE, gl.LUMINANCE, gl.UNSIGNED_BYTE, im); gl.activeTexture(gl.TEXTURE0); if (!raf) draw(0); }; im.src = SHAPE; gl.uniform1i(U.k2, 1);   // the panda's outline, for the shadow
  tex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tex); smooth();
  canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); gl = null; plain(); }); return true;
}

// Where things are, in the card's own pixels
function measure() {
  const c = card.getBoundingClientRect(), b = box.getBoundingClientRect(); W = c.width; H = c.height; R = { x: b.left - c.left, y: b.top - c.top, w: b.width, h: b.height };
  const k = Math.min(devicePixelRatio || 1, 2, Math.max(1, (1568 / R.w) * 1.15)) * sharp, w = Math.round(W * k), h = Math.round(H * k); if (gl && (canvas.width !== w || canvas.height !== h)) { canvas.width = w; canvas.height = h; gl.viewport(0, 0, w, h); }
}
function draw(time) {
  if (!gl || !R) return; const done = now !== run && now !== null || filled === 2, u = done ? 1 : clamp((clock - GO) / RUSH), p = 1 - (1 - u) ** 1.7, size = 0.36 + 0.64 * (1 - (1 - u) ** 1.55), drop = 1 - (1 - u) ** 1.4;
  const X = R.x + R.w * AT[0], Y = R.y + R.h * AT[1], wide = W > 760, x = X - (wide ? 0.27 * W : 0.2 * W) * (1 - p), y = Y - (wide ? 0.48 * H : 0.3 * W) * (1 - drop), w = R.w * size, h = R.h * size, tall = Y / 0.88;
  const beat = Math.floor(time * 15), heat = done ? 1 : ease(GO - 0.02, GO + 0.16, clock);
  gl.uniform4f(U.r, (x - w * AT[0]) / W, (y - h * AT[1]) / H, w / W, h / H); gl.uniform2f(U.z, W, H); gl.uniform2f(U.film, R.w / tall, R.h / tall); gl.uniform1f(U.h, tall); gl.uniform2f(U.f, x / W, y / tall); gl.uniform1f(U.p, p); gl.uniform1f(U.s, size); gl.uniform1f(U.time, calm.matches ? 0 : time); gl.uniform1f(U.heat, heat * (0.82 + 0.18 * (Math.abs(Math.sin(beat * 12.9898) * 43758.5453) % 1))); gl.uniform1f(U.kind, filled); gl.drawArrays(gl.TRIANGLES, 0, 3);
}
function fill(v) {
  if (!gl || v.readyState < 2 || v.currentTime === drawn) return; drawn = v.currentTime; try { gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, v); filled = 1; } catch { gl = null; plain(); }
}
const rest = () => { if (!gl) return; measure(); if (run && !calm.matches) { now = run; clock = 0; if (filled !== 1) fill(run); } draw(performance.now() / 1000); };   // the panda in the distance, waiting

// The screen's own clock moves the panda, so the slide is smooth even between two film frames. It follows the film gently.
function loop(t) {
  raf = 0; if (!here || !gl) return; const dt = Math.min(0.1, (t - last) / 1000); last = t;
  if (now === run && !next && run.duration - run.currentTime < 0.07) song();
  if (now === run) { clock += dt * (clock - run.currentTime > 0.1 ? 0.4 : 1); const off = run.currentTime - clock; clock = Math.abs(off) > 0.5 ? run.currentTime : clock + off * Math.min(1, dt * 5); }
  slow = slow * 0.95 + dt * 0.05; if (slow > 0.03 && sharp > 0.6 && now !== run) { sharp *= 0.8; slow = 0.016; measure(); }   // a slow computer gets a softer picture, not a slower one
  fill(now); draw(t / 1000); raf = requestAnimationFrame(loop);
}
function stop() { cancelAnimationFrame(raf); raf = 0; run?.pause(); ride?.pause(); }
function start() {
  if (!ready || !here || !gl || calm.matches) return; stop(); measure(); now = run; next = false; drawn = -1; clock = 0; slow = 0.016; run.currentTime = 0; ride.currentTime = 0;
  run.play().catch((e) => { if (e.name !== 'AbortError') picture(); }); last = performance.now(); raf = requestAnimationFrame(loop);   // the clock runs at once and the film catches up, so nothing waits
}

// The song starts just before the slide ends, so there is no stop between the two films
function song() { if (!here) return; next = true; ride.play().then(() => { if (here && next) { now = ride; drawn = -1; } }, () => {}); }

function picture() {   // for people who switched movement off, and for films that don't load
  stop(); if (!gl) return plain(); if (pic) return; pic = new Image(); pic.crossOrigin = 'anonymous'; pic.onerror = plain;
  pic.onload = () => { if (!gl) return; gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, pic); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); filled = 2; now = null; measure(); draw(0); }; pic.src = new URL('rockstar.webp', import.meta.url).href;
}
function load() {
  if (run || pic || card.classList.contains('plain')) return; if (!gl && !setup()) return plain(); rest(); if (calm.matches || navigator.connection?.saveData) return picture();
  const small = R.w * Math.min(devicePixelRatio || 1, 2) < 1100 ? '-s' : '', film = (name) => Object.assign(document.createElement('video'), { crossOrigin: 'anonymous', muted: true, playsInline: true, preload: 'auto', src: new URL(`rockstar-${name}${small}.mp4`, import.meta.url).href });
  run = film('run'); ride = film('song'); ride.loop = true; run.addEventListener('loadeddata', () => { if (!here) rest(); });
  const late = setTimeout(() => { if (!ready) picture(); }, 9000); run.addEventListener('canplaythrough', () => { if (!pic) { ready = true; clearTimeout(late); start(); } }, { once: true });   // the song can finish loading during the slide
  for (const v of [run, ride]) { v.addEventListener('error', () => { ready = false; clearTimeout(late); picture(); }, { once: true }); v.load(); }
  run.addEventListener('ended', () => { if (!next) song(); });
}

new IntersectionObserver((es) => { if (es.some((e) => e.isIntersecting)) load(); }, { rootMargin: '250% 0px' }).observe(card);
// It starts when about half of the picture can be seen, and waits far away again once you have left
new IntersectionObserver((es) => { const e = es[es.length - 1], seen = e.intersectionRect.height / Math.min(e.boundingClientRect.height, e.rootBounds?.height ?? innerHeight);
  if (!here && seen > 0.42) { here = true; start(); } else if (here && seen < 0.04) { here = false; stop(); if (ready && !pic) { drawn = -1; run.currentTime = 0; run.addEventListener('seeked', () => { if (!here) { filled = 0; rest(); } }, { once: true }); } }
}, { threshold: Array.from({ length: 21 }, (_, i) => i / 20) }).observe(card);
new ResizeObserver(() => { if (!gl) return; measure(); if (!raf) draw(calm.matches ? 0 : performance.now() / 1000); }).observe(card);
calm.addEventListener('change', () => { if (calm.matches) picture(); else { pic = null; filled = 0; drawn = -1; now = null; if (run) { rest(); start(); } else load(); } });
