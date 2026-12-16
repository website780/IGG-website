/*
 * Timing of the opening story, shared by the paper (PaperWorld.js) and the copy beside it.
 * Scroll is measured in units; p3.css sets how much scrolling one unit takes.
 *
 * One sheet of paper rests in pleats behind the headline, then folds itself into something new for each service.
 */
import { clamp, lerp, range, smooth, inOut } from '../math.js';

export { clamp, lerp, range, smooth, inOut };

/** how many of story.ts's chapters are built so far */
export const BUILT = 1;
export const UNITS = 2.9;

export const T = {
  // the pleated sheet becomes the bridge, from its left end to its right
  bridge: [0.2, 1.06],
  banks: [0.5, 0.98],
  vans: [0.96, 1.16],
  // Managed IT: one support gives way, is folded back, and holds
  fail: [1.5, 1.74],
  refold: [2.06, 2.38],
};
