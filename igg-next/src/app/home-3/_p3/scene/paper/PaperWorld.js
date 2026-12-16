import * as THREE from 'three';
import { PANELS, Sheet, fold } from './Sheet.js';
import { BRIDGE, blend, bridge, deck, pleats } from './folds.js';
import { LIGHT, cardMaterial, sheetMaterial, tableMaterial } from './material.js';
import { bankGeometry, vanGeometry } from './props.js';
import { T, clamp, inOut, lerp, range, smooth } from './plan.js';

/*
 * The homepage story, told with one sheet of purple paper. It rests in pleats behind the headline and then folds
 * itself into something for each service (folds.js); the paper's look and its shadows are in material.js.
 *
 * Everything is light: the page background shows through a transparent canvas and only the shadows touch it. There is
 * no post-processing and no tone mapping, so the purples stay the purples of the logo.
 */

// where the camera stands: what it looks at, how far, how high, from which side, and how far the subject is pushed
// to the right of the copy (sx, share of the width) or above it (sy, share of the height)
const SHOTS = {
  wide: [
    { at: [0, 0.4, 0], dist: 29, elev: 0.5, az: -0.62, sx: 0.56, sy: 0.04 },
    { at: [0, 1.6, 0], dist: 43, elev: 0.38, az: 0.88, sx: 0.18, sy: 0 },
  ],
  phone: [
    { at: [0, 0.4, 0], dist: 27, elev: 0.7, az: -0.5, sx: 0, sy: 0.2 },
    { at: [0.9, 1.3, 0], dist: 30, elev: 0.4, az: 0.55, sx: 0, sy: 0.18 },
  ],
};
const REST = { x: 0, skew: 1.6, deep: 9, pleat: 1.5, bend: 0.16 };
const LANES = [{ z: 0.56, way: 1 }, { z: -0.56, way: -1 }];
const VANS = 6;

export class PaperWorld {
  constructor(canvas, { mobile = false, reducedMotion = false } = {}) {
    this.canvas = canvas;
    this.shots = SHOTS;
    this.still = reducedMotion;
    this.dpr = Math.min(window.devicePixelRatio || 1, mobile ? 1.75 : 2);
    const r = (this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' }));
    r.setPixelRatio(this.dpr);
    r.setClearColor(0xffffff, 0);
    r.shadowMap.enabled = true;
    r.shadowMap.type = THREE.BasicShadowMap; // material.js does the softening

    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(24, 1, 1, 120);
    this.scene.add(new THREE.HemisphereLight(0xfaf5ff, 0xcfaef5, 2.0));
    const sun = (this.sun = new THREE.DirectionalLight(0xfffaf4, 2.15));
    sun.position.copy(LIGHT.dir).multiplyScalar(30);
    sun.castShadow = true;
    sun.shadow.mapSize.setScalar(mobile ? 1024 : 2048);
    Object.assign(sun.shadow.camera, { left: -LIGHT.half, right: LIGHT.half, top: LIGHT.half, bottom: -LIGHT.half, near: LIGHT.near, far: LIGHT.far });
    sun.shadow.normalBias = 0.02;
    this.scene.add(sun);

    const taps = mobile ? 10 : 18;
    this.sheet = new Sheet(sheetMaterial(taps));
    this.scene.add(this.sheet.mesh);
    const table = new THREE.Mesh(new THREE.PlaneGeometry(80, 60).rotateX(-Math.PI / 2), tableMaterial(taps));
    table.receiveShadow = true;
    this.scene.add(table);

    const card = cardMaterial(taps);
    this.banks = [-1, 1].map((side) => {
      const m = new THREE.Mesh(bankGeometry(side), card);
      m.castShadow = m.receiveShadow = true;
      this.scene.add(m);
      return m;
    });
    this.vans = new THREE.InstancedMesh(vanGeometry(), card, VANS);
    this.vans.castShadow = this.vans.receiveShadow = true;
    this.vans.frustumCulled = false;
    this.scene.add(this.vans);

    this.rest = fold();
    this.next = fold();
    this.now = fold();
    this.intro = reducedMotion ? 1 : 0;
    this.started = false;
    this.road = 0; // how far the traffic has driven
    this.pointer = { x: 0, y: 0, tx: 0, ty: 0 };
    this.v = new THREE.Vector3();
    this.m4 = new THREE.Matrix4();
    this.q = new THREE.Quaternion();
    this.up = new THREE.Vector3(0, 1, 0);
    this.tilt = new THREE.Quaternion();
    this.side = new THREE.Vector3(0, 0, 1);
    this.one = new THREE.Vector3(1, 1, 1);
    this.pins = { left: new THREE.Vector3(), right: new THREE.Vector3(), support: new THREE.Vector3() };
    this.resize();
  }

  start() { this.started = true; }
  setPointer(x, y) { if (!this.still) { this.pointer.tx = x; this.pointer.ty = y; } }

  /* ---------- every frame ---------- */
  update(u, time, dt) {
    if (this.started && this.intro < 1) this.intro = Math.min(1, this.intro + dt / 2.1);
    const t = this.still ? 4 : time, ease = 1 - Math.exp(-dt * 3.5), p = this.pointer;
    p.x += (p.tx - p.x) * ease;
    p.y += (p.ty - p.y) * ease;

    // the weak support gives way, and is folded back a touch past straight before it settles
    const back = range(u, T.refold);
    const give = smooth(range(u, T.fail)) * (1 - smooth(clamp(back / 0.7))) - 0.07 * Math.sin(clamp((back - 0.6) / 0.4) * Math.PI);
    const m = range(u, T.bridge);
    pleats(this.rest, t, smooth(this.intro), REST);
    if (m > 0) {
      bridge(this.next, give);
      blend(this.now, this.rest, this.next, inOut(m), (i) => inOut(clamp(m * 1.55 - (i / (PANELS - 1)) * 0.55)));
      this.sheet.set(this.now);
    } else this.sheet.set(this.rest);

    const rise = range(u, T.banks);
    this.banks.forEach((b, i) => {
      const k = smooth(clamp(rise * 1.4 - i * 0.4));
      b.visible = k > 0;
      b.scale.y = Math.max(0.001, k);
      b.position.x = (i ? 1 : -1) * (1 - k) * 2.5;
    });
    this.traffic(u, dt, give);
    this.aim(m);

    const { high, at, weak, bank, deep } = BRIDGE;
    this.pins.left.set(-bank - 1.75, high + 2.85, -deep / 2 - 0.5);
    this.pins.right.set(bank + 1.6, high + 2.1, -deep / 2 - 0.5);
    this.pins.support.set(at[weak] + 0.2, 0, deep / 2 + 0.5);
  }

  /* vans cross both ways all the time; while the deck sags they slow down, but they keep going */
  traffic(u, dt, give) {
    const { end } = BRIDGE, long = end * 2 + 1, here = smooth(range(u, T.vans));
    this.vans.visible = here > 0;
    if (!this.vans.visible) return;
    if (!this.still) this.road += dt * lerp(1.5, 0.55, clamp(give));
    const d = deck(give);
    for (let i = 0; i < VANS; i++) {
      const lane = LANES[i % 2], gap = long / (VANS / 2);
      const at = (this.road + Math.floor(i / 2) * gap + (i % 2) * gap * 0.45) % long;
      const x = (at - long / 2) * lane.way;
      let y = BRIDGE.high, slope = 0;
      for (let j = 1; j < d.length; j++) {
        const [a, b] = [d[j - 1], d[j]];
        if (x < a[0] || x > b[0]) continue;
        slope = (b[1] - a[1]) / (b[0] - a[0]);
        y = a[1] + slope * (x - a[0]);
      }
      const size = here * smooth(clamp((end - 0.1 - Math.abs(x)) / 0.7));
      this.tilt.setFromAxisAngle(this.side, Math.atan(slope));
      this.q.setFromAxisAngle(this.up, lane.way < 0 ? Math.PI : 0).premultiply(this.tilt);
      this.vans.setMatrixAt(i, this.m4.compose(this.v.set(x, y + 0.02, lane.z), this.q, this.one.setScalar(Math.max(0.001, size))));
    }
    this.vans.instanceMatrix.needsUpdate = true;
  }

  aim(m) {
    const shots = this.phone ? this.shots.phone : this.shots.wide, k = inOut(m), [a, b] = shots;
    const mix = (key) => lerp(a[key], b[key], k), p = this.pointer;
    const az = mix('az') + p.x * 0.045, elev = mix('elev') - p.y * 0.03, dist = mix('dist') * this.fit;
    const at = this.v.set(lerp(a.at[0], b.at[0], k), lerp(a.at[1], b.at[1], k), lerp(a.at[2], b.at[2], k));
    const c = this.camera;
    c.position.set(at.x + Math.sin(az) * Math.cos(elev) * dist, at.y + Math.sin(elev) * dist, at.z + Math.cos(az) * Math.cos(elev) * dist);
    c.lookAt(at);
    c.updateProjectionMatrix();
    c.projectionMatrix.elements[8] = -2 * mix('sx');
    c.projectionMatrix.elements[9] = -2 * mix('sy');
    c.projectionMatrixInverse.copy(c.projectionMatrix).invert();
    c.updateMatrixWorld();
  }

  render() { this.renderer.render(this.scene, this.camera); }

  async prepare() {
    try { await this.renderer.compileAsync(this.scene, this.camera); } catch { /* compiled on first draw instead */ }
  }

  resize() {
    const W = (this.W = this.canvas.clientWidth || window.innerWidth);
    const H = (this.H = this.canvas.clientHeight || window.innerHeight);
    const aspect = W / H;
    this.phone = W <= 900 && aspect <= 1.1; // same test as p3.css
    // the shots are composed for 16:9; narrower screens step back so the subject still fits
    this.fit = this.phone ? Math.max(1, 0.5 / aspect) * 1.15 : Math.max(1, 1.7 / aspect);
    this.renderer.setSize(W, H, false);
    this.camera.aspect = aspect;
  }

  // steps the resolution down when frames run long; false once there is nothing left to give
  degrade() {
    if (this.dpr <= 1) return false;
    this.dpr = Math.max(1, this.dpr - 0.35);
    this.renderer.setPixelRatio(this.dpr);
    this.resize();
    return true;
  }

  /** screen position (CSS px) of a named place, for the HTML labels */
  pin(id, out) {
    this.v.copy(this.pins[id]).project(this.camera);
    out.x = (this.v.x * 0.5 + 0.5) * this.W;
    out.y = (-this.v.y * 0.5 + 0.5) * this.H;
    return out;
  }

  dispose() {
    this.sheet.mesh.material.userData.grain.dispose();
    this.scene.traverse((o) => { o.geometry?.dispose(); o.material?.dispose?.(); });
    this.sun.shadow.dispose();
    this.renderer.dispose();
  }
}
