import * as THREE from 'three';
import { EXTENT, rosetteOutline } from '@/lib/rosette';

/* The fixed pieces around the cards: boards, lines on the ground, the checkpoint, the sheet and the shadows. */

function roundedRect(target, w, h, r) {
  const x = -w / 2, y = -h / 2;
  target.moveTo(x + r, y);
  target.lineTo(x + w - r, y); target.absarc(x + w - r, y + r, r, -Math.PI / 2, 0, false);
  target.lineTo(x + w, y + h - r); target.absarc(x + w - r, y + h - r, r, 0, Math.PI / 2, false);
  target.lineTo(x + r, y + h); target.absarc(x + r, y + h - r, r, Math.PI / 2, Math.PI, false);
  target.lineTo(x, y + r); target.absarc(x + r, y + r, r, Math.PI, Math.PI * 1.5, false);
  return target;
}

/* a low white board for cards to sit on; its top is BOARD_TOP above the ground */
export const BOARD_TOP = 0.115;
export function makeBoard(w, h, colour) {
  const geo = new THREE.ExtrudeGeometry(roundedRect(new THREE.Shape(), w, h, 0.2), { depth: 0.05, bevelEnabled: true, bevelThickness: 0.015, bevelSize: 0.015, bevelSegments: 2, curveSegments: 14 });
  geo.rotateX(-Math.PI / 2);
  const mesh = new THREE.Mesh(geo, new THREE.MeshLambertMaterial({ color: new THREE.Color(colour) }));
  mesh.position.y = 0.05;
  mesh.visible = false;
  return { mesh, w, h };
}

/*
 * A flat line on the ground with round ends that draws itself on, can turn purple and bold, or break in the middle
 * and turn amber. With `flow` it is a wider track that carries traffic: soft purple pulses, all running the same way
 * at the same pace, so they never meet. `flow` is 1 or -1, the way they run. A hot track carries twice as many.
 */
export function makeLine(curve, n = 72, flow = 0) {
  const len = curve.getLength();
  const pts = curve.getSpacedPoints(n);
  const pos = new Float32Array((n + 1) * 6), side = new Float32Array((n + 1) * 6), along = new Float32Array((n + 1) * 4), idx = [];
  pts.forEach((p, i) => {
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n, i + 1)];
    const tx = b.x - a.x, tz = b.z - a.z, l = Math.hypot(tx, tz) || 1;
    for (let k = 0; k < 2; k++) {
      const o = (i * 2 + k) * 3, sgn = k ? 1 : -1;
      pos.set([p.x, 0.02, p.z], o);
      side.set([(-tz / l) * sgn, 0, (tx / l) * sgn], o);
      along.set([i / n, sgn], (i * 2 + k) * 2);
    }
    if (i < n) { const q = i * 2; idx.push(q, q + 1, q + 2, q + 1, q + 3, q + 2); }
  });
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('aSide', new THREE.BufferAttribute(side, 3));
  geo.setAttribute('aS', new THREE.BufferAttribute(along, 2));
  geo.setIndex(idx);
  const mat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, side: THREE.DoubleSide,
    uniforms: {
      uDraw: { value: 0 }, uBreak: { value: 0 }, uHot: { value: 0 }, uShow: { value: 1 }, uTraffic: { value: 0 }, uTime: { value: 0 },
      uLen: { value: len }, uDir: { value: flow }, uWide: { value: flow ? 0.05 : 0.026 }, uGrow: { value: flow ? 0.012 : 0.028 },
    },
    vertexShader: `attribute vec3 aSide; attribute vec2 aS; varying vec2 vP; varying float vW; uniform float uHot, uBreak, uLen, uWide, uGrow;
      void main() {
        vW = uWide + uGrow * max(uHot, uBreak);
        float reach = vW + 0.06;
        vP = vec2(aS.x * uLen, aS.y * reach);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position + aSide * reach, 1.0);
      }`,
    fragmentShader: `varying vec2 vP; varying float vW; uniform float uDraw, uBreak, uHot, uShow, uTraffic, uTime, uLen, uDir;
      float fill(float d) { float a = fwidth(d); return 1.0 - smoothstep(-a, a, d); }
      // a run of pulses: round in front, thinning out behind
      float pulses(float s, float gap, float r) {
        float b = (0.92 - fract(s / gap)) * gap;
        float tail = 0.78;
        return fill(length(vec2(max(0.0, r - b), vP.y)) - r) * step(0.0, b) * pow(clamp(1.0 - b / tail, 0.0, 1.0), 1.25);
      }
      void main() {
        float end = uLen * uDraw, hole = -vW + uBreak * (uLen * 0.1 + vW);
        float past = max(max(vW - vP.x, vP.x - end + vW), vW - abs(vP.x - uLen * 0.5) + hole);
        float body = fill(length(vec2(max(0.0, past), vP.y)) - vW);
        vec3 quiet = uDir == 0.0 ? vec3(0.775, 0.704, 0.878) : vec3(0.845, 0.792, 0.925);
        vec3 c = mix(quiet, uDir == 0.0 ? vec3(0.576, 0.329, 0.804) : vec3(0.742, 0.628, 0.885), uHot);
        c = mix(c, vec3(0.902, 0.588, 0.118), uBreak);
        if (uDir != 0.0) {
          float s = vP.x * uDir - uTime * 0.85, r = vW * 0.82;
          float p = max(pulses(s, 2.2, r), pulses(s + 1.1, 2.2, r) * uHot);
          c = mix(c, vec3(0.545, 0.295, 0.780), p * uTraffic * (1.0 - uBreak));
        }
        gl_FragColor = vec4(c, body * uShow);
      }`,
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.frustumCulled = false;
  mesh.renderOrder = 2;
  mesh.visible = false;
  return { mesh, u: mat.uniforms };
}

/* the checkpoint: a white frame the cards pass through, with a pane of light across it */
export function makeGate(width, height) {
  const group = new THREE.Group();
  const t = 0.17, depth = 0.3;
  const outer = roundedRect(new THREE.Shape(), width + t * 2, height + t * 2, 0.42);
  outer.holes.push(roundedRect(new THREE.Path(), width, height, 0.27));
  const geo = new THREE.ExtrudeGeometry(outer, { depth, bevelEnabled: true, bevelThickness: 0.025, bevelSize: 0.025, bevelSegments: 3, curveSegments: 14 });
  geo.translate(0, height / 2, -depth / 2);
  const frame = new THREE.Mesh(geo, new THREE.MeshLambertMaterial({ color: 0xffffff }));
  const paneGeo = new THREE.ShapeGeometry(roundedRect(new THREE.Shape(), width, height, 0.27), 14);
  paneGeo.translate(0, height / 2, 0);
  const pane = new THREE.Mesh(paneGeo, new THREE.MeshBasicMaterial({ color: 0x9354cd, transparent: true, opacity: 0.2, side: THREE.DoubleSide, depthWrite: false }));
  pane.renderOrder = 5;
  group.add(frame, pane);
  group.rotation.y = Math.PI / 2; // the frame stands across the stream, which runs along x
  group.visible = false;
  return { group, frame, pane };
}

/* the Intelligence Layer: a thin clear purple sheet with a firm edge and the rosette from the client's logo */
export function makeSheet(w, h) {
  const group = new THREE.Group();
  const flat = (geo) => geo.rotateX(-Math.PI / 2);
  const fill = new THREE.Mesh(flat(new THREE.ShapeGeometry(roundedRect(new THREE.Shape(), w, h, 0.34), 14)),
    new THREE.MeshBasicMaterial({ color: 0x9354cd, transparent: true, opacity: 0.2, side: THREE.DoubleSide, depthWrite: false }));
  const rim = roundedRect(new THREE.Shape(), w, h, 0.34);
  rim.holes.push(roundedRect(new THREE.Path(), w - 0.09, h - 0.09, 0.3));
  const edge = new THREE.Mesh(flat(new THREE.ExtrudeGeometry(rim, { depth: 0.05, bevelEnabled: false, curveSegments: 14 })),
    new THREE.MeshBasicMaterial({ color: 0x9354cd, transparent: true }));
  const { outer, holes } = rosetteOutline();
  const v = (p) => new THREE.Vector2(p[0], p[1]);
  const mark = new THREE.Shape(outer.map(v));
  mark.holes = holes.map((hole) => new THREE.Path(hole.map(v)));
  const k = 0.78 / EXTENT;
  const markGeo = flat(new THREE.ShapeGeometry(mark)).scale(k, 1, k);
  const rosette = new THREE.Mesh(markGeo, new THREE.MeshBasicMaterial({ color: 0x7d43b8, transparent: true, side: THREE.DoubleSide, depthWrite: false }));
  rosette.position.y = 0.06;
  fill.renderOrder = 6; edge.renderOrder = 7; rosette.renderOrder = 8;
  group.add(fill, edge, rosette);
  group.visible = false;
  return { group, parts: [[fill, 0.2], [edge, 1], [rosette, 1]] };
}

/* fine lines from the cards up to the sheet, each carrying a pulse upward */
export function makeThreads(points, height) {
  const geo = new THREE.InstancedBufferGeometry();
  const base = new THREE.CylinderGeometry(0.03, 0.03, 1, 8, 1, true).translate(0, 0.5, 0);
  geo.setAttribute('position', base.attributes.position);
  geo.setIndex(base.index);
  geo.setAttribute('iAt', new THREE.InstancedBufferAttribute(new Float32Array(points.flatMap(([x, y, z], i) => [x, y, z, (i * 0.618) % 1])), 4));
  geo.instanceCount = points.length;
  const mat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false,
    uniforms: { uTime: { value: 0 }, uDraw: { value: 0 }, uTop: { value: height } },
    vertexShader: `attribute vec4 iAt; varying float vY; varying float vSeed; uniform float uTop;
      void main() { vY = position.y; vSeed = iAt.w; vec3 p = vec3(iAt.x + position.x, mix(iAt.y, uTop, position.y), iAt.z + position.z); gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0); }`,
    fragmentShader: `varying float vY; varying float vSeed; uniform float uTime, uDraw;
      void main() {
        if (vY > uDraw) discard;
        float pulse = 1.0 - smoothstep(0.0, 0.16, abs(fract(vY - uTime * 0.4 + vSeed) - 0.5));
        gl_FragColor = vec4(0.576, 0.329, 0.804, 0.5 + 0.5 * pulse);
      }`,
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.frustumCulled = false;
  mesh.renderOrder = 4;
  mesh.visible = false;
  return { mesh, u: mat.uniforms };
}

/*
 * Soft shadows on the ground, one rounded rectangle per card, computed rather than rendered: the higher a card
 * floats, the wider, fainter and further from it the shadow falls.
 */
export class Shadows {
  constructor(n) {
    const geo = new THREE.InstancedBufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, 0, -1, 1, 0, -1, 1, 0, 1, -1, 0, 1]), 3));
    geo.setIndex([0, 2, 1, 0, 3, 2]);
    const attr = (size) => new THREE.InstancedBufferAttribute(new Float32Array(n * size), size).setUsage(THREE.DynamicDrawUsage);
    this.pos = attr(4); // x, z, yaw, opacity
    this.dim = attr(3); // half width, half height, softness
    geo.setAttribute('iPos', this.pos);
    geo.setAttribute('iDim', this.dim);
    geo.instanceCount = n;
    const mat = new THREE.ShaderMaterial({
      transparent: true, depthWrite: false,
      uniforms: { uFade: { value: new THREE.Vector2(17, 31) } },
      vertexShader: `attribute vec4 iPos; attribute vec3 iDim; varying vec2 vP; varying vec3 vD; varying float vA; uniform vec2 uFade;
        void main() {
          vec2 half_ = iDim.xy + iDim.z * 1.2; vP = position.xz * half_; vD = iDim;
          float c = cos(iPos.z), s = sin(iPos.z);
          vec4 mv = modelViewMatrix * vec4(iPos.x + c * vP.x + s * vP.y, 0.0, iPos.y - s * vP.x + c * vP.y, 1.0);
          vA = iPos.w * (1.0 - smoothstep(uFade.x, uFade.y, -mv.z));
          gl_Position = projectionMatrix * mv;
        }`,
      fragmentShader: `varying vec2 vP; varying vec3 vD; varying float vA;
        void main() {
          vec2 q = abs(vP) - vD.xy + 0.08;
          float d = length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - 0.08;
          float a = 1.0 - smoothstep(-vD.z, vD.z, d);
          gl_FragColor = vec4(0.22, 0.11, 0.36, a * a * vA);
        }`,
    });
    this.fade = mat.uniforms.uFade.value;
    this.mesh = new THREE.Mesh(geo, mat);
    this.mesh.frustumCulled = false;
    this.mesh.renderOrder = 1;
  }

  set(i, x, y, z, yaw, hw, hh, strength) {
    const p = this.pos.array, d = this.dim.array, h = Math.max(0, y);
    p[i * 4] = x + h * 0.4;
    p[i * 4 + 1] = z - h * 0.34;
    p[i * 4 + 2] = yaw;
    p[i * 4 + 3] = (strength * 0.34) / (1 + h * 1.15);
    d[i * 3] = hw;
    d[i * 3 + 1] = hh;
    d[i * 3 + 2] = 0.05 + h * 0.26;
  }

  commit() { this.pos.needsUpdate = this.dim.needsUpdate = true; }
}
