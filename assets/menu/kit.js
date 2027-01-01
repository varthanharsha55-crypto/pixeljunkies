// Building blocks for the 3D objects
import { THREE, soft, rounded, arrow, studio } from '../shapes.js';
const bit = () => { const q = 0.38, s = new THREE.Shape(); s.moveTo(-q, -q); s.lineTo(q, -q); s.lineTo(q, q); s.lineTo(-q, q); s.closePath(); const g = new THREE.ExtrudeGeometry(s, { depth: 0.76, bevelSize: 0.12, bevelThickness: 0.12, bevelSegments: 1 }); g.translate(0, 0, -0.38); return g; };
// ---- building blocks for the detailed objects below
const TAU = Math.PI * 2, INK = '#160b55', BLUE = '#5c14ff', YEL = '#ffc400', PINK = '#ff86ec', CORAL = '#ff4a2b', MINT = '#2bd2a1', CREAM = '#fffaf0', HUES = [YEL, PINK, CORAL, MINT, BLUE], quiet = matchMedia('(prefers-reduced-motion: reduce)');
const std = (color, roughness = 0.38, o = {}) => new THREE.MeshStandardMaterial({ color, roughness, ...o }), steel = () => std('#dcd6cc', 0.24, { metalness: 0.9 }), group = (...m) => { const g = new THREE.Group(); m.length && g.add(...m); return g; };
const at = (o, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) => { o.position.set(x, y, z); o.rotation.set(rx, ry, rz); return o; }, put = (geo, m, ...p) => at(new THREE.Mesh(geo, typeof m === 'string' ? std(m) : m), ...p);
const turned = (pts, n = 56) => new THREE.LatheGeometry(pts.map(([x, y]) => new THREE.Vector2(x, y)), n), disc = (r, h) => turned([[0, -h], [r, -h], [r, h - 0.03], [r - 0.03, h], [0, h]]), hoop = (r, t, n = 64) => new THREE.TorusGeometry(r, t, 12, n), rod = (a, b, h, n = 32) => new THREE.CylinderGeometry(a, b, h, n), orb = (r, n = 24) => new THREE.SphereGeometry(r, n, n * 0.75), pipe = (pts, r) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p))), 32, r, 10);
// A flat shape with thickness. Points that lie on top of each other are taken out, and light runs smoothly over the edges
const plate = (shape, depth, bevel, pts = 12) => {
  const tidy = (a) => { const o = []; for (const p of a) if (!o.length || p.distanceTo(o[o.length - 1]) > 0.002) o.push(p); while (o.length > 3 && o[0].distanceTo(o[o.length - 1]) < 0.002) o.pop(); return o; }, base = new THREE.Shape(tidy(shape.getPoints(pts))); base.holes = shape.holes.map((q) => new THREE.Path(tidy(q.getPoints(40))));
  const g = new THREE.ExtrudeGeometry(base, { depth, bevelSize: bevel * 0.85, bevelThickness: bevel, bevelSegments: bevel > 0.06 ? 4 : 2 }); g.translate(0, 0, -depth / 2); const p = g.attributes.position, n = g.attributes.normal, spot = new Map(), own = []; for (let i = 0; i < p.count; i++) { const k = [p.getX(i), p.getY(i), p.getZ(i)].map((v) => Math.round(v * 400)).join(), v = new THREE.Vector3().fromBufferAttribute(n, i); own.push(v); spot.has(k) ? spot.get(k).push(v) : spot.set(k, [v]); v.k = k; }
  own.forEach((v, i) => { if (Math.abs(v.z) > 0.999) return; const m = new THREE.Vector3(); for (const q of spot.get(v.k)) if (q.dot(v) > 0.72) m.add(q); m.normalize(); n.setXYZ(i, m.x, m.y, m.z); }); return g;
};
const slab = (w, h, d, r = 0.06) => plate(rounded(w - r * 1.7, h - r * 1.7, Math.min(r, (Math.min(w, h) - r * 1.7) * 0.49)), Math.max(0.01, d - r * 2), r, 5);
// A crowd of pixels: set(i, x, y, z, size, turn) places one
const crowd = (n, m = std('#ffffff', 0.4)) => { const o = new THREE.InstancedMesh(bit(), m, n), d = new THREE.Object3D(); o.frustumCulled = false; for (let i = 0; i < n; i++) o.setColorAt(i, new THREE.Color(HUES[i % 5])); o.set = (i, x, y, z, s, a = 0) => { d.position.set(x, y, z); d.rotation.set(a, a * 1.3, a * 0.4); d.scale.setScalar(Math.max(0.0001, s)); d.updateMatrix(); o.setMatrixAt(i, d.matrix); }; for (let i = 0; i < n; i++) o.set(i, 0, 0, 0, 0); return o; };
const wave = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); }, dice = (s) => () => (s = (s * 16807) % 2147483647) / 2147483647;
// Look and camera for these objects: "tall" is how many steps fit in the height of the canvas
const frame = (g, tall) => { g.tone = THREE.NeutralToneMapping; g.air = '#b9b2a8'; g.glow = '#ffd9bd'; g.cam = new THREE.PerspectiveCamera(10, 1, 1, 80); g.cam.position.z = tall / 2 / Math.tan((5 * Math.PI) / 180); g.state = () => 'on'; g.after = () => {}; return g; };

export { THREE, soft, rounded, arrow, studio, TAU, INK, BLUE, YEL, PINK, CORAL, MINT, CREAM, HUES, quiet, std, steel, group, at, put, turned, disc, hoop, rod, orb, pipe, plate, slab, crowd, wave, dice };
