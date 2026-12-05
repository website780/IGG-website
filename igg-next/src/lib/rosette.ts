/*
 * The rosette at the centre of the IGG logo, redrawn from the client's artwork as exact geometry.
 *
 * It is a six-pointed star ringed by six hexagons, closed by an outer band. Fitted to the client's
 * PNG, every size follows from the star:
 *  - each hexagon's radius is the star's radius / sqrt(3), and its inner corner sits on a star point
 *  - the outer band runs level with the hexagons' shoulders, so all twelve outer corners
 *    (six hexagon tips, six band corners) lie on one circle
 *  - the line width is 8.9% of that circle's radius
 *
 * Units: the outer corners sit on a circle of radius 100; x right, y up. The strokes reach
 * EXTENT at the corners. Shared by the loader (strokes that draw on), the data hall (the filled
 * outline, extruded) and the favicon and brand file (the filled outline).
 */

export type Pt = [number, number];

const S3 = Math.sqrt(3);
export const STAR_R = 100 / (1 + 2 / S3);
export const HEX_R = STAR_R / S3;
export const HEX_D = STAR_R + HEX_R;
export const LINE = 8.9;
export const EXTENT = 100 + LINE / S3;

const D = Math.PI / 180;
const pol = (r: number, deg: number): Pt => [r * Math.cos(deg * D), r * Math.sin(deg * D)];
const add = (a: Pt, b: Pt): Pt => [a[0] + b[0], a[1] + b[1]];

/* axes run clockwise from the top: hexagon k sits on 90 - 60k, the band corner after it on 60 - 60k */
const axis = (k: number) => 90 - 60 * k;
const hexC = (k: number) => pol(HEX_D, axis(k));
/* corner of hexagon k in the direction deg (measured from its own centre) */
const hexV = (k: number, deg: number) => add(hexC(k), pol(HEX_R, deg));

export const starOutline = (): Pt[] => Array.from({ length: 12 }, (_, j) => pol(j % 2 ? STAR_R / S3 : STAR_R, 90 - 30 * j));

/* hexagon k, starting at the corner on the star point and running clockwise */
export const hexagon = (k: number): Pt[] => Array.from({ length: 6 }, (_, j) => hexV(k, axis(k) + 180 - 60 * j));

/* the band between hexagon k and k+1: from k's outer shoulder, out to the corner, back to k+1's shoulder */
export const link = (k: number): Pt[] => [hexV(k, axis(k) - 60), pol(100, axis(k) - 30), hexV(k + 1, axis(k))];

/* ---------- the filled outline: the outer edge, and the twelve cells as holes ---------- */

const area = (p: Pt[]) => p.reduce((s, a, i) => { const b = p[(i + 1) % p.length]; return s + a[0] * b[1] - b[0] * a[1]; }, 0) / 2;

/* move each edge of a closed polygon out (d > 0) or in (d < 0) and meet them again at mitred corners */
function offset(poly: Pt[], d: number): Pt[] {
  const p = area(poly) > 0 ? poly : [...poly].reverse(); // counter-clockwise, so (dy, -dx) points out
  const n = p.length;
  const normal = (a: Pt, b: Pt): Pt => { const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy); return [dy / l, -dx / l]; };
  return p.map((v, i) => {
    const n1 = normal(p[(i + n - 1) % n], v), n2 = normal(v, p[(i + 1) % n]);
    const k = d / (1 + n1[0] * n2[0] + n1[1] * n2[1]);
    return [v[0] + (n1[0] + n2[0]) * k, v[1] + (n1[1] + n2[1]) * k] as Pt;
  });
}

export function rosetteOutline(): { outer: Pt[]; holes: Pt[][] } {
  const star = starOutline();
  const outer: Pt[] = [];
  const cells: Pt[][] = [star];
  for (let k = 0; k < 6; k++) {
    const a = axis(k);
    outer.push(hexV(k, a + 60), hexV(k, a), hexV(k, a - 60), pol(100, a - 30));
    cells.push(hexagon(k));
    // the cell between hexagon k and k+1: star point, star notch, next star point, up the next
    // hexagon's inner side, along the band, and back down hexagon k's inner side
    cells.push([star[2 * k], star[2 * k + 1], star[(2 * k + 2) % 12], hexV(k + 1, a + 60), hexV(k + 1, a), pol(100, a - 30), hexV(k, a - 60), hexV(k, a - 120)]);
  }
  return { outer: offset(outer, LINE / 2), holes: cells.map((c) => offset(c, -LINE / 2)) };
}

/* ---------- as SVG (y down) ---------- */

const r2 = (n: number) => Math.round(n * 100) / 100;
const svgPt = ([x, y]: Pt) => `${r2(x)} ${r2(-y)}`;
const len = (p: Pt[], closed: boolean) => {
  let l = 0;
  const m = closed ? p.length : p.length - 1;
  for (let i = 0; i < m; i++) { const a = p[i], b = p[(i + 1) % p.length]; l += Math.hypot(b[0] - a[0], b[1] - a[1]); }
  return l;
};
const svgLine = (p: Pt[], closed: boolean) => ({ d: 'M' + p.map(svgPt).join('L') + (closed ? 'Z' : ''), len: Math.ceil(len(p, closed)) });

/* the centre lines, for strokes of width LINE */
export function rosetteStrokes() {
  return {
    star: svgLine(starOutline(), true),
    hexes: Array.from({ length: 6 }, (_, k) => svgLine(hexagon(k), true)),
    links: Array.from({ length: 6 }, (_, k) => svgLine(link(k), false)),
  };
}

/* the whole rosette as one filled path (fill-rule evenodd) */
export function rosettePath(): string {
  const { outer, holes } = rosetteOutline();
  return [outer, ...holes].map((p) => 'M' + p.map(svgPt).join('L') + 'Z').join('');
}
