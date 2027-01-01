// The globe in the partners section. It arrives as a closed ball, its pieces spread apart while you scroll, and it closes again further down.
import { THREE } from './shapes.js';

// Outlines of the pieces, left and middle columns, in thousandths of the radius. The right column is the left one mirrored
const CUT = {
  lt: [-850,527,-865,498,-867,484,-863,467,-856,457,-846,448,-836,443,-824,440,-613,440,-599,444,-591,449,-581,459,-575,469,-545,607,-526,684,-499,772,-496,787,-500,803,-511,819,-525,828,-543,831,-556,829,-564,825,-607,794,-653,757,-702,712,-757,653,-817,576],
  lm: [-999,-59,-995,-86,-995,-106,-986,-168,-977,-213,-964,-263,-959,-273,-949,-283,-939,-289,-925,-292,-642,-292,-626,-289,-612,-281,-603,-269,-597,-253,-597,-236,-605,-162,-605,-135,-609,-90,-609,-28,-611,-1,-609,147,-605,193,-603,251,-607,267,-618,281,-628,288,-644,292,-923,292,-937,290,-952,281,-962,269,-968,251,-982,189,-994,108,-999,57,-999,-1],
  lb: [-817,-576,-784,-620,-755,-655,-704,-710,-653,-757,-609,-792,-572,-820,-531,-846,-512,-849,-500,-847,-492,-843,-482,-836,-475,-826,-469,-807,-472,-789,-497,-719,-515,-663,-534,-595,-563,-471,-568,-461,-574,-453,-593,-443,-605,-440,-820,-440,-838,-444,-851,-451,-860,-461,-864,-469,-867,-484,-864,-502,-843,-537],
  ct: [-394,603,-419,488,-417,471,-409,457,-397,447,-380,441,380,441,397,447,407,455,415,467,419,481,419,492,403,564,378,663,346,762,311,851,287,904,264,949,255,961,240,970,168,986,106,995,59,999,-59,999,-141,990,-211,977,-244,968,-255,961,-263,952,-298,879,-332,799,-366,700],
  cm: [-459,-121,-454,-178,-446,-257,-441,-269,-436,-277,-428,-284,-418,-289,-401,-292,403,-292,418,-289,432,-281,440,-271,446,-257,454,-178,459,-121,463,7,461,145,454,240,451,261,445,273,436,283,424,289,407,292,-409,292,-424,289,-438,281,-446,271,-452,255,-461,147,-461,98,-463,81,-463,-1],
  cb: [-309,-797,-269,-881,-226,-958,-217,-968,-207,-976,-191,-982,-141,-990,-53,-999,57,-999,141,-990,191,-982,211,-973,224,-960,258,-902,295,-828,312,-791,351,-690,377,-605,394,-543,406,-490,406,-477,400,-463,393,-453,382,-446,366,-440,-368,-441,-387,-448,-396,-457,-403,-469,-407,-486,-389,-562,-367,-638,-346,-702],
};
const ROWS = { t: 1, m: 0, b: -1 }, V = THREE.Vector3, TAU = Math.PI * 2;

// One piece: its outline laid on a ball, with round edges and some thickness
function shell(flat, thick = 0.15, edge = 0.036) {
  const line = []; for (let i = 0; i < flat.length; i += 2) line.push([flat[i] / 1000, flat[i + 1] / 1000]);
  const rim = []; line.forEach((p, i) => { const q = line[(i + 1) % line.length], n = Math.max(1, Math.ceil(Math.hypot(q[0] - p[0], q[1] - p[1]) / 0.06)); for (let k = 0; k < n; k++) rim.push([p[0] + ((q[0] - p[0]) * k) / n, p[1] + ((q[1] - p[1]) * k) / n]); });
  const dir = rim.map(([x, y]) => { const r = Math.hypot(x, y), s = r > 0.9 ? (0.9 + 0.1 * Math.min(1, (r - 0.9) / 0.065)) / r : 1; x *= s; y *= s; return new V(x, y, Math.sqrt(Math.max(0, 1 - x * x - y * y))); }), N = dir.length, mid = dir.reduce((a, b) => a.add(b), new V()).normalize();   // pieces that touch the edge of the picture reach all the way to the middle of the ball
  const inward = dir.map((d, i) => new V().crossVectors(d, dir[(i + 1) % N].clone().sub(dir[(i + N - 1) % N])).normalize());
  const pos = [], nor = [], rimness = [], deep = [], idx = []; let rows = 0;
  // inset: how far in from the outline, h: height, toMid: 1 is the middle of the piece, up: which way the surface looks, 1 out of the ball, 0 sideways, -1 into it
  const row = (inset, h, toMid, up, e, dark) => { for (let i = 0; i < N; i++) { const p = dir[i].clone().addScaledVector(inward[i], inset).normalize(); if (toMid) p.lerp(mid, toMid).normalize(); const n = p.clone().multiplyScalar(up).addScaledVector(inward[i], -Math.sqrt(1 - up * up)).normalize(); p.multiplyScalar(1 + h); pos.push(p.x, p.y, p.z); nor.push(n.x, n.y, n.z); rimness.push(e); deep.push(dark); } if (rows++) { const a = (rows - 2) * N, b = a + N; for (let i = 0; i < N; i++) { const j = (i + 1) % N; idx.push(a + i, a + j, b + i, b + i, a + j, b + j); } } };
  for (const m of [1, 0.75, 0.5, 0.25, 0]) row(edge * 0.9, -thick, m, -1, 0, 1); row(edge * 0.27, -thick + edge * 0.27, 0, -0.7, 0, 1); row(0, -thick + edge, 0, 0, 0, 0.85); row(0, -edge * 1.6, 0, 0, 0.4, 0.3);
  for (let i = 0; i <= 5; i++) { const a = (i / 5) * Math.PI / 2; row(edge * 0.9 * (1 - Math.cos(a)), edge * (Math.sin(a) - 1), 0, Math.sin(a), 1 - i * 0.06, 0); }
  row(edge * 0.9, 0, 0.05, 1, 0.12, 0); for (const m of [0.1, 0.28, 0.46, 0.64, 0.82, 1]) row(edge * 0.9, 0, m, 1, 0, 0);
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('aRim', new THREE.Float32BufferAttribute(rimness, 1)); g.setAttribute('aDeep', new THREE.Float32BufferAttribute(deep, 1)); g.setIndex(idx); return g;
}
const mirror = (f) => { const o = []; for (let i = f.length - 2; i >= 0; i -= 2) o.push(-f[i], f[i + 1]); return o; };

const ease = (x) => { x = Math.min(1, Math.max(0, x)); return x * x * x * (x * (x * 6 - 15) + 10); };
export function globe(el) {
  const g = new THREE.Group(), ball = new THREE.Group(), calm = matchMedia('(prefers-reduced-motion: reduce)'), sec = el.closest('section'); g.add(ball);
  // Blue glass with the colours of the picture: bright cyan at the top left, deep blue at the bottom right, whichever way the ball is turned
  const skin = new THREE.MeshPhysicalMaterial({ color: '#fff', roughness: 0.5, clearcoat: 0.55, clearcoatRoughness: 0.16, envMapIntensity: 0.3, toneMapped: false });
  skin.onBeforeCompile = (s) => {
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float aRim, aDeep; varying float vRim, vDeep; varying vec2 vSpot;').replace('#include <project_vertex>', '#include <project_vertex>\nvRim = aRim; vDeep = aDeep; vSpot = mvPosition.xy;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
      varying float vRim, vDeep; varying vec2 vSpot;
      vec3 tint(float t) { vec3 a = vec3(.03, .86, .93), b = vec3(.06, .60, .90), c = vec3(.07, .44, .90), d = vec3(.07, .33, .88), e = vec3(.03, .13, .80), f = vec3(.03, .08, .74);
        vec3 k = t < .2 ? mix(a, b, t / .2) : t < .4 ? mix(b, c, (t - .2) / .2) : t < .58 ? mix(c, d, (t - .4) / .18) : t < .82 ? mix(d, e, (t - .58) / .24) : mix(e, f, (t - .82) / .18); return pow(k, vec3(2.2)); }`)
      .replace('#include <color_fragment>', `float way = clamp(.5 + (vSpot.x - vSpot.y) * .36, 0., 1.); vec3 hue = tint(way), lit = mix(hue, tint(max(0., way - .34)) * 1.15 + .02, vRim * .75); hue = mix(lit, tint(.9) * .55, vDeep); diffuseColor.rgb = hue * .42;`)
      .replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance = hue * .56;');
  };
  const pieces = [];
  for (const [name, flat] of Object.entries(CUT)) for (const side of name[0] === 'l' ? [-1, 1] : [0]) {
    const geo = shell(side > 0 ? mirror(flat) : flat), row = ROWS[name[1]];
    for (const back of [0, 1]) { const h = new THREE.Group(), m = new THREE.Mesh(geo, skin); h.rotation.y = back * Math.PI; h.add(m); ball.add(h); pieces.push({ m, shut: [-side * 0.137, -row * 0.14, side && row ? 0 : side ? -0.04 : row ? -0.07 : -0.13], way: new V(side * 0.8, row * 0.8, side && row ? 0.28 : side || row ? 0.5 : 0.85), late: (side + 1) * 0.06 + (1 - row) * 0.06 }); }
  }
  // Little pixels that were hiding inside
  const dots = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshPhysicalMaterial({ roughness: 0.35, clearcoat: 1, toneMapped: false, emissive: '#fff', emissiveIntensity: 0.06 }), 28), o = new THREE.Object3D(), spots = []; dots.frustumCulled = false; g.add(dots);
  for (let i = 0; i < 28; i++) { const y = 1 - ((i + 0.5) / 28) * 2, r = Math.sqrt(1 - y * y), a = i * 2.39996; spots.push([Math.cos(a) * r, y, Math.sin(a) * r, 0.5 + ((i * 0.618) % 1) * 0.5, i]); dots.setColorAt(i, new THREE.Color(['#08dcef', '#1a6bff', '#ffc400', '#0a1fc4', '#08dcef', '#ff5638'][i % 6])); }

  let open = null, turn = 0, last = 0;
  g.glow = '#2a7bff'; g.after = () => {};
  g.move = (t, mx, my) => {
    const dt = Math.min(0.05, Math.max(0, t - last)); last = t; let want = 0, spin = 0;
    if (calm.matches) { open = 0.46; turn = 0; el.style.transform = ''; } else {
      // Where the globe is on the screen: 1 at the bottom edge, 0 at the top. It also sinks a little, so it stays with you for longer
      const H = innerHeight, size = el.offsetHeight, rest = (sec.getBoundingClientRect().top + el.offsetTop + size / 2) / H, sink = parseFloat(getComputedStyle(el).getPropertyValue('--sink')) || 0, y = rest + (ease((0.72 - rest) / 0.85) * sink * size) / H;
      el.style.transform = `translateY(${(ease((0.72 - rest) / 0.85) * sink * size).toFixed(1)}px)`;
      want = Math.min(ease((0.84 - y) / 0.26), ease((y - 0.17) / 0.25)); spin = (1 - ease((1.1 - y) / 0.38)) * -Math.PI + (1 - ease((y + 0.02) / 0.3)) * Math.PI;   // it rolls in closed, opens, closes and rolls on
      const k = open === null ? 1 : 1 - Math.exp(-dt * 7); open = (open ?? want) + (want - (open ?? want)) * k; turn += (spin - turn) * k;
    }
    const live = calm.matches ? 0 : 1, breath = Math.sin(t * 1.7) * 0.02 * open * live;
    ball.rotation.set(0.05 * live + my * 0.14, turn + (Math.sin(t * 0.7) * 0.13 + mx * 0.24) * live, 0); g.rotation.z = (1 - open) * -0.3 * live + Math.sin(t * 0.9) * 0.03 * live; g.position.y = Math.sin(t * 1.3) * 0.04 * live; g.scale.setScalar(1.02);
    for (const p of pieces) { const k = ease(Math.min(1, Math.max(0, open * 1.24 - p.late))), shut = 1 - Math.min(1, k / 0.46), far = Math.max(0, k - 0.46) / 0.54 * 0.24 + breath; p.m.position.set(p.shut[0] * shut + p.way.x * far, p.shut[1] * shut + p.way.y * far, p.shut[2] * shut + p.way.z * far); }
    dots.visible = open > 0.3 && live > 0; if (dots.visible) { const k = ease((open - 0.3) / 0.7); for (const [x, y, z, s, i] of spots) { const a = t * 0.35 * s + i, r = 0.55 + k * (0.62 + s * 0.22), c = Math.cos(a * 0.4), q = Math.sin(a * 0.4); o.position.set((x * c - z * q) * r, y * r * 0.98 + Math.sin(t * 1.5 + i) * 0.03, (x * q + z * c) * r); o.rotation.set(a, a * 1.3, 0); o.scale.setScalar(Math.max(0.0001, k * (0.035 + s * 0.045))); o.updateMatrix(); dots.setMatrixAt(i, o.matrix); } dots.instanceMatrix.needsUpdate = true; }
  };
  return g;
}
