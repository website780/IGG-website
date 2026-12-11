import * as THREE from 'three';
import { Reflector } from 'three/addons/objects/Reflector.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { createStudioEnvironment } from '../materials.js';
import { LensGrain } from '../post.js';
import { screenColor, HALL_EXPOSURE, INK } from '../light.js';
import { clamp, ease, lerp, range } from '../timeline.js';
import { glowTexture, rng } from '../heroTextures.js';
import { EXTENT, rosetteOutline } from '@/lib/rosette';
import { coreTextures, FRONT_U, rackTextures, RACK_GRID } from './hallTextures.js';

/*
 * The IGG data hall: a scroll-driven walk down a cold aisle to the intelligence core.
 *
 * Chapters (p is progress through the pinned section, 0..1):
 *   intro    0.00-0.16  the hall, one rack already failing in red
 *   heal     0.16-0.38  a purple scan line sweeps the hall; the failing rack turns green
 *   secure   0.38-0.60  a hex firewall across the cross aisle stops incoming threats
 *   cloud    0.60-0.80  data streams rise from the racks into the ceiling
 *   core     0.80-1.00  the IGG mark over its plinth, under a beam of light
 *
 * Everything is procedural (no model or image files). Racks are one instanced mesh whose LEDs
 * blink in the shader; the wet floor is a half-resolution planar reflection blurred into vertical
 * streaks; threats, dust and data are GPU points or additive strips.
 *
 * /home-light: the same walk through a light hall. The racks, trays and core are the dark ones of the
 * original, reflecting the original dark studio so they stay crisp graphite; the room around them is
 * light: a pale resin floor that mixes its reflection in rather than adding it, and the grey-blue
 * beyond. Lines that cross the light ground are drawn as ink (normal alpha blending), lines on dark
 * hardware still glow. Colours go through screenColor() so they land on screen as the exact hex.
 */

const V = (x, y, z) => new THREE.Vector3(x, y, z);
const fract = (x) => x - Math.floor(x);
const S = (hex) => screenColor(hex, HALL_EXPOSURE);
const vec3 = (c) => `vec3(${c.r.toFixed(4)}, ${c.g.toFixed(4)}, ${c.b.toFixed(4)})`;
const BG = S('#e6ecf1'); // the Redington grey-blue, exactly, so the canvas meets the page with no seam
const ACCENT = S(INK.accent);
const SLATE = S(INK.slate);
const LINE = S(INK.line);
const MIST = S(INK.mist);

/* ---------- layout (metres) ---------- */
const RACK = { w: 0.6, h: 2.1, d: 1.1, pitch: 0.62 };
const ROW_X = 1.75; // inner rows, fronts facing a 2.4 m cold aisle
const OUTER_X = 4.05; // the next rows, back to back across a 1.2 m hot aisle
const PER_SEG = 12;
const SEGS = 3;
const GAP = 1.4; // cross aisles
const Z0 = 1.2;
const SEG_LEN = PER_SEG * RACK.pitch + GAP;
const rackZ = (seg, i) => Z0 - seg * SEG_LEN - (i + 0.5) * RACK.pitch;
const FAULT = { x: -ROW_X, z: rackZ(0, 10) };
const WALL_Z = Z0 - PER_SEG * RACK.pitch - GAP / 2 - SEG_LEN; // the second cross aisle
const WALL = { w: 10, h: 3.8 };
const ROW_END = rackZ(SEGS - 1, PER_SEG - 1) - RACK.pitch / 2;
const CORE_Z = -28.5;
const BEAM_H = 6.4;
// objects on this layer are drawn by the camera but not by the floor reflection (small or
// fast-moving things nobody would miss in a blurred reflection)
const NO_REFLECT = 1;
const noReflect = (o) => { o.layers.set(NO_REFLECT); return o; };

// Camera keys: [progress, position, target]. Each segment eases in and out, so the camera
// settles on every chapter.
const KEYS = [
  [0.0, V(0, 1.62, 5.6), V(0, 1.4, -10)],
  [0.2, V(0.55, 1.45, FAULT.z + 4.1), V(FAULT.x + 0.55, 1.15, FAULT.z - 0.2)],
  [0.31, V(0.15, 1.55, FAULT.z + 2.4), V(-0.2, 1.3, -16)],
  [0.47, V(-0.3, 1.5, WALL_Z + 6.2), V(0.45, 1.75, WALL_Z)],
  [0.68, V(0.15, 1.25, WALL_Z - 2.3), V(0, 3.1, WALL_Z - 7)],
  [0.86, V(0, 1.5, CORE_Z + 6.3), V(0, 1.7, CORE_Z)],
  [1.0, V(0, 1.42, CORE_Z + 4.1), V(0, 1.95, CORE_Z)],
];

/* ---------- shared GLSL ---------- */
const NOISE = /* glsl */ `
float hh(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float vnoise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hh(i), hh(i + vec2(1.0, 0.0)), u.x), mix(hh(i + vec2(0.0, 1.0)), hh(i + vec2(1.0)), u.x), u.y);
}
`;

// a plain vertex shader for additive strips and panels: world position, uv, fog
const STRIP_VERT = /* glsl */ `
varying vec3 vW;
varying vec2 vUv;
varying vec2 vLocal;
#include <fog_pars_vertex>
void main() {
  vUv = uv;
  vLocal = position.xy;
  vec4 wp = vec4(position, 1.0);
  #ifdef USE_INSTANCING
  wp = instanceMatrix * wp;
  #endif
  wp = modelMatrix * wp;
  vW = wp.xyz;
  vec4 mvPosition = viewMatrix * wp;
  gl_Position = projectionMatrix * mvPosition;
  #include <fog_vertex>
}
`;

const additive = (uniforms, fragmentShader, extra = {}) =>
  new THREE.ShaderMaterial({
    uniforms: THREE.UniformsUtils.merge([THREE.UniformsLib.fog, uniforms]),
    vertexShader: STRIP_VERT,
    fragmentShader,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    fog: true,
    ...extra,
  });
// the light hall's strokes: the same strips drawn in ink with normal alpha blending
const ink = (uniforms, fragmentShader, extra = {}) => additive(uniforms, fragmentShader, { blending: THREE.NormalBlending, ...extra });

/* ---------- the wet floor ---------- */
const FloorShader = {
  name: 'IGGHallFloor',
  uniforms: THREE.UniformsUtils.merge([
    THREE.UniformsLib.fog,
    {
      color: { value: null },
      tDiffuse: { value: null },
      textureMatrix: { value: null },
      uScanZ: { value: 99 },
      uScan: { value: 0 },
      uCoreGlow: { value: 0.5 },
      uFaultGlow: { value: 1 },
      uFaultPos: { value: new THREE.Vector2(FAULT.x + RACK.d / 2, FAULT.z) },
      uCorePos: { value: new THREE.Vector2(0, CORE_Z) },
    },
  ]),
  vertexShader: /* glsl */ `
    uniform mat4 textureMatrix;
    varying vec4 vUv;
    varying vec3 vW;
    #include <fog_pars_vertex>
    void main() {
      vUv = textureMatrix * vec4(position, 1.0);
      vec4 wp = modelMatrix * vec4(position, 1.0);
      vW = wp.xyz;
      vec4 mvPosition = viewMatrix * wp;
      gl_Position = projectionMatrix * mvPosition;
      #include <fog_vertex>
    }
  `,
  fragmentShader: /* glsl */ `
    uniform vec3 color;
    uniform sampler2D tDiffuse;
    uniform float uScanZ, uScan, uCoreGlow, uFaultGlow;
    uniform vec2 uFaultPos, uCorePos;
    varying vec4 vUv;
    varying vec3 vW;
    #include <fog_pars_fragment>
    ${NOISE}
    void main() {
      vec2 xz = vW.xz;
      // 600 mm raised-floor tiles with dark grout
      vec2 tc = xz / 0.6;
      vec2 tile = floor(tc);
      vec2 g = abs(fract(tc) - 0.5);
      vec2 fw = fwidth(tc);
      vec2 gr = smoothstep(vec2(0.488) - fw * 1.2, vec2(0.488), g);
      float grout = max(gr.x, gr.y);
      float th = hh(tile);
      // wet patches reflect sharper and stronger than the dry, scuffed tiles
      float wet = smoothstep(0.35, 0.72, vnoise(xz * 0.32 + 3.0) * 0.65 + vnoise(xz * 0.9 - 1.3) * 0.35);
      float rough = mix(0.75, 0.12, wet) * (0.75 + 0.5 * th);
      // perforated tiles down the middle of the cold aisle; the holes fade out before they alias
      float perfTile = step(-1.0, tile.x) * step(tile.x, 0.0) * step(0.5, mod(tile.y, 2.0));
      vec2 hc = fract(tc * 9.0) - 0.5;
      float hfw = max(fw.x, fw.y) * 9.0;
      float hole = (1.0 - smoothstep(0.22, 0.22 + hfw, length(hc))) * (1.0 - smoothstep(0.25, 0.6, hfw));
      float perf = perfTile * mix(hole, 0.35, smoothstep(0.25, 0.6, hfw));

      vec2 uv = vUv.xy / vUv.w;
      uv += (vec2(vnoise(xz * 7.0), vnoise(xz * 7.0 + 11.0)) - 0.5) * 0.006 * (1.0 - wet * 0.7);
      // streaks: the reflection smears along the view direction, as it does on a wet floor
      vec3 refl = vec3(0.0);
      float wsum = 0.0;
      float len = rough * 0.04; // shorter streaks than the dark hall: crisper on a light floor
      for (int i = 0; i < 7; i++) {
        float f = float(i) / 6.0 - 0.5;
        float w = 1.0 - abs(f) * 1.3;
        refl += texture2D(tDiffuse, uv + vec2(f * len * 0.06, f * len)).rgb * w;
        wsum += w;
      }
      refl /= wsum;

      vec3 V = normalize(cameraPosition - vW);
      float fres = 0.04 + 0.96 * pow(1.0 - clamp(V.y, 0.0, 1.0), 5.0);
      // a pale resin floor: its own colour mixed (not added) with the reflection, so it stays light
      float amt = mix(0.1, 0.55, fres) * mix(0.5, 1.0, wet) * (1.0 - grout * 0.85) * (1.0 - perf * 0.8);
      vec3 base = ${vec3(S('#d5dee6'))} * (0.94 + 0.12 * th) * (1.0 - grout * 0.28) * (1.0 - perf * 0.3);
      vec3 col = mix(base, refl * color, amt);

      // the core's light pool tints the floor steel blue; the failing rack spills red
      float dc = length(xz - uCorePos);
      float pool = uCoreGlow * (exp(-dc * dc * 0.7) * 0.55 + exp(-dc * 0.8) * 0.05) * (1.0 - grout * 0.5);
      col = mix(col, ${vec3(S('#a9c6de'))}, clamp(pool * 0.7, 0.0, 0.6));
      float df = length(xz - uFaultPos);
      col = mix(col, ${vec3(S('#e0533a'))}, clamp(uFaultGlow * exp(-df * df * 1.2) * 0.3, 0.0, 0.4));
      // the scan line, drawn in the accent
      col = mix(col, ${vec3(ACCENT)}, clamp(exp(-pow((vW.z - uScanZ) / 0.05, 2.0)) * uScan * 1.2, 0.0, 0.9));

      gl_FragColor = vec4(col, 1.0);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
      #include <fog_fragment>
    }
  `,
};

/* ---------- the IGG mark: the rosette from the centre of the logo (lib/rosette.ts), cast in purple metal ---------- */
function createMark() {
  const { outer, holes } = rosetteOutline();
  const v2 = (pts) => pts.map(([x, y]) => new THREE.Vector2(x, y));
  const shape = new THREE.Shape(v2(outer));
  shape.holes = holes.map((h) => new THREE.Path(v2(h)));
  // the bevel is cut inward (bevelOffset = -bevelSize) so the face keeps the logo's line width
  const geo = new THREE.ExtrudeGeometry(shape, { depth: 9, curveSegments: 1, bevelEnabled: true, bevelThickness: 2.4, bevelSize: 1.8, bevelOffset: -1.8, bevelSegments: 2 });
  geo.translate(0, 0, -4.5);
  // deep steel-blue anodised metal: dark enough to stand out against the white hall
  const metal = new THREE.MeshStandardMaterial({ color: '#4a82b0', metalness: 0.9, roughness: 0.3, emissive: '#1d3a52', emissiveIntensity: 0.4, envMapIntensity: 1.1 });
  const group = new THREE.Group();
  group.add(new THREE.Mesh(geo, metal));
  return group;
}

export class DataHall {
  constructor(canvas, { mobile = false, reducedMotion = false } = {}) {
    this.canvas = canvas;
    this.mobile = mobile;
    this.reducedMotion = reducedMotion;
    this.pointer = new THREE.Vector2();
    this.pointerS = new THREE.Vector2();
    this.target = new THREE.Vector3();
    this.reflScale = mobile ? 0.33 : 0.42;
    // bloom runs at this fraction of the canvas (its first level is half of that again)
    this.bloomScale = 0.5;

    const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance', alpha: false });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = HALL_EXPOSURE;
    renderer.setClearColor(BG);
    this.dpr = Math.min(window.devicePixelRatio || 1, mobile ? 1 : 1.5);
    renderer.setPixelRatio(this.dpr);
    this.renderer = renderer;
    const aniso = Math.min(8, renderer.capabilities.getMaxAnisotropy());

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(BG);
    // thinner than the dark hall's haze, so the far racks stay defined instead of greying out
    // /home-light: linear fog that starts past the near racks. The fog colour is near-white, so even a few
    // per cent of it lifts the black racks to a washed grey; up close they stay black, and only the far end
    // of the aisle recedes into the light.
    scene.fog = new THREE.Fog(BG, 14, 62);
    this.scene = scene;
    const pmrem = new THREE.PMREMGenerator(renderer);
    scene.environment = pmrem.fromScene(createStudioEnvironment(), 0.02).texture;
    pmrem.dispose();

    this.camera = new THREE.PerspectiveCamera(50, 1, 0.05, 60);
    this.camera.layers.enable(NO_REFLECT);
    this.posCurve = new THREE.CatmullRomCurve3(KEYS.map((k) => k[1]), false, 'centripetal');
    this.tgtCurve = new THREE.CatmullRomCurve3(KEYS.map((k) => k[2]), false, 'centripetal');

    // uniforms shared across materials
    this.u = {
      uTime: { value: 0 },
      uHeal: { value: 0 },
      uFlash: { value: 0 },
      uScanZ: { value: 99 },
      uScan: { value: 0 },
    };
    this.pointSize = []; // uPixel uniforms of every Points material (set on resize)

    this.buildLights();
    this.buildRacks(aniso);
    this.buildFloor();
    this.buildDressing();
    this.buildFirewall();
    this.buildCloud();
    this.buildCore(aniso);
    this.buildPost();
    this.resize();
  }

  buildLights() {
    const s = this.scene;
    // white light from above and a soft bounce off the pale floor; low enough to keep the racks dark
    s.add(new THREE.HemisphereLight('#ffffff', '#c3ccd4', 0.6));
    // a light that walks with the camera, so the nearest rack fronts read
    this.camLight = new THREE.PointLight('#ffffff', 7, 9, 2);
    s.add(this.camLight);
    // red spill from the failing rack
    this.faultLight = new THREE.PointLight('#ff2a12', 0, 4.5, 2);
    this.faultLight.position.set(FAULT.x + 1.0, 1.3, FAULT.z);
    s.add(this.faultLight);
    // the beam over the core
    const spot = new THREE.SpotLight('#ffffff', 90, 0, 0.32, 0.7, 2);
    spot.position.set(0, BEAM_H + 0.2, CORE_Z);
    spot.target.position.set(0, 0, CORE_Z);
    s.add(spot, spot.target);
    this.spot = spot;
  }

  buildRacks(aniso) {
    const { map, emissive } = rackTextures(aniso);
    const geo = new THREE.BoxGeometry(RACK.w, RACK.h, RACK.d);
    // atlas: the front face (+z) takes the left 3/4, every other face the metal strip on the right
    const uv = geo.attributes.uv;
    for (let f = 0; f < 6; f++) {
      for (let v = 0; v < 4; v++) {
        const i = f * 4 + v;
        const u0 = uv.getX(i);
        uv.setX(i, f === 4 ? u0 * FRONT_U : FRONT_U + 0.01 + u0 * (1 - FRONT_U - 0.02));
      }
    }
    geo.translate(0, RACK.h / 2, 0);

    const rows = [
      { x: -ROW_X, ry: Math.PI / 2 },
      { x: ROW_X, ry: -Math.PI / 2 },
      { x: -OUTER_X, ry: -Math.PI / 2 },
      { x: OUTER_X, ry: Math.PI / 2 },
    ];
    const count = rows.length * SEGS * PER_SEG;
    const seeds = new Float32Array(count);
    const faults = new Float32Array(count);
    const mesh = new THREE.InstancedMesh(geo, null, count);
    const m4 = new THREE.Matrix4();
    const q = new THREE.Quaternion();
    const one = V(1, 1, 1);
    const r = rng(5);
    let n = 0;
    rows.forEach((row, ri) => {
      q.setFromAxisAngle(V(0, 1, 0), row.ry);
      for (let seg = 0; seg < SEGS; seg++) {
        for (let i = 0; i < PER_SEG; i++) {
          m4.compose(V(row.x, 0, rackZ(seg, i)), q, one);
          mesh.setMatrixAt(n, m4);
          seeds[n] = r();
          faults[n] = ri === 0 && seg === 0 && i === 10 ? 1 : 0;
          n++;
        }
      }
    });
    geo.setAttribute('aSeed', new THREE.InstancedBufferAttribute(seeds, 1));
    geo.setAttribute('aFault', new THREE.InstancedBufferAttribute(faults, 1));

    const mat = new THREE.MeshStandardMaterial({
      map,
      emissiveMap: emissive,
      emissive: 0xffffff,
      emissiveIntensity: 2.8,
      roughness: 0.42,
      metalness: 0.55,
      envMapIntensity: 0.45,
    });
    const u = this.u;
    mat.onBeforeCompile = (sh) => {
      Object.assign(sh.uniforms, u);
      sh.vertexShader = sh.vertexShader
        .replace(
          '#include <common>',
          `#include <common>
          attribute float aSeed;
          attribute float aFault;
          varying float vSeed;
          varying float vFault;
          varying vec3 vHallW;`,
        )
        .replace(
          '#include <project_vertex>',
          `#include <project_vertex>
          vSeed = aSeed;
          vFault = aFault;
          vec4 hallW = vec4(transformed, 1.0);
          #ifdef USE_INSTANCING
          hallW = instanceMatrix * hallW;
          #endif
          vHallW = (modelMatrix * hallW).xyz;`,
        );
      sh.fragmentShader = sh.fragmentShader
        .replace(
          '#include <common>',
          `#include <common>
          uniform float uTime, uHeal, uFlash, uScanZ, uScan;
          varying float vSeed;
          varying float vFault;
          varying vec3 vHallW;
          ${NOISE}`,
        )
        .replace(
          '#include <map_fragment>',
          `#include <map_fragment>
          float scanB = exp(-pow((vHallW.z - uScanZ) / 0.05, 2.0)) * uScan;`,
        )
        .replace(
          '#include <emissivemap_fragment>',
          `
          vec4 emissiveColor = texture2D(emissiveMap, vEmissiveMapUv);
          // one LED per grid cell, so each gets its own rhythm from its cell index
          vec2 cell = floor(vec2(vEmissiveMapUv.x / ${FRONT_U.toFixed(4)}, vEmissiveMapUv.y) * vec2(${RACK_GRID[0]}.0, ${RACK_GRID[1]}.0));
          float h1 = hh(cell + vSeed * 91.7);
          float h2 = hh(cell.yx * 1.37 + vSeed * 13.1);
          float blink;
          if (h1 < 0.5) blink = 0.7 + 0.3 * sin(uTime * (0.5 + 1.5 * h2) + h1 * 40.0);
          else if (h1 < 0.84) blink = 0.25 + 0.75 * step(0.45, fract(uTime * (1.5 + 6.0 * h2) + h2 * 7.0));
          else blink = step(0.9, fract(uTime * (0.3 + 0.4 * h2) + h2 * 5.0));
          // some racks run lighter loads
          blink *= step(hh(cell * 0.71 + vSeed * 5.1), 0.55 + 0.45 * fract(vSeed * 7.3));
          vec3 led = emissiveColor.rgb * blink;
          float lum = max(max(emissiveColor.r, emissiveColor.g), emissiveColor.b);
          float fault = vFault * (1.0 - uHeal);
          float pulse = 0.55 + 0.45 * sin(uTime * 7.0);
          led = mix(led, vec3(1.0, 0.06, 0.03) * lum * (0.5 + 1.4 * pulse), fault);
          led = mix(led, vec3(0.2, 1.0, 0.5) * lum * 1.5, vFault * uFlash);
          totalEmissiveRadiance *= led;
          float front = step(vEmissiveMapUv.x, ${FRONT_U.toFixed(4)});
          totalEmissiveRadiance += vec3(1.0, 0.05, 0.02) * 0.05 * fault * pulse * front;
          totalEmissiveRadiance += vec3(0.2, 1.0, 0.5) * 0.04 * vFault * uFlash * front;
          // the scan line sweeping the hall
          // the scan line glows across the dark racks as it passes
          totalEmissiveRadiance += vec3(1.023, 1.264, 1.461) * scanB * 2.2;
          `,
        );
    };
    mesh.material = mat;
    mesh.frustumCulled = false;
    this.scene.add(mesh);
    this.racks = mesh;
  }

  buildFloor() {
    const floor = new Reflector(new THREE.PlaneGeometry(14, 44), {
      shader: FloorShader,
      textureWidth: 512,
      textureHeight: 512,
      clipBias: 0.003,
      multisample: 0,
      color: 0xffffff,
    });
    floor.material.fog = true;
    floor.rotation.x = -Math.PI / 2;
    floor.position.set(0, 0, -15);
    this.scene.add(floor);
    this.floor = floor;
    this.floorU = floor.material.uniforms;
  }

  buildDressing() {
    const s = this.scene;
    const len = Z0 - ROW_END + 0.6;
    const midZ = (Z0 + ROW_END) / 2;
    // cable trays over the inner rows
    const trayMat = new THREE.MeshStandardMaterial({ color: '#24272a', metalness: 0.7, roughness: 0.5, envMapIntensity: 0.4 });
    const trayGeo = new THREE.BoxGeometry(0.5, 0.07, len);
    [-1, 1].forEach((side) => {
      const t = new THREE.Mesh(trayGeo, trayMat);
      t.position.set(side * ROW_X, 2.45, midZ);
      s.add(t);
    });

    // data strips: purple packets running toward the core, along the trays and at the foot of the racks
    // the same packets two ways: glowing along the dark trays, in ink on the light floor
    this.dataU = { uTime: this.u.uTime, uAmt: { value: 0.6 }, uColor: { value: ACCENT.clone() } };
    const dataFrag = (out) => /* glsl */ `
      uniform float uTime, uAmt;
      uniform vec3 uColor;
      varying vec3 vW;
      varying vec2 vUv;
      #include <fog_pars_fragment>
      ${NOISE}
      void main() {
        float lane = step(0.0, vW.x) + step(1.0, vW.y) * 2.0;
        float s = vW.z * 1.3 + uTime * 2.4 + lane * 0.37;
        float id = floor(s);
        float f = fract(s);
        float on = step(0.45, hh(vec2(id, lane)));
        float l = 0.08 + 0.25 * hh(vec2(id, 7.0 + lane));
        float dash = smoothstep(0.0, 0.02, f) * (1.0 - smoothstep(l - 0.02, l, f)) * on;
        float edge = smoothstep(0.0, 0.35, vUv.y) * smoothstep(1.0, 0.65, vUv.y);
        ${out}
        #include <fog_fragment>
      }`;
    const dataMat = ink(this.dataU, dataFrag('gl_FragColor = vec4(uColor, clamp((0.1 + dash * 0.9) * edge * uAmt, 0.0, 1.0));'), { side: THREE.DoubleSide });
    dataMat.uniforms.uTime = this.u.uTime;
    dataMat.uniforms.uAmt = this.dataU.uAmt;
    const glowMat = additive({ uTime: { value: 0 }, uAmt: { value: 0 }, uColor: { value: new THREE.Color('#a8cfef') } },
      dataFrag('gl_FragColor = vec4(uColor * (0.07 + dash * 2.8) * edge * uAmt, 1.0);'), { side: THREE.DoubleSide });
    glowMat.uniforms.uTime = this.u.uTime;
    glowMat.uniforms.uAmt = this.dataU.uAmt;
    // tray edges (vertical strips facing the aisle)
    const stripGeo = new THREE.PlaneGeometry(len, 0.03);
    [-1, 1].forEach((side) => {
      const m = new THREE.Mesh(stripGeo, glowMat);
      m.rotation.y = side < 0 ? Math.PI / 2 : -Math.PI / 2;
      m.position.set(side * (ROW_X - 0.26), 2.45, midZ);
      s.add(m);
    });
    // floor lines at the foot of the racks (flat, just above the floor)
    const lineGeo = new THREE.PlaneGeometry(0.03, len);
    [-1, 1].forEach((side) => {
      const m = noReflect(new THREE.Mesh(lineGeo, dataMat));
      m.rotation.x = -Math.PI / 2;
      m.position.set(side * (ROW_X - RACK.d / 2 - 0.06), 0.004, midZ);
      s.add(m);
    });

    // ceiling light strips, broken into fittings: brighter than the hall, so they read as light
    const lightGeo = new THREE.BoxGeometry(0.07, 0.025, 1.5);
    // /home-light: dark linear fittings. White strips on a near-white ceiling only read as pale smudges; as ink
    // they draw two crisp rows converging down the aisle, like every other element on the light ground.
    const lightMat = new THREE.MeshBasicMaterial({ color: S('#2a3946') });
    this.ceilingMat = lightMat;
    const nPer = Math.floor((Z0 + 1 - ROW_END) / 2.1);
    const lights = new THREE.InstancedMesh(lightGeo, lightMat, nPer * 2);
    const m4 = new THREE.Matrix4();
    for (let i = 0; i < nPer; i++) {
      [-0.7, 0.7].forEach((x, k) => {
        m4.makeTranslation(x, 3.6, Z0 + 0.5 - i * 2.1);
        lights.setMatrixAt(i * 2 + k, m4);
      });
    }
    lights.frustumCulled = false;
    s.add(lights);
  }

  buildFirewall() {
    this.hits = Array.from({ length: 6 }, () => new THREE.Vector4(0, 0, -1, 0));
    this.wallU = { uTime: this.u.uTime, uAmt: { value: 0 }, uWallZ: { value: WALL_Z }, uHits: { value: this.hits } };
    const mat = ink(
      { uTime: { value: 0 }, uAmt: { value: 0 }, uWallZ: { value: WALL_Z }, uHits: { value: [] } },
      /* glsl */ `
      uniform float uTime, uAmt, uWallZ;
      uniform vec4 uHits[6];
      varying vec3 vW;
      varying vec2 vLocal;
      #include <fog_pars_fragment>
      ${NOISE}
      float hexDist(vec2 p) { p = abs(p); return max(dot(p, vec2(0.5, 0.8660254)), p.x); }
      void main() {
        vec2 p = vLocal * 3.4;
        vec2 r = vec2(1.0, 1.7320508);
        vec2 h = r * 0.5;
        vec2 a = mod(p, r) - h;
        vec2 b = mod(p - h, r) - h;
        vec2 gv = dot(a, a) < dot(b, b) ? a : b;
        vec2 id = p - gv;
        float e = 0.5 - hexDist(gv);
        float line = 1.0 - smoothstep(0.0, fwidth(e) * 1.5 + 0.012, e);
        float shimmer = 0.5 + 0.5 * vnoise(id * 0.35 + uTime * 0.25);
        float cellOn = step(0.985, hh(id + floor(uTime * 1.5)));
        float wa = line * 0.5 * shimmer + cellOn * 0.08 + 0.03;
        float glow = 0.0;
        for (int i = 0; i < 6; i++) {
          vec4 hit = uHits[i];
          if (hit.z < 0.0) continue;
          float d = length(vLocal - hit.xy);
          float ring = exp(-pow((d - hit.z * 2.4) / 0.14, 2.0)) * (1.0 - hit.z);
          // /home-light: the cell that was hit fills as a crisp hexagon and the ripple runs along the hex lines
          // only (a soft radial flash reads as a blur on the pale ground)
          vec2 hp = hit.xy * 3.4;
          vec2 ha = mod(hp, r) - h;
          vec2 hb = mod(hp - h, r) - h;
          vec2 hid = hp - (dot(ha, ha) < dot(hb, hb) ? ha : hb);
          float hitCell = (1.0 - step(0.01, length(hid - id))) * pow(1.0 - hit.z, 1.5);
          glow += ring * line * 2.2 + hitCell * 1.1;
        }
        wa += glow * 0.8;
        vec3 col = mix(${vec3(SLATE)}, ${vec3(ACCENT)}, clamp(glow * 1.5, 0.0, 1.0));
        vec2 q = abs(vLocal) / vec2(${(WALL.w / 2).toFixed(2)}, ${(WALL.h / 2).toFixed(2)});
        float frame = (1.0 - smoothstep(0.7, 1.0, q.x)) * (1.0 - smoothstep(0.8, 1.0, q.y));
        float nearFade = smoothstep(0.3, 2.6, abs(cameraPosition.z - uWallZ));
        gl_FragColor = vec4(col, clamp(wa, 0.0, 0.9) * frame * nearFade * uAmt);
        #include <fog_fragment>
      }`,
      { side: THREE.DoubleSide },
    );
    Object.assign(mat.uniforms, this.wallU);
    const wall = new THREE.Mesh(new THREE.PlaneGeometry(WALL.w, WALL.h), mat);
    wall.position.set(0, WALL.h / 2, WALL_Z);
    this.scene.add(wall);
    this.wall = wall;

    // incoming threats: a hot head and a fading trail each
    const TRAIL = 10;
    const n = 6 * TRAIL;
    const geo = new THREE.BufferGeometry();
    this.threatPos = new Float32Array(n * 3);
    this.threatAlpha = new Float32Array(n);
    const sizes = new Float32Array(n);
    for (let i = 0; i < n; i++) {
      const k = i % TRAIL;
      sizes[i] = k === 0 ? 0.1 : 0.055 * (1 - k / TRAIL) + 0.012;
    }
    geo.setAttribute('position', new THREE.BufferAttribute(this.threatPos, 3).setUsage(THREE.DynamicDrawUsage));
    geo.setAttribute('aAlpha', new THREE.BufferAttribute(this.threatAlpha, 1).setUsage(THREE.DynamicDrawUsage));
    geo.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1));
    const px = { value: 1000 };
    this.pointSize.push(px);
    const tm = new THREE.ShaderMaterial({
      uniforms: THREE.UniformsUtils.merge([THREE.UniformsLib.fog, {}]),
      vertexShader: /* glsl */ `
        attribute float aSize;
        attribute float aAlpha;
        uniform float uPixel;
        varying float vAlpha;
        #include <fog_pars_vertex>
        void main() {
          vAlpha = aAlpha;
          vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
          gl_Position = projectionMatrix * mvPosition;
          gl_PointSize = aAlpha > 0.0 ? aSize * uPixel / max(0.1, -mvPosition.z) : 0.0;
          #include <fog_vertex>
        }`,
      fragmentShader: /* glsl */ `
        varying float vAlpha;
        #include <fog_pars_fragment>
        void main() {
          float d = length(gl_PointCoord - 0.5);
          float a = smoothstep(0.5, 0.0, d);
          // red tracers with a darker head, drawn over the pale hall
          vec3 c = mix(${vec3(S('#e0472f'))}, ${vec3(S('#9e1d10'))}, smoothstep(0.18, 0.0, d) * vAlpha);
          gl_FragColor = vec4(c, a * a * vAlpha);
          #include <fog_fragment>
        }`,
      transparent: true,
      depthWrite: false,
      blending: THREE.NormalBlending,
      fog: true,
    });
    tm.uniforms.uPixel = px;
    const pts = noReflect(new THREE.Points(geo, tm));
    pts.frustumCulled = false;
    this.scene.add(pts);
    this.threats = { pts, TRAIL };
  }

  updateThreats(time, amt) {
    const { TRAIL, pts } = this.threats;
    const T = 2.6, FLIGHT = 0.45;
    const pos = this.threatPos, alpha = this.threatAlpha;
    for (let i = 0; i < 6; i++) {
      const cyc = time / T + i / 6;
      const n = Math.floor(cyc), f = cyc - n;
      const h = (k) => fract(Math.sin(i * 17.31 + n * 31.77 + k * 7.13) * 43758.5453);
      const sx = (h(1) - 0.5) * 7, sy = 0.5 + h(2) * 2.8, sz = WALL_Z - 11 - h(3) * 3;
      const hx = sx * 0.4 + (h(4) - 0.5) * 1.6, hy = clamp(0.4 + h(5) * 2.7, 0.35, 3.3);
      for (let k = 0; k < TRAIL; k++) {
        const j = i * TRAIL + k;
        const ft = (f - k * 0.011) / FLIGHT;
        if (amt > 0 && f < FLIGHT && ft >= 0) {
          pos[j * 3] = lerp(sx, hx, ft);
          pos[j * 3 + 1] = lerp(sy, hy, ft);
          pos[j * 3 + 2] = lerp(sz, WALL_Z, ft);
          alpha[j] = (1 - k / TRAIL) * amt;
        } else alpha[j] = 0;
      }
      if (amt > 0 && f >= FLIGHT) this.hits[i].set(hx, hy - WALL.h / 2, (f - FLIGHT) / (1 - FLIGHT), 0);
      else this.hits[i].set(0, 0, -1, 0);
    }
    pts.geometry.attributes.position.needsUpdate = true;
    pts.geometry.attributes.aAlpha.needsUpdate = true;
  }

  buildCloud() {
    this.cloudU = { uAmt: { value: 0 } };
    // streams rising from the rack tops in the last two segments
    const streamMat = ink(
      { uTime: { value: 0 }, uAmt: { value: 0 } },
      /* glsl */ `
      uniform float uTime, uAmt;
      varying vec3 vW;
      varying vec2 vUv;
      #include <fog_pars_fragment>
      ${NOISE}
      void main() {
        float seed = hh(floor(vW.xz * 3.0));
        float s = vUv.y * 5.0 - uTime * (0.9 + seed) + seed * 7.0;
        float dash = smoothstep(0.86, 0.94, fract(s)) * (1.0 - smoothstep(0.96, 1.0, fract(s)));
        float ends = smoothstep(0.0, 0.15, vUv.y) * (1.0 - smoothstep(0.75, 1.0, vUv.y));
        gl_FragColor = vec4(${vec3(ACCENT)}, clamp((0.22 + dash * 0.78) * ends * uAmt, 0.0, 1.0));
        #include <fog_fragment>
      }`,
      { side: THREE.DoubleSide },
    );
    streamMat.uniforms.uTime = this.u.uTime;
    streamMat.uniforms.uAmt = this.cloudU.uAmt;
    const sGeo = new THREE.CylinderGeometry(0.012, 0.012, 1.5, 6, 1, true);
    const spots = [];
    for (let seg = 1; seg < SEGS; seg++) {
      for (let i = 0; i < PER_SEG; i += 2) {
        [-1, 1].forEach((side) => spots.push([side * (ROW_X - 0.3), rackZ(seg, i + (side > 0 ? 1 : 0))]));
      }
    }
    const streams = noReflect(new THREE.InstancedMesh(sGeo, streamMat, spots.length));
    const m4 = new THREE.Matrix4();
    spots.forEach(([x, z], k) => {
      m4.makeTranslation(x, RACK.h + 0.78, z);
      streams.setMatrixAt(k, m4);
    });
    streams.frustumCulled = false;
    this.scene.add(streams);

    // the ceiling panel the streams feed: a lattice of nodes in drifting light
    const panelMat = ink(
      { uTime: { value: 0 }, uAmt: { value: 0 } },
      /* glsl */ `
      uniform float uTime, uAmt;
      varying vec2 vLocal;
      #include <fog_pars_fragment>
      ${NOISE}
      void main() {
        vec2 p = vLocal;
        vec2 g = fract(p / 0.35) - 0.5;
        float fw = fwidth(p.x / 0.35);
        float dots = 1.0 - smoothstep(0.06, 0.06 + fw * 1.5, length(g));
        vec2 gl = abs(g);
        float lines = (1.0 - smoothstep(0.0, fw * 1.2, min(gl.x, gl.y))) * 0.18;
        float n = vnoise(p * 0.55 + vec2(0.0, uTime * 0.18)) * vnoise(p * 1.3 - uTime * 0.12);
        float mask = 1.0 - smoothstep(0.45, 1.0, length(p / vec2(3.4, 6.4)));
        float a = ((dots * 0.9 + lines * 0.6) * (0.35 + 1.6 * n) + n * 0.08) * mask * uAmt;
        gl_FragColor = vec4(mix(${vec3(SLATE)}, ${vec3(ACCENT)}, clamp(n * 2.0, 0.0, 1.0)), clamp(a, 0.0, 0.9));
        #include <fog_fragment>
      }`,
      { side: THREE.DoubleSide },
    );
    panelMat.uniforms.uTime = this.u.uTime;
    panelMat.uniforms.uAmt = this.cloudU.uAmt;
    const panel = noReflect(new THREE.Mesh(new THREE.PlaneGeometry(7, 13), panelMat));
    panel.rotation.x = Math.PI / 2;
    panel.position.set(0, 3.95, (rackZ(1, 0) + ROW_END) / 2);
    this.scene.add(panel);
  }

  buildCore(aniso) {
    const s = this.scene;
    const core = new THREE.Group();
    core.position.set(0, 0, CORE_Z);
    s.add(core);

    const dark = new THREE.MeshStandardMaterial({ color: '#181b1d', metalness: 0.8, roughness: 0.35, envMapIntensity: 0.6 });
    const plinth = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.25, 0.16, 64), dark);
    plinth.position.y = 0.08;
    core.add(plinth);
    const ringMat = new THREE.MeshBasicMaterial({ color: ACCENT.clone() });
    this.ringMat = ringMat;
    const ring = new THREE.Mesh(new THREE.TorusGeometry(1.16, 0.012, 8, 160), ringMat);
    ring.rotation.x = Math.PI / 2;
    ring.position.y = 0.165;
    core.add(ring);
    const ring2 = new THREE.Mesh(new THREE.TorusGeometry(1.9, 0.006, 6, 200), new THREE.MeshBasicMaterial({ color: LINE.clone() }));
    ring2.rotation.x = Math.PI / 2;
    ring2.position.y = 0.006;
    core.add(ring2);

    // the core node: a black glass column with purple seams
    const { map, emissive } = coreTextures(aniso);
    const colMat = new THREE.MeshStandardMaterial({ map, emissiveMap: emissive, emissive: 0xffffff, emissiveIntensity: 2.2, roughness: 0.16, metalness: 0.6, envMapIntensity: 1.2 });
    const col = new THREE.Mesh(new THREE.BoxGeometry(0.62, 1.25, 0.62), colMat);
    col.position.y = 0.16 + 0.625;
    core.add(col);

    // the IGG mark floating over it
    const mark = createMark();
    mark.scale.setScalar(0.5 / EXTENT);
    mark.position.y = 2.4;
    core.add(mark);
    this.mark = mark;
    // a white backlight behind the mark (brighter than the hall, so it reads on the pale ground)
    const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTexture(), color: new THREE.Color(2.4, 2.4, 2.4), blending: THREE.NormalBlending, depthWrite: false, transparent: true, opacity: 0.6, fog: false }));
    glow.scale.setScalar(2.1);
    glow.position.set(0, 2.4, -0.25);
    core.add(glow);
    this.glow = glow;
    // /home-light: no backlight. A soft white disc reads as a blur on the pale ground (and shows through the
    // firewall from the far end of the hall); the steel mark reads crisply on its own.
    glow.visible = false;

    // the beam
    this.beamU = { uAmt: { value: 0.5 } };
    const beamMat = new THREE.ShaderMaterial({
      uniforms: { uTime: this.u.uTime, uAmt: this.beamU.uAmt },
      vertexShader: /* glsl */ `
        varying vec3 vN;
        varying vec3 vW;
        varying float vH;
        varying float vAng;
        void main() {
          vH = clamp(position.y / ${BEAM_H.toFixed(2)} + 0.5, 0.0, 1.0);
          vAng = atan(position.x, position.z);
          vN = normalize(mat3(modelMatrix) * normal);
          vec4 wp = modelMatrix * vec4(position, 1.0);
          vW = wp.xyz;
          gl_Position = projectionMatrix * viewMatrix * wp;
        }`,
      fragmentShader: /* glsl */ `
        uniform float uTime, uAmt;
        varying vec3 vN;
        varying vec3 vW;
        varying float vH;
        varying float vAng;
        void main() {
          vec3 V = normalize(cameraPosition - vW);
          float body = pow(abs(dot(normalize(vN), V)), 3.0);
          float streak = 0.62 + 0.2 * sin(vAng * 7.0 + uTime * 0.3) + 0.18 * sin(vAng * 13.0 + vH * 6.0 - uTime * 0.8);
          // /home-light: the shaft fades in above the mark, so it never hazes the mark or the dark column
          float vert = smoothstep(0.45, 0.62, vH) * mix(0.4, 1.0, vH) * (1.0 + 2.0 * smoothstep(0.88, 1.0, vH));
          gl_FragColor = vec4(vec3(0.88, 0.993, 1.086) * body * streak * vert * 0.3 * uAmt, 1.0);
        }`,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
    });
    const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 1.45, BEAM_H, 48, 1, true), beamMat);
    beam.position.y = BEAM_H / 2;
    core.add(beam);
    // /home-light: no light shaft either; added light on a light ground only shows as a pale haze
    beam.visible = false;

    // dust drifting down through the beam (animated on the GPU)
    const N = this.mobile ? 220 : 420;
    const r = rng(23);
    const pos = new Float32Array(N * 3);
    const seed = new Float32Array(N);
    for (let i = 0; i < N; i++) {
      const a = r() * Math.PI * 2, rad = Math.sqrt(r()) * 1.3;
      pos.set([Math.cos(a) * rad, r() * 6, Math.sin(a) * rad], i * 3);
      seed[i] = r();
    }
    const dg = new THREE.BufferGeometry();
    dg.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    dg.setAttribute('aSeed', new THREE.BufferAttribute(seed, 1));
    const px = { value: 1000 };
    this.pointSize.push(px);
    this.dustU = { uAmt: { value: 0.5 } };
    const dm = new THREE.ShaderMaterial({
      uniforms: { uTime: this.u.uTime, uPixel: px, uAmt: this.dustU.uAmt },
      vertexShader: /* glsl */ `
        attribute float aSeed;
        uniform float uTime, uPixel, uAmt;
        varying float vA;
        void main() {
          vec3 p = position;
          p.y = mod(p.y - uTime * (0.04 + 0.05 * aSeed), 6.0) + 0.05;
          p.x += sin(uTime * 0.3 + aSeed * 40.0) * 0.06;
          p.z += cos(uTime * 0.25 + aSeed * 23.0) * 0.06;
          float rc = mix(1.45, 0.16, p.y / ${BEAM_H.toFixed(2)});
          vA = (1.0 - smoothstep(rc * 0.55, rc, length(p.xz))) * (0.35 + 0.65 * fract(aSeed * 13.7))
            * (0.6 + 0.4 * sin(uTime * (1.0 + aSeed * 2.0) + aSeed * 30.0)) * uAmt;
          vec4 mvPosition = modelViewMatrix * vec4(p, 1.0);
          gl_Position = projectionMatrix * mvPosition;
          gl_PointSize = (0.008 + 0.01 * aSeed) * uPixel / max(0.1, -mvPosition.z);
        }`,
      fragmentShader: /* glsl */ `
        varying float vA;
        void main() {
          float d = length(gl_PointCoord - 0.5);
          gl_FragColor = vec4(${vec3(MIST)}, smoothstep(0.5, 0.0, d) * vA * 0.8);
        }`,
      transparent: true,
      depthWrite: false,
    });
    const dust = noReflect(new THREE.Points(dg, dm));
    dust.frustumCulled = false;
    core.add(dust);
    this.dust = dust;
  }

  buildPost() {
    const size = this.renderer.getDrawingBufferSize(new THREE.Vector2());
    // MSAA on every desktop: dark edges on a light ground show stair-steps (calibration drops it on a slow GPU)
    const samples = this.mobile ? 0 : 4;
    const rt = new THREE.WebGLRenderTarget(size.x, size.y, { type: THREE.HalfFloatType, samples });
    const composer = new EffectComposer(this.renderer, rt);
    composer.addPass(new RenderPass(this.scene, this.camera));
    // the threshold sits above the hall's own brightness: only LEDs, light fittings and the seams bloom
    this.bloom = new UnrealBloomPass(new THREE.Vector2(size.x / 2, size.y / 2), 0.22, 0.25, 2.4);
    // a soft glow loses nothing at low resolution, and bloom is the costliest pass here
    const bloomSize = this.bloom.setSize.bind(this.bloom);
    this.bloom.setSize = (w, h) => bloomSize(Math.max(64, Math.round(w * this.bloomScale)), Math.max(64, Math.round(h * this.bloomScale)));
    composer.addPass(this.bloom);
    composer.addPass(new OutputPass());
    this.grain = new ShaderPass(LensGrain);
    // no vignette (dark corners would show as grey against the page) and only a trace of grain
    this.grain.uniforms.uCA.value = 0; // colour fringing smears dark edges on a light ground
    this.grain.uniforms.uAmount.value = 0.01;
    this.grain.uniforms.uVignette.value = 0;
    composer.addPass(this.grain);
    this.composer = composer;
  }

  resize() {
    const w = this.canvas.clientWidth || window.innerWidth;
    const h = this.canvas.clientHeight || window.innerHeight;
    this.camera.aspect = w / h;
    this.portrait = w / h < 0.95;
    this.camera.fov = this.portrait ? 64 : 50;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h, false);
    this.composer.setPixelRatio(this.dpr);
    this.composer.setSize(w, h);
    this.floor.getRenderTarget().setSize(Math.round(w * this.dpr * this.reflScale), Math.round(h * this.dpr * this.reflScale));
    const px = (h * this.dpr) / (2 * Math.tan(THREE.MathUtils.degToRad(this.camera.fov / 2)));
    this.pointSize.forEach((u) => { u.value = px; });
  }

  async prepare() {
    if (!this.renderer.compileAsync) return;
    try {
      const prev = this.renderer.getRenderTarget();
      this.renderer.setRenderTarget(this.composer.readBuffer);
      const ready = this.renderer.compileAsync(this.scene, this.camera);
      this.renderer.setRenderTarget(prev);
      await ready;
    } catch {
      // the first render compiles anything left
    }
  }

  setPointer(x, y) {
    if (this.reducedMotion) return;
    this.pointer.set(x, y);
  }

  degrade() {
    const steps = [
      () => { if (this.dpr <= 1) return false; this.dpr = 1; },
      () => {
        const rts = [this.composer.renderTarget1, this.composer.renderTarget2];
        if (!rts[0].samples) return false;
        rts.forEach((rt) => { rt.samples = 0; rt.dispose(); });
      },
      () => { if (this.reflScale <= 0.3) return false; this.reflScale = 0.3; },
      () => {
        this.dpr = 0.8;
        this.grain.enabled = false;
        this.dust.visible = false;
      },
      () => {
        this.dpr = 0.67;
        this.reflScale = 0.25;
        this.bloomScale = 0.4;
      },
    ];
    this.tier = this.tier || 0;
    while (this.tier < steps.length) {
      const applied = steps[this.tier++]() !== false;
      if (applied) {
        this.renderer.setPixelRatio(this.dpr);
        this.resize();
        return true;
      }
    }
    return false;
  }

  // Time a few frames (GPU included) and step quality down until a frame fits the budget. Run
  // once before the hall is on screen, so the visitor never watches the step-down happen.
  async calibrate(budgetMs = 14) {
    const gl = this.renderer.getContext();
    const px = new Uint8Array(4);
    const sync = () => gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px);
    const pause = () => new Promise((r) => setTimeout(r, 0));
    this.render();
    sync();
    for (let guard = 0; guard < 8; guard++) {
      await pause();
      const t = performance.now();
      this.render();
      this.render();
      sync();
      const ms = (performance.now() - t) / 2;
      this.lastCalibration = { ms, tier: this.tier || 0 };
      if (ms <= budgetMs || !this.degrade()) return ms;
      this.render(); // first frame at the new size
      sync();
    }
    return -1;
  }

  updateCamera(p, time, dt) {
    let i = 0;
    while (i < KEYS.length - 2 && p > KEYS[i + 1][0]) i++;
    const a = KEYS[i][0], b = KEYS[i + 1][0];
    const t = (i + ease.inOut(clamp((p - a) / (b - a)))) / (KEYS.length - 1);
    const cam = this.camera;
    this.posCurve.getPoint(t, cam.position);
    this.tgtCurve.getPoint(t, this.target);
    const k = 1 - Math.exp(-dt * 3);
    this.pointerS.lerp(this.pointer, k);
    if (!this.reducedMotion) {
      cam.position.x += this.pointerS.x * 0.14 + Math.sin(time * 0.37) * 0.025;
      cam.position.y += this.pointerS.y * 0.07 + Math.sin(time * 0.53) * 0.012;
      this.target.x += this.pointerS.x * 0.05;
    }
    cam.lookAt(this.target);
    const shift = this.portrait ? 0 : -7.5 * ease.inOut(range(p, 0.8, 0.96));
    if (shift !== cam.filmOffset) {
      cam.filmOffset = shift;
      cam.updateProjectionMatrix();
    }
    this.camLight.position.set(cam.position.x, 3.0, cam.position.z - 2.2);
  }

  update(p, time, dt) {
    const u = this.u;
    u.uTime.value = time;

    // self-healing: the scan sweeps from the entrance to the far end; the failing rack heals as
    // the line passes it, flashes green, then settles
    const scanZ = lerp(Z0 + 1.5, ROW_END - 1, range(p, 0.235, 0.345));
    u.uScanZ.value = scanZ;
    u.uScan.value = range(p, 0.215, 0.24) * (1 - range(p, 0.335, 0.35));
    const heal = clamp((FAULT.z - scanZ) / 0.8);
    u.uHeal.value = heal;
    u.uFlash.value = heal * (1 - range(p, 0.31, 0.39));
    // /home-light: a smaller red pool, so the crisp red LEDs carry the alarm rather than a soft glow
    this.faultLight.intensity = (1 - heal) * (1.3 + 0.8 * Math.sin(time * 7));
    this.floorU.uFaultGlow.value = 1 - heal;
    this.floorU.uScanZ.value = scanZ;
    this.floorU.uScan.value = u.uScan.value;

    // security: the firewall rises with the chapter; threats only while it is up
    const wall = range(p, 0.34, 0.42) * (1 - range(p, 0.66, 0.7));
    this.wallU.uAmt.value = wall;
    this.wall.visible = wall > 0.001;
    this.threats.pts.visible = this.wall.visible;
    if (this.wall.visible) this.updateThreats(time, wall);

    // cloud: streams rise and the ceiling lattice lights up, then dims for the core
    this.cloudU.uAmt.value = range(p, 0.56, 0.66) * (1 - 0.75 * range(p, 0.82, 0.92));
    this.dataU.uAmt.value = 0.55 + 0.45 * range(p, 0.6, 0.7);

    // the core: always faintly visible down the hall, full strength for the final chapter
    const c = range(p, 0.74, 0.9);
    this.beamU.uAmt.value = 0.55 + 0.3 * c;
    this.dustU.uAmt.value = 0.4 + 0.6 * c;
    this.floorU.uCoreGlow.value = 0.45 + 0.65 * c;
    this.ringMat.color.copy(SLATE).lerp(ACCENT, c);
    // kept low so the halo behind the rosette doesn't wash out its star
    this.glow.material.opacity = 0.5 + 0.3 * c;
    this.spot.intensity = 45 + 25 * c;
    // (/home-light: the fittings are dark ink, so there is no light level to dim here)
    // the rosette turns slowly in its own plane and leans toward the pointer
    this.mark.rotation.z = this.reducedMotion ? 0 : -time * 0.12;
    this.mark.rotation.y = this.pointerS.x * 0.25;
    this.mark.position.y = 2.4 + (this.reducedMotion ? 0 : Math.sin(time * 0.8) * 0.03);

    this.updateCamera(p, time, dt);
  }

  render() {
    this.composer.render();
  }

  dispose() {
    const textures = new Set();
    const collect = (v) => { if (v && v.isTexture) textures.add(v); };
    this.floor.dispose();
    this.scene.traverse((o) => {
      o.geometry?.dispose();
      const mats = Array.isArray(o.material) ? o.material : o.material ? [o.material] : [];
      mats.forEach((m) => {
        Object.values(m).forEach(collect);
        if (m.uniforms) Object.values(m.uniforms).forEach((uu) => collect(uu?.value));
        m.dispose();
      });
    });
    collect(this.scene.environment);
    textures.forEach((t) => t.dispose());
    this.composer.passes.forEach((pass) => pass.dispose?.());
    this.composer.dispose();
    this.renderer.dispose();
    this.renderer.forceContextLoss();
  }
}
