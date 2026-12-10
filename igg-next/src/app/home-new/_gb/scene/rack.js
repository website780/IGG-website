import * as THREE from 'three';
import { rbox, mesh } from './materials.js';

const U = 0.0445;
const DEV_W = 0.483;
const DEV_D = 0.7;
const FRONT_Z = 0.43;

// Device stack from the bottom up: [kind, units]
const STACK = [
  ['ups', 3], ['blank', 1], ['storage', 4], ['storage', 4], ['blank', 1],
  ['server2u', 2], ['server2u', 2], ['server2u', 2], ['server2u', 2], ['blank', 2],
  ['server1u', 1], ['server1u', 1], ['server1u', 1], ['server1u', 1], ['server1u', 1], ['server1u', 1],
  ['blank', 1], ['server1u', 1], ['server1u', 1], ['blank', 2],
  ['manager', 1], ['patch', 1], ['manager', 1], ['switch', 1], ['switch', 1],
];

const LED_COL = {
  green: new THREE.Color(0.2, 2.6, 1.1),
  gold: new THREE.Color(3.088, 3.816, 4.412),
  blue: new THREE.Color(2.316, 2.338, 2.357), // cool white: the hero has no blue
  amber: new THREE.Color(2.8, 1.2, 0.2),
};

function ledLayout(kind, h) {
  // returns [px, py, H, colorKey, mode] in texture pixel space (1024 wide)
  const out = [];
  const H = kind === 'storage' ? 384 : kind === 'server2u' || kind === 'ups' ? 192 : 96;
  if (kind === 'switch') {
    for (let r = 0; r < 2; r++) for (let i = 0; i < 24; i++) {
      out.push([120 + i * 30 + Math.floor(i / 6) * 14 + 6, 14 + r * 38 + 4, H, i % 7 === 0 ? 'amber' : 'green', 'act']);
    }
    out.push([60, 22, H, 'blue', 'steady']);
  } else if (kind === 'server1u' || kind === 'server2u' || kind === 'storage') {
    const rows = kind === 'storage' ? 4 : kind === 'server2u' ? 2 : 1;
    const bayW = kind === 'storage' ? 70 : 78;
    const bays = kind === 'storage' ? 12 : 8;
    const rowH = (H - 16) / rows;
    for (let r = 0; r < rows; r++) for (let i = 0; i < bays; i++) {
      out.push([60 + i * (bayW + 6) + bayW - 10, 8 + r * rowH + 6, H, 'gold', 'act']);
    }
    out.push([1024 - 92, H / 2 - 8, H, 'green', 'steady']);
    out.push([1024 - 92, H / 2 + 8, H, 'blue', 'slow']);
  } else if (kind === 'ups') {
    for (let i = 0; i < 5; i++) out.push([700 + i * 24, H / 2, H, i < 4 ? 'green' : 'amber', 'steady']);
  }
  return out.map(([px, py, HH, c, mode]) => ({ x: (px / 1024 - 0.5) * DEV_W, y: (0.5 - py / HH) * h, c, mode }));
}

export function createRack(M) {
  const root = new THREE.Group();
  root.name = 'rack';
  const frame = new THREE.Group();
  frame.name = 'rackFrame';
  root.add(frame);

  const plinth = mesh(rbox(0.6, 0.08, 1.0, 0.01), M.frame);
  plinth.position.y = 0.05;
  const top = mesh(rbox(0.6, 0.04, 1.0, 0.012), M.frame);
  top.position.y = 1.99;
  frame.add(plinth, top);
  for (const sx of [-0.294, 0.294]) {
    const side = mesh(rbox(0.012, 1.86, 0.98, 0.004), M.frameLight);
    side.position.set(sx, 1.02, 0);
    frame.add(side);
  }
  for (const sx of [-0.28, 0.28]) for (const sz of [-0.48, 0.48]) {
    const post = mesh(rbox(0.035, 1.9, 0.035, 0.006), M.frame);
    post.position.set(sx, 1.0, sz);
    frame.add(post);
  }
  const back = mesh(new THREE.BoxGeometry(0.57, 1.86, 0.01), M.frame);
  back.position.set(0, 1.02, -0.488);
  frame.add(back);
  for (const sx of [-0.249, 0.249]) {
    const rail = mesh(new THREE.BoxGeometry(0.016, 1.86, 0.02), M.alu);
    rail.position.set(sx, 1.02, FRONT_Z + 0.004);
    frame.add(rail);
  }
  for (const sx of [-0.22, 0.22]) for (const sz of [-0.4, 0.4]) {
    const foot = mesh(new THREE.CylinderGeometry(0.02, 0.024, 0.012, 16), M.rubber);
    foot.position.set(sx, 0.006, sz);
    frame.add(foot);
  }
  // crown light strip (glows when the rack comes online)
  const crownMat = new THREE.MeshBasicMaterial({ color: '#000000', toneMapped: false });
  const crown = mesh(new THREE.BoxGeometry(0.5, 0.008, 0.006), crownMat, { cast: false });
  crown.position.set(0, 1.955, 0.503);
  crown.userData.noBlueprint = true;
  frame.add(crown);

  // devices
  const devices = new THREE.Group();
  devices.name = 'rackDevices';
  root.add(devices);
  const ledGeo = new THREE.BoxGeometry(0.0055, 0.0032, 0.002);
  const ledMat = new THREE.MeshBasicMaterial({ color: '#ffffff', toneMapped: false });
  const sideMat = M.frame;
  const list = [];
  let y = 0.1;
  let seed = 11;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  STACK.forEach(([kind, units]) => {
    const h = units * U - 0.0015;
    const texKey = kind === 'ups' ? 'server2u' : kind;
    const frontMat = new THREE.MeshStandardMaterial({ map: M.devices[texKey], roughness: 0.55, metalness: 0.35, envMapIntensity: 0.6 });
    const geo = new THREE.BoxGeometry(DEV_W, h, DEV_D);
    geo.userData.proxy = geo;
    const dev = new THREE.Mesh(geo, [sideMat, sideMat, sideMat, sideMat, frontMat, sideMat]);
    dev.castShadow = dev.receiveShadow = true;
    const g = new THREE.Group();
    g.position.set(0, y + h / 2, FRONT_Z - DEV_D / 2);
    g.add(dev);
    const leds = ledLayout(kind, h);
    let inst = null;
    if (leds.length) {
      inst = new THREE.InstancedMesh(ledGeo, ledMat, leds.length);
      inst.userData.noBlueprint = true;
      const m = new THREE.Matrix4();
      leds.forEach((l, i) => {
        m.makeTranslation(l.x, l.y, DEV_D / 2 + 0.0011);
        inst.setMatrixAt(i, m);
        inst.setColorAt(i, new THREE.Color(0, 0, 0));
        l.rate = l.mode === 'act' ? 6 + rnd() * 18 : l.mode === 'slow' ? 1.2 : 0;
        l.phase = rnd() * 100;
        l.duty = 0.35 + rnd() * 0.5;
      });
      g.add(inst);
    }
    devices.add(g);
    list.push({ kind, group: g, leds, inst, baseZ: g.position.z, y });
    y += units * U;
  });

  // patch cables between switch and patch panel
  const swDev = list.filter((d) => d.kind === 'switch')[0];
  const patchDev = list.find((d) => d.kind === 'patch');
  const patch = new THREE.Group();
  patch.name = 'patchCables';
  const pc = [M.cable.green, M.cable.fiber, M.cable.grey, M.cable.green, M.cable.fiber, M.cable.green, M.cable.grey, M.cable.green];
  const patchTubes = [];
  for (let i = 0; i < 8; i++) {
    const x0 = (((120 + i * 30 + Math.floor(i / 6) * 14 + 12) / 1024) - 0.5) * DEV_W;
    const x1 = (((120 + i * 32 + 12) / 1024) - 0.5) * DEV_W;
    const y0 = swDev.group.position.y + 0.006;
    const y1 = patchDev.group.position.y;
    const zf = FRONT_Z + 0.005;
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(x0, y0, zf), new THREE.Vector3(x0, y0, zf + 0.04),
      new THREE.Vector3((x0 + x1) / 2 + 0.01, (y0 + y1) / 2 - 0.02, zf + 0.07),
      new THREE.Vector3(x1, y1, zf + 0.04), new THREE.Vector3(x1, y1, zf),
    ]);
    const tube = mesh(new THREE.TubeGeometry(curve, 24, 0.0028, 6, false), pc[i], { cast: false });
    tube.userData.noBlueprint = true;
    tube.geometry.setDrawRange(0, 0);
    patch.add(tube);
    patchTubes.push(tube);
  }
  root.add(patch);

  return {
    root, frame, devices: list, patchTubes, crown,
    setLeds(time, on) {
      const n = list.length;
      const c = new THREE.Color();
      list.forEach((d, di) => {
        if (!d.inst) return;
        // cascade from the top of the rack downwards
        const k = THREE.MathUtils.clamp(on * 1.25 - (1 - di / n) * 0.25 - 0.0, 0, 1);
        const lit = k > 0.02;
        d.leds.forEach((l, i) => {
          let v = 0;
          if (lit) {
            if (l.mode === 'steady') v = 1;
            else if (l.mode === 'slow') v = 0.35 + 0.65 * (Math.sin(time * l.rate + l.phase) > 0 ? 1 : 0);
            else {
              const s = Math.sin(time * l.rate + l.phase) + Math.sin(time * l.rate * 0.37 + l.phase * 2);
              v = s > (1 - l.duty) * 1.2 ? 1 : 0.12;
            }
            v *= Math.min(1, k * 3);
          }
          c.copy(LED_COL[l.c]).multiplyScalar(v);
          d.inst.setColorAt(i, c);
        });
        d.inst.instanceColor.needsUpdate = true;
      });
    },
  };
}
