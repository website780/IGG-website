/*
 * Timing and names for "The IGG difference": four services run as fine lines through the Intelligence Layer and come
 * out as results. Scroll is measured in units; p3.css (.p3-rib) sets how much scrolling one unit takes.
 */
import { clamp, lerp, range, smooth, inOut } from '../math.js';

export { clamp, lerp, range, smooth, inOut };

export const UNITS = 5.3;
/** where each of the five texts starts, and where its link scrolls to: once the problem is solved */
export const STARTS = [0, 1.12, 2.2, 3.28, 4.4];
export const STOPS = [0.98, 2.02, 3.1, 4.24, 5.04];

export const T = {
  // the four run separately; then the layer joins them and the results come out
  join: [0.1, 0.62],
  out: [0.52, 0.94],
  // Self-healing: some lines break, the others carry on, the break closes
  fault: [1.26, 1.44],
  repair: [1.72, 1.94],
  // Predictive security: a threat comes in and gets no further than the layer
  threat: [2.32, 2.64],
  stopped: [2.86, 3.02],
  // Cloud intelligence: the flow swells, then what nobody needs is taken out
  swell: [3.38, 3.6],
  trim: [3.86, 4.12],
  // Business outcomes: each result reaches its target
  target: [4.5, 4.92],
};

export const SERVICES = ['Managed IT', 'Cybersecurity', 'Cloud', 'AI & Data'];
export const RESULTS = ['Fewer outages', 'Threats stopped early', 'Lower cloud cost', 'Faster decisions'];

/** the words beside each event: before and after */
export const EVENTS = [
  { row: 0, from: T.fault, turn: T.repair, until: STARTS[2], before: ['A connection fails', 'alert'], after: ['Fixed by itself', 'ok'] },
  { row: 1, from: T.threat, turn: T.stopped, until: STARTS[3], before: ['Suspicious activity', 'bad'], after: ['Stopped at the layer', 'ok'] },
  { row: 2, from: T.swell, turn: T.trim, until: STARTS[4], before: ['More than you use', 'alert'], after: ['Only what you need', 'ok'] },
  // small screens have no room for a bar beside each result
  { row: 3, small: true, from: T.target, turn: [0, 0], until: UNITS + 1, before: ['', 'ok'], after: ['Example: every result on target', 'ok'] },
];
