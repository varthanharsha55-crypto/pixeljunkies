// The torch: our own model, built along z (the light goes to +z). It hangs on a point near its tail and turns to what it lights up.
import { THREE, soft, TAU, INK, BLUE, YEL, PINK, CORAL, MINT, CREAM, std, steel, group, at, put, hoop, rod, orb, pipe, plate, slab, dice, rounded } from './kit.js';
import { V } from './stage.js';

const along = (pts, n = 72) => { const g = new THREE.LatheGeometry(pts.map(([r, z]) => new THREE.Vector2(r, z)), n); g.rotateX(Math.PI / 2); return g; };
// little light specks in the paint
const specks = (base, dots, seed, amount = 900) => { const c = document.createElement('canvas'), x = c.getContext('2d'), r = dice(seed); c.width = 1024; c.height = 512; x.fillStyle = base; x.fillRect(0, 0, 1024, 512); for (let i = 0; i < amount; i++) { x.fillStyle = dots[Math.floor(r() * dots.length)]; x.globalAlpha = 0.35 + r() * 0.65; const s = 1 + r() * 2.4; x.fillRect(r() * 1024, r() * 512, s, s * 1.15); } const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4; return t; };

export function torch() {
  const g = group(), b = group(); g.add(b);
  const coat = (o) => new THREE.MeshPhysicalMaterial({ roughness: 0.42, clearcoat: 0.5, clearcoatRoughness: 0.3, ...o }), dark = coat({ map: specks('#2b1b7a', ['#7f6be0', '#ff9df2', '#b7a8ff'], 5), roughness: 0.55 }), head = coat({ map: specks('#6a22ff', ['#c9a8ff', '#ff9df2', '#fff'], 9, 700) }), rubber = std('#1a0f58', 0.72), metal = steel();
  // barrel, from the tail to the neck
  b.add(put(along([[0, -2.5], [0.4, -2.5], [0.5, -2.42], [0.53, -2.3], [0.53, -1.86], [0.49, -1.82], [0.49, -1.76], [0.53, -1.72], [0.53, 1.02], [0.49, 1.06], [0.49, 1.12]]), dark), put(along([[0.47, 1.1], [0.6, 1.13], [0.63, 1.17], [0.63, 1.3], [0.6, 1.34], [0.5, 1.37]]), metal), put(along([[0.5, 1.34], [0.5, 1.5], [0.54, 1.53], [0.54, 1.6]]), rubber));
  // the grip: rows of rubber pixels round the barrel
  { const R = 20, N = 11, o = new THREE.InstancedMesh(slab(0.125, 0.15, 0.1, 0.03), rubber, R * N), d = new THREE.Object3D(); let i = 0; for (let j = 0; j < N; j++) for (let k = 0; k < R; k++) { const a = ((k + (j % 2) / 2) / R) * TAU + 0.02, far = Math.abs(((a - Math.PI / 2 + Math.PI * 3) % TAU) - Math.PI); d.position.set(Math.cos(a) * 0.55, Math.sin(a) * 0.55, -1.52 + j * 0.2); d.rotation.set(0, 0, 0); d.lookAt(Math.cos(a) * 5, Math.sin(a) * 5, d.position.z); d.scale.setScalar((far < 0.42 && j > 5) || (Math.min(a % TAU, TAU - (a % TAU)) < 0.5 && Math.abs(-1.52 + j * 0.2 - 0.24) < 0.9) ? 0.001 : 1); d.updateMatrix(); o.setMatrixAt(i++, d.matrix); } o.frustumCulled = false; b.add(o); }
  // head: fins, flare, rim with notches
  const fins = [[0.54, 1.56]]; for (let i = 0; i < 4; i++) { const z = 1.6 + i * 0.15, r = 0.66 + i * 0.035; fins.push([r - 0.1, z], [r, z + 0.02], [r + 0.01, z + 0.08], [r - 0.09, z + 0.1]); } fins.push([0.68, 2.2]);
  b.add(put(along(fins), dark), put(along([[0.64, 2.18], [0.78, 2.2], [0.86, 2.28], [0.98, 2.56], [1.07, 2.84], [1.11, 3.0], [1.11, 3.06]]), head), put(along([[1.05, 3.02], [1.16, 3.04], [1.19, 3.08], [1.19, 3.16], [1.16, 3.2], [1.07, 3.22]]), metal));
  const pink = coat({ color: '#ff7be6', roughness: 0.34 }); b.add(put(along([[1.07, 3.18], [1.19, 3.2], [1.22, 3.24], [1.22, 3.4], [1.19, 3.45], [1.0, 3.46], [0.96, 3.41], [0.95, 3.2]]), pink)); { const teeth = new THREE.Shape(), n = 9; for (let i = 0; i < n; i++) { const a = (i / n) * TAU, w = (TAU / n) * 0.62, q = new THREE.Shape(); q.absarc(0, 0, 1.185, a, a + w, false); q.absarc(0, 0, 0.99, a + w, a, true); q.closePath(); const e = new THREE.ExtrudeGeometry(q, { depth: 0.07, bevelSize: 0.022, bevelThickness: 0.03, bevelSegments: 3, curveSegments: 14 }); b.add(put(e, pink, 0, 0, 3.45)); } }
  // the lamp: a bright bowl, a board with small square lights, and glass
  const bowl = new THREE.MeshBasicMaterial({ color: '#ffffff', side: THREE.DoubleSide, vertexColors: true, toneMapped: false }), bg = along([[0, 2.62], [0.42, 2.64], [0.62, 2.78], [0.8, 3.02], [0.92, 3.24], [0.97, 3.4]], 72), col = [], hot = new THREE.Color('#fff6c8'), mid = new THREE.Color('#ffe04a'), out = new THREE.Color('#ffb400'), P = bg.attributes.position; for (let i = 0; i < P.count; i++) { const q = Math.hypot(P.getX(i), P.getY(i)) / 0.97, c = q < 0.6 ? hot.clone().lerp(mid, q / 0.6) : mid.clone().lerp(out, (q - 0.6) / 0.4); col.push(c.r, c.g, c.b); } bg.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); b.add(put(bg, bowl));
  for (const [r, z] of [[0.66, 2.83], [0.8, 3.03], [0.9, 3.2]]) b.add(put(hoop(r, 0.012, 72), std('#ffe68a', 0.2, { emissive: '#ffb300', emissiveIntensity: 0.5 }), 0, 0, z));
  const led = new THREE.InstancedMesh(slab(0.16, 0.16, 0.08, 0.025), new THREE.MeshBasicMaterial({ toneMapped: false }), 25), d = new THREE.Object3D(); b.add(put(rod(0.6, 0.6, 0.06, 40), std('#3a1c9c', 0.5), 0, 0, 2.78, Math.PI / 2)); for (let i = 0; i < 25; i++) { d.position.set(((i % 5) - 2) * 0.195, (Math.floor(i / 5) - 2) * 0.195, 2.84); d.updateMatrix(); led.setMatrixAt(i, d.matrix); led.setColorAt(i, new THREE.Color('#fff')); } led.frustumCulled = false; b.add(led);
  b.add(put(new THREE.CircleGeometry(0.96, 64), new THREE.MeshPhysicalMaterial({ color: '#fff', roughness: 0.04, transparent: true, opacity: 0.16, clearcoat: 1, depthWrite: false }), 0, 0, 3.4));
  // on top: a switch in its frame; on the side: a clip, a charge mark and a plate with our name
  const sw = group(put(slab(0.3, 0.56, 0.16, 0.06), std(CORAL, 0.42))); for (const z of [-0.12, 0, 0.12]) sw.add(put(slab(0.2, 0.035, 0.03, 0.01), std('#c42a12', 0.5), 0, z, 0.085)); const top = group(put(slab(0.46, 0.78, 0.12, 0.06), rubber), sw); at(top, 0, 0.54, 0.28, -Math.PI / 2); b.add(top);
  const k = document.createElement('canvas'), x = k.getContext('2d'); k.width = 768; k.height = 192; x.fillStyle = CREAM; x.fillRect(0, 0, 768, 192); x.fillStyle = INK; x.font = '92px Bowlby, Arial Black, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('PIXEL JUNKIES', 384, 104, 690); const tag = new THREE.CanvasTexture(k); tag.colorSpace = THREE.SRGBColorSpace; tag.anisotropy = 8;
  const bend = (w, tall, r) => { const e = new THREE.PlaneGeometry(w, tall, 1, 14), v = e.attributes.position; for (let i = 0; i < v.count; i++) { const a = v.getY(i) / r, zz = -v.getX(i); v.setXYZ(i, Math.cos(a) * r, Math.sin(a) * r, zz); } e.computeVertexNormals(); return e; };
  b.add(put(bend(1.62, 0.56, 0.612), std(INK, 0.5), 0, 0, 0.24), put(bend(1.52, 0.38, 0.618), new THREE.MeshStandardMaterial({ map: tag, roughness: 0.5 }), 0, 0, 0.24));
  // a strap from the collar to the tail
  const band = std(YEL, 0.5); b.add(put(pipe([[0, -0.6, 1.24], [0, -0.92, 1.0], [0, -1.16, 0.2], [0, -1.18, -0.9], [0, -0.96, -1.8], [0, -0.55, -2.1]], 0.075), band), put(hoop(0.13, 0.045, 28), metal, 0, -0.68, 1.24, 0, Math.PI / 2), put(hoop(0.13, 0.045, 28), metal, 0, -0.6, -2.05, 0, Math.PI / 2), put(slab(0.2, 0.3, 0.2, 0.05), std(CORAL, 0.4), 0, -1.13, 0.36, 0.1));
  // glow in front of the glass
  const gl = document.createElement('canvas'), q = gl.getContext('2d'); gl.width = gl.height = 256; const f = q.createRadialGradient(128, 128, 0, 128, 128, 128); f.addColorStop(0, 'rgba(255,252,225,.95)'); f.addColorStop(0.22, 'rgba(255,238,160,.6)'); f.addColorStop(0.5, 'rgba(214,120,255,.16)'); f.addColorStop(1, 'rgba(170,80,255,0)'); q.fillStyle = f; q.fillRect(0, 0, 256, 256); const ft = new THREE.CanvasTexture(gl); ft.colorSpace = THREE.SRGBColorSpace; const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: ft, transparent: true, depthTest: false, depthWrite: false, toneMapped: false })); glow.position.z = 3.1; b.add(glow);
  const lamp = new THREE.Object3D(); lamp.position.z = 3.5; b.add(lamp);

  let S = 1, px = 0, py = 0, lit = -1; const bright = new THREE.Color('#ffffff'), off = new THREE.Color('#4a2fb0'), tmp = new THREE.Color();
  return {
    obj: g, radius: 1.0, lamp,
    place(st, phone) { const { w, h } = st; this.st = st; S = phone ? Math.min(w * 0.145, h * 0.085) : Math.min(w * 0.073, h * 0.122); px = phone ? w * 0.93 : w * 0.945; py = phone ? h * 0.875 : h * 0.6; g.scale.setScalar(S); this.far = 3.6 * S; },
    region: (w, h, phone) => (phone ? [0, Math.round(h * 0.42), w, Math.round(h * 0.58)] : [Math.round(w * 0.5), 0, w - Math.round(w * 0.5), h]),
    nose: () => [px, py],
    move({ ax, ay, t, on, enter, click, calm }) {
      const st = this.st, dx = ax - px, dy = ay - py, len = Math.hypot(dx, dy) || 1, bob = calm ? 0 : Math.sin(t * 1.4) * 0.05, slide = (1 - enter) * 5.2, p = st.world(px + slide * S * 0.9, py + (slide * 0.25 + bob) * S, -0.6 * S); g.position.copy(p);
      b.rotation.set(0, 0, 0); g.up.set(0, 1, 0); g.lookAt(p.x + (dx / len) * 100, p.y - (dy / len) * 100, p.z + 58); b.rotation.z = -0.32 + (calm ? 0 : Math.sin(t * 0.9) * 0.02);
      sw.position.y = (click - 0.5) * 0.12; sw.rotation.x = (0.5 - click) * 0.22;
      if (on !== lit) { lit = on; tmp.set('#54389a').lerp(bright, on); bowl.color.copy(tmp); for (let i = 0; i < 25; i++) led.setColorAt(i, tmp.copy(off).lerp(bright, on)); led.instanceColor.needsUpdate = true; glow.visible = on > 0.02; glow.material.opacity = 0.8 * on; }
      glow.scale.setScalar(3.0 + (calm ? 0 : Math.sin(t * 7) * 0.06));
    },
  };
}
