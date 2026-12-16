import * as THREE from 'three';
import { makeCards, cardGeometry, KINDS, COLS, ROWS, CARD_W, CARD_H } from './cards.js';
import { Shadows, makeBoard, makeGate, makeLine, makeSheet, makeThreads, BOARD_TOP } from './props.js';
import {
  T, MOVES, SCENE, SITES, LINKS, FAILS, DETOUR, GATE, CLOUDS, TABLE, GROUPS, TAPS, SHEET,
  clamp, lerp, range, smooth, inOut, outCubic, incident, presence,
} from './plan.js';

/*
 * The homepage story: a few hundred small software cards that drift as one calm sheet behind the headline,
 * then rearrange themselves to show what each IGG service does, and end together under the Intelligence Layer.
 *
 * Everything is light, so nothing here relies on glow: the cards are solid, the page background shows through
 * a transparent canvas, and depth comes from soft shadows computed per card. No post-processing and no tone
 * mapping, so white stays white and text stays sharp.
 *
 * Every card has a pose in each scene (place, tilt, size, colour, which event it shows). Scrolling blends from
 * one scene's pose to the next with a small delay per card, so a scene breaks up and resettles rather than
 * sliding as a block. A card a scene has no use for shrinks away near where it was, and returns the same way.
 */

const PILE_GAP = 0.55;
const FOG = '#f1ecf9';
const C = (hex) => new THREE.Color(hex);
const WHITE = C('#ffffff'), PURPLE = C('#9354cd'), AMBER = C('#ffc65c'), GREEN = C('#c9efd9'), RED = C('#d63c43'), LILAC = C('#dccdf3');
const PAD = C('#fbf9fe'), PAD_AMBER = C('#ffefcf');

// where the camera stands in each scene: what it looks at, how far, how high, from which side, and how far the
// subject is pushed to the right of the copy (sx, share of the width) or above it on phones (sy, share of the height)
const SHOTS = {
  wide: [
    { at: [1.1, 0, -0.9], dist: 13.2, elev: 0.62, az: 0.1, sx: 0.13 },
    { at: [0.2, 0, -0.5], dist: 21.5, elev: 0.86, az: -0.2, sx: 0.185 },
    { at: [0.2, 0.3, 0.5], dist: 18.5, elev: 0.6, az: 0.72, sx: 0.19 },
    { at: [0, 0.35, 0.75], dist: 18.8, elev: 0.6, az: 0.3, sx: 0.205 },
    { at: [0, 0, -0.1], dist: 15.6, elev: 1.02, az: -0.1, sx: 0.2 },
    { at: [0, 0.75, 0.1], dist: 17.4, elev: 0.54, az: 0.4, sx: 0.2 },
  ],
  phone: [
    { at: [1.1, 0, -0.9], dist: 13.5, elev: 0.78, az: 0.1, sy: 0.17 },
    { at: [0.2, 0, -0.5], dist: 20, elev: 0.98, az: -0.2, sy: 0.145 },
    { at: [0, 0.3, 0.9], dist: 16.5, elev: 0.74, az: 0.66, sy: 0.17 },
    { at: [0.15, 0.3, 0.9], dist: 21.6, elev: 0.74, az: 0.18, sy: 0.17 },
    { at: [0, 0, 0], dist: 14.8, elev: 1.02, az: -0.06, sy: 0.165 },
    { at: [0, 0.7, 0], dist: 19.8, elev: 0.66, az: 0.22, sy: 0.165 },
  ],
};

// a small seeded random, so the layout is the same on every visit
function seeded(seed) {
  let s = seed;
  return () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
}

const pose = () => ({ x: 0, y: 0, z: 0, sx: 0, sz: 0, yaw: 0, s: 1, on: 0, sh: 1, ink: 1, kind: 0, rest: false, c: new THREE.Color() });

export class TilesWorld {
  constructor(canvas, { mobile = false, reducedMotion = false } = {}) {
    this.mobile = mobile;
    this.still = reducedMotion;
    this.canvas = canvas;
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    const r = (this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' }));
    r.setPixelRatio(this.dpr);
    r.setClearColor(0xffffff, 0);

    this.scene = new THREE.Scene();
    this.scene.fog = new THREE.Fog(FOG, 17, 34);
    this.camera = new THREE.PerspectiveCamera(28, 1, 0.5, 90);
    this.scene.add(new THREE.HemisphereLight(0xffffff, 0xe6dbf5, 1.95));
    const sun = new THREE.DirectionalLight(0xffffff, 1.65);
    sun.position.set(-4, 9, 4.5);
    this.scene.add(sun);

    this.intro = reducedMotion ? 1 : 0;
    this.started = false;
    this.flow = 0;
    this.pointer = { x: 0, y: 0, tx: 0, ty: 0, on: 0 };
    this.hit = new THREE.Vector3(99, 0, 99);
    this.ray = new THREE.Raycaster();
    this.ground = new THREE.Plane(new THREE.Vector3(0, 1, 0), -0.4);
    // on a phone the network is drawn narrower, so every site fits across the screen
    this.sites = mobile ? SITES.map((p) => ({ ...p, x: p.x * 0.64, z: p.z })) : SITES;
    this.lost = SITES.findIndex((s) => s.id === 'warehouse');

    this.m4 = new THREE.Matrix4();
    this.vp = new THREE.Matrix4();
    this.q = new THREE.Quaternion();
    this.qy = new THREE.Quaternion();
    this.up = new THREE.Vector3(0, 1, 0);
    this.v = new THREE.Vector3();
    this.vs = new THREE.Vector3();
    this.look = new THREE.Vector3();
    this.A = pose();
    this.B = pose();
    this.poses = [this.drift, this.network, this.gatePose, this.cloudPose, this.dataPose, this.layerPose];

    this.buildCast();
    this.buildCards();
    this.buildProps();
    this.resize();
  }

  /* ---------- who plays what: every card's part in every scene ---------- */

  buildCast() {
    const rnd = seeded(71);
    const small = this.mobile;
    // the drifting sheet is a lattice of lanes, with some places left empty so it reads as loose
    const lanes = small ? 12 : 17, per = small ? 17 : 27;
    this.lane = { count: lanes, per, dx: 1.16, dz: 0.76 };
    const places = [];
    for (let l = 0; l < lanes; l++) for (let i = 0; i < per; i++) if (rnd() > 0.2) places.push([l, i]);
    // shuffled, so the cards that form a group come from all over the sheet
    for (let i = places.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [places[i], places[j]] = [places[j], places[i]]; }
    this.n = places.length;
    const kindOf = ([from, count]) => from + Math.floor(rnd() * count);
    // deals a service's events one after another, so cards lying side by side never say the same thing
    const deck = ([from, count], at = 0) => { let k = at; return () => from + (k * 5 + Math.floor(k++ / count)) % count; };

    this.cards = places.map(([lane, i]) => ({
      lane, i, wob: rnd() * 6.28, dy: (rnd() - 0.5) * 0.16, delay: rnd(), arc: 0.7 + rnd() * 1.3, purple: rnd() < 0.1, kind: kindOf(KINDS.any),
      vis: 0, net: null, gate: null, cloud: null, data: null, layer: null,
    }));
    const deal = (part, list) => list.forEach((p, k) => { const c = this.cards[k]; if (c) c[part] = p; });

    // network: cards on each site's board (the traffic between them is drawn by the links themselves)
    const net = [], managed = deck(KINDS.managed);
    SITES.forEach((s, si) => {
      for (let j = 0; j < s.c * s.r; j++) net.push({ site: si, cx: j % s.c, cz: Math.floor(j / s.c), purple: si === 0 ? j === 1 || j === 4 : rnd() < 0.07, kind: managed() });
    });
    deal('net', net);

    // checkpoint: lanes of everyday activity, and one sign-in that should not be there
    const gate = [{ role: 'threat', kind: KINDS.threat[0] }];
    this.perLane = Math.floor(GATE.len / GATE.dx);
    for (let j = 0; j < GATE.lanes * this.perLane; j++) {
      if (rnd() > 0.1) gate.push({ role: 'stream', lane: j % GATE.lanes, i: Math.floor(j / GATE.lanes), kind: rnd() < 0.5 ? kindOf(KINDS.security) : kindOf(KINDS.any) });
    }
    deal('gate', gate);

    // cloud: piles per provider; the cards on top of each pile are the ones nobody uses
    const cloud = [], running = deck(KINDS.cloud);
    CLOUDS.forEach((p, pi) => p.piles.forEach((full, q) => {
      for (let level = 0; level < full; level++) cloud.push({ p: pi, q, level, spare: level >= full - p.trim[q], top: full - 1 - level, kind: running(), purple: rnd() < 0.12 });
    }));
    this.cloudScale = 0.95;
    deal('cloud', cloud);

    // data: one card per table cell, some of them out of place until the table is tidied
    const data = [];
    for (let j = 0; j < TABLE.c * TABLE.r; j++) data.push({ cx: j % TABLE.c, cz: Math.floor(j / TABLE.c), mx: (rnd() - 0.5) * 1.3, mz: (rnd() - 0.5) * 1.1, yaw: (rnd() - 0.5) * 1.5, lift: rnd() * 0.45, odd: rnd() < 0.24, kind: KINDS.data[0] + ((j % TABLE.c) + Math.floor(j / TABLE.c) * 5) % KINDS.data[1] });
    deal('data', data);

    // intelligence layer: four cards per service
    const layer = [];
    GROUPS.forEach((g, gi) => { const next = deck(KINDS[g.id]); for (let j = 0; j < 4; j++) layer.push({ g: gi, cx: j % 2, cz: Math.floor(j / 2), kind: next(), purple: j === TAPS[gi] }); });
    deal('layer', layer);
  }

  buildCards() {
    const { n } = this;
    const geo = cardGeometry(this.mobile);
    const dyn = (size) => new THREE.InstancedBufferAttribute(new Float32Array(n * size), size).setUsage(THREE.DynamicDrawUsage);
    this.aCell = dyn(3); // which event (u, v in the artwork), and how visible its text is
    this.aCard = dyn(3); // card colour
    this.aOn = dyn(1); // 1 = white text on a dark card
    geo.setAttribute('aCell', this.aCell);
    geo.setAttribute('aCard', this.aCard);
    geo.setAttribute('aOn', this.aOn);

    this.atlas = makeCards(this.renderer, this.mobile);
    const mat = new THREE.MeshLambertMaterial();
    mat.onBeforeCompile = (sh) => {
      sh.uniforms.tCards = { value: this.atlas };
      sh.uniforms.uPurple = { value: PURPLE };
      sh.vertexShader = sh.vertexShader
        .replace('#include <common>', `#include <common>
          attribute vec3 aCell; attribute vec3 aCard; attribute float aOn;
          varying vec2 vCardUv; varying vec3 vCard; varying vec2 vOn; varying float vFace;`)
        .replace('#include <begin_vertex>', `#include <begin_vertex>
          vCardUv = aCell.xy + uv / vec2(${COLS.toFixed(1)}, ${ROWS.toFixed(1)}); vCard = aCard; vOn = vec2(aOn, aCell.z); vFace = normal.y;`);
      sh.fragmentShader = sh.fragmentShader
        .replace('#include <common>', `#include <common>
          uniform sampler2D tCards; uniform vec3 uPurple;
          varying vec2 vCardUv; varying vec3 vCard; varying vec2 vOn; varying float vFace;`)
        .replace('#include <map_fragment>', `
          // read slightly sharper than the default and thickened a little, so small titles keep their weight
          vec3 m = texture2D(tCards, vCardUv, -0.6).rgb * step(0.5, vFace) * vOn.y;
          m.r = pow(m.r, 0.9);
          vec3 ink = mix(vec3(0.0300, 0.0170, 0.0520), vec3(1.0), vOn.x);
          vec3 icon = mix(uPurple, vec3(1.0), vOn.x);
          vec3 c = mix(vCard, mix(vCard, icon, 0.16), m.b);
          c = mix(c, mix(ink, icon, m.b), m.r);
          // the colour deepens gently round the edge, so cards look soft but stacked ones still read as separate
          diffuseColor.rgb = c * mix(vec3(0.80, 0.74, 0.88), vec3(1.0), smoothstep(0.0, 0.95, vFace));`);
    };
    const mesh = (this.mesh = new THREE.InstancedMesh(geo, mat, n));
    mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    mesh.frustumCulled = false;
    this.scene.add(mesh);
  }

  /* ---------- the fixed pieces ---------- */

  buildProps() {
    const { scene } = this;
    const size = (c, r, k, pad) => [c * 1.1 * k + pad, r * 0.7 * k + pad];
    this.siteScale = 1.08;
    this.boards = [];
    const board = (sc, x, z, w, h, i, colour = PAD) => {
      const b = { ...makeBoard(w, h, colour), scene: sc, x, z, i };
      b.mesh.position.x = x;
      b.mesh.position.z = z;
      scene.add(b.mesh);
      this.boards.push(b);
      return b;
    };
    this.siteBoards = this.sites.map((s, i) => board(SCENE.network, s.x, s.z, ...size(s.c, s.r, this.siteScale, 0.2), i));
    this.tray = board(SCENE.gate, GATE.tray.x, GATE.tray.z, GATE.tray.w, GATE.tray.h, 2, C('#fdeceb'));
    // the two rows of piles stand apart, so the front ones do not hide the titles behind them
    const [cw, ch] = size(2, 2, this.cloudScale, 0.24);
    this.cloudBoards = CLOUDS.map((c, i) => board(SCENE.cloud, c.x * 1.1, c.z, cw, ch + PILE_GAP, i));
    this.tableBoard = board(SCENE.data, TABLE.x, TABLE.z, ...size(TABLE.c, TABLE.r, 0.82, 0.3), 0);
    this.groupBoards = GROUPS.map((g, i) => board(SCENE.layer, g.x, g.z, ...size(2, 2, this.siteScale, 0.2), i));

    const at = Object.fromEntries(this.sites.map((s) => [s.id, s]));
    this.links = LINKS.map(([from, to, bend], i) => {
      const a = at[from], b = at[to];
      const dx = b.x - a.x, dz = b.z - a.z, len = Math.hypot(dx, dz);
      return makeLine(new THREE.QuadraticBezierCurve3(
        new THREE.Vector3(a.x, 0, a.z),
        new THREE.Vector3((a.x + b.x) / 2 - (dz / len) * bend, 0, (a.z + b.z) / 2 + (dx / len) * bend),
        new THREE.Vector3(b.x, 0, b.z),
      ), 72, DETOUR.includes(i) || i % 2 ? 1 : -1);
    });
    this.links.forEach((l) => scene.add(l.mesh));

    // the cloud bill, drawn on the ground in front of the piles as a line that comes down
    this.spend = makeLine(new THREE.CatmullRomCurve3([[-4, 1.1], [-2.6, 1.05], [-1.1, 1.5], [0.6, 2.5], [2, 3.2], [3.7, 3.35]].map(([x, z]) => new THREE.Vector3(x, 0, z))), 110);
    scene.add(this.spend.mesh);

    this.gate = makeGate(GATE.lanes * GATE.dz + 0.5, GATE.height);
    this.sheet = makeSheet(SHEET.w, SHEET.h);
    scene.add(this.gate.group, this.sheet.group);
    // one line per service: up from the empty corner of its purple card, clear of the title, to the sheet, then across the sheet to the mark
    const taps = GROUPS.map((g, gi) => { const j = TAPS[gi]; return [g.x + (((j % 2) - 0.5) * 1.1 + 0.4) * this.siteScale, BOARD_TOP + 0.06, g.z + ((Math.floor(j / 2) - 0.5) * 0.7 - 0.2) * this.siteScale]; });
    this.threads = makeThreads(taps, SHEET.y);
    scene.add(this.threads.mesh);
    this.traces = taps.map(([x, , z]) => {
      const r = Math.hypot(x, z), l = makeLine(new THREE.LineCurve3(new THREE.Vector3(x, 0, z), new THREE.Vector3((x / r) * 0.95, 0, (z / r) * 0.95)), 24);
      l.mesh.position.y = 0.04;
      l.mesh.renderOrder = 8;
      l.mesh.visible = true;
      l.u.uHot.value = 0.6;
      this.sheet.group.add(l.mesh);
      return l;
    });

    this.shadows = new Shadows(this.n + this.boards.length + 2);
    scene.add(this.shadows.mesh);

    // places the HTML labels are pinned to
    const V = (x, y, z) => new THREE.Vector3(x, y, z);
    this.pins = {
      gate: V(0, GATE.height + 0.62, -1),
      threat: V(0, 0, 0),
      spare: V(0, 1.6, CLOUDS[1].z - 0.3),
      spend: V(3.5, 0, 3.45),
      ask: V(TABLE.x, 0.1, TABLE.z - this.tableBoard.h / 2 - 0.12),
      answer: V(this.cellX(5), 0.1, this.barZ(TABLE.r - TABLE.bars[5]) - 0.3),
      sheet: V(0, SHEET.y, -SHEET.h / 2),
    };
    this.siteBoards.forEach((b, i) => { this.pins[`site-${SITES[i].id}`] = V(b.x, 0.2, b.z - b.h / 2 - 0.08); });
    this.cloudBoards.forEach((b, i) => { this.pins[`cloud-${CLOUDS[i].id}`] = V(b.x, 0, b.z + b.h / 2 + 0.12); });
    this.groupBoards.forEach((b, i) => { this.pins[`group-${GROUPS[i].id}`] = b.z < 0 ? V(b.x, 0.2, b.z - b.h / 2 - 0.3) : V(b.x, 0, b.z + b.h / 2 + 0.08); });
    // beside its board rather than behind it, where the mark on the sheet would run into it
    const managed = this.groupBoards[0];
    this.pins['group-managed'].set(managed.x - managed.w / 2 - 0.3, 0.1, managed.z);
    TABLE.months.forEach((m, i) => { this.pins[`month-${i}`] = V(this.cellX(i), 0, TABLE.z + this.tableBoard.h / 2 + 0.06); });
  }

  cellX(cx) { return TABLE.x + (cx - (TABLE.c - 1) / 2) * 0.902; }
  cellZ(cz) { return TABLE.z + (cz - (TABLE.r - 1) / 2) * 0.574; }
  barZ(cz) { return this.cellZ(TABLE.r - 1) - (TABLE.r - 1 - cz) * 0.53; }

  /* ---------- poses, one function per scene ---------- */

  paint(out) { out.on = 1; out.c.copy(PURPLE); }

  // the sheet behind the headline: lanes of cards drifting along the diagonal over a slow swell
  drift(c, u, time, out) {
    const { count, per, dx, dz } = this.lane;
    const len = per * dx;
    const speed = 1 + 0.16 * Math.sin(c.lane * 2.4);
    const a = ((((c.i + (c.lane % 2) * 0.5) * dx + this.flow * speed) % len) + len) % len - len / 2;
    const b = (c.lane - (count - 1) / 2) * dz;
    const yaw = 0.5, cs = Math.cos(yaw), sn = Math.sin(yaw);
    const x = cs * a + sn * b, z = -sn * a + cs * b;
    const p1 = x * 0.52 + z * 0.34 - time * 0.42, p2 = z * 0.86 - x * 0.27 + time * 0.3;
    out.x = x;
    out.z = z;
    out.y = 0.78 + 0.42 * Math.sin(p1) + 0.2 * Math.sin(p2) + c.dy;
    // slope of the swell, so each card lies along it
    out.sx = 0.42 * 0.52 * Math.cos(p1) - 0.2 * 0.27 * Math.cos(p2);
    out.sz = 0.42 * 0.34 * Math.cos(p1) + 0.2 * 0.86 * Math.cos(p2);
    out.yaw = yaw;
    out.s = smooth(clamp((len / 2 - Math.abs(a)) / 1.4));
    if (c.purple) this.paint(out);
  }

  // the network: cards sit on their site's board
  network(c, u, time, out) {
    const p = c.net;
    if (!p) { out.rest = true; return; }
    out.kind = p.kind;
    if (p.purple) this.paint(out);
    const b = this.siteBoards[p.site], k = this.siteScale, s = SITES[p.site];
    out.x = b.x + (p.cx - (s.c - 1) / 2) * 1.1 * k;
    out.z = b.z + (p.cz - (s.r - 1) / 2) * 0.7 * k;
    out.y = BOARD_TOP + 0.048 + 0.012 * Math.sin(time * 0.9 + c.wob);
    out.s = k;
    if (p.site === this.lost) {
      // the warehouse: amber while cut off, then a ripple of green as it comes back
      const bad = smooth(range(u, T.fail)), step = (p.cx + p.cz) / 3;
      const back = smooth(clamp((range(u, T.online) - step * 0.5) / 0.5));
      const calm = smooth(clamp((range(u, [T.online[1] + 0.08, T.online[1] + 0.3]) - step * 0.4) / 0.6));
      out.c.lerp(AMBER, bad * (1 - back)).lerp(GREEN, back * (1 - calm));
      out.on *= 1 - bad * (1 - back * calm);
    }
  }

  // the checkpoint: everyday activity streams through and comes out checked; one sign-in is stopped and set aside
  gatePose(c, u, time, out) {
    const p = c.gate;
    if (!p) { out.rest = true; return; }
    out.kind = p.kind;
    if (p.role === 'stream') {
      const len = this.perLane * GATE.dx;
      const x = (((p.i + (p.lane % 2) * 0.5) * GATE.dx + time * 0.5) % len) - len / 2;
      out.x = x;
      out.z = (p.lane - (GATE.lanes - 1) / 2) * GATE.dz;
      out.y = 0.16 + 0.03 * Math.sin(time * 0.8 + c.wob);
      out.s = GATE.scale * smooth(clamp((len / 2 - Math.abs(x)) / 1.2));
      const checked = smooth(clamp((x + 0.25) / 0.5)) * (1 - smooth(clamp((x - 1.2) / 3)));
      out.c.lerp(GREEN, checked);
      return;
    }
    const come = outCubic(range(u, T.approach)), caught = smooth(range(u, T.caught)), away = inOut(range(u, T.isolate));
    out.x = lerp(lerp(-6.4, -0.8, come), GATE.tray.x, away);
    out.z = lerp(-0.1, GATE.tray.z, away);
    out.y = lerp(0.55, BOARD_TOP + 0.035, away) + Math.sin(Math.PI * away) * 1.25;
    out.s = lerp(1.16, 1.12, away) * smooth(clamp(come * 5));
    out.c.lerp(RED, caught);
    out.on = caught;
    this.pins.threat.set(out.x, out.y + 0.1, out.z - 0.42);
  }

  // cloud: piles of running services per provider; the spare ones turn amber and are lifted off
  cloudPose(c, u, time, out) {
    const p = c.cloud;
    if (!p) { out.rest = true; return; }
    const b = this.cloudBoards[p.p], k = this.cloudScale;
    out.kind = p.kind;
    out.x = b.x + ((p.q % 2) - 0.5) * 1.1 * k;
    out.z = b.z + (Math.floor(p.q / 2) - 0.5) * (0.7 * k + PILE_GAP);
    out.y = BOARD_TOP + 0.03 + p.level * 0.108;
    out.s = k;
    out.sh = p.level === 0 ? 1.3 : 0; // one shadow per pile, not one per card
    // the top card of each pile goes first, and a card shows its title once nothing lies on it
    const gone = (top) => smooth(clamp((range(u, T.trim) - top * 0.13 - ((p.p * 4 + p.q) % 5) * 0.05) / 0.42));
    out.ink = p.top === 0 ? 1 : p.top <= CLOUDS[p.p].trim[p.q] ? smooth(clamp(gone(p.top - 1) * 3)) : 0;
    if (p.purple && !p.spare) this.paint(out);
    if (!p.spare) return;
    out.c.lerp(AMBER, smooth(range(u, T.spot)));
    const go = gone(p.top);
    out.y += go * 1.7;
    out.x += go * 0.5;
    out.yaw = go * 0.5;
    out.s *= 1 - smooth(clamp((go - 0.35) / 0.65));
  }

  // data: records arrive in a mess, settle into a table, then the table's columns become bars
  dataPose(c, u, time, out) {
    const p = c.data;
    if (!p) { out.rest = true; return; }
    out.kind = p.kind;
    const step = (p.cx + p.cz) / (TABLE.c + TABLE.r - 2);
    const tidy = inOut(clamp((range(u, T.tidy) - step * 0.45) / 0.55));
    const chart = smooth(clamp((range(u, T.chart) - step * 0.35) / 0.65));
    const inBar = p.cz >= TABLE.r - TABLE.bars[p.cx], last = p.cx === TABLE.c - 1;
    out.x = this.cellX(p.cx) + p.mx * (1 - tidy);
    out.z = lerp(this.cellZ(p.cz), this.barZ(p.cz), chart) + p.mz * (1 - tidy);
    out.y = BOARD_TOP + 0.03 + p.lift * (1 - tidy);
    out.yaw = p.yaw * (1 - tidy);
    out.s = 0.82;
    if (p.odd) out.c.lerp(AMBER, 1 - tidy);
    if (inBar) {
      out.c.lerp(last ? PURPLE : LILAC, chart);
      out.on = last ? chart : 0;
    } else {
      out.y += chart * 0.7;
      out.s *= 1 - chart;
    }
  }

  // the Intelligence Layer: each service settles on its own board under the sheet
  layerPose(c, u, time, out) {
    const p = c.layer;
    if (!p) { out.rest = true; return; }
    const b = this.groupBoards[p.g], k = this.siteScale;
    out.kind = p.kind;
    out.x = b.x + (p.cx - 0.5) * 1.1 * k;
    out.z = b.z + (p.cz - 0.5) * 0.7 * k;
    out.y = BOARD_TOP + 0.048 + 0.012 * Math.sin(time * 0.9 + c.wob);
    out.s = k;
    if (p.purple) this.paint(out);
  }

  /* ---------- frame ---------- */

  start() { this.started = true; }

  frameCamera(u, from, to, g) {
    const { W, H, camera, phone } = this;
    const aspect = W / H;
    const shots = phone ? SHOTS.phone : SHOTS.wide;
    const a = shots[from], b = shots[to], m = inOut(clamp((g - 0.02) / 0.96));
    // narrower windows step back so the scene still fits beside (or above) the copy
    const fit = phone ? clamp(0.86 / aspect, 1.32, 1.9) : clamp(1.72 / aspect, 0.94, 1.5);
    const elev = lerp(a.elev, b.elev, m), dist = lerp(a.dist, b.dist, m) * fit;
    // a slow turn while each scene plays, so it never sits still
    const turn = (s) => (s === 0 ? 0 : (u - MOVES[s - 1][1]) * 0.075);
    const az = lerp(a.az + turn(from), b.az + turn(to), m) + this.pointer.x * 0.035;
    this.look.set(lerp(a.at[0], b.at[0], m), lerp(a.at[1], b.at[1], m), lerp(a.at[2], b.at[2], m));
    camera.position.set(
      this.look.x + Math.sin(az) * Math.cos(elev) * dist,
      this.look.y + Math.sin(elev - this.pointer.y * 0.02) * dist,
      this.look.z + Math.cos(az) * Math.cos(elev) * dist,
    );
    camera.lookAt(this.look);
    camera.setViewOffset(W, H, -lerp(a.sx || 0, b.sx || 0, m) * W, lerp(a.sy || 0, b.sy || 0, m) * H, W, H);
    camera.updateMatrixWorld();
    this.vp.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse);
    this.scene.fog.near = dist * 1.12;
    this.scene.fog.far = dist * 2.1;
    this.shadows.fade.set(dist * 1.15, dist * 2);
  }

  reset(out, c) {
    out.sx = out.sz = out.yaw = out.on = 0;
    out.s = out.sh = out.ink = 1;
    out.rest = false;
    out.kind = c.kind;
    out.c.copy(WHITE);
    return out;
  }

  update(u, time, dt) {
    const t = this.still ? 12 : time;
    if (!this.still) this.flow += dt * 0.2;
    if (this.started && this.intro < 1) this.intro = Math.min(1, this.intro + dt / 2.1);
    const pt = this.pointer, ease = 1 - Math.exp(-dt * 5), settle = 1 - Math.exp(-dt * 9);
    pt.x += (pt.tx - pt.x) * ease;
    pt.y += (pt.ty - pt.y) * ease;

    // which scene we are in, or moving from and to
    let from = 0, to = 0, g = 0;
    MOVES.forEach((w, i) => {
      const r = range(u, w);
      if (r <= 0) return;
      from = r < 1 ? i : i + 1;
      to = i + 1;
      g = r < 1 ? r : 0;
    });
    this.frameCamera(u, from, to, g);
    this.inc = incident(u);

    // where the pointer touches the sheet, for the gentle lift under it
    if (pt.on && from === 0) {
      this.ray.setFromCamera(this.v.set(pt.tx, pt.ty, 0), this.camera);
      if (this.ray.ray.intersectPlane(this.ground, this.v)) this.hit.lerp(this.v, this.hit.x > 90 ? 1 : ease);
    }

    const { A, B, m4, q, qy, v, vs, up } = this;
    const { phone } = this;
    const e = this.vp.elements;
    const poseA = this.poses[from], poseB = this.poses[to];
    const cell = this.aCell.array;

    for (let i = 0; i < this.n; i++) {
      const c = this.cards[i];
      const k = g > 0 ? inOut(clamp((g - c.delay * 0.42) / 0.58)) : 0;
      poseA.call(this, c, u, t, this.reset(A, c));
      if (from === 0) {
        // keep the headline clear: cards that reach its part of the screen step aside
        // (a quick fade once past the edge, not a slow shrink, so none lingers as a speck)
        const { x, y, z } = A;
        const w = e[3] * x + e[7] * y + e[11] * z + e[15];
        const nx = (e[0] * x + e[4] * y + e[8] * z + e[12]) / w, ny = (e[1] * x + e[5] * y + e[9] * z + e[13]) / w;
        const clear = (phone ? (ny - this.heroEdge) / 0.14 : Math.max((nx - 0.16 + Math.max(0, ny) * 0.5) / 0.1, (ny - 0.3 + nx * 0.18) / 0.1)) > 0.5 ? 1 : 0;
        c.vis = this.intro < 0.05 ? clear : c.vis + (clear - c.vis) * settle;
        A.s *= c.vis;
        // entrance: the sheet falls into place from the right, card by card
        const a = outCubic(clamp(this.intro * 1.7 - 0.7 * clamp((6 - x + c.delay * 5) / 16)));
        A.y += (1 - a) * 3.2;
        A.s *= smooth(clamp(a * 1.6));
        if (pt.on) { const d2 = (x - this.hit.x) ** 2 + (z - this.hit.z) ** 2; A.y += 0.42 * Math.exp(-d2 / 1.5); }
      }
      let ink = 1;
      if (g > 0) {
        poseB.call(this, c, u, t, this.reset(B, c));
        if (A.rest && B.rest) {
          A.s = B.s = 0;
        } else if (B.rest) {
          // not needed next: sink away near where it was
          B.x = A.x * 1.1; B.z = A.z * 1.1; B.y = A.y - 0.3; B.yaw = A.yaw; B.s = 0; B.on = A.on; B.ink = A.ink; B.kind = A.kind;
          B.c.copy(A.c);
        } else if (A.rest) {
          // needed again: drop in from above its place
          A.x = B.x * 1.1; A.z = B.z * 1.1; A.y = B.y + 2.4; A.yaw = B.yaw; A.s = 0; A.on = B.on; A.ink = B.ink; A.kind = B.kind;
          A.c.copy(B.c);
        }
        const arc = Math.sin(Math.PI * k);
        A.x = lerp(A.x, B.x, k);
        A.z = lerp(A.z, B.z, k);
        A.y = lerp(A.y, B.y, k) + arc * c.arc;
        A.sx = lerp(A.sx, B.sx, k) + arc * 0.3 * (c.delay - 0.5);
        A.sz = lerp(A.sz, B.sz, k) + arc * 0.5 * (c.delay - 0.5);
        const dy = B.yaw - A.yaw;
        A.yaw += Math.atan2(Math.sin(dy), Math.cos(dy)) * k;
        A.s = lerp(A.s, B.s, k);
        A.on = lerp(A.on, B.on, k);
        A.sh = lerp(A.sh, B.sh, k);
        A.ink = lerp(A.ink, B.ink, k);
        A.c.lerp(B.c, k);
        // a card that shows something else next goes blank in mid-air and lands with its new text
        if (A.kind !== B.kind) {
          ink = smooth(clamp(Math.abs(k - 0.5) * 3.4 - 0.25));
          if (k >= 0.5) A.kind = B.kind;
        }
      } else if (A.rest) A.s = 0;

      const s = A.s;
      v.set(A.x, A.y, A.z);
      vs.set(-A.sx, 1, -A.sz).normalize();
      q.setFromUnitVectors(up, vs).multiply(qy.setFromAxisAngle(up, A.yaw));
      m4.compose(v, q, vs.setScalar(Math.max(s, 0.0001))).toArray(this.mesh.instanceMatrix.array, i * 16);
      A.c.toArray(this.aCard.array, i * 3);
      this.aOn.array[i] = A.on;
      cell[i * 3] = (A.kind % COLS) / COLS;
      cell[i * 3 + 1] = (ROWS - 1 - Math.floor(A.kind / COLS)) / ROWS;
      // cards passing under the logo and the menu go plain, so no text runs into them
      const deep = e[3] * A.x + e[7] * A.y + e[11] * A.z + e[15];
      const down = (0.5 - ((e[1] * A.x + e[5] * A.y + e[9] * A.z + e[13]) / deep) * 0.5) * this.H;
      cell[i * 3 + 2] = ink * A.ink * smooth(clamp((down - 66) / 26));
      this.shadows.set(i, A.x, A.y, A.z, A.yaw, (CARD_W / 2) * s, (CARD_H / 2) * s, s > 0.02 ? Math.min(1, s * 1.6) * A.sh : 0);
    }
    this.mesh.instanceMatrix.needsUpdate = true;
    this.aCell.needsUpdate = this.aCard.needsUpdate = this.aOn.needsUpdate = true;
    this.updateProps(u, t);
    this.shadows.commit();
  }

  updateProps(u, time) {
    const at = this.poses.map((_, s) => presence(s, u));
    this.boards.forEach((b, j) => {
      const k = clamp(at[b.scene] * 1.25 - b.i * 0.05);
      b.mesh.visible = k > 0.002;
      const grow = lerp(0.7, 1, k);
      b.mesh.scale.set(grow, Math.max(k, 0.001), grow);
      this.shadows.set(this.n + j, b.x, 0.16, b.z, 0, (b.w / 2) * grow, (b.h / 2) * grow, k * 0.95);
    });
    const bad = smooth(range(u, T.fail)) * (1 - smooth(range(u, T.online)));
    this.siteBoards[this.lost].mesh.material.color.copy(PAD).lerp(PAD_AMBER, bad);

    const draw = range(u, T.links), show = u < MOVES[1][0] ? 1 : clamp(at[SCENE.network] * 1.6 - 0.6);
    this.links.forEach((l, i) => {
      l.mesh.visible = draw > 0 && show > 0.002;
      l.u.uShow.value = show;
      l.u.uDraw.value = smooth(clamp((draw - i * 0.04) / 0.64));
      l.u.uBreak.value = i === FAILS ? this.inc.broken : 0;
      l.u.uHot.value = DETOUR.includes(i) ? this.inc.detour : 0;
      l.u.uTraffic.value = smooth(range(u, T.traffic));
      l.u.uTime.value = time + i * 1.6; // each link keeps its own beat
    });

    // the gate rises out of the ground, and its pane turns red for a moment as it stops the sign-in
    const gate = at[SCENE.gate];
    this.gate.group.visible = gate > 0.002;
    this.gate.group.scale.set(1, Math.max(gate, 0.001), 1);
    const alarm = smooth(range(u, T.caught)) * (1 - smooth(range(u, [T.isolate[1] - 0.12, T.isolate[1] + 0.06])));
    this.gate.pane.material.color.copy(PURPLE).lerp(RED, alarm);
    this.gate.pane.material.opacity = (0.17 + 0.05 * Math.sin(time * 1.4) + 0.2 * alarm) * gate;
    this.shadows.set(this.n + this.boards.length, 0, 0.12, 0, 0, 0.18, (GATE.lanes * GATE.dz + 0.84) / 2, gate * 0.9);

    const bill = clamp(at[SCENE.cloud] * 1.4 - 0.4);
    this.spend.mesh.visible = u > T.spend[0] && bill > 0.002;
    this.spend.u.uDraw.value = smooth(range(u, T.spend));
    this.spend.u.uHot.value = 1;
    this.spend.u.uShow.value = bill;

    // the Intelligence Layer comes down over the four services, then its lines to them light up
    const sheet = outCubic(range(u, T.sheet)), thread = smooth(range(u, T.threads));
    this.sheet.group.visible = sheet > 0.002;
    this.sheet.group.position.y = SHEET.y + (1 - sheet) * 2.6 + 0.03 * Math.sin(time * 0.7);
    this.sheet.parts.forEach(([m, o]) => { m.material.opacity = o * sheet; });
    this.threads.mesh.visible = thread > 0.002;
    this.threads.u.uDraw.value = clamp(thread * 1.8);
    this.traces.forEach((l) => { l.u.uDraw.value = clamp(thread * 2.2 - 1.2); });
    this.threads.u.uTime.value = this.still ? 0 : time;
    this.shadows.set(this.n + this.boards.length + 1, 0, SHEET.y * 0.8, 0.6, 0, SHEET.w / 2, SHEET.h / 2, sheet * 0.75);
  }

  render() { this.renderer.render(this.scene, this.camera); }

  async prepare() {
    const hidden = [];
    this.scene.traverse((o) => { if (!o.visible) { hidden.push(o); o.visible = true; } });
    try { await this.renderer.compileAsync(this.scene, this.camera); } catch { /* compiled on first draw instead */ }
    this.renderer.initTexture(this.atlas);
    hidden.forEach((o) => { o.visible = false; });
  }

  resize() {
    const W = (this.W = this.canvas.clientWidth || window.innerWidth);
    const H = (this.H = this.canvas.clientHeight || window.innerHeight);
    this.phone = W <= 900 && W / H <= 1.1; // copy below the scene; same test as flow.css
    // on phones the sheet stops a card's height above the headline, wherever the headline starts on this screen
    const hero = this.canvas.parentElement?.querySelector('.flow__hero');
    this.heroEdge = Math.max(0.1, 1 - (2 * ((hero ? hero.offsetTop : H * 0.42) - 34)) / H - 0.07);
    this.renderer.setSize(W, H, false);
    this.camera.aspect = W / H;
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

  setPointer(x, y) {
    if (this.still || this.mobile) return;
    this.pointer.tx = x;
    this.pointer.ty = y;
    this.pointer.on = 1;
  }

  /** screen position (CSS px) of a named place, for the HTML labels */
  pin(id, out) {
    this.v.copy(this.pins[id]).project(this.camera);
    out.x = (this.v.x * 0.5 + 0.5) * this.W;
    out.y = (-this.v.y * 0.5 + 0.5) * this.H;
    return out;
  }

  dispose() {
    this.scene.traverse((o) => { o.geometry?.dispose(); o.material?.dispose?.(); });
    this.mesh.dispose();
    this.atlas.dispose();
    this.renderer.dispose();
  }
}
