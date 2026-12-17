import type { PillarId } from '../content';

/*
 * The picture in each services card on /home-2. The same kind of picture as the main homepage's service tiles, big
 * shapes with a gradient on each that fill the card and run off its edges (the user's pick, 17 Dec), but with forms
 * the main homepage doesn't use: diagonal light-pipes, a vault of rounded squares, a bank of glossy spheres and a lit
 * block chart. In this page's card colours (the logo purple, the globe's blue, violet and pink); the card draws the
 * background. Drawn on a 300-wide field from y 170 to 400, cut to fill the lower part of the card, below the words.
 * Shapes marked .m move a little when the card is pointed at; --i is their place in the set, so they move in turn.
 */
type Vars = React.CSSProperties & Record<`--${string}`, string | number>;
const v = (n: number): Vars => ({ '--i': n });
const range = (n: number) => Array.from({ length: n }, (_, k) => k);

/* light-pipes laid side by side on a slant, each lit along one edge */
const Managed = () => {
  const tops = [262, 214, 280, 196, 262, 252, 300]; // each kept below the top of the field, so no pipe is cut flat
  return (
    <>
      <defs>
        <linearGradient id="p2ba-mp" x1="0" y1="0" x2="1" y2="0">
          <stop stopColor="#2c0d55" /><stop offset="0.38" stopColor="#9354cd" /><stop offset="0.62" stopColor="#ead9ff" /><stop offset="1" stopColor="#5e2aa6" />
        </linearGradient>
        <linearGradient id="p2ba-mh" x1="0" y1="0" x2="1" y2="0">
          <stop stopColor="#7d43b8" /><stop offset="0.45" stopColor="#ffffff" /><stop offset="1" stopColor="#b48ae6" />
        </linearGradient>
      </defs>
      <g transform="rotate(-36 150 330)">
        {tops.map((y, k) => (
          <rect key={k} className="m m-slide" style={v(k)} x={-70 + k * 58} y={y} width="48" height="420" rx="24" fill={k === 3 ? 'url(#p2ba-mh)' : 'url(#p2ba-mp)'} />
        ))}
      </g>
    </>
  );
};

/* a vault: rounded squares one inside the next, lighter towards the middle, set into the corner */
const Security = () => {
  const fills = [['#2f4fc4', '#0e1f66'], ['#4a72e8', '#172f8f'], ['#6f98f6', '#2442ac'], ['#9cb8ff', '#3a5fd0'], ['#cddcff', '#5f86ee'], ['#ffffff', '#a9c2ff']];
  return (
    <>
      <defs>
        {fills.map(([a, b], k) => (
          <linearGradient key={k} id={`p2ba-s${k}`} x1="0" y1="0" x2="1" y2="1"><stop stopColor={a} /><stop offset="0.8" stopColor={b} /></linearGradient>
        ))}
      </defs>
      {fills.map((_, k) => {
        const size = 380 - k * 60;
        return <rect key={k} className="m m-grow" style={v(k)} x={196 - size / 2} y={350 - size / 2} width={size} height={size} rx={size * 0.3} fill={`url(#p2ba-s${k})`} />;
      })}
    </>
  );
};

/* a bank of glossy spheres rising from the bottom edge */
const Cloud = () => {
  const balls = [[214, 236, 66], [82, 250, 72], [150, 214, 58], [282, 312, 92], [18, 330, 94], [150, 330, 104]];
  return (
    <>
      <defs>
        <radialGradient id="p2ba-c" cx="0.34" cy="0.28" r="0.78">
          <stop stopColor="#ffffff" /><stop offset="0.25" stopColor="#e8e0ff" /><stop offset="0.65" stopColor="#8f74f2" /><stop offset="1" stopColor="#3c22a8" />
        </radialGradient>
      </defs>
      {balls.map(([x, y, r], k) => <circle key={k} className="m m-bob" style={v(k)} cx={x} cy={y} r={r} fill="url(#p2ba-c)" />)}
    </>
  );
};

/* a chart made of lit blocks: each column lit up to its height, the tallest block brightest */
const Data = () => {
  const lit = [2, 1, 3, 2, 3, 2, 1]; // blocks in each column, from the bottom; the third column's top block is lit brightest
  const s = 38;
  const gap = 7;
  return (
    <>
      <defs>
        <linearGradient id="p2ba-dl" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#ffe3f1" /><stop offset="0.5" stopColor="#ef8ac2" /><stop offset="1" stopColor="#b4479b" /></linearGradient>
        <linearGradient id="p2ba-dh" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#ffffff" /><stop offset="1" stopColor="#ffc3e2" /></linearGradient>
      </defs>
      {lit.map((h, c) =>
        range(h).map((r) => {
          const x = -4 + c * (s + gap);
          const y = 398 - (r + 1) * (s + gap);
          const top = c === 2 && r === h - 1;
          return (
            <g key={`${c}${r}`} className="m m-lift" style={v(c)}>
              <rect x={x} y={y + 5} width={s} height={s} rx="11" fill="#6a1f86" opacity="0.7" />
              <rect x={x} y={y} width={s} height={s} rx="11" fill={top ? 'url(#p2ba-dh)' : 'url(#p2ba-dl)'} />
            </g>
          );
        }),
      )}
    </>
  );
};

const ART: Record<PillarId, () => React.ReactNode> = { managed: Managed, security: Security, cloud: Cloud, data: Data };

export default function BentoArt({ id }: { id: PillarId }) {
  const Art = ART[id];
  return <svg className="p2-sb__tile-art" viewBox="0 170 300 230" preserveAspectRatio={id === 'data' ? 'xMidYMax slice' : 'xMidYMin slice'} aria-hidden="true"><Art /></svg>;
}
