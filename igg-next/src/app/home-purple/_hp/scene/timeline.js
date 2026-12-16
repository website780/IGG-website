// Scroll timeline for the inception story.
// `p` is the progress (0..1) through the pinned story section.

export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const lerp = (a, b, t) => a + (b - a) * t;
export const range = (p, a, b) => clamp((p - a) / (b - a));

export const ease = {
  inOut: (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2),
  out: (t) => 1 - Math.pow(1 - t, 3),
  outQuart: (t) => 1 - Math.pow(1 - t, 4),
  in: (t) => t * t * t,
  smooth: (t) => t * t * (3 - 2 * t),
  outBack: (t) => {
    const c1 = 1.2, c3 = c1 + 1;
    return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
  },
};

// Chapter windows (used by the HTML overlays, the rail and the scene)
export const CHAPTERS = [
  { id: 'hero',      label: 'Inception',    start: 0.00, end: 0.07 },
  { id: 'ground',    label: 'Ground truth', start: 0.07, end: 0.23 },
  { id: 'blueprint', label: 'Blueprint',    start: 0.23, end: 0.39 },
  { id: 'build',     label: 'Build',        start: 0.39, end: 0.61 },
  { id: 'run',       label: 'Run',          start: 0.61, end: 0.76 },
  { id: 'secure',    label: 'Secure',       start: 0.76, end: 0.88 },
  { id: 'elevate',   label: 'Elevate',      start: 0.88, end: 1.00 },
];

// Scene event windows (absolute progress)
export const T = {
  // hero: copy leaves by 0.045, the core rises out of the node, the node burns away
  orbRise: [0.045, 0.075],
  heroDissolve: [0.05, 0.1],
  heroOut: [0.06, 0.14],
  orbDrop: [0.075, 0.135],
  scan: [0.125, 0.25],
  grid: [0.12, 0.2],
  footprints: [0.15, 0.24],
  blueprint: [0.235, 0.37],
  blueprintFade: [0.44, 0.58],
  trunk: [0.395, 0.5],
  rack: [0.4, 0.465],
  deskLegs: [0.415, 0.455],
  deskTop: [0.435, 0.475],
  servers: [0.455, 0.56],
  monitors: [0.47, 0.52],
  peripherals: [0.5, 0.545],
  chair: [0.505, 0.56],
  props: [0.53, 0.565],
  deskCables: [0.515, 0.6],
  gridDim: [0.5, 0.62],
  lightsOn: [0.605, 0.655],
  leds: [0.615, 0.67],
  boot: [0.635, 0.72],
  pulses: [0.645, 0.7],
  shield: [0.77, 0.845],
  shieldSettle: [0.86, 0.93],
  beams: [0.86, 0.92],
  layer: [0.875, 0.965],
  core: [0.9, 0.955],
};

// HTML annotation labels pinned to 3D points. `anchor` pins a label to a named point on the
// hero compute node instead of a fixed position; `spec` labels use the minimal hero style.
export const LABELS = [
  // `off` is where the label sits relative to its part, in vh ([x, y], +y down): out in the dark
  // space around the node, joined to the part by a leader line, so the text never sits on the board
  { id: 'h-nic', text: 'Network · Connectivity', anchor: 'nic', win: [0, 0.04], spec: true, off: [-12, -17] },
  { id: 'h-cpu', text: 'Compute · Infrastructure', anchor: 'cpu', win: [0, 0.04], spec: true, off: [7, -19] },
  { id: 'h-acc', text: 'AI · Intelligence core', anchor: 'acc', win: [0, 0.04], spec: true, off: [1.5, -25] },
  { id: 'h-tpm', text: 'Security · Root of trust', anchor: 'tpm', win: [0, 0.04], spec: true, off: [-4, 23] },

  { id: 'rack', text: 'Rack 01 · 42U · 2.0 m', pos: [-2.25, 2.12, -0.05], win: [0.165, 0.36] },
  { id: 'ws', text: 'Workstation 01', pos: [0.0, 0.95, 0.45], win: [0.175, 0.36] },
  { id: 'uplink', text: 'Diverse-path uplink', pos: [-4.9, 0.05, 1.0], win: [0.185, 0.36] },
  { id: 'floor', text: 'Floor box · PWR / DATA', pos: [-0.55, 0.05, -0.62], win: [0.195, 0.36] },

  { id: 'l1', text: '01  Endpoint', pos: [-0.62, 1.3, -0.12], win: [0.665, 0.765], layer: true },
  { id: 'l2', text: '02  Network', pos: [-2.25, 1.88, -0.02], win: [0.675, 0.765], layer: true },
  { id: 'l3', text: '03  Public cloud', pos: [-2.25, 2.3, -0.55], win: [0.685, 0.765], layer: true },
  { id: 'l4', text: '04  Data lake', pos: [-2.25, 0.45, -0.02], win: [0.695, 0.765], layer: true },
  { id: 'l5', text: '05  Applications', pos: [0.1, 1.32, -0.3], win: [0.705, 0.765], layer: true },
  { id: 'l6', text: '06  BI tools', pos: [0.66, 1.1, -0.14], win: [0.715, 0.765], layer: true },

  { id: 'sec', text: 'Cyber security', pos: [-4.9, 1.7, 0.6], win: [0.8, 0.875], layer: true },
  { id: 'gov', text: 'Data governance', pos: [3.2, 1.7, 1.2], win: [0.81, 0.875], layer: true },

  { id: 'l7', text: '07  AI intelligence layer', pos: [0.9, 3.5, 0.9], win: [0.93, 1.01], layer: true },
];
