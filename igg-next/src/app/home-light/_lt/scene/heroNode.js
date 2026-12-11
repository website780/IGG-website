import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import {
  brushedTexture, braidTexture, pcbTextures, ihsTextures, dimmTexture, sledTexture,
  stickerTexture, psuTexture, glowTexture, rng,
} from './heroTextures.js';

/*
 * The hero: an open 2U IGG compute node at real scale (metres), modelled procedurally.
 * Local frame: x = width, y = up (0 = tray floor), z = front (+) to rear (-).
 *
 * (No anisotropic materials: three's anisotropic GGX can return NaN on rounded corners, which
 * the bloom then spreads into a large white blob.)
 *
 * Front to rear: 12 NVMe sleds, backplane, fan wall, two CPUs with fin-stack heatsinks and
 * 16 DIMMs, the IGG accelerator (nickel heat spreader), VRMs, NIC, riser card and two PSUs.
 */

const W = 0.44, H = 0.088, D = 0.72;
const BY = 0.0115; // top of the mainboard
const BOARD = { x0: -0.2, x1: 0.2, z0: -0.345, z1: 0.145 };
const CPU_Z = 0.05;
const CPU_X = [-0.095, 0.095];
const ACC_Z = -0.17;

const v3 = (x, y, z) => new THREE.Vector3(x, y, z);
const rb = (w, h, d, r = 0.0015, seg = 2) => new RoundedBoxGeometry(w, h, d, seg, Math.min(r, Math.min(w, h, d) / 2 - 1e-5));

function part(geo, mat, x, y, z, { cast = true, receive = true, rx = 0, ry = 0, rz = 0 } = {}) {
  const m = new THREE.Mesh(geo, mat);
  m.position.set(x, y, z);
  m.rotation.set(rx, ry, rz);
  m.castShadow = cast;
  m.receiveShadow = receive;
  return m;
}

const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _s = new THREE.Vector3(), _p = new THREE.Vector3();
function instanced(geo, mat, list, { cast = true, receive = true } = {}) {
  const im = new THREE.InstancedMesh(geo, mat, list.length);
  list.forEach((it, i) => {
    _e.set(it.rx || 0, it.ry || 0, it.rz || 0);
    _q.setFromEuler(_e);
    _s.set(it.sx || 1, it.sy || 1, it.sz || 1);
    _m.compose(_p.set(it.x, it.y, it.z), _q, _s);
    im.setMatrixAt(i, _m);
  });
  im.castShadow = cast;
  im.receiveShadow = receive;
  im.computeBoundingSphere();
  return im;
}

/* ---------- dissolve (purple burn from the accelerator outwards) ---------- */

const DISSOLVE_HEAD = /* glsl */ `
uniform float uDissolve; uniform vec3 uDOrigin; uniform float uDLen; uniform vec3 uDEdgeColor;
varying vec3 vDWorld;
float dHash(vec3 p){ p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float dNoise(vec3 x){
  vec3 i = floor(x); vec3 f = fract(x); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(mix(dHash(i), dHash(i + vec3(1.0, 0.0, 0.0)), f.x), mix(dHash(i + vec3(0.0, 1.0, 0.0)), dHash(i + vec3(1.0, 1.0, 0.0)), f.x), f.y),
             mix(mix(dHash(i + vec3(0.0, 0.0, 1.0)), dHash(i + vec3(1.0, 0.0, 1.0)), f.x), mix(dHash(i + vec3(0.0, 1.0, 1.0)), dHash(i + vec3(1.0, 1.0, 1.0)), f.x), f.y), f.z);
}`;

const DISSOLVE_MAIN = /* glsl */ `
float dEdge = 0.0;
if (uDissolve > 0.0) {
  float dN = dNoise(vDWorld * 34.0) * 0.65 + dNoise(vDWorld * 120.0) * 0.35;
  float dT = clamp(length(vDWorld - uDOrigin) / uDLen, 0.0, 1.0) * 0.8 + dN * 0.2;
  float dK = uDissolve * 1.02;
  if (dT < dK) discard;
  dEdge = 1.0 - smoothstep(0.0, 0.03, dT - dK);
}`;

function makeDissolvable(material, U) {
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, U);
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vDWorld;')
      .replace('#include <project_vertex>', `#include <project_vertex>
        vec4 dwp = vec4(transformed, 1.0);
        #ifdef USE_INSTANCING
          dwp = instanceMatrix * dwp;
        #endif
        vDWorld = (modelMatrix * dwp).xyz;`);
    let fs = shader.fragmentShader
      .replace('#include <common>', `#include <common>\n${DISSOLVE_HEAD}`)
      .replace('#include <clipping_planes_fragment>', `#include <clipping_planes_fragment>\n${DISSOLVE_MAIN}`);
    // /home-light: the burn edge is dark ink (a glowing edge blooms into a white smear on a light ground)
    fs = fs.replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.rgb = mix(diffuseColor.rgb, uDEdgeColor, dEdge);');
    fs = fs.includes('#include <emissivemap_fragment>')
      ? fs.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance *= 1.0 - dEdge;')
      : fs.replace('#include <opaque_fragment>', 'outgoingLight = mix(outgoingLight, uDEdgeColor, dEdge);\n#include <opaque_fragment>');
    shader.fragmentShader = fs;
  };
  material.customProgramCacheKey = () => 'igg-dissolve';
  return material;
}

/* ---------- materials ---------- */

function heroMaterials(renderer) {
  const aniso = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  const brushed = brushedTexture(aniso);
  // all standard materials: nothing here needs physical-only features, and fewer shader
  // variants means a faster first frame and cheaper pixels
  const P = (o) => new THREE.MeshStandardMaterial(o);
  const S = (o) => new THREE.MeshStandardMaterial(o);
  const ihs = ihsTextures(aniso);
  const M = {
    chassis: P({ color: '#a2a6af', metalness: 1, roughness: 0.74, roughnessMap: brushed, bumpMap: brushed, bumpScale: 0.35, envMapIntensity: 0.85 }),
    chassisInner: S({ color: '#3b3e46', metalness: 0.9, roughness: 0.5, roughnessMap: brushed, envMapIntensity: 0.8 }),
    anod: S({ color: '#1c1e24', metalness: 0.75, roughness: 0.42, envMapIntensity: 0.8 }),
    pcbEdge: S({ color: '#1b2024', roughness: 0.6, metalness: 0.1 }),
    copper: P({ color: '#c97d4b', metalness: 1, roughness: 0.24, envMapIntensity: 1.1 }),
    fin: P({ color: '#c9ccd3', metalness: 1, roughness: 0.44, envMapIntensity: 1.0 }),
    plastic: S({ color: '#0f1014', roughness: 0.5, metalness: 0.0, envMapIntensity: 0.6 }),
    fan: S({ color: '#111216', roughness: 0.42, metalness: 0.0, envMapIntensity: 0.7, side: THREE.DoubleSide }),
    latch: S({ color: '#d9d6cc', roughness: 0.45, metalness: 0.0 }),
    gold: P({ color: '#a3c2db', metalness: 1, roughness: 0.34, envMapIntensity: 1.1 }),
    ihs: P({ map: ihs.map, bumpMap: ihs.bump, bumpScale: 0.9, metalness: 1, roughness: 0.2, envMapIntensity: 1.25 }),
    substrate: P({ color: '#323a40', roughness: 0.32, metalness: 0.1 }),
    chip: P({ color: '#101115', roughness: 0.28, metalness: 0.25 }),
    choke: S({ color: '#4d5058', roughness: 0.5, metalness: 0.6 }),
    capTop: S({ color: '#c4c7ce', roughness: 0.3, metalness: 1 }),
    silver: P({ color: '#c9ccd2', metalness: 1, roughness: 0.25 }),
    screw: P({ color: '#dfe1e6', metalness: 1, roughness: 0.18 }),
    sticker: S({ map: stickerTexture(aniso), roughness: 0.7 }),
    psuTop: S({ map: psuTexture(aniso), roughness: 0.45, metalness: 0.6 }),
    dimm: S({ map: dimmTexture(aniso), roughness: 0.35, metalness: 0.7, envMapIntensity: 0.9 }),
    sledFront: S({ map: sledTexture(aniso), roughness: 0.45, metalness: 0.6 }),
    braid: S({ color: '#0e0f12', roughness: 0.6, bumpMap: braidTexture(aniso), bumpScale: 0.6 }),
    braidGreen: S({ color: '#5d6c78', roughness: 0.55, bumpMap: braidTexture(aniso), bumpScale: 0.6 }),
    led: new THREE.MeshBasicMaterial({ color: '#ffffff', toneMapped: false }),
  };
  // the PSU lid is long along z: turn the grille so its holes stay round
  M.psuTop.map.center.set(0.5, 0.5);
  M.psuTop.map.rotation = Math.PI / 2;
  return { M, brushed };
}

/* ---------- fan (housing + 7 pitched blades) ---------- */

function fanGeometries() {
  const s = 0.06, hole = 0.0285, depth = 0.038;
  const sq = new THREE.Shape();
  sq.moveTo(-s / 2, -s / 2); sq.lineTo(s / 2, -s / 2); sq.lineTo(s / 2, s / 2); sq.lineTo(-s / 2, s / 2); sq.closePath();
  const h = new THREE.Path();
  h.absarc(0, 0, hole, 0, Math.PI * 2, true);
  sq.holes.push(h);
  const housing = new THREE.ExtrudeGeometry(sq, { depth, bevelEnabled: false, curveSegments: 28 });
  housing.translate(0, 0, -depth / 2);

  const blades = [];
  const r0 = 0.0105, r1 = 0.027;
  for (let i = 0; i < 7; i++) {
    const b = new THREE.Shape();
    const a0 = 0, a1 = 0.72;
    b.moveTo(Math.cos(a0) * r0, Math.sin(a0) * r0);
    b.quadraticCurveTo(Math.cos(a0 + 0.2) * r1 * 0.75, Math.sin(a0 + 0.2) * r1 * 0.75, Math.cos(a0 + 0.38) * r1, Math.sin(a0 + 0.38) * r1);
    b.absarc(0, 0, r1, a0 + 0.38, a1, false);
    b.quadraticCurveTo(Math.cos(a1 - 0.15) * r1 * 0.7, Math.sin(a1 - 0.15) * r1 * 0.7, Math.cos(a1 - 0.25) * r0, Math.sin(a1 - 0.25) * r0);
    b.closePath();
    const g = new THREE.ShapeGeometry(b, 8);
    g.rotateX(0.55);
    g.rotateZ((i / 7) * Math.PI * 2);
    blades.push(g);
  }
  const hub = new THREE.CylinderGeometry(r0, r0, 0.026, 28);
  hub.rotateX(Math.PI / 2);
  // ShapeGeometry has no normals matching cylinder attributes order issues; normalise attributes
  [...blades, hub].forEach((g) => { g.deleteAttribute('uv'); });
  const rotor = mergeGeometries([...blades.map((g) => g.toNonIndexed()), hub.toNonIndexed()]);
  rotor.computeVertexNormals();
  return { housing, rotor };
}

/* ---------- the node ---------- */

export function createHeroNode(renderer, { mobile = false } = {}) {
  const root = new THREE.Group();
  const node = new THREE.Group();
  root.add(node);
  const { M } = heroMaterials(renderer);
  const add = (...o) => o.forEach((x) => node.add(x));
  const r = rng(42);

  /* chassis */
  add(
    part(rb(W, 0.003, D, 0.0012), M.chassis, 0, 0.0015, 0),
    part(rb(0.003, H, D, 0.0012), M.chassis, -W / 2 + 0.0015, H / 2, 0),
    part(rb(0.003, H, D, 0.0012), M.chassis, W / 2 - 0.0015, H / 2, 0),
    part(rb(0.012, 0.0025, D, 0.001), M.chassis, -W / 2 + 0.006, H - 0.0012, 0),
    part(rb(0.012, 0.0025, D, 0.001), M.chassis, W / 2 - 0.006, H - 0.0012, 0),
    part(rb(W, H, 0.003, 0.0012), M.chassisInner, 0, H / 2, -D / 2 + 0.0015),
    part(rb(W, 0.004, 0.012, 0.0012), M.chassis, 0, 0.002, D / 2 - 0.006),
  );
  // rack ears with purple pull handles
  [-1, 1].forEach((sd) => {
    add(part(rb(0.012, 0.084, 0.022, 0.002), M.anod, sd * (W / 2 + 0.004), 0.044, D / 2 - 0.011));
    const handle = new THREE.TubeGeometry(new THREE.CatmullRomCurve3([
      v3(sd * (W / 2 + 0.004), 0.018, D / 2), v3(sd * (W / 2 + 0.004), 0.02, D / 2 + 0.016),
      v3(sd * (W / 2 + 0.004), 0.068, D / 2 + 0.016), v3(sd * (W / 2 + 0.004), 0.07, D / 2),
    ], false, 'catmullrom', 0.2), 40, 0.0034, 10, false);
    add(part(handle, M.gold, 0, 0, 0));
  });

  /* mainboard */
  const bw = BOARD.x1 - BOARD.x0, bd = BOARD.z1 - BOARD.z0, bcz = (BOARD.z0 + BOARD.z1) / 2;
  const toPx = (x, z) => [((x - BOARD.x0) / bw) * 1024, ((z - BOARD.z0) / bd) * 1024];
  const footprints = {
    parts: [
      [CPU_X[0], CPU_Z, 0.082, 0.094, 'CPU0'], [CPU_X[1], CPU_Z, 0.082, 0.094, 'CPU1'],
      [0, ACC_Z, 0.118, 0.118, 'U1  IGG-IX1'], [0, -0.055, 0.024, 0.024, 'U7'], [-0.035, -0.3, 0.016, 0.016, 'BMC'],
      [-0.16, -0.12, 0.022, 0.006, 'TPM'], [0.0975, -0.3, 0.055, 0.09, 'OCP3'],
    ],
    buses: [
      [[CPU_X[0] + 0.04, CPU_Z - 0.02], [-0.03, ACC_Z + 0.03], 10], [[CPU_X[1] - 0.04, CPU_Z - 0.02], [0.03, ACC_Z + 0.03], 10],
      [[-0.03, CPU_Z + 0.03], [0.03, CPU_Z + 0.03], 14], [[0.04, ACC_Z - 0.04], [0.09, -0.28], 8],
      [[-0.03, ACC_Z - 0.06], [-0.035, -0.29], 6], [[CPU_X[0], CPU_Z - 0.05], [-0.16, -0.12], 4],
      [[0, ACC_Z + 0.06], [0, -0.06], 12], [[-0.18, 0.13], [0.18, 0.13], 16],
    ],
  };
  const pcb = pcbTextures(footprints, toPx, Math.min(8, renderer.capabilities.getMaxAnisotropy()));
  const pcbMat = new THREE.MeshStandardMaterial({ map: pcb.map, bumpMap: pcb.bump, bumpScale: 1.1, roughness: 0.36, metalness: 0.12, envMapIntensity: 0.9 });
  M.pcb = pcbMat;
  const boardTop = new THREE.Mesh(new THREE.PlaneGeometry(bw, bd), pcbMat);
  boardTop.rotation.x = -Math.PI / 2;
  boardTop.position.set(0, BY, bcz);
  boardTop.receiveShadow = true;
  add(boardTop, part(new THREE.BoxGeometry(bw, 0.0016, bd), M.pcbEdge, 0, BY - 0.0009, bcz, { cast: false }));

  /* CPUs: socket, copper base, fin stack, heat pipes */
  const fins = [];
  const pipes = [];
  CPU_X.forEach((cx) => {
    add(
      part(rb(0.082, 0.005, 0.094, 0.0015), M.anod, cx, BY + 0.0025, CPU_Z),
      part(rb(0.088, 0.007, 0.1, 0.0015), M.copper, cx, BY + 0.0085, CPU_Z),
      part(rb(0.09, 0.0022, 0.004, 0.0008), M.fin, cx, BY + 0.069, CPU_Z + 0.049),
      part(rb(0.09, 0.0022, 0.004, 0.0008), M.fin, cx, BY + 0.069, CPU_Z - 0.049),
    );
    for (let i = 0; i < 30; i++) fins.push({ x: cx - 0.0425 + (i * 0.085) / 29, y: BY + 0.012 + 0.028, z: CPU_Z });
    [-0.03, -0.01, 0.01, 0.03].forEach((dx) => {
      const c = new THREE.CatmullRomCurve3([
        v3(cx + dx, BY + 0.01, CPU_Z + 0.035), v3(cx + dx, BY + 0.011, CPU_Z + 0.058), v3(cx + dx, BY + 0.034, CPU_Z + 0.064),
        v3(cx + dx, BY + 0.056, CPU_Z + 0.058), v3(cx + dx, BY + 0.058, CPU_Z + 0.03),
      ], false, 'catmullrom', 0.3);
      pipes.push(new THREE.TubeGeometry(c, 28, 0.0028, 10, false));
    });
  });
  add(instanced(new THREE.BoxGeometry(0.0005, 0.056, 0.098), M.fin, fins));
  add(part(mergeGeometries(pipes), M.copper, 0, 0, 0));

  /* memory: 16 DIMMs */
  const slots = [], mods = [], latches = [];
  CPU_X.forEach((cx) => {
    [-1, 1].forEach((sd) => {
      for (let j = 0; j < 4; j++) {
        const x = cx + sd * (0.0425 + 0.011 + j * 0.0085);
        slots.push({ x, y: BY + 0.00375, z: CPU_Z });
        mods.push({ x, y: BY + 0.0075 + 0.0155, z: CPU_Z });
        latches.push({ x, y: BY + 0.0055, z: CPU_Z + 0.073 }, { x, y: BY + 0.0055, z: CPU_Z - 0.073 });
      }
    });
  });
  add(
    instanced(new THREE.BoxGeometry(0.0062, 0.0075, 0.142), M.plastic, slots),
    instanced(new THREE.BoxGeometry(0.0036, 0.031, 0.133), [M.dimm, M.dimm, M.anod, M.anod, M.anod, M.anod], mods),
    instanced(new THREE.BoxGeometry(0.0066, 0.011, 0.006), M.latch, latches),
  );

  /* IGG accelerator */
  add(
    part(rb(0.118, 0.004, 0.118, 0.002), M.anod, 0, BY + 0.002, ACC_Z),
    part(rb(0.104, 0.003, 0.104, 0.0015), M.substrate, 0, BY + 0.0055, ACC_Z),
    part(rb(0.07, 0.0045, 0.07, 0.003, 3), M.ihs, 0, BY + 0.00925, ACC_Z),
  );
  const smd = [];
  for (let i = 0; i < 44; i++) {
    const side = i % 4, t = (Math.floor(i / 4) / 10) * 0.08 - 0.04;
    const o = 0.044;
    const [x, z] = side === 0 ? [t, o] : side === 1 ? [t, -o] : side === 2 ? [o, t] : [-o, t];
    smd.push({ x, y: BY + 0.0075, z: ACC_Z + z, ry: side > 1 ? Math.PI / 2 : 0 });
  }
  add(instanced(new THREE.BoxGeometry(0.003, 0.0012, 0.0016), M.silver, smd, { cast: false }));
  const glowMat = new THREE.MeshBasicMaterial({
    map: glowTexture(), color: new THREE.Color(2.296, 2.837, 3.28), transparent: true, opacity: 0.9,
    blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false,
  });
  const glow = new THREE.Mesh(new THREE.PlaneGeometry(0.14, 0.14), glowMat);
  glow.rotation.x = -Math.PI / 2;
  glow.position.set(0, BY + 0.0072, ACC_Z);
  glow.renderOrder = 2;
  add(glow);
  glow.visible = false; // /home-light: no additive halo over the chip (it reads as a blur on light)

  /* VRMs, capacitors, chips */
  const chokes = [];
  for (let i = 0; i < 10; i++) chokes.push({ x: -0.05 + i * 0.011, y: BY + 0.0035, z: -0.095 });
  CPU_X.forEach((cx) => { for (let i = 0; i < 8; i++) chokes.push({ x: cx - 0.04 + i * 0.0114, y: BY + 0.0035, z: -0.035 }); });
  [-1, 1].forEach((sd) => { for (let i = 0; i < 6; i++) chokes.push({ x: sd * 0.075, y: BY + 0.0035, z: ACC_Z - 0.045 + i * 0.016 }); });
  add(instanced(rb(0.009, 0.007, 0.009, 0.0008, 1), M.choke, chokes));
  // two rows of polymer caps either side of U7, between the CPU VRMs and the accelerator
  const caps = [];
  [-0.05, -0.065].forEach((z, row) => [-1, 1].forEach((sd) => {
    for (let j = 0; j < 5; j++) caps.push({ x: sd * (0.026 + j * 0.0115 + row * 0.0057), y: BY + 0.004, z });
  }));
  add(
    instanced(new THREE.CylinderGeometry(0.0032, 0.0032, 0.008, 16), M.anod, caps),
    instanced(new THREE.CylinderGeometry(0.0029, 0.0029, 0.0006, 16), M.capTop, caps.map((c) => ({ ...c, y: BY + 0.0083 })), { cast: false }),
  );
  const chips = [
    { x: 0, y: BY + 0.001, z: -0.055, sx: 2.4, sz: 2.4 }, { x: -0.035, y: BY + 0.001, z: -0.3, sx: 1.6, sz: 1.6 },
  ];
  // small logic either side of the accelerator (clear of the PSUs, DIMMs and the TPM card)
  for (let i = 0; i < 16; i++) {
    const sd = i % 2 ? 1 : -1;
    const x = sd * (0.135 + r() * 0.055);
    const z = -0.145 + r() * 0.105;
    if (Math.abs(x + 0.16) < 0.018 && Math.abs(z + 0.12) < 0.014) continue;
    chips.push({ x, y: BY + 0.0008, z, sx: 0.6 + r() * 0.8, sz: 0.6 + r() * 0.8, sy: 0.7 });
  }
  add(instanced(rb(0.01, 0.002, 0.01, 0.0005, 1), M.chip, chips));

  /* TPM (root of trust) daughter card */
  add(
    part(rb(0.022, 0.016, 0.0018, 0.0006), M.substrate, -0.16, BY + 0.009, -0.12),
    part(rb(0.008, 0.008, 0.0016, 0.0004), M.chip, -0.16, BY + 0.01, -0.1185),
  );

  /* OCP NIC: mezzanine, heatsink, SFP cages */
  add(
    part(rb(0.055, 0.0016, 0.09, 0.0008), M.substrate, 0.0975, BY + 0.016, -0.3),
    part(rb(0.024, 0.01, 0.024, 0.001), M.fin, 0.0975, BY + 0.022, -0.29),
    part(rb(0.0145, 0.0095, 0.03, 0.0008), M.silver, 0.087, BY + 0.0215, -0.33),
    part(rb(0.0145, 0.0095, 0.03, 0.0008), M.silver, 0.108, BY + 0.0215, -0.33),
  );
  for (let i = 0; i < 6; i++) add(part(new THREE.BoxGeometry(0.0006, 0.009, 0.022), M.anod, 0.0975 - 0.01 + i * 0.004, BY + 0.0275, -0.29, { cast: false }));

  /* riser + low-profile card */
  add(
    part(rb(0.002, 0.05, 0.11, 0.0006), M.substrate, -0.07, BY + 0.025, -0.28),
    part(rb(0.055, 0.0016, 0.13, 0.0008), M.substrate, -0.097, BY + 0.052, -0.275),
    part(rb(0.026, 0.008, 0.03, 0.001), M.fin, -0.097, BY + 0.057, -0.27),
  );

  /* PSUs */
  [-1, 1].forEach((sd) => {
    const g = rb(0.073, 0.04, 0.2, 0.0015);
    add(part(g, [M.anod, M.anod, M.psuTop, M.anod, M.anod, M.anod], sd * 0.1635, 0.003 + 0.02, -0.255));
  });
  const sticker = part(new THREE.PlaneGeometry(0.058, 0.022), M.sticker, -0.1635, 0.0432, -0.21, { rx: -Math.PI / 2, cast: false });
  add(sticker);

  /* fan wall */
  const { housing, rotor } = fanGeometries();
  const fanXs = [];
  for (let i = 0; i < 6; i++) fanXs.push(-0.175 + i * 0.07);
  add(instanced(housing, M.fan, fanXs.map((x) => ({ x, y: 0.004 + 0.032, z: 0.18 }))));
  const fans = fanXs.map((x, i) => {
    const f = part(rotor, M.fan, x, 0.036, 0.18);
    f.userData.speed = 34 + i * 1.7;
    node.add(f);
    return f;
  });

  /* backplane + drive sleds */
  add(part(rb(0.42, 0.072, 0.0018, 0.0006), M.pcbEdge, 0, 0.04, 0.212));
  const sleds = [];
  for (let i = 0; i < 12; i++) sleds.push({ x: -0.1925 + i * 0.035, y: 0.004 + 0.037, z: 0.2855 });
  add(instanced(new THREE.BoxGeometry(0.032, 0.074, 0.135), [M.anod, M.anod, M.anod, M.anod, M.sledFront, M.anod], sleds));

  /* cables */
  const cable = (pts, mat, rad) => add(part(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, false, 'catmullrom', 0.4), 80, rad, 10, false), mat, 0, 0, 0));
  cable([v3(0.14, 0.022, -0.155), v3(0.14, 0.019, -0.13), v3(0.11, 0.018, -0.108), v3(0.062, 0.017, -0.112)], M.braid, 0.0032);
  [[-0.196, M.braidGreen], [-0.186, M.braid]].forEach(([x, mat]) => {
    cable([v3(-0.06, BY + 0.004, ACC_Z - 0.02), v3(-0.115, 0.017, -0.135), v3(x, 0.015, -0.08), v3(x, 0.015, 0.1),
      v3(x + 0.004, 0.074, 0.152), v3(x + 0.006, 0.078, 0.2), v3(x + 0.012, 0.066, 0.21)], mat, 0.0034);
  });

  /* screws */
  const screws = [];
  [[-0.19, -0.335], [0.19, -0.335], [-0.19, 0.135], [0.19, 0.135], [-0.12, -0.05], [0.12, -0.05], [0, 0.135], [0, -0.335]]
    .forEach(([x, z]) => screws.push({ x, y: BY + 0.0008, z }));
  CPU_X.forEach((cx) => [[-1, -1], [-1, 1], [1, -1], [1, 1]].forEach(([a, b]) => screws.push({ x: cx + a * 0.04, y: BY + 0.0125, z: CPU_Z + b * 0.046 })));
  [[-1, -1], [-1, 1], [1, -1], [1, 1]].forEach(([a, b]) => screws.push({ x: a * 0.0555, y: BY + 0.0045, z: ACC_Z + b * 0.0555 }));
  add(instanced(new THREE.CylinderGeometry(0.0024, 0.0024, 0.0016, 14), M.screw, screws, { cast: false }));

  /* LEDs (HDR colours so they bloom) */
  const ledDefs = [];
  sleds.forEach((s, i) => {
    ledDefs.push({ x: s.x - 0.007, y: 0.07, z: 0.3537, c: [0.25, 2.6, 1.1], blink: 3 + (i % 5) * 1.3, ph: i * 0.7 });
    ledDefs.push({ x: s.x + 0.007, y: 0.07, z: 0.3537, c: [2.3, 2.27, 2.36], blink: 0, ph: 0 });
  });
  fanXs.forEach((x) => ledDefs.push({ x: x + 0.022, y: 0.0668, z: 0.162, c: [0.3, 2.4, 1.0], blink: 0, ph: 0 }));
  [[0.087, -0.3455], [0.108, -0.3455]].forEach(([x, z], i) => ledDefs.push({ x, y: BY + 0.025, z, c: [1.8, 0.85, 3.3], blink: 6 + i * 2, ph: i }));
  for (let i = 0; i < 6; i++) ledDefs.push({ x: 0.17 - i * 0.006, y: BY + 0.0008, z: -0.03, c: [2.3, 2.27, 2.36], blink: i === 0 ? 1.1 : 0, ph: 0 });
  ledDefs.push({ x: -0.035, y: BY + 0.0025, z: -0.286, c: [1.9, 0.9, 3.5], blink: 1.0, ph: 0 });
  // LED colours are HDR (several times white) so they clear the hero bloom threshold
  ledDefs.forEach((d) => (d.c = d.c.map((v) => v * 1.9)));
  const leds = instanced(new THREE.BoxGeometry(0.0034, 0.0016, 0.0012), M.led, ledDefs.map((d) => ({ x: d.x, y: d.y, z: d.z })), { cast: false, receive: false });
  const ledColor = new THREE.Color();
  ledDefs.forEach((d, i) => leds.setColorAt(i, ledColor.setRGB(...d.c)));
  add(leds);

  /* dissolve wiring */
  const U = {
    uDissolve: { value: 0 },
    uDOrigin: { value: new THREE.Vector3() },
    uDLen: { value: 0.62 },
    uDEdgeColor: { value: new THREE.Color('#123a5c') },
  };
  const casters = [];
  node.traverse((o) => {
    if (!o.isMesh || o === glow) return;
    const mats = Array.isArray(o.material) ? o.material : [o.material];
    mats.forEach((m) => { if (!m.userData.dissolve) { makeDissolvable(m, U); m.userData.dissolve = true; } });
    if (o.castShadow) casters.push(o);
  });

  const anchors = {
    acc: v3(0, BY + 0.013, ACC_Z),
    cpu: v3(CPU_X[1], BY + 0.07, CPU_Z),
    nvme: v3(0.12, 0.078, 0.3),
    nic: v3(0.0975, BY + 0.03, -0.31),
    tpm: v3(-0.16, BY + 0.018, -0.12),
  };
  const focusLocal = v3(0, 0.035, -0.04);

  /* ---------- lighting rig, light cone and beam dust (world space) ---------- */
  let rig = null;
  function buildRig(scene) {
    root.updateMatrixWorld(true);
    const focus = node.localToWorld(focusLocal.clone());
    const acc = node.localToWorld(anchors.acc.clone());
    U.uDOrigin.value.copy(acc);

    // key: high and behind the node, so its beam crosses the dark background and the metal
    // throws its highlights towards the camera (a backlit product shot)
    const key = new THREE.SpotLight('#ffffff', 0, 7, 0.3, 0.8, 1.4);
    key.position.copy(focus).add(v3(0.45, 2.3, -1.25));
    key.target.position.copy(focus);
    key.castShadow = true;
    key.shadow.mapSize.set(mobile ? 1024 : 2048, mobile ? 1024 : 2048);
    key.shadow.camera.near = 1.2;
    key.shadow.camera.far = 4.6;
    key.shadow.bias = -0.00012;
    key.shadow.normalBias = 0.004;
    key.shadow.radius = 2;

    // cool soft fill from the front left so the faces towards the viewer still read
    const rim = new THREE.SpotLight('#eef3f7', 0, 7, 0.4, 0.9, 1.2);
    rim.position.copy(focus).add(v3(-1.3, 0.8, 1.5));
    rim.target.position.copy(focus);

    const coreLight = new THREE.PointLight('#a8cfef', 0, 0.7, 2);
    coreLight.position.copy(acc).add(v3(0, 0.06, 0));
    scene.add(key, key.target, rim, rim.target, coreLight);

    // visible light shaft from the key down to the floor
    const dir = focus.clone().sub(key.position).normalize();
    const len = key.position.y / -dir.y;
    const rBottom = Math.tan(key.angle) * len * 0.92;
    const coneMat = new THREE.ShaderMaterial({
      uniforms: { uIntensity: { value: 0 }, uColor: { value: new THREE.Color('#e0eefa') }, uTime: { value: 0 } },
      vertexShader: /* glsl */ `
        varying vec3 vN; varying vec3 vV; varying float vH; varying float vWy;
        void main(){
          vec4 mv = modelViewMatrix * vec4(position, 1.0);
          vN = normalize(normalMatrix * normal); vV = -mv.xyz; vH = uv.y;
          vWy = (modelMatrix * vec4(position, 1.0)).y;
          gl_Position = projectionMatrix * mv;
        }`,
      fragmentShader: /* glsl */ `
        uniform float uIntensity, uTime; uniform vec3 uColor;
        varying vec3 vN; varying vec3 vV; varying float vH; varying float vWy;
        void main(){
          float rim = abs(dot(normalize(vN), normalize(vV)));
          float core = pow(rim, 2.4);
          float ends = smoothstep(1.0, 0.86, vH) * smoothstep(0.0, 0.3, vH);
          float density = mix(0.35, 1.0, vH);
          float shimmer = 0.88 + 0.12 * sin(uTime * 0.6 + vWy * 4.0);
          float a = core * ends * density * shimmer * uIntensity;
          gl_FragColor = vec4(uColor * a, a);
        }`,
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
    });
    const cone = new THREE.Mesh(new THREE.CylinderGeometry(0.02, rBottom, len, 64, 1, true), coneMat);
    cone.quaternion.setFromUnitVectors(v3(0, 1, 0), dir.clone().negate());
    cone.position.copy(key.position).addScaledVector(dir, len / 2);
    cone.renderOrder = 3;
    cone.frustumCulled = false;
    scene.add(cone);

    // dust hanging in the shaft
    const n = mobile ? 160 : 340;
    const pos = new Float32Array(n * 3);
    const seed = new Float32Array(n);
    const side = new THREE.Vector3().crossVectors(dir, v3(0, 0, 1)).normalize();
    const side2 = new THREE.Vector3().crossVectors(dir, side).normalize();
    for (let i = 0; i < n; i++) {
      const t = 0.2 + Math.random() * 0.78;
      const rad = Math.sqrt(Math.random()) * Math.tan(key.angle) * len * t * 0.85;
      const a = Math.random() * Math.PI * 2;
      const p = key.position.clone().addScaledVector(dir, len * t)
        .addScaledVector(side, Math.cos(a) * rad).addScaledVector(side2, Math.sin(a) * rad);
      pos.set([p.x, p.y, p.z], i * 3);
      seed[i] = Math.random();
    }
    const dg = new THREE.BufferGeometry();
    dg.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    dg.setAttribute('aSeed', new THREE.BufferAttribute(seed, 1));
    const dustMat = new THREE.ShaderMaterial({
      uniforms: { uTime: { value: 0 }, uOpacity: { value: 0 }, uPixel: { value: 1 } },
      vertexShader: /* glsl */ `
        uniform float uTime, uPixel; attribute float aSeed; varying float vA;
        void main(){
          vec3 p = position;
          p += vec3(sin(uTime * 0.23 + aSeed * 40.0), sin(uTime * 0.17 + aSeed * 23.0) * 1.4, cos(uTime * 0.2 + aSeed * 31.0)) * 0.035;
          vec4 mv = modelViewMatrix * vec4(p, 1.0);
          gl_PointSize = (1.4 + aSeed * 3.2) * uPixel * (2.2 / -mv.z);
          vA = (0.35 + 0.65 * aSeed) * (0.55 + 0.45 * sin(uTime * (0.8 + aSeed * 2.0) + aSeed * 60.0));
          gl_Position = projectionMatrix * mv;
        }`,
      fragmentShader: /* glsl */ `
        uniform float uOpacity; varying float vA;
        void main(){
          float d = length(gl_PointCoord - 0.5);
          float a = smoothstep(0.5, 0.0, d) * vA * uOpacity;
          gl_FragColor = vec4(vec3(0.933, 1.053, 1.152) * a * 1.6, a);
        }`,
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    });
    const beamDust = new THREE.Points(dg, dustMat);
    beamDust.frustumCulled = false;
    scene.add(beamDust);

    rig = { key, rim, coreLight, cone, coneMat, beamDust, dustMat, focus };
    return rig;
  }

  /* ---------- per-frame ---------- */
  const _c = new THREE.Color();
  let shadowsOn = true;
  function update({ dissolve, lights, time, dt }) {
    const visible = dissolve < 0.999;
    root.visible = visible;
    U.uDissolve.value = dissolve;
    if (dissolve > 0.002 && shadowsOn) { casters.forEach((o) => (o.castShadow = false)); shadowsOn = false; }
    if (dissolve <= 0.002 && !shadowsOn) { casters.forEach((o) => (o.castShadow = true)); shadowsOn = true; }

    if (visible) {
      fans.forEach((f) => (f.rotation.z += dt * f.userData.speed));
      ledDefs.forEach((d, i) => {
        if (!d.blink) return;
        const on = Math.sin(time * d.blink + d.ph) > -0.2 ? 1 : 0.12;
        leds.setColorAt(i, _c.setRGB(d.c[0] * on, d.c[1] * on, d.c[2] * on));
      });
      leds.instanceColor.needsUpdate = true;
      const pulse = 0.85 + Math.sin(time * 1.6) * 0.15;
      glowMat.opacity = (0.35 * pulse + dissolve * 2.5) * (1 - THREE.MathUtils.smoothstep(dissolve, 0.25, 0.6));
    }
    if (rig) {
      rig.key.intensity = 9 * lights;
      rig.rim.intensity = 1.8 * lights;
      rig.key.shadow.autoUpdate = lights > 0.001;
      rig.coreLight.intensity = (0.006 + Math.sin(time * 1.6) * 0.0012 + dissolve * 0.05) * lights * (visible ? 1 : 0);
      // /home-light: no visible light shaft or dust in it (both need a dark room to read); the node sits in
      // daylight, and its key only shapes the metal and lays a soft shadow on the floor
      rig.cone.visible = false;
      rig.beamDust.visible = false;
    }
  }

  return {
    root, node, anchors, focusLocal, buildRig, update,
    get rig() { return rig; },
    /** objects that must not write depth for the depth-of-field pass */
    get fx() { return rig ? [rig.cone, rig.beamDust, glow] : [glow]; },
  };
}
