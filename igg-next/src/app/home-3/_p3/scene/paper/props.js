import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { BRIDGE } from './folds.js';

/* Small things cut and folded from the same paper: delivery vans, and the two banks with a building on each. */

const WHITE = '#ffffff', LILAC = '#eadff8', DEEP = '#d5bff0', PURPLE = '#9a5bd6', NAVY = '#4b2668';

/* gives a geometry one flat colour, and makes sure all of them can be merged */
function paint(geo, hex) {
  const g = geo.index ? geo.toNonIndexed() : geo, c = new THREE.Color(hex), n = g.attributes.position.count;
  const a = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) a.set([c.r, c.g, c.b], i * 3);
  g.setAttribute('color', new THREE.BufferAttribute(a, 3));
  g.deleteAttribute('uv');
  g.computeVertexNormals();
  return g;
}
const box = (w, h, d, x, y, z, hex) => paint(new THREE.BoxGeometry(w, h, d).translate(x, y + h / 2, z), hex);
const cut = (pts, depth, z, hex) => {
  const s = new THREE.Shape(pts.map(([x, y]) => new THREE.Vector2(x, y)));
  return paint(new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: false }).translate(0, 0, z), hex);
};

/** a van seen from the side, facing +x, standing on y = 0 */
export function vanGeometry() {
  const w = 0.52, parts = [
    cut([[-0.56, 0.1], [0.56, 0.1], [0.56, 0.36], [0.43, 0.41], [0.29, 0.68], [0.12, 0.68], [0.12, 0.74], [-0.56, 0.74]], w, -w / 2, WHITE),
    cut([[0.19, 0.4], [0.385, 0.4], [0.275, 0.62], [0.19, 0.62]], w + 0.014, -w / 2 - 0.007, NAVY),
    cut([[-0.48, 0.3], [0.04, 0.3], [0.04, 0.44], [-0.48, 0.44]], w + 0.012, -w / 2 - 0.006, PURPLE),
  ];
  for (const x of [-0.33, 0.34]) parts.push(paint(new THREE.CylinderGeometry(0.125, 0.125, w + 0.04, 18).rotateX(Math.PI / 2).translate(x, 0.125, 0), NAVY));
  return mergeGeometries(parts);
}

/** the ground at either end of the bridge; origin at table height, so it can rise out of it */
export function bankGeometry(side) {
  const { high, bank, deep } = BRIDGE, long = 3.3, d = deep + 2.5, h = high - 0.02;
  const x = (bank - 0.35 + long / 2) * side;
  const parts = [box(long, h, d, x, 0, 0, LILAC)];
  if (side < 0) {
    // an office, with rows of windows on the two sides the camera sees
    const ox = -bank - 1.75, oz = -d / 2 + 0.72, w = 1.7, t = 2.5, dz = 1.1;
    parts.push(box(w, t, dz, ox, h, oz, WHITE), box(w + 0.14, 0.1, dz + 0.14, ox, h + t, oz, PURPLE));
    for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) parts.push(box(0.22, 0.3, 0.02, ox - 0.57 + c * 0.38, h + 0.42 + r * 0.52, oz + dz / 2, (r * 3 + c) % 5 === 1 ? PURPLE : DEEP));
    for (let r = 0; r < 4; r++) for (let c = 0; c < 2; c++) parts.push(box(0.02, 0.3, 0.22, ox + w / 2, h + 0.42 + r * 0.52, oz - 0.24 + c * 0.48, DEEP));
  } else {
    // a shop: walls, a pitched roof and a striped awning over the window
    const ox = bank + 1.6, oz = -d / 2 + 0.8, w = 2.1, t = 1.15, dz = 1.3;
    parts.push(box(w, t, dz, ox, h, oz, WHITE));
    const roof = new THREE.Shape([[-dz / 2 - 0.14, 0], [dz / 2 + 0.14, 0], [0, 0.66]].map(([a, b]) => new THREE.Vector2(a, b)));
    parts.push(paint(new THREE.ExtrudeGeometry(roof, { depth: w + 0.2, bevelEnabled: false }).rotateY(Math.PI / 2).translate(ox - w / 2 - 0.1, h + t, oz), PURPLE));
    parts.push(box(0.92, 0.52, 0.02, ox - 0.4, h + 0.2, oz + dz / 2, DEEP), box(0.4, 0.8, 0.02, ox + 0.62, h, oz + dz / 2, NAVY));
    for (let i = 0; i < 6; i++) parts.push(paint(new THREE.BoxGeometry(0.18, 0.02, 0.4).rotateX(0.5).translate(ox - 0.85 + i * 0.18, h + 0.84, oz + dz / 2 + 0.16), i % 2 ? WHITE : PURPLE));
  }
  return mergeGeometries(parts);
}
