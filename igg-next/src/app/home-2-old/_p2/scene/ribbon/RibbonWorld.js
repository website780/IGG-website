import * as THREE from 'three';
import { T, STRANDS, PATHS, FRAY_AT, SWELL_AT, clamp, lerp, range, smooth, inOut, weaveFront } from './plan.js';
import { Chart, Threats, seeded } from './extras.js';

/*
 * "The IGG difference": one purple ribbon, standing for the client's business running day to day.
 *
 * The ribbon is made of separate threads, each a thin strip that always faces the viewer and is shaded as a round
 * thread. While loose, the threads travel in four strands (network, security, cloud, data); the weave draws them
 * into one cloth. Where the ribbon frays they spread and some snap, with loose ends that curl back. Where it swells
 * the cloth opens into a hollow, see-through sleeve. At the end the whole ribbon settles into a rising line.
 *
 * The path of the ribbon and of each strand is worked out here every frame and handed to the graphics card in a
 * small table (one column per point along the ribbon), so the threads, their shadows and the HTML labels all
 * follow exactly the same curve. No post-processing: the page background shows through a transparent canvas.
 */

const FOV = 28;
const WALL = -4.2; // the soft shadow falls on an unseen wall behind the ribbon
const LIGHT = new THREE.Vector3(-0.42, 0.72, 0.86).normalize();

const HITS = 10; // how many ripples of light can cross the cloth at once

/* ---------- shaders: one thread ---------- */

const THREAD = /* glsl */ `
  uniform highp sampler2D tPath;
  uniform float uFront, uTime, uWidth, uFull, uFray, uHeal, uAt;
  attribute vec3 aT; // place across the ribbon (-1 to 1), strand, over or under (0 or 1)
  attribute vec4 aR; // four random numbers
  varying float vS, vK, vAmber, vMend, vWov;
  varying vec2 vCut;

  const float LAST = float(POINTS - 1);

  vec3 rowAt(int i, int r) { return texelFetch(tPath, ivec2(clamp(i, 0, POINTS - 1), r), 0).xyz; }

  // how close a point is to the middle of the fray (1 at its centre)
  float nearFray(float s) { float q = (s - uAt) / 0.085; return exp(-q * q); }

  // how frayed this thread is: the mend runs across the ribbon from one edge to the other
  float damage() { return uFray * (1.0 - smoothstep(0.0, 0.34, uHeal * 1.34 - (aT.x * 0.5 + 0.5) * 0.8 - aR.w * 0.2)); }

  vec3 threadAt(int i, float k, out vec3 nrm, out float wov) {
    float s = float(i) / LAST;
    vec4 p = texelFetch(tPath, ivec2(clamp(i, 0, POINTS - 1), 0), 0);
    vec4 bp = texelFetch(tPath, ivec2(clamp(i, 0, POINTS - 1), 1), 0);
    vec3 b = bp.xyz, n = rowAt(i, 2);
    vec4 q = texelFetch(tPath, ivec2(clamp(i, 0, POINTS - 1), 3 + int(aT.y)), 0);
    float f = smoothstep(0.0, 1.0, (s - uFront - (aR.x - 0.5) * 0.12) / 0.3);
    wov = smoothstep(0.55, 1.0, f);
    nrm = n;
    // in the cloth, which is one layer thick, or a hollow sleeve where it has swollen (bp.w is how deep)
    float side = aT.z * 2.0 - 1.0, rim = sqrt(max(0.0, 1.0 - aT.x * aT.x)), small = min(1.0, p.w / uFull);
    vec3 cloth = p.xyz + b * aT.x * p.w + n * side * (0.015 * small * small * small + bp.w * rim); // over and under, less so as it narrows
    if (bp.w > 0.001) {
      vec3 outward = normalize(b * aT.x / p.w + n * side * (rim + 0.02) / bp.w);
      nrm = normalize(mix(n, outward, smoothstep(0.02, 0.3, bp.w / p.w)) + n * 0.001);
    }
    // in its strand: a loose, slowly turning bundle
    float ang = aR.y * 6.2832 + s * (5.0 + 5.0 * aR.z);
    float rad = q.w * sqrt(aR.x) * (1.0 + 0.35 * sin(s * 11.0 + aR.w * 6.2832 + uTime * 0.35));
    vec3 strand = q.xyz + (b * cos(ang) + n * sin(ang)) * rad;
    vec3 at = mix(strand, cloth, f);

    // frayed: the threads part, and each one sags or lifts its own way
    float near = nearFray(s) * k;
    at += near * (b * (aT.x * 0.55 + (aR.z - 0.5) * 0.75) + n * (aR.w - 0.5) * 1.5);
    // the fine detail is left out of the shadow, which is far too soft to show it
    #ifndef SHADE
    at += near * 0.07 * sin(vec3(s * 60.0 + aR.x * 40.0, s * 52.0 + aR.y * 40.0, s * 47.0) + uTime * 0.8);
    // snapped: the two ends draw back and curl
    if (aR.x < 0.5) {
      float cut = uAt + (aR.y - 0.5) * 0.085, gap = k * (0.012 + 0.032 * aR.z);
      float d = max(abs(s - cut) - gap, 0.0), curl = exp(-d / 0.024) * k;
      float turn = d * (85.0 + 65.0 * aR.z) + aR.w * 6.2832, loop = 0.13 + 0.15 * aR.w;
      at += curl * (b * (sign(aT.x) * (0.12 + 0.3 * aR.w) + loop * cos(turn)) + n * ((aR.z - 0.4) * 0.7 + loop * sin(turn)) + vec3(0.0, loop * sin(turn * 0.8) - 0.16 * aR.y, 0.0));
    }
    #endif
    return at;
  }
`;

const THREAD_MAIN = /* glsl */ `
  attribute vec2 aP; // point along the ribbon, side of the thread (-1 or 1)
  uniform vec4 uHits[HITS]; // where a threat was just turned away: along, across, age, strength
  uniform vec3 uSweep; // a band of light passing along the ribbon: where, strength, how long the ribbon is
  varying float vX, vLit, vAcross;
  varying vec3 vSide, vTan, vNrm, vView;
  void main() {
    int i = int(aP.x + 0.5);
    float k = damage();
    vec3 nrm, skip; float w;
    vec3 a = threadAt(i, k, nrm, vWov);
    vec3 t = threadAt(min(i + 1, POINTS - 1), k, skip, w) - threadAt(max(i - 1, 0), k, skip, w);
    vS = aP.x / LAST; vX = aP.y; vK = k; vAcross = aT.x;

    float near = nearFray(vS);
    vCut = vec2(9.0, 0.0);
    float taper = 1.0; // snapped ends thin out toward the tip
    vAmber = near * k * 0.16;
    if (aR.x < 0.5) {
      vCut = vec2(uAt + (aR.y - 0.5) * 0.085, k * (0.012 + 0.032 * aR.z));
      float d = max(abs(vS - vCut.x) - vCut.y, 0.0);
      vAmber = max(vAmber, k * exp(-d / 0.032));
      taper = mix(1.0, mix(0.3, 1.0, smoothstep(0.0, 0.035, d)), k);
    }
    vMend = near * uFray * 4.0 * (k / max(uFray, 0.001)) * (1.0 - k / max(uFray, 0.001)) * step(0.001, uHeal);

    vec4 p = texelFetch(tPath, ivec2(i, 0), 0);
    float deep = texelFetch(tPath, ivec2(i, 1), 0).w, waste = texelFetch(tPath, ivec2(i, 2), 0).w;
    vAmber = max(vAmber, step(aR.z, 0.3) * smoothstep(0.02, 0.5, waste) * 0.86); // the threads nobody needs
    // light on the cloth: rings spreading from where it turned something away, and the band that trims the swelling
    float band = (vS - uSweep.x) / 0.022;
    vLit = exp(-band * band) * uSweep.y;
    for (int h = 0; h < HITS; h++) {
      vec4 e = uHits[h];
      if (e.w <= 0.0) continue;
      float d = length(vec2((vS - e.x) * uSweep.z, (aT.x - e.y) * p.w));
      float ring = (d - e.z * 3.4) / (0.13 + 0.26 * e.z);
      vLit += e.w * (exp(-ring * ring) + exp(-d * d / 0.35) * pow(1.0 - e.z, 4.0));
    }

    vec4 mv = viewMatrix * vec4(a, 1.0);
    vec3 tv = normalize((viewMatrix * vec4(t, 0.0)).xyz);
    vView = normalize(-mv.xyz);
    vSide = normalize(cross(tv, vView));
    vTan = tv;
    vNrm = (viewMatrix * vec4(nrm, 0.0)).xyz;
    // loose threads are drawn a little finer than woven ones, which must touch
    float fit = mix(1.0, p.w / uFull * (1.0 + 0.12 * smoothstep(0.02, 0.3, deep / p.w)), vWov);
    mv.xyz += vSide * aP.y * uWidth * mix(0.72, 1.0, vWov) * taper * fit;
    gl_Position = projectionMatrix * mv;
  }
`;

const THREAD_FRAG = /* glsl */ `
  uniform vec3 uLight;
  uniform vec3 uPlain[2]; // the average colour of each face, for threads too fine to tell apart
  uniform float uShine;
  varying float vS, vK, vAmber, vMend, vWov, vX, vLit, vAcross;
  varying vec2 vCut;
  varying vec3 vSide, vTan, vNrm, vView, vStrand;
  varying vec3 vFrontCol, vBackCol;
  varying float vOver;
  void main() {
    if (abs(vS - vCut.x) < vCut.y) discard;
    vec3 V = normalize(vView), Tn = normalize(vTan), side = normalize(vSide);
    vec3 up = normalize(cross(side, Tn));
    if (dot(up, V) < 0.0) up = -up;
    vec3 round_ = normalize(side * vX + up * sqrt(max(0.0, 1.0 - vX * vX)));
    vec3 flat_ = normalize(vNrm);
    // threads finer than about two pixels are shaded as plain cloth, or their edges would shimmer
    float fine = vWov * smoothstep(0.7, 1.5, fwidth(vX));
    float facing = dot(flat_, V);
    vec3 N = normalize(mix(round_, flat_ * sign(facing), mix(0.66 * vWov, 1.0, fine)));

    // two-tone cloth: logo purple on one face, pale lilac on the other
    vec3 cloth = mix(mix(vBackCol, uPlain[1], fine), mix(vFrontCol, uPlain[0], fine), smoothstep(-0.12, 0.12, facing));
    vec3 c = mix(vStrand, cloth, vWov);

    float diff = 0.5 + 0.5 * dot(N, uLight);
    // satin: the highlight runs across the threads, so it slides along the ribbon as it bends
    vec3 H = normalize(uLight + V);
    float th = dot(Tn, H), nh = max(dot(N, H), 0.0);
    float satin = pow(max(0.0, 1.0 - th * th), 22.0) * pow(nh, 3.0);
    c *= mix(vec3(0.50, 0.42, 0.66), vec3(1.10, 1.07, 1.08), smoothstep(0.12, 0.95, diff));
    c += satin * uShine * vec3(0.42, 0.38, 0.44) * mix(0.5, 1.0, vWov);
    // the line between one thread and the next, and the over-and-under of the weave
    c *= mix(mix(mix(0.80, 0.88, vWov), 1.0, smoothstep(1.0, 0.35, abs(vX))), 0.95, fine);
    c *= 1.0 + fine * (0.05 * sin(vAcross * 27.0 + 0.6) + 0.04 * sin(vAcross * 12.0 + 2.0)); // broad bands stand in for the threads
    float pick = vS * PICKS, soft = 1.0 - smoothstep(0.25, 0.6, fwidth(pick));
    c *= 1.0 + vWov * soft * (1.0 - fine) * 0.055 * sin(pick * 6.2832 + vOver * 3.1416);

    c = mix(c, vec3(0.93, 0.60, 0.16) * (0.74 + 0.34 * diff), clamp(vAmber, 0.0, 1.0));
    c = mix(c, vec3(0.97, 0.94, 1.0), clamp(max(vMend, vLit), 0.0, 1.0) * 0.7);
    gl_FragColor = vec4(c, 1.0);
  }
`;

/* the same threads again, far fewer and much wider and fainter, laid flat on the wall: together a soft shadow */
const SHADOW_MAIN = /* glsl */ `
  attribute vec2 aP;
  uniform vec3 uLight;
  uniform float uWall, uSoft;
  varying float vX, vThin;
  vec3 drop(vec3 p) { return p - uLight * ((p.z - uWall) / uLight.z); }
  void main() {
    int i = int(aP.x + 0.5);
    float k = damage(), w; vec3 n;
    vec3 a = drop(threadAt(i, k, n, w));
    vec3 t = drop(threadAt(min(i + 1, POINTS - 1), k, n, w)) - drop(threadAt(max(i - 1, 0), k, n, w));
    vS = aP.x / LAST; vX = aP.y;
    vThin = min(1.0, texelFetch(tPath, ivec2(i, 0), 0).w / uFull); // a narrower ribbon throws a lighter shadow
    vec2 dir = normalize(t.xy + vec2(1e-5, 0.0));
    a.xy += vec2(-dir.y, dir.x) * aP.y * uSoft;
    gl_Position = projectionMatrix * viewMatrix * vec4(a, 1.0);
  }
`;
const SHADOW_FRAG = /* glsl */ `
  uniform float uDark;
  varying float vX, vS, vThin;
  void main() { float a = 1.0 - vX * vX; gl_FragColor = vec4(0.30, 0.16, 0.47, a * a * uDark * vThin * smoothstep(0.0, 0.16, vS) * smoothstep(1.0, 0.86, vS)); }
`;

export class RibbonWorld {
  constructor(canvas, { mobile = false, reducedMotion = false } = {}) {
    this.canvas = canvas;
    this.still = reducedMotion;
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    const r = (this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' }));
    r.setPixelRatio(this.dpr);
    r.setClearColor(0xffffff, 0);
    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(FOV, 1, 1, 80);

    this.points = mobile ? 176 : 288;
    this.threads = mobile ? 60 : 84;
    this.rows = 3 + STRANDS.length;
    this.table = new Float32Array(this.points * this.rows * 4);
    this.path = new THREE.DataTexture(this.table, this.points, this.rows, THREE.RGBAFormat, THREE.FloatType);
    this.path.minFilter = this.path.magFilter = THREE.NearestFilter;
    this.path.needsUpdate = true;

    // scratch, so a frame creates nothing
    this.P = new Float32Array(this.points * 3);
    this.rise = new Float32Array(this.points); // how far each point has gone toward the rising line
    this.v = new THREE.Vector3();
    this.t = new THREE.Vector3();
    this.b = new THREE.Vector3();
    this.n = new THREE.Vector3();
    this.pointer = { x: 0, y: 0, tx: 0, ty: 0 };
    this.pins = Object.fromEntries([...STRANDS.map((s) => s.id), 'fray', 'guard', 'swell', 'target', 'ahead'].map((id) => [id, new THREE.Vector3()]));

    this.uniforms = {
      tPath: { value: this.path }, uFront: { value: 1 }, uTime: { value: 0 }, uWidth: { value: 0.02 }, uFull: { value: 1 }, uShine: { value: 1 }, uPlain: { value: [new THREE.Vector3(), new THREE.Vector3()] },
      uFray: { value: 0 }, uHeal: { value: 0 }, uAt: { value: FRAY_AT },
      uLight: { value: LIGHT }, uWall: { value: WALL }, uSoft: { value: 0.5 }, uDark: { value: 0.03 },
      uHits: { value: Array.from({ length: HITS }, () => new THREE.Vector4(0, 0, 1, 0)) }, uSweep: { value: new THREE.Vector3(0, 0, 1) },
    };
    this.build();
    this.threats = new Threats({ count: mobile ? 14 : 22, wall: WALL, light: LIGHT });
    this.chart = new Chart();
    this.scene.add(this.threats.shade, this.threats.mesh, this.chart.mesh);
    // the ribbon's middle at s, and which way is up across the screen there
    this.up = { x: 0, y: 1 };
    this.place = (s, out) => {
      const { P, t, up } = this, i = Math.round(s * (this.points - 1)), a = (i - 2) * 3, c = (i + 2) * 3;
      t.set(P[c] - P[a], P[c + 1] - P[a + 1], 0).normalize();
      up.x = -t.y;
      up.y = t.x;
      out.set(P[i * 3], P[i * 3 + 1], P[i * 3 + 2]);
      return up;
    };
    this.resize();
  }

  build() {
    const rnd = seeded(29);
    const { points, threads } = this;
    const strip = () => {
      const geo = new THREE.InstancedBufferGeometry();
      const along = new Float32Array(points * 4), idx = [];
      for (let i = 0; i < points; i++) {
        along.set([i, -1, i, 1], i * 4);
        if (i < points - 1) { const q = i * 2; idx.push(q, q + 1, q + 2, q + 1, q + 3, q + 2); }
      }
      geo.setAttribute('aP', new THREE.BufferAttribute(along, 2));
      geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(points * 6), 3)); // three.js wants one; unused
      geo.setIndex(idx);
      return geo;
    };
    const list = Array.from({ length: threads }, (_, i) => ({
      v: ((i + 0.5) / threads) * 2 - 1, strand: i % STRANDS.length, over: i % 2, r: [rnd(), rnd(), rnd(), rnd()], tone: rnd(),
    }));
    const fill = (geo, cast) => {
      const T3 = new Float32Array(cast.length * 3), R = new Float32Array(cast.length * 4);
      cast.forEach((c, i) => { T3.set([c.v, c.strand, c.over], i * 3); R.set(c.r, i * 4); });
      geo.setAttribute('aT', new THREE.InstancedBufferAttribute(T3, 3));
      geo.setAttribute('aR', new THREE.InstancedBufferAttribute(R, 4));
      geo.instanceCount = cast.length;
      return geo;
    };

    const geo = fill(strip(), list);
    // colours per thread (as sRGB values, because the shader writes them straight to the screen)
    const rgb = (hex) => { const c = parseInt(hex.slice(1), 16); return [((c >> 16) & 255) / 255, ((c >> 8) & 255) / 255, (c & 255) / 255]; };
    const mix = (a, b, t) => a.map((x, i) => lerp(x, b[i], t));
    const front = new Float32Array(threads * 3), back = new Float32Array(threads * 3), strand = new Float32Array(threads * 3);
    list.forEach((c, i) => {
      front.set(mix(mix(rgb('#8a49c6'), rgb('#a566dd'), c.tone), rgb(STRANDS[c.strand].colour), 0.22), i * 3);
      back.set(mix(rgb('#c3a3ec'), rgb('#dcc8f6'), c.tone), i * 3);
      strand.set(mix(rgb(STRANDS[c.strand].colour), [1, 1, 1], c.tone * 0.16), i * 3);
    });
    [front, back].forEach((set, f) => {
      const sum = [0, 0, 0];
      set.forEach((x, i) => { sum[i % 3] += x / threads; });
      this.uniforms.uPlain.value[f].set(...sum);
    });
    geo.setAttribute('aFront', new THREE.InstancedBufferAttribute(front, 3));
    geo.setAttribute('aBack', new THREE.InstancedBufferAttribute(back, 3));
    geo.setAttribute('aStrand', new THREE.InstancedBufferAttribute(strand, 3));

    const defines = { POINTS: points, PICKS: '250.0', HITS };
    const colours = 'attribute vec3 aFront, aBack, aStrand; varying vec3 vFrontCol, vBackCol, vStrand; varying float vOver;\n';
    const cloth = new THREE.ShaderMaterial({
      defines, uniforms: this.uniforms, side: THREE.DoubleSide,
      vertexShader: THREAD + colours + THREAD_MAIN.replace('void main() {', 'void main() {\n    vFrontCol = aFront; vBackCol = aBack; vStrand = aStrand; vOver = aT.z;'),
      fragmentShader: THREAD_FRAG,
    });
    this.cloth = new THREE.Mesh(geo, cloth);
    this.cloth.frustumCulled = false;
    this.cloth.renderOrder = 2;

    const few = list.filter((_, i) => i % 4 === (i >> 2) % 4); // one in four, taken from every strand in turn
    const shade = new THREE.ShaderMaterial({
      defines: { ...defines, SHADE: 1 }, uniforms: this.uniforms, side: THREE.DoubleSide, transparent: true, depthWrite: false, depthTest: false,
      vertexShader: THREAD + SHADOW_MAIN, fragmentShader: SHADOW_FRAG,
    });
    this.shadow = new THREE.Mesh(fill(strip(), few), shade);
    this.shadow.frustumCulled = false;
    this.shadow.renderOrder = 1;
    this.uniforms.uDark.value = 0.72 / few.length;
    this.scene.add(this.shadow, this.cloth);
  }

  /* ---------- the ribbon's path this frame ---------- */

  layPath(time, u = 0) {
    const { points: N, table, P, t, b, n, curve } = this;
    const at = (i, r, x, y, z, w) => { const o = (r * N + i) * 4; table[o] = x; table[o + 1] = y; table[o + 2] = z; table[o + 3] = w; };
    const size = curve.width / PATHS.wide.width;
    // swelling: it opens over one stretch, then a band passes along and everything behind it is trim again
    const open = smooth(range(u, T.swell)), slim = range(u, T.slim), band = lerp(0.3, 1.06, inOut(slim));
    this.uniforms.uSweep.value.set(band, slim > 0 ? smooth(clamp(slim * 6)) * smooth(clamp((1 - slim) * 5)) : 0, curve.long);
    const { rise } = this;
    for (let i = 0; i < N; i++) {
      const s = i / (N - 1), o = i * 3;
      const m = (rise[i] = inOut(range(u, [T.rise[0] + s * 0.14, T.rise[1] + s * 0.14])));
      const calm = 1 - 0.72 * m;
      // two slow waves travelling along it, so the whole ribbon breathes
      P[o] = lerp(curve.base[o], curve.rise[o], m) + 0.16 * calm * size * Math.sin(s * 7 - time * 0.38);
      P[o + 1] = lerp(curve.base[o + 1], curve.rise[o + 1], m) + 0.24 * calm * size * Math.sin(s * 9 - time * 0.55);
      P[o + 2] = lerp(curve.base[o + 2], curve.rise[o + 2], m) + 0.5 * calm * size * Math.sin(s * 8 - time * 0.46 + 1.2);
    }
    for (let i = 0; i < N; i++) {
      const s = i / (N - 1), a = Math.max(0, i - 1) * 3, c = Math.min(N - 1, i + 1) * 3, o = i * 3;
      t.set(P[c] - P[a], P[c + 1] - P[a + 1], P[c + 2] - P[a + 2]).normalize();
      // a frame that faces the viewer, then turned: one half twist on the way in shows the pale side of the cloth
      n.set(0, 0, 1).addScaledVector(t, -t.z).normalize();
      b.crossVectors(n, t);
      const m = rise[i];
      const turn = lerp(Math.PI * (1 - smooth(clamp((s - 0.27) / 0.2))) + 0.62 * Math.sin(s * 8.5 - time * 0.4 + 0.4) + 0.15, 0.3 * Math.sin(s * 11 - time * 0.35) - 0.1, m);
      // how swollen it is here, and how much of the trimming has passed
      const left = open * (1 - smooth(clamp((band - s) / 0.12 + 0.5)));
      const belly = left * Math.exp(-(((s - SWELL_AT) / 0.088) ** 2)) * (1 + 0.05 * Math.sin(time * 1.1));
      const trim = slim > 0 ? smooth(clamp((band - s) / 0.12 + 0.5)) : 0;
      const full = curve.width * (1 + 0.06 * Math.sin(s * 6 + time * 0.3)) * lerp(1, 0.8, trim) * (1 + 0.68 * belly);
      const cs = Math.cos(turn), sn = Math.sin(turn);
      const bx = b.x * cs + n.x * sn, by = b.y * cs + n.y * sn, bz = b.z * cs + n.z * sn;
      const nx = n.x * cs - b.x * sn, ny = n.y * cs - b.y * sn, nz = n.z * cs - b.z * sn;
      at(i, 0, P[o], P[o + 1], P[o + 2], lerp(full, lerp(curve.ends[0], curve.ends[1], smooth(clamp((s - 0.35) / 0.5))), m));
      at(i, 1, bx, by, bz, curve.width * 1.05 * belly);
      at(i, 2, nx, ny, nz, belly);
      // each strand rides beside the path, with a sway of its own
      const spread = lerp(1.12, 0.8, s) * size;
      STRANDS.forEach((g, j) => {
        const side = (g.across + 0.17 * Math.sin(s * (7 + j) - time * (0.42 + 0.05 * j) + j * 1.9)) * spread;
        const deep = (g.depth + 0.4 * Math.sin(s * 6 + time * 0.3 + j * 2.3)) * spread;
        at(i, 3 + j, P[o] + b.x * side + n.x * deep, P[o + 1] + b.y * side + n.y * deep, P[o + 2] + b.z * side + n.z * deep, 0.17 * size);
      });
    }
    this.uniforms.uShine.value = 1 - 0.6 * rise[N >> 1]; // the rising line keeps its full purple
    this.path.needsUpdate = true;
    // labels stand just off the upper edge of what they name (Data, the lowest strand, has its own below it)
    const pin = (id, r, s, off) => {
      const i = Math.round(s * (N - 1)), o = (r * N + i) * 4, a = (i - 2) * 3, c = (i + 2) * 3;
      t.set(P[c] - P[a], P[c + 1] - P[a + 1], 0).normalize();
      this.pins[id].set(table[o] - t.y * off, table[o + 1] + t.x * off, table[o + 2]);
    };
    STRANDS.forEach((g, j) => pin(g.id, 3 + j, g.label[0], g.label[1] * size));
    pin('fray', 0, FRAY_AT, curve.width * 1.55);
    if (this.phone) pin('guard', 0, 0.45, curve.width * -1.5); else pin('guard', 0, 0.54, curve.width * 1.9); // below it on phones, clear of the pieces
    pin('swell', 0, SWELL_AT, curve.width * (1.5 + 0.35 * open * (1 - slim)));
    pin('ahead', 0, curve.ahead, curve.ends[1] * 1.6);
    this.pins.target.set(curve.chart.label[0], curve.chart.label[1], curve.chart.z);
  }

  update(u, time, dt) {
    const t = this.still ? 9 : time;
    const ease = 1 - Math.exp(-dt * 4), p = this.pointer;
    p.x += (p.tx - p.x) * ease;
    p.y += (p.ty - p.y) * ease;
    const U = this.uniforms;
    U.uTime.value = t;
    U.uFront.value = weaveFront(u);
    U.uFray.value = smooth(range(u, T.fray)) * (range(u, T.heal) < 1 ? 1 : 0);
    U.uHeal.value = range(u, T.heal);
    this.layPath(t, u);
    this.threats.update(u, t, { place: this.place, width: this.curve.width, size: this.curve.width / PATHS.wide.width, phone: this.phone, hits: U.uHits.value });
    this.chart.update(u);

    const { camera, view } = this;
    camera.position.set(view.x + p.x * 0.5, view.y + p.y * 0.3, view.dist);
    camera.lookAt(view.x, view.y, 0);
    camera.updateMatrixWorld();
  }

  render() { this.renderer.render(this.scene, this.camera); }

  async prepare() {
    try { await this.renderer.compileAsync(this.scene, this.camera); } catch { /* compiled on first draw instead */ }
  }

  resize() {
    const W = (this.W = this.canvas.clientWidth || window.innerWidth);
    const H = (this.H = this.canvas.clientHeight || window.innerHeight);
    const aspect = W / H, phone = (this.phone = W <= 900 && aspect <= 1.1); // same test as ribbon.css
    const shape = phone ? PATHS.phone : PATHS.wide;
    if (this.curve?.shape !== shape) {
      const trace = (points) => {
        const c = new THREE.CatmullRomCurve3(points.map(([x, y, z]) => new THREE.Vector3(x, y, z)), false, 'centripetal');
        c.arcLengthDivisions = 4000;
        const out = new Float32Array(this.points * 3);
        c.getSpacedPoints(this.points - 1).forEach((q, i) => out.set([q.x, q.y, q.z], i * 3));
        // ease out the small creases where one section of the curve meets the next
        for (let pass = 0; pass < 40; pass++) {
          const was = out.slice();
          for (let i = 3; i < out.length - 3; i++) out[i] = (was[i - 3] + 2 * was[i] + was[i + 3]) / 4;
        }
        return { out, long: c.getLength() };
      };
      const { out: base, long } = trace(shape.points), { out: rise } = trace(shape.rise.points);
      // where the rising line passes the target, and a little beyond it
      let ahead = 0;
      while (ahead < this.points - 1 && rise[ahead * 3 + 1] < shape.chart.target + shape.width * 0.2) ahead++;
      this.curve = { shape, base, rise, long, width: shape.width, ends: shape.rise.width, ahead: ahead / (this.points - 1), chart: shape.chart };
    }
    const dist = phone ? Math.max(21, 11.2 / aspect) : 20.5;
    const tall = 2 * dist * Math.tan((FOV * Math.PI) / 360), wide = tall * aspect;
    // beside the copy on wide screens, above it on phones
    this.view = phone ? { dist, x: 0.1, y: 0.75 - tall * 0.24 } : { dist, x: 2.7 - wide * 0.15, y: 0.1 };
    // threads exactly as wide as their spacing, plus a hair so no gaps open up
    this.uniforms.uWidth.value = (this.curve.width / this.threads) * 1.16;
    this.uniforms.uFull.value = this.curve.width;
    this.chart.lay(shape.chart, (tall / H) * (phone ? 0.75 : 0.9));
    this.uniforms.uSoft.value = 0.75 * (this.curve.width / PATHS.wide.width);
    this.renderer.setSize(W, H, false);
    this.camera.aspect = aspect;
    this.camera.updateProjectionMatrix();
  }

  // steps the resolution down when frames run long; false once there is nothing left to give
  degrade() {
    if (this.dpr <= 1) return false;
    this.dpr = Math.max(1, this.dpr - 0.35);
    this.renderer.setPixelRatio(this.dpr);
    this.resize();
    return true;
  }

  setPointer(x, y) { if (!this.still) { this.pointer.tx = x; this.pointer.ty = y; } }

  /** screen position (CSS px) of a named place, for the HTML labels */
  pin(id, out) {
    this.v.copy(this.pins[id]).project(this.camera);
    out.x = (this.v.x * 0.5 + 0.5) * this.W;
    out.y = (-this.v.y * 0.5 + 0.5) * this.H;
    return out;
  }

  dispose() {
    this.scene.traverse((o) => { o.geometry?.dispose(); o.material?.dispose?.(); });
    this.path.dispose();
    this.renderer.dispose();
  }
}
