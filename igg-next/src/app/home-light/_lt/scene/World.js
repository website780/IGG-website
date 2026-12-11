import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';

import { createMaterials, createStudioEnvironment } from './materials.js';
import { screenColor, createSky, STORY_EXPOSURE, INK } from './light.js';
import { createWorkstation } from './workstation.js';
import { createRack } from './rack.js';
import { Cable } from './cables.js';
import { Screen } from './screens.js';
import { createFloor, createFootprints, buildBlueprint, createOrb, createShield, createIntelligenceLayer, createDust } from './effects.js';
import { createHeroNode } from './heroNode.js';
import { DepthOfFieldPass, LensGrain } from './post.js';
import { T, range, ease, lerp, clamp } from './timeline.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z);

// /home-light: a pale photo studio. The floor fades into the Redington grey-blue at the horizon (the fog and
// the foot of the sky share it exactly, see light.js), and the sky rises to near white overhead. The hardware
// stays dark: it reflects the dark studio of the original scene, so it reads crisp and graphite against the
// light ground instead of picking up the pale room and washing out.
const GROUND = '#e6ecf1';
const ZENITH = '#f6f8fa';
const HORIZON = screenColor(GROUND, STORY_EXPOSURE);
const CROWN = screenColor('#8cc4f0', STORY_EXPOSURE);

// Camera keyframes: [progress, position, target]. Key 0 (the hero close-up) is replaced at
// runtime with a shot framed on the compute node (see HERO below).
const KEYS = [
  [0.0, V(-0.25, 1.55, 6.4), V(-0.9, 1.32, -0.2)],
  [0.15, V(2.4, 5.3, 6.6), V(-1.05, 0.0, -0.35)],
  [0.31, V(-0.95, 9.4, 0.55), V(-0.95, 0.0, -0.2)],
  [0.5, V(3.05, 2.25, 4.55), V(-0.95, 0.72, -0.3)],
  // /home-light: Run is framed from the front left, over the chair, so the black rack stays out of the copy
  // column (dark text cannot sit on it) and the dashboards fill the right of the frame
  [0.685, V(-0.9, 2.05, 2.45), V(-0.02, 0.95, -0.35)],
  [0.82, V(-6.4, 3.4, 7.4), V(-0.95, 0.95, -0.2)],
  [0.97, V(2.6, 6.4, 10.0), V(-0.95, 1.65, -0.3)],
];

// The hero compute node: where its accelerator sits in the world, how it is turned, and the
// camera offset (from the node's focus point) for the opening close-up.
const HERO = {
  acc: V(-0.9, 1.24, -0.2),
  yaw: 0.78,
  cam: V(-0.22, 1.05, 1.24),
  // pan (camera and aim together) so the node sits right of the headline
  aim: V(-0.15, 0, -0.03),
  orbLift: 0.34,
  // held medium shot during the burn: progress and distance (× the hero camera offset)
  midAt: 0.085,
  midZoom: 1.9,
};

export class World {
  constructor(canvas, { mobile = false, reducedMotion = false } = {}) {
    this.canvas = canvas;
    this.mobile = mobile;
    this.reducedMotion = reducedMotion;
    this.pointer = new THREE.Vector2();
    this.pointerS = new THREE.Vector2();

    const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance', alpha: false });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = STORY_EXPOSURE;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.setClearColor(HORIZON);
    this.dpr = Math.min(window.devicePixelRatio || 1, mobile ? 1.35 : 1.75);
    renderer.setPixelRatio(this.dpr);
    this.renderer = renderer;

    const scene = new THREE.Scene();
    // thinner haze than the dark scene: on a light ground any haze greys dark hardware toward the background
    // linear fog that only starts past the hardware: the fog colour is near-white, so even a few per cent of it
    // lifts the black rack and desk to a washed slate. The rack, desk and node stay true black; the floor still
    // dissolves into the horizon far behind them.
    scene.fog = new THREE.Fog(HORIZON.clone(), 17, 52);
    scene.add(createSky({ horizon: GROUND, zenith: ZENITH, exposure: STORY_EXPOSURE }));
    this.scene = scene;

    const pmrem = new THREE.PMREMGenerator(renderer);
    scene.environment = pmrem.fromScene(createStudioEnvironment(), 0.02).texture;
    pmrem.dispose();

    this.camera = new THREE.PerspectiveCamera(35, 1, 0.05, 80);
    this.target = new THREE.Vector3();

    this.buildLights();
    this.buildWorld();

    // camera path: the hero close-up replaces key 0, then a held medium shot while the node
    // burns away and the core rises, before the pull-back to the floor
    this.keys = KEYS.map(([p, pos, tgt]) => [p, pos.clone(), tgt.clone()]);
    this.keys[0][2].copy(this.heroFocus).add(HERO.aim);
    this.keys[0][1].copy(this.keys[0][2]).add(HERO.cam);
    const midTgt = this.heroFocus.clone().lerp(this.orbHome, 0.45);
    this.keys.splice(1, 0, [HERO.midAt, midTgt.clone().add(HERO.cam.clone().multiplyScalar(HERO.midZoom)), midTgt]);
    this.posCurve = new THREE.CatmullRomCurve3(this.keys.map((k) => k[1]), false, 'centripetal');
    this.tgtCurve = new THREE.CatmullRomCurve3(this.keys.map((k) => k[2]), false, 'centripetal');

    this.buildPost();
    this.resize();
  }

  buildLights() {
    const s = this.scene;
    // a low-key light rig, as in the dark scene: dark hardware stays dark against the pale room. The floor
    // carries its own brightness (see createFloor), so it doesn't need these lights to stay light.
    this.hemi = new THREE.HemisphereLight('#ffffff', '#8f9aa4', 0.35);
    s.add(this.hemi);

    const key = new THREE.SpotLight('#ffffff', 40, 22, 0.75, 1, 1.6);
    key.position.set(2.4, 6.6, 3.4);
    key.target.position.set(-0.75, 0.3, -0.3);
    key.castShadow = true;
    key.shadow.mapSize.set(this.mobile ? 1024 : 2048, this.mobile ? 1024 : 2048);
    key.shadow.camera.near = 2;
    key.shadow.camera.far = 16;
    key.shadow.bias = -0.00015;
    key.shadow.normalBias = 0.02;
    key.shadow.radius = 6; // soft studio shadows
    s.add(key, key.target);
    this.key = key;

    const rim = new THREE.DirectionalLight('#e9f0f6', 0.9);
    rim.position.set(-4, 4, -6);
    s.add(rim);
    this.rim = rim;

    // soft cool fill from the viewer's side so dark hardware still reads
    const fill = new THREE.DirectionalLight('#ffffff', 0.35);
    fill.position.set(-2, 3, 8);
    s.add(fill);
    this.fill = fill;

    this.screenLight = new THREE.PointLight('#d8dce0', 0, 2.4, 2);
    this.screenLight.position.set(0, 1.3, 0.35);
    s.add(this.screenLight);

    this.rackLight = new THREE.PointLight('#d8e0e7', 0, 2.6, 2);
    this.rackLight.position.set(-2.25, 1.15, 0.75);
    s.add(this.rackLight);
  }

  buildWorld() {
    const s = this.scene;
    const M = createMaterials(this.renderer);
    this.M = M;

    // floor + grid
    this.floor = createFloor();
    s.add(this.floor.group);
    this.footprints = createFootprints();
    s.add(this.footprints);

    // screens
    this.screens = { left: new Screen('noc', this.renderer), right: new Screen('soc', this.renderer) };

    // workstation
    this.ws = createWorkstation(M, this.screens);
    s.add(this.ws.root);

    // rack
    this.rack = createRack(M);
    this.rack.root.position.set(-2.25, 0, -0.55);
    s.add(this.rack.root);

    // blueprints at final placement (before any animation offset)
    const bpColor = screenColor(INK.deep, STORY_EXPOSURE);
    // keep the rack blueprint to its frame + a few units so overlapping lines don't blow out
    this.rack.devices.forEach((d, i) => { if (i % 3 !== 0) d.group.userData.noBlueprint = true; });
    const P = this.ws.parts;
    this.blueprints = [
      { obj: this.rack.root, delay: 0.0 },
      { obj: P.deskLegs, delay: 0.12 },
      { obj: P.deskTop, delay: 0.2 },
      { obj: P.monL, delay: 0.32 },
      { obj: P.monR, delay: 0.38 },
      { obj: P.chair, delay: 0.46 },
      { obj: P.keyboard, delay: 0.56 },
      { obj: P.plant, delay: 0.62 },
      { obj: P.mug, delay: 0.66 },
      { obj: P.phone, delay: 0.7 },
    ].map((b) => {
      const lines = buildBlueprint(b.obj, bpColor);
      s.add(lines);
      return { ...b, lines };
    });

    // assembly animation definitions (relative offsets from the final pose)
    this.anims = [
      { obj: this.rack.root, win: T.rack, pos: [-3.6, 0, -0.4], rot: [0, 0.6, 0], ease: ease.outQuart },
      { obj: P.deskLegs, win: T.deskLegs, pos: [0, 1.3, 0], ease: ease.out },
      { obj: P.deskTop, win: T.deskTop, pos: [0, 1.1, 0], rot: [0, 0, 0.05], ease: ease.out },
      { obj: P.monL, win: [T.monitors[0], T.monitors[1] - 0.01], pos: [0, 0.6, 0.05], ease: ease.out },
      { obj: P.monR, win: [T.monitors[0] + 0.01, T.monitors[1]], pos: [0, 0.6, 0.05], ease: ease.out },
      { obj: P.mat, win: [T.peripherals[0], T.peripherals[0] + 0.02], scale: [0.001, 1, 1], ease: ease.out },
      { obj: P.keyboard, win: [T.peripherals[0] + 0.01, T.peripherals[1] - 0.01], pos: [0, 0.25, 0.35], ease: ease.out },
      { obj: P.mouse, win: [T.peripherals[0] + 0.02, T.peripherals[1]], pos: [0.12, 0.2, 0.3], ease: ease.out },
      { obj: P.phone, win: [T.peripherals[0] + 0.02, T.peripherals[1]], pos: [-0.05, 0.25, 0.25], rot: [0, 0.6, 0], ease: ease.out },
      { obj: P.chair, win: T.chair, pos: [1.7, 0, 1.5], rot: [0, 2.4, 0], ease: ease.outQuart },
      { obj: P.plant, win: [T.props[0], T.props[1] - 0.01], scale: [0.001, 0.001, 0.001], ease: ease.outBack },
      { obj: P.mug, win: [T.props[0] + 0.01, T.props[1]], pos: [0, 0.3, 0], ease: ease.out },
    ];
    this.anims.forEach((a) => {
      a.base = { pos: a.obj.position.clone(), rot: a.obj.rotation.clone(), scale: a.obj.scale.clone() };
    });
    // servers slide into the rack, bottom to top
    const devs = this.rack.devices;
    devs.forEach((d, i) => {
      const k = i / devs.length;
      d.win = [lerp(T.servers[0], T.servers[1] - 0.025, k), lerp(T.servers[0], T.servers[1] - 0.025, k) + 0.025];
    });

    // cables
    const C = M.cable;
    const trunk = [];
    const perp = new THREE.Vector2(-0.57, 0.82);
    // incoming trunk: arrives from the darkness on the left and feeds the rack from the rear
    perp.set(0.32, 0.95);
    [[-0.07, C.fiber, 0.013, '#a8cfef'], [0.0, C.green, 0.016, '#bac1c8'], [0.07, C.black, 0.017, '#a8cfef']].forEach(([o, mat, r, pc]) => {
      const pts = [
        V(-17 + perp.x * o, r, 5.2 + perp.y * o), V(-11 + perp.x * o, r, 3.4 + perp.y * o), V(-6.4 + perp.x * o, r, 1.7 + perp.y * o),
        V(-3.9 + perp.x * o, r, 0.55 + perp.y * o), V(-2.95 + o * 0.7, r, -0.35 + o * 0.7), V(-2.75 + o * 0.5, r, -1.0 + o * 0.3),
        V(-2.45 + o, r, -1.16), V(-2.25 + o, r + 0.01, -1.1), V(-2.25 + o, 0.07, -0.98),
      ];
      trunk.push(new Cable(pts, { material: mat, radius: r, pulse: pc, segments: 420 }));
    });
    const desk = [
      new Cable([V(-2.02, 0.07, -0.82), V(-1.9, 0.012, -0.84), V(-1.35, 0.012, -0.76), V(-0.7, 0.012, -0.66), V(-0.56, 0.04, -0.62), V(-0.52, 0.32, -0.48), V(-0.44, 0.6, -0.31), V(-0.2, 0.63, -0.29), V(-0.12, 0.7, -0.33), V(-0.13, 0.79, -0.33), V(-0.25, 0.88, -0.32), V(-0.33, 0.97, -0.3), V(-0.348, 1.0, -0.29)],
        { material: C.green, radius: 0.0075, pulse: '#bac1c8', segments: 300 }),
      new Cable([V(-2.1, 0.07, -0.86), V(-1.95, 0.012, -0.9), V(-1.3, 0.012, -0.8), V(-0.68, 0.012, -0.7), V(-0.54, 0.04, -0.66), V(-0.49, 0.32, -0.5), V(-0.42, 0.6, -0.32), V(-0.1, 0.63, -0.29), V(-0.07, 0.7, -0.33), V(-0.08, 0.79, -0.34), V(0.12, 0.85, -0.34), V(0.3, 0.96, -0.31), V(0.348, 1.0, -0.29)],
        { material: C.fiber, radius: 0.006, pulse: '#a8cfef', segments: 300 }),
      new Cable([V(-0.6, 0.03, -0.56), V(-0.6, 0.012, -0.5), V(-0.72, 0.012, -0.3), V(-0.74, 0.04, -0.06), V(-0.745, 0.35, -0.045), V(-0.74, 0.62, -0.06), V(-0.6, 0.63, -0.28), V(-0.3, 0.625, -0.29)],
        { material: C.black, radius: 0.0065, pulse: '#a8cfef', segments: 200 }),
    ];
    this.trunk = trunk;
    this.deskCables = desk;
    [...trunk, ...desk].forEach((c) => s.add(c.group));

    // floor box
    const fb = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.012, 0.16), M.aluDark);
    fb.position.set(-0.55, 0.006, -0.62);
    fb.receiveShadow = true;
    this.floorBox = fb;
    s.add(fb);

    // beams up to the intelligence layer + cloud uplink
    this.layerCenter = V(-0.95, 3.45, -0.35);
    this.beams = [
      new Cable([V(-2.25, 2.01, -0.55), V(-2.22, 2.5, -0.52), V(-1.95, 3.15, -0.45), V(-1.7, 3.45, -0.4)], { beam: true, radius: 0.01, pulse: screenColor(INK.accent, STORY_EXPOSURE), segments: 120 }),
      new Cable([V(0.0, 1.12, -0.36), V(0.0, 1.9, -0.36), V(-0.15, 2.85, -0.36), V(-0.35, 3.42, -0.36)], { beam: true, radius: 0.01, pulse: screenColor(INK.accent, STORY_EXPOSURE), segments: 120 }),
      new Cable([V(-2.25, 2.01, -0.55), V(-2.5, 2.7, -0.9), V(-3.8, 4.6, -2.8), V(-7.5, 7.5, -7.0)], { beam: true, radius: 0.012, pulse: screenColor(INK.slate, STORY_EXPOSURE), segments: 160 }),
    ];
    this.beams.forEach((b) => s.add(b.group));

    // hero: the IGG compute node, floating under a hard top light
    this.hero = createHeroNode(this.renderer, { mobile: this.mobile });
    const hr = this.hero.root;
    hr.rotation.y = HERO.yaw;
    hr.updateMatrixWorld(true);
    const accNow = this.hero.node.localToWorld(this.hero.anchors.acc.clone());
    hr.position.add(HERO.acc.clone().sub(accNow));
    hr.traverse((o) => (o.userData.noBlueprint = true));
    s.add(hr);
    this.hero.buildRig(s);
    this.heroFocus = this.hero.rig.focus.clone();
    this.heroAcc = HERO.acc.clone();

    // orb (seed -> core of the intelligence layer): rises out of the accelerator, then drops
    this.orb = createOrb();
    this.orbHome = HERO.acc.clone().add(V(0, HERO.orbLift, 0));
    this.orb.group.position.copy(this.orbHome);
    s.add(this.orb.group);

    // shield + intelligence layer
    this.shield = createShield(V(-0.95, 0, -0.2), 4.6);
    s.add(this.shield.dome, this.shield.ring);
    this.layer = createIntelligenceLayer(this.layerCenter);
    s.add(this.layer.group);

    // dust
    this.dust = createDust(this.mobile ? 260 : 520);
    s.add(this.dust.points);
    // /home-light: no floating motes (on a light ground they read as specks of dirt, not lit dust)
    this.dust.points.visible = false;
  }

  buildPost() {
    const size = this.renderer.getDrawingBufferSize(new THREE.Vector2());
    // MSAA on every desktop: dark edges on a light ground show stair-steps that a dark ground hides
    // (calibration drops it again on a slow GPU)
    const samples = this.mobile ? 0 : 4;
    const rt = new THREE.WebGLRenderTarget(size.x, size.y, { type: THREE.HalfFloatType, samples });
    rt.depthTexture = new THREE.DepthTexture(size.x, size.y);
    const composer = new EffectComposer(this.renderer, rt);
    // both ping-pong buffers carry their own depth texture (the scene lands in either)
    composer.renderTarget2.depthTexture = new THREE.DepthTexture(size.x, size.y);
    composer.addPass(new RenderPass(this.scene, this.camera));
    // depth of field: only during the hero close-up
    this.dofTaps = this.mobile ? 16 : 24;
    this.dof = new DepthOfFieldPass(this.camera, { taps: this.dofTaps });
    // /home-light: no depth of field at all; any lens blur reads as soft focus on a light ground
    this.dofAllowed = false;
    composer.addPass(this.dof);
    // the threshold sits above the brightest sky (about 2.6 here): only LEDs, the core and the rack crown bloom
    this.bloom = new UnrealBloomPass(new THREE.Vector2(size.x / 2, size.y / 2), 0.2, 0.3, 3.3);
    composer.addPass(this.bloom);
    composer.addPass(new OutputPass());
    this.grain = new ShaderPass(LensGrain);
    // no vignette: darkened corners would show as grey against the page around the canvas
    // no colour fringing either: it smears dark edges on a light ground, which reads as blur
    this.grain.uniforms.uVignette.value = 0;
    this.grain.uniforms.uCA.value = 0;
    this.grain.uniforms.uAmount.value = 0.01;
    composer.addPass(this.grain);
    this.composer = composer;
  }

  resize() {
    const w = this.canvas.clientWidth || window.innerWidth;
    const h = this.canvas.clientHeight || window.innerHeight;
    this.aspect = w / h;
    this.portrait = this.aspect < 0.95;
    this.camera.aspect = this.aspect;
    this.camera.fov = this.portrait ? 50 : 35;
    // shift the subject right of centre to leave room for copy on the left (desktop)
    this.camera.filmOffset = this.portrait ? 0 : -6.2;
    // on portrait screens lift the subject into the upper half (copy sits at the bottom)
    if (this.portrait) this.camera.setViewOffset(w, h, 0, h * 0.21, w, h);
    else this.camera.clearViewOffset();
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h, false);
    this.composer.setPixelRatio(this.dpr);
    this.composer.setSize(w, h);
    this.bufferH = h * this.dpr;
    this.dust.mat.uniforms.uPixel.value = this.dpr * (h / 900);
    if (this.hero.rig) this.hero.rig.dustMat.uniforms.uPixel.value = this.dpr * (h / 900);
  }

  // Compile every material's shaders before the first frame: in parallel where the browser
  // supports KHR_parallel_shader_compile, and without blocking the main thread (the loader keeps
  // animating). Post-processing and shadow shaders still compile in the caller's warm-up renders.
  async prepare() {
    if (!this.renderer.compileAsync) return;
    try {
      // compile the variants the composer actually uses: rendering into its buffer means no tone
      // mapping and linear output (compiling against the screen would build unused variants)
      const prev = this.renderer.getRenderTarget();
      this.renderer.setRenderTarget(this.composer.readBuffer);
      const ready = this.renderer.compileAsync(this.scene, this.camera);
      this.renderer.setRenderTarget(prev);
      await ready;
    } catch {
      // the synchronous warm-up covers anything left
    }
  }

  // World position of a named point on the hero node (for HTML labels)
  anchor(id) {
    const a = this.hero.anchors[id];
    return a ? this.hero.node.localToWorld(a.clone()) : null;
  }

  setPointer(x, y) {
    if (this.reducedMotion) return;
    this.pointer.set(x, y);
  }

  // Step quality down when the device can't keep up. Returns false when already at the floor.
  degrade() {
    const steps = [
      () => { if (this.dpr <= 1) return false; this.dpr = 1; },
      () => {
        const rts = [this.composer.renderTarget1, this.composer.renderTarget2];
        if (!rts[0].samples) return false;
        rts.forEach((rt) => { rt.samples = 0; rt.dispose(); });
      },
      () => {
        if (this.dofTaps <= 12) return false;
        this.dofTaps = 12;
        this.dof.setTaps(12);
      },
      () => {
        this.dpr = 0.8;
        this.grain.enabled = false;
        this.dofAllowed = false;
        [this.key, this.hero.rig.key].forEach((l) => {
          l.shadow.mapSize.set(1024, 1024);
          l.shadow.map?.dispose();
          l.shadow.map = null;
        });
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

  // Project a world point to CSS pixels
  project(v3, out) {
    const v = this._pv || (this._pv = new THREE.Vector3());
    v.copy(v3).project(this.camera);
    out.x = (v.x * 0.5 + 0.5) * this.canvas.clientWidth;
    out.y = (-v.y * 0.5 + 0.5) * this.canvas.clientHeight;
    out.visible = v.z < 1 && v.z > -1;
    return out;
  }

  updateCamera(p, time, dt) {
    // map p to curve parameter with an ease per segment (settles at each chapter)
    const K = this.keys;
    let i = 0;
    while (i < K.length - 2 && p > K[i + 1][0]) i++;
    const a = K[i][0], b = K[i + 1][0];
    const local = ease.inOut(clamp((p - a) / (b - a)));
    const u = (i + local) / (K.length - 1);
    const pos = this.posCurve.getPoint(u);
    const tgt = this.tgtCurve.getPoint(u);

    if (this.portrait) {
      // the hero pan only makes room for desktop copy: centre the node on portrait screens
      const pan = HERO.aim.clone().multiplyScalar(1 - ease.smooth(clamp(p / HERO.midAt)));
      pos.sub(pan);
      tgt.sub(pan);
      // pull back for narrow screens
      const dir = pos.clone().sub(tgt);
      dir.multiplyScalar(1.38);
      pos.copy(tgt).add(dir);
    }

    // idle drift + pointer parallax (scaled down for close-ups so the hero doesn't swim)
    const k = 1 - Math.exp(-dt * 3);
    this.pointerS.lerp(this.pointer, k);
    const drift = (this.reducedMotion ? 0 : 1) * clamp(pos.distanceTo(tgt) / 6.5, 0.16, 1);
    pos.x += (Math.sin(time * 0.21) * 0.08 + this.pointerS.x * 0.22) * drift;
    pos.y += (Math.sin(time * 0.17) * 0.04 + this.pointerS.y * 0.12) * drift;

    this.camera.position.copy(pos);
    this.camera.lookAt(tgt);
    this.camera.updateMatrixWorld();
  }

  update(p, time, dt) {
    this.updateCamera(p, time, dt);

    /* --- hero: the compute node burns away from the accelerator outwards --- */
    const heroK = 1 - ease.smooth(range(p, T.heroOut[0], T.heroOut[1]));
    const dissolve = ease.inOut(range(p, T.heroDissolve[0], T.heroDissolve[1]));
    this.hero.update({ dissolve, lights: heroK, time, dt });

    // depth of field focused on the node, fading out as the camera pulls back
    const dofK = this.dofAllowed ? heroK : 0;
    this.dof.enabled = dofK > 0.001;
    if (this.dof.enabled) {
      const f = this._focusV || (this._focusV = new THREE.Vector3());
      f.copy(this.heroFocus).applyMatrix4(this.camera.matrixWorldInverse);
      const u = this.dof.uniforms;
      u.uFocus.value = -f.z;
      // a shallow focus only: a strong blur reads as soft focus on a light ground
      u.uAperture.value = 0.012 * this.bufferH * dofK;
      u.uMaxBlur.value = 0.022 * this.bufferH;
    }
    this.grain.uniforms.uCA.value = lerp(0.004, 0.008, heroK);
    // in the hero only true emitters bloom (LEDs, the core), not hot specular on the chassis
    this.bloom.threshold = lerp(3.3, 4.2, heroK);
    this.bloom.strength = 0.2;

    /* --- orb: rises out of the accelerator, drops to the floor, scan --- */
    const rise = range(p, T.orbRise[0], T.orbRise[1]);
    const drop = range(p, T.orbDrop[0], T.orbDrop[1]);
    const o = this.orb;
    if (p < 0.6) {
      const yRise = lerp(this.heroAcc.y + 0.02, this.orbHome.y, ease.out(rise));
      const y = lerp(yRise, 0.13, ease.in(drop));
      o.group.position.set(this.orbHome.x, y + Math.sin(time * 1.2) * 0.04 * rise * (1 - drop), this.orbHome.z);
      const fade = 1 - range(p, 0.13, 0.165);
      // small while it rises out of the chip (close camera), full size as it drops
      const sRise = lerp(0.04, 0.42, ease.outBack(rise));
      o.group.scale.setScalar(Math.max(0.0001, fade * lerp(sRise, 0.65, ease.smooth(drop))));
      o.group.visible = fade > 0.001 && rise > 0.001;
      o.rings.visible = true;
      o.rings.children.forEach((r) => (r.rotation.z += r.userData.speed * dt * (1 + drop * 6)));
      o.light.intensity = 6 * fade * rise;
      o.shellMat.uniforms.uAlpha.value = 1;
    } else {
      const c = range(p, T.core[0], T.core[1]);
      o.group.visible = c > 0;
      o.rings.visible = false;
      o.group.position.copy(this.layerCenter).add(V(0, 0.05 + Math.sin(time) * 0.03, 0));
      o.group.scale.setScalar(Math.max(0.0001, ease.outBack(c) * 0.9));
      o.light.intensity = 4 * c;
    }

    const g = this.floor.gridMat.uniforms;
    g.uTime.value = time;
    g.uScan.value = lerp(0.0, 13.0, ease.out(range(p, T.scan[0], T.scan[1])));
    g.uRing.value = range(p, 0.125, 0.14) * (1 - range(p, 0.21, 0.26));
    g.uGrid.value = range(p, T.grid[0], T.grid[1]) * (1 - 0.7 * range(p, T.gridDim[0], T.gridDim[1])) + 0.15 * range(p, 0.86, 0.95);

    // footprints
    const fp = this.footprints;
    const fpk = range(p, T.footprints[0], T.footprints[1]);
    fp.geometry.setDrawRange(0, Math.floor((fp.userData.count * fpk) / 2) * 2);
    fp.material.opacity = 0.9 * (1 - range(p, 0.42, 0.52));
    fp.visible = fpk > 0 && fp.material.opacity > 0.01;

    /* --- blueprint drafting --- */
    const bpAlpha = range(p, 0.225, 0.245) * (1 - range(p, T.blueprintFade[0], T.blueprintFade[1]));
    this.blueprints.forEach((b) => {
      const span = T.blueprint[1] - T.blueprint[0];
      const s0 = T.blueprint[0] + b.delay * span * 0.6;
      const k = range(p, s0, s0 + span * 0.4);
      b.lines.geometry.setDrawRange(0, Math.floor((b.lines.userData.count * ease.smooth(k)) / 2) * 2);
      b.lines.material.opacity = bpAlpha * 0.9;
      b.lines.visible = k > 0 && bpAlpha > 0.005;
    });

    /* --- physical assembly --- */
    this.anims.forEach((a) => {
      const t = range(p, a.win[0], a.win[1]);
      const e = a.ease(t);
      const inv = 1 - e;
      a.obj.visible = t > 0;
      if (a.pos) a.obj.position.set(a.base.pos.x + a.pos[0] * inv, a.base.pos.y + a.pos[1] * inv, a.base.pos.z + a.pos[2] * inv);
      if (a.rot) a.obj.rotation.set(a.base.rot.x + a.rot[0] * inv, a.base.rot.y + a.rot[1] * inv, a.base.rot.z + a.rot[2] * inv);
      if (a.scale) a.obj.scale.set(lerp(a.scale[0], 1, e) * a.base.scale.x, lerp(a.scale[1], 1, e) * a.base.scale.y, lerp(a.scale[2], 1, e) * a.base.scale.z);
    });
    this.rack.devices.forEach((d) => {
      const t = range(p, d.win[0], d.win[1]);
      const e = ease.outQuart(t);
      d.group.visible = t > 0;
      d.group.position.z = d.baseZ + (1 - e) * 0.6;
      d.group.scale.y = Math.max(0.001, Math.min(1, t * 5));
    });
    const patchK = range(p, T.servers[1] - 0.01, T.servers[1] + 0.03);
    this.rack.patchTubes.forEach((tube, i) => {
      const k = clamp(patchK * 1.6 - i * 0.08);
      tube.geometry.setDrawRange(0, Math.floor(k * 24) * 6 * 6);
      tube.visible = k > 0;
    });
    this.floorBox.visible = p > T.trunk[0];

    /* --- cables --- */
    const trunkK = range(p, T.trunk[0], T.trunk[1]);
    this.trunk.forEach((c, i) => c.setGrow(ease.inOut(clamp(trunkK * 1.15 - i * 0.07))));
    const deskK = range(p, T.deskCables[0], T.deskCables[1]);
    this.deskCables.forEach((c, i) => c.setGrow(ease.inOut(clamp(deskK * 1.2 - i * 0.1))));
    // floor data pulses run from Run onwards; once the story lifts to the intelligence layer they
    // drop to a low glow, since the end camera has the trunk large in the foreground
    const pulse = range(p, T.pulses[0], T.pulses[1]) * lerp(1, 0.32, ease.smooth(range(p, 0.86, 0.93)));
    [...this.trunk, ...this.deskCables].forEach((c) => c.setPulse(time, pulse * 0.9));

    /* --- run: lights, LEDs, screens --- */
    // a daylight studio: the lights stay up through the hero (dimmed a little so the node's own key shapes it)
    const lights = ease.smooth(range(p, T.lightsOn[0], T.lightsOn[1]));
    this.key.intensity = lerp(32, 58, lights) * lerp(1, 0.6, heroK);
    this.hemi.intensity = lerp(0.3, 0.38, lights) * lerp(1, 0.85, heroK);
    this.rim.intensity = 0.9 * lerp(1, 0.7, heroK);
    this.fill.intensity = 0.35 * lerp(1, 0.7, heroK);
    const led = range(p, T.leds[0], T.leds[1]);
    this.rack.setLeds(time, led);
    // a lit strip, but below the bloom threshold so it stays a crisp line on the dark rack
    this.rack.crown.material.color.copy(CROWN).multiplyScalar(led);
    this.rackLight.intensity = led * 0.6;

    const boot = range(p, T.boot[0], T.boot[1]);
    [[this.ws.parts.monL, this.screens.left], [this.ws.parts.monR, this.screens.right]].forEach(([mon, scr], i) => {
      const b = clamp(boot * 1.1 - i * 0.06);
      scr.update(time, b);
      mon.userData.screen.material.emissiveIntensity = b > 0 ? lerp(0.15, 1.25, Math.min(1, b * 3)) : 0;
      mon.userData.led.material.color.setRGB(b > 0 ? 0.6 : 0, b > 0 ? 1.6 : 0, b > 0 ? 3 : 0);
    });
    this.screenLight.intensity = boot > 0 ? lerp(0.02, 0.12, Math.min(1, boot * 2)) : 0;

    /* --- secure: shield --- */
    const sh = range(p, T.shield[0], T.shield[1]);
    const settle = range(p, T.shieldSettle[0], T.shieldSettle[1]);
    this.shield.dome.visible = sh > 0;
    this.shield.mat.uniforms.uReveal.value = lerp(-0.02, 1.08, ease.inOut(sh));
    this.shield.mat.uniforms.uOpacity.value = lerp(0.42, 0.14, settle);
    this.shield.mat.uniforms.uTime.value = time;
    this.shield.ringMat.opacity = Math.min(1, sh * 4) * lerp(0.9, 0.35, settle);
    this.shield.ring.visible = sh > 0;

    /* --- elevate: beams + intelligence layer --- */
    const bk = range(p, T.beams[0], T.beams[1]);
    this.beams.forEach((b, i) => {
      b.setGrow(ease.inOut(clamp(bk * 1.3 - i * 0.15)));
      b.setPulse(time, bk > 0 ? 0.85 : 0);
    });
    const L = this.layer;
    const lk = range(p, T.layer[0], T.layer[1]);
    L.group.visible = lk > 0;
    if (lk > 0) {
      // held at a fixed angle: a turning ring of thin parts crawls at low frame rates (no MSAA).
      // The disc's light sweep and the bobbing nodes carry the motion instead.
      L.group.rotation.y = 0.6;
      L.discMat.uniforms.uTime.value = time;
      L.discMat.uniforms.uOpacity.value = ease.smooth(range(p, T.layer[0], T.layer[0] + 0.04));
      L.ringMat.opacity = range(p, T.layer[0], T.layer[0] + 0.03);
      L.nodeMeshes.forEach((n, i) => {
        const s0 = T.layer[0] + 0.015 + n.userData.delay * 0.045;
        const k = range(p, s0, s0 + 0.025);
        const base = i < 6 ? 0.07 : 0.12;
        n.scale.setScalar(Math.max(0.0001, ease.outBack(k) * base));
        n.visible = k > 0;
        n.position.y = n.userData.baseY + Math.sin(time * 1.3 + i) * 0.014;
      });
      const linkK = range(p, T.layer[0] + 0.04, T.layer[1]);
      // whole triangles only (the links are drawn in order, so they grow out link by link)
      L.links.geometry.setDrawRange(0, Math.floor((L.links.userData.count * linkK) / 3) * 3);
    }

    /* --- atmosphere --- */
    this.dust.mat.uniforms.uTime.value = time;
    this.grain.uniforms.uTime.value = time;
  }

  render() {
    this.composer.render();
  }

  // Free every GPU resource. Called when the story unmounts (e.g. navigating to another page).
  dispose() {
    const textures = new Set();
    const collect = (v) => { if (v && v.isTexture) textures.add(v); };
    this.scene.traverse((o) => {
      o.geometry?.dispose();
      o.geometry?.userData?.proxy?.dispose?.();
      if (o.isLight && o.shadow) o.shadow.dispose();
      const mats = Array.isArray(o.material) ? o.material : o.material ? [o.material] : [];
      mats.forEach((m) => {
        Object.values(m).forEach(collect);
        if (m.uniforms) Object.values(m.uniforms).forEach((u) => collect(u?.value));
        m.dispose();
      });
    });
    collect(this.scene.environment);
    textures.forEach((t) => t.dispose());
    this.composer.passes.forEach((p) => p.dispose?.());
    this.composer.dispose();
    this.renderer.dispose();
    this.renderer.forceContextLoss();
  }
}
