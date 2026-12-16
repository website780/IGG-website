/*
 * One night at your company: what happens when. Times are in hours after 18:00, so 7.5 is 01:30.
 * Night.ts draws it, components/Night.tsx holds the markup, and the words beside it are NIGHT in story.ts.
 * Every name and figure is an example.
 */
import { clamp, lerp, range as within, smooth } from '../math.js';

export { clamp, lerp, smooth };
export const range = (v: number, [a, b]: readonly [number, number]): number => within(v, [a, b]);

/** scroll is measured in units; each part of the copy starts at one of these, and its link scrolls to the stop */
export const UNITS = 5.5;
export const STARTS = [0, 1.06, 2.12, 3.1, 4.16];
export const STOPS = [0.62, 1.72, 2.78, 3.74, 5.2];

/* ---------- the clock: it runs fast while nothing happens and slows down for each event ---------- */
const CLOCK: [number, number][] = [
  [0, 0.2], [0.85, 2], [1.22, 7.58], [1.76, 7.94], [2.02, 8.4], [2.3, 9.28], [2.82, 9.6], [3.06, 9.84], [3.22, 9.97], [3.62, 10.32], [4, 11.3], [4.3, 12.86], [4.62, 13.36], [UNITS, 14.02],
];
/* a smooth curve through the points that never runs backwards (monotone cubic) */
const SLOPES = CLOCK.map(([u, t], i) => {
  const a = CLOCK[i - 1], b = CLOCK[i + 1];
  if (!a || !b) return 0.6;
  const s = (t - a[1]) / (u - a[0]), r = (b[1] - t) / (b[0] - u);
  return (2 * s * r) / (s + r);
});
export function timeAt(u: number) {
  if (u <= 0) return CLOCK[0][1];
  for (let i = 1; i < CLOCK.length; i++) {
    const [a, x] = CLOCK[i - 1], [b, y] = CLOCK[i], w = b - a;
    if (u > b) continue;
    const k = (u - a) / w, k2 = k * k, k3 = k2 * k;
    return (2 * k3 - 3 * k2 + 1) * x + (k3 - 2 * k2 + k) * w * SLOPES[i - 1] + (3 * k2 - 2 * k3) * y + (k3 - k2) * w * SLOPES[i];
  }
  return CLOCK[CLOCK.length - 1][1];
}
export function clock(t: number) {
  const m = Math.round((18 + t) * 60) % 1440;
  return `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
}

/** the strip is drawn from FROM to TO, so both ends stay off the screen */
export const FROM = -5, TO = 15;

/* ---------- the events ---------- */
export const PEOPLE = 184;
/** how full the office is, 0 to 1 */
export const office = (t: number) => clamp(1 - smooth(range(t, [-0.5, 2])) + 0.62 * smooth(range(t, [13.1, 14.1])));
export const FAULT = [7.667, 7.867] as const; // 01:40 to 01:52
export const ATTACK = [9.333, 9.533] as const; // 03:20 to 03:32
export const OFF = [10, 10.1, 10.2]; // 04:00
export const ON = [13, 13.06, 13.12]; // 07:00

/** each lane's graph, as a height from 0 to 1 */
export function traffic(t: number) {
  const calm = 0.36 + 0.46 * office(t) + 0.05 * Math.sin(t * 9) + 0.035 * Math.sin(t * 23 + 1) + 0.02 * Math.sin(t * 51);
  const down = range(t, [FAULT[0], FAULT[0] + 0.012]) * (1 - range(t, [FAULT[1] - 0.03, FAULT[1]]));
  return calm * (1 - down);
}
export const cost = (t: number) => 0.86 - 0.2 * OFF.filter((o) => t >= o).length + 0.2 * ON.filter((o) => t >= o).length;
/** sign-ins, one bar every six minutes; `bad` ones are the attack, much closer together */
export const BARS: { t: number; v: number; bad?: true }[] = [];
for (let i = 0; i <= (TO - FROM) * 10; i++) {
  const t = FROM + i / 10, n = Math.abs(Math.sin(i * 127.1) * 43758.5) % 1;
  const v = office(t) * (0.45 + 0.55 * n) || 0;
  if (Math.abs(t - 9.43) < 0.16) continue;
  if (v > 0.06) BARS.push({ t, v });
  else if (n > 0.86) BARS.push({ t, v: 0.16 }); // someone working late
}
for (let i = 0; i < 11; i++) BARS.push({ t: ATTACK[0] + i * 0.018, v: 0.4 + 0.6 * Math.min(1, (i + 1) / 5), bad: true });

/** what runs on your data in the night */
export const JOBS = [
  { from: -2.6, to: -0.4, text: 'Orders recorded' },
  { from: 0.5, to: 1.7, text: "Day's sales counted" },
  { from: 3.4, to: 5, text: 'Backup made' },
  { from: 6.2, to: 7.5, text: 'Backup tested' },
  { from: 8.2, to: 9.2, text: 'Records checked' },
  { from: 11.1, to: 13.2, text: 'Morning report' },
];

export const LANES = [
  { id: 'network', icon: 'network', name: 'Network' },
  { id: 'signins', icon: 'shield', name: 'Sign-ins' },
  { id: 'cloud', icon: 'cloud', name: 'Cloud costs' },
  { id: 'data', icon: 'data', name: 'Data' },
] as const;
export const LAYER = 4; // the lane under the four

/** lines between a lane and the layer: a report going down, or the layer acting on it, going up */
export const LINKS: { lane: number; at: number; up?: true; strong?: true }[] = [
  { lane: 0, at: 0.42, strong: true }, { lane: 1, at: 0.66, strong: true }, { lane: 2, at: 0.9, strong: true }, { lane: 3, at: 1.14, strong: true },
  ...[2.3, 3.1, 3.9, 4.7, 5.5, 6.3, 7.1, 8.3, 8.75, 11, 11.7, 12.4].map((at, i) => ({ lane: [1, 2, 0, 3][i % 4], at })),
  { lane: 0, at: 7.69, strong: true }, { lane: 0, at: 7.8, up: true, strong: true },
  { lane: 1, at: 9.4, strong: true }, { lane: 1, at: 9.485, up: true, strong: true },
  { lane: 2, at: 9.96, strong: true }, { lane: 2, at: 10.2, up: true, strong: true },
  { lane: 2, at: 13, up: true, strong: true }, { lane: 3, at: 13.22, strong: true },
];

export type Tone = 'alert' | 'bad' | 'ok' | 'brand';
/** notes sit just left of `at`, in a lane, and say the latest step that has been reached */
export const NOTES: { lane: number; at: number; steps: { t: number; text: string; tone: Tone }[] }[] = [
  { lane: 0, at: FAULT[0], steps: [{ t: 7.672, text: 'Riyadh server stopped', tone: 'alert' }, { t: 7.868, text: 'Working again', tone: 'ok' }] },
  { lane: 1, at: ATTACK[0], steps: [{ t: 9.35, text: '312 passwords tried', tone: 'bad' }, { t: 9.535, text: 'Blocked, nobody got in', tone: 'ok' }] },
  { lane: 2, at: 12.98, steps: [{ t: 12.99, text: 'Back on for the day', tone: 'ok' }] },
  { lane: LAYER, at: 0.36, steps: [{ t: 0.42, text: 'Watching all four', tone: 'brand' }] },
  { lane: LAYER, at: 7.67, steps: [{ t: 7.72, text: 'Finding the cause', tone: 'brand' }, { t: 7.79, text: 'Server restarted', tone: 'brand' }] },
  { lane: LAYER, at: 9.34, steps: [{ t: 9.43, text: 'Attack recognised', tone: 'brand' }, { t: 9.5, text: 'Address blocked', tone: 'brand' }] },
  { lane: LAYER, at: 9.94, steps: [{ t: 9.99, text: 'Nobody is using these', tone: 'brand' }, { t: 10.2, text: 'Six services off', tone: 'brand' }] },
  { lane: LAYER, at: 12.98, steps: [{ t: 13.02, text: 'Six services on', tone: 'brand' }] },
];

/** the report that is waiting when people arrive; each line shows from `u` on */
export const REPORT = {
  in: [4.56, 4.84] as const,
  rows: [
    { time: '01:52', text: 'Riyadh server restarted', u: 4.78 },
    { time: '03:32', text: 'Attack blocked, nobody got in', u: 4.86 },
    { time: '07:00', text: 'Six idle services back on', u: 4.94, extra: 'AED 860 saved' },
  ],
  end: { text: 'Everything is ready for the day', u: 5.04 },
};
