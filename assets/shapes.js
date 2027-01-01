// Shared clay shapes and materials, used by the room and by the floating stickers.
import * as THREE from './three.module.min.js';
export { THREE };
export const C = { blue: '#2f22ff', ink: '#130a4d', cream: '#fff8e6', yellow: '#ffc400', pink: '#ff9fc6', coral: '#ff5638', mint: '#35d6a8', sky: '#69b8ff' };

let grain;
function noise() {                                            // fine bumps, so surfaces read as clay
  if (grain) return grain;
  const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'), d = x.createImageData(128, 128);
  let s = 7; for (let i = 0; i < d.data.length; i += 4) { s = (s * 16807) % 2147483647; d.data[i] = d.data[i + 1] = d.data[i + 2] = 105 + (s % 150); d.data[i + 3] = 255; }
  x.putImageData(d, 0, 0); grain = new THREE.CanvasTexture(c); grain.wrapS = grain.wrapT = THREE.RepeatWrapping; grain.repeat.set(3, 3); return grain;
}
export const clay = (color, o = {}) => new THREE.MeshPhysicalMaterial({ color, roughness: 0.52, clearcoat: 0.25, clearcoatRoughness: 0.45, bumpMap: noise(), bumpScale: 0.35, ...o });
export const mesh = (g, m, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(g, typeof m === 'string' ? clay(m) : m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; return o; };

export function rounded(w, h, r) {
  const s = new THREE.Shape(), x = w / 2, y = h / 2;
  s.moveTo(-x + r, -y); s.lineTo(x - r, -y); s.absarc(x - r, -y + r, r, -Math.PI / 2, 0); s.lineTo(x, y - r); s.absarc(x - r, y - r, r, 0, Math.PI / 2);
  s.lineTo(-x + r, y); s.absarc(-x + r, y - r, r, Math.PI / 2, Math.PI); s.lineTo(-x, -y + r); s.absarc(-x + r, -y + r, r, Math.PI, Math.PI * 1.5); return s;
}
export const puff = (shape, depth, bevel) => { const g = new THREE.ExtrudeGeometry(shape, { depth, bevelSize: bevel * 0.85, bevelThickness: bevel, bevelSegments: 10, curveSegments: 20 }); g.translate(0, 0, -depth / 2); return g; };
// Joins the facets of a shape, so a glossy surface reflects smoothly
export const smooth = (g) => { const p = g.attributes.position, n = g.attributes.normal, sum = new Map(), key = (i) => [p.getX(i), p.getY(i), p.getZ(i)].map((v) => Math.round(v * 500)).join(); for (let i = 0; i < p.count; i++) { const k = key(i), v = sum.get(k) || new THREE.Vector3(); sum.set(k, v.add(new THREE.Vector3(n.getX(i), n.getY(i), n.getZ(i)))); } for (let i = 0; i < p.count; i++) { const v = sum.get(key(i)).clone().normalize(); n.setXYZ(i, v.x, v.y, v.z); } return g; };
export const box = (w, h, d, r = 0.12) => puff(rounded(w - r * 1.7, h - r * 1.7, Math.min(r, (Math.min(w, h) - r * 1.7) * 0.49)), Math.max(0.01, d - r * 2), r);
// A polygon with soft corners
export function soft(points, r) {
  const s = new THREE.Shape(), n = points.length, v = points.map(([x, y]) => new THREE.Vector2(x, y));
  v.forEach((p, i) => { const a = v[(i + n - 1) % n], b = v[(i + 1) % n], q = Math.min(r, p.distanceTo(a) / 2.1, p.distanceTo(b) / 2.1), s1 = p.clone().lerp(a, q / p.distanceTo(a)), s2 = p.clone().lerp(b, q / p.distanceTo(b)); i ? s.lineTo(s1.x, s1.y) : s.moveTo(s1.x, s1.y); s.quadraticCurveTo(p.x, p.y, s2.x, s2.y); });
  s.closePath(); return s;
}
export const arrow = (k = 1, r = 0.12) => soft([[-0.62, 1.0], [-0.62, -0.72], [-0.2, -0.36], [0.06, -1.0], [0.44, -0.84], [0.2, -0.24], [0.74, -0.2]].map(([x, y]) => [x * k, y * k]), r * k);
export const petals = (n, inner, outer) => { const s = new THREE.Shape(); for (let i = 0; i <= 180; i++) { const a = (i / 180) * Math.PI * 2, r = inner + (outer - inner) * Math.pow(Math.abs(Math.cos((a * n) / 2)), 0.75); i ? s.lineTo(Math.cos(a) * r, Math.sin(a) * r) : s.moveTo(r, 0); } return s; };
export const heart = (k = 1) => { const s = new THREE.Shape(); s.moveTo(0, -0.8 * k); s.bezierCurveTo(-1.5 * k, 0.2 * k, -0.8 * k, 1.15 * k, 0, 0.45 * k); s.bezierCurveTo(0.8 * k, 1.15 * k, 1.5 * k, 0.2 * k, 0, -0.8 * k); return s; };
export const tube = (pts, r, m) => mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p))), 96, r, 16), m);
export const ball = (r, m, x, y, z, sx = 1, sy = 1, sz = 1) => { const o = mesh(new THREE.SphereGeometry(r, 32, 24), m, x, y, z); o.scale.set(sx, sy, sz); return o; };

// Two eyes that can look around and blink
export function eyes(r, gap, x, y, z) {
  const g = new THREE.Group(), white = new THREE.MeshPhysicalMaterial({ color: '#fff', roughness: 0.15, clearcoat: 1 }), black = new THREE.MeshPhysicalMaterial({ color: C.ink, roughness: 0.15, clearcoat: 1 });
  g.pupils = [];
  for (const k of [-1, 1]) { const e = ball(r, white, (k * gap) / 2, 0, 0, 1, 1.12, 0.55), p = ball(r * 0.52, black, (k * gap) / 2, 0, r * 0.42, 1, 1.1, 0.4); e.castShadow = p.castShadow = false; g.add(e, p); g.pupils.push(p); }
  g.position.set(x, y, z);
  g.look = (lx, ly, t, seed) => { g.pupils.forEach((p, i) => { p.position.x = ((i * 2 - 1) * gap) / 2 + lx * r * 0.42; p.position.y = ly * r * 0.42; }); const b = (t * 0.27 + seed) % 1; g.scale.y = b > 0.965 ? 0.08 : 1; };
  return g;
}
export const smile = (w, x, y, z, color = C.ink, open = false) => {
  if (open) { const s = new THREE.Shape(); s.moveTo(-w / 2, 0); s.quadraticCurveTo(0, -w * 0.9, w / 2, 0); s.closePath(); const o = mesh(puff(s, 0.01, 0.025), clay(color), x, y, z); o.castShadow = false; return o; }
  const o = tube([[-w / 2, 0, 0], [0, -w * 0.32, 0.02], [w / 2, 0, 0]], w * 0.075, clay(color)); o.position.set(x, y, z); o.castShadow = false; return o;
};
export function studio(renderer, tint = '#6a62c8') {
  const s = new THREE.Scene(); s.background = new THREE.Color(tint);
  const add = (color, k, w, h, x, y, z) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(k), side: 2 })); m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m); };
  add('#fff', 6, 6, 4, -4, 7, 5); add('#ff9fc6', 4, 3, 8, 8, 1, 2); add('#69b8ff', 3, 3, 8, -8, 0, 1); add('#fff', 3, 8, 1, 0, 4, -8);
  const p = new THREE.PMREMGenerator(renderer), t = p.fromScene(s, 0.04).texture; p.dispose(); return t;
}
