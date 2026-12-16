/*
 * Timing and layout of the homepage story, shared by the 3D scene and the HTML over it.
 * Scroll is measured in units; flow.css sets how much scrolling one unit takes.
 *
 * Six scenes: the drifting sheet behind the headline, one per service, and the Intelligence Layer over all four.
 */

export const UNITS = 10.4;

export const SCENE = { drift: 0, network: 1, gate: 2, cloud: 3, data: 4, layer: 5 };

// when each scene gives way to the next
export const MOVES = [[0.3, 1.12], [2.82, 3.52], [4.82, 5.5], [6.76, 7.44], [8.82, 9.5]];

// what happens inside each scene
export const T = {
  // network
  links: [0.95, 1.3],
  traffic: [1.12, 1.36],
  fail: [1.62, 1.74], // the warehouse's link goes down and its cards turn amber
  reroute: [1.9, 2.04], // traffic takes the other way round
  online: [2.04, 2.24], // so the warehouse is back while the link is still being repaired
  repair: [2.44, 2.58],
  settle: [2.6, 2.74],
  // checkpoint
  approach: [3.46, 3.86], // the unknown sign-in reaches the gate
  caught: [3.84, 3.94],
  isolate: [4.08, 4.42], // and is lifted out to one side
  // cloud
  spot: [5.62, 5.78], // what nobody uses is marked
  trim: [5.9, 6.4], // and removed
  spend: [5.84, 6.44],
  // data
  tidy: [7.42, 7.86], // a messy pile of records becomes a clean table
  chart: [8.02, 8.42], // and the table becomes the answer
  // intelligence layer
  sheet: [9.36, 9.8],
  threads: [9.66, 10],
};

/* ---------- network ---------- */

/* the client's sites: centre (x, z), cards across and down */
export const SITES = [
  { id: 'hq', label: 'Head office', x: 0, z: 0.1, c: 2, r: 3 },
  { id: 'branch', label: 'Branch office', x: -3.95, z: -2.5, c: 2, r: 2 },
  { id: 'cloud', label: 'Cloud', x: 0.35, z: -4.9, c: 2, r: 2 },
  { id: 'warehouse', label: 'Warehouse', x: 4.05, z: -2.1, c: 2, r: 2 },
  { id: 'remote', label: 'Remote team', x: -3.55, z: 3.05, c: 2, r: 2 },
  { id: 'backup', label: 'Backup site', x: 3.5, z: 3.2, c: 2, r: 2 },
];

/* links between them: from, to, sideways bend */
export const LINKS = [
  ['hq', 'branch', 0.5], ['hq', 'cloud', -0.35], ['hq', 'warehouse', 0.5], ['hq', 'remote', 0.5], ['hq', 'backup', -0.5],
  ['branch', 'cloud', -0.8], ['cloud', 'warehouse', -0.8], ['branch', 'remote', 0.7], ['backup', 'warehouse', 0.7],
];
export const FAILS = 2; // hq to warehouse
export const DETOUR = [4, 8]; // hq to backup to warehouse

/* ---------- checkpoint ---------- */

export const GATE = { lanes: 5, dz: 0.84, dx: 1.3, len: 14.5, scale: 1.06, height: 2.1, tray: { x: -0.2, z: 4.1, w: 1.75, h: 1.2 } };

/* ---------- cloud: piles of cards per provider, two by two; `trim` is how many come off the top of each pile ---------- */

export const CLOUDS = [
  { id: 'azure', logo: 'azure.svg', name: 'Azure', x: -2.55, z: -1.1, piles: [13, 11, 12, 9], trim: [4, 3, 4, 3] },
  { id: 'aws', logo: 'aws.svg', name: 'AWS', x: 0, z: -1.1, piles: [10, 12, 8, 9], trim: [3, 4, 2, 3] },
  { id: 'google', logo: 'google-cloud.svg', name: 'Google Cloud', x: 2.55, z: -1.1, piles: [7, 5, 8, 6], trim: [2, 1, 3, 2] },
];

/* ---------- data: a table, then the same cards as a bar chart ---------- */

export const TABLE = { c: 6, r: 7, x: 0, z: -0.1, bars: [3, 2, 3, 4, 5, 7], months: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'] };

/* ---------- intelligence layer: one board per service, under one sheet ---------- */

export const GROUPS = [
  { id: 'managed', label: 'Managed IT & Network', x: -1.75, z: -1.35 },
  { id: 'security', label: 'Cybersecurity', x: 1.75, z: -1.35 },
  { id: 'cloud', label: 'Cloud Services', x: -1.75, z: 1.35 },
  { id: 'data', label: 'AI & Data', x: 1.75, z: 1.35 },
];
// each board holds four cards; the purple one, towards the outside, is where its line up to the sheet starts
export const TAPS = [2, 3, 0, 1];
export const SHEET = { w: 7.1, h: 5.5, y: 2.15 };

/* ---------- maths ---------- */

export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const lerp = (a, b, t) => a + (b - a) * t;
export const range = (v, [a, b]) => clamp((v - a) / (b - a));
export const smooth = (t) => t * t * (3 - 2 * t);
export const inOut = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
export const outCubic = (t) => 1 - Math.pow(1 - t, 3);

/** how far the network's failure and detour have got at scroll position u */
export function incident(u) {
  return {
    broken: smooth(range(u, T.fail)) * (1 - smooth(range(u, T.repair))),
    detour: smooth(range(u, T.reroute)) * (1 - smooth(range(u, T.settle))),
  };
}

/** how present a scene's fixed parts (boards, lines, the gate) are: they arrive just before its cards land and
    leave as soon as the cards set off again */
export function presence(scene, u) {
  const arrive = scene === 0 ? 1 : outCubic(clamp((range(u, MOVES[scene - 1]) - 0.3) / 0.55));
  const leave = scene < MOVES.length ? smooth(clamp(range(u, MOVES[scene]) / 0.42)) : 0;
  return arrive * (1 - leave);
}
