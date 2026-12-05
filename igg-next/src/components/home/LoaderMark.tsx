/*
 * The rosette from the centre of the IGG logo (lib/rosette.ts), drawn on while the loader counts.
 *
 * The loader sets --p (0..1) on an ancestor. The star draws first, then the six hexagons grow out
 * of its points one after another, clockwise from the top, and the outer band closes last, so
 * the rosette is complete exactly at 100.
 */
import { LINE, EXTENT, rosetteStrokes } from '@/lib/rosette';

const { star, hexes, links } = rosetteStrokes();
const E = Math.ceil(EXTENT);

/* when each line starts drawing, and for how long, as fractions of the count */
const STAR = { s: 0, d: 0.16 };
const HEX = (k: number) => ({ s: 0.12 + 0.1 * k, d: 0.16 });
const LINK = (k: number) => ({ s: 0.7 + 0.04 * k, d: 0.1 });

type Vars = React.CSSProperties & Record<`--${string}`, string | number>;
const draw = (t: { s: number; d: number }, len: number) => ({ '--s': t.s, '--d': t.d, '--len': len }) as Vars;

export default function LoaderMark() {
  return (
    <svg className="lm" viewBox={`${-E} ${-E} ${2 * E} ${2 * E}`} strokeWidth={LINE} aria-hidden="true" focusable="false">
      {/* the whole rosette, faint, so its shape reads from the first frame */}
      <g className="lm__ghost">
        <path d={star.d} />
        {hexes.map((h, k) => <path key={k} d={h.d} />)}
        {links.map((l, k) => <path key={k} d={l.d} />)}
      </g>
      {links.map((l, k) => <path key={k} className="lm__draw" d={l.d} style={draw(LINK(k), l.len)} />)}
      {hexes.map((h, k) => <path key={k} className="lm__draw" d={h.d} style={draw(HEX(k), h.len)} />)}
      <path className="lm__draw lm__star" d={star.d} style={draw(STAR, star.len)} />
    </svg>
  );
}
