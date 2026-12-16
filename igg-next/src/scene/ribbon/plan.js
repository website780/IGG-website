/*
 * Timing and shape of the ribbon in "The IGG difference", shared by the 3D scene and the HTML over it.
 * Scroll is measured in units, like the hero; ribbon.css sets how much scrolling one unit takes.
 */

import { clamp, lerp, range, smooth, inOut } from '../tiles/plan.js';

export { clamp, lerp, range, smooth, inOut };

export const UNITS = 5.4;

// where each chapter of the copy takes over (same order as HALL.chapters in content/home.ts)
export const STARTS = [0, 1.08, 2.4, 3.35, 4.3];
// where the links under the copy scroll to: a moment when that chapter's movement is under way
export const STOPS = [0, 1.2, 2.74, 3.47, 5.12];

export const T = {
  // weave: the loose strands are drawn together from the right, pause half done, then close
  weaveA: [0.04, 0.42],
  weaveB: [0.62, 0.98],
  // self-healing: part of the ribbon frays, threads snap, then each one is mended in turn
  fray: [1.2, 1.5],
  heal: [1.74, 2.14],
  // predictive security: dark pieces start to arrive, all here, start to go, gone
  guard: [2.44, 2.64, 3.18, 3.36],
  // cloud intelligence: one section swells, then is trimmed from one end to the other
  swell: [3.42, 3.68],
  slim: [3.84, 4.18],
  // business outcomes: the ribbon settles into a rising line (the right end last), then the grid appears
  rise: [4.3, 4.72],
  chart: [4.62, 4.94],
};

// the four strands that make up the ribbon: how far each sits to the side of the ribbon's path while loose
// (across, toward the viewer), its colour, and its label (place along the strand, distance off it)
export const STRANDS = [
  { id: 'network', across: 2.15, depth: -0.5, colour: '#5c2c88', label: [0.43, 0.42] },
  { id: 'security', across: 0.72, depth: 0.45, colour: '#9354cd', label: [0.46, 0.35] },
  { id: 'cloud', across: -0.72, depth: -0.35, colour: '#b98cec', label: [0.43, 0.34] },
  { id: 'data', across: -2.05, depth: 0.5, colour: '#7b63d6', label: [0.49, -0.36] },
];

// the path the ribbon follows across the screen, left to right (x, y, z), and its half width; then the rising line it
// ends as (its half width grows from start to end), and the grid behind that
export const PATHS = {
  wide: { width: 1.36, points: [[-9.5, 7.6, -2.6], [-5.2, 5.5, -2.2], [-1.4, 3.6, -1.2], [1.3, 1.3, 0.2], [3.7, -1.1, 1.1], [6.9, -1.5, 0.6], [10.4, 0.6, -0.8], [14, 3.4, -2]],
    rise: { width: [0.3, 0.62], points: [[-13, -3.7, -0.6], [-8, -3.65, -0.4], [-4, -3.5, 0], [-1.4, -3.05, 0.2], [0.6, -2.2, 0.3], [2.2, -1.95, 0.3], [3.9, -0.75, 0.3], [5.4, -0.2, 0.3], [7, 1.5, 0.2], [9, 3.5, 0], [13, 7.2, -0.4]] },
    chart: { from: -0.8, to: 13, z: -1.1, lines: [-4.15, -2.45, -0.75, 2.65], target: 0.95, label: [0.7, 0.95] } },
  phone: { width: 0.98, points: [[-7, 4.4, -2.4], [-4, 3.2, -1.8], [-1.7, 2.2, -0.9], [-0.1, 0.8, 0.3], [1.3, -0.5, 0.9], [3.1, -0.8, 0.5], [5.4, 0.2, -0.6], [8, 1.8, -1.6]],
    rise: { width: [0.2, 0.4], points: [[-7, -1.5, -0.6], [-4.4, -1.46, -0.3], [-2.6, -1.36, 0], [-1.4, -1.0, 0.1], [-0.6, -0.72, 0.2], [0.3, -0.1, 0.2], [1.1, 0.2, 0.2], [2, 1.15, 0.1], [3.1, 2.2, 0], [5.6, 4.6, -0.3]] },
    chart: { from: -3.4, to: 6, z: -1.1, lines: [-1.95, -0.95, 0.05, 2.05], target: 1.05, label: [-1.9, 1.05] } },
};

export const FRAY_AT = 0.56; // where along the ribbon it frays (0 to 1)
export const SWELL_AT = 0.6; // and where it swells

/** how far the weave has closed (the point along the ribbon beyond which it is woven), at scroll position u */
export function weaveFront(u) {
  return lerp(lerp(1.16, 0.46, inOut(range(u, T.weaveA))), -0.34, inOut(range(u, T.weaveB)));
}
