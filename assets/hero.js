// The opening scene: the interactive ninja red panda with ten rings, one for each service.
// ---------- part: shapes.js
import * as THREE from './three.module.min.js';
var C = { blue: "#2f22ff", ink: "#130a4d", cream: "#fff8e6", yellow: "#ffc400", pink: "#ff9fc6", coral: "#ff5638", mint: "#35d6a8", sky: "#69b8ff" };
var grain;
function noise() {
  if (grain) return grain;
  const c = document.createElement("canvas");
  c.width = c.height = 128;
  const x = c.getContext("2d"), d = x.createImageData(128, 128);
  let s = 7;
  for (let i = 0; i < d.data.length; i += 4) {
    s = s * 16807 % 2147483647;
    d.data[i] = d.data[i + 1] = d.data[i + 2] = 105 + s % 150;
    d.data[i + 3] = 255;
  }
  x.putImageData(d, 0, 0);
  grain = new THREE.CanvasTexture(c);
  grain.wrapS = grain.wrapT = THREE.RepeatWrapping;
  grain.repeat.set(3, 3);
  return grain;
}
var clay = (color, o = {}) => new THREE.MeshPhysicalMaterial({ color, roughness: 0.52, clearcoat: 0.25, clearcoatRoughness: 0.45, bumpMap: noise(), bumpScale: 0.35, ...o });
var mesh = (g, m, x = 0, y = 0, z = 0) => {
  const o = new THREE.Mesh(g, typeof m === "string" ? clay(m) : m);
  o.position.set(x, y, z);
  o.castShadow = o.receiveShadow = true;
  return o;
};
function rounded(w, h, r) {
  const s = new THREE.Shape(), x = w / 2, y = h / 2;
  s.moveTo(-x + r, -y);
  s.lineTo(x - r, -y);
  s.absarc(x - r, -y + r, r, -Math.PI / 2, 0);
  s.lineTo(x, y - r);
  s.absarc(x - r, y - r, r, 0, Math.PI / 2);
  s.lineTo(-x + r, y);
  s.absarc(-x + r, y - r, r, Math.PI / 2, Math.PI);
  s.lineTo(-x, -y + r);
  s.absarc(-x + r, -y + r, r, Math.PI, Math.PI * 1.5);
  return s;
}
var puff = (shape, depth, bevel) => {
  const fine = bevel > 0.01, g = new THREE.ExtrudeGeometry(shape, { depth, bevelSize: bevel * 0.85, bevelThickness: bevel, bevelSegments: fine ? 10 : 1, curveSegments: fine ? 20 : 2 });
  g.translate(0, 0, -depth / 2);
  return g;
};
var box = (w, h, d, r = 0.12) => puff(rounded(w - r * 1.7, h - r * 1.7, Math.min(r, (Math.min(w, h) - r * 1.7) * 0.49)), Math.max(0.01, d - r * 2), r);
function soft(points, r) {
  const s = new THREE.Shape(), n = points.length, v = points.map(([x, y]) => new THREE.Vector2(x, y));
  v.forEach((p, i) => {
    const a = v[(i + n - 1) % n], b = v[(i + 1) % n], q = Math.min(r, p.distanceTo(a) / 2.1, p.distanceTo(b) / 2.1), s1 = p.clone().lerp(a, q / p.distanceTo(a)), s2 = p.clone().lerp(b, q / p.distanceTo(b));
    i ? s.lineTo(s1.x, s1.y) : s.moveTo(s1.x, s1.y);
    s.quadraticCurveTo(p.x, p.y, s2.x, s2.y);
  });
  s.closePath();
  return s;
}
function studio(renderer2, tint = "#6a62c8") {
  const s = new THREE.Scene();
  s.background = new THREE.Color(tint);
  const add = (color, k, w, h, x, y, z) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(k), side: 2 }));
    m.position.set(x, y, z);
    m.lookAt(0, 0, 0);
    s.add(m);
  };
  add("#fff", 6, 6, 4, -4, 7, 5);
  add("#ff9fc6", 4, 3, 8, 8, 1, 2);
  add("#69b8ff", 3, 3, 8, -8, 0, 1);
  add("#fff", 3, 8, 1, 0, 4, -8);
  const p = new THREE.PMREMGenerator(renderer2), t = p.fromScene(s, 0.04).texture;
  p.dispose();
  return t;
}

// ---------- part: kit.js
var kept = /* @__PURE__ */ new Map();
var keep = (key3, make) => kept.get(key3) ?? kept.set(key3, make()).get(key3);
var paint = (color, o) => keep(color + JSON.stringify(o ?? ""), () => new THREE.MeshStandardMaterial({ color, roughness: 0.6, ...o }));
var gloss = (color) => keep("g" + color, () => new THREE.MeshPhysicalMaterial({ color, roughness: 0.2, clearcoat: 1, clearcoatRoughness: 0.08 }));
var TAU = Math.PI * 2;
var blob = (r, m, x = 0, y = 0, z = 0, sx = 1, sy = 1, sz = 1, n = 20) => {
  const o = mesh(new THREE.SphereGeometry(r, n, Math.round(n * 0.7)), m, x, y, z);
  o.scale.set(sx, sy, sz);
  return o;
};
var cyl = (a, b, h, m, x = 0, y = 0, z = 0, n = 24) => mesh(new THREE.CylinderGeometry(a, b, h, n), m, x, y, z);
var ring = (r, t, m, x = 0, y = 0, z = 0, n = 28) => mesh(new THREE.TorusGeometry(r, t, 10, n), m, x, y, z);
var turn = (o, x = 0, y = 0, z = 0) => {
  o.rotation.set(x, y, z);
  return o;
};
var at = (o, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) => {
  o.position.set(x, y, z);
  o.rotation.set(rx, ry, rz);
  return o;
};
var group = (...o) => {
  const g = new THREE.Group();
  g.add(...o);
  return g;
};
function limb(pts, rads, m, n = 26, sides = 14) {
  const c = new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p))), f = c.computeFrenetFrames(n), pos = [], nor = [], uv = [], idx = [], v = new THREE.Vector3(), rad = (t) => {
    const x = t * (rads.length - 1), i = Math.min(rads.length - 2, Math.floor(x)), k = x - i, s = k * k * (3 - 2 * k);
    return rads[i] + (rads[i + 1] - rads[i]) * s;
  };
  for (let i = 0; i <= n; i++) {
    const p = c.getPointAt(i / n), r = rad(i / n);
    for (let j = 0; j <= sides; j++) {
      const a2 = j / sides * TAU;
      v.copy(f.normals[i]).multiplyScalar(Math.cos(a2)).addScaledVector(f.binormals[i], Math.sin(a2));
      pos.push(p.x + v.x * r, p.y + v.y * r, p.z + v.z * r);
      nor.push(v.x, v.y, v.z);
      uv.push(j / sides, i / n);
      if (i < n && j < sides) {
        const q = i * (sides + 1) + j, w = q + sides + 1;
        idx.push(q, q + 1, w, w, q + 1, w + 1);
      }
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("normal", new THREE.Float32BufferAttribute(nor, 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  const a = c.getPointAt(0), b = c.getPointAt(1);
  return group(mesh(g, m), blob(rads[0], m, a.x, a.y, a.z, 1, 1, 1, Math.min(sides, 14)), blob(rads.at(-1), m, b.x, b.y, b.z, 1, 1, 1, rads.at(-1) < 0.06 ? 8 : Math.min(sides, 14)));
}

// ---------- part: rig.js
var V = (p) => new THREE.Vector3(...p);
var SHELLS = { n: 20 };
function hairy(base) {
  const { len, dens, droop } = base.userData.fur, m = new THREE.MeshStandardMaterial({ color: base.color, map: base.map, roughness: 0.9, alphaToCoverage: true });
  m.onBeforeCompile = (s) => {
    s.uniforms.uF = { value: new THREE.Vector4(len, dens, droop, SHELLS.n) };
    s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nattribute vec3 rest; varying vec3 vRest; varying float vH; uniform vec4 uF;").replace("#include <begin_vertex>", "vH = (float(gl_InstanceID) + 1.) / uF.w; vRest = rest; vec3 transformed = position + objectNormal * uF.x * vH; transformed += vec3(0.25, -1., 0.1) * uF.x * uF.z * vH * vH;");
    s.fragmentShader = s.fragmentShader.replace("#include <common>", "#include <common>\nvarying vec3 vRest; varying float vH; uniform vec4 uF;").replace("#include <map_fragment>", `#include <map_fragment>
      vec3 q = vRest * uF.y, c = floor(q), r = fract(sin(vec3(dot(c, vec3(127.1, 311.7, 74.7)), dot(c, vec3(269.5, 183.3, 246.1)), dot(c, vec3(113.5, 271.9, 124.6)))) * 43758.5453);
      float d = length(fract(q) - .3 - .4 * r), k = fract(r.x * 7. + r.y * 3.), e = .62 * (1. - vH * (.72 + .5 * k)), w = fwidth(d) + .02;
      if (d > e + w) discard; diffuseColor.a = smoothstep(e + w, e - w, d); diffuseColor.rgb *= mix(.5, 1.16, vH) * (.84 + .32 * r.z);`);
  };
  return m;
}
var shellOf = (o) => {
  const g = new THREE.InstancedBufferGeometry();
  for (const k of ["position", "normal", "uv", "rest"]) if (o.geometry.attributes[k]) g.setAttribute(k, o.geometry.attributes[k]);
  g.setIndex(o.geometry.index);
  g.instanceCount = SHELLS.n;
  const s = new THREE.Mesh(g, keep("hair:" + o.material.uuid, () => hairy(o.material)));
  s.frustumCulled = false;
  s.receiveShadow = true;
  return s;
};
var Bend = class extends THREE.Group {
  constructor(m, rads, { n = 20, sides = 14, flat = 1, rep = 1 } = {}) {
    super();
    Object.assign(this, { rads, n, sides, flat });
    const R = n + 1 + 6, N = R * (sides + 1), idx = [], uv = [], rest = [];
    for (let i = 0; i < R; i++) for (let j = 0; j <= sides; j++) {
      const a = j / sides * TAU, v = i / (R - 1);
      uv.push(j / sides, v * rep);
      rest.push(Math.cos(a) * rads[0], v * rads.length * 0.6 * rep, Math.sin(a) * rads[0]);
      if (i < R - 1 && j < sides) {
        const q = i * (sides + 1) + j, w = q + sides + 1;
        idx.push(q, q + 1, w, w, q + 1, w + 1);
      }
    }
    const g = this.g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(N * 3), 3));
    g.setAttribute("normal", new THREE.BufferAttribute(new Float32Array(N * 3), 3));
    g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
    g.setAttribute("rest", new THREE.Float32BufferAttribute(rest, 3));
    g.setIndex(idx);
    const o = mesh(g, m);
    o.frustumCulled = false;
    this.add(o);
    if (m.userData.fur) this.add(shellOf(o));
    this.tips = [];
  }
  r(t) {
    const q = this.rads, x = t * (q.length - 1), i = Math.min(q.length - 2, Math.floor(x)), k = x - i, s = k * k * (3 - 2 * k);
    return q[i] + (q[i + 1] - q[i]) * s;
  }
  set(...pts) {
    const c = new THREE.CatmullRomCurve3(pts.map(V));
    c.arcLengthDivisions = 40;
    const { n, sides, g } = this, P2 = g.attributes.position, M = g.attributes.normal, T = c.getTangentAt(0), N = new THREE.Vector3(0, 0, 1), B = new THREE.Vector3(), q = new THREE.Vector3(), p = new THREE.Vector3(), v = new THREE.Vector3();
    if (Math.abs(T.z) > 0.95) N.set(1, 0, 0);
    let k = 0;
    this.path = [];
    for (let i = -3; i <= n + 3; i++) {
      const t = Math.min(1, Math.max(0, i / n));
      c.getPointAt(t, p);
      c.getTangentAt(t, T);
      N.addScaledVector(T, -N.dot(T)).normalize();
      B.crossVectors(T, N);
      const r0 = this.r(t), out = i < 0 ? i / 3 : i > n ? (i - n) / 3 : 0, a = Math.abs(out) * Math.PI * 0.5, r = r0 * Math.cos(a), push = Math.sign(out) * Math.sin(a);
      p.addScaledVector(T, push * r0);
      if (out === 0) this.path.push([p.clone(), T.clone(), N.clone(), B.clone(), r0]);
      for (let j = 0; j <= sides; j++) {
        const s = j / sides * TAU;
        v.set(0, 0, 0).addScaledVector(N, Math.cos(s)).addScaledVector(B, Math.sin(s) * this.flat);
        q.copy(v).multiplyScalar(Math.cos(a)).addScaledVector(T, push).normalize();
        P2.setXYZ(k, p.x + v.x * r, p.y + v.y * r, p.z + v.z * r);
        M.setXYZ(k++, q.x, q.y, q.z);
      }
    }
    P2.needsUpdate = M.needsUpdate = true;
    if (this.hand) {
      const [e, d] = this.path[n];
      this.hand.position.copy(e);
      this.hand.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d);
    }
    return this;
  }
  // From the shoulder to a target, with the elbow pushed to one side
  reach(s, h, e) {
    return this.set(s, [(s[0] + h[0]) / 2 + e[0], (s[1] + h[1]) / 2 + e[1], (s[2] + h[2]) / 2 + e[2]], h);
  }
  hold(o) {
    this.hand = o;
    this.add(o);
    return this;
  }
};
var blink = (t, ...when) => Math.max(0, ...when.map((w) => 1 - Math.abs(t - w) / 0.11));
var S = (x) => {
  x = Math.min(1, Math.max(0, x));
  return x * x * (3 - 2 * x);
};
var mix = (a, b, k) => Array.isArray(a) ? a.map((v, i) => mix(v, b[i], k)) : a + (b - a) * k;
var key = (t, ...list) => {
  if (t <= list[0][0]) return list[0][1];
  for (let i = 1; i < list.length; i++) if (t <= list[i][0]) {
    const [a, x] = list[i - 1], [b, y, how] = list[i], u = (t - a) / (b - a || 1);
    return mix(x, y, how === "in" ? u * u : how === "out" ? 1 - (1 - u) * (1 - u) : how === "line" ? u : S(u));
  }
  return list.at(-1)[1];
};
var pixelHeart = (s, color) => {
  const g = new THREE.Group(), m = paint(color, { roughness: 0.35 });
  [".##.##.", "#######", "#######", ".#####.", "..###..", "...#..."].forEach((r, j) => [...r].forEach((q, i) => q === "#" && g.add(mesh(box(s, s, s * 0.8, s * 0.12), m, (i - 3) * s, (2.5 - j) * s, 0))));
  return g;
};
var Bits = class extends THREE.InstancedMesh {
  constructor(n, colors, s = 0.13) {
    super((() => {
      const q = s * 0.84, h = q / 2, c2 = new THREE.Shape([[-h, -h], [h, -h], [h, h], [-h, h]].map(([x, y]) => new THREE.Vector2(x, y))), e = new THREE.ExtrudeGeometry(c2, { depth: q, bevelSize: s * 0.08, bevelThickness: s * 0.08, bevelSegments: 2 });
      e.translate(0, 0, -h);
      return e;
    })(), new THREE.MeshStandardMaterial({ roughness: 0.4 }), n);
    this.n = n;
    this.o = new THREE.Object3D();
    this.frustumCulled = false;
    this.castShadow = true;
    const c = new THREE.Color();
    for (let i = 0; i < n; i++) this.setColorAt(i, c.set(colors[i % colors.length]));
  }
  put(fn) {
    for (let i = 0; i < this.n; i++) {
      const r = fn(i), o = this.o;
      if (r) {
        o.position.set(r[0], r[1], r[2]);
        o.scale.setScalar(Math.max(1e-4, r[3]));
        o.rotation.set(r[4] ?? 0, r[5] ?? 0, r[4] ?? 0);
      } else o.scale.setScalar(1e-4);
      o.updateMatrix();
      this.setMatrixAt(i, o.matrix);
    }
    this.instanceMatrix.needsUpdate = true;
  }
};
var RAINBOW = [C.coral, C.yellow, "#35d6a8", "#69b8ff", "#ff6fc8", "#fff8e6"];

// ---------- part: panda.js
var { sin, cos, abs, max, min, PI, hypot } = Math;
var lin = (h) => {
  const c = new THREE.Color(h);
  return [c.r, c.g, c.b];
};
var mix3 = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
var clamp = (x, a = 0, b = 1) => min(b, max(a, x));
var ss = (a, b, x) => S((x - a) / (b - a));
var nrm = (v) => {
  const l = hypot(...v) || 1;
  return [v[0] / l, v[1] / l, v[2] / l];
};
var FUR = { n: 40, time: { value: 0 }, wind: { value: 0 }, v: [], g: [], thin(n) { this.n = n; this.v.forEach((v) => { v.w = n; }); this.g.forEach((g) => { g.instanceCount = n; }); } };
var furSkin = () => keep("pfur0", () => new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, color: "#a89a94" }));
var furHair = (len, dens, lock) => keep(["pfur", len, dens, lock].join(), () => {
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.82 });
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, { uF: { value: FUR.v[FUR.v.push(new THREE.Vector4(len, dens, lock, FUR.n)) - 1] }, uT: FUR.time, uW: FUR.wind });
    s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nattribute vec3 rest; attribute vec4 comb; varying vec3 vRest; varying vec3 vComb; varying float vH; uniform vec4 uF; uniform float uT, uW;").replace("#include <beginnormal_vertex>", "#include <beginnormal_vertex>\nvH = (float(gl_InstanceID) + 1.) / uF.w; vRest = rest; vec3 tg = comb.xyz - normal * dot(comb.xyz, normal); vComb = tg; objectNormal = normalize(normal + tg * .55 * vH);").replace("#include <begin_vertex>", "float L = uF.x * comb.w; vec3 transformed = position + normal * L * (vH * .62 - vH * vH * .2) + tg * L * (.25 * vH + .85 * vH * vH); transformed += vec3(sin(uT * 2. + rest.y * 5. + rest.x * 3.), sin(uT * 3. + rest.x * 6.) * .6, 0.) * L * .1 * (1. + uW) * vH * vH;");
    s.fragmentShader = s.fragmentShader.replace("#include <common>", `#include <common>
      varying vec3 vRest; varying vec3 vComb; varying float vH; uniform vec4 uF;
      vec3 h3(vec3 c) { return fract(sin(vec3(dot(c, vec3(127.1, 311.7, 74.7)), dot(c, vec3(269.5, 183.3, 246.1)), dot(c, vec3(113.5, 271.9, 124.6)))) * 43758.5453); }
      float h1(vec3 c) { return fract(sin(dot(c, vec3(127.1, 311.7, 74.7))) * 43758.5453); }
      float vn(vec3 p) { vec3 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(mix(h1(i), h1(i + vec3(1, 0, 0)), f.x), mix(h1(i + vec3(0, 1, 0)), h1(i + vec3(1, 1, 0)), f.x), f.y), mix(mix(h1(i + vec3(0, 0, 1)), h1(i + vec3(1, 0, 1)), f.x), mix(h1(i + vec3(0, 1, 1)), h1(i + vec3(1, 1, 1)), f.x), f.y), f.z); }`).replace("#include <color_fragment>", `#include <color_fragment>
      vec3 cd = normalize(vComb + 1e-4), pr = vRest - cd * dot(vRest, cd) * .55; float lk = vn(pr * uF.z), lk2 = vn(pr * uF.z * 2.3 + 7.);
      float tall = clamp(.3 + smoothstep(.2, .82, lk) * .55 + (lk2 - .5) * .5, .2, 1.);
      vec3 q = vRest * uF.y + vec3(lk, lk2, lk - lk2) * 5., c = floor(q), r = h3(c); float d = length(fract(q) - .28 - .44 * r), hh = vH / (tall * (.72 + .28 * r.x)), e = .74 * (1. - hh * hh);
      if (hh > 1. || d > e) discard;
      vec3 base = diffuseColor.rgb; float lum = dot(base, vec3(.3, .6, .1)), warm = clamp((base.r - base.b) * 2.4, 0., 1.) * smoothstep(.13, .3, lum);
      base *= mix(mix(.3, .72, smoothstep(.45, .8, lum)), 1.16, smoothstep(0., .85, vH)) * (.8 + .36 * lk) * (.86 + .28 * r.z);
      base = mix(base, base * vec3(1.18, 1.5, 1.1) + vec3(.05, .025, 0.) * warm, warm * smoothstep(.45, 1., vH) * .55);
      base += vec3(.05, .03, .03) * smoothstep(.45, 1., vH) * (1. - smoothstep(.02, .09, lum)) * (.5 + lk); diffuseColor.rgb = base;`);
  };
  return m;
});
function shells(o, len, dens, lock) {
  const g = new THREE.InstancedBufferGeometry();
  for (const k of ["position", "normal", "rest", "comb", "color"]) g.setAttribute(k, o.geometry.attributes[k]);
  g.setIndex(o.geometry.index);
  g.instanceCount = FUR.n;
  FUR.g.push(g);
  const s = new THREE.Mesh(g, furHair(len, dens, lock));
  s.layers.set(2);
  s.frustumCulled = false;
  s.receiveShadow = true;
  return s;
}
var Solid = class {
  constructor(adds, { k = 0.16, cuts = [], kc = 0.05 } = {}) {
    Object.assign(this, { adds, k, cuts, kc });
  }
  e(p, q) {
    const x = p[0] - q[0], y = p[1] - q[1], z = p[2] - q[2], a = hypot(x / q[3], y / q[4], z / q[5]), b = hypot(x / q[3] ** 2, y / q[4] ** 2, z / q[5] ** 2);
    return b < 1e-6 ? -min(q[3], q[4], q[5]) : a * (a - 1) / b;
  }
  d(p) {
    let v = 9;
    for (const q of this.adds) {
      const b = this.e(p, q), k = q[6] ?? this.k, h = max(k - abs(v - b), 0) / k;
      v = min(v, b) - h * h * k * 0.25;
    }
    for (const q of this.cuts) {
      const b = -this.e(p, q), k = this.kc, h = max(k - abs(v - b), 0) / k;
      v = max(v, b) + h * h * k * 0.25;
    }
    return v;
  }
  hit(u) {
    let t = 2.6;
    for (let i = 0; i < 90; i++) {
      const d = this.d([u[0] * t, u[1] * t, u[2] * t]);
      if (d < 4e-4) break;
      t -= d * 0.75;
      if (t < 0.01) break;
    }
    return [u[0] * t, u[1] * t, u[2] * t];
  }
  n(p) {
    const e = 4e-3;
    return nrm([0, 1, 2].map((i) => {
      const a = [...p], b = [...p];
      a[i] += e;
      b[i] -= e;
      return this.d(a) - this.d(b);
    }));
  }
  on(x, y, z, out = 0) {
    const p = this.hit(nrm([x, y, z])), n = this.n(p);
    return [p[0] + n[0] * out, p[1] + n[1] * out, p[2] + n[2] * out];
  }
  mesh(W, H, color, comb, m) {
    const P2 = [], N = [], K = [], B = [], I = [];
    for (let j = 0; j <= H; j++) for (let i = 0; i <= W; i++) {
      const a = i / W * TAU - PI, b = j / H * PI, p = this.hit([sin(b) * sin(a), cos(b), sin(b) * cos(a)]), n = this.n(p);
      P2.push(...p);
      N.push(...n);
      K.push(...color(p, n));
      B.push(...comb ? comb(p, n) : [0, 0, 0, 0]);
      if (i < W && j < H) {
        const q = j * (W + 1) + i, r = q + W + 1;
        I.push(q, r, q + 1, q + 1, r, r + 1);
      }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(P2, 3));
    g.setAttribute("normal", new THREE.Float32BufferAttribute(N, 3));
    g.setAttribute("color", new THREE.Float32BufferAttribute(K, 3));
    g.setAttribute("comb", new THREE.Float32BufferAttribute(B, 4));
    g.setAttribute("rest", g.attributes.position);
    g.setIndex(I);
    return mesh(g, m ?? furSkin());
  }
  furry(W, H, color, comb, len, dens = 52, lock = 9) {
    const o = this.mesh(W, H, color, comb);
    return group(o, shells(o, len, dens, lock));
  }
};
var Limb = class extends THREE.Group {
  constructor(rads, color, len, { n = 24, sides = 18, span = 1, dens = 52, lock = 9, grow = () => 1, flat = 1, m = null } = {}) {
    super();
    Object.assign(this, { rads, n, sides, flat });
    const R = this.R = n + 7, N = R * (sides + 1), I = [], rest = [], K = [], B = new Float32Array(N * 4);
    for (let i = 0; i < R; i++) for (let j = 0; j <= sides; j++) {
      const a = j / sides * TAU, v = clamp((i - 3) / n), r = this.r(v), k = i * (sides + 1) + j;
      rest.push(cos(a) * r, v * span + (i < 3 ? (i - 3) * 0.05 : i > n + 3 ? (i - n - 3) * 0.05 : 0), sin(a) * r);
      K.push(...color(v, a));
      B[k * 4 + 3] = grow(v, a);
      if (i < R - 1 && j < sides) {
        const w = k + sides + 1;
        I.push(k, k + 1, w, w, k + 1, w + 1);
      }
    }
    const g = this.g = new THREE.BufferGeometry();
    for (const [k, s] of [["position", 3], ["normal", 3]]) g.setAttribute(k, new THREE.BufferAttribute(new Float32Array(N * s), s));
    g.setAttribute("color", new THREE.Float32BufferAttribute(K, 3));
    g.setAttribute("rest", new THREE.Float32BufferAttribute(rest, 3));
    g.setAttribute("comb", new THREE.BufferAttribute(B, 4));
    g.setIndex(I);
    const o = mesh(g, m ?? furSkin());
    o.frustumCulled = false;
    this.add(o);
    if (!m) this.add(shells(o, len, dens, lock));
  }
  r(t) {
    const q = this.rads, x = t * (q.length - 1), i = min(q.length - 2, Math.floor(x)), k = x - i, s = k * k * (3 - 2 * k);
    return q[i] + (q[i + 1] - q[i]) * s;
  }
  set(...pts) {
    const V3 = (p2) => new THREE.Vector3(...p2), c = new THREE.CatmullRomCurve3(pts.map(V3), false, "centripetal");
    c.arcLengthDivisions = 60;
    const { n, sides, g } = this, P2 = g.attributes.position, M = g.attributes.normal, C2 = g.attributes.comb, T = c.getTangentAt(0), N = V3([0, 0, 1]), B = V3([0, 0, 0]), q = V3([0, 0, 0]), p = V3([0, 0, 0]), v = V3([0, 0, 0]);
    if (abs(T.z) > 0.95) N.set(1, 0, 0);
    let k = 0;
    for (let i = -3; i <= n + 3; i++) {
      const t = clamp(i / n);
      c.getPointAt(t, p);
      c.getTangentAt(t, T);
      N.addScaledVector(T, -N.dot(T)).normalize();
      B.crossVectors(T, N);
      const r0 = this.r(t), out = i < 0 ? i / 3 : i > n ? (i - n) / 3 : 0, a = abs(out) * PI * 0.5, r = r0 * cos(a), push = Math.sign(out) * sin(a);
      p.addScaledVector(T, push * r0);
      if (i === n) {
        this.end = p.clone();
        this.dir = T.clone();
        this.side = N.clone();
      }
      for (let j = 0; j <= sides; j++) {
        const s = j / sides * TAU;
        v.set(0, 0, 0).addScaledVector(N, cos(s)).addScaledVector(B, sin(s) * this.flat);
        q.copy(v).multiplyScalar(cos(a)).addScaledVector(T, push).normalize();
        P2.setXYZ(k, p.x + v.x * r, p.y + v.y * r, p.z + v.z * r);
        M.setXYZ(k, q.x, q.y, q.z);
        C2.setXYZ(k++, T.x, T.y, T.z);
      }
    }
    P2.needsUpdate = M.needsUpdate = C2.needsUpdate = true;
    return this;
  }
};
var OR = lin("#e8641a");
var TOP = lin("#c84e14");
var BRIGHT = lin("#ff8a26");
var RUST = lin("#86210a");
var MAROON = lin("#3a1210");
var CREAM = lin("#fff3de");
var BLACK = lin("#2a1719");
var INK = lin("#0c0607");
var spot = (p, x, y, z, a, b, c, w = 0.16) => 1 - ss(1 - w, 1 + w, hypot((p[0] - x) / a, (p[1] - y) / b, (p[2] - z) / c));
var hash = (n) => {
  const x = sin(n * 127.1 + 11.7) * 43758.5453;
  return x - Math.floor(x);
};
var Fire = class extends THREE.Mesh {
  constructor([x0, y0, x1, y1], z, N) {
    const g = new THREE.PlaneGeometry(x1 - x0, y1 - y0);
    g.translate((x0 + x1) / 2, (y0 + y1) / 2, 0);
    const A = Array.from({ length: N }, () => new THREE.Vector4()), B = Array.from({ length: N }, () => new THREE.Vector4());
    super(g, new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      side: 2,
      toneMapped: false,
      blending: THREE.CustomBlending,
      blendSrc: THREE.OneFactor,
      blendDst: THREE.OneMinusSrcAlphaFactor,
      uniforms: { A: { value: A }, B: { value: B }, uS: { value: 0 }, glow: { value: 1 }, cut: { value: -99 } },
      vertexShader: "varying vec2 p; void main() { p = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }",
      fragmentShader: `varying vec2 p; uniform vec4 A[${N}], B[${N}]; uniform float uS, glow, cut; const float CE = .125;
      float h(vec2 c) { return fract(sin(dot(c, vec2(127.1, 311.7))) * 43758.5453); } float vn(vec2 q) { vec2 i = floor(q), f = fract(q); f = f * f * (3. - 2. * f); return mix(mix(h(i), h(i + vec2(1, 0)), f.x), mix(h(i + vec2(0, 1)), h(i + vec2(1, 1)), f.x), f.y); }
      float lick(vec2 q, vec4 a, vec4 b) { float c = cos(b.x), s = sin(b.x), r = a.z; q -= a.xy; q = vec2(c * q.x + s * q.y, c * q.y - s * q.x); float L = r * 2.7, bx = clamp(q.x, 0., L); q.y += b.y * bx * bx / r; float t = clamp(q.x / L, 0., 1.), d = length(q - vec2(t * L, 0.)) - r * (1. - t) * (1. + .25 * sin(t * 3.14)); float bite = length(q - vec2(r * (.1 + .9 * a.w), -sign(b.y) * r * 1.05)) - r * (.25 + 1.0 * a.w); return max(d, -bite - r * .9 * (1. - smoothstep(.3, .62, a.w))); }
      // left of the cut line the flame is read once per square, so it turns into pixels
      void main() { vec2 id = floor(p / CE), cc = (id + .5) * CE; float h1 = h(id + 3.), h2 = h(id + 11. + floor(uS * 15. + .5) * 1.7); bool px = cc.x < cut + (h1 - .5) * .75; vec2 q = px ? cc : p + .05 * (vec2(vn(p * 5. + uS * 3.1), vn(p * 5. - uS * 2.3 + 9.)) - .5); float d = 9.; for (int i = 0; i < ${N}; i++) { if (A[i].z <= .002) continue; float e = lick(q, A[i], B[i]), k = mix(.2, .02, smoothstep(.1, .5, A[i].w)), m = max(k - abs(d - e), 0.) / k; d = min(d, e) - m * m * k * .25; }
        float w = .008, a = smoothstep(w, -w, d); vec3 c = mix(vec3(1., .60, .02), vec3(1., .90, .10), smoothstep(-.005, -.05, d)); c = mix(c, vec3(1., .97, .50), smoothstep(-.07, -.17, d));
        if (px) { float fa = clamp((cut + .2 - cc.x) / 1.9, 0., 1.); vec2 f = abs(fract(p / CE) - .5); float on = step(d, cc.x > cut - .1 ? -.02 : .035 - fa * .07 * h2) * step(fa * .55, h2 + .25 * step(d, -.08)); a = on * step(max(f.x, f.y), mix(.5, .4, smoothstep(0., .35, fa)));
          c = d < -.12 ? vec3(1., .97, .50) : d < -.045 ? vec3(1., .86, .08) : vec3(1., .56, .02); if (fa + (h1 - .5) * .7 > .62) c = d < -.07 ? vec3(1., .62, .05) : vec3(1., .18, .52); }
        float o = max(d, 0.), g = (exp(-o * 9.) * .5 + exp(-o * 3.2) * .17) * glow; vec2 ed = smoothstep(vec2(0.), vec2(.5), p - vec2(${x0.toFixed(2)}, ${(y0 - 0.5).toFixed(2)})) * smoothstep(vec2(0.), vec2(.5), vec2(${x1.toFixed(2)}, ${y1.toFixed(2)}) - p); g *= ed.x * ed.y * smoothstep(-.02, .4, p.y); if (px) g *= .55; vec3 gc = vec3(1., .46, .04) * g; gl_FragColor = vec4(mix(gc, c, a), max(a, g)); }`
    }));
    this.position.z = z;
    this.N = N;
    this.frustumCulled = false;
    this.castShadow = false;
  }
  // list: [x, y, size, age, angle, curl]
  put(list, step) {
    const u = this.material.uniforms;
    u.uS.value = step;
    for (let i = 0; i < this.N; i++) {
      const q = list[i];
      if (q) {
        u.A.value[i].set(q[0], q[1], q[2], q[3]);
        u.B.value[i].set(q[4], q[5], 0, 0);
      } else u.A.value[i].set(0, 0, 0, 1);
    }
  }
};
var pool = () => {
  const o = new THREE.Mesh(new THREE.PlaneGeometry(7, 3.4).rotateX(-PI / 2), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, toneMapped: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, uniforms: { k: { value: 1 } }, vertexShader: "varying vec2 q; void main() { q = uv * 2. - 1.; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }", fragmentShader: "varying vec2 q; uniform float k; void main() { float g = pow(max(0., 1. - length(q)), 1.8) * .55 * k; gl_FragColor = vec4(vec3(1., .36, .05) * g, g * .8); }" }));
  o.position.set(-1.5, 0.012, 0.1);
  o.renderOrder = 1;
  return o;
};

// ---------- part: gear.js
var { sin: sin2, cos: cos2, abs: abs2, max: max2, min: min2, PI: PI2, hypot: hypot2 } = Math;
var tex = (w, h, draw2, color = true) => {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  draw2(c.getContext("2d"), w, h);
  const t = new THREE.CanvasTexture(c);
  if (color) t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
};
var sd = 5;
var rnd2 = () => (sd = sd * 16807 % 2147483647) / 2147483647;
var clamp2 = (x) => min2(1, max2(0, x));
var MIRROR = { map: null, list: [] };
function stageEnv(r) {
  const s = new THREE.Scene();
  s.background = new THREE.Color("#0d0638");
  const add = (c2, k, w, h, x, y, z, geo) => {
    const m = new THREE.Mesh(geo ?? new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(c2).multiplyScalar(k), side: 2 }));
    m.position.set(x, y, z);
    m.lookAt(0, 0, 0);
    s.add(m);
    return m;
  };
  add("#3a12c8", 1.1, 26, 7, -6, 3.5, 12).rotateZ(0.42);
  add("#8a18c8", 1.2, 12, 3.4, -11, 1.5, 6).rotateZ(0.4);
  add("#1c0c60", 1, 40, 40, 0, -7, 0);
  for (const [x, y] of [[-1.05, 1], [1.05, 1], [-1.05, -1], [1.05, -1]]) {
    const a = add("#fff4e4", 0.8, 1.8, 1.7, 6.5, 8, 10);
    a.translateX(x);
    a.translateY(y);
  }
  for (let i = 0; i < 16; i++) {
    const h = 1.6 + rnd2() * 3.2, f = new THREE.Shape();
    f.moveTo(-0.5, 0);
    f.bezierCurveTo(-0.9, h * 0.4, 0.1, h * 0.55, -0.1, h);
    f.bezierCurveTo(0.7, h * 0.6, 0.7, h * 0.3, 0.5, 0);
    add(["#ffb018", "#ff7a0c", "#ffe070"][i % 3], 4.5, 0, 0, -9 + i * 0.75 + rnd2(), -4.6 + rnd2(), 9 - abs2(i - 6) * 0.3, new THREE.ShapeGeometry(f));
  }
  const t = new THREE.WebGLCubeRenderTarget(1024, { type: THREE.HalfFloatType, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter }), c = new THREE.CubeCamera(0.1, 60, t), tm = r.toneMapping;
  r.toneMapping = THREE.NoToneMapping;
  c.update(r, s);
  r.toneMapping = tm;
  const p = new THREE.PMREMGenerator(r);
  MIRROR.map = p.fromCubemap(t.texture).texture;
  for (const m of MIRROR.list) {
    m.envMap = MIRROR.map;
    m.needsUpdate = true;
  }
  return MIRROR.map;
}
var shiny = (key3, o) => keep("sh" + key3, () => {
  const m = new THREE.MeshPhysicalMaterial(o);
  m.envMap = MIRROR.map;
  MIRROR.list.push(m);
  return m;
});
var chrome = () => shiny("chrome", { color: "#dfe3ee", metalness: 1, roughness: 0.13, envMapIntensity: 1.1 });
var goldM = () => shiny("gold", { color: "#ffc24a", metalness: 1, roughness: 0.18, envMapIntensity: 1.2 });
var lacquer = (c, o = {}) => shiny("lq" + c + JSON.stringify(o), { color: c, roughness: 0.4, clearcoat: 1, clearcoatRoughness: 0.05, envMapIntensity: 0.9, specularIntensity: 0.04, ...o });
var loopOf = (shape, n = 20) => {
  const p = shape.getPoints(n);
  if (p[0].distanceTo(p.at(-1)) < 1e-4) p.pop();
  return p;
};
var along = (pts, z, r, m, k = 1) => mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(p.x * k, p.y * k, typeof z === "function" ? z(p) : z)), true), pts.length * 2, r, 8, true), m);
function guitar(look = "burst") {
  const sun2 = look === "burst";
  const g = new THREE.Group(), cr = chrome(), gold2 = goldM(), cream = lacquer("#fff0d2", { roughness: 0.45 }), ink = lacquer("#0e0a10");
  const shape = [[-0.55, 0.12], [-0.43, 0.35], [-0.1, 0.33], [0.1, 0.25], [0.27, 0.38], [0.5, 0.42], [0.42, 0.24], [0.33, 0.08], [0.35, -0.1], [0.46, -0.27], [0.3, -0.36], [0.08, -0.25], [-0.14, -0.37], [-0.44, -0.37], [-0.57, -0.12]], out = soft(shape, 0.11), line = loopOf(out, 14), S2 = 800, X0 = -0.68, Y0 = 0.52;
  const paintOn = tex(1040, 832, (c, w, h) => {
    const path = () => {
      c.beginPath();
      line.forEach((p2, i) => c[i ? "lineTo" : "moveTo"]((p2.x - X0) * S2, (Y0 - p2.y) * S2));
      c.closePath();
    };
    c.fillStyle = sun2 ? "#ffb61c" : "#ffcf5a";
    c.fillRect(0, 0, w, h);
    for (let i = 0; i < 190; i++) {
      const y = rnd2() * h, a = 6 + rnd2() * 16, f = 4e-3 + rnd2() * 6e-3, q2 = rnd2() * 6;
      c.strokeStyle = `rgba(${120 + rnd2() * 60},${40 + rnd2() * 30},0,${0.05 + rnd2() * 0.13})`;
      c.lineWidth = 0.8 + rnd2() * 2.6;
      c.beginPath();
      for (let x = 0; x <= w; x += 20) c.lineTo(x, y + sin2(x * f + q2) * a + sin2(x * f * 3.1) * 2);
      c.stroke();
    }
    for (const [b, l, k] of sun2 ? [[46, 190, "rgba(240,84,8,.95)"], [26, 110, "rgba(150,26,4,.95)"], [13, 54, "rgba(34,6,4,1)"], [5, 22, "rgba(12,3,3,1)"]] : [[40, 120, "rgba(255,168,40,.55)"], [18, 50, "rgba(196,92,16,.6)"], [6, 18, "rgba(110,44,10,.55)"]]) {
      c.filter = `blur(${b}px)`;
      c.lineWidth = l;
      c.strokeStyle = k;
      path();
      c.stroke();
    }
    c.filter = "none";
    const at2 = (x, y) => [(x - X0) * S2, (Y0 - y) * S2];
    line.forEach((p2, i) => {
      if (rnd2() > 0.34) return;
      const [x, y] = at2(p2.x * 0.985, p2.y * 0.985), q2 = line[(i + 1) % line.length], a = Math.atan2(-(q2.y - p2.y), q2.x - p2.x);
      c.save();
      c.translate(x, y);
      c.rotate(a);
      c.fillStyle = `rgba(226,164,96,${0.35 + rnd2() * 0.5})`;
      c.beginPath();
      for (let k = 0; k < 9; k++) {
        const b = k / 9 * TAU;
        c.lineTo(cos2(b) * (7 + rnd2() * 17), sin2(b) * (2 + rnd2() * 5));
      }
      c.fill();
      c.restore();
    });
    for (let i = 0; i < 46; i++) {
      const x = rnd2() * w, y = rnd2() * h, a = rnd2() * 6, l = 10 + rnd2() * 50;
      c.strokeStyle = `rgba(255,226,180,${0.08 + rnd2() * 0.22})`;
      c.lineWidth = 0.7 + rnd2() * 0.9;
      c.beginPath();
      c.moveTo(x, y);
      c.quadraticCurveTo(x + cos2(a) * l * 0.5 + 3, y + sin2(a) * l * 0.5, x + cos2(a) * l, y + sin2(a) * l);
      c.stroke();
    }
    const stick = (x, y, r, f) => {
      const [a, b] = at2(x, y);
      c.save();
      c.translate(a, b);
      c.rotate(r);
      f();
      c.restore();
    }, pix = (rows, k, col) => {
      c.fillStyle = col;
      rows.forEach((t, j) => [...t].forEach((q2, i) => q2 === "#" && c.fillRect((i - t.length / 2) * k, (j - rows.length / 2) * k, k + 0.5, k + 0.5)));
    }, disc = (r, col) => {
      c.fillStyle = col;
      c.beginPath();
      c.arc(0, 0, r, 0, TAU);
      c.fill();
    };
    stick(-0.455, -0.16, 0.5, () => {
      disc(62, "#fff8e6");
      disc(55, "#35d6a8");
      pix([".#...#.", ".#...#.", ".......", "#.....#", ".#####."], 11, "#130a4d");
    });
    stick(-0.335, -0.305, 0.3, () => {
      c.fillStyle = "#fff8e6";
      c.beginPath();
      c.roundRect(-52, -27, 104, 54, 12);
      c.fill();
      c.fillStyle = "#5c14ff";
      c.beginPath();
      c.roundRect(-46, -21, 92, 42, 8);
      c.fill();
      pix(["###...#", "#.#...#", "###...#", "#...#.#", "#...###"], 6.4, "#ffc400");
    });
    stick(0.395, 0.315, 0.2, () => {
      c.fillStyle = "#ffc400";
      c.strokeStyle = "#130a4d";
      c.lineWidth = 7;
      c.beginPath();
      [[8, -52], [-26, 6], [-2, 6], [-12, 50], [28, -12], [4, -12]].forEach(([x, y], i) => c[i ? "lineTo" : "moveTo"](x, y));
      c.closePath();
      c.stroke();
      c.fill();
    });
    stick(0.345, -0.265, -0.2, () => {
      disc(44, "#fff8e6");
      disc(38, "#ff5638");
      c.fillStyle = "#fff8e6";
      c.beginPath();
      c.moveTo(-11, -18);
      c.lineTo(20, 0);
      c.lineTo(-11, 18);
      c.fill();
    });
  });
  const bodyG = puff(out, 0.075, 0.052), p = bodyG.attributes.position, u = bodyG.attributes.uv;
  for (let i = 0; i < p.count; i++) u.setXY(i, (p.getX(i) - X0) * S2 / 1040, 1 - (Y0 - p.getY(i)) * S2 / 832);
  g.add(mesh(bodyG, shiny("burst", { map: paintOn, roughness: 0.42, specularIntensity: 0.04, clearcoat: 1, clearcoatRoughness: 0.03, envMapIntensity: 1 })), along(line, 0.083, 85e-4, cream, 0.995));
  const gp = [[-0.28, 0.13], [0.06, 0.16], [0.3, 0.26], [0.3, -0.02], [0.3, -0.2], [0.05, -0.17], [-0.14, -0.28], [-0.34, -0.24]], pearl = tex(512, 512, (c, w, h) => {
    c.fillStyle = "#17101f";
    c.fillRect(0, 0, w, h);
    for (let i = 0; i < 340; i++) {
      const x = rnd2() * w, y = rnd2() * h, r = 14 + rnd2() * 46;
      c.fillStyle = `hsla(${255 + rnd2() * 50},${20 + rnd2() * 30}%,${14 + rnd2() * 26}%,.34)`;
      c.beginPath();
      for (let k = 0; k < 7; k++) {
        const a = k / 7 * TAU;
        c.lineTo(x + cos2(a) * r * (0.5 + rnd2()), y + sin2(a) * r * (0.5 + rnd2()) * 0.6);
      }
      c.fill();
    }
  });
  const pg = puff(soft(gp, 0.08), 8e-3, 6e-3), q = pg.attributes.position, v = pg.attributes.uv;
  for (let i = 0; i < q.count; i++) v.setXY(i, q.getX(i) + 0.5, q.getY(i) + 0.5);
  g.add(at(mesh(puff(soft(gp.map(([x, y]) => [x * 1.022 - 0, y * 1.03]), 0.083), 4e-3, 3e-3), cream), 0, 0, 0.09), at(mesh(pg, shiny("pearl", { map: pearl, roughness: 0.25, specularIntensity: 0.1, clearcoat: 1, clearcoatRoughness: 0.03, iridescence: 0.5, envMapIntensity: 0.9 })), 0, 0, 0.098));
  const screw = (x, y, z, r = 0.01) => {
    const o = group(turn(cyl(r, r * 1.1, 6e-3, cr, 0, 0, 0, 14), PI2 / 2), at(mesh(box(r * 1.7, 25e-4, 2e-3, 8e-4), ink), 0, 0, 35e-4, 0, 0, rnd2() * 3));
    o.position.set(x, y, z);
    return o;
  };
  for (const [x, y] of [[-0.25, 0.1], [0.04, 0.125], [0.26, 0.215], [0.265, 0.03], [0.265, -0.16], [0.06, -0.14], [-0.12, -0.24], [-0.305, -0.215]]) g.add(screw(x, y, 0.108));
  const maple = lacquer("#e9a860", { roughness: 0.5 }), rose = shiny("rose", { map: tex(1024, 96, (c, w, h) => {
    c.fillStyle = "#3a1a0e";
    c.fillRect(0, 0, w, h);
    for (let i = 0; i < 260; i++) {
      c.fillStyle = `rgba(${rnd2() > 0.5 ? "12,4,2" : "120,58,30"},${0.1 + rnd2() * 0.25})`;
      c.fillRect(rnd2() * w, rnd2() * h, 60 + rnd2() * 260, 0.8 + rnd2() * 1.6);
    }
  }), roughness: 0.5, envMapIntensity: 0.5 });
  const fb = box(1.3, 0.112, 0.024, 6e-3), fq = fb.attributes.position, fu = fb.attributes.uv;
  for (let i = 0; i < fq.count; i++) fu.setXY(i, fq.getX(i) / 1.3 + 0.5, fq.getY(i) / 0.112 + 0.5);
  g.add(at(mesh(box(1.36, 0.112, 0.075, 0.03), maple), 0.94, 0, 0.068), at(mesh(fb, rose), 0.92, 0, 0.113));
  for (const y of [-0.0565, 0.0565]) g.add(at(mesh(box(1.3, 5e-3, 0.018, 18e-4), cream), 0.92, y, 0.113));
  const fret = (i) => 0.4 + 1.14 * (1 - Math.pow(0.93, 18 - i)) / (1 - Math.pow(0.93, 18));
  for (let i = 0; i < 18; i++) g.add(at(turn(cyl(45e-4, 45e-4, 0.108, cr, 0, 0, 0, 8), 0), fret(i), 0, 0.1255));
  const dot = shiny("dot", { color: "#fff7ea", roughness: 0.18, iridescence: 1, iridescenceIOR: 1.6, clearcoat: 1, envMapIntensity: 1 });
  for (const i of [3, 5, 7, 9, 12, 15]) for (const y of i === 9 ? [-0.03, 0.03] : [0]) g.add(at(mesh(box(0.022, 0.022, 3e-3, 1e-3), dot), (fret(i) + fret(i - 1)) / 2, y, 0.1262));
  g.add(at(mesh(box(0.016, 0.116, 0.034, 4e-3), cream), 1.575, 0, 0.116));
  const hs = soft([[-0.06, 0.06], [0.06, 0.1], [0.38, 0.135], [0.47, 0.06], [0.42, -0.02], [0.34, -0.07], [0.1, -0.075], [-0.06, -0.055]], 0.035);
  g.add(at(mesh(puff(hs, 0.034, 0.012), maple), 1.62, 0, 0.055), at(mesh(puff(soft([[-0.03, 0.05], [0.07, 0.088], [0.375, 0.12], [0.452, 0.056], [0.4, -0.015], [0.335, -0.058], [0.1, -0.062], [-0.03, -0.045]], 0.03), 3e-3, 2e-3), ink), 1.62, 0, 0.087));
  ["###..#", "#.#..#", "###..#", "#..#.#", "#..###"].forEach((row, v2) => [...row].forEach((q2, u2) => q2 === "#" && g.add(at(mesh(box(98e-4, 98e-4, 3e-3, 1e-3), paint("#ffc400", { emissive: "#ffc400", emissiveIntensity: 0.15 })), 1.845 + u2 * 0.0108, 4e-3 - v2 * 0.0108, 0.092))));
  const saddle = -0.3, nut = 1.575;
  for (let i = 0; i < 6; i++) {
    const x = 1.69 + i * 0.057, y = 0.035 + i * 6e-3, ys = (i - 2.5) * 0.019, yn = (i - 2.5) * 0.0145, r = 42e-4 - i * 38e-5;
    g.add(turn(cyl(0.011, 0.013, 0.055, cr, x, y, 0.108, 14), PI2 / 2), ring(0.013, 35e-4, i < 3 ? gold2 : cr, x, y, 0.117, 16), turn(cyl(0.02, 0.02, 8e-3, cr, x, y, 0.092, 18), PI2 / 2), cyl(8e-3, 8e-3, 0.085, cr, x, 0.145 + i * 4e-3, 0.05, 10), at(mesh(box(0.034, 0.055, 0.024, 0.01), cr), x, 0.205 + i * 4e-3, 0.05));
    for (const [a, b] of [[[saddle, ys, 0.155], [nut, yn, 0.136]], [[nut, yn, 0.136], [x, y + 0.012, 0.12]]]) {
      const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), o = mesh(new THREE.CylinderGeometry(r, r, A.distanceTo(B), 7), i < 3 ? gold2 : cr);
      o.position.copy(A).lerp(B, 0.5);
      o.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), B.sub(A).normalize());
      o.castShadow = false;
      g.add(o);
    }
  }
  for (const x of [-0.1, 0.1, 0.27]) {
    const o = at(new THREE.Group(), x, 0, 0.112, 0, 0, x < 0 ? 0.16 : 0);
    o.add(mesh(box(0.066, 0.192, 0.02, 8e-3), ink), at(mesh(box(0.05, 0.172, 0.03, 0.012), cream), 0, 0, 8e-3), ...Array.from({ length: 6 }, (_, i) => turn(cyl(75e-4, 75e-4, 0.01, cr, 0, (i - 2.5) * 0.0215, 0.0245, 12), PI2 / 2)), screw(0, 0.088, 0.013, 6e-3), screw(0, -0.088, 0.013, 6e-3));
    g.add(o);
  }
  g.add(at(mesh(box(0.12, 0.2, 0.02, 8e-3), cr), -0.325, 0, 0.106), ...Array.from({ length: 6 }, (_, i) => group(at(mesh(box(0.07, 0.024, 0.024, 7e-3), cr), -0.315, (i - 2.5) * 0.029, 0.127), turn(cyl(4e-3, 4e-3, 0.05, gold2, -0.36, (i - 2.5) * 0.029, 0.127, 8), 0, 0, PI2 / 2), at(mesh(box(8e-3, 8e-3, 0.016, 2e-3), gold2), -0.3, (i - 2.5) * 0.029, 0.141))), limb([[-0.285, -0.085, 0.12], [-0.24, -0.115, 0.17], [-0.08, -0.145, 0.19], [0.1, -0.13, 0.185]], [85e-4, 85e-4, 8e-3, 75e-4], cr, 24, 10), limb([[0.06, -0.134, 0.186], [0.16, -0.125, 0.183]], [0.014, 0.011], cream, 8, 12));
  const knob = (x, y) => {
    const o = at(new THREE.Group(), x, y, 0.105, PI2 / 2, rnd2() * 3, 0), top2 = mesh(new THREE.LatheGeometry([[0, 0.05], [0.026, 0.05], [0.03, 0.044], [0.032, 0.012], [0.046, 6e-3], [0.046, 0]].map((a) => new THREE.Vector2(...a)), 40), gold2);
    o.add(top2, ...Array.from({ length: 20 }, (_, i) => at(mesh(box(3e-3, 0.03, 3e-3, 1e-3), gold2), cos2(i / 20 * TAU) * 0.032, 0.027, sin2(i / 20 * TAU) * 0.032)), at(mesh(box(4e-3, 2e-3, 0.022, 8e-4), ink), 0, 0.051, 0.012));
    return o;
  };
  g.add(knob(-0.22, -0.235), knob(-0.08, -0.205), knob(0.05, -0.155));
  g.add(at(mesh(box(0.06, 0.012, 6e-3, 2e-3), cr), 0.17, -0.1, 0.108, 0, 0, -0.5), limb([[0.17, -0.1, 0.108], [0.178, -0.103, 0.15]], [5e-3, 5e-3], cr, 4, 8), blob(0.012, cream, 0.179, -0.104, 0.155, 1, 1, 1.2, 14));
  for (const [x, y] of [[-0.585, 0], [0.5, 0.44]]) g.add(blob(0.022, cr, x, y, 0, 1, 1, 1, 16));
  g.add(at(pixelHeart(0.023, "#ff3f78"), -0.43, 0.15, 0.088, 0, 0, -0.35), at(mesh(puff(soft([[-0.06, 0.09], [-0.06, -0.07], [-0.02, -0.035], [0.01, -0.1], [0.04, -0.085], [0.015, -0.025], [0.07, -0.02]].map(([x, y]) => [x * 0.8, y * 0.8]), 6e-3), 6e-3, 3e-3), lacquer("#ffffff")), -0.2, 0.255, 0.088, 0, 0, -0.4));
  return g;
}
var NOISE = `float hs(vec2 c) { return fract(sin(dot(c, vec2(127.1, 311.7))) * 43758.5453); }
float pn(vec2 p, float per) { vec2 i = floor(p), f = fract(p); f = f * f * f * (f * (f * 6. - 15.) + 10.); float a = mod(i.x, per), b = mod(i.x + 1., per); return mix(mix(hs(vec2(a, i.y)), hs(vec2(b, i.y)), f.x), mix(hs(vec2(a, i.y + 1.)), hs(vec2(b, i.y + 1.)), f.x), f.y); }
// noise that streams along x by v cells a second and comes back after the five seconds of the song
float flow(vec2 p, float v) { float q = v * 5.; return .5 * pn(vec2(p.x - t * v, p.y), q) + .27 * pn(vec2(p.x - t * v * 1.4, p.y) * 2. + 7.3, q * 2.8) + .15 * pn(vec2(p.x - t * v * 1.8, p.y) * 4. + 3.1, q * 7.2) + .08 * pn(vec2(p.x - t * v * 2., p.y) * 8. + 1.7, q * 16.); }
vec4 hot(float k, float fine) { k = clamp(k, 0., 1.); vec3 c = mix(vec3(.55, .035, .0), vec3(1., .23, .01), smoothstep(.02, .24, k)); c = mix(c, vec3(1., .55, .05), smoothstep(.2, .46, k)); c = mix(c, vec3(1., .84, .28), smoothstep(.42, .7, k)); c = mix(c, vec3(1., .97, .78), smoothstep(.68, 1., k)); float a = smoothstep(.0, .3, k); return vec4(c * a * (.82 + .36 * fine), a * .9); }`;
var Blaze = class extends THREE.Mesh {
  constructor([x0, y0, x1, y1], z, kind, feet) {
    const g = new THREE.PlaneGeometry(x1 - x0, y1 - y0);
    g.translate((x0 + x1) / 2, (y0 + y1) / 2, 0);
    super(g, new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      side: 2,
      toneMapped: false,
      blending: THREE.CustomBlending,
      blendSrc: THREE.OneFactor,
      blendDst: THREE.OneMinusSrcAlphaFactor,
      uniforms: { t: { value: 0 }, size: { value: 1 }, rush: { value: 0 }, cut: { value: -2 } },
      vertexShader: "varying vec2 p; void main() { p = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }",
      fragmentShader: `varying vec2 p; uniform float t, size, rush, cut; const float CE = .125; ${NOISE}
      ${kind === "trail" ? `vec4 fire(vec2 q) { float s = -(q.x - (${feet[0]} + .16)), len = (2.75 + rush * .7) * size; if (s < -.3) return vec4(0.); float u = max(s, 0.), k = min(u / max(len, .01), 2.), mid = .17 + u * mix(.3, .12, rush) + u * u * mix(.085, .04, rush) + (flow(vec2(u * .8, 3.), 1.) - .5) * .5 * k, w = (.2 + .34 * pow(u, .7)) * min(1., size + .2) * (1. - .55 * smoothstep(.55, 1., k));
        float tg = flow(vec2(u * 1.9 + q.y * .55, 9. + q.y * .5), 2.); float up = mix(.6, 1.75, smoothstep(.34, .78, tg)) * (1. + .3 * (1. - rush) * smoothstep(0., .7, u)); float v = q.y - mid; up = mix(up, 1., smoothstep(.45, .95, k)); v /= v > 0. ? w * up : w; float n = flow(vec2(u * 1.35, v * 1.5 + 5.), 3.), n2 = flow(vec2(u * 3.2, v * 3.4 + 11.), 6.), body = 1. - v * v * (v < 0. ? 1.5 : .8); body *= smoothstep(-.3, -.02, s); float d = body * (1.12 - .5 * k) + (n - .5) * (1.7 + 1.7 * k) + (n2 - .5) * .8 - k * .95 - .08; d *= smoothstep(-.02, .07, q.y + .03) * smoothstep(1.22, .98, k); return hot(d, n2); }` : `float lick(vec2 q, float x0, float H, float W, float s) { float h = (q.y - .0) / H; if (h < -.05 || h > 1.25) return 0.; float n = flow(vec2(q.y * 2.1 + s, (q.x - x0) * 3.2 + s * 5.), 2.), n2 = flow(vec2(q.y * 5. + s, (q.x - x0) * 7. + s), 5.), lean = (.34 + rush * .25) * h * h * H + (n - .5) * .34 * h; float v = (q.x - x0 + lean) / (W * (1.05 - .72 * h)); float m = flow(vec2(q.y * 1.3 + s, q.x * 5.5 + s * 3.), 2.); return ((1. - v * v) * (1.1 - .4 * h) + (m - .5) * (.3 + 3.2 * h) + (n - .5) * (.5 + 1.2 * h) + (n2 - .5) * .45 - h * .78 - .1) * smoothstep(.0, .13, q.y - .07 * v * v + .02) * smoothstep(1.1, .75, h) * smoothstep(1.5, 1.1, abs(v)); }
      vec4 fire(vec2 q) { float d = 0.; ${feet.map(([x, H, W], i) => `d = max(d, lick(q, ${x.toFixed(3)}, ${H.toFixed(3)} * size, ${W.toFixed(3)}, ${(i * 3.7 + 1).toFixed(1)}));`).join(" ")} return hot(d, flow(q.yx * 6., 5.)); }`}
      void main() { vec2 id = floor(p / CE), cc = (id + .5) * CE; float h1 = hs(id + 3.); bool px = cc.x < cut + (h1 - .5) * .8; vec4 c = fire(px ? cc : p); if (px) c.rgb *= vec3(1., .86, .5);
        if (px) { float fa = clamp((cut + .3 - cc.x) / 1.9, 0., 1.); vec2 f = abs(fract(p / CE) - .5); float on = step(fa * .6, h1 + .25 * step(.5, c.a)) * step(.12, c.a); c = c * 1.25; c.a = min(1., c.a); c *= on * step(max(f.x, f.y), mix(.5, .38, smoothstep(0., .4, fa))); } gl_FragColor = c; }`
    }));
    this.position.z = z;
    this.frustumCulled = false;
    this.castShadow = this.receiveShadow = false;
  }
  put(t, size2, rush) {
    const u = this.material.uniforms;
    u.t.value = t + 20;
    u.size.value = size2;
    u.rush.value = rush;
    this.visible = size2 > 0.02;
  }
};
function glasses(style, { X = 0.3, Z = 0.7 } = {}) {
  const G = new THREE.Group(), gold2 = goldM(), black2 = lacquer("#0b0910", { roughness: 0.3, envMapIntensity: 1.1 }), D = Z - 0.735, TURN = 0.3, bend = (x) => -0.14 * x * x;
  const grad = (key3, stops, o) => {
    const m = tex(8, 256, (c, w, h) => {
      const g = c.createLinearGradient(0, 0, 0, h);
      stops.forEach(([a, b]) => g.addColorStop(a, b));
      c.fillStyle = g;
      c.fillRect(0, 0, w, h);
    });
    return shiny("gl" + key3, { map: m, emissiveMap: m, emissive: "#ffffff", emissiveIntensity: 0.22, metalness: 0.25, roughness: 0.05, clearcoat: 1, clearcoatRoughness: 0.02, envMapIntensity: 0.9, transparent: true, ...o });
  };
  const lens = (pts, m) => {
    const P2 = [0, 0, 0.03], U = [0.5, 0.5], I = [], n = pts.length, R = 10, H = Math.max(...pts.map((p) => abs2(p.y)));
    for (let j = 1; j <= R; j++) for (let i = 0; i < n; i++) {
      const q = j / R, x = pts[i].x * q, y = pts[i].y * q;
      P2.push(x, y, 0.03 * (1 - q * q) + bend(x));
      U.push(0.5, clamp2(0.5 + y / H * 0.5));
      const a = (j - 1) * n + i + 1, b = (j - 1) * n + (i + 1) % n + 1, c = (j - 2) * n + i + 1, d = (j - 2) * n + (i + 1) % n + 1;
      j === 1 ? I.push(0, a, b) : I.push(c, a, b, c, b, d);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(P2, 3));
    g.setAttribute("uv", new THREE.Float32BufferAttribute(U, 2));
    g.setIndex(I);
    g.computeVertexNormals();
    if (g.attributes.normal.getZ(0) < 0) {
      const d = g.index.array;
      for (let i = 0; i < d.length; i += 3) [d[i], d[i + 1]] = [d[i + 1], d[i]];
      g.computeVertexNormals();
    }
    const o = mesh(g, m);
    o.castShadow = false;
    o.renderOrder = 1;
    return o;
  };
  const wire = (pts, r, m, k = 1) => along(pts, (p) => bend(p.x) + 4e-3, r, m, k), side = (k) => {
    const o = at(new THREE.Group(), k * X, 0, Z, -0.04, k * TURN, 0);
    o.isLens = true;
    return o;
  }, flip = (a, k) => a.map(([x, y]) => [x * k, y]);
  const arm = (m, r, y, x0 = 0.5, z0 = 0.66) => [-1, 1].forEach((k) => G.add(limb([[k * x0, y, z0], [k * 0.64, y + 0.01, 0.48], [k * 0.75, y + 0.015, 0.16], [k * 0.76, y - 0.02, -0.14]], [r, r, r, r * 0.8], m, 26, 10)));
  const slab = (outer, inner, m, d = 0.022, b = 0.016) => {
    const s = soft(outer, 0.05);
    s.holes.push(new THREE.Path(loopOf(soft(inner, 0.05))));
    const g = puff(s, d, b), p = g.attributes.position;
    for (let i = 0; i < p.count; i++) p.setZ(i, p.getZ(i) + bend(p.getX(i)));
    g.computeVertexNormals();
    return mesh(g, m);
  };
  if (style === 2) {
    const c = Array.from({ length: 48 }, (_, i) => new THREE.Vector2(cos2(i / 48 * TAU) * 0.17, sin2(i / 48 * TAU) * 0.17)), m = grad("round", [[0, "#ff3d6e"], [0.55, "#ff7a2e"], [1, "#ffc93a"]], { opacity: 0.8, emissiveIntensity: 0.4 });
    for (const k of [-1, 1]) {
      const o = side(k);
      o.add(lens(c, m), wire(c, 0.0125, gold2));
      G.add(o);
    }
    G.add(limb([[-0.14, 0.035, 0.785], [-0.06, 0.085, 0.83], [0.06, 0.085, 0.83], [0.14, 0.035, 0.785]], [0.0115, 0.0115, 0.0115, 0.0115], gold2, 24, 10));
    arm(gold2, 0.0105, 0.03, 0.462, 0.685);
  }
  if (style === 3) {
    const i0 = [[-0.168, 0.1], [0.19, 0.125], [0.182, -0.02], [0.13, -0.135], [-0.04, -0.148], [-0.15, -0.07]], o0 = [[-0.19, 0.135], [0.235, 0.172], [0.215, -0.01], [0.15, -0.158], [-0.05, -0.172], [-0.173, -0.085]], m = grad("classic", [[0, "#0a0812"], [0.5, "#1c1740"], [1, "#5a3fa8"]], { opacity: 0.94, emissiveIntensity: 0.3 });
    for (const k of [-1, 1]) {
      const o = side(k);
      o.add(slab(flip(o0, k), flip(i0, k), black2, 0.018, 9e-3), at(lens(loopOf(soft(flip(i0, k), 0.05)), m), 0, 0, 0));
      o.children[1].scale.setScalar(1.03);
      for (const d of [0, 0.022]) o.add(at(mesh(box(0.012, 0.012, 6e-3, 3e-3), gold2), k * (0.196 - d * 0.1), 0.118 - d, 0.022 + bend(0.2), 0, 0, 0.6));
      G.add(o);
    }
    G.add(limb([[-0.15, 0.06, 0.785], [0, 0.085, 0.82], [0.15, 0.06, 0.785]], [0.026, 0.022, 0.026], black2, 16, 12));
    arm(black2, 0.021, 0.1, 0.515, 0.65);
  }
  if (style === 4) {
    const a = [[-0.155, 0.1], [0.17, 0.11], [0.205, 0], [0.13, -0.165], [-0.03, -0.165], [-0.15, -0.03]], m = grad("avi", [[0, "#1c0d2e"], [0.5, "#8a2f3c"], [1, "#ffb347"]], { opacity: 0.93, metalness: 0.5, emissiveIntensity: 0.4 });
    for (const k of [-1, 1]) {
      const o = side(k), p = loopOf(soft(flip(a, k), 0.075));
      o.add(lens(p, m), wire(p, 0.0115, gold2));
      G.add(o);
    }
    G.add(limb([[-0.15, 0.04, 0.785], [0, 0.03, 0.835], [0.15, 0.04, 0.785]], [0.0105, 0.0105, 0.0105], gold2, 16, 10), limb([[-0.17, 0.11, 0.775], [0, 0.122, 0.81], [0.17, 0.11, 0.775]], [0.0105, 0.0105, 0.0105], gold2, 16, 10));
    arm(gold2, 0.0105, 0.07, 0.487, 0.67);
  }
  if (style === 5) {
    const S2 = 0.052, rows = ["########################", "..##########.##########.", "..##########.##########.", "...########...########..", "....######.....######..."], white = /* @__PURE__ */ new Set(["1,5", "2,4", "1,7", "2,6", "3,5", "1,16", "2,15", "1,18", "2,17", "3,16"]), w = paint("#ffffff", { roughness: 0.6, emissive: "#ffffff", emissiveIntensity: 0.25 }), ink2 = shiny("pix", { color: "#040308", roughness: 0.5, specularIntensity: 0.3, envMapIntensity: 0.6 }), zx = (x) => 0.8 - 0.36 * x * x;
    rows.forEach((t, j) => [...t].forEach((q, i) => {
      if (q !== "#") return;
      const x = (i - 11.5) * S2;
      G.add(at(mesh(box(S2 * 1.02, S2 * 1.02, 0.05, 4e-3), white.has(j + "," + i) ? w : ink2), x, 0.115 - j * S2, zx(x), 0, Math.atan(0.72 * x), 0));
    }));
    [-1, 1].forEach((k) => {
      for (let i = 0; i < 7; i++) {
        const u = i / 6, x = k * (0.6 + 0.14 * Math.sin(u * 1.5)), z = zx(0.6) - u * 0.62;
        G.add(at(mesh(box(0.05, 0.05, 0.11, 4e-3), ink2), x, 0.115, z, 0, 0, 0));
      }
    });
  }
  if (style === 6) {
    const star = (r, q) => Array.from({ length: 10 }, (_, i) => {
      const a = PI2 / 2 + i / 10 * TAU, d = i % 2 ? r * q : r;
      return [cos2(a) * d, sin2(a) * d];
    }), m = grad("star", [[0, "#3a0a5c"], [0.6, "#a01c8a"], [1, "#ff5aa8"]], { opacity: 0.86 }), pink = lacquer("#ffc400", { roughness: 0.3 });
    for (const k of [-1, 1]) {
      const o = side(k);
      const sO = soft(star(0.275, 0.6), 0.03), sI = loopOf(soft(star(0.2, 0.62), 0.02));
      sO.holes.push(new THREE.Path(sI));
      const g = puff(sO, 0.022, 0.016), p = g.attributes.position;
      for (let i = 0; i < p.count; i++) p.setZ(i, p.getZ(i) + bend(p.getX(i)));
      g.computeVertexNormals();
      o.add(mesh(g, pink), lens(sI, m));
      o.children[1].scale.setScalar(1.03);
      o.position.y = -0.01;
      G.add(o);
    }
    G.add(limb([[-0.13, 0.05, 0.79], [0, 0.07, 0.825], [0.13, 0.05, 0.79]], [0.02, 0.017, 0.02], pink, 16, 12));
    arm(pink, 0.017, 0.075, 0.5, 0.66);
  }
  G.children.forEach((o) => {
    if (!o.isLens) o.position.z += D;
  });
  return G;
}

// ---------- part: panda8.js
var { sin: sin3, cos: cos3, abs: abs3, max: max3, min: min3, PI: PI3, hypot: hypot3 } = Math;
var V2 = (p) => new THREE.Vector3(...p);
var LOOKS = {
  1: { eyeR: 0.135, eyeX: 0.315, eyeY: 0, eyeZ: 0.53, lid: 0.95, fur: 0.22, cheek: 1, ear: 1, guitar: "#19c9a8", guard: "#fff3de", smile: 1, head: 1, shades: 1 },
  2: { eyeR: 0.15, eyeX: 0.36, eyeY: -0.07, eyeZ: 0.5, lid: 1.15, fur: 0.25, cheek: 1.25, ear: 0.9, guitar: "#ff6fb5", guard: "#fff3de", smile: 0.8, head: 1.1, baby: 1 },
  3: { eyeR: 0.135, eyeX: 0.315, eyeY: 0, eyeZ: 0.53, lid: 0.6, fur: 0.21, cheek: 0.9, ear: 1, guitar: "#ffc400", guard: "#1b1034", smile: 1.15, head: 1, shades: 1 }
};
function makeHead(L) {
  const g = new THREE.Group(), EY = [L.eyeX, L.eyeY, L.eyeZ], ER = L.eyeR, mz = L.baby ? 0.9 : 1, my = L.baby ? -0.24 : -0.2;
  const sk = new Solid([[0, 0.08, -0.06, 0.84, L.baby ? 0.74 : 0.68, 0.68], [0.44, -0.2, 0.12, 0.42 * L.cheek ** 0.3, 0.36, 0.42], [-0.44, -0.2, 0.12, 0.42 * L.cheek ** 0.3, 0.36, 0.42], [0, my, 0.5, 0.25 * mz, 0.19 * mz, 0.31 * mz, 0.16], [0, my - 0.11, 0.44, 0.18 * mz, 0.13 * mz, 0.27 * mz, 0.1]], { cuts: [[EY[0], EY[1], EY[2] + 0.05, ER, ER, ER], [-EY[0], EY[1], EY[2] + 0.05, ER, ER, ER]], kc: 0.04 });
  const face = (p) => {
    const x = abs3(p[0]), q = [x, p[1], p[2]];
    let c = mix3(TOP, OR, ss(0.6, 0.1, p[1]));
    c = mix3(c, RUST, ss(0.05, -0.55, p[2]) * 0.6);
    c = mix3(c, BRIGHT, spot(q, 0.14, 0.12, 0.7, 0.3, 0.3, 0.5, 0.6) * 0.6);
    c = mix3(c, RUST, spot(q, L.eyeX + 0.13, L.eyeY - 0.29, 0.46, 0.17, 0.36, 0.45, 0.25) * 0.95);
    c = mix3(c, CREAM, spot(q, 0.84, -0.24, 0.3, 0.3, 0.38, 0.42, 0.16));
    c = mix3(c, CREAM, spot(q, 0.6, -0.58, 0.3, 0.42, 0.17, 0.4, 0.22));
    c = mix3(c, CREAM, spot(q, 0, my - 0.03, 0.72, 0.285 * mz, 0.27 * mz, 0.42, 0.13));
    c = mix3(c, CREAM, max3(spot(q, L.eyeX - 0.06, L.eyeY + 0.27, 0.6, 0.105, 0.075, 0.3, 0.2), spot(q, L.eyeX + 0.03, L.eyeY + 0.245, 0.56, 0.085, 0.06, 0.3, 0.2)));
    c = mix3(c, BLACK, ss(-0.52, -0.66, p[1]) * ss(0.5, 0.3, p[2]));
    const ey = hypot3(x - EY[0], p[1] - EY[1], p[2] - EY[2] - 0.05) / ER, wing = spot(q, L.eyeX + ER * 1.05, L.eyeY + 0, L.eyeZ + 0.02, ER * 0.5, ER * 0.28, 0.16, 0.3);
    return mix3(mix3(c, INK, wing * 0.9), INK, ss(1.34, 1.14, ey));
  };
  const comb = (p) => {
    const x = abs3(p[0]), ey = hypot3(x - EY[0], p[1] - EY[1], p[2] - EY[2] - 0.05) / ER, no = hypot3(p[0], p[1] - my - 0.06, p[2] - 0.82), d = nrm([p[0] * 1.25, (p[1] + 0.06) * 1.1 + (p[1] < -0.05 ? -0.3 : 0.1), p[2] - 1.05]);
    let l = 0.2 + 0.8 * ss(0.2, 0.85, no);
    l *= ss(1.05, 2.3, ey) * 0.88 + 0.12;
    l += 0.75 * L.cheek * ss(0.48, 0.85, x) * ss(0.2, -0.25, p[1]);
    l += 0.25 * ss(0.5, 0.75, p[1]);
    return [...d, l];
  };
  g.add(sk.furry(160, 112, face, comb, L.fur, 58, 7.5));
  g.sk = sk;
  const er = new Solid([[0, -0.1, 0, 0.3, 0.2, 0.16], [0, 0.06, 0, 0.23, 0.22, 0.13], [0.03, 0.22, 0, 0.12, 0.15, 0.09]], { k: 0.22, cuts: [[0, 0.03, 0.17, 0.15, 0.2, 0.1]], kc: 0.1 });
  g.ears = [-1, 1].map((k) => {
    const e = at(new THREE.Group(), k * 0.62, 0.55, -0.1), q = new THREE.Group();
    q.scale.set(k * 1.12 * L.ear, 1.12 * L.ear, 1.12 * L.ear);
    q.add(er.furry(90, 64, (p, n) => mix3(mix3(MAROON, CREAM, ss(-0.35, 0.1, n[2] + p[2] * 2)), lin("#4a2a1c"), spot(p, 0, -0.03, 0.08, 0.11, 0.16, 0.14, 0.7) * 0.9), (p, n) => [...nrm([p[0] * 2.2, p[1] + 0.3, 0.45]), 0.7 + 0.8 * ss(0.02, 0.22, hypot3(p[0], p[1] * 0.7)) * ss(-0.5, 0.3, n[2])], 0.25, 46, 8));
    q.children[0].children.forEach((m) => {
      if (k < 0) m.material = m.material;
    });
    e.add(q);
    e.k = k;
    g.add(e);
    return e;
  });
  const line = paint("#140708", { roughness: 0.45 }), dot = (r2, k, m) => {
    const s = new THREE.SphereGeometry(r2, 48, 20, 0, TAU, 0, k);
    s.rotateX(PI3 / 2);
    const o = mesh(s, m);
    return o;
  }, lid = (r2, k, c) => {
    const q = new THREE.SphereGeometry(r2, 48, 22, 0, TAU, 0, PI3 * k), n = q.attributes.position.count, rep = (a) => new THREE.Float32BufferAttribute(Array.from({ length: n }, () => a).flat(), a.length);
    q.setAttribute("rest", q.attributes.position);
    q.setAttribute("color", rep(c));
    q.setAttribute("comb", rep([0, -1, 0, 1]));
    const o = mesh(q, furSkin());
    return group(o, shells(o, 0.04, 78, 11));
  };
  const r = ER * 1.02;
  g.eyes = [-1, 1].map((k) => {
    const e = at(new THREE.Group(), k * EY[0], EY[1], EY[2], -0.02, k * 0.34), roll = group(mesh(new THREE.SphereGeometry(r, 48, 32), gloss("#2a0f08")), dot(r * 1.008, 1.05, gloss("#6b3014")), dot(r * 1.016, 0.86, gloss("#080304"))), top2 = group(lid(r * 1.03, 0.5, mix3(OR, BRIGHT, 0.3)), turn(ring(r * 1.04, r * 0.1, line, 0, 0, 0, 48), PI3 / 2)), low = group(lid(r * 1.02, 0.44, RUST));
    const glint = group(blob(r * 0.27, gloss("#ffffff"), r * 0.3, r * 0.38, r * 0.86, 1, 1, 0.4, 16), blob(r * 0.12, gloss("#ffffff"), -r * 0.32, -r * 0.34, r * 0.9, 1, 1, 0.4, 12));
    e.add(roll, top2, low, glint);
    e.traverse((o) => {
      o.castShadow = false;
    });
    g.add(e);
    e.look = (x, y, b = 0, sm = 0) => {
      roll.rotation.set(y, x, 0);
      top2.rotation.x = -L.lid + b * (L.lid + 0.3);
      low.rotation.x = PI3 + 0.95 - b * 0.9 - sm * 0.35;
      glint.visible = b < 0.6;
      e.position.z = EY[2] - b * 0.03;
    };
    return e;
  });
  const ns = new Solid([[0, 0.02, 0, 0.1, 0.055, 0.065], [0, -0.03, 0, 0.05, 0.055, 0.055]], { k: 0.06 }), nz = sk.on(0, my + 0.085, 0.8, 0), lipR = line, on = (x, y) => sk.on(x, y, 0.72, 0.026), w = L.smile * mz;
  g.add(at(ns.mesh(56, 40, () => [1, 1, 1], null, gloss("#120b10")), nz[0], nz[1], nz[2] + 0.01, -0.3).translateZ(0.01));
  g.children.at(-1).scale.setScalar(0.92);
  g.add(limb([on(0, my + 0.01), on(0, my - 0.05), on(0, my - 0.085)], [0.011, 0.011, 0.012], lipR, 10, 8));
  for (const k of [-1, 1]) g.add(limb([on(0, my - 0.085), on(k * 0.06 * w, my - 0.125), on(k * 0.14 * w, my - 0.108), on(k * 0.2 * w, my - 0.04 + (L.shades && k > 0 ? 0.03 : 0))], [0.012, 0.0145, 0.013, 6e-3], lipR, 24, 8));
  g.whisk = [-1, 1].map((k) => {
    const o = at(new THREE.Group(), k * 0.16, my, 0.68);
    for (const [y, l, d, z] of [...L.shades ? [] : [[0.04, 0.62, 0.14, 0.08]], [0, 0.72, 0, 0.14], [-0.045, 0.64, -0.15, 0.16]]) o.add(limb([[0, y, 0.06], [k * l * 0.45, y + d * 0.7 + 0.04, 0.12 + z * 0.3], [k * l, y + d * 0.9 - 0.05, -0.08 + z * 0.2]], [6e-3, 5e-3, 15e-4], paint("#ffffff", { roughness: 0.4, emissive: "#8a8290" }), 18, 6));
    o.traverse((m) => {
      m.castShadow = false;
    });
    o.k = k;
    g.add(o);
    return o;
  });
  if (L.shades) {
    const G = new THREE.Group(), H = g.shades = glasses(5, { X: 0.285, Z: 0.705 });
    H.scale.set(1.2, 1.2, 1);
    G.position.y = -0.01;
    G.add(H);
    g.add(G);
  }
  return g;
}
var fist = () => {
  const s = new Solid([[0, 0, -0.02, 0.15, 0.14, 0.14], ...[-1.5, -0.5, 0.5, 1.5].map((i) => [i * 0.072, 0.01, 0.1, 0.044, 0.095, 0.06, 0.025])], { k: 0.06 });
  return group(s.furry(70, 50, () => BLACK, (p) => [0, -0.3, 1, p[2] > 0.08 ? 0.35 : 0.7], 0.09, 66, 12), ...[-1.5, -0.5, 0.5, 1.5].map((i) => at(mesh(new THREE.ConeGeometry(0.015, 0.06, 10), gloss("#f4e6d2")), i * 0.072, -0.085, 0.125, PI3 - 0.2)));
};
var paw = () => {
  const s = new Solid([[0, 0, 0, 0.15, 0.17, 0.12], ...[-1.5, -0.5, 0.5, 1.5].map((i) => [i * 0.07, 0.17 - abs3(i) * 0.02, 0.03, 0.05, 0.085, 0.058, 0.03])], { k: 0.07 });
  return group(s.furry(70, 50, () => BLACK, (p) => [0, 1, 0, p[1] > 0.12 ? 0.35 : 0.75], 0.1, 64, 11), ...[-1.5, -0.5, 0.5, 1.5].map((i) => at(mesh(new THREE.ConeGeometry(0.016, 0.065, 10), gloss("#f4e6d2")), i * 0.072, 0.275 - abs3(i) * 0.02, 0.05, 0.35)));
};
var foot = () => {
  const s = new Solid([[0, 0.11, -0.03, 0.19, 0.15, 0.21], [0, 0.085, 0.15, 0.19, 0.1, 0.18], ...[-1.5, -0.5, 0.5, 1.5].map((i) => [i * 0.09, 0.07, 0.31 - abs3(i) * 0.03, 0.056, 0.062, 0.085, 0.03])], { k: 0.1 });
  return group(s.furry(80, 50, () => BLACK, (p) => [0, -0.15, 1, p[1] < 0.04 ? 0.15 : 0.8], 0.12, 56, 10), ...[-1.5, -0.5, 0.5, 1.5].map((i) => at(mesh(new THREE.ConeGeometry(0.02, 0.08, 10), gloss("#f4e6d2")), i * 0.092, 0.065, 0.42 - abs3(i) * 0.03, PI3 / 2 + 0.25)));
};
var Bolt = class extends THREE.Group {
  constructor() {
    super();
    const mk = (c, o) => {
      const g = new THREE.BufferGeometry();
      g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(26 * 2 * 3), 3));
      g.setIndex(Array.from({ length: 25 }, (_, i) => [i * 2, i * 2 + 2, i * 2 + 1, i * 2 + 1, i * 2 + 2, i * 2 + 3]).flat());
      const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: o, toneMapped: false, side: 2, depthWrite: false }));
      m.frustumCulled = false;
      m.renderOrder = 5;
      this.add(m);
      return m;
    };
    this.a = [mk("#ff9a1a", 0.16), mk("#ffd21a", 0.3), mk("#fff14a", 1)];
  }
  set(from2, to, size2, seed) {
    this.visible = size2 > 0.01;
    if (!this.visible) return;
    const P2 = [];
    for (let i = 0; i < 26; i++) {
      const k = i / 25, j = sin3(k * PI3) * size2;
      P2.push([from2[0] + (to[0] - from2[0]) * k + (hash(seed + i) - 0.5) * 0.1 * j, from2[1] + (to[1] - from2[1]) * k + (sin3(k * 7 + seed) * 0.16 + (hash(seed + i + 50) - 0.5) * 0.24) * j, from2[2] + 0.05 + sin3(k * 5 + seed * 2) * 0.08 * j]);
    }
    [0.1, 0.05, 0.016].forEach((w, n) => {
      const p = this.a[n].geometry.attributes.position;
      P2.forEach((q, i) => {
        const a = P2[max3(0, i - 1)], b = P2[min3(25, i + 1)], d = nrm([b[0] - a[0], b[1] - a[1], 0]), h = w * size2 * (0.35 + 0.65 * sin3(i / 25 * PI3));
        p.setXYZ(i * 2, q[0] - d[1] * h, q[1] + d[0] * h, q[2]);
        p.setXYZ(i * 2 + 1, q[0] + d[1] * h, q[1] - d[0] * h, q[2]);
      });
      p.needsUpdate = true;
    });
  }
};
var Pixels = class extends THREE.InstancedMesh {
  constructor(N) {
    super(new THREE.PlaneGeometry(6, 6), new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      toneMapped: false,
      side: 2,
      blending: THREE.CustomBlending,
      blendSrc: THREE.OneFactor,
      blendDst: THREE.OneMinusSrcAlphaFactor,
      vertexShader: "varying vec2 q; varying vec3 k; void main() { q = position.xy; k = instanceColor; gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(position, 1.); }",
      fragmentShader: "varying vec2 q; varying vec3 k; void main() { vec2 f = abs(q); float a = step(max(f.x, f.y), .5), d = length(max(f - .5, 0.)), g = exp(-d * 1.9) * .3 * smoothstep(3., 1.6, length(q)); vec3 e = mix(vec3(1., .4, .05), k, .5) * g; gl_FragColor = vec4(mix(e, k, a), max(a, g * .85)); }"
    }), N);
    this.N = N;
    this.frustumCulled = false;
    this.castShadow = this.receiveShadow = false;
    this.m = new THREE.Matrix4();
    this.c = new THREE.Color();
    for (let i = 0; i < N; i++) this.setColorAt(i, this.c);
  }
  put(list) {
    for (let i = 0; i < this.N; i++) {
      const q = list[i];
      if (q) {
        this.m.makeScale(q[3], q[3], q[3]).setPosition(q[0], q[1], q[2]);
        this.c.r = q[4][0];
        this.c.g = q[4][1];
        this.c.b = q[4][2];
        this.setColorAt(i, this.c);
      } else this.m.makeScale(0, 0, 0);
      this.setMatrixAt(i, this.m);
    }
    this.instanceMatrix.needsUpdate = this.instanceColor.needsUpdate = true;
  }
};
var HOT = [[1, 0.95, 0.45], [1, 0.82, 0.06], [1, 0.52, 0.02], [1, 0.2, 0.5], [0.95, 0.16, 0.66]];
var LOOP = 5;
var RUN = 1.6;
var GO = 0.95;
// ---------- part: ninja.js (an original hooded outfit, blade and rain)
// ---------- the website's look: flat cartoon clothes, pixel shading, the page's own colours
const LOOK = { sky: ["#5c14ff", "#3d0a9e"], deep: "#2e0785", thin: "#ffffff26", bold: "#b9a0ff59", cloth: "#1d0f6e", clothShade: "#130a4d", trim: "#ffc400", trimShade: "#f09a00", cape: "#ff9df2", capeShade: "#e873d8", lace: "#fff8e6", mark: "#ffc400", ink: "#0b0533", portal: "#8a55ff", ground: "#3a0aa8" };
const BITS = { value: 3 }, SUN = new THREE.Vector3(5.5, 6.5, 6).normalize();   // BITS: how big one pixel of the shading is, in screen pixels
const BAYER = "float bayer(vec2 p) { vec2 a = mod(p, 2.), b = mod(floor(p / 2.), 2.); return (mod(2. * a.x + 3. * a.y, 4.) * 4. + mod(2. * b.x + 3. * b.y, 4.) + .5) / 16.; }";
/* one flat colour, a second one in the shade, and between them a band of pixels, like the pictures of the services */
const flatSkin = (base, shade, { inside = shade, extra = "", head = "", uniforms = {} } = {}) => new THREE.ShaderMaterial({
  side: THREE.DoubleSide, toneMapped: false,
  uniforms: { base: { value: new THREE.Color(base) }, shade: { value: new THREE.Color(shade) }, inside: { value: new THREE.Color(inside) }, sun: { value: SUN }, bits: BITS, ...uniforms },
  vertexShader: "varying vec3 n, at; varying vec2 q; void main() { n = mat3(modelMatrix) * normal; at = position; q = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }",
  fragmentShader: `uniform vec3 base, shade, inside, sun; uniform float bits; varying vec3 n, at; varying vec2 q; ${BAYER} ${head}
    void main() { float lit = dot(normalize(n) * (gl_FrontFacing ? 1. : -1.), sun) * .5 + .5, dots = bayer(floor(gl_FragCoord.xy / bits)); vec3 c = mix(shade, base, step(dots, (lit - .34) / .24)); if (!gl_FrontFacing) c = inside; ${extra} gl_FragColor = vec4(c, 1.);
#include <colorspace_fragment>
    }` });
/* the ink line round the clothes: the same shape a little fatter, seen from behind */
const inkLine = (w) => new THREE.ShaderMaterial({ side: THREE.BackSide, toneMapped: false, uniforms: { ink: { value: new THREE.Color(LOOK.ink) } }, vertexShader: `void main() { gl_Position = projectionMatrix * modelViewMatrix * vec4(position + normalize(normal) * ${w.toFixed(3)}, 1.); }`, fragmentShader: "uniform vec3 ink; void main() { gl_FragColor = vec4(ink, 1.);\n#include <colorspace_fragment>\n }" });
/* letters made of pixels */
const glyph = (rows) => { const c = document.createElement("canvas"); c.width = rows[0].length; c.height = rows.length; const g = c.getContext("2d"); g.fillStyle = "#fff"; rows.forEach((r, y) => [...r].forEach((s, x) => { if (s === "#") g.fillRect(x, y, 1, 1); })); const t = new THREE.CanvasTexture(c); t.magFilter = t.minFilter = THREE.NearestFilter; t.generateMipmaps = false; return t; };
function hoodie(body, head) {
  const INK = inkLine(0.022), cloth = flatSkin(LOOK.cloth, LOOK.clothShade, { inside: LOOK.clothShade }), trim = flatSkin(LOOK.trim, LOOK.trimShade), lace = flatSkin(LOOK.lace, LOOK.lace);
  const add = (to, geo, m, x = 0, y = 0, z = 0, line = true) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; to.add(o); if (line) { const l = new THREE.Mesh(geo, INK); o.add(l); } return o; };
  const tube = (to, pts, r, m, line) => add(to, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p))), 60, r, 10), m, 0, 0, 0, line);
  /* the hood, open at the face, with a fat rim and two ears */
  const gap = 0.86, hood = new THREE.SphereGeometry(1, 64, 40, Math.PI / 2 + gap, Math.PI * 2 - gap * 2, 0, 2.35);
  const drape = (x, y, z) => { const front = Math.max(0, z), top = Math.max(0, y), flare = 1 + Math.max(0, -y) * 0.22; return [x * 1.08 * flare, y * 1.02 + top * front * 0.12 - Math.max(0, -z) * top * 0.06, z * 0.98 + front * Math.pow(top, 2) * 0.5 - Math.max(0, -z) * Math.max(0, y) * 0.28]; };
  const hp = hood.attributes.position; for (let i = 0; i < hp.count; i++) hp.setXYZ(i, ...drape(hp.getX(i), hp.getY(i), hp.getZ(i))); hood.computeVertexNormals();
  add(head, hood, cloth, 0, 0.08, -0.08);
  [-1, 1].forEach((k) => {
    const tip = (r, h) => new THREE.LatheGeometry([[r, 0], [r * 0.94, h * 0.3], [r * 0.66, h * 0.66], [r * 0.3, h * 0.92], [0, h]].map((p) => new THREE.Vector2(...p)), 28);
    const ear = add(head, tip(0.31, 0.56), cloth, k * 0.62, 0.8, -0.1); ear.scale.z = 0.55; ear.rotation.z = -k * 0.48;
    add(ear, tip(0.18, 0.33), trim, 0, 0.13, 0.17, false);
    const edge = []; for (let i = 0; i <= 12; i++) { const th = 0.06 + i * 0.184, ph = Math.PI / 2 + k * gap, [x, y, z] = drape(-Math.cos(ph) * Math.sin(th), Math.cos(th), Math.sin(ph) * Math.sin(th)); edge.push([x, y + 0.08, z - 0.08]); }
    tube(head, edge, 0.06, trim);
    tube(body, [[k * 0.17, 0.66, 0.6], [k * 0.2, 0.53, 0.68], [k * 0.215, 0.42, 0.72]], 0.024, lace); add(body, new THREE.BoxGeometry(0.085, 0.085, 0.085), lace, k * 0.217, 0.39, 0.725);
  });
  /* the body, with a pocket and our letters, and a band at the waist */
  const coat = new THREE.LatheGeometry([[0.6, -0.16], [0.7, 0.1], [0.67, 0.36], [0.59, 0.58], [0.5, 0.76], [0.3, 0.92]].map((p) => new THREE.Vector2(...p)), 48); coat.scale(1.18, 1, 1.05);
  const front = flatSkin(LOOK.cloth, LOOK.clothShade, { uniforms: { mark: { value: glyph(["####...#", "#..#...#", "####...#", "#...#..#", "#...####"]) }, tint: { value: new THREE.Color(LOOK.mark) }, ink: { value: new THREE.Color(LOOK.ink) } }, head: "uniform sampler2D mark; uniform vec3 tint, ink;",
    extra: "if (at.z > 0.) { vec2 p = (at.xy - vec2(-.2, .09)) / vec2(.4, .25); if (p.x > 0. && p.x < 1. && p.y > 0. && p.y < 1. && texture2D(mark, p).a > .5) c = tint; }" });
  add(body, coat, front, 0, 0, -0.03);
  const band = add(body, new THREE.TorusGeometry(0.78, 0.1, 14, 64), trim, 0, -0.08, -0.03); band.rotation.x = Math.PI / 2; band.scale.y = 0.9;
  const sleeve = () => { const l = new Limb([0.36, 0.33, 0.3, 0.27], () => [1, 1, 1], 0, { n: 20, sides: 20, m: cloth }); const line = new THREE.Mesh(l.g, INK); line.frustumCulled = false; l.add(line); const cuff = add(body, new THREE.TorusGeometry(0.235, 0.075, 12, 32), trim); l.cuff = cuff; body.add(l); return l; };
  body.sleeves = [sleeve(), sleeve()];
}
const Zup = new THREE.Vector3(0, 0, 1);
function dress(i, s, el, wr) {
  const l = P.body.sleeves[i], mid = (a, b, k) => a.map((x, n) => x + (b[n] - x) * k);
  l.set(mid([0, 0.66, 0], s, 0.7), mid(s, el, 0.5), el, mid(el, wr, 0.34)); l.cuff.position.copy(l.end); l.cuff.quaternion.setFromUnitVectors(Zup, l.dir);
}
function ninja(body, head, gtr, gt) {
  if (LOOK) { gt.visible = false; return hoodie(body, head); }
  const cloth = new THREE.MeshStandardMaterial({ color: "#15121d", roughness: 1, envMapIntensity: 0.4, side: 2 });
  const plate = new THREE.MeshStandardMaterial({ color: "#2c2740", roughness: 0.38, metalness: 0.65, side: 2 });
  const bronze = new THREE.MeshStandardMaterial({ color: "#b8863b", roughness: 0.3, metalness: 0.9 });
  const add = (to, geo, m, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; to.add(o); return o; };
  const tube = (to, pts, r, m, closed = false) => add(to, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p)), closed), 60, r, 8, closed), m);
  /* hood: a shell round the head, open at the face */
  const gap = 0.86, hood = new THREE.SphereGeometry(1, 64, 40, Math.PI / 2 + gap, Math.PI * 2 - gap * 2, 0, 2.35);
  const drape = (x, y, z) => {
    const front = Math.max(0, z), top = Math.max(0, y), fold = 1 + 0.035 * Math.sin(x * 9 + y * 4) * Math.max(0, 0.6 - y);
    const flare = 1 + Math.max(0, -y) * 0.22;
    return [x * 1.08 * fold * flare, y * 1.02 + top * front * 0.12 - Math.max(0, -z) * top * 0.06, z * 0.98 * fold + front * Math.pow(top, 2) * 0.5 - Math.max(0, -z) * Math.max(0, y) * 0.28];
  };
  const hp = hood.attributes.position;
  for (let i = 0; i < hp.count; i++) hp.setXYZ(i, ...drape(hp.getX(i), hp.getY(i), hp.getZ(i)));
  hood.computeVertexNormals();
  add(head, hood, cloth, 0, 0.08, -0.08);
  [-1, 1].forEach((k) => {
    add(head, new THREE.ConeGeometry(0.22, 0.42, 20), cloth, k * 0.6, 0.93, -0.12).rotation.z = -k * 0.55;
    const edge = [];
    for (let i = 0; i <= 12; i++) { const th = 0.12 + i * 0.178, ph = Math.PI / 2 + k * gap; const [x, y, z] = drape(-Math.cos(ph) * Math.sin(th), Math.cos(th), Math.sin(ph) * Math.sin(th)); edge.push([x, y + 0.08, z - 0.08]); }
    tube(head, edge, 0.045, bronze);
  });
  /* half mask over nose and mouth */
  const mask = new THREE.SphereGeometry(1, 40, 24, 0, Math.PI, Math.PI * 0.34, Math.PI * 0.62);
  mask.scale(0.82, 0.38, 0.72);
  add(head, mask, cloth, 0, -0.29, 0.2);
  tube(head, [[-0.72, -0.13, 0.46], [-0.35, -0.11, 0.8], [0, -0.1, 0.93], [0.35, -0.11, 0.8], [0.72, -0.13, 0.46]], 0.028, bronze);
  [-0.09, 0, 0.09].forEach((y) => tube(head, [[-0.24, -0.34 + y, 0.88], [0, -0.38 + y, 0.94], [0.24, -0.34 + y, 0.88]], 0.014, plate));
  /* chest armour, straps, belt and shoulder plates */
  const coat = new THREE.LatheGeometry([[0.6, -0.16], [0.69, 0.1], [0.66, 0.36], [0.58, 0.58], [0.5, 0.76], [0.3, 0.92]].map((p) => new THREE.Vector2(...p)), 48);
  coat.scale(1.16, 1, 1.02);
  const cape = new THREE.CylinderGeometry(0.5, 1.15, 1.35, 60, 8, true, Math.PI * 0.55, Math.PI * 0.9), cp = cape.attributes.position;
  for (let i = 0; i < cp.count; i++) { const y = cp.getY(i), a = Math.atan2(cp.getX(i), cp.getZ(i)), k = 1 + 0.07 * Math.sin(a * 11) * (0.7 - y); cp.setXYZ(i, cp.getX(i) * k, y - (y < -0.6 ? 0.14 * Math.abs(Math.sin(a * 13)) : 0), cp.getZ(i) * k); }
  cape.computeVertexNormals();
  add(body, cape, cloth, 0, 0.2, -0.12);
  add(body, coat, cloth, 0, 0, -0.03);
  const ring = (y, r, thick, m) => { const o = add(body, new THREE.TorusGeometry(r * 1.17, thick, 10, 64), m, 0, y, -0.03); o.rotation.x = Math.PI / 2; o.scale.y = 0.86; };
  ring(-0.04, 0.665, 0.065, plate); ring(0.03, 0.685, 0.018, bronze); ring(-0.11, 0.65, 0.018, bronze); ring(0.74, 0.52, 0.03, bronze);
  [-1, 1].forEach((k) => {
    tube(body, [[k * 0.46, 0.76, 0.42], [k * 0.08, 0.44, 0.73], [k * -0.4, 0.08, 0.66]], 0.05, bronze);
    [0, 1, 2].forEach((i) => {
      const cap = new THREE.SphereGeometry(0.4 - i * 0.04, 28, 14, 0, Math.PI * 2, 0, Math.PI * 0.42);
      const o = add(body, cap, plate, k * (0.62 + i * 0.09), 0.66 - i * 0.14, 0.08); o.rotation.z = -k * (0.5 + i * 0.18);
      const lip = add(o, new THREE.TorusGeometry((0.4 - i * 0.04) * 0.97, 0.022, 8, 40), bronze, 0, (0.4 - i * 0.04) * 0.25, 0); lip.rotation.x = Math.PI / 2;
    });
  });
  add(body, new THREE.OctahedronGeometry(0.1), bronze, 0, -0.04, 0.72).scale.z = 0.5;
  /* a blade of our own: wrapped grip, bronze guard, glowing pixel edge */
  gt.visible = false;
  const blade = new THREE.Group(); blade.position.set(0, 0, 0.1); gtr.add(blade);
  add(blade, new THREE.CylinderGeometry(0.055, 0.055, 1.5, 16), cloth, 0.4, 0, 0).rotation.z = Math.PI / 2;
  for (let i = 0; i < 9; i++) add(blade, new THREE.TorusGeometry(0.058, 0.012, 8, 20), bronze, -0.25 + i * 0.16, 0, 0).rotation.y = Math.PI / 2;
  add(blade, new THREE.BoxGeometry(0.09, 0.4, 0.16), bronze, 1.18, 0, 0);
  const s = new THREE.Shape(); s.moveTo(1.22, -0.1); s.lineTo(2.35, -0.13); s.quadraticCurveTo(2.75, -0.08, 2.95, 0.22); s.lineTo(2.3, 0.11); s.lineTo(1.22, 0.09); s.closePath();
  add(blade, new THREE.ExtrudeGeometry(s, { depth: 0.04, bevelEnabled: true, bevelSize: 0.012, bevelThickness: 0.012 }), new THREE.MeshStandardMaterial({ color: "#e4e0f5", metalness: 0.9, roughness: 0.18, emissive: "#5a3fb0", emissiveIntensity: 0.5 }), 0, 0, -0.02);
  const edge = new THREE.MeshBasicMaterial({ color: "#c9b0ff", toneMapped: false });
  for (let i = 0; i < 12; i++) add(blade, new THREE.BoxGeometry(0.06, 0.04 + (i % 3) * 0.018, 0.03), edge, 1.35 + i * 0.105, -0.15 - (i % 3) * 0.01, 0);
}
var rain = (() => {
  const n = 260, p = new Float32Array(n * 6), seed = Array.from({ length: n }, (_, i) => [((i * 97) % 101) / 101 * 11 - 6, ((i * 53) % 89) / 89 * 6, ((i * 31) % 67) / 67 * 5 - 2.5]);
  const geo = new THREE.BufferGeometry(); geo.setAttribute("position", new THREE.BufferAttribute(p, 3));
  const lines = new THREE.LineSegments(geo, new THREE.LineBasicMaterial({ color: "#b9a6ff", transparent: true, opacity: 0.3, depthWrite: false }));
  lines.frustumCulled = false;
  lines.fall = (t) => {
    seed.forEach(([x, y, z], i) => { const h = (((y - t * 7) % 6) + 6) % 6; p.set([x + h * 0.12, h, z, x + (h + 0.22) * 0.12, h + 0.22, z], i * 6); });
    geo.attributes.position.needsUpdate = true;
  };
  return lines;
})();

// Many small parts with the same material become one, so the computer has far less to do in every picture
function weld(g) {
  const sets = new Map();
  for (const o of [...g.children]) if (o.isMesh && !o.isInstancedMesh && !o.children.length) { const k = o.material.uuid + o.castShadow; sets.has(k) ? sets.get(k).push(o) : sets.set(k, [o]); }
  for (const list of sets.values()) {
    if (list.length < 2) continue;
    const parts = list.map((o) => { o.updateMatrix(); const q = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone(); return q.applyMatrix4(o.matrix); }), all = new THREE.BufferGeometry();
    for (const [k, n] of [["position", 3], ["normal", 3], ["uv", 2]]) { if (!parts.every((q) => q.attributes[k])) continue; const a = new Float32Array(parts.reduce((s, q) => s + q.attributes[k].array.length, 0)); let at = 0; for (const q of parts) { a.set(q.attributes[k].array, at); at += q.attributes[k].array.length; } all.setAttribute(k, new THREE.BufferAttribute(a, n)); }
    const m = new THREE.Mesh(all, list[0].material); m.castShadow = list[0].castShadow; m.receiveShadow = list[0].receiveShadow; g.remove(...list); g.add(m);
  }
}
function panda(v) {  const L = LOOKS[v], g = new THREE.Group(), me = new THREE.Group(), body = new THREE.Group(), head = makeHead(L), gt = new THREE.Group(), gtr = new THREE.Group();
  g.add(me);
  me.add(body);
  gtr.add(gt);
  const torso = new Solid([[0, 0.05, -0.04, 0.56, 0.44, 0.48], [0, 0.48, -0.02, 0.48, 0.44, 0.4], [0, 0.8, 0, 0.38, 0.26, 0.33]], { k: 0.22 });
  body.add(torso.furry(110, 80, (p, n) => mix3(mix3(OR, BRIGHT, ss(0.2, 0.6, p[1]) * 0.5), BLACK, ss(0.3, 0.55, n[2] + sin3(p[1] * 26) * 0.07)), () => [0, -1, 0, 1], 0.22, 50, 7.5));
  body.add(head, gtr);
  const arms = [-1, 1].map(() => {
    const l = new Limb([0.22, 0.2, 0.16], () => BLACK, 0.16, { n: 24, span: 1.1 });
    body.add(l);
    return l;
  }), strum = paw(), grip = fist();
  body.add(strum, grip);
  const pick = at(mesh(puff(soft([[-0.05, 0.05], [0.05, 0.05], [0, -0.07]], 0.025), 6e-3, 6e-3), paint("#ffc400")), 0, 0.29, 0.09);
  strum.add(pick);
  const legs = [-1, 1].map(() => {
    const l = new Limb([0.32, 0.29, 0.19], () => BLACK, 0.17, { n: 24, span: 1.1 });
    me.add(l);
    return l;
  }), feet = [-1, 1].map(() => {
    const f = foot();
    me.add(f);
    return f;
  });
  const tail = new Limb([0.2, 0.36, 0.46, 0.5, 0.47, 0.36, 0.12], (u) => {
    const q = u * 8 % 1, k = ss(0.44, 0.56, q) * ss(1, 0.9, q);
    return u > 0.94 ? MAROON : mix3(BRIGHT, RUST, k);
  }, 0.3, { n: 84, sides: 32, span: 3, dens: 46, lock: 6.5 });
  me.add(tail);
  if (v === 3) {
    const st = gloss("#14101c"), stud = paint("#e6e9f2", { metalness: 0.95, roughness: 0.2 });
    g.band = [-1, 1].map(() => {
      const o = new THREE.Group();
      o.add(turn(cyl(0.235, 0.235, 0.14, st, 0, 0, 0, 36), 0), ...Array.from({ length: 12 }, (_, i) => {
        const a = i / 12 * TAU;
        return at(mesh(new THREE.ConeGeometry(0.028, 0.06, 12), stud), cos3(a) * 0.25, 0, sin3(a) * 0.25, 0, -a, -PI3 / 2);
      }));
      body.add(o);
      return o;
    });
  }
  const trail = new Fire([-5.2, -0.3, 0.6, 2.6], -0.1, 42), near = new Fire([-2.4, -0.2, 1.4, 1.1], 0.72, 24), glow2 = pool(), bolt = new Bolt(), bits = new Pixels(260), star = mesh(new THREE.ShapeGeometry((() => {
    const s = new THREE.Shape();
    s.moveTo(0, 0.5);
    for (let i = 1; i <= 4; i++) {
      const a = PI3 / 2 - i * PI3 / 2, o = a + PI3 / 2;
      s.bezierCurveTo(cos3(o) * 0.1 + cos3(a) * 0.022, sin3(o) * 0.1 + sin3(a) * 0.022, cos3(a) * 0.1 + cos3(o) * 0.022, sin3(a) * 0.1 + sin3(o) * 0.022, cos3(a) * 0.5, sin3(a) * 0.5);
    }
    return s;
  })()), new THREE.MeshBasicMaterial({ color: "#ffffff", toneMapped: false, side: 2 }));
  trail.renderOrder = 2;
  near.renderOrder = 3;
  star.castShadow = star.receiveShadow = false;
  trail.material.uniforms.cut.value = -2;
  bits.renderOrder = 4;
  me.add(trail, near, glow2, bits);
  gtr.add(bolt);
  ninja(body, head, gtr, gt);
  bolt.scale.setScalar(0);
  head.ears.forEach((o) => { o.visible = false; });
  if (head.shades) weld(head.shades);
  g.add(star);
  const up = V2([0, 1, 0]), q0 = new THREE.Quaternion(), sp = V2([0, 0, 0]), m4 = new THREE.Matrix4();
  const big = [0.15, 3], hits = [0.15, 0.62, 0.98, 1.34, 3, 3.45, 3.8, 4.15];
  return { g, L, head, tail, arms, strum, grip, gtr, body, me, legs, feet, glow2, fires: [trail, near, bits, bolt], pose(t) {
    const w = TAU / LOOP, run = t < 0, e = run ? t : t % LOOP, q = t + RUN, near0 = (f) => max3(...[-LOOP, 0, LOOP].map((o) => f(e + o)));
    const slide = run ? key(q, [GO - 0.05, 0], [GO + 0.12, 1, "out"], [GO + 0.36, 1], [RUN, 0]) : 0, wait = run ? key(q, [0, 1], [GO - 0.15, 1], [GO, 0]) : 0, dip = run ? key(q, [GO - 0.3, 0], [GO - 0.05, 1], [GO + 0.1, 0]) : 0;
    const since = (x, h) => {
      const d = x - h;
      return d;
    }, beat = (x, f) => near0((y) => max3(0, ...hits.map((h) => {
      const d = y - f - h;
      return d >= 0 && d < 0.5 ? (1 - d / 0.5) ** 2 * (big.includes(h) ? 1 : 0.45) : 0;
    }))) * (run && q < GO + 0.4 ? 0 : 1), B0 = beat(e, 0), B1 = beat(e, 0.06), lift = near0((y) => max3(0, ...big.map((h) => key(y - h, [-0.62, 0], [-0.3, 1], [-0.1, 1], [0, 0, "in"], [0.1, 0])))) * (run ? ss(GO + 0.1, GO + 0.45, q) : 1);
    const sway = sin3(t * w * 2) * (1 - wait), bob = sin3(t * w * 4) * 0.045 * (1 - wait * 0.5), wk = run ? 0 : key(e, [1.72, 0], [1.86, 1], [2.32, 1], [2.5, 0]), solo = run ? 0 : key(e, [3.9, 0], [4.2, 1], [4.55, 1], [4.85, 0]);
    FUR.time.value = t * w * 3;
    FUR.wind.value = slide * 1.4 + 0.25;
    const hipY = 0.66 - dip * 0.1 - slide * 0.07 + bob - B1 * 0.06;
    me.position.set(0, 0, 0);
    me.rotation.y = 0.16 + sway * 0.04;
    body.position.set(-0.02 + sway * 0.03 - lift * 0.03, hipY, 0);
    body.rotation.set(-0.1 - slide * 0.16 + B1 * 0.2 - lift * 0.14 - solo * 0.2, sway * 0.08 + lift * 0.1, 0.05 + sway * 0.085 + slide * 0.12 + lift * 0.08);
    head.position.set(0, 1.3 - B1 * 0.03, 0.1);
    head.scale.setScalar(L.head);
    head.rotation.set(0.05 + B1 * 0.2 - lift * 0.14 + dip * 0.12 - solo * 0.16 + slide * 0.1, 0.02 + sway * 0.1 - lift * 0.12 + wk * 0.08, -0.06 - sway * 0.15 + sin3(t * w * 4 - 0.6) * 0.03 * (run ? 0 : 1) * S(e / 0.5) * S((LOOP - e) / 0.5) - wk * 0.16 - slide * 0.12 + sin3(t * 9) * 0.02 * wait);
    const shut = run ? key(q, [0, 1], [GO + 0.42, 1], [GO + 0.56, 0]) : v === 1 ? key(e, [0.1, 0], [0.24, 1], [1.2, 1], [1.34, 0], [2.95, 0], [3.05, 1], [4.7, 1], [4.84, 0]) : 0, bl = max3(shut, run ? 0 : blink(e, 0.5, 2.95), solo);
    head.eyes.forEach((o, i) => o.look(sway * 0.08, 0.02, max3(bl, i === 0 ? wk : wk * 0.2), max3(wk, solo, B0 * 0.6)));
    if (head.shades) {
      const pk = wk;
      head.shades.position.set(0, -pk * 0.02, pk * 0.01);
      head.shades.rotation.x = pk * 0.03;
    }
    head.ears.forEach((o) => {
      const f = slide * 0.5 + B1 * 0.2 - lift * 0.1 + sin3(t * w * 9 + o.k) * 0.025;
      o.rotation.set(-0.05 - f * 0.7, o.k * 0.22, -o.k * (0.52 + f * 0.3));
    });
    head.whisk.forEach((o) => o.rotation.set(0, -o.k * slide * 0.3, o.k * (sin3(t * w * 6 + o.k) * 0.025 - B1 * 0.05)));
    gtr.position.set(-0.17, 0.09 + B1 * 0.02 + solo * 0.05, 0.66);
    gtr.rotation.set(-0.12, 0.12, 0.56 + sway * 0.03 + lift * 0.05 + solo * 0.24 - B1 * 0.05);
    gtr.updateMatrix();
    m4.copy(gtr.matrix);
    const on = (x, y, z) => V2([x, y, z]).applyMatrix4(m4).toArray();
    const quick = near0((y) => {
      let s = 0;
      for (const h of hits) {
        const d = y - h;
        if (d > -0.16 && d < 0.2) s = d < 0 ? (d + 0.16) / 0.16 : 1 - 2 * S(d / 0.12) * (d < 0.12 ? 1 : 1 - (d - 0.12) / 0.08);
      }
      return s;
    }), sy = 0.06 + clamp(quick, -1, 1) * 0.22, pos = on(0.02, sy, 0.3), away = [-0.82, 0.98, 0.62], hs = pos.map((x, i) => x + (away[i] - x) * lift), ss0 = [-0.4, 0.72, 0.06], el = [-0.98 - lift * 0.1, 0.34 + lift * 0.3, 0.42 - lift * 0.1];
    const aim = V2(on(0.16, sy - 0.14, 0.14)).sub(V2(hs)).normalize(), wr = V2(hs);
    if (lift > 0) aim.lerp(V2([0.25, 0.9, 0.2]), lift * 0.8).normalize();
    const wp = wr.clone().addScaledVector(aim, -0.16);
    arms[0].set(ss0, el, [(el[0] + wp.x) / 2 + 0.06, (el[1] + wp.y) / 2 - 0.02, (el[2] + wp.z) / 2 + 0.1], wp.toArray());
    strum.position.copy(wr);
    q0.setFromUnitVectors(up, aim);
    strum.quaternion.copy(q0);
    strum.rotateY(PI3 + 0.2 - lift * 2.4);
    const walk = run ? 0.98 : key(e, [0, 0.98], [0.55, 0.98], [0.65, 0.8], [0.95, 0.8], [1.05, 1.1], [1.6, 1.1], [1.75, 0.98], [2.9, 0.98], [3, 0.86], [3.4, 0.86], [3.5, 1.06], [3.9, 1.06], [4.15, 0.66], [4.3, 0.72], [4.4, 0.64], [4.5, 0.71], [4.6, 0.65], [4.8, 0.98], [5, 0.98]), gp = on(walk, -0.02, 0.07), gb = on(walk, -0.13, -0.05), s1 = [0.4, 0.72, 0.06];
    arms[1].set(s1, [0.92, 0.32, 0.3], [(0.92 + gb[0]) / 2 + 0.07, (0.32 + gb[1]) / 2 - 0.05, (0.3 + gb[2]) / 2], gb);
    grip.position.set(...gp);
    grip.rotation.set(-0.12, 0.12, gtr.rotation.z + sin3(t * 40) * 0.05 * solo);
    if (g.band) g.band.forEach((o, i) => {
      const l = arms[i];
      o.position.copy(l.end).addScaledVector(l.dir, -0.13);
      o.quaternion.setFromUnitVectors(up, l.dir);
    });
    const hx = body.position.x, F = [[-1.02 - slide * 0.12, 0.06, -0.12], [0.64, 0, 0.5]];
    legs[1].set([hx + 0.27, hipY - 0.02, 0.06], [0.68, hipY + 0.04, 0.44], [0.7, 0.42, 0.56], [0.64, 0.2, 0.46]);
    feet[1].position.set(...F[1]);
    feet[1].rotation.set(0, 0.3, 0);
    legs[0].set([hx - 0.27, hipY - 0.04, 0.04], [-0.62, 0.38, 0.42], [-0.72, 0.24, 0.3], [-0.92 - slide * 0.12, 0.2, -0.02]);
    feet[0].position.set(...F[0]);
    feet[0].rotation.set(0.25, -1.9, 0);
    const lag = (i) => {
      const u = t - 0.09 * i;
      return [sin3(u * w * 2) * 0.05 * i * (1 - wait), sin3(u * w * 4) * 0.025 * i + (wait ? sin3(u * 7) * 0.03 * i : 0), beat(e, 0.07 * i) * 0.06 * i];
    }, T0 = [[-0.05, 0.42, -0.34], [-0.52, 0.34, -0.72], [-1.1, 0.5, -0.8], [-1.5, 0.95, -0.66], [-1.58, 1.5, -0.56], [-1.3, 1.95, -0.52]], T1 = [[-0.05, 0.42, -0.34], [-0.6, 0.42, -0.7], [-1.25, 0.6, -0.78], [-1.85, 0.72, -0.7], [-2.4, 0.95, -0.62], [-2.8, 1.1, -0.58]];
    tail.set(...T0.map((b, i) => {
      const [x, y, z] = lag(i);
      return [b[0] + (T1[i][0] - b[0]) * slide * 0.8 + x, b[1] + (T1[i][1] - b[1]) * slide * 0.8 + y - z, b[2] + (T1[i][2] - b[2]) * slide * 0.8];
    }));
    const st = Math.floor(t * 15 + 1e-4) / 15, lit = GO - RUN, rate = 30, N = rate * LOOP, list = [], small = [], fp = run ? key(q, [GO, 0.55], [GO + 0.2, 1.3], [RUN - 0.3, 1.25], [RUN, 1]) : 1;
    for (let n = Math.floor(st * rate); n > (st - 1.35) * rate; n--) {
      const b = n / rate, m = (n % N + N) % N, h1 = hash(m), h2 = hash(m + 500), h3 = hash(m + 900), h4 = hash(m + 1300), life = 0.6 + h1 * 0.75, a = (st - b) / life;
      if (a >= 1 || b < lit) continue;
      const u = st - b, ang = PI3 - (0.28 + h2 * 0.5) - a * (0.35 + h3 * 0.5), sz = (0.18 + h4 * 0.2) * fp * min3(1, 0.55 + a * 3) * Math.pow(1 - a, 0.7);
      if (sz > 0.035) list.push([-1.02 - u * (1.3 + h3 * 1.3) * (1 + slide * 0.5), 0.15 + u * (0.16 + h2 * 0.66) + u * u * 0.72, sz, a, ang, (h1 > 0.5 ? 1 : -1) * (0.05 + h2 * 0.2)]);
    }
    for (let n = Math.floor(st * 24); n > (st - 0.5) * 24; n--) {
      const b = n / 24, M2 = 24 * LOOP, m = (n % M2 + M2) % M2, h1 = hash(m + 77), h2 = hash(m + 177), h3 = hash(m + 277), life = 0.24 + h1 * 0.24, a = (st - b) / life;
      if (a >= 1 || b < lit) continue;
      const u = st - b, f = n % 3, x0 = f === 0 ? 0.42 + h2 * 0.1 : f === 1 ? 0.8 + h3 * 0.1 : -1.16 - h2 * 0.14;
      small.push([x0 - u * (0.3 + h3 * 0.5), 0.12 + u * (0.5 + h2 * 0.6), (0.085 + h3 * 0.06) * fp * (1 - a * 0.7), a * 0.5, PI3 - 0.9 - h2 * 0.6, (h1 > 0.5 ? 1 : -1) * 0.1]);
    }
    const sq = [], R = 84, M = R * LOOP;
    for (let n = Math.floor(t * R); n > (t - 1.7) * R; n--) {
      const b = n / R;
      if (b < lit + 0.12) break;
      const m = (n % M + M) % M, h1 = hash(m + 2100), h2 = hash(m + 3100), h3 = hash(m + 4100), h4 = hash(m + 5100), h5 = hash(m + 6100), zb = (b % LOOP + LOOP) % LOOP, boom = b < 0 ? 0 : max3(0, ...big.map((h) => zb >= h && zb < h + 0.3 ? 1 : 0)), front = n % 9 === 0;
      if (n % 3 === 0 && !boom && !front) continue;
      const life = front ? 0.4 + h1 * 0.4 : 0.75 + h1 * 0.9, u = t - b, a = u / life;
      if (a >= 1) continue;
      const u0 = 0.38 + h2 * 0.6, v0 = 1.3 + h3 * 1.3, sp1 = (1 + slide * 0.5) * (1 + boom * 0.45);
      const x = front ? 0.5 + h2 * 0.3 - u * (0.9 + h3) : -1.02 - u0 * v0 * (1 + slide * 0.5) - (u * v0 * 0.7 + u * u * (0.7 + h4 * 1.5)) * sp1, y = (front ? 0.2 + u * (0.7 + h4 * 0.8) : 0.15 + u0 * (0.16 + h4 * 0.66) + u0 * u0 * 0.72 + (h5 - 0.45) * 0.3 + u * (0.55 + h5 * 1) + u * u * (h1 - 0.1) * 0.55) + sin3(u * 8 + m) * 0.05;
      const big1 = (front ? 0.07 : h5 > 0.82 ? 0.17 : h5 > 0.3 ? 0.125 : 0.085) * min3(1, fp), s12 = big1 * (a < 0.1 ? 0.7 : a < 0.45 ? 1 : a < 0.68 ? 0.78 : a < 0.86 ? 0.54 : 0.3), ci = clamp(Math.floor(a * 3.6 + h3 * 1.3 + (front ? 0 : 0.2)), 0, 4);
      sq.push([x, y, front ? 0.75 : -0.08 + h2 * 0.3, s12, HOT[ci]]);
    }
    bits.put(sq);
    trail.put(list, (st % LOOP + LOOP) % LOOP);
    near.put(small, (st % LOOP + LOOP) % LOOP);
    g.heat = clamp((t - lit) * 6) * fp * (0.8 + 0.2 * hash(Math.floor(st * 15 + 300) % 75));
    glow2.material.uniforms.k.value = g.heat;
    const zap = near0((y) => max3(0, ...big.map((h) => {
      const d = y - h;
      return d > 0 && d < 0.55 ? min3(1, d * 20) * (1 - d / 0.55) : 0;
    }))) * (run ? 0 : 1), zd = near0((y) => max3(0, ...big.map((h) => {
      const d = y - h;
      return d > 0 && d < 0.55 ? d / 0.55 : 0;
    })));
    bolt.set([-0.2 + zd * 1.1, 0, 0.16], [0.5 + zd * 1.5, 0.02, 0.16], zap > 0 ? 0.4 + zap * 0.8 : 0, Math.floor(st * 15) % 40);
    const gl = run ? 0 : key(e, [1.9, 0], [2.02, 1, "out"], [2.14, 0.75], [2.34, 0, "in"]);
    star.visible = gl > 0.01;
    head.updateWorldMatrix(true, false);
    sp.set(-0.52, 0.16, 0.95).applyMatrix4(head.matrixWorld);
    star.position.copy(sp);
    star.scale.setScalar(max3(0.01, gl) * 0.42);
    star.rotation.z = (e - 1.9) * 1.6;
  } };
}

// entry.js
var SETTINGS = {
  fur: matchMedia("(max-width: 800px), (pointer: coarse)").matches ? 14 : 24,
  // layers of fur: 12 is fast, 40 is the finest
  background: "#0e0334",
  camera: [-1, 2, 11.2],
  // x, y, z
  lookAt: [-1, 1.52, 0],
  lights: { env: 0.16, key: 3.1, fill: 0.5, rim: 5.2, rim2: 3.2, sun: 1.4, fire: 30, toe: 11 },
  glow: 0.8
  // the soft shine round the flames, 0 switches it off
};
var host = document.getElementById("panda");
var calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
FUR.n = SETTINGS.fur;
const root = document.documentElement, rest = () => new Promise((r) => setTimeout(r));   // lets the page breathe while the scene is built
await new Promise((go) => { const late = setTimeout(go, 700), look = () => root.classList.contains("op-on") ? requestAnimationFrame(() => requestAnimationFrame(() => { clearTimeout(late); go(); })) : setTimeout(look, 16); look(); });   // the opening gets on the screen first, then the heavy work starts
var renderer;
try { renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" }); }
catch (error) { root.classList.add("no-3d", "ready"); throw new Error("The hero shows its picture: " + error.message); }
renderer.domElement.setAttribute("role", "img");
renderer.domElement.setAttribute("aria-label", "A red panda in a hoodie and pixel sunglasses. Ten rings in bright colours fly round it, one for each service.");
renderer.domElement.addEventListener("webglcontextlost", () => { root.classList.remove("is-3d"); root.classList.add("no-3d"); });

renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.08;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
host.append(renderer.domElement);
var scene = new THREE.Scene();
stageEnv(renderer);
scene.environment = studio(renderer);
scene.environmentIntensity = SETTINGS.lights.env;
var P = panda(3);
var turn2 = new THREE.Group();
turn2.add(P.g);
scene.add(turn2);
scene.add(rain);
var floor = new THREE.Mesh(new THREE.PlaneGeometry(40, 40).rotateX(-Math.PI / 2), new THREE.ShadowMaterial(LOOK ? { opacity: 0.55, color: LOOK.ink } : { opacity: 0.62, color: "#04001a" }));
floor.receiveShadow = true;
floor.material.depthWrite = false;
scene.add(floor);
var sun = (c, x, y, z) => {
  const l = new THREE.DirectionalLight(c, 1);
  l.position.set(x, y, z);
  scene.add(l);
  return l;
};
var lamp = (c, d, k, x, y, z) => {
  const l = new THREE.PointLight(c, 1, d, k);
  l.position.set(x, y, z);
  scene.add(l);
  return l;
};
if (LOOK) { Object.assign(SETTINGS.lights, { env: 0.66, key: 4.2, fill: 0.9, rim: 1.9, rim2: 1.3, sun: 0.5, fire: 0, toe: 0 }); scene.environmentIntensity = 0.66; }
var key2 = sun(LOOK ? "#ffe7c4" : "#ffd9a0", 5.5, 6.5, 6);
var fill = sun(LOOK ? "#b48cff" : "#7a3cff", -6, 2, 6);
var rim = sun(LOOK ? "#ff5fc0" : "#ff2fb0", -7, 2.6, -4);
var rim2 = sun("#5a35ff", 7, 4, -5);
var top = sun("#ffb65a", -1, 9, -3);
var fire = lamp("#ff7a12", 7, 1.5, -1.5, 0.5, 1.1);
var toe = lamp("#ff9a1c", 4, 1.6, 0.75, 0.35, 1.25);
key2.castShadow = true;
key2.shadow.mapSize.set(2048, 2048);
Object.assign(key2.shadow.camera, { left: -5, right: 5, top: 5, bottom: -5, near: 1, far: 30 });
key2.shadow.normalBias = 0.03;
key2.shadow.bias = -5e-4;
key2.shadow.radius = 8;
var light = () => {
  const L = SETTINGS.lights, h = P.g.heat;
  key2.intensity = L.key * (1 - 0.18 * Math.min(1, h));
  fill.intensity = L.fill;
  rim.intensity = L.rim;
  rim2.intensity = L.rim2;
  top.intensity = L.sun;
  fire.intensity = L.fire * h;
  toe.intensity = L.toe * h;
};
/* The soft shine round the lightning and the rings: they are drawn once more, small, blurred, and laid over the picture.
   Layer 1 is the panda (it hides what is behind it), layer 2 its fur, layer 3 the floor, layer 0 everything that shines */
var black = new THREE.MeshBasicMaterial({ color: "#000000" });
scene.traverse((o) => { if (o.isLight) o.layers.enableAll(); });
P.g.traverse((o) => { if (o.isMesh && !o.layers.isEnabled(2)) o.layers.set(1); });
floor.layers.set(3);
var shineOn = SETTINGS.glow > 0 && !LOOK, staged = false;
var soft1 = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: 4 }), soft2 = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, depthBuffer: false }), soft3 = soft2.clone();
var flat = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), sheet = new THREE.Scene(), step = new THREE.Vector2();
var wash = (fragmentShader, o) => new THREE.ShaderMaterial({ uniforms: { a: { value: null }, d: { value: step }, seen: { value: 0 } }, vertexShader: "varying vec2 q; void main() { q = uv; gl_Position = vec4(position.xy, 0., 1.); }", fragmentShader, depthTest: false, depthWrite: false, toneMapped: false, ...o });
var blurM = wash("varying vec2 q; uniform sampler2D a; uniform vec2 d; uniform float seen; void main() { vec3 c = vec3(0.); float s = 0.; for (int i = -8; i <= 8; i++) { float f = float(i), w = exp(-f * f / 24.); vec3 t = min(texture2D(a, q + d * f).rgb, 1.); c += (seen > .5 ? pow(t, vec3(.4545)) : t) * w; s += w; } gl_FragColor = vec4(c / s, 1.); }");
var layM = wash("varying vec2 q; uniform sampler2D a; void main() { gl_FragColor = vec4(texture2D(a, q).rgb * " + SETTINGS.glow.toFixed(2) + ", 1.); }", { transparent: true, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcColorFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor });
var paper = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), blurM); paper.frustumCulled = false; sheet.add(paper);
function glowStage() { if (!staged) { staged = true; camera.layers.enableAll(); } }
function drawGlow() {
  if (!shineOn) return;
  const put = (m, from, to) => { paper.material = m; m.uniforms.a.value = from.texture; renderer.setRenderTarget(to); renderer.render(sheet, flat); };
  renderer.shadowMap.autoUpdate = false; renderer.setRenderTarget(soft1); renderer.clear();
  renderer.autoClear = false; scene.overrideMaterial = black; camera.layers.set(1); renderer.render(scene, camera);
  scene.overrideMaterial = null; camera.layers.set(0); renderer.render(scene, camera); camera.layers.enableAll();
  blurM.uniforms.seen.value = 1; step.set(1 / soft1.width, 0); put(blurM, soft1, soft2); blurM.uniforms.seen.value = 0; step.set(0, 1 / soft1.height); put(blurM, soft2, soft3); put(layM, soft3, null);
  renderer.autoClear = true; renderer.shadowMap.autoUpdate = true;
}
var camera = new THREE.PerspectiveCamera(24, 1, 1, 60);
var ratio = Math.min(devicePixelRatio || 1, 1.5), wide = 0, high = 0;
function size(force) {
  const w = host.clientWidth, h = host.clientHeight, a = w / h;
  if (!w || (!force && w === wide && h === high)) return false;
  wide = w; high = h;
  renderer.setPixelRatio(ratio);
  renderer.setSize(w, h, false);
  for (const t of [soft1, soft2, soft3]) t.setSize(Math.ceil(w / 4), Math.ceil(h / 4));
  camera.aspect = a;
  camera.fov = a < 1.5 ? 2 * Math.atan(Math.tan(12 * Math.PI / 180) * (1.5 / a)) * (180 / Math.PI) : 24;
  camera.position.set(...SETTINGS.camera);
  camera.lookAt(...SETTINGS.lookAt);
  camera.updateProjectionMatrix();
  return true;
}
var want = 0;
var now = 0;
var from = null;
host.addEventListener("pointerdown", (e) => {
  from = e.clientX - want * 300;
  host.setPointerCapture(e.pointerId);
});
host.addEventListener("pointermove", (e) => {
  if (from !== null) want = Math.max(-0.9, Math.min(0.9, (e.clientX - from) / 300));
});
for (const n of ["pointerup", "pointercancel"]) host.addEventListener(n, () => {
  from = null;
  want = 0;
});
const REEL = false;
await rest();
// ---------- part: director.js (ten rings, ten services)
const SERVICES = [
  ["Web Design", "Looks so good they forget to leave."],
  ["Web Development", "Fast, sturdy and zero drama."],
  ["3D Animations", "Flat is so last season."],
  ["Meta Ads", "Thumbs stop. Chats start."],
  ["Google Ads", "Be there when they're searching."],
  ["Content & Copy", "Words that wink, then sell."],
  ["Graphic Design", "Pretty with a purpose."],
  ["CRM Software", "No lead left on read."],
  ["Video Editing", "Cut the boring. Keep the boom."],
  ["Social Commercials", "Tiny films, big noise."]
];
const N = SERVICES.length, PUNCH = 0.9, BEAT = 60 / 139.8, START = PUNCH + 3 * BEAT - 0.22, STEP = 3 * BEAT, END = START + N * STEP, TOTAL = END + 3.2;
/* the track: its drop (after a short silence, at 52.91 s) lands on the punch, and every ring freezes on a beat */
const DROP = 52.91, OFFSET = DROP - PUNCH;
const ease = (x) => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); };
const seg = (t, a, b) => ease((t - a) / (b - a));

P.gtr.visible = false;
P.strum.children.forEach((o) => { if (o.geometry && o.geometry.type === "ExtrudeGeometry") o.visible = false; });

/* the rings: aged bronze bands carved with invented runes that glow violet */
function runes(seed) {
  const size = 768, c = size / 2, base = document.createElement("canvas"), glow = document.createElement("canvas");
  base.width = base.height = glow.width = glow.height = size;
  const b = base.getContext("2d"), g = glow.getContext("2d");
  let s = seed * 977 + 13; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
  const metal = b.createLinearGradient(0, 0, size, size);
  [[0, "#6e4a1c"], [0.25, "#d8ab55"], [0.45, "#7d5522"], [0.7, "#c7964a"], [1, "#4d3213"]].forEach(([k, col]) => metal.addColorStop(k, col));
  b.fillStyle = metal; b.fillRect(0, 0, size, size);
  for (let i = 0; i < 2600; i++) { b.fillStyle = rnd() < 0.18 ? "#2f6b5a55" : rnd() < 0.5 ? "#1a0d0440" : "#ffe3a030"; b.beginPath(); b.arc(rnd() * size, rnd() * size, rnd() * rnd() * 9, 0, 7); b.fill(); }
  g.fillStyle = "#1d1206"; g.fillRect(0, 0, size, size);
  const circle = (r, w) => { [[b, "#251404", w + 3, 0], [b, "#ffdf9a88", 2, 4]].forEach(([x, col, lw, off]) => { x.strokeStyle = col; x.lineWidth = lw; x.beginPath(); x.arc(c, c, r + off, 0, 7); x.stroke(); }); };
  circle(c * 0.962, 5); circle(c * 0.93, 3); circle(c * 0.795, 3); circle(c * 0.765, 5);
  const count = 22;
  for (let i = 0; i < count; i++) {
    const a = i / count * Math.PI * 2, strokes = [];
    for (let k = 0; k < 3 + Math.floor(rnd() * 3); k++) strokes.push([Math.floor(rnd() * 4), rnd() * 2 - 1, rnd() * 2 - 1, rnd() * 2 - 1, rnd() * 2 - 1]);
    const draw = (x, col, lw, dx, dy) => {
      x.save(); x.translate(c, c); x.rotate(a); x.translate(dx, -c * 0.862 + dy); x.strokeStyle = x.fillStyle = col; x.lineWidth = lw; x.lineCap = "round";
      const w = 22, h = 24;
      strokes.forEach(([kind, p, q, r, t]) => {
        x.beginPath();
        if (kind === 0) { x.moveTo(p * w, -h); x.lineTo(q * w, h); }
        else if (kind === 1) { x.moveTo(-w, p * h); x.lineTo(0, q * h); x.lineTo(w, r * h); }
        else if (kind === 2) x.arc(p * 8, q * 8, 10 + Math.abs(r) * 12, t * 3, t * 3 + 4);
        else { x.arc(p * w, q * h, 4, 0, 7); x.fill(); x.beginPath(); }
        x.stroke();
      });
      x.restore();
      x.save(); x.translate(c, c); x.rotate(a + Math.PI / count); x.fillStyle = col; x.translate(0, -c * 0.862); x.rotate(0.785); x.fillRect(-4, -4, 8, 8); x.restore();
    };
    draw(b, "#ffe6ae", 5, 3, 3); draw(b, "#1c0f03", 8, 0, 0);
    g.shadowColor = "#8b3dff"; g.shadowBlur = 14; draw(g, "#a86bff", 5, 0, 0); g.shadowBlur = 0; draw(g, "#efe0ff", 1.5, 0, 0);
  }
  return [base, glow].map((cv) => { const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; });
}
const rimMat = new THREE.MeshStandardMaterial({ color: "#b98a3a", metalness: 0.55, roughness: 0.35, emissive: "#3a2408" });
const beadGeo = new THREE.SphereGeometry(0.026, 8, 6), studGeo = new THREE.OctahedronGeometry(0.09);
const gemMat = new THREE.MeshBasicMaterial({ color: "#c79bff", toneMapped: false });
/* the ten rings in the page's colours: a fat flat band, pixel creatures on it and little cubes round the edge */
const CANDY = ["#ffc400", "#fff8e6", "#ffc400", "#fff8e6", "#ffc400", "#fff8e6", "#ffc400", "#fff8e6", "#ffc400", "#fff8e6"];
const BEINGS = ["..#.#..", ".#####.", "##.#.##", "#######", "#.#.#.#"], MARKS = [BEINGS, [".##.##.", "#######", "#######", ".#####.", "..###..", "...#..."], ["#......", "##.....", "###....", "####...", "##.....", "#.#....", "...#..."], ["...#...", "..###..", ".#####.", "#######", "..###..", "..###.."], ["#######", "#.....#", "#.#.#.#", "#.....#", "#######"]];
function candyRing(i) {
  const size = 768, c = size / 2, cv = document.createElement("canvas"); cv.width = cv.height = size; const b = cv.getContext("2d"), dark = LOOK.ink, n = 16;
  b.fillStyle = CANDY[i]; b.fillRect(0, 0, size, size);
  b.strokeStyle = dark; for (const [r, w] of [[0.985, 9], [0.775, 9]]) { b.lineWidth = w; b.beginPath(); b.arc(c, c, c * r, 0, 7); b.stroke(); }
  b.fillStyle = dark;
  for (let k = 0; k < n; k++) {
    const m = MARKS[(k + i) % MARKS.length], s = 7.2;
    b.save(); b.translate(c, c); b.rotate(k / n * Math.PI * 2); b.translate(-m[0].length * s / 2, -c * 0.88 - m.length * s / 2); m.forEach((row, y) => [...row].forEach((q, x) => { if (q === "#") b.fillRect(x * s, y * s, s + 0.4, s + 0.4); })); b.restore();
    b.save(); b.translate(c, c); b.rotate((k + 0.5) / n * Math.PI * 2); b.fillRect(-6, -c * 0.88 - 6, 12, 12); b.restore();
  }
  const map = new THREE.CanvasTexture(cv); map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = 8;
  const flat = (o) => new THREE.MeshBasicMaterial({ toneMapped: false, side: THREE.DoubleSide, ...o }), g = new THREE.Group(), face = flat({ map }), rim = flat({ color: new THREE.Color(CANDY[i]).multiplyScalar(0.62) }), gem = flat({ color: "#fff8e6" });
  [0.065, -0.065].forEach((z) => { const f = new THREE.Mesh(new THREE.RingGeometry(0.76, 1, 96, 1), face); f.position.z = z; g.add(f); });
  [0.76, 1].forEach((r) => { const w = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 0.13, 96, 1, true).rotateX(Math.PI / 2), rim); g.add(w); });
  const beads = new THREE.InstancedMesh(new THREE.BoxGeometry(0.06, 0.06, 0.06), gem, 36), m = new THREE.Matrix4(), q = new THREE.Quaternion(), one = new THREE.Vector3(1, 1, 1);
  for (let k = 0; k < 36; k++) { const a = k / 36 * Math.PI * 2, s = k % 9 === 0 ? 2.1 : 1; m.compose(new THREE.Vector3(Math.cos(a) * (1.03 + s * 0.03), Math.sin(a) * (1.03 + s * 0.03), 0), q.setFromAxisAngle(new THREE.Vector3(0, 0, 1), a), one.clone().multiplyScalar(s)); beads.setMatrixAt(k, m); }
  g.add(beads); weld(g); g.userData.mats = [face, rim, gem]; return g;
}
/* what races round a ring: flat strokes and loose pixels */
function sweep(seed) {
  const size = 1024, c = size / 2, unit = size / 2.9, cv = document.createElement("canvas"); cv.width = cv.height = size; const g = cv.getContext("2d"); let s = seed * 977 + 13; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647, INKS = ["#ffc400", "#fff8e6", "#ffc400", "#ffc400", "#fff8e6"];
  for (let i = 0; i < 26; i++) { const r = unit * (1.06 + rnd() * 0.16), from = rnd() * 6.3, span = 0.35 + rnd() * 1.5; g.strokeStyle = INKS[i % 5]; g.lineWidth = 2 + rnd() * 5; g.beginPath(); g.arc(c, c, r, from, from + span); g.stroke(); }
  for (let i = 0; i < 90; i++) { const a = rnd() * 6.3, r = unit * (1.08 + rnd() * rnd() * 0.36), z = 4 + rnd() * 10; g.fillStyle = INKS[i % 5]; g.save(); g.translate(c + Math.cos(a) * r, c + Math.sin(a) * r); g.rotate(a); g.fillRect(-z / 2, -z / 2, z, z); g.restore(); }
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
function metalRing(i) {
  if (LOOK) return candyRing(i);
  const g = new THREE.Group(), [map, emissiveMap] = runes(i + 1), rim = rimMat.clone(), gem = gemMat.clone();
  const face = new THREE.MeshStandardMaterial({ map, metalness: 0.35, roughness: 0.5, emissive: "#ffffff", emissiveMap, emissiveIntensity: 1.25, side: THREE.DoubleSide });
  [0.065, -0.065].forEach((z) => { const f = new THREE.Mesh(new THREE.RingGeometry(0.76, 1, 128, 2), face); f.position.z = z; g.add(f); });
  [0.76, 1].forEach((r) => {
    g.add(new THREE.Mesh(new THREE.TorusGeometry(r, 0.028, 8, 96), rim));
    [0.065, -0.065].forEach((z) => { const t = new THREE.Mesh(new THREE.TorusGeometry(r, 0.018, 6, 96), rim); t.position.z = z; g.add(t); });
  });
  const beads = new THREE.InstancedMesh(beadGeo, rim, 72), m = new THREE.Matrix4();
  for (let k = 0; k < 72; k++) { const a = k / 72 * Math.PI * 2; m.setPosition(Math.cos(a) * 1.045, Math.sin(a) * 1.045, 0); beads.setMatrixAt(k, m); }
  g.add(beads);
  for (let k = 0; k < 4; k++) {
    const a = k / 4 * Math.PI * 2 + Math.PI / 4, stud = new THREE.Mesh(studGeo, rim), jewel = new THREE.Mesh(beadGeo, gem);
    stud.position.set(Math.cos(a) * 1.07, Math.sin(a) * 1.07, 0); stud.rotation.z = a; stud.scale.set(1.3, 0.8, 0.8);
    jewel.position.set(Math.cos(a) * 1.07, Math.sin(a) * 1.07, 0.085); jewel.scale.setScalar(1.3);
    g.add(stud, jewel);
  }
  weld(g); g.userData.mats = [face, rim, gem];
  return g;
}
/* the rings: spinning streaks of orange light over the carved metal */
function streakMap(seed) {
  const size = 1024, c = size / 2, unit = size / 2.9, cv = document.createElement("canvas");
  cv.width = cv.height = size;
  const g = cv.getContext("2d");
  let s = seed * 977 + 13; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
  g.globalCompositeOperation = "lighter"; g.lineCap = "round";
  const arc = (r, from, span, width, color, x, y) => { g.strokeStyle = color; g.lineWidth = width; g.beginPath(); g.ellipse(c + x, c + y, r, r * (0.975 + rnd() * 0.05), rnd() * 6.3, from, from + span); g.stroke(); };
  /* the soft heat under the streaks */
  [[70, "rgba(255,80,0,0.05)"], [40, "rgba(255,100,0,0.08)"], [18, "rgba(255,130,10,0.14)"]].forEach(([w, col]) => arc(unit * 0.93, 0, 7, w, col, 0, 0));
  for (let i = 0; i < 110; i++) {
    const hot = rnd(), r = unit * (0.93 + (rnd() + rnd() + rnd() - 1.5) * 0.13), from = rnd() * 6.3, span = 0.6 + rnd() * 4.2, x = (rnd() - 0.5) * 22, y = (rnd() - 0.5) * 22;
    const col = hot > 0.92 ? "255,244,205" : hot > 0.6 ? "255,188,60" : hot > 0.25 ? "255,124,18" : "220,70,0";
    /* each streak is brightest at its leading end */
    for (let k = 0; k < 4; k++) arc(r, from + span * k / 4, span / 4, 0.8 + k * (hot > 0.92 ? 0.8 : 0.55), `rgba(${col},${0.16 + k * 0.2})`, x, y);
  }
  /* strays that peel off the circle, and sparks */
  for (let i = 0; i < 14; i++) arc(unit * (1.08 + rnd() * 0.28), rnd() * 6.3, 0.3 + rnd() * 1.1, 1.2, "rgba(255,150,40,0.4)", (rnd() - 0.5) * 30, (rnd() - 0.5) * 30);
  for (let i = 0; i < 420; i++) { const a = rnd() * 6.3, r = unit * (0.93 + (rnd() - 0.4) * rnd() * 0.9); g.fillStyle = rnd() < 0.3 ? "rgba(255,240,190,0.9)" : "rgba(255,150,30,0.75)"; g.beginPath(); g.arc(c + Math.cos(a) * r, c + Math.sin(a) * r, 0.7 + rnd() * rnd() * 3.5, 0, 7); g.fill(); }
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
const streakMaps = [1, 2, 3].map(LOOK ? sweep : streakMap), streakGeo = new THREE.PlaneGeometry(2.9, 2.9);
await rest();
const rings = [];
for (const i of SERVICES.keys()) {
  const g = new THREE.Group();
  [0, 1, 2].forEach((n) => {
    const m = new THREE.Mesh(streakGeo, new THREE.MeshBasicMaterial({ map: streakMaps[(i + n) % 3], color: LOOK ? "#ffffff" : "#ff9c66", transparent: true, blending: LOOK ? THREE.NormalBlending : THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, toneMapped: false }));
    m.position.z = (n - 1) * 0.07; g.add(m);
  });
  g.userData.streaks = [...g.children]; g.userData.metal = metalRing(i); g.add(g.userData.metal);
  scene.add(g);
  rings.push(g);
  await rest();
}
/* the streaks race round each ring; the metal shows faintly beneath them, and turns solid on a hand and in the closing stack */
function swirl(T) {
  const burn = seg(T, END + 0.62, END + 1);
  rings.forEach((r, k) => {
    const t = T - START - k * STEP, solid = burn > 0 ? 1 - burn : r.userData.paw >= 0 ? 1 : t < 0 ? 1 - Math.max(0, Math.min(1, (T - PUNCH - k * 0.018) / 0.375)) : seg(t, 0.6, 0.8);
    r.userData.streaks.forEach((m, n) => { m.rotation.z = (T + live) * [5.2, 3.4, -1.9][n] + k * 1.3 + n * 2; m.material.opacity = 0.75 - 0.6 * solid + burn * 0.2; });
    r.userData.metal.userData.mats.forEach((m) => { const see = !LOOK && solid < 0.999; if (m.transparent !== see) { m.transparent = see; m.depthWrite = !see; m.needsUpdate = true; } m.opacity = LOOK ? 1 : 0.32 + 0.68 * solid; });
  });
}
/* backdrop: near black, warm dust, a few small bubbles and faint light trails */
/* the same blue and the same map lines as behind the services, drawn once */
function flatSky() {
  const w = 1920, h = 1080, cv = document.createElement("canvas"); cv.width = w; cv.height = h; const g = cv.getContext("2d"), f = g.createLinearGradient(0, 0, 0, h);
  f.addColorStop(0.12, LOOK.sky[0]); f.addColorStop(0.95, LOOK.sky[1]); g.fillStyle = f; g.fillRect(0, 0, w, h);
  const G = 14, nx = Math.ceil(w / G) + 1, ny = Math.ceil(h / G) + 2, v = new Float32Array(nx * ny), s = 2.3 / 1250, t = 31;
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const X = i * G * s, Y = j * G * s, a = X + 0.5 * Math.sin(Y * 1.1 + t * 0.07), b = Y - t * 0.05 + 0.55 * Math.sin(X * 1.3 - t * 0.05); v[j * nx + i] = Math.sin(a * 1.7 + 0.6) + Math.cos(b * 1.9 + a * 0.6) * 0.8 + Math.sin(a * 0.9 - b * 1.3) * 0.5; }
  [-1.15, -0.85, -0.55, -0.25, 0.05, 0.35, 0.65, 0.95, 1.25].forEach((l, n) => {
    const p = new Path2D(); for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) { const a = v[j * nx + i] > l, x = i * G, y = j * G; if (a !== v[j * nx + i + 1] > l) { p.moveTo(x + G, y); p.lineTo(x + G, y + G); } if (a !== v[(j + 1) * nx + i] > l) { p.moveTo(x, y + G); p.lineTo(x + G, y + G); } }
    g.lineCap = "square"; g.lineWidth = n % 3 === 1 ? 3 : 1.5; g.strokeStyle = n % 3 === 1 ? LOOK.bold : LOOK.thin; g.stroke(p);
  });
  host.style.background = `${LOOK.sky[1]} url(${cv.toDataURL("image/png")}) center / cover`;
}
function backdrop() {
  if (LOOK) return flatSky();
  const w = 1920, h = 1080, cv = document.createElement("canvas");
  cv.width = w; cv.height = h;
  const g = cv.getContext("2d");
  let s = 4211; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
  g.fillStyle = "#0a0519"; g.fillRect(0, 0, w, h);
  const cloud = (x, y, rx, ry, turn, rgb, a) => { g.save(); g.translate(x, y); g.rotate(turn); g.scale(1, ry / rx); const f = g.createRadialGradient(0, 0, 0, 0, 0, rx); f.addColorStop(0, `rgba(${rgb},${a})`); f.addColorStop(0.5, `rgba(${rgb},${a * 0.4})`); f.addColorStop(1, `rgba(${rgb},0)`); g.fillStyle = f; g.fillRect(-rx, -rx, rx * 2, rx * 2); g.restore(); };
  cloud(w * 0.5, h * 0.45, w * 0.7, h * 0.22, -0.38, "85,45,165", 0.2); cloud(w * 0.7, h * 0.45, w * 0.46, h * 0.5, 0, "70,20,150", 0.22);
  for (let i = 0; i < 60; i++) { const f = rnd(), off = (rnd() + rnd() - 1) * h * 0.22; cloud(w * f, h * (0.75 - f * 0.6) + off, 60 + rnd() * 240, 30 + rnd() * 100, -0.38 + rnd() * 0.4, ["100,60,180", "130,60,170", "70,60,170", "110,45,150"][Math.floor(rnd() * 4)], 0.025 + rnd() * 0.045); }
  for (let i = 0; i < 5200; i++) { const band = rnd() < 0.6, x = rnd() * w, y = band ? h * (0.75 - x / w * 0.6) + (rnd() + rnd() + rnd() - 1.5) * h * 0.2 : rnd() * h; g.fillStyle = `rgba(${rnd() < 0.7 ? "200,212,255" : "255,226,200"},${0.08 + rnd() * rnd() * 0.4})`; g.fillRect(x, y, 1, 1); }  host.style.background = `#0a0519 url(${cv.toDataURL("image/jpeg", 0.9)}) center / cover`;
}
backdrop();
const sky = document.createElement("canvas");
sky.className = "stars";
host.append(sky);
const TINTS = LOOK ? ["255,248,230", "255,248,230", "255,196,0"] : ["255,255,255", "190,208,255", "255,228,196"];
const halos = TINTS.map((rgb) => { const c = document.createElement("canvas"); c.width = c.height = 64; const g = c.getContext("2d"), f = g.createRadialGradient(32, 32, 0, 32, 32, 32); f.addColorStop(0, `rgba(${rgb},0.9)`); f.addColorStop(0.12, `rgba(${rgb},0.35)`); f.addColorStop(1, `rgba(${rgb},0)`); g.fillStyle = f; g.fillRect(0, 0, 64, 64); return c; });
const stars = (() => {
  let s = 977; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
  return Array.from({ length: 900 }, (_, i) => ({ x: rnd(), y: rnd(), bright: i < 22, r: i < 22 ? 1.1 + rnd() * 0.9 : 0.35 + rnd() * rnd() * rnd() * 1.1, p: rnd() * 6.3, speed: 0.5 + rnd() * 2, a: 0.25 + rnd() * 0.65, tint: Math.floor(rnd() * 3) }));
})();/* each time a ring is pulled in, the stars shake and swirl toward the catching hand, then settle */
function stir(T) {
  const w = host.clientWidth, h = host.clientHeight, scale = Math.min(devicePixelRatio || 1, 1.5);
  if (sky.width !== Math.round(w * scale) || sky.height !== Math.round(h * scale)) { sky.width = Math.round(w * scale); sky.height = Math.round(h * scale); }
  const g = sky.getContext("2d");
  g.setTransform(scale, 0, 0, scale, 0, 0); g.clearRect(0, 0, w, h);
  const i = Math.floor((T - START) / STEP), u = i >= 0 && i < N ? T - START - i * STEP : -1;
  const force = u >= 0 ? seg(u, 0.52, 0.68) * (1 - seg(u, 0.85, 1.25)) : 0;
  const at = hands[0].clone().project(camera), hx = (at.x + 1) / 2 * w, hy = (1 - at.y) / 2 * h;
  stars.forEach((d, n) => {
    let x = d.x * w + Math.sin((T + live) * 0.35 + d.p) * 6, y = d.y * h + Math.cos((T + live) * 0.28 + d.p * 2) * 6;
    if (force > 0) {
      const dx = x - hx, dy = y - hy, near = 1 / (1 + Math.hypot(dx, dy) / (h * 0.6)), turn = force * near * 0.55, keep = 1 - force * near * 0.28, c = Math.cos(turn), q = Math.sin(turn);
      x = hx + (dx * c - dy * q) * keep + Math.sin(T * 70 + d.p * 9) * 7 * force;
      y = hy + (dx * q + dy * c) * keep + Math.cos(T * 63 + d.p * 7) * 7 * force;
    }
    const r = d.r * Math.max(0.8, h / 900) * (1 + force * 0.5), lit = Math.min(1, d.a * (0.78 + 0.22 * Math.sin((T + live) * d.speed + d.p * 5)) + force * 0.25);
    if (LOOK) { if (n % 5 || (airborne > 0.5 && (tall ? d.y > 0.09 && d.y < 0.37 : d.x > 0.57 && d.y > 0.2 && d.y < 0.62))) return; const z = Math.max(1, Math.round(h / 900 * (d.bright ? 5 : 2 + (n % 3)))); g.globalAlpha = lit; g.fillStyle = `rgb(${TINTS[d.tint]})`; x = Math.round(x / 2) * 2; y = Math.round(y / 2) * 2; if (d.bright) { g.fillRect(x - z * 1.5, y - z / 2, z * 3, z); g.fillRect(x - z / 2, y - z * 1.5, z, z * 3); } else g.fillRect(x, y, z, z); g.globalAlpha = 1; return; }
    if (d.bright) {
      const halo = r * 7; g.globalAlpha = lit * 0.7; g.drawImage(halos[d.tint], x - halo, y - halo, halo * 2, halo * 2);
      g.fillStyle = `rgb(${TINTS[d.tint]})`; g.fillRect(x - r * 4, y - 0.4, r * 8, 0.8); g.fillRect(x - 0.4, y - r * 4, 0.8, r * 8);
    }
    g.globalAlpha = lit; g.fillStyle = `rgb(${TINTS[d.tint]})`; if (r < 1.1) g.fillRect(x - r * 0.9, y - r * 0.9, r * 1.8, r * 1.8); else { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); } g.globalAlpha = 1;
  });
}
const shock = new THREE.Mesh(new THREE.RingGeometry(0.85, 1, 96), new THREE.MeshBasicMaterial({ color: LOOK ? "#ffc400" : "#e6d2ff", transparent: true, blending: LOOK ? THREE.NormalBlending : THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, toneMapped: false }));
scene.add(shock);
const card = host.querySelector(".rcard"), streaks = host.querySelector(".streaks"), endCard = document.querySelector(".rline"), again = endCard.querySelector("button"), bar = document.querySelector("#rings"), spots = bar.querySelector(".spots");
spots.innerHTML = SERVICES.map((s, i) => `<button type="button" data-i="${i}" data-n="${s[0]}" aria-label="Show ${s[0]}"></button>`).join("");
const mark = (i) => [...spots.children].forEach((b, k) => b.classList.toggle("on", k === i));
again.addEventListener("click", () => { T = 0; stopAt = null; shown = -1; mark(-1); setPlaying(true); });
let tall = false, shown = -1;
function frameUp() {
  const w = host.clientWidth, h = host.clientHeight;
  tall = w / h < 1.05;
  if (tall) { camera.fov = 2 * Math.atan(Math.tan(12 * Math.PI / 180) * Math.max(0.95 / (w / h), 1.9)) * 180 / Math.PI; camera.setViewOffset(w, h, w * 0.1, -h * 0.085, w, h); }
  else { camera.fov = 2 * Math.atan(Math.tan(camera.fov * Math.PI / 360) * 1.1) * 180 / Math.PI; camera.setViewOffset(w, h, w * 0.25, h * 0.085, w, h); }   // room for the words below
  camera.updateProjectionMatrix();
}
/* a spot on the screen (0..1), at a given depth, as a point in the scene */
const ray = new THREE.Vector3();
function onScreen(x, y, z = 1.6) {
  ray.set(x * 2 - 1, 1 - y * 2, 0.5).unproject(camera).sub(camera.position).normalize();
  return camera.position.clone().addScaledVector(ray, (z - camera.position.z) / ray.z);
}

const v = (a) => new THREE.Vector3(...a);
const blend = (a, b, k) => a.map((x, i) => x + (b[i] - x) * k);
const hands = [new THREE.Vector3(), new THREE.Vector3()], elbows = [new THREE.Vector3(), new THREE.Vector3()];
function arm(i, paw, pose) {
  const side = i ? 1 : -1, [el, wr] = pose, s = [side * 0.4, 0.72, 0.06];
  P.arms[i].set(s, el, blend(el, wr, 0.5), wr); if (LOOK) dress(i, s, el, wr);
  paw.position.set(...wr);
  paw.quaternion.setFromUnitVectors(v([0, 1, 0]), v(wr).sub(v(el)).normalize());
  P.body.updateMatrixWorld(true);
  hands[i].set(...wr).applyMatrix4(P.body.matrixWorld);
  elbows[i].set(...el).applyMatrix4(P.body.matrixWorld);
}
const GUARD_R = [[-0.9, 0.38, 0.4], [-0.62, 0.72, 0.8]];
const GUARD_L = [[0.95, 0.4, 0.15], [0.72, 0.62, 0.65]];
const CHARGE_L = [[0.85, 0.35, -0.35], [0.55, 0.45, 0.35]];
const PUNCH_L = [[1.05, 0.7, 0.5], [1.5, 0.82, 0.95]];
const CATCH_R = [[-0.95, 0.62, 0.35], [-1.15, 1.02, 0.75]];
const mixPose = (a, b, k) => [blend(a[0], b[0], k), blend(a[1], b[1], k)];

/* ---- mystic effects: spell circles, lightning, ring trails ---- */
function sigil() {
  const c = document.createElement("canvas"); c.width = c.height = 512;
  const g = c.getContext("2d"); g.translate(256, 256); g.strokeStyle = g.fillStyle = "#e9dcff"; g.shadowColor = "#8b3dff"; g.shadowBlur = 18;
  const circle = (r, w) => { g.lineWidth = w; g.beginPath(); g.arc(0, 0, r, 0, 7); g.stroke(); };
  circle(244, 5); circle(226, 2); circle(168, 3); circle(84, 3); circle(34, 5);
  const poly = (n, r, turn) => { g.lineWidth = 3; g.beginPath(); for (let i = 0; i <= n; i++) { const a = i / n * Math.PI * 2 + turn; g[i ? "lineTo" : "moveTo"](Math.cos(a) * r, Math.sin(a) * r); } g.stroke(); };
  poly(3, 168, -Math.PI / 2); poly(3, 168, Math.PI / 2); poly(4, 119, 0); poly(4, 119, Math.PI / 4);
  for (let i = 0; i < 36; i++) { g.save(); g.rotate(i / 36 * Math.PI * 2); g.lineWidth = 3; g.beginPath(); g.moveTo(0, -222); g.lineTo(i % 3 ? 5 : -7, -198); g.lineTo(i % 2 ? -6 : 7, -182); g.stroke(); if (i % 3 === 0) { g.fillRect(-4, -210, 8, 8); } g.restore(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
/* circles of little squares instead of magic signs */
function dots() {
  const c = document.createElement("canvas"); c.width = c.height = 1024; const g = c.getContext("2d"); g.translate(512, 512); g.fillStyle = "#fff";
  [[492, 96, 15], [456, 88, 9], [398, 56, 26], [330, 64, 10], [286, 40, 20], [214, 40, 8], [168, 24, 16], [104, 16, 10]].forEach(([r, n, s], k) => { for (let i = 0; i < n; i++) { if (k % 2 === 0 && i % 8 === 7) continue; g.save(); g.rotate((i + (k % 2) / 2) / n * Math.PI * 2); g.fillRect(-s / 2, -r - s / 2, s, s); g.restore(); } });
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
const sigilMap = LOOK ? dots() : sigil();
const disc = (color) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.MeshBasicMaterial({ map: sigilMap, color, transparent: true, blending: LOOK ? THREE.NormalBlending : THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, toneMapped: false })); scene.add(m); return m; };
const palm = disc(LOOK ? "#fff8e6" : "#c9a6ff"), palm2 = disc(LOOK ? "#ffc400" : "#ffc45a"), fistSpell = disc(LOOK ? "#ffc400" : "#ffd27a"), ground = disc(LOOK ? LOOK.ground : "#8f5bff"), portal = disc(LOOK ? LOOK.portal : "#a874ff");
const bolts = Array.from({ length: 4 }, (_, i) => { const b = new Bolt(); b.a.forEach((m, k) => m.material.color.set((LOOK ? ["#b9a0ff", "#b9a0ff", "#fff8e6"] : ["#5a1fff", "#b48cff", "#ffffff"])[k])); scene.add(b); return b; });
/* live electricity that chains the orbiting rings: a wide violet glow, a bright core and a twisting gold strand */
const SEG = 40, LINKS = N;
let layer = 0;
const PLAIN = { "#6a24ff": ["#fff8e6", 0], "#a66bff": ["#b9a0ff", 1], "#f6eeff": ["#fff8e6", 1], "#ffc24a": ["#ffc400", 1], "#ff9d14": ["#ffc400", 1], "#ffe9a0": ["#fff8e6", 1], "#ff6a00": ["#ffc400", 1], "#fff0bd": ["#fff8e6", 1], "#ffa414": ["#ffc400", 1] };
function strand(color, opacity, LINKS = N) {
  const plain = LOOK && PLAIN[color]; if (plain) { color = plain[0]; opacity = plain[1]; }
  const geo = new THREE.BufferGeometry(), pos = new Float32Array(LINKS * (SEG + 1) * 6), idx = [];
  for (let l = 0; l < LINKS; l++) for (let i = 0; i < SEG; i++) { const a = l * (SEG + 1) * 2 + i * 2; idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); }
  geo.setAttribute("position", new THREE.BufferAttribute(pos, 3)); geo.setIndex(idx);
  const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color, transparent: true, opacity, blending: LOOK ? THREE.NormalBlending : THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, toneMapped: false }));
  m.visible = opacity > 0; m.renderOrder = 4 + layer++ * 0.01; m.frustumCulled = false; scene.add(m); return m;
}
const halo = strand("#6a24ff", 0.28), arcGlow = strand("#a66bff", 0.75), core = strand("#f6eeff", 1), gold = strand("#ffc24a", 0.85);
const noise1 = (n) => hash(n) - 0.5;
const ePt = [], eSide = new THREE.Vector3(), eTan = new THREE.Vector3(), eView = new THREE.Vector3();
const stepPts = Array.from({ length: SEG + 1 }, () => new THREE.Vector3());
function ribbon(mesh, l, pts, width) {
  const p = mesh.geometry.attributes.position;
  if (pts && LOOK) { const g = 0.05, raw = pts; pts = raw.map((a, i) => stepPts[i].set(Math.round(a.x / g) * g, Math.round(raw[i - i % 2].y / g) * g, a.z)); }
  for (let i = 0; i <= SEG; i++) {
    const o = l * (SEG + 1) * 2 + i * 2;
    if (!pts) { p.setXYZ(o, 0, 0, 0); p.setXYZ(o + 1, 0, 0, 0); continue; }
    eTan.copy(pts[Math.min(SEG, i + 1)]).sub(pts[Math.max(0, i - 1)]); eView.copy(camera.position).sub(pts[i]);
    eSide.crossVectors(eTan, eView).normalize().multiplyScalar(width * (0.55 + 0.45 * Math.sin(i / SEG * Math.PI)));
    p.setXYZ(o, pts[i].x + eSide.x, pts[i].y + eSide.y, pts[i].z + eSide.z);
    p.setXYZ(o + 1, pts[i].x - eSide.x, pts[i].y - eSide.y, pts[i].z - eSide.z);
  }
}
function electrify(T, up) {
  const power = seg(T, PUNCH + 0.45, PUNCH + 0.85), frame = Math.floor((T + live) * 22);
  for (let l = 0; l < LINKS; l++) {
    const k = up.indexOf(l);
    if (k < 0 || up.length < 2 || power <= 0) { [halo, arcGlow, core, gold].forEach((m) => ribbon(m, l, null)); continue; }
    const next = up[(k + 1) % up.length], span = ((next - l + N) % N || N) / N * Math.PI * 2, a0 = angle(l, T) + 0.06, len = span - 0.12;
    const path = (twist) => Array.from({ length: SEG + 1 }, (_, i) => {
      const f = i / SEG, p = orbit(a0 + len * f), end = Math.sin(f * Math.PI) ** 0.35;
      const big = noise1(frame * 13 + l * 101 + Math.floor(i / 5) + twist * 7), small = noise1(frame * 31 + l * 57 + i + twist * 11);
      p.y += end * (big * 0.2 + small * 0.09 + (twist ? Math.sin(f * len * 14 - T * 16) * 0.085 : 0));
      p.x += end * small * 0.06;
      return p;
    });
    const main = path(0), surge = (0.75 + hash(frame * 3 + l) * 0.6) * power;
    lines.push({ pts: main, late: 0.28 }); ribbon(halo, l, main, 0.085 * surge); ribbon(arcGlow, l, main, 0.026 * surge); ribbon(core, l, main, 0.009 * surge);
    ribbon(gold, l, path(1), 0.008 * surge);
  }
  [halo, arcGlow, core, gold].forEach((m) => { m.geometry.attributes.position.needsUpdate = true; m.visible = power > 0 && up.length > 1; });
}
const out = (x) => { x = Math.max(0, Math.min(1, x)); return 1 - Math.pow(1 - x, 3); };
const snap = (x) => { x = Math.max(0, Math.min(1, x)); const k = x - 1; return 1 + 2.4 * k * k * k + 1.4 * k * k; };
const tmp = new THREE.Vector3(), Z = new THREE.Vector3(0, 0, 1), UP = new THREE.Vector3(0, 1, 0), spinQ = new THREE.Quaternion(), flatQ = new THREE.Quaternion();
const armSpot = (side, n) => hands[side].clone().lerp(elbows[side], 0.32 + n * 0.075);
const armTurn = (side) => new THREE.Quaternion().setFromUnitVectors(Z, tmp.copy(hands[side]).sub(elbows[side]).normalize());
const REACH = [[-0.55, 0.72, 0.85], [0.18, 1.02, 1.4]], PULL = [[-1.15, 0.7, -0.05], [-1.05, 1.18, 0.4]];
/* while a ring is pulled in, a few of its pixels break loose and fall away */
const CRUMBS = 44, crumbs = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ toneMapped: false, depthWrite: false, transparent: true }), CRUMBS);
crumbs.frustumCulled = false; crumbs.renderOrder = 8; crumbs.visible = false; scene.add(crumbs);
const crumbM = new THREE.Matrix4(), crumbS = new THREE.Vector3(), crumbInk = new THREE.Color();
function scatter(k, t, centre, big) {
  crumbs.visible = k >= 0 && t > 0.54 && t < 1.25;
  if (!crumbs.visible) return;
  const hand = armSpot(0, k);
  for (let n = 0; n < CRUMBS; n++) {
    const h = (j) => hash(k * 131 + n * 17 + j), born = 0.55 + n / CRUMBS * 0.25, age = t - born, life = 0.26 + h(1) * 0.2;
    const k2 = (born - 0.54) / 0.26, at = centre.clone().lerp(hand, k2 * k2 * k2), rad = big + (0.28 - big) * out(k2 * k2), a = h(2) * Math.PI * 2;
    const size = age > 0 && age < life ? (0.03 + h(3) * 0.05) * (1 - age / life) : 0, fly = out(age / life) * (0.25 + h(4) * 0.45);
    at.x += Math.cos(a) * (rad * 0.9 + fly); at.y += Math.sin(a) * (rad * 0.9 + fly) - age * age * 1.4; at.z += 0.15;
    crumbM.compose(at, camera.quaternion, crumbS.setScalar(size)); crumbs.setMatrixAt(n, crumbM);
    crumbs.setColorAt(n, crumbInk.set(n % 4 === 0 ? "#fff8e6" : CANDY[k]));
  }
  crumbs.instanceMatrix.needsUpdate = true; crumbs.instanceColor.needsUpdate = true;
}
/* the great circle the rings fly: wide across the frame, passing in front of the panda and behind it */
const angle = (k, T) => k / N * Math.PI * 2 + (T - PUNCH) / STEP * Math.PI * 2;
function orbit(a) {
  const x = 0.5 + Math.sin(a) * (tall ? 0.41 : 0.43), y = (tall ? 0.52 : 0.5) + Math.cos(a) * (tall ? 0.13 : 0.23) - Math.sin(a) * 0.07;
  return onScreen(x, y, Math.cos(a) * 1.9);
}

/* the fire is gone: arcs coil up the tail and crackle around each foot, over a small spell circle */
const auraHalo = strand("#6a24ff", 0.3, 9), auraGlow = strand("#a66bff", 0.8, 9), auraCore = strand("#f6eeff", 1, 9), auraGold = strand("#ffc24a", 0.9, 9);
const soles = [disc(LOOK ? LOOK.ground : "#8f5bff"), disc(LOOK ? LOOK.ground : "#8f5bff")];
const spine = new THREE.CatmullRomCurve3([[-0.05, 0.42, -0.34], [-0.52, 0.34, -0.72], [-1.1, 0.5, -0.8], [-1.5, 0.95, -0.66], [-1.58, 1.5, -0.56], [-1.3, 1.95, -0.52]].map((p) => new THREE.Vector3(...p)));
fire.color.set("#8b4dff"); toe.color.set("#ff9a5c");
let airborne = 0;
function aura(T, boost) {
  P.fires.forEach((o) => { o.visible = false; });
  P.glow2.visible = false;
  P.me.updateWorldMatrix(true, true);
  const frame = Math.floor(T * 22), jit = (n) => noise1(frame * 17 + n);
  const draw = (l, pts, width, gilt) => {
    lines.push({ pts, late: 0.28 });
    if (gilt) { ribbon(auraGold, l, pts, width * 1.1); [auraHalo, auraGlow, auraCore].forEach((m) => ribbon(m, l, null)); return; }
    ribbon(auraHalo, l, pts, width * 7); ribbon(auraGlow, l, pts, width * 2.4); ribbon(auraCore, l, pts, width); ribbon(auraGold, l, null);
  };
  for (let l = 0; l < 3; l++) {
    draw(l, Array.from({ length: SEG + 1 }, (_, i) => {
      const f = i / SEG, p = spine.getPoint(f), r = 0.34 + Math.sin(Math.min(1, f * 1.15) * Math.PI) * 0.34, turn = f * 11 - T * (7 + l) + l * 2.1;
      p.x += Math.cos(turn) * r * 0.65 + jit(l * 311 + i) * 0.11;
      p.y += Math.sin(turn) * r + jit(l * 577 + i) * 0.11;
      p.z += Math.cos(turn) * r * 0.6 + 0.42;
      return P.me.localToWorld(p);
    }), 0.012 * boost, l === 2);
  }
  P.feet.forEach((foot, n) => {
    const c = foot.getWorldPosition(new THREE.Vector3());
    for (let l = 0; l < 3; l++) {
      draw(3 + n * 3 + l, Array.from({ length: SEG + 1 }, (_, i) => {
        const f = i / SEG, turn = f * Math.PI * (l === 1 ? 2 : 1.4) + T * (l === 1 ? -6 : 8) + l * 2.4 + n * 3;
        const r = 0.3 + jit(n * 97 + l * 41 + i) * 0.14;
        return new THREE.Vector3(c.x + Math.cos(turn) * r, c.y + (l === 2 ? f * 0.55 - 0.1 : Math.sin(turn * 2) * 0.06) + jit(n * 53 + l * 29 + i) * 0.1, c.z + Math.sin(turn) * r);
      }), 0.0065 * boost, l === 1);
    }
    const sole = soles[n];
    sole.position.set(c.x, 0.04, c.z); sole.rotation.set(-Math.PI / 2, 0, T * (n ? -2 : 2)); sole.scale.setScalar(0.52 * boost); sole.material.opacity = 0.7 * (1 - airborne);
  });
  [auraHalo, auraGlow, auraCore, auraGold].forEach((m) => { m.geometry.attributes.position.needsUpdate = true; });
}
/* ---- cursor magic: on a paused frame the pointer casts a spell that twists the rings and the panda. Nothing is dragged to it ---- */
let live = 0, hv = 0, burst = 9;
const hxAt = { x: 0, y: 0, inside: false }, hxPos = { x: 0.5, y: 0.5 }, hxRay = new THREE.Raycaster(), hxPlane = new THREE.Plane(new THREE.Vector3(0, 0, 1), -1.6), hxPoint = new THREE.Vector3(), hxQ = new THREE.Quaternion(), hxAxis = new THREE.Vector3();
const hxHalo = strand("#6a24ff", 0.28, 7), hxGlow = strand("#a66bff", 0.8, 7), hxCore = strand("#f6eeff", 1, 7), hxGold = strand("#ffc24a", 0.95, 7);
/* click on a paused frame: a golden current runs out from the pointer, then on through every line already there */
let lines = [];
const streamGlow = strand("#ff9d14", 0.7, 32), streamCore = strand("#ffe9a0", 1, 32);
function stream() {
  const since = burst / 1.6, frame = Math.floor(live * 30);
  for (let l = 0; l < 32; l++) {
    const line = lines[l], head = line ? (since - line.late) / 0.5 : -1;
    const lo = Math.max(0, Math.round((head - 0.4) * SEG)), hi = Math.min(SEG, Math.round(head * SEG));
    if (!line || hi <= lo) { ribbon(streamGlow, l, null); ribbon(streamCore, l, null); continue; }
    const pts = line.pts.map((p, i) => {
      const q = line.pts[Math.max(lo, Math.min(hi, i))].clone();
      if (i > lo && i < hi) { q.x += noise1(frame * 13 + l * 71 + i) * 0.05; q.y += noise1(frame * 29 + l * 37 + i) * 0.05; }
      return q;
    });
    ribbon(streamGlow, l, pts, 0.032); ribbon(streamCore, l, pts, 0.011);
  }
  [streamGlow, streamCore].forEach((m) => { m.geometry.attributes.position.needsUpdate = true; });
}
/* the closing pose: a leap at the viewer. One paw is thrown forward inside the big rings of light, the other is drawn back beside the hood inside the small ones, and a golden current runs from one to the other */
const openPaw = (side) => {
  const tips = [-0.72, -0.24, 0.24, 0.72].map((a) => [Math.sin(a), Math.cos(a)]), thumb = [side * -0.95, 0.32];
  const s = new Solid([[0, 0, 0, 0.165, 0.17, 0.1], ...[...tips, thumb].flatMap(([x, y], i) => [[x * 0.17, y * 0.19 + 0.01, 0.01, 0.062, 0.07, 0.056, 0.03], [x * 0.27, y * 0.3 + (i === 4 ? 0 : 0.01), 0.03, 0.054, 0.06, 0.05, 0.03]])], { k: 0.06 });
  const pad = paint("#e8688a", { roughness: 0.55 }), dot = (x, y, z, rx, ry) => { const o = mesh(new THREE.SphereGeometry(1, 20, 14), pad); o.scale.set(rx, ry, 0.03); o.position.set(x, y, z); return o; };
  const g = group(s.furry(80, 56, () => BLACK, (p) => [p[0] * 2, 1, -0.4, p[2] > 0.02 ? 0.25 : 0.8], 0.08, 64, 11), dot(0, -0.03, 0.1, 0.095, 0.08), ...[...tips, thumb].map(([x, y]) => dot(x * 0.265, y * 0.295, 0.083, 0.036, 0.042)),
    ...[...tips, thumb].map(([x, y]) => { const o = at(mesh(new THREE.ConeGeometry(0.017, 0.075, 10), gloss("#f4e6d2")), x * 0.35, y * 0.385, 0.045); o.rotation.set(0.35, 0, -Math.atan2(x, y)); return o; }));
  g.visible = false; P.body.add(g); g.traverse((o) => { if (o.isMesh && !o.layers.isEnabled(2)) o.layers.set(1); }); return g;
};
const palms = [openPaw(-1), openPaw(1)];
const GATHER_R = [[-0.86, 0.3, 0.45], [-0.24, 0.42, 0.98]], GATHER_L = [[0.86, 0.3, 0.45], [0.24, 0.5, 0.98]];
const TAIL_FLY = [[-0.05, -0.16, -0.36], [-0.48, -0.42, -0.7], [-1.05, -0.5, -0.8], [-1.62, -0.28, -0.74], [-2.0, 0.12, -0.66], [-2.1, 0.58, -0.6]], spineRest = spine.points.map((p) => p.clone());
/* where the paws go, measured from the hips and not turned with the body */
const LEAP_R = [[-1.04, 0.64, -0.2], [-1.36, 1.14, 0.3]], LEAP_L = [[0.76, 0.44, 0.74], [1.02, 0.42, 1.55]];
const qBack = new THREE.Quaternion(), qPaw = new THREE.Quaternion(), ePaw = new THREE.Euler();
const inBody = (pose) => pose.map((p) => v(p).applyQuaternion(qBack).toArray());
function leap(k) {
  const open = k > 0.5;
  palms.forEach((p) => { p.visible = open; }); P.strum.visible = P.grip.visible = !open;
  spine.points.forEach((p, i) => p.copy(spineRest[i]));
  floor.position.y = -0.42 * k;
  P.me.scale.setScalar(1 - (tall ? 0.16 : 0.1) * k); P.me.position.x = -0.4 * k;
  P.arms[1].rads = [0.22, 0.2 + 0.04 * k, 0.16 + 0.07 * k];
  if (k <= 0.001) return;
  const b = P.body, t = live * 1.7, lift = Math.sin(t) * 0.05 * k, mix = (a, to) => a + (to - a) * k;
  P.me.rotation.y = mix(P.me.rotation.y, 0.04);
  b.position.set(mix(b.position.x, 0.02), mix(b.position.y, 0.98) + lift, mix(b.position.z, 0));
  b.rotation.set(mix(b.rotation.x, 0.24 + Math.sin(t + 1) * 0.02), mix(b.rotation.y, -0.5), mix(b.rotation.z, -0.16 + Math.sin(t * 0.8) * 0.025));
  const h = P.head.rotation; h.set(mix(h.x, -0.2), mix(h.y, 0.44), mix(h.z, 0.1 - Math.sin(t * 0.8) * 0.02));
  P.body.updateMatrix();
  [[[-0.5, -0.14, 0.56], [-0.34, -0.5, 0.36], [-0.14, -0.62, 0.06]], [[0.34, -0.36, 0.5], [0.46, -0.62, 0.34], [0.5, -0.82, -0.02]]].forEach((to, i) => {
    const q = i ? 1 : -1, hip = v([q * 0.27, -0.03, 0.05]).applyMatrix4(b.matrix), sway = Math.sin(t + i * 2) * 0.03, foot = P.feet[i];
    const was = i ? [[hip.x, hip.y, hip.z], [0.68, 0.7, 0.44], [0.7, 0.42, 0.56], [0.64, 0.2, 0.46]] : [[hip.x, hip.y, hip.z], [-0.62, 0.38, 0.42], [-0.72, 0.24, 0.3], [-0.92, 0.2, -0.02]];
    const pts = [hip.toArray(), ...to.map((p, n) => blend(was[n + 1], [hip.x + p[0], hip.y + p[1] + sway * n, hip.z + p[2]], k))];
    P.legs[i].set(...pts);
    foot.rotation.set(mix(foot.rotation.x, i ? 1.05 : 0.85), mix(foot.rotation.y, i ? 0.35 : 0.3), mix(foot.rotation.z, i ? 0.1 : 0.25));
    foot.position.set(0, -0.2, 0.04).applyEuler(foot.rotation).add(tmp.set(...pts[3]));
  });
  const pts = TAIL_FLY.map((p, i) => blend(spineRest[i].toArray(), [b.position.x + p[0], b.position.y + p[1] + Math.sin(t * 1.3 - i * 0.7) * 0.03 * i, p[2]], k));
  P.tail.set(...pts); spine.points.forEach((p, i) => p.set(...pts[i]));
  FUR.time.value += live * 2.2; FUR.wind.value = 0.25 + k * 0.9;
}
/* the open paws: the palm looks at the viewer, whatever the body does */
function reachOut(k) {
  if (k <= 0.5) return;
  [[-0.1, 0.25, 0.3, 1.35], [-0.12, -0.12, -0.42, 1.85]].forEach(([x, y, z, size], i) => {
    const p = palms[i], sway = Math.sin(live * 1.9 + i * 2) * 0.05, side = i ? 1 : -1;
    qPaw.setFromEuler(ePaw.set(x + sway, y, z + sway * side));
    p.quaternion.copy(qBack).multiply(qPaw); p.scale.setScalar(size * Math.min(1, 0.4 + k * 0.6));
    p.position.copy(i ? P.grip.position : P.strum.position).add(tmp.set(0, 0.1, 0.06).applyQuaternion(p.quaternion));
    P.body.updateMatrixWorld(true); p.getWorldPosition(hands[i]);
  });
}
/* the current: strands of gold that run from the small rings, down over the chest and out through the big ones */
const FLOW = 2, flowHalo = strand("#ff6a00", 0.22, FLOW), flowGlow = strand("#ff9d14", 0.75, FLOW), flowCore = strand("#fff0bd", 1, FLOW);
flowGlow.material.opacity = 0.35; flowCore.material.opacity = 0.7; flowHalo.material.visible = false;
function current(T, k) {
  const on = k > 0.3; [flowHalo, flowGlow, flowCore].forEach((m) => { m.visible = on; });
  if (!on) return;
  const m = P.body.matrixWorld, mid = [[-0.86, 0.66, 0.86], [-0.2, 0.42, 1.0], [0.5, 0.34, 1.16]].map((p) => v(p).applyMatrix4(m));
  const way = new THREE.CatmullRomCurve3([hands[0].clone(), ...mid, hands[1].clone()]), reach = Math.min(1, (k - 0.3) / 0.6), frame = Math.floor((T + live) * 20);
  for (let l = 0; l < FLOW; l++) {
    const wide = (l - (FLOW - 1) / 2) * 0.04, pts = Array.from({ length: SEG + 1 }, (_, i) => {
      const f = i / SEG * reach, p = way.getPoint(f), env = Math.sin(Math.min(1, f * 1.02) * Math.PI);
      p.y += wide * (0.5 + env * 1.2) + Math.sin(f * 9 - (T + live) * 7 + l * 1.9) * 0.05 * env + noise1(frame * 13 + l * 101 + Math.floor(i / 4)) * 0.035 * env;
      p.x += wide * 0.6 * (1 - env) + noise1(frame * 31 + l * 57 + i) * 0.02; p.z += Math.cos(f * 11 - (T + live) * 6 + l) * 0.05 * env;
      return p;
    }), w = l % 3 === 0 ? 1.25 : 0.7;
    if (lines.length < 30) lines.push({ pts, late: 0.28 });
    ribbon(flowHalo, l, pts, (LOOK ? 0.055 : 0.11) * w); ribbon(flowGlow, l, pts, 0.011 * w); ribbon(flowCore, l, pts, 0.004 * w);
  }
  [flowHalo, flowGlow, flowCore].forEach((m) => { m.geometry.attributes.position.needsUpdate = true; });
}
/* the ten rings at the end: four small ones on the drawn-back paw, six big ones on the thrown paw, each leaning its own way like a loose coil of light */
const qCoil = new THREE.Quaternion(), eCoil = new THREE.Euler(), coil = new THREE.Vector3();
function coilRing(r, k, T, go) {
  const big = k >= 4, n = big ? k - 4 : k, side = big ? 1 : 0, t = T + live, size = big ? [0.78, 0.72, 0.66, 0.6, 0.54, 0.48][n] : [0.52, 0.46, 0.41, 0.36][n];
  coil.copy(hands[side]).addScaledVector(tmp.copy(hands[side]).sub(camera.position).normalize(), 0.24 + size * 0.3 + n * 0.035);
  qCoil.setFromEuler(eCoil.set((big ? 0.08 : -0.16) + Math.sin(k * 2.3 + t * 0.9) * 0.07, (big ? -0.24 : 0.22) + Math.cos(k * 1.7 + t * 0.7) * 0.07, t * (k % 2 ? 0.8 : -0.6) + k));
  const start = armSpot(0, k);
  r.position.copy(start).lerp(coil, go); r.position.z += Math.sin(go * Math.PI) * (big ? 0.9 : 0.3);
  r.scale.setScalar(0.28 + (size - 0.28) * go); r.quaternion.copy(armTurn(0)).slerp(qCoil, go);
}
/* golden glow held in the fists for the closing stance */
function glowSprite() {
  const c = document.createElement("canvas"); c.width = c.height = 128;
  const g = c.getContext("2d"), f = g.createRadialGradient(64, 64, 2, 64, 64, 64);
  f.addColorStop(0, "#fff6d0"); f.addColorStop(0.22, "#ffc430cc"); f.addColorStop(0.55, "#ff7a0055"); f.addColorStop(1, "#ff500000");
  g.fillStyle = f; g.fillRect(0, 0, 128, 128);
  if (LOOK) { g.clearRect(0, 0, 128, 128); g.fillStyle = "#ffc400"; for (let y = 0; y < 32; y++) for (let x = 0; x < 32; x++) { const d = Math.hypot(x - 15.5, y - 15.5) / 16, b = (((x & 1) * 2 + (y & 1) * 3) % 4 * 4 + ((x >> 1 & 1) * 2 + (y >> 1 & 1) * 3) % 4 + 0.5) / 16; if (1 - d > b) g.fillRect(x * 4, y * 4, 4, 4); } }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; if (LOOK) t.magFilter = THREE.NearestFilter;
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, blending: LOOK ? THREE.NormalBlending : THREE.AdditiveBlending, depthWrite: false, toneMapped: false }));
  scene.add(s); return s;
}
const fists = [glowSprite(), glowSprite()];
fists.forEach((f) => { f.renderOrder = 9; });
let violet = null;
const zapGlow = strand("#ffa414", 0.8, 30), zapCore = strand("#fff0bd", 1, 30);
function powerUp(T, cool) {
  const held = Math.min(1, cool), beat = 1 + Math.sin((T + live) * 9) * 0.05;
  /* on a click each ring crackles with a few small golden arcs for half a second; the ring itself is left alone */
  const since = burst / 1.6;
  const zap = since < 0.5 ? Math.min(1, since / 0.06, (0.5 - since) / 0.15) : 0, frame = Math.floor((T + live) * 24);
  rings.forEach((r, k) => {
    r.updateMatrixWorld();
    for (let n = 0; n < 3; n++) {
      const l = k * 3 + n;
      if (zap <= 0) { ribbon(zapGlow, l, null); ribbon(zapCore, l, null); continue; }
      const from = n * 2.1 + hash(frame * 7 + l) * 1.4, span = 0.55 + hash(frame * 11 + l) * 0.35;
      const pts = Array.from({ length: SEG + 1 }, (_, i) => {
        const f = i / SEG, a = from + span * f, rad = 0.94 + Math.sin(f * Math.PI) * (noise1(frame * 13 + l * 53 + Math.floor(i / 4)) * 0.3 + noise1(frame * 17 + l * 29 + i) * 0.08);
        return r.localToWorld(new THREE.Vector3(Math.cos(a) * rad, Math.sin(a) * rad, 0.12));
      });
      const w = zap * Math.min(1.3, 0.55 + r.scale.x * 0.5);
      ribbon(zapGlow, l, pts, 0.022 * w); ribbon(zapCore, l, pts, 0.007 * w);
    }
  });
  [zapGlow, zapCore].forEach((m) => { m.geometry.attributes.position.needsUpdate = true; m.visible = zap > 0; });
  const turn = since > 1.5 ? 0 : Math.max(0, Math.min(1, since / 0.12, (1.5 - since) / 0.4));
  if (!violet) violet = [[[halo, auraHalo, hxHalo, ...bolts.map((b) => b.a[0])], LOOK ? "#ffc400" : "#d97300"], [[arcGlow, auraGlow, hxGlow, ...bolts.map((b) => b.a[1])], LOOK ? "#ffc400" : "#ffb21f"], [[core, auraCore, hxCore, ...bolts.map((b) => b.a[2])], "#fff0bd"]]
    .flatMap(([meshes, hot]) => meshes.map((m) => [m.material.color, m.material.color.clone(), new THREE.Color(hot)]));
  violet.forEach(([now, cold, hot]) => now.copy(cold).lerp(hot, turn));
  fists.forEach((f, i) => { f.visible = held > 0.02; f.position.copy(hands[i]); f.position.z -= 0.35; f.scale.setScalar((i ? 2 : 1.3) * held * beat); });
}
/* the panda's own reaction to the pointer, applied before its paws are measured */
function lean(T) {
  if (hv <= 0.01) return;
  camera.updateMatrixWorld();
  hxRay.setFromCamera({ x: hxPos.x * 2 - 1, y: 1 - hxPos.y * 2 }, camera);
  if (!hxRay.ray.intersectPlane(hxPlane, hxPoint)) return;
  const wave = 0;
  const held = T >= START && T < END ? Math.floor((T - START) / STEP) : -1;
  const body = P.body.getWorldPosition(new THREE.Vector3()), side = Math.max(-1, Math.min(1, (hxPoint.x - body.x) / 3)), rise = Math.max(-1, Math.min(1, (hxPoint.y - body.y) / 2));
  P.body.rotation.y += hv * (side * 0.13 + Math.sin(live * 2) * 0.03) + wave * 0.12 - (held >= 0 ? hv * 0.34 : 0);
  P.body.rotation.z += hv * side * -0.09;
  P.body.rotation.x += hv * rise * -0.12;
  P.body.position.x -= hv * side * 0.05;
}
function cast(T) {
  const on = hv > 0.01;
  [hxHalo, hxGlow, hxCore, hxGold].forEach((m) => { m.visible = on; });
  if (!on) return;
  camera.updateMatrixWorld();
  hxRay.setFromCamera({ x: hxPos.x * 2 - 1, y: 1 - hxPos.y * 2 }, camera);
  if (!hxRay.ray.intersectPlane(hxPlane, hxPoint)) return;
  const wave = 0, targets = [];
  const held = T >= START && T < END ? Math.floor((T - START) / STEP) : -1;
  rings.forEach((r, k) => {
    if (r.userData.paw >= 0) return; /* rings worn on a paw stay locked to it */
    const dx = hxPoint.x - r.position.x, dy = hxPoint.y - r.position.y, dist = Math.hypot(dx, dy) || 1, near = Math.max(0, 1 - dist / 4.5);
    /* lean, roll and ripple in place, with a small push away from the pointer */
    hxAxis.set(-dy / dist, dx / dist, 0);
    r.quaternion.premultiply(hxQ.setFromAxisAngle(hxAxis, hv * (k === held ? 0.32 : 0.12 + near * 0.45) * Math.min(1, dist)));
    r.quaternion.multiply(hxQ.setFromAxisAngle(Z, hv * (near * Math.sin(live * 2 + k) * 0.35 + live * near * 0.25) + wave * Math.PI * 2));
    const push = hv * near * (k === held ? 0.07 : 0.16);
    r.position.x -= dx / dist * push - Math.sin(live * 3 + k * 1.7) * 0.025 * hv;
    r.position.y -= dy / dist * push - Math.cos(live * 2.6 + k * 2.3) * 0.035 * hv;
    if (k !== held) targets.push([dist, r.position.clone()]);
  });
  const body = P.body.getWorldPosition(new THREE.Vector3());
  const ends = [];
  if (held >= 0) {
    /* two bolts grip the rim of the big ring, so the service name stays clear */
    const r = rings[held], a = Math.atan2(hxPoint.y - r.position.y, hxPoint.x - r.position.x);
    [-0.6, 0.6].forEach((o) => ends.push(new THREE.Vector3(r.position.x + Math.cos(a + o) * r.scale.x * 0.93, r.position.y + Math.sin(a + o) * r.scale.x * 0.93, r.position.z + 0.15)));
  }
  body.z += 0.6; ends.push(body);
  targets.sort((a, b) => a[0] - b[0]).forEach(([, p]) => { if (ends.length < 6) ends.push(p); });
  const frame = Math.floor(live * 12);
  for (let l = 0; l < 7; l++) {
    const end = ends[l];
    if (!end) { [hxHalo, hxGlow, hxCore, hxGold].forEach((m) => ribbon(m, l, null)); continue; }
    const len = hxPoint.distanceTo(end), nx = -(end.y - hxPoint.y) / (len || 1), ny = (end.x - hxPoint.x) / (len || 1);
    const path = (gilt) => Array.from({ length: SEG + 1 }, (_, i) => {
      const f = i / SEG, env = Math.sin(f * Math.PI), p = hxPoint.clone().lerp(end, f);
      const bend = env * (Math.sin(f * 7 - live * 6 + l * 2) * 0.05 + noise1(frame * 19 + l * 83 + Math.floor(i / 4)) * 0.1 + noise1(frame * 7 + l * 29 + i) * 0.025);
      p.x += nx * bend; p.y += ny * bend;
      return p;
    });
    const main = path(false), w = hv * (l < 2 ? 0.55 : 0.35) * (1 + wave * 0.5);
    lines.push({ pts: main, late: 0 }); ribbon(hxHalo, l, main, 0.07 * w); ribbon(hxGlow, l, main, 0.022 * w); ribbon(hxCore, l, main, 0.008 * w); ribbon(hxGold, l, null);
  }
  [hxHalo, hxGlow, hxCore, hxGold].forEach((m) => { m.geometry.attributes.position.needsUpdate = true; });
}
const track = (e) => { const b = host.getBoundingClientRect(); hxAt.x = (e.clientX - b.left) / b.width; hxAt.y = (e.clientY - b.top) / b.height; hxAt.inside = e.target === host; };
addEventListener("pointermove", track, { passive: true });
host.addEventListener("pointerdown", (e) => { track(e); if (!playing && burst > 0.9) { burst = 0; hxPos.x = hxAt.x; hxPos.y = hxAt.y; } });
host.addEventListener("pointerup", (e) => { if (e.pointerType !== "mouse") hxAt.inside = false; });
document.documentElement.addEventListener("pointerleave", () => { hxAt.inside = false; });
function show(T) {
  lines = [];
  const i = Math.floor((T - START) / STEP), u = i >= 0 && i < N ? T - START - i * STEP : -1;
  P.pose((T % 5) + 0.001);
  (P.g.band || []).forEach((o) => { o.visible = false; });
  const charge = seg(T, 0.2, 0.72) * (1 - seg(T, PUNCH - 0.07, PUNCH + 0.05));
  const punch = out((T - PUNCH + 0.07) / 0.14) * (1 - seg(T, PUNCH + 0.55, PUNCH + 0.95));
  /* the catch: reach and call, then yank */
  const reach = u >= 0 ? out((u - 0.2) / 0.22) * (1 - seg(u, 0.54, 0.66)) : 0;
  const yank = u >= 0 ? out((u - 0.54) / 0.16) * (1 - seg(u, 0.98, 1.22)) : 0;
  const recoil = u >= 0.8 ? Math.max(0, 1 - (u - 0.8) / 0.22) : 0;
  const pose = seg(T, END, END + 0.35);
  P.body.rotation.y += -punch * 0.6 + charge * 0.38 + reach * 0.34 - yank * 0.3 - recoil * 0.08;
  P.body.position.x += punch * 0.2 - charge * 0.1 + reach * 0.1 - yank * 0.12 - recoil * 0.06;
  /* the closing pose: gather, then leap */
  const cool = snap(seg(T, END + 0.6, END + 1.15)), crouch = seg(T, END + 0.2, END + 0.55) * (1 - seg(T, END + 0.6, END + 0.75));
  P.body.position.y -= crouch * 0.16; P.body.rotation.x += crouch * 0.22;
  leap(cool);
  lean(T);
  qBack.setFromEuler(P.body.rotation).invert();
  const gather = Math.max(crouch, seg(T, END + 0.2, END + 0.55));
  arm(0, P.strum, mixPose(mixPose(mixPose(mixPose(mixPose(GUARD_R, REACH, reach), PULL, yank), CATCH_R, pose), GATHER_R, gather), inBody(LEAP_R), cool));
  arm(1, P.grip, mixPose(mixPose(mixPose(mixPose(GUARD_L, CHARGE_L, charge), PUNCH_L, punch), GATHER_L, gather), inBody(LEAP_L), cool));
  reachOut(cool);

  camera.updateMatrixWorld();
  const W = host.clientWidth, H = host.clientHeight, cx = tall ? 0.5 : 0.7, cy = tall ? 0.27 : 0.43;
  const radius = (p, pxr) => pxr / H * 2 * Math.tan(camera.fov * Math.PI / 360) * camera.position.distanceTo(p);
  const bigPx = Math.min(H * (tall ? 0.178 : 0.4), W * (tall ? 0.44 : 0.285)), centre = onScreen(cx, cy, 2.2), big = radius(centre, bigPx);
  const small = tall ? 0.07 * W : 0.064 * H;
  let called = null;
  rings.forEach((r, k) => {
    r.userData.paw = -1;
    const start = START + k * STEP, t = T - start;
    if (T < PUNCH) { r.userData.paw = 1; r.position.copy(armSpot(1, k)); r.quaternion.copy(armTurn(1)); r.scale.setScalar(0.28); return; }
    if (T >= END + 0.62) { coilRing(r, k, T, out((T - END - 0.62 - (k % 5) * 0.045) / 0.5)); return; }
    if (t >= 0.8) { r.userData.paw = 0; r.position.copy(armSpot(0, k)); r.quaternion.copy(armTurn(0)); r.scale.setScalar(0.28); return; }
    const a = angle(k, T), path = orbit(a), size = radius(path, small);
    flatQ.setFromEuler(new THREE.Euler(1.15 + Math.sin(a) * 0.25, Math.sin(a) * 0.5, T * 5 + k));
    if (t < 0) {
      const v = (T - PUNCH - k * 0.018) / 0.75;
      if (v <= 0) { r.userData.paw = 1; r.position.copy(armSpot(1, k)); r.quaternion.copy(armTurn(1)); r.scale.setScalar(0.28); return; }
      const go = out(v);
      r.position.copy(armSpot(1, k)).lerp(path, go);
      r.position.z += Math.sin(Math.min(1, v) * Math.PI) * 0.9;
      r.scale.setScalar(0.28 + (size - 0.28) * go);
      r.quaternion.copy(armTurn(1)).slerp(flatQ, go);
      return;
    }
    if (t < 0.52) {
      /* breaks orbit, turns once, and hangs dead still */
      const go = out(t / 0.22);
      r.position.copy(path).lerp(centre, go);
      r.scale.setScalar(size + (big - size) * snap(t / 0.22));
      spinQ.setFromAxisAngle(UP, go * Math.PI * 2);
      r.quaternion.copy(flatQ).slerp(new THREE.Quaternion(), go).premultiply(spinQ);
    } else {
      /* trembles as the spell takes hold, then flies to the paw, faster and faster */
      const k2 = Math.max(0, (t - 0.54) / 0.26), go = k2 * k2 * k2;
      r.position.copy(centre).lerp(armSpot(0, k), go);
      r.position.y += Math.sin(go * Math.PI) * 0.55;
      if (k2 === 0) r.position.x += Math.sin(T * 190) * 0.035;
      r.scale.setScalar(big + (0.28 - big) * out(k2 * k2));
      spinQ.setFromAxisAngle(UP, go * Math.PI * 4);
      r.quaternion.identity().slerp(armTurn(0), go).premultiply(spinQ);
    }
    if (t > 0.18) called = r;
  });
  scatter(u >= 0 ? i : -1, u, centre, big);
  current(T, cool);
  electrify(T, T < END ? rings.map((_, k) => k).filter((k) => T < START + k * STEP) : []);

  const place = (m, at, size, opacity, turn) => { m.visible = opacity > 0.01; if (!m.visible) return; m.position.copy(at); m.scale.setScalar(size); m.material.opacity = Math.min(1, opacity); m.quaternion.copy(camera.quaternion); m.rotateZ(turn); };
  const spell = u >= 0 ? seg(u, 0.18, 0.34) * (1 - seg(u, 0.92, 1.1)) : 0, front = hands[0].clone(); front.z += 0.2;
  place(palm, front, 0.62 * snap(spell) + recoil * 0.5, spell, T * 5);
  place(palm2, front, 0.38 * snap(spell) + recoil * 0.9, spell * 0.85, -T * 9);
  const knuckle = hands[1].clone(); knuckle.z += 0.25;
  const blast = (T - PUNCH) / 0.5, winding = charge * seg(T, 0.2, 0.4);
  place(fistSpell, knuckle, blast > 0 ? 0.4 + out(blast) * 2 : 0.35 + winding * 0.35, blast > 0 ? 1 - blast : winding, T * 7);
  airborne = Math.min(1, cool); ground.position.set(0.05, 0.03 - 0.42 * airborne, 0.1); ground.rotation.set(-Math.PI / 2, 0, T * 0.8); ground.scale.setScalar(1.75 + Math.sin(T * 4) * 0.05 + punch * 0.5); ground.material.opacity = 0.25 + charge * 0.5 + punch * 0.6 + spell * 0.35;
  const open = seg(T, END + 0.4, END + 1);
  portal.visible = open > 0; if (portal.visible) { portal.position.copy(onScreen(tall ? 0.5 : 0.27, tall ? 0.58 : 0.42, -2.8)); portal.quaternion.copy(camera.quaternion); portal.rotateZ(T * 0.4); portal.scale.setScalar(3.1 * snap(open)); portal.material.opacity = open * 0.55; }
  /* lightning: the call to the ring, and the crack of the punch */
  bolts.forEach((b, n) => {
    const seed = n * 37 + Math.floor(T * 24) * 7;
    if (called && u >= 0.22 && u < 0.8 && n < 3) b.set(front.toArray(), [called.position.x + (hash(seed) - 0.5) * called.scale.x, called.position.y + (hash(seed + 1) - 0.5) * called.scale.x, called.position.z], 1.25, seed);
    else if (blast > 0 && blast < 0.8) b.set(knuckle.toArray(), orbit(angle(n * 3, T)).toArray(), 1.4 * (1 - blast), seed);
    else if (winding > 0.4) b.set(knuckle.toArray(), [knuckle.x + (hash(seed) - 0.5) * 1.6, knuckle.y + (hash(seed + 2) - 0.5) * 1.6, knuckle.z], winding * 0.7, seed);
    else b.visible = false;
  });

  shock.visible = blast > 0 && blast < 1;
  if (shock.visible) { shock.position.copy(knuckle); shock.quaternion.copy(camera.quaternion); shock.scale.setScalar(0.2 + out(blast) * 2.6); shock.material.opacity = 1 - blast; }
  const jolt = blast > 0 && blast < 1 ? (1 - blast) * 9 : recoil * 6;
  host.style.translate = jolt ? `${Math.sin(T * 91) * jolt}px ${Math.cos(T * 77) * jolt}px` : "";
  const reading = u >= 0.2 && u < 0.54;
  card.classList.toggle("on", reading);
  if (u >= 0) {
    if (shown !== i) { shown = i; card.querySelector("small").textContent = `Power ${i + 1} of ${N}`; card.querySelector("h2").textContent = SERVICES[i][0]; card.querySelector("p").textContent = SERVICES[i][1]; mark(i); }
    const box = bigPx * 1.4;
    card.style.left = cx * W - box / 2 + "px"; card.style.top = cy * H - box / 2 + "px";
    card.style.width = card.style.height = box + "px"; card.style.fontSize = bigPx / 11.5 + "px";
  }
  const flash = blast > 0 && blast < 1.2 ? 1 - blast / 1.2 : u >= 0 && u < 0.2 ? (1 - u / 0.2) * 0.4 : 0;
  streaks.style.opacity = flash; BITS.value = Math.max(2, Math.round(H / 300)) * renderer.getPixelRatio();
  streaks.style.backgroundPositionX = (T * 3200) % 600 + "px";
  [...spots.children].forEach((b, k) => b.style.setProperty("--p", Math.round(Math.max(0, Math.min(1, (T - START - k * STEP) / (STEP * 0.6))) * 100) + "%"));
  endCard.classList.toggle("on", T >= END + 0.55);
  again.classList.toggle("on", T >= END + 1.8);
  turn2.rotation.y = now += (want - now) * 0.12;
  cast(T);
  aura(T + live, 1 + charge * 0.5 + punch * 0.5);
  rain.visible = false; glowStage(); if (T >= END + 0.15 && shown >= 0) { shown = -1; mark(-1); } swirl(T); stir(T);
  light();
  if (cool > 0.01) { const a = airborne; fire.position.copy(hands[1]).add(tmp.set(-0.3, 0.1, 0.5)); toe.position.copy(hands[0]).add(tmp.set(0.35, 0, 0.5)); fire.color.set("#ff9a2e"); fire.intensity = (LOOK ? 7 : 16) * a; toe.intensity = (LOOK ? 4 : 9) * a; rim.intensity *= 1 + cool * 0.8; rim2.intensity *= 1 + cool * 1.2; }
  else { fire.position.set(-1.5, 0.5, 1.1); toe.position.set(0.75, 0.35, 1.25); fire.color.set('#8b4dff'); }
  powerUp(T, cool);
  stream();
  renderer.render(scene, camera);
  drawGlow();
}
let playing = !calm, T = 0, last = 0, stopAt = null, begun = false, raf = 0, seen = true;
function setPlaying(on) {
  playing = on; stopAt = on ? null : stopAt; card.classList.toggle("held", !on);
  const b = bar.querySelector('[data-a="play"]'); b.classList.toggle("playing", on); b.setAttribute("aria-label", on ? "Pause" : "Play"); wake();
}
/* jump to a ring: play its entrance, then hold on the card */
function go(k) {
  k = (k + N) % N; T = START + k * STEP; stopAt = null;
  if (calm) { T += 0.38; mark(k); wake(); return; }
  setPlaying(true); stopAt = T + 0.38;
}
bar.addEventListener("click", (e) => {
  const b = e.target.closest("button"); if (!b) return;
  const at = Math.max(0, Math.floor((T - START) / STEP));
  if (b.dataset.i) go(+b.dataset.i);
  else if (b.dataset.a === "prev") go(T >= END ? N - 1 : at - 1);
  else if (b.dataset.a === "next") go(T < START || T >= END ? 0 : at + 1);
  else { stopAt = null; if (T >= TOTAL) { T = 0; shown = -1; mark(-1); } setPlaying(!playing); }
});
/* On a slow computer the picture gets lighter step by step: less sharp, thinner fur, no shine. It never goes back up, so it cannot flicker */
let level = 0, slow = 0, count = 0;
const LIGHTER = [() => { ratio = Math.min(ratio, 1.2); FUR.thin(Math.min(FUR.n, 19)); }, () => { ratio = Math.min(ratio, 1); FUR.thin(Math.min(FUR.n, 15)); }, () => { key2.shadow.mapSize.set(1024, 1024); key2.shadow.map?.dispose(); key2.shadow.map = null; FUR.thin(Math.min(FUR.n, 12)); shineOn = false; }, () => { ratio = Math.min(ratio, 0.75); FUR.thin(9); }];
let stuck = 0;
function watch(ms) {
  if (ms > 400) { if (++stuck > 12) still(); return; }   // no real graphics chip: show the picture instead
  stuck = 0; if (++count < 20) return;
  slow = ms > 24 ? slow + 1 : Math.max(0, slow - 0.6);
  if (slow > 22 && level < LIGHTER.length) { LIGHTER[level++](); slow = count = 0; size(true); frameUp(); }
}
function still() { built = false; root.classList.remove("is-3d"); root.classList.add("no-3d"); }
/* it only runs while it is on the screen; while you scroll away the last picture stays and shrinks */
let built = false;
const open = () => built && seen && !document.hidden && !root.classList.contains("covered") && scrollY < innerHeight * 0.16;
function tick(ms) {
  raf = 0; if (!open()) { last = 0; return; }
  const gap = last ? ms - last : 16, dt = Math.min(0.1, gap / 1000); last = ms;
  if (!begun) { begun = root.classList.contains("shown"); }   // the story starts when the name has left the screen
  else if (playing && T < TOTAL) T += dt;
  else live += dt;
  burst += dt * 1.6;
  const spell = !playing && hxAt.inside;
  host.classList.toggle("spell", spell);
  hv += ((spell ? 1 : 0) - hv) * Math.min(1, dt * 7);
  hxPos.x += (hxAt.x - hxPos.x) * Math.min(1, dt * 30); hxPos.y += (hxAt.y - hxPos.y) * Math.min(1, dt * 30);
  if (stopAt !== null && T >= stopAt) { T = stopAt; setPlaying(false); }
  if (T >= TOTAL) { T = TOTAL; if (playing) setPlaying(false); }   // hold on the last picture, where the cursor casts its spell
  show(T); if (!calm) watch(gap);
  if (!calm) wake();
}
function wake() { raf ||= requestAnimationFrame(tick); }
function fit() { if (size()) { frameUp(); show(T); } }
new ResizeObserver(fit).observe(host);
new IntersectionObserver((es) => { seen = es[0].isIntersecting; if (seen) wake(); }).observe(host);
addEventListener("scroll", () => { if (!raf && open()) wake(); }, { passive: true });
document.addEventListener("visibilitychange", () => { last = 0; wake(); });
export const seek = (t) => { T = t; stopAt = null; begun = true; setPlaying(false); show(T); };
/* build every effect once before the first picture, so nothing stops when it first appears */
size(); frameUp(); glowStage();
try { await renderer.compileAsync(scene, camera); } catch { /* it compiles on the first draw instead */ }
for (const t of [0.5, 1.2, 2.9, 3.3, END + 2]) { show(t); await rest(); }
T = calm ? TOTAL : 0; shown = -1; mark(-1); show(T); card.classList.remove("on");
if (calm) { setPlaying(false); again.hidden = bar.querySelector('[data-a="play"]').hidden = true; }
built = true; root.classList.add("is-3d", "ready");
wake();
