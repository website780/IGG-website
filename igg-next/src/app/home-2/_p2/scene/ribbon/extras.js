import * as THREE from 'three';
import { T, clamp, lerp, range, smooth } from './plan.js';

/*
 * What joins the ribbon in two of its chapters:
 *   Threats: dark splinters that fly at the ribbon and are turned away before they touch it (Predictive security)
 *   Chart:   a few quiet grid lines and a dashed target the ribbon rises past (Business outcomes)
 * Both are drawn with the ribbon's own light and have no post-processing.
 */

export function seeded(seed) {
  let s = seed;
  return () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
}

/* ---------- threats ---------- */

const REACH = 10; // how far out a splinter starts and ends
const BEND = 0.34; // how tight the turn is
const bend = (x) => (x / BEND > 30 ? x : BEND * Math.log(1 + Math.exp(x / BEND))); // 0 before the turn, x after it
const UP = new THREE.Vector3(0, 1, 0);

/** a splinter: long at the point, short at the tail, three uneven faces each way */
function splinter() {
  const tip = [0, 0.64, 0], tail = [0.02, -0.4, 0.01];
  const belt = [[0.15, -0.06, 0.02], [-0.07, 0.03, 0.13], [-0.09, -0.1, -0.1]];
  const tri = [];
  belt.forEach((p, i) => { const q = belt[(i + 1) % 3]; tri.push(...tip, ...q, ...p, ...tail, ...p, ...q); });
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(tri, 3));
  geo.computeVertexNormals(); // no shared corners, so every face stays flat and sharp
  return geo;
}

export class Threats {
  constructor({ count, wall, light }) {
    this.wall = wall;
    this.light = light;
    const rnd = seeded(71), r = (a, b) => lerp(a, b, rnd());
    const dir = (x, y, z) => new THREE.Vector3(x, y, z).normalize();
    this.list = Array.from({ length: count }, (_, i) => {
      const kind = i % 5 === 3 ? 'below' : i % 5 === 1 ? 'front' : 'above';
      const go = {
        above: () => [dir(r(-0.9, 0.12), -1, r(-0.5, 0.1)), dir(r(0.15, 1.1), r(0.5, 1), r(-0.1, 0.55))],
        below: () => [dir(r(-0.7, 0), 1, r(-0.4, 0.1)), dir(r(0.3, 1), -r(0.5, 1), r(0, 0.5))],
        front: () => [dir(r(-0.7, -0.25), r(-0.6, -0.05), -0.8), dir(r(0.35, 0.9), r(0.1, 0.5), 0.55)],
      }[kind]();
      return {
        kind, in: go[0], out: go[1],
        // where along the ribbon it is turned away: from below only on the right, clear of the links under the copy; near is for
        // phones, where less of the ribbon shows
        s: lerp(kind === 'below' ? 0.66 : 0.49, kind === 'below' ? 0.78 : 0.76, (i * 0.618) % 1), near: lerp(0.45, 0.63, (i * 0.618) % 1),
        v: r(-0.45, 0.5), phase: (i + 0.5 * rnd()) / count, every: r(4.6, 5.8),
        size: r(0.62, 1.25), thick: r(0.75, 1.3), roll: r(0, 6.28), spin: r(-1, 1), late: rnd(),
      };
    });

    const mat = new THREE.ShaderMaterial({
      uniforms: { uLight: { value: light } },
      vertexShader: /* glsl */ `
        varying vec3 vN, vV;
        void main() {
          vec4 w = instanceMatrix * vec4(position, 1.0);
          vN = mat3(instanceMatrix) * normal;
          vV = cameraPosition - w.xyz;
          gl_Position = projectionMatrix * viewMatrix * w;
        }`,
      fragmentShader: /* glsl */ `
        uniform vec3 uLight;
        varying vec3 vN, vV;
        void main() {
          vec3 N = normalize(vN), H = normalize(uLight + normalize(vV));
          float d = dot(N, uLight);
          vec3 c = mix(vec3(0.125, 0.045, 0.150), vec3(0.430, 0.185, 0.330), smoothstep(-0.25, 1.0, d));
          c += pow(max(dot(N, H), 0.0), 26.0) * vec3(0.34, 0.24, 0.32);
          gl_FragColor = vec4(c, 1.0);
        }`,
    });
    this.mesh = new THREE.InstancedMesh(splinter(), mat, count);
    const soft = new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, depthTest: false,
      vertexShader: 'varying vec2 vP; void main() { vP = position.xy * 2.0; gl_Position = projectionMatrix * viewMatrix * instanceMatrix * vec4(position, 1.0); }',
      fragmentShader: 'varying vec2 vP; void main() { float a = max(0.0, 1.0 - dot(vP, vP)); gl_FragColor = vec4(0.30, 0.16, 0.47, a * a * 0.17); }',
    });
    this.shade = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1), soft, count);
    for (const m of [this.mesh, this.shade]) { m.frustumCulled = false; m.visible = false; m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); }
    this.mesh.renderOrder = 3;
    this.shade.renderOrder = 1;

    this.m = new THREE.Matrix4();
    this.q = new THREE.Quaternion();
    this.q2 = new THREE.Quaternion();
    this.p = new THREE.Vector3();
    this.d = new THREE.Vector3();
    this.k = new THREE.Vector3();
  }

  /**
   * @param place (s, out) puts the ribbon's middle at s in out and returns its upward direction across the screen
   * @param hits  filled with where the ribbon has just turned one away: (s, across, age 0 to 1, strength)
   */
  update(u, time, { place, width, size, phone, hits }) {
    const [a, b, c, e] = T.guard;
    const show = range(u, [a, b]) * (1 - range(u, [c, e]));
    this.mesh.visible = this.shade.visible = show > 0;
    hits.forEach((h) => h.set(0, 0, 1, 0));
    if (show <= 0) return;
    const { p, d, k, q, q2, m, wall, light } = this;
    let slot = 0;
    this.list.forEach((t, i) => {
      const here = smooth(clamp(show * 1.6 - t.late * 0.6)); // they come and go one by one
      const turn = (time / t.every + t.phase) % 1, x = (turn * 2 - 1) * REACH;
      const kind = phone && t.kind === 'below' ? 'above' : t.kind;
      const flip = phone && t.kind === 'below' ? -1 : 1;
      const s = phone ? t.near : t.s, up = place(s, p), x0 = p.x;
      // where it would have hit, less a clear gap
      if (kind === 'front') { p.x += up.x * t.v * width; p.y += up.y * t.v * width; p.z += 0.95 * size; } else {
        const off = (kind === 'above' ? 1 : -1) * (width * 1.02 + 0.42 * size);
        p.x += up.x * off;
        p.y += up.y * off;
        p.z += t.v * 0.8 * size;
      }
      const before = bend(-x) * size, after = bend(x) * size;
      p.addScaledVector(t.in, -before);
      p.addScaledVector(t.out, after);
      if (flip < 0) p.y += 2 * (t.in.y * before - t.out.y * after); // a "below" one sent in from above instead
      if (phone) p.x = x0 + (p.x - x0) * 0.5; // steeper, so they stay on a narrow screen
      const past = 1 / (1 + Math.exp(-x / BEND));
      d.copy(t.in).multiplyScalar(1 - past).addScaledVector(t.out, past);
      if (flip < 0) d.y *= -1;
      d.normalize();
      // point first on the way in, tumbling once it has been turned away
      q.setFromUnitVectors(UP, d);
      q2.setFromAxisAngle(UP, t.roll + time * 0.5 * t.spin);
      q.multiply(q2);
      k.set(1, 0, 0.3).normalize();
      q2.setFromAxisAngle(k, after * 0.75 * (t.spin < 0 ? -1 : 1));
      q.multiply(q2);
      const big = t.size * size * here * smooth(clamp((REACH - Math.abs(x)) / 1.6));
      k.set(big * t.thick, big, big * t.thick);
      this.mesh.setMatrixAt(i, m.compose(p, q, k));
      // its soft shadow on the wall
      const down = (p.z - wall) / light.z, blur = big > 0 ? 0.55 * size + big * 0.7 : 0;
      k.set(p.x - light.x * down, p.y - light.y * down, wall);
      this.shade.setMatrixAt(i, m.makeScale(blur, blur, 1).setPosition(k));
      // the light that runs across the cloth where it was stopped
      const age = (x + 0.25) / 5.5;
      if (age > 0 && age < 1 && slot < hits.length) hits[slot++].set(s, kind === 'front' ? t.v : kind === 'above' ? 1 : -1, age, here * (1 - age) * (1 - age));
    });
    this.mesh.instanceMatrix.needsUpdate = this.shade.instanceMatrix.needsUpdate = true;
  }
}

/* ---------- chart ---------- */

export class Chart {
  constructor() {
    this.material = new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, uniforms: { uShow: { value: 0 } },
      vertexShader: 'attribute vec2 aL; varying vec2 vL; varying float vX; void main() { vL = aL; vX = uv.x; gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.0); }',
      // vL: how far along in world units, and whether this is the target line
      fragmentShader: /* glsl */ `
        uniform float uShow;
        varying vec2 vL;
        varying float vX;
        void main() {
          float a = smoothstep(0.0, 0.16, uShow * 1.16 - vX) * smoothstep(0.0, 0.05, vX + 0.02 * vL.y);
          float dash = mix(1.0, step(fract(vL.x / 0.34), 0.58), vL.y);
          gl_FragColor = vec4(mix(vec3(0.49, 0.36, 0.63), vec3(0.28, 0.12, 0.42), vL.y), a * dash * mix(0.22, 0.85, vL.y));
        }`,
    });
    this.mesh = new THREE.Mesh(new THREE.BufferGeometry(), this.material);
    this.mesh.frustumCulled = false;
    this.mesh.visible = false;
    this.mesh.renderOrder = 1;
  }

  /** @param c { from, to, z, lines: heights of the grid lines, target } in world units; thick: line width */
  lay(c, thick) {
    const pos = [], uv = [], al = [], idx = [];
    [...c.lines.map((y) => [y, 0]), [c.target, 1]].forEach(([y, goal], i) => {
      const h = thick * (goal ? 1 : 0.6), L = c.to - c.from;
      pos.push(c.from, y - h, c.z, c.to, y - h, c.z, c.from, y + h, c.z, c.to, y + h, c.z);
      uv.push(0, 0, 1, 0, 0, 1, 1, 1);
      al.push(0, goal, L, goal, 0, goal, L, goal);
      const o = i * 4;
      idx.push(o, o + 1, o + 2, o + 1, o + 3, o + 2);
    });
    const geo = this.mesh.geometry;
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    geo.setAttribute('aL', new THREE.Float32BufferAttribute(al, 2));
    geo.setIndex(idx);
  }

  update(u) {
    const show = smooth(range(u, T.chart));
    this.material.uniforms.uShow.value = show;
    this.mesh.visible = show > 0;
  }
}
