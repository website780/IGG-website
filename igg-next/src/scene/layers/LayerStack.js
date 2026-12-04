import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

/*
 * The Intelligence Layer page's stack: three plates drawn like a technical diagram.
 *
 *   0  Business outcomes   a pale plate with KPI bars that move with what comes up from below
 *   1  Intelligence Layer  a gold glass plate with a grid of nodes that light as data crosses it
 *   2  Base IT services    a navy plate with the four services as blocks, status lights blinking
 *
 * Signals rise from the service blocks, turn gold as they pass through the layer and arrive at the
 * outcomes plate. The selected plate lifts and the others dim. The pointer tilts the stack a little.
 * Everything is procedural; the canvas is transparent so the hero's background shows through.
 */

const S = 4; // plate width and depth
const T = 0.14; // plate thickness
const Y = [2.75, 1.4, 0]; // plate heights, top to bottom
const TILE = 1.62;
const TILE_H = 0.32;
const LIFT = 0.2;

const COL = {
  navy: new THREE.Color('#1d2471'),
  deep: new THREE.Color('#10144a'),
  gold: new THREE.Color('#e3a33b'),
  gold2: new THREE.Color('#f3c477'),
  pale: new THREE.Color('#dde2f2'),
  blue: new THREE.Color('#aab4ff'),
  signal: new THREE.Color('#3f4bc4'), // raw data rising from the systems, readable on the light hero
};

const tmp = new THREE.Color();
const lerp = (a, b, t) => a + (b - a) * t;
const damp = (a, b, k, dt) => lerp(a, b, 1 - Math.exp(-k * dt));
const fract = (x) => x - Math.floor(x);

function edges(w, h, d, color, opacity) {
  const g = new THREE.EdgesGeometry(new THREE.BoxGeometry(w, h, d));
  const m = new THREE.LineBasicMaterial({ color, transparent: true, opacity });
  const l = new THREE.LineSegments(g, m);
  l.userData.base = opacity;
  return l;
}

function plate(color, opacity, edgeColor, edgeOpacity) {
  const mat = new THREE.MeshStandardMaterial({
    color, roughness: 0.55, metalness: 0.05, transparent: true, opacity, depthWrite: opacity >= 1,
  });
  mat.userData.base = opacity;
  const mesh = new THREE.Mesh(new RoundedBoxGeometry(S, T, S, 3, 0.05), mat);
  const g = new THREE.Group();
  g.add(mesh, edges(S, T, S, edgeColor, edgeOpacity));
  return g;
}

export function createLayerStack(canvas, { reducedMotion = false } = {}) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setClearColor(0x000000, 0);
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  renderer.setPixelRatio(dpr);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(26, 1, 0.1, 100);

  scene.add(new THREE.HemisphereLight(0xdfe4ff, 0x0a0c26, 1.3));
  const sun = new THREE.DirectionalLight(0xffffff, 1.7);
  sun.position.set(4, 9, 6);
  scene.add(sun);

  const stack = new THREE.Group();
  stack.position.y = -1.45;
  scene.add(stack);

  // one group per layer, so a layer lifts and dims as a whole
  const layers = Y.map((y) => {
    const g = new THREE.Group();
    g.position.y = y;
    g.userData.y = y;
    stack.add(g);
    return g;
  });

  /* ---------- 2: base IT services ---------- */
  layers[2].add(plate(COL.deep, 1, '#4c56c4', 0.7));
  const tilePos = [[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([x, z]) => [x * (TILE / 2 + 0.1), z * (TILE / 2 + 0.1)]);
  const tileMat = new THREE.MeshStandardMaterial({ color: COL.navy, roughness: 0.5, metalness: 0.1, transparent: true });
  tileMat.userData.base = 1;
  const tileGeo = new RoundedBoxGeometry(TILE, TILE_H, TILE, 3, 0.04);
  for (const [x, z] of tilePos) {
    const m = new THREE.Mesh(tileGeo, tileMat);
    m.position.set(x, T / 2 + TILE_H / 2, z);
    const e = edges(TILE, TILE_H, TILE, '#8a93ec', 0.55);
    e.position.copy(m.position);
    layers[2].add(m, e);
  }
  // status lights: a 4 x 4 grid of small squares on each block
  const LIGHTS = 4;
  const lightGeo = new THREE.BoxGeometry(0.13, 0.02, 0.13);
  const lightMat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 1 });
  lightMat.userData.base = 1;
  const lights = new THREE.InstancedMesh(lightGeo, lightMat, tilePos.length * LIGHTS * LIGHTS);
  const lightSeed = [];
  {
    const o = new THREE.Object3D();
    let i = 0;
    for (const [x, z] of tilePos) {
      for (let a = 0; a < LIGHTS; a++) {
        for (let b = 0; b < LIGHTS; b++) {
          o.position.set(x + (a - 1.5) * 0.3, T / 2 + TILE_H + 0.01, z + (b - 1.5) * 0.3);
          o.updateMatrix();
          lights.setMatrixAt(i, o.matrix);
          lights.setColorAt(i, COL.blue);
          lightSeed.push(Math.random());
          i++;
        }
      }
    }
  }
  layers[2].add(lights);

  /* ---------- 1: the intelligence layer ---------- */
  layers[1].add(plate(COL.gold, 0.22, COL.gold, 1));
  const GRID = 7;
  {
    const pts = [];
    const h = S / 2 - 0.25;
    for (let i = 0; i < GRID; i++) {
      const v = -h + (i * 2 * h) / (GRID - 1);
      pts.push(-h, T / 2 + 0.005, v, h, T / 2 + 0.005, v, v, T / 2 + 0.005, -h, v, T / 2 + 0.005, h);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
    const grid = new THREE.LineSegments(g, new THREE.LineBasicMaterial({ color: COL.gold, transparent: true, opacity: 0.45 }));
    grid.userData.base = 0.45;
    layers[1].add(grid);
  }
  const nodeMat = new THREE.MeshBasicMaterial({ color: COL.gold2, transparent: true, opacity: 1 });
  nodeMat.userData.base = 1;
  const nodes = new THREE.InstancedMesh(new THREE.BoxGeometry(0.09, 0.05, 0.09), nodeMat, GRID * GRID);
  const nodeXZ = [];
  const nodeHeat = new Float32Array(GRID * GRID);
  {
    const o = new THREE.Object3D();
    const h = S / 2 - 0.25;
    for (let i = 0; i < GRID; i++) {
      for (let j = 0; j < GRID; j++) {
        const x = -h + (i * 2 * h) / (GRID - 1);
        const z = -h + (j * 2 * h) / (GRID - 1);
        o.position.set(x, T / 2 + 0.03, z);
        o.updateMatrix();
        nodes.setMatrixAt(i * GRID + j, o.matrix);
        nodes.setColorAt(i * GRID + j, COL.gold);
        nodeXZ.push([x, z]);
      }
    }
  }
  layers[1].add(nodes);

  /* ---------- 0: business outcomes ---------- */
  layers[0].add(plate(COL.pale, 1, '#8f98d0', 0.9));
  const BARS = 6;
  const barGeo = new THREE.BoxGeometry(0.34, 1, 0.34);
  barGeo.translate(0, 0.5, 0);
  const barMat = new THREE.MeshStandardMaterial({ color: COL.navy, roughness: 0.45, transparent: true });
  barMat.userData.base = 1;
  const goldBarMat = new THREE.MeshStandardMaterial({ color: COL.gold, roughness: 0.45, transparent: true });
  goldBarMat.userData.base = 1;
  const bars = [];
  for (let i = 0; i < BARS; i++) {
    const m = new THREE.Mesh(barGeo, i === BARS - 1 ? goldBarMat : barMat);
    m.position.set(-1.25 + i * 0.5, T / 2, 0.55);
    m.userData.target = 0.25 + i * 0.09;
    m.scale.y = m.userData.target;
    bars.push(m);
    layers[0].add(m);
  }
  // a scorecard: three flat cells along the back edge
  const cellMat = new THREE.MeshStandardMaterial({ color: new THREE.Color('#cfd4ee'), roughness: 0.6, transparent: true });
  cellMat.userData.base = 1;
  for (let i = 0; i < 3; i++) {
    const c = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.03, 0.55), cellMat);
    c.position.set(-1.05 + i * 1.05, T / 2 + 0.015, -1.05);
    layers[0].add(c);
  }

  /* ---------- signals rising through the stack ---------- */
  const N = reducedMotion ? 40 : 110;
  const sig = { x: new Float32Array(N), z: new Float32Array(N), phase: new Float32Array(N), speed: new Float32Array(N) };
  const pos = new Float32Array(N * 3);
  const col = new Float32Array(N * 3);
  const alpha = new Float32Array(N);
  for (let i = 0; i < N; i++) {
    const [tx, tz] = tilePos[i % 4];
    sig.x[i] = tx + (Math.random() - 0.5) * (TILE - 0.3);
    sig.z[i] = tz + (Math.random() - 0.5) * (TILE - 0.3);
    sig.phase[i] = Math.random();
    sig.speed[i] = 0.16 + Math.random() * 0.12;
  }
  const sigGeo = new THREE.BufferGeometry();
  sigGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  sigGeo.setAttribute('color', new THREE.BufferAttribute(col, 3));
  sigGeo.setAttribute('alpha', new THREE.BufferAttribute(alpha, 1));
  const sigMat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: { uSize: { value: 5.5 * dpr }, uDim: { value: 1 } },
    vertexShader: /* glsl */ `
      attribute vec3 color;
      attribute float alpha;
      uniform float uSize;
      varying vec3 vColor;
      varying float vAlpha;
      void main() {
        vColor = color;
        vAlpha = alpha;
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        gl_PointSize = uSize * (10.0 / -mv.z);
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: /* glsl */ `
      uniform float uDim;
      varying vec3 vColor;
      varying float vAlpha;
      void main() {
        // crisp squares, like the lights and nodes
        gl_FragColor = vec4(vColor, vAlpha * uDim);
      }`,
  });
  const signals = new THREE.Points(sigGeo, sigMat);
  signals.frustumCulled = false;
  stack.add(signals);

  /* ---------- picking: one invisible box per layer ---------- */
  const hitMat = new THREE.MeshBasicMaterial({ visible: false });
  const hits = layers.map((g, i) => {
    const h = new THREE.Mesh(new THREE.BoxGeometry(S, i === 2 ? 0.7 : 0.5, S), hitMat);
    h.position.y = i === 2 ? 0.2 : 0.1;
    h.userData.index = i;
    g.add(h);
    return h;
  });
  const ray = new THREE.Raycaster();

  // every material in a layer, to dim the unselected ones
  const mats = layers.map((g) => {
    const set = new Set();
    g.traverse((o) => { if (o.material && o.material.userData && 'base' in o.material.userData) set.add(o.material); });
    return [...set];
  });
  // line materials keep their own base opacity on the object
  const lines = layers.map((g) => {
    const out = [];
    g.traverse((o) => { if (o.isLineSegments) out.push(o); });
    return out;
  });

  let selected = 1;
  const dim = [1, 1, 1];
  const lift = [0, 0, 0];
  let px = 0;
  let py = 0;
  let tx = 0;
  let ty = 0;
  let width = 1;
  let height = 1;

  function resize() {
    width = canvas.clientWidth || 1;
    height = canvas.clientHeight || 1;
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    // keep the whole stack in frame: back off on narrow canvases
    const r = camera.aspect < 1 ? 12.6 / camera.aspect ** 0.55 : 12.6;
    camera.userData.r = r;
    camera.updateProjectionMatrix();
  }

  function placeCamera() {
    const r = camera.userData.r || 12.6;
    const az = Math.PI / 4 + px * 0.22;
    const el = THREE.MathUtils.degToRad(25 + py * 4);
    camera.position.set(Math.sin(az) * Math.cos(el) * r, Math.sin(el) * r, Math.cos(az) * Math.cos(el) * r);
    camera.lookAt(0, -0.05, 0);
  }

  let time = 0;
  function update(dt) {
    time += dt;
    px = damp(px, tx, 3, dt);
    py = damp(py, ty, 3, dt);
    if (!reducedMotion) stack.rotation.y = Math.sin(time * 0.22) * 0.05;
    placeCamera();

    for (let i = 0; i < 3; i++) {
      lift[i] = damp(lift[i], i === selected ? LIFT : 0, 6, dt);
      dim[i] = damp(dim[i], i === selected ? 1 : 0.5, 6, dt);
      layers[i].position.y = layers[i].userData.y + lift[i];
      for (const m of mats[i]) m.opacity = m.userData.base * dim[i];
      for (const l of lines[i]) l.material.opacity = l.userData.base * dim[i];
    }

    // status lights: most steady, a few blinking
    for (let i = 0; i < lightSeed.length; i++) {
      const s = lightSeed[i];
      const on = s > 0.82 ? (fract(time * (0.6 + s) + s * 7) > 0.5 ? 1 : 0.35) : 0.55 + s * 0.45;
      lights.setColorAt(i, tmp.copy(COL.blue).multiplyScalar(on));
    }
    lights.instanceColor.needsUpdate = true;

    // signals: base blocks -> layer -> outcomes
    const y0 = Y[2] + lift[2] + T / 2 + TILE_H;
    const y1 = Y[1] + lift[1];
    const y2 = Y[0] + lift[0] - T / 2;
    nodeHeat.fill(0, 0);
    for (let i = 0; i < N; i++) {
      const p = reducedMotion ? sig.phase[i] : fract(sig.phase[i] + time * sig.speed[i]);
      const y = lerp(y0, y2, p);
      pos[i * 3] = sig.x[i];
      pos[i * 3 + 1] = y;
      pos[i * 3 + 2] = sig.z[i];
      const c = y < y1 ? COL.signal : COL.gold;
      col[i * 3] = c.r;
      col[i * 3 + 1] = c.g;
      col[i * 3 + 2] = c.b;
      alpha[i] = Math.min(1, p * 8, (1 - p) * 8) * 0.95;
      // light the nearest node while a signal crosses the layer
      const d = Math.abs(y - y1);
      if (d < 0.25) {
        let best = 0;
        let bd = 1e9;
        for (let k = 0; k < nodeXZ.length; k++) {
          const dx = nodeXZ[k][0] - sig.x[i];
          const dz = nodeXZ[k][1] - sig.z[i];
          const dd = dx * dx + dz * dz;
          if (dd < bd) { bd = dd; best = k; }
        }
        nodeHeat[best] = Math.max(nodeHeat[best], 1 - d / 0.25);
      }
    }
    sigGeo.attributes.position.needsUpdate = true;
    sigGeo.attributes.color.needsUpdate = true;
    sigGeo.attributes.alpha.needsUpdate = true;
    sigMat.uniforms.uDim.value = 0.55 + 0.45 * Math.max(dim[1], 0.6);

    for (let k = 0; k < nodeXZ.length; k++) {
      nodes.setColorAt(k, tmp.copy(COL.gold).lerp(COL.navy, nodeHeat[k]));
    }
    nodes.instanceColor.needsUpdate = true;

    // outcome bars drift towards new targets, the gold one keeps climbing
    if (!reducedMotion) {
      bars.forEach((b, i) => {
        if (Math.random() < dt * 0.6) b.userData.target = i === BARS - 1 ? 0.75 + Math.random() * 0.35 : 0.2 + Math.random() * 0.55;
        b.scale.y = damp(b.scale.y, b.userData.target, 2.2, dt);
      });
    }
  }

  function render() {
    renderer.render(scene, camera);
  }

  return {
    resize,
    update,
    render,
    select(i) { selected = i; },
    setPointer(x, y) { tx = x; ty = y; },
    /** x, y in CSS pixels inside the canvas; returns the layer under the pointer or -1 */
    pick(x, y) {
      ray.setFromCamera(new THREE.Vector2((x / width) * 2 - 1, -(y / height) * 2 + 1), camera);
      const hit = ray.intersectObjects(hits, false)[0];
      return hit ? hit.object.userData.index : -1;
    },
    dispose() {
      scene.traverse((o) => {
        o.geometry?.dispose();
        if (o.material) (Array.isArray(o.material) ? o.material : [o.material]).forEach((m) => m.dispose());
      });
      renderer.dispose();
    },
  };
}
