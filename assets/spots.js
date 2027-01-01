// The red panda in the work section: five short films on the five open spots, and one in the corner that is cut out (colours on top, its see-through mask below).
// They load quietly once the page is open, and only play while you can see them
const root = document.documentElement, calm = matchMedia('(prefers-reduced-motion: reduce)'), work = document.querySelector('.work'), list = document.querySelector('#tiles'), films = [...list.querySelectorAll('video')], pal = document.querySelector('.pal'), cv = pal.querySelector('canvas');
const corner = Object.assign(document.createElement('video'), { muted: true, loop: true, playsInline: true, preload: 'none', crossOrigin: 'anonymous', src: new URL('spot-promise.mp4', import.meta.url).href });
let near = false, on = false, raf = 0, gl = null, drawn = -1;

function cut() {   // draws the corner panda without its background
  gl = cv.getContext('webgl', { alpha: true, antialias: false, premultipliedAlpha: true }); if (!gl) return; const p = gl.createProgram();
  for (const [k, src] of [[gl.VERTEX_SHADER, 'attribute vec2 a; varying vec2 v; void main() { v = vec2(a.x * .5 + .5, .5 - a.y * .5); gl_Position = vec4(a, 0., 1.); }'], [gl.FRAGMENT_SHADER, 'precision highp float; varying vec2 v; uniform sampler2D t; void main() { float y = clamp(v.y, .002, .998) * .5, m = clamp((texture2D(t, vec2(v.x, y + .5)).g - .03) / .94, 0., 1.); gl_FragColor = vec4(min(texture2D(t, vec2(v.x, y)).rgb, vec3(m)), m); }']]) { const s = gl.createShader(k); gl.shaderSource(s, src); gl.compileShader(s); gl.attachShader(p, s); }
  gl.bindAttribLocation(p, 0, 'a'); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) { gl = null; return; } gl.useProgram(p); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); for (const [k, x] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, x);
  cv.addEventListener('webglcontextlost', () => { gl = null; pal.classList.remove('alive'); });
}
function paint() {
  raf = 0; if (!on || !gl) return; raf = requestAnimationFrame(paint); if (corner.readyState < 2 || corner.currentTime === drawn) return; drawn = corner.currentTime;
  try { gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, corner); } catch { gl = null; pal.classList.remove('alive'); return; } gl.viewport(0, 0, cv.width, cv.height); gl.drawArrays(gl.TRIANGLES, 0, 3); pal.classList.add('alive');
}
function check() {
  const go = near && list.style.visibility !== 'hidden' && !document.hidden && !calm.matches && !root.classList.contains('covered'); if (go === on) return; on = go;
  for (const v of [...films, corner]) { if (on) v.play().catch(() => {}); else v.pause(); }   // where films may not start by themselves, the still picture stays
  if (on && !gl) cut(); if (on && !raf) raf = requestAnimationFrame(paint);
}
new IntersectionObserver(([e]) => { near = e.isIntersecting; check(); }).observe(work);
new MutationObserver(check).observe(list, { attributes: true, attributeFilter: ['style'] }); new MutationObserver(check).observe(root, { attributes: true, attributeFilter: ['class'] });
document.addEventListener('visibilitychange', check); calm.addEventListener('change', check);
const fetchAll = () => { if (calm.matches || navigator.connection?.saveData) return; for (const v of [...films, corner]) if (v.preload === 'none') v.preload = 'auto'; };
const wait = setInterval(() => { if (root.classList.contains('op-done')) { clearInterval(wait); setTimeout(fetchAll, 1200); } }, 400);
