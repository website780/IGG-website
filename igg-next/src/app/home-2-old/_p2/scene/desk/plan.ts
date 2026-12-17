/*
 * Timing of the opening story, shared by the software window (Desk.ts) and the copy beside it.
 * Scroll is measured in units; desk.css sets how much scrolling one unit takes.
 *
 * The four small windows behind the headline close up into one window, each service plays inside it, and at the end
 * the window opens out again into the four, now reporting to one Intelligence Layer. What happens inside the
 * Cybersecurity, Cloud and Data views is timed in examples.ts.
 */
import { clamp, lerp, range as within, smooth, inOut } from '../math.js';

export { clamp, lerp, smooth, inOut };
/** how far v has got from a to b, 0 to 1 */
export const range = (v: number, [a, b]: readonly [number, number]): number => within(v, [a, b]);

export const UNITS = 11;

export const T = {
  // the small windows fly into the menu of the large one
  net: [0.1, 0.78],
  cards: [[0.12, 0.66], [0.18, 0.74], [0.24, 0.82]],
  shell: [0.28, 0.66],
  orders: [0.52, 0.86],
  log: [0.58, 0.92],
  wires: [0.04, 0.3],
  // Managed IT: the warehouse's link is lost, traffic takes the backup line, the link is repaired
  lost: 1.36,
  reroute: [1.62, 1.96],
  back: 1.96,
  repair: [2.36, 2.58],
  fixed: 2.58,
  // the window turns from one view to the next: Network, Sign-ins, Cloud costs, Data
  turns: [[3.02, 3.26], [4.98, 5.22], [6.92, 7.16]],
  // the ending: the window goes, the four come back out of its menu, and the layer rises above them
  close: [9.14, 9.3],
  open: [9.38, 9.66],
  out: [[9.22, 9.8], [9.27, 9.85], [9.32, 9.9], [9.37, 9.95]],
  layer: [9.42, 9.94],
  rise: [9.9, 10.1],
  noticed: [10.06, 10.2, 10.34, 10.48],
} as const;

/** the network's state at u: what the status line, the warehouse and the badge on the broken link say */
export type NetState = 'ok' | 'lost' | 'backup' | 'fixed';
export const netState = (u: number): NetState => (u < T.lost ? 'ok' : u < T.back ? 'lost' : u < T.fixed ? 'backup' : 'fixed');
export const NET: Record<NetState, { status: string; site: string; badge: string }> = {
  ok: { status: 'All sites online', site: '64 people working', badge: 'Link lost' },
  lost: { status: 'Warehouse is offline', site: 'Offline', badge: 'Link lost' },
  backup: { status: 'Warehouse is back online', site: '64 people working', badge: 'Engineer repairing' },
  fixed: { status: 'All sites online', site: '64 people working', badge: 'Link repaired' },
};

/** the activity list; a row with `at` arrives at that point in the story */
export const LOG: { time: string; text: string; tone?: 'alert' | 'ok' | 'brand'; at?: number }[] = [
  { time: '07:30', text: '214 laptops updated' },
  { time: '08:40', text: 'Finance password reset' },
  { time: '09:05', text: 'New laptop set up' },
  { time: '09:30', text: 'Warehouse link lost', tone: 'alert', at: 1.4 },
  { time: '09:31', text: 'Moved to the backup line', tone: 'brand', at: 1.7 },
  { time: '09:32', text: 'Warehouse back online', tone: 'ok', at: 2 },
  { time: '09:58', text: 'Link repaired', tone: 'ok', at: 2.6 },
];

/** how far the morning has got on the orders chart (0 to 1): the outage itself is only a sliver of it */
export function morning(u: number) {
  const at: [number, number][] = [[0.9, 0.3], [T.lost, 0.5], [T.back, 0.535], [2.95, 1]];
  for (let i = 1; i < at.length; i++) {
    const [a, x] = at[i - 1], [b, y] = at[i];
    if (u <= b) return x + (y - x) * Math.max(0, Math.min(1, (u - a) / (b - a)));
  }
  return 1;
}
/** orders per minute through the morning, for the chart */
export const ORDERS = Array.from({ length: 81 }, (_, i) => {
  const t = i / 80;
  const calm = 0.5 + 0.2 * t + 0.1 * Math.sin(t * 13 + 1) + 0.06 * Math.sin(t * 31) + 0.04 * Math.sin(t * 57 + 2);
  return calm - 0.34 * Math.exp(-(((t - 0.522) / 0.016) ** 2));
});
