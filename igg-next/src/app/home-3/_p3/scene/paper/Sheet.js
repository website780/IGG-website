import * as THREE from 'three';

/*
 * The sheet of paper: a row of flat panels joined by creases.
 *
 * A fold is described the way you would fold a real strip: for every panel, the direction it points in and how long
 * it is. The near and the far edge of the paper each have their own list, so pleats can open like a fan and a panel
 * can twist. Blending two folds blends the directions, which is what makes the paper turn about its creases instead
 * of melting from one shape to the next.
 */
export const PANELS = 26;
const SEG = 6, ROWS = 4; // a panel is a few quads each way, so it can bend

/** one edge of a fold: direction (radians) and length of every panel, and where the middle crease is */
export const edge = () => ({ dir: new Float32Array(PANELS), len: new Float32Array(PANELS), x: 0, y: 0, z: 0 });
/** a whole fold: both edges, how far each panel bows out of flat, and how amber it is */
export const fold = () => ({ near: edge(), far: edge(), bow: new Float32Array(PANELS), amber: new Float32Array(PANELS) });

const MID = PANELS / 2;

export class Sheet {
  constructor(material) {
    const cols = SEG + 1, rows = ROWS + 1, n = PANELS * cols * rows;
    const geo = (this.geo = new THREE.BufferGeometry());
    const attr = (name, size) => {
      const a = new THREE.BufferAttribute(new Float32Array(n * size), size).setUsage(THREE.DynamicDrawUsage);
      geo.setAttribute(name, a);
      return a;
    };
    this.pos = attr('position', 3);
    this.nor = attr('normal', 3);
    this.grain = attr('uv', 2);
    this.crease = attr('aCrease', 4); // distance to the crease on either side, and how sharply each one turns
    this.amber = attr('aAmber', 1);
    const index = [];
    for (let p = 0; p < PANELS; p++) for (let r = 0; r < ROWS; r++) for (let c = 0; c < SEG; c++) {
      const a = (p * rows + r) * cols + c, b = a + 1, d = a + cols, e = d + 1;
      index.push(a, b, d, b, e, d);
    }
    geo.setIndex(index);
    this.mesh = new THREE.Mesh(geo, material);
    this.mesh.castShadow = this.mesh.receiveShadow = true;
    this.mesh.frustumCulled = false;
    // where every crease is, on either edge: x, y
    this.joints = { near: new Float32Array((PANELS + 1) * 2), far: new Float32Array((PANELS + 1) * 2) };
  }

  /* walks along an edge from the middle crease outwards */
  trace(e, out) {
    out[MID * 2] = e.x;
    out[MID * 2 + 1] = e.y;
    for (let i = MID; i < PANELS; i++) {
      out[i * 2 + 2] = out[i * 2] + Math.cos(e.dir[i]) * e.len[i];
      out[i * 2 + 3] = out[i * 2 + 1] + Math.sin(e.dir[i]) * e.len[i];
    }
    for (let i = MID - 1; i >= 0; i--) {
      out[i * 2] = out[i * 2 + 2] - Math.cos(e.dir[i]) * e.len[i];
      out[i * 2 + 1] = out[i * 2 + 3] - Math.sin(e.dir[i]) * e.len[i];
    }
  }

  /** folds the paper; it always rests on the table, never through it */
  set(f) {
    const { near, far } = this.joints;
    this.trace(f.near, near);
    this.trace(f.far, far);
    let low = Infinity;
    for (let i = 0; i <= PANELS; i++) low = Math.min(low, near[i * 2 + 1], far[i * 2 + 1]);
    this.lift = Math.max(0, 0.015 - low);
    for (let i = 0; i <= PANELS; i++) { near[i * 2 + 1] += this.lift; far[i * 2 + 1] += this.lift; }

    const P = this.pos.array, N = this.nor.array, U = this.grain.array, C = this.crease.array, A = this.amber.array;
    const zn = f.near.z, zf = f.far.z, deep = Math.abs(zn - zf);
    let v = 0, along = 0;
    for (let p = 0; p < PANELS; p++) {
      const a = p * 2, b = a + 2;
      const before = p ? f.near.dir[p] - f.near.dir[p - 1] : 0, after = p < PANELS - 1 ? f.near.dir[p + 1] - f.near.dir[p] : 0;
      for (let r = 0; r <= ROWS; r++) {
        const k = r / ROWS;
        const x0 = near[a] + (far[a] - near[a]) * k, y0 = near[a + 1] + (far[a + 1] - near[a + 1]) * k;
        const x1 = near[b] + (far[b] - near[b]) * k, y1 = near[b + 1] + (far[b + 1] - near[b + 1]) * k;
        const dx = x1 - x0, dy = y1 - y0, long = Math.hypot(dx, dy) || 1e-4, nx = -dy / long, ny = dx / long;
        for (let c = 0; c <= SEG; c++, v++) {
          const t = c / SEG, out = f.bow[p] * Math.sin(Math.PI * t), lean = f.bow[p] * Math.PI * Math.cos(Math.PI * t);
          P[v * 3] = x0 + dx * t + nx * out;
          P[v * 3 + 1] = y0 + dy * t + ny * out;
          P[v * 3 + 2] = zn + (zf - zn) * k;
          // the surface faces the cross product of its two directions: along the strip, and from the near edge to the far one
          const tx = dx + nx * lean, ty = dy + ny * lean;
          const wx = far[a] - near[a] + (far[b] - near[b] - far[a] + near[a]) * t, wy = far[a + 1] - near[a + 1] + (far[b + 1] - near[b + 1] - far[a + 1] + near[a + 1]) * t, wz = zf - zn;
          const qx = ty * wz, qy = -tx * wz, qz = tx * wy - ty * wx, q = Math.hypot(qx, qy, qz) || 1;
          N[v * 3] = qx / q;
          N[v * 3 + 1] = qy / q;
          N[v * 3 + 2] = qz / q;
          U[v * 2] = (along + t * long) * 0.22;
          U[v * 2 + 1] = k * deep * 0.22;
          C[v * 4] = t * long;
          C[v * 4 + 1] = (1 - t) * long;
          C[v * 4 + 2] = before;
          C[v * 4 + 3] = after;
          A[v] = f.amber[p];
        }
      }
      along += f.near.len[p];
    }
    for (const at of [this.pos, this.nor, this.grain, this.crease, this.amber]) at.needsUpdate = true;
  }
}
