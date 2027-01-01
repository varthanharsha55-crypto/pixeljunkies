// The 3D canvas that lies over the words. One world step is one pixel of the page, so a lamp and its light always meet.
import { THREE, studio } from './kit.js';
export const V = (x, y, z = 0) => new THREE.Vector3(x, y, z);
export class Stage {
  constructor(canvas) {
    const r = (this.r = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'high-performance' })); r.toneMapping = THREE.NeutralToneMapping; r.toneMappingExposure = 1.05;
    this.canvas = canvas; this.scene = new THREE.Scene(); this.cam = new THREE.PerspectiveCamera(20, 1, 10, 20000); this.scene.environment = studio(r, '#7a6bd0'); this.scene.environmentIntensity = 0.62;
    const key = (this.key = new THREE.DirectionalLight('#fff0dc', 2.6)), rim = new THREE.DirectionalLight('#ff8cf0', 2.4), low = new THREE.DirectionalLight('#7a4bff', 2.2); key.position.set(-3, 6, 7); rim.position.set(6, 2.5, -3); low.position.set(-4, -5, 2); this.scene.add(key, rim, low);
  }
  size(w, h, x, y, cw, ch) {                                  // the page is w by h; the canvas covers only the part where the lamp is
    this.w = w; this.h = h; this.box = [x, y, cw, ch]; this.r.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); this.r.setSize(cw, ch, false); this.canvas.style.cssText = `left:${x}px;top:${y}px;width:${cw}px;height:${ch}px`;
    const c = this.cam; c.aspect = w / h; c.position.z = h / 2 / Math.tan((10 * Math.PI) / 180); c.near = c.position.z * 0.3; c.far = c.position.z * 2.5; c.setViewOffset(w, h, x, y, cw, ch); c.updateProjectionMatrix(); c.updateMatrixWorld();
    this.full = new THREE.PerspectiveCamera(20, w / h, c.near, c.far); this.full.position.copy(c.position); this.full.updateMatrixWorld(); this.full.updateProjectionMatrix();
  }
  world(x, y, z = 0) { return V(x - this.w / 2, this.h / 2 - y, z); }                                        // a point of the page, in the 3D world
  page(v) { const p = v.clone().project(this.full); return [((p.x + 1) / 2) * this.w, ((1 - p.y) / 2) * this.h]; }      // and back
  rim(lamp, radius) {                                         // the edge of a round lamp, seen on the page. The lamp shines along its own z
    lamp.updateWorldMatrix(true, false); const pts = []; for (let i = 0; i < 28; i++) { const a = (i / 28) * Math.PI * 2; pts.push(this.page(V(Math.cos(a) * radius, Math.sin(a) * radius).applyMatrix4(lamp.matrixWorld))); } return { c: this.page(V(0, 0, 0).applyMatrix4(lamp.matrixWorld)), pts };
  }
  draw() { this.r.render(this.scene, this.cam); }
}
