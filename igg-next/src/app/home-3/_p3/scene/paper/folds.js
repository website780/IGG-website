/*
 * The shapes the sheet is folded into. Each function writes a fold (see Sheet.js): which way every panel points.
 *
 * The 26 panels are, from left to right: two of deck, then four times a support (leg down, two halves of the foot,
 * leg up) followed by two more of deck. In the resting sheet the same panels are plain pleats, up and down in turn,
 * and the order is chosen so that no panel has to swing through its neighbours on the way.
 */
import { PANELS } from './Sheet.js';
import { clamp, inOut, lerp } from './plan.js';

const MID = PANELS / 2;

/* ---------- at rest: a pleated sheet, breathing slowly ---------- */

/** open: 0 pressed flat together, 1 spread out; place: where the sheet lies */
export function pleats(f, time, open, place) {
  for (let i = 0; i < PANELS; i++) {
    const up = i % 2 ? 1 : -1, q = i / (PANELS - 1);
    const o = inOut(clamp(open * 1.7 - Math.abs(q - 0.5) * 1.4));
    // a slow swell travels along the sheet, opening some pleats and closing others
    const swell = Math.sin(q * 7.4 - time * 0.42), bend = place.bend * Math.sin((q - 0.18) * Math.PI * 1.5) * o;
    f.near.dir[i] = bend + up * lerp(1.545, 0.86 + 0.17 * swell, o);
    f.far.dir[i] = bend * 0.7 + up * lerp(1.552, 1.14 + 0.1 * swell, o);
    f.near.len[i] = f.far.len[i] = place.pleat;
    f.bow[i] = up * 0.035 * o;
    f.amber[i] = 0;
  }
  Object.assign(f.near, { x: place.x, y: 0, z: place.deep / 2 });
  Object.assign(f.far, { x: place.x + place.skew, y: 0, z: -place.deep / 2 });
}

/* ---------- Managed IT: a bridge ---------- */

export const BRIDGE = { high: 2.2, foot: 0.66, at: [-4.8, -1.6, 1.6, 4.8], end: 9.6, bank: 7.2, deep: 2.3, weak: 2 };

/** where the deck is, as points from left to right; `give` is how far the weak support has given way (0 to 1) */
export function deck(give) {
  const { high, at, end, bank, weak } = BRIDGE;
  const tops = at.map((x, i) => [x, i === weak ? high - give * 0.92 : high]);
  const out = [[-end, high], [-bank, high], tops[0]];
  for (let i = 1; i < tops.length; i++) {
    const [a, b] = [tops[i - 1], tops[i]];
    // a deck that has lost its support hangs in a slack curve
    out.push([(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - (i === weak || i === weak + 1 ? give * 0.05 : 0)], b);
  }
  out.push([bank, high], [end, high]);
  return out;
}

function bridgeEdge(e, give, z) {
  const { foot, at, weak } = BRIDGE;
  const d = deck(give), J = [d[0], d[1]];
  at.forEach((x, i) => {
    const top = d[2 + i * 2], g = i === weak ? give : 0, w = foot * (1 + g * 0.95);
    J.push(top, [x - w * (1 + g * 0.35), 0.015], [x - g * 0.2, 0.015 + g * 0.5], [x + w, 0.015], top, d[3 + i * 2]);
  });
  J.push(d[d.length - 1]);
  for (let i = 0; i < PANELS; i++) {
    const dx = J[i + 1][0] - J[i][0], dy = J[i + 1][1] - J[i][1];
    e.len[i] = Math.hypot(dx, dy);
    e.dir[i] = Math.atan2(dy, dx); // legs point down and back, then up and back, so no angle ever wraps round
  }
  e.x = J[MID][0];
  e.y = J[MID][1];
  e.z = z;
}

export function bridge(f, give) {
  const { deep, weak } = BRIDGE;
  // the near side goes first and further, so the paper twists as it gives way
  bridgeEdge(f.near, give, deep / 2);
  bridgeEdge(f.far, give * 0.8, -deep / 2);
  f.bow.fill(0);
  f.amber.fill(0);
  const leg = 2 + weak * 6, g = Math.max(0, give);
  // it buckles to one side: one leg caves in, the other bulges out
  f.bow[leg] = 0.3 * g;
  f.bow[leg + 3] = -0.36 * g;
  for (let i = leg; i < leg + 4; i++) f.amber[i] = clamp(g * 1.6);
}

/* ---------- from one fold to the next ---------- */

/** k(i): how far panel i has got from a to b */
export function blend(out, a, b, whole, k) {
  for (const side of ['near', 'far']) {
    const o = out[side], p = a[side], q = b[side];
    for (let i = 0; i < PANELS; i++) {
      const t = k(i);
      o.dir[i] = lerp(p.dir[i], q.dir[i], t);
      o.len[i] = lerp(p.len[i], q.len[i], t);
    }
    o.x = lerp(p.x, q.x, whole);
    o.y = lerp(p.y, q.y, whole);
    o.z = lerp(p.z, q.z, whole);
  }
  for (let i = 0; i < PANELS; i++) {
    const t = k(i);
    out.bow[i] = lerp(a.bow[i], b.bow[i], t);
    out.amber[i] = lerp(a.amber[i], b.amber[i], t);
  }
}
