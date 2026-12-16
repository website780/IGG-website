import * as THREE from 'three';
import { rbox, mesh } from './materials.js';

const DESK_Y = 0.76; // top surface height

function part(name, x = 0, y = 0, z = 0, ry = 0) {
  const g = new THREE.Group();
  g.name = name;
  g.position.set(x, y, z);
  g.rotation.y = ry;
  return g;
}

function createDesk(M) {
  const legs = part('deskLegs');
  for (const sx of [-0.76, 0.76]) {
    const col = mesh(rbox(0.065, 0.695, 0.065, 0.006), M.frame);
    col.position.set(sx, 0.3775, 0);
    const foot = mesh(rbox(0.07, 0.03, 0.74, 0.008), M.frame);
    foot.position.set(sx, 0.017, 0);
    const bracket = mesh(rbox(0.055, 0.024, 0.68, 0.004), M.frame);
    bracket.position.set(sx, 0.713, 0);
    legs.add(col, foot, bracket);
    for (const sz of [-0.34, 0.34]) {
      const pad = mesh(new THREE.CylinderGeometry(0.018, 0.02, 0.006, 16), M.rubber);
      pad.position.set(sx, 0.003, sz);
      legs.add(pad);
    }
  }
  const beam = mesh(rbox(1.46, 0.05, 0.03, 0.004), M.frame);
  beam.position.set(0, 0.66, -0.2);
  legs.add(beam);
  // cable tray
  const trayB = mesh(new THREE.BoxGeometry(1.0, 0.004, 0.11), M.frameLight);
  trayB.position.set(-0.1, 0.62, -0.28);
  const trayW = mesh(new THREE.BoxGeometry(1.0, 0.07, 0.004), M.frameLight);
  trayW.position.set(-0.1, 0.655, -0.335);
  const trayF = mesh(new THREE.BoxGeometry(1.0, 0.035, 0.004), M.frameLight);
  trayF.position.set(-0.1, 0.637, -0.225);
  legs.add(trayB, trayW, trayF);

  const top = part('deskTop');
  const slab = mesh(rbox(1.7, 0.035, 0.8, 0.012, 3), M.wood, { name: 'deskSlab' });
  slab.position.y = DESK_Y - 0.0175;
  top.add(slab);
  // grommet
  const grom = mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.037, 24), M.aluDark);
  grom.position.set(-0.1, DESK_Y - 0.0175, -0.33);
  top.add(grom);
  return { legs, top };
}

function createMonitor(M, screenTex, name) {
  const g = part(name);
  const base = mesh(rbox(0.24, 0.012, 0.17, 0.005), M.alu);
  base.position.set(0, 0.006, -0.03);
  const neck = mesh(rbox(0.05, 0.34, 0.018, 0.006), M.alu);
  neck.position.set(0, 0.175, -0.085);
  neck.rotation.x = -0.1;
  const body = mesh(rbox(0.615, 0.365, 0.022, 0.009, 3), M.aluDark);
  body.position.set(0, 0.33, -0.05);
  const back = mesh(rbox(0.3, 0.2, 0.035, 0.014, 3), M.aluDark);
  back.position.set(0, 0.32, -0.075);
  const screenMat = new THREE.MeshStandardMaterial({
    color: '#030305', roughness: 0.16, metalness: 0.0, envMapIntensity: 0.55,
    emissive: '#ffffff', emissiveMap: screenTex, emissiveIntensity: 0,
  });
  const screen = mesh(new THREE.PlaneGeometry(0.597, 0.336), screenMat, { cast: false, name: 'screen' });
  screen.position.set(0, 0.335, -0.0385);
  screen.userData.noBlueprint = true;
  // tiny power LED under the bezel
  const led = mesh(new THREE.BoxGeometry(0.006, 0.002, 0.002), new THREE.MeshBasicMaterial({ color: '#000000', toneMapped: false }), { cast: false, name: 'led' });
  led.position.set(0.27, 0.15, -0.0385);
  led.userData.noBlueprint = true;
  g.add(base, neck, body, back, screen, led);
  g.userData.screen = screen;
  g.userData.led = led;
  return g;
}

function createKeyboard(M) {
  const g = part('keyboard');
  const base = mesh(rbox(0.34, 0.012, 0.125, 0.005), M.aluMatte);
  base.position.y = 0.006;
  base.rotation.x = 0.03;
  g.add(base);
  const keyGeo = rbox(0.0172, 0.008, 0.0172, 0.003, 1);
  const layout = [];
  const pitch = 0.0198;
  for (let r = 0; r < 4; r++) {
    for (let c = 0; c < 15; c++) layout.push([-0.1485 + c * pitch + (r % 2) * 0.004, 0.026 - r * pitch, 1]);
  }
  // bottom row with space bar
  [[-0.1485, 1], [-0.1287, 1], [-0.1089, 1.2]].forEach(([x, s]) => layout.push([x, -0.0534, s]));
  layout.push([-0.0255, -0.0534, 6.6]);
  [[0.06, 1], [0.08, 1], [0.105, 1], [0.125, 1], [0.145, 1]].forEach(([x, s]) => layout.push([x, -0.0534, s]));
  const keys = new THREE.InstancedMesh(keyGeo, M.keycap, layout.length);
  keys.castShadow = true;
  keys.receiveShadow = true;
  keys.userData.noBlueprint = true;
  const m = new THREE.Matrix4();
  layout.forEach(([x, z, s], i) => {
    m.compose(new THREE.Vector3(x + (s - 1) * 0.0086, 0.016, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(0.03, 0, 0)), new THREE.Vector3(s, 1, 1));
    keys.setMatrixAt(i, m);
  });
  g.add(keys);
  return g;
}

function createMouse(M) {
  const g = part('mouse');
  const body = mesh(new THREE.SphereGeometry(1, 32, 16), M.plastic);
  body.scale.set(0.032, 0.019, 0.058);
  body.position.y = 0.0;
  const wheel = mesh(new THREE.CylinderGeometry(0.0045, 0.0045, 0.004, 12), M.rubber);
  wheel.rotation.z = Math.PI / 2;
  wheel.position.set(0, 0.0185, -0.022);
  g.add(body, wheel);
  return g;
}

function createChair(M) {
  const g = part('chair');
  // five-star base
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2;
    const arm = new THREE.Group();
    arm.rotation.y = a;
    const bar = mesh(rbox(0.3, 0.03, 0.045, 0.01), M.aluDark);
    bar.position.set(0.16, 0.085, 0);
    bar.rotation.z = -0.06;
    const caster = mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.03, 20), M.plastic);
    caster.rotation.x = Math.PI / 2;
    caster.position.set(0.3, 0.028, 0);
    const fork = mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.05, 8), M.chrome);
    fork.position.set(0.3, 0.06, 0);
    arm.add(bar, caster, fork);
    g.add(arm);
  }
  const hub = mesh(new THREE.CylinderGeometry(0.05, 0.06, 0.06, 24), M.aluDark);
  hub.position.y = 0.1;
  const lift = mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.28, 20), M.chrome);
  lift.position.y = 0.26;
  const mech = mesh(rbox(0.22, 0.05, 0.22, 0.01), M.plastic);
  mech.position.y = 0.41;
  const seat = mesh(rbox(0.5, 0.075, 0.48, 0.032, 4), M.fabric);
  seat.position.y = 0.47;
  const spine = mesh(rbox(0.06, 0.34, 0.03, 0.01), M.aluDark);
  spine.position.set(0, 0.6, 0.255);
  spine.rotation.x = -0.12;
  const back = mesh(rbox(0.46, 0.56, 0.055, 0.04, 4), M.mesh);
  back.position.set(0, 0.88, 0.27);
  back.rotation.x = -0.1;
  const lumbar = mesh(rbox(0.3, 0.08, 0.03, 0.012), M.plastic);
  lumbar.position.set(0, 0.74, 0.245);
  lumbar.rotation.x = -0.1;
  g.add(hub, lift, mech, seat, spine, back, lumbar);
  for (const sx of [-0.27, 0.27]) {
    const post = mesh(rbox(0.03, 0.2, 0.04, 0.01), M.plastic);
    post.position.set(sx, 0.57, 0.05);
    const pad = mesh(rbox(0.065, 0.026, 0.25, 0.012), M.plastic);
    pad.position.set(sx, 0.68, 0.02);
    g.add(post, pad);
  }
  return g;
}

function createPlant(M) {
  const g = part('plant');
  const pot = mesh(new THREE.CylinderGeometry(0.058, 0.046, 0.12, 40), M.ceramic);
  pot.position.y = 0.06;
  const soil = mesh(new THREE.CylinderGeometry(0.054, 0.054, 0.004, 32), M.soil, { cast: false });
  soil.position.y = 0.112;
  g.add(pot, soil);
  const leafGeo = new THREE.SphereGeometry(1, 16, 12);
  let s = 3;
  const rnd = () => ((s = (s * 9301 + 49297) % 233280) / 233280);
  for (let i = 0; i < 11; i++) {
    const a = (i / 11) * Math.PI * 2 + rnd() * 0.4;
    const h = 0.13 + rnd() * 0.1;
    const leaf = mesh(leafGeo, M.leaf);
    leaf.scale.set(0.017, h, 0.004);
    const r = 0.012 + rnd() * 0.02;
    leaf.position.set(Math.cos(a) * r, 0.11 + h * 0.85, Math.sin(a) * r);
    leaf.rotation.set(Math.sin(a) * (0.12 + rnd() * 0.2), -a, -Math.cos(a) * (0.12 + rnd() * 0.2));
    leaf.userData.noBlueprint = true;
    g.add(leaf);
  }
  return g;
}

function createMug(M) {
  const g = part('mug');
  const profile = [
    new THREE.Vector2(0.0, 0.0), new THREE.Vector2(0.036, 0.0), new THREE.Vector2(0.04, 0.004),
    new THREE.Vector2(0.041, 0.095), new THREE.Vector2(0.037, 0.095), new THREE.Vector2(0.035, 0.01), new THREE.Vector2(0.0, 0.01),
  ];
  const body = mesh(new THREE.LatheGeometry(profile, 40), M.mug);
  const coffee = mesh(new THREE.CircleGeometry(0.035, 32), new THREE.MeshStandardMaterial({ color: '#1e120a', roughness: 0.15 }), { cast: false });
  coffee.rotation.x = -Math.PI / 2;
  coffee.position.y = 0.072;
  coffee.userData.noBlueprint = true;
  const handle = mesh(new THREE.TorusGeometry(0.024, 0.0065, 12, 24, Math.PI), M.mug);
  handle.rotation.z = -Math.PI / 2;
  handle.position.set(0.04, 0.05, 0);
  g.add(body, coffee, handle);
  return g;
}

function createPhone(M) {
  const g = part('phone');
  const body = mesh(rbox(0.074, 0.008, 0.155, 0.006, 3), M.aluDark);
  body.position.y = 0.004;
  const glass = mesh(new THREE.PlaneGeometry(0.068, 0.148), new THREE.MeshStandardMaterial({ color: '#050507', roughness: 0.08, metalness: 0.2 }), { cast: false });
  glass.rotation.x = -Math.PI / 2;
  glass.position.y = 0.0082;
  glass.userData.noBlueprint = true;
  g.add(body, glass);
  return g;
}

function createMat(M) {
  const g = part('mat');
  const m = mesh(rbox(0.92, 0.003, 0.34, 0.0014, 2), M.mat, { cast: false });
  m.position.y = 0.0015;
  g.add(m);
  return g;
}

export function createWorkstation(M, screens) {
  const root = new THREE.Group();
  root.name = 'workstation';
  const { legs, top } = createDesk(M);

  const monL = createMonitor(M, screens.left.texture, 'monL');
  monL.position.set(-0.33, DESK_Y, -0.2);
  monL.rotation.y = 0.2;
  const monR = createMonitor(M, screens.right.texture, 'monR');
  monR.position.set(0.33, DESK_Y, -0.2);
  monR.rotation.y = -0.2;

  const keyboard = createKeyboard(M);
  keyboard.position.set(-0.02, DESK_Y + 0.003, 0.13);
  const mouse = createMouse(M);
  mouse.position.set(0.3, DESK_Y + 0.003 + 0.016, 0.15);
  mouse.rotation.y = -0.12;
  const mat = createMat(M);
  mat.position.set(0.05, DESK_Y, 0.13);
  const phone = createPhone(M);
  phone.position.set(-0.42, DESK_Y, 0.17);
  phone.rotation.y = 0.18;
  const plant = createPlant(M);
  plant.position.set(0.72, DESK_Y, -0.24);
  const mug = createMug(M);
  mug.position.set(-0.64, DESK_Y, 0.02);
  mug.rotation.y = 2.4;
  const chair = createChair(M);
  chair.position.set(-0.28, 0, 0.98);
  chair.rotation.y = 0.55;

  const parts = { deskLegs: legs, deskTop: top, monL, monR, keyboard, mouse, mat, phone, plant, mug, chair };
  Object.values(parts).forEach((p) => root.add(p));
  return { root, parts, deskY: DESK_Y };
}
