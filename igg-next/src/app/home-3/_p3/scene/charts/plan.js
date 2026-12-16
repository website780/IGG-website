/*
 * Timing and example data for the opening story, shared by the drawing (Charts.js, scenes.js), its labels
 * (components/Charts.tsx) and the copy beside it. Scroll is measured in units; p3.css sets how much scrolling one
 * unit takes.
 *
 * One field of thin marks lies behind the headline, then rearranges itself into an exact chart for each service.
 */
import { clamp, lerp, range, smooth, inOut } from '../math.js';

export { clamp, lerp, range, smooth, inOut };

export const UNITS = 9.7;

/** when the marks move into each chart, and when the words on it come and go */
export const SCENES = [
  { id: 'field' },
  { id: 'sites', move: [0.22, 1.02], show: [0.86, 1.06], hide: [2.58, 2.72] },
  { id: 'signins', move: [2.66, 3.36], show: [3.2, 3.4], hide: [4.4, 4.54] },
  { id: 'cost', move: [4.48, 5.18], show: [5.02, 5.22], hide: [6.24, 6.38] },
  { id: 'sales', move: [6.32, 7.02], show: [6.86, 7.06], hide: [8.36, 8.5] },
  { id: 'all', move: [8.44, 9.14], show: [8.98, 9.18], hide: [98, 99] },
];

export const T = {
  // Managed IT: one day shows a fault, the row opens to show that night, the night plays from 00:00 to 08:00, the row closes
  fault: [1.24, 1.36],
  open: [1.38, 1.72],
  night: [1.66, 1.8, 2.16, 2.46], // starts, link down, working again, 08:00
  close: [2.52, 2.74],
  // Cybersecurity: sign-ins jump, then they are blocked
  attack: [3.52, 3.76],
  blocked: [3.98, 4.18],
  // Cloud: the part nobody uses shows, then it is switched off month by month
  unused: [5.28, 5.46],
  off: [5.6, 6.04],
  // AI & Data: the records agree, the forecast opens, the months go by
  clean: [7.08, 7.38],
  forecast: [7.44, 7.76],
  actual: [7.84, 8.24],
};

/* ---------- how many marks: fewer, larger ones on phones ---------- */

/** days shown per site, and minutes covered by one mark of the night */
export const DETAIL = { wide: { days: 90, step: 5 }, phone: { days: 60, step: 10 } };

/* ---------- Managed IT: availability by site ---------- */

export const SITES = ['Head office', 'Data centre', 'Abu Dhabi', 'Riyadh', 'Warehouse', 'Jeddah', 'Remote staff', 'Backup site'];
export const FAULTY = SITES.indexOf('Warehouse');
/** the night shown in detail, in minutes after midnight */
export const NIGHT = { down: 130, up: 170, end: 480 };

export const faultDay = (days) => Math.round(days * 0.7);
/** a site's availability over the period, as the chart prints it */
export const availability = (site, days) => {
  const lost = site === FAULTY ? NIGHT.up - NIGHT.down : 0;
  return lost ? `${(100 - (lost / (days * 1440)) * 100).toFixed(2)}%` : '100%';
};

/** minutes after midnight at scroll position u: quick until the fault, slow while it lasts */
export function clockAt(u) {
  const [a, b, c, d] = T.night;
  if (u < b) return lerp(0, NIGHT.down, range(u, [a, b]));
  if (u < c) return lerp(NIGHT.down, NIGHT.up, range(u, [b, c]));
  return lerp(NIGHT.up, NIGHT.end, range(u, [c, d]));
}

/* ---------- Cybersecurity: sign-ins by hour ---------- */

/** the shape of a normal day, hour by hour */
export const DAY = [6, 5, 4, 4, 4, 6, 14, 28, 44, 50, 51, 49, 46, 47, 50, 49, 45, 38, 28, 20, 16, 13, 11, 8];
export const ATTACK = { hour: 3, signIns: 660 };
export const SIGNIN_TOP = 700;
export const SIGNIN_GRID = [200, 400, 600];
export const HOURS = [0, 6, 12, 18];

/** shares out n marks in the proportions of a list, so they always add up to n */
export function share(list, n) {
  const sum = list.reduce((a, b) => a + b, 0), exact = list.map((v) => (v / sum) * n), out = exact.map(Math.floor);
  const left = n - out.reduce((a, b) => a + b, 0);
  exact.map((v, i) => [v - out[i], i]).sort((a, b) => b[0] - a[0]).slice(0, left).forEach(([, i]) => { out[i] += 1; });
  return out;
}

/* ---------- Cloud: monthly cost, in thousands (multiples of 3, so every bar ends on a full row of marks) ---------- */

export const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
export const COST = {
  before: [51, 54, 54, 57, 57, 60, 60, 60, 60, 60, 60, 60], // what the bill would be if nothing changed
  paid: [51, 54, 54, 57, 57, 60, 54, 48, 45, 42, 39, 39],
  used: [33, 36, 36, 36, 36, 39, 39, 39, 39, 39, 39, 39],
  from: 6, // July
  top: 60,
};
export const COST_GRID = [20, 40, 60];
/** how much lower the bill is at the end of the year than before the changes */
export const SAVED = `${Math.round((1 - COST.paid[11] / COST.paid[5]) * 100)}%`;

/* ---------- AI & Data: monthly sales, in millions, over three years; the third is the forecast ---------- */

export const SALES_TOP = 7;
export const SALES_GRID = [2, 4, 6];
export const sales = (year) => 2.5 + 0.88 * year + 0.42 * Math.sin(2 * Math.PI * year - 0.8) + 0.12 * Math.sin(11 * year + 1);
/** half the width of the expected range */
export const spread = (year) => 0.22 + 0.92 * Math.max(0, year - 2);
/** what really happened, inside the range */
export const actual = (year) => sales(year) + spread(year) * 0.55 * Math.sin((year - 2) * 6.4 + 0.3) * clamp((year - 2) * 4);
export const ACTUAL_UNTIL = 2.74;
