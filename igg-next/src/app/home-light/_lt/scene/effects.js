import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { screenColor, STORY_EXPOSURE, INK } from './light.js';

/*
 * /home-light: the story's effects, redrawn for a light studio. On a pale ground nothing can glow by adding
 * light (white plus white is still white), so every line, ring and shield here is drawn as ink: steel-blue
 * and slate strokes with normal alpha blending, like a technical drawing on paper. Colours go through
 * screenColor() so they land on screen as the exact hex despite the tone mapping.
 */
const C = (hex) => screenColor(hex, STORY_EXPOSURE);

/* ---------------- Floor + blueprint grid ---------------- */

export function createFloor() {
  const group = new THREE.Group();
  // a matte, pale studio floor (the cove of a photo studio); far away it fades into the fog's grey-blue.
  // Most of its brightness is its own (emissive), so the studio lights can stay low enough to keep the
  // hardware dark; the key still adds a pool of light and soft shadows on top.
  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(120, 120),
    new THREE.MeshStandardMaterial({ color: '#8d969e', roughness: 0.92, metalness: 0, envMapIntensity: 0.2, emissive: C('#e2e8ed'), emissiveIntensity: 0.88 })
  );
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  floor.userData.noBlueprint = true;
  group.add(floor);

  const gridMat = new THREE.ShaderMaterial({
    uniforms: {
      uGrid: { value: 0 },
      uScan: { value: 0 },
      uRing: { value: 0 },
      uCenter: { value: new THREE.Vector2(-0.9, -0.2) },
      uColor: { value: C(INK.line) },
      uGold: { value: C(INK.accent) },
      uTime: { value: 0 },
    },
    vertexShader: /* glsl */ `
      varying vec3 vPos;
      void main() {
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vPos = wp.xyz;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uGrid, uScan, uRing, uTime;
      uniform vec2 uCenter;
      uniform vec3 uColor, uGold;
      varying vec3 vPos;
      float gridLine(vec2 p, float spacing, float width) {
        vec2 q = p / spacing;
        vec2 g = abs(fract(q - 0.5) - 0.5) / fwidth(q);
        float l = min(g.x, g.y);
        return 1.0 - min(l / width, 1.0);
      }
      void main() {
        vec2 p = vPos.xz;
        float d = length(p - uCenter);
        float minor = gridLine(p, 0.25, 1.0);
        float major = gridLine(p, 1.0, 1.4);
        float fade = 1.0 - smoothstep(3.5, 13.0, d);
        float inside = 1.0 - smoothstep(uScan - 0.6, uScan, d);
        float g = (minor * 0.12 + major * 0.42) * inside * fade * uGrid;
        // /home-light: the scan ring is a crisp 2px ink line (a soft glow band reads as blur on a light floor)
        float dw = fwidth(d);
        float ring = (1.0 - smoothstep(dw * 0.8, dw * 2.0, abs(d - uScan))) * uRing * fade;
        float trail = 0.0;
        float accent = clamp((ring + trail) / max(g + ring + trail, 1e-4), 0.0, 1.0);
        float a = clamp(g + ring * 0.9 + trail, 0.0, 0.95);
        gl_FragColor = vec4(mix(uColor, uGold, accent), a);
      }
    `,
    transparent: true,
    depthWrite: false,
    extensions: { derivatives: true },
  });
  const grid = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), gridMat);
  grid.rotation.x = -Math.PI / 2;
  grid.position.y = 0.002;
  grid.renderOrder = 1;
  grid.userData.noBlueprint = true;
  group.add(grid);
  return { group, floor, gridMat };
}

/* ---------------- Footprint markings (ground truth) ---------------- */

export function createFootprints() {
  const pts = [];
  const dash = (a, b, len = 0.08, gap = 0.05) => {
    const d = new THREE.Vector3().subVectors(b, a);
    const L = d.length();
    d.normalize();
    for (let s = 0; s < L; s += len + gap) {
      const e = Math.min(L, s + len);
      pts.push(a.clone().addScaledVector(d, s), a.clone().addScaledVector(d, e));
    }
  };
  const rect = (cx, cz, w, d, ry = 0) => {
    const c = [[-w / 2, -d / 2], [w / 2, -d / 2], [w / 2, d / 2], [-w / 2, d / 2]].map(([x, z]) => {
      const v = new THREE.Vector3(x, 0, z).applyAxisAngle(new THREE.Vector3(0, 1, 0), ry);
      return v.add(new THREE.Vector3(cx, 0.004, cz));
    });
    for (let i = 0; i < 4; i++) dash(c[i], c[(i + 1) % 4]);
    // corner ticks
    c.forEach((p) => {
      pts.push(p.clone().add(new THREE.Vector3(-0.06, 0, 0)), p.clone().add(new THREE.Vector3(0.06, 0, 0)));
      pts.push(p.clone().add(new THREE.Vector3(0, 0, -0.06)), p.clone().add(new THREE.Vector3(0, 0, 0.06)));
    });
  };
  const circle = (cx, cz, r) => {
    const n = 40;
    for (let i = 0; i < n; i += 2) {
      const a0 = (i / n) * Math.PI * 2, a1 = ((i + 1) / n) * Math.PI * 2;
      pts.push(new THREE.Vector3(cx + Math.cos(a0) * r, 0.004, cz + Math.sin(a0) * r), new THREE.Vector3(cx + Math.cos(a1) * r, 0.004, cz + Math.sin(a1) * r));
    }
  };
  rect(-2.25, -0.55, 0.6, 1.0); // rack
  rect(-2.25, 0.25, 0.6, 0.6); // rack door swing clearance
  rect(0, 0, 1.7, 0.8); // desk
  circle(-0.28, 0.98, 0.34); // chair
  rect(-0.55, -0.62, 0.16, 0.16); // floor box
  // dimension line along the desk
  dash(new THREE.Vector3(-0.85, 0.004, 0.55), new THREE.Vector3(0.85, 0.004, 0.55), 0.03, 0.0);
  [-0.85, 0.85].forEach((x) => pts.push(new THREE.Vector3(x, 0.004, 0.5), new THREE.Vector3(x, 0.004, 0.6)));
  // cable path markers
  const path = [[-6.4, 1.7], [-3.9, 0.55], [-2.95, -0.35], [-2.75, -1.0]];
  for (let i = 0; i < path.length - 1; i++) dash(new THREE.Vector3(path[i][0], 0.004, path[i][1]), new THREE.Vector3(path[i + 1][0], 0.004, path[i + 1][1]), 0.05, 0.08);

  const geo = new THREE.BufferGeometry().setFromPoints(pts);
  // marking tape on the studio floor: the accent blue
  const mat = new THREE.LineBasicMaterial({ color: C(INK.line), transparent: true, opacity: 0.9, depthWrite: false });
  const lines = new THREE.LineSegments(geo, mat);
  lines.userData.noBlueprint = true;
  lines.userData.count = pts.length;
  geo.setDrawRange(0, 0);
  return lines;
}

/* ---------------- Blueprint edges ---------------- */

export function buildBlueprint(object, color) {
  object.updateMatrixWorld(true);
  const positions = [];
  const v = new THREE.Vector3();
  object.traverse((o) => {
    if (!o.isMesh || o.isInstancedMesh || o.userData.noBlueprint) return;
    if (o.parent && o.parent.userData.noBlueprint) return;
    const src = o.geometry.userData.proxy || o.geometry;
    const eg = new THREE.EdgesGeometry(src, 28);
    const arr = eg.attributes.position.array;
    for (let i = 0; i < arr.length; i += 3) {
      v.set(arr[i], arr[i + 1], arr[i + 2]).applyMatrix4(o.matrixWorld);
      positions.push(v.x, v.y, v.z);
    }
    eg.dispose();
  });
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  // ink line-work: a drafted drawing, not a hologram
  const mat = new THREE.LineBasicMaterial({ color, transparent: true, opacity: 0, depthWrite: false });
  const lines = new THREE.LineSegments(geo, mat);
  lines.userData.count = positions.length / 3;
  lines.renderOrder = 3;
  geo.setDrawRange(0, 0);
  return lines;
}

/* ---------------- The seed / core orb ---------------- */

const fresnelVert = /* glsl */ `
  varying vec3 vN; varying vec3 vV;
  void main() {
    vec4 wp = modelMatrix * vec4(position, 1.0);
    vN = normalize(mat3(modelMatrix) * normal);
    vV = normalize(cameraPosition - wp.xyz);
    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`;

export function createOrb() {
  const group = new THREE.Group();
  // a lit core inside a glass shell: the core still glows (it clears the bloom threshold), and the shell's
  // steel-blue rim draws its outline against the pale studio
  const core = new THREE.Mesh(
    new THREE.SphereGeometry(0.13, 64, 32),
    // /home-light: a dark glossy steel sphere (a glowing white core blooms into a blur on a light ground)
    new THREE.MeshStandardMaterial({ color: '#2c5e88', emissive: '#16334d', emissiveIntensity: 0.6, roughness: 0.2, metalness: 0.75, envMapIntensity: 1.2 })
  );
  const shellMat = new THREE.ShaderMaterial({
    uniforms: { uColor: { value: C(INK.deep) }, uAlpha: { value: 1 } },
    vertexShader: fresnelVert,
    fragmentShader: /* glsl */ `
      uniform vec3 uColor; uniform float uAlpha;
      varying vec3 vN; varying vec3 vV;
      void main() {
        // a fine rim only: a wide fresnel gradient reads as a hazy ball
        float f = pow(1.0 - abs(dot(normalize(vN), normalize(vV))), 4.0);
        gl_FragColor = vec4(uColor, clamp(f * 1.6, 0.0, 0.95) * uAlpha);
      }
    `,
    transparent: true, depthWrite: false,
  });
  const shell = new THREE.Mesh(new THREE.SphereGeometry(0.3, 48, 24), shellMat);
  group.add(core, shell);

  // orbiting node rings (echo of the IGG mark): graphite nodes, steel-blue rims and orbits
  const rings = new THREE.Group();
  const nodeMat = new THREE.MeshStandardMaterial({ color: '#27333d', roughness: 0.28, metalness: 0.6, envMapIntensity: 1.0 });
  const rimMat = new THREE.MeshBasicMaterial({ color: C(INK.accent) });
  [[0.52, 6, 0.035, 0.3], [0.82, 5, 0.055, -0.5]].forEach(([r, n, s, tilt], ri) => {
    const ring = new THREE.Group();
    ring.rotation.x = Math.PI / 2 + tilt;
    const line = new THREE.Mesh(new THREE.TorusGeometry(r, 0.0024, 8, 160), new THREE.MeshBasicMaterial({ color: C(INK.line), transparent: true, opacity: 0.75 }));
    ring.add(line);
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 + ri;
      const node = new THREE.Mesh(new THREE.SphereGeometry(s, 24, 16), nodeMat);
      node.position.set(Math.cos(a) * r, Math.sin(a) * r, 0);
      const rim = new THREE.Mesh(new THREE.TorusGeometry(s * 1.05, s * 0.12, 8, 32), rimMat);
      rim.position.copy(node.position);
      ring.add(node, rim);
    }
    ring.userData.speed = ri ? -0.25 : 0.4;
    rings.add(ring);
  });
  group.add(rings);

  const light = new THREE.PointLight('#9cc6ea', 6, 7, 2);
  group.add(light);
  group.traverse((o) => (o.userData.noBlueprint = true));
  return { group, core, shell, shellMat, rings, light };
}

/* ---------------- Security shield (hex dome) ---------------- */

export function createShield(center, radius = 4.6) {
  const mat = new THREE.ShaderMaterial({
    uniforms: {
      uReveal: { value: -1 },
      uOpacity: { value: 0 },
      uTime: { value: 0 },
      uRadius: { value: radius },
      uColor: { value: C(INK.line) },
      uGold: { value: C(INK.accent) },
    },
    vertexShader: /* glsl */ `
      varying vec3 vN; varying vec3 vV; varying vec3 vLocal;
      void main() {
        vLocal = position;
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vN = normalize(mat3(modelMatrix) * normal);
        vV = normalize(cameraPosition - wp.xyz);
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uReveal, uOpacity, uTime, uRadius;
      uniform vec3 uColor, uGold;
      varying vec3 vN; varying vec3 vV; varying vec3 vLocal;
      float hexDist(vec2 p) {
        p = abs(p);
        return max(dot(p, normalize(vec2(1.0, 1.7320508))), p.x);
      }
      vec4 hexCoords(vec2 uv) {
        vec2 r = vec2(1.0, 1.7320508);
        vec2 h = r * 0.5;
        vec2 a = mod(uv, r) - h;
        vec2 b = mod(uv - h, r) - h;
        vec2 gv = dot(a, a) < dot(b, b) ? a : b;
        return vec4(gv, uv - gv);
      }
      void main() {
        float lon = atan(vLocal.z, vLocal.x);
        float lat = vLocal.y / uRadius;
        vec2 uv = vec2(lon * 15.0, lat * 19.0);
        vec4 hc = hexCoords(uv);
        float hd = hexDist(hc.xy);
        float hw = fwidth(hd);
        float edge = smoothstep(0.465 - hw, 0.5, hd) * (1.0 - smoothstep(0.08, 0.25, hw));
        float h = (vLocal.y / uRadius);
        float front = uReveal;
        float vis = 1.0 - smoothstep(front - 0.02, front, h);
        float band = exp(-pow((h - front) * 30.0, 2.0)) * 0.6;
        float ph = fract(sin(dot(hc.zw, vec2(12.9898, 78.233))) * 43758.5453 + uTime * 0.15);
        float cellFlicker = smoothstep(0.84, 0.92, ph) * (1.0 - smoothstep(0.95, 1.0, ph));
        float fres = pow(1.0 - abs(dot(normalize(vN), normalize(vV))), 3.5);
        // glass with etched hex lines: a faint tint in every cell, the edges and the rim darker
        float a = (edge * 0.8 + fres * 0.4 + cellFlicker * 0.08) * vis * uOpacity
          + band * step(0.0, front) * (1.0 - step(1.0, front)) * 0.9;
        vec3 col = mix(uColor, uGold, clamp(band * 1.6 + cellFlicker * 0.6, 0.0, 1.0));
        gl_FragColor = vec4(col, clamp(a, 0.0, 0.85));
      }
    `,
    transparent: true, depthWrite: false, side: THREE.DoubleSide,
  });
  const dome = new THREE.Mesh(new THREE.SphereGeometry(radius, 96, 48, 0, Math.PI * 2, 0, Math.PI / 2), mat);
  dome.position.copy(center);
  dome.renderOrder = 4;
  dome.userData.noBlueprint = true;
  dome.visible = false;
  // ground ring of the dome
  const ringMat = new THREE.MeshBasicMaterial({ color: C(INK.accent), transparent: true, opacity: 0, depthWrite: false });
  const ring = new THREE.Mesh(new THREE.RingGeometry(radius - 0.012, radius + 0.012, 256), ringMat);
  ring.rotation.x = -Math.PI / 2;
  ring.position.set(center.x, 0.006, center.z);
  return { dome, mat, ring, ringMat };
}

/* ---------------- AI intelligence layer ---------------- */

export function createIntelligenceLayer(center) {
  const group = new THREE.Group();
  group.position.copy(center);

  const discMat = new THREE.ShaderMaterial({
    uniforms: { uTime: { value: 0 }, uOpacity: { value: 0 }, uGold: { value: C(INK.accent) }, uGreen: { value: C(INK.mist) } },
    vertexShader: /* glsl */ `varying vec2 vP; void main(){ vP = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
    fragmentShader: /* glsl */ `
      uniform float uTime, uOpacity; uniform vec3 uGold, uGreen; varying vec2 vP;
      void main(){
        float r = length(vP) / 2.1;
        float ang = atan(vP.y, vP.x);
        float rr = r * 9.0;
        float rd = abs(fract(rr + 0.5) - 0.5);
        float aa = fwidth(rr);
        float rings = (1.0 - smoothstep(0.012, 0.012 + aa, rd)) * 0.35 * min(1.0, 0.024 / (0.024 + aa));
        float sweep = pow(max(0.0, cos(ang - uTime * 0.6)), 60.0) * (1.0 - r) * 0.45;
        float body = (1.0 - smoothstep(0.0, 1.0, r)) * 0.035;
        float edge = smoothstep(0.96, 1.0, r) * (1.0 - smoothstep(1.0, 1.02, r));
        float a = (body + rings + sweep + edge * 0.9) * uOpacity * (1.0 - step(1.02, r));
        float accent = clamp((sweep + edge) / max(body + rings + sweep + edge, 1e-4), 0.0, 1.0);
        gl_FragColor = vec4(mix(uGreen, uGold, accent), clamp(a, 0.0, 0.9));
      }
    `,
    transparent: true, depthWrite: false, side: THREE.DoubleSide,
  });
  const disc = new THREE.Mesh(new THREE.CircleGeometry(2.15, 128), discMat);
  disc.rotation.x = -Math.PI / 2;
  group.add(disc);

  // constellation (IGG mark inspired): core + 6 inner + 5 outer nodes
  const nodes = [new THREE.Vector3(0, 0, 0)];
  for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2 + 0.3; nodes.push(new THREE.Vector3(Math.cos(a) * 0.75, 0.02, Math.sin(a) * 0.75)); }
  for (let i = 0; i < 5; i++) { const a = (i / 5) * Math.PI * 2 + 0.9; nodes.push(new THREE.Vector3(Math.cos(a) * 1.5, -0.02, Math.sin(a) * 1.5)); }
  const nodeGeo = new THREE.SphereGeometry(1, 32, 16);
  const nodeMat = new THREE.MeshStandardMaterial({ color: '#27333d', roughness: 0.28, metalness: 0.6, envMapIntensity: 1.0 });
  const rimMat = new THREE.MeshBasicMaterial({ color: C(INK.accent), transparent: true, opacity: 1 });
  const nodeMeshes = [];
  nodes.forEach((p, i) => {
    if (i === 0) return;
    const s = i <= 6 ? 0.07 : 0.12;
    const n = new THREE.Mesh(nodeGeo, nodeMat);
    n.scale.setScalar(s);
    n.position.copy(p);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(1.08, 0.15, 8, 40), rimMat);
    rim.rotation.x = Math.PI / 2;
    n.add(rim);
    n.userData.delay = i / nodes.length;
    n.userData.baseY = p.y;
    group.add(n);
    nodeMeshes.push(n);
  });
  // links: slim tubes (a 1px line can't be antialiased without MSAA and crawls as the layer turns)
  const linkGeos = [];
  const curveSeg = (a, b, lift) => {
    const mid = a.clone().add(b).multiplyScalar(0.5);
    mid.y += lift;
    const c = new THREE.QuadraticBezierCurve3(a, mid, b);
    linkGeos.push(new THREE.TubeGeometry(c, 20, 0.0045, 3, false));
  };
  for (let i = 1; i <= 6; i++) curveSeg(nodes[0], nodes[i], 0.05);
  for (let i = 1; i <= 6; i++) curveSeg(nodes[i], nodes[7 + (i % 5)], 0.12);
  for (let i = 7; i < 12; i++) curveSeg(nodes[i], nodes[7 + ((i - 6) % 5)], -0.06);
  const linkGeo = mergeGeometries(linkGeos);
  linkGeos.forEach((g) => g.dispose());
  const linkMat = new THREE.MeshBasicMaterial({ color: C(INK.deep), transparent: true, opacity: 0.85, depthWrite: false });
  const links = new THREE.Mesh(linkGeo, linkMat);
  links.userData.count = linkGeo.index.count;
  linkGeo.setDrawRange(0, 0);
  group.add(links);

  // outer ring
  const ringMat = new THREE.MeshBasicMaterial({ color: C(INK.accent), transparent: true, opacity: 0 });
  const ring = new THREE.Mesh(new THREE.TorusGeometry(2.15, 0.012, 8, 256), ringMat);
  ring.rotation.x = Math.PI / 2;
  group.add(ring);

  group.traverse((o) => (o.userData.noBlueprint = true));
  return { group, discMat, nodeMeshes, links, linkMat, ringMat, ring, rimMat };
}

/* ---------------- Dust motes ---------------- */

// fine motes in the studio air: slate specks, barely there, for depth
export function createDust(count = 520) {
  const pos = new Float32Array(count * 3);
  const seed = new Float32Array(count);
  for (let i = 0; i < count; i++) {
    pos[i * 3] = -7 + Math.random() * 12;
    pos[i * 3 + 1] = Math.random() * 5;
    pos[i * 3 + 2] = -6 + Math.random() * 11;
    seed[i] = Math.random();
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('aSeed', new THREE.BufferAttribute(seed, 1));
  const mat = new THREE.ShaderMaterial({
    uniforms: { uTime: { value: 0 }, uOpacity: { value: 0.3 }, uPixel: { value: 1 }, uColor: { value: C(INK.slate) } },
    vertexShader: /* glsl */ `
      uniform float uTime, uPixel; attribute float aSeed; varying float vA;
      void main(){
        vec3 p = position;
        p.y = mod(p.y + uTime * (0.03 + aSeed * 0.05), 5.0);
        p.x += sin(uTime * 0.2 + aSeed * 40.0) * 0.15;
        p.z += cos(uTime * 0.17 + aSeed * 30.0) * 0.15;
        vec4 mv = modelViewMatrix * vec4(p, 1.0);
        gl_PointSize = (1.5 + aSeed * 2.5) * uPixel * (3.0 / -mv.z);
        vA = 0.25 + aSeed * 0.75;
        gl_Position = projectionMatrix * mv;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uOpacity; uniform vec3 uColor; varying float vA;
      void main(){
        float d = length(gl_PointCoord - 0.5);
        float a = smoothstep(0.5, 0.1, d) * vA * uOpacity;
        gl_FragColor = vec4(uColor, a);
      }
    `,
    transparent: true, depthWrite: false,
  });
  const points = new THREE.Points(geo, mat);
  points.userData.noBlueprint = true;
  points.frustumCulled = false;
  return { points, mat };
}
