/*
 * The IGG mark (the molecule icon from the logo) drawn as SVG so the loader can assemble it.
 *
 * Geometry is measured from the brand artwork and idealised to six-fold symmetry:
 *  - a gold hexagram at the centre
 *  - six inner nodes on a ring
 *  - six larger outer nodes, each joined to the inner node 46.5° further round by a gently
 *    curved arm, which gives the mark its pinwheel turn
 *
 * The loader sets --p (0..1) on an ancestor. Arm i draws out while --p passes i/6..(i+1)/6 and
 * its outer node pops in at the end, so the mark is complete exactly at 100.
 */

const INNER = { dist: 143, r: 53, a0: -2 };
const OUTER = { dist: 304, r: 84.5, a0: 11.5 };
const STAR_R = 76.5;

const rad = (deg: number) => (deg * Math.PI) / 180;
const r1 = (n: number) => Math.round(n * 10) / 10;
// math angle (counter-clockwise, y up) to SVG coordinates (y down)
const polar = (dist: number, deg: number): [number, number] => [dist * Math.cos(rad(deg)), -dist * Math.sin(rad(deg))];

const inner = Array.from({ length: 6 }, (_, k) => polar(INNER.dist, INNER.a0 + 60 * k));
const outer = Array.from({ length: 6 }, (_, k) => polar(OUTER.dist, OUTER.a0 + 60 * k));

// arms run from inner node k+1 out to outer node k; the bend is to the left of travel
const arms = outer.map((po, k) => {
  const pi = inner[(k + 1) % 6];
  const dx = po[0] - pi[0], dy = po[1] - pi[1];
  const L = Math.hypot(dx, dy), ux = dx / L, uy = dy / L;
  const s: [number, number] = [pi[0] + ux * (INNER.r - 4), pi[1] + uy * (INNER.r - 4)];
  const e: [number, number] = [po[0] - ux * (OUTER.r - 4), po[1] - uy * (OUTER.r - 4)];
  const span = Math.hypot(e[0] - s[0], e[1] - s[1]);
  const c: [number, number] = [(s[0] + e[0]) / 2 + uy * span * 0.16, (s[1] + e[1]) / 2 - ux * span * 0.16];
  // arc length of the quadratic, for the draw-on dash
  let len = 0, px = s[0], py = s[1];
  for (let i = 1; i <= 32; i++) {
    const t = i / 32, m = 1 - t;
    const x = m * m * s[0] + 2 * m * t * c[0] + t * t * e[0];
    const y = m * m * s[1] + 2 * m * t * c[1] + t * t * e[1];
    len += Math.hypot(x - px, y - py);
    px = x; py = y;
  }
  return { d: `M${r1(s[0])} ${r1(s[1])}Q${r1(c[0])} ${r1(c[1])} ${r1(e[0])} ${r1(e[1])}`, len: Math.ceil(len) };
});

// build order: clockwise on screen, starting from the top arm
const ORDER = [1, 0, 5, 4, 3, 2];
const step = (k: number) => ORDER.indexOf(k);

const star = Array.from({ length: 12 }, (_, j) => {
  const [x, y] = polar(j % 2 ? STAR_R / Math.sqrt(3) : STAR_R, 90 - 30 * j);
  return `${r1(x)},${r1(y)}`;
}).join(' ');

type Vars = React.CSSProperties & Record<`--${string}`, string | number>;

export default function LoaderMark() {
  return (
    <svg className="lm" viewBox="-400 -400 800 800" aria-hidden="true" focusable="false">
      <defs>
        <radialGradient id="lm-glow">
          <stop offset="0" stopColor="#f0c16b" stopOpacity="0.55" />
          <stop offset="1" stopColor="#e3a33b" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="lm-gold" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#f6cf7e" />
          <stop offset="1" stopColor="#d9952f" />
        </linearGradient>
      </defs>
      <circle className="lm__glow" r="190" fill="url(#lm-glow)" />

      {/* the whole mark, faint, so its shape reads from the first frame */}
      <g className="lm__ghost">
        {arms.map((a, k) => <path key={k} d={a.d} />)}
        {outer.map(([x, y], k) => <circle key={k} cx={r1(x)} cy={r1(y)} r={OUTER.r} />)}
      </g>

      {arms.map((a, k) => (
        <path className="lm__arm" key={k} d={a.d} style={{ '--i': step(k), '--len': a.len } as Vars} />
      ))}
      {inner.map(([x, y], k) => (
        <circle className="lm__in" key={k} cx={r1(x)} cy={r1(y)} r={INNER.r} style={{ '--i': k } as Vars} />
      ))}
      {outer.map(([x, y], k) => (
        <circle className="lm__out" key={k} cx={r1(x)} cy={r1(y)} r={OUTER.r} style={{ '--i': step(k) } as Vars} />
      ))}
      <polygon className="lm__star" points={star} fill="url(#lm-gold)" />
    </svg>
  );
}
