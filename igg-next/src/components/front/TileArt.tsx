import type { TileArt as Id } from '@/content/front';

/*
 * The abstract picture on each solution tile: simple shapes repeated with a gradient on every one, so they read as
 * lit, folded or stacked. Each picture is 300 by 400 and drawn larger than the tile shows. Shapes marked with .m
 * move when the tile is pointed at; --i is the shape's place in the set, so they move one after another.
 */
type Vars = React.CSSProperties & Record<`--${string}`, string | number>;
const i = (n: number, extra?: Vars): Vars => ({ '--i': n, ...extra });
const range = (n: number) => Array.from({ length: n }, (_, k) => k);

/* a tunnel of discs, each lit along its rim */
const Managed = () => (
  <>
    <defs>
      <linearGradient id="ta-mg" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#1247e6" /><stop offset="1" stopColor="#061a6b" /></linearGradient>
      <radialGradient id="ta-md" cx="0.5" cy="0.5" r="0.5">
        <stop offset="0.62" stopColor="#0a1f86" /><stop offset="0.86" stopColor="#1a5cff" /><stop offset="1" stopColor="#7fe3ff" />
      </radialGradient>
    </defs>
    <rect width="300" height="400" fill="url(#ta-mg)" />
    {range(6).map((k) => (
      <circle key={k} className="m m-tunnel" style={i(k)} cx={170 - k * 7} cy={304 + k * 12} r={196 - k * 32} fill="url(#ta-md)" />
    ))}
  </>
);

/* broad discs floating one above the other, seen from a little above */
const Cloud = () => (
  <>
    <defs>
      <linearGradient id="ta-cg" x1="0" y1="0" x2="0" y2="1"><stop stopColor="#0668c9" /><stop offset="1" stopColor="#3db4f5" /></linearGradient>
      <linearGradient id="ta-ct" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#ffffff" /><stop offset="0.5" stopColor="#b5ebff" /><stop offset="1" stopColor="#4fbcff" /></linearGradient>
      <linearGradient id="ta-cb" x1="0" y1="0" x2="1" y2="0"><stop stopColor="#4cb9ff" /><stop offset="0.4" stopColor="#1583e6" /><stop offset="1" stopColor="#0a4fae" /></linearGradient>
    </defs>
    <rect width="300" height="400" fill="url(#ta-cg)" />
    {range(4).map((k) => {
      const n = 3 - k; // drawn from the lowest up
      const y = 186 + n * 58;
      const x = [166, 138, 164, 140][n];
      const rx = 88 + n * 19;
      const ry = rx * 0.36;
      return (
        <g key={k} className="m m-float" style={i(n)}>
          <path d={`M${x - rx} ${y}v24a${rx} ${ry} 0 0 0 ${rx * 2} 0v-24z`} fill="url(#ta-cb)" />
          <ellipse cx={x} cy={y} rx={rx} ry={ry} fill="url(#ta-ct)" />
        </g>
      );
    })}
  </>
);

/* a row of arches, one inside the next */
const Security = () => (
  <>
    <defs>
      <linearGradient id="ta-sg" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#00806b" /><stop offset="1" stopColor="#003c3a" /></linearGradient>
      {range(6).map((k) => (
        <linearGradient key={k} id={`ta-s${k}`} x1="0" y1="0" x2="1" y2="1">
          <stop stopColor={['#0aa287', '#15bd98', '#34d6a8', '#6eeabf', '#b5f7d8', '#f4fff3'][k]} />
          <stop offset="0.75" stopColor={['#02504c', '#036a60', '#078570', '#16a582', '#3fc79a', '#8ee6b8'][k]} />
        </linearGradient>
      ))}
    </defs>
    <rect width="300" height="400" fill="url(#ta-sg)" />
    {range(6).map((k) => {
      const w = 264 - k * 44;
      const x = 18 + k * 22 + k * 5;
      const top = 132 + k * 34;
      return <path key={k} className="m m-rise" style={i(k)} d={`M${x} 440V${top + w / 2}a${w / 2} ${w / 2} 0 0 1 ${w} 0V440Z`} fill={`url(#ta-s${k})`} />;
    })}
  </>
);

/* tall round-topped columns of different heights */
const Data = () => (
  <>
    <defs>
      <linearGradient id="ta-dg" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#5a2be0" /><stop offset="1" stopColor="#3210a0" /></linearGradient>
      <linearGradient id="ta-dc" x1="0" y1="0" x2="1" y2="0"><stop stopColor="#3b17b8" /><stop offset="0.35" stopColor="#8a63ff" /><stop offset="0.6" stopColor="#c9b4ff" /><stop offset="1" stopColor="#4a1fd0" /></linearGradient>
      <linearGradient id="ta-dh" x1="0" y1="0" x2="1" y2="0"><stop stopColor="#0f8bb8" /><stop offset="0.45" stopColor="#6ff0ff" /><stop offset="1" stopColor="#1477c4" /></linearGradient>
      <linearGradient id="ta-df" x1="0" y1="0" x2="0" y2="1"><stop offset="0.6" stopColor="#2a0a94" stopOpacity="0" /><stop offset="1" stopColor="#2a0a94" stopOpacity="0.6" /></linearGradient>
    </defs>
    <rect width="300" height="400" fill="url(#ta-dg)" />
    {[248, 196, 276, 168, 222, 290].map((y, k) => (
      <rect key={k} className="m m-bar" style={i(k)} x={3 + k * 50} y={y} width="46" height="300" rx="23" fill={k === 3 ? 'url(#ta-dh)' : 'url(#ta-dc)'} />
    ))}
    <rect width="300" height="400" fill="url(#ta-df)" />
  </>
);

/* sheets opening like a fan */
const Apps = () => (
  <>
    <defs>
      <linearGradient id="ta-ag" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#d3203f" /><stop offset="1" stopColor="#6d0a3c" /></linearGradient>
      {range(7).map((k) => (
        <linearGradient key={k} id={`ta-a${k}`} x1="0" y1="0" x2="1" y2="0">
          <stop stopColor={['#7a0b45', '#a3103f', '#cf1f3d', '#f03c3a', '#ff653f', '#ff9256', '#ffc27e'][k]} />
          <stop offset="1" stopColor={['#c2185b', '#e02a4d', '#ff4a45', '#ff6f45', '#ff9858', '#ffc078', '#fff0cf'][k]} />
        </linearGradient>
      ))}
    </defs>
    <rect width="300" height="400" fill="url(#ta-ag)" />
    {range(7).map((k) => (
      <g key={k} transform={`translate(14 420) rotate(${-4 + k * 13})`}>
        <path className="m m-fan" style={i(k)} d="M0 0C-12 -120 6 -230 46 -300C88 -270 104 -130 60 0Z" fill={`url(#ta-a${k})`} />
      </g>
    ))}
  </>
);

/* two thick loops that pass through each other */
const Continuity = () => (
  <>
    <defs>
      <linearGradient id="ta-kg" x1="0" y1="0" x2="0.6" y2="1"><stop stopColor="#f07a00" /><stop offset="1" stopColor="#b93a00" /></linearGradient>
      <linearGradient id="ta-k1" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#fff3c4" /><stop offset="0.5" stopColor="#ffc23d" /><stop offset="1" stopColor="#d95a00" /></linearGradient>
      <linearGradient id="ta-k2" x1="1" y1="0" x2="0" y2="1"><stop stopColor="#ffdf8a" /><stop offset="0.45" stopColor="#ff8a1f" /><stop offset="1" stopColor="#8f2300" /></linearGradient>
      <clipPath id="ta-kc"><rect x="-40" y="262" width="400" height="200" /></clipPath>
    </defs>
    <rect width="300" height="400" fill="url(#ta-kg)" />
    <g fill="none" strokeWidth="44">
      <circle className="m m-left" style={i(0)} cx="108" cy="262" r="84" stroke="url(#ta-k1)" />
      <circle className="m m-right" style={i(0)} cx="206" cy="262" r="84" stroke="url(#ta-k2)" />
      <g clipPath="url(#ta-kc)"><circle className="m m-left" style={i(0)} cx="108" cy="262" r="84" stroke="url(#ta-k1)" /></g>
    </g>
  </>
);

/* broad ribbons lying over one another */
const Workplace = () => (
  <>
    <defs>
      <linearGradient id="ta-wg" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#c2188f" /><stop offset="1" stopColor="#5f0f7a" /></linearGradient>
      {range(5).map((k) => (
        <linearGradient key={k} id={`ta-w${k}`} x1="0" y1="0" x2="1" y2="0.4">
          <stop stopColor={['#8f1390', '#c61a9c', '#f0389f', '#ff6fa8', '#ffb0bd'][k]} />
          <stop offset="0.5" stopColor={['#e23bb6', '#ff5cb4', '#ff8dba', '#ffbccb', '#fff0ea'][k]} />
          <stop offset="1" stopColor={['#6d0f86', '#9b1494', '#cf1f98', '#f04a9e', '#ff8fae'][k]} />
        </linearGradient>
      ))}
    </defs>
    <rect width="300" height="400" fill="url(#ta-wg)" />
    {range(5).map((k) => {
      const y = 176 + k * 46;
      return <path key={k} className="m m-wave" style={i(k)} d={`M-60 ${y + 34}C20 ${y - 62} 96 ${y + 92} 176 ${y + 22}S310 ${y - 60} 370 ${y + 10}V480H-60Z`} fill={`url(#ta-w${k})`} />;
    })}
  </>
);

/* a glass ball with a smaller one in front */
const Ai = () => (
  <>
    <defs>
      <linearGradient id="ta-ig" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#2a1a5e" /><stop offset="1" stopColor="#0d0a2b" /></linearGradient>
      <linearGradient id="ta-i1" x1="0.1" y1="0" x2="0.8" y2="1"><stop stopColor="#ff9ac6" /><stop offset="0.35" stopColor="#9354cd" /><stop offset="0.7" stopColor="#3a6bff" /><stop offset="1" stopColor="#5ff0e0" /></linearGradient>
      <radialGradient id="ta-i2" cx="0.62" cy="0.36" r="0.62"><stop stopColor="#170d42" stopOpacity="0.96" /><stop offset="0.7" stopColor="#1c1152" stopOpacity="0.72" /><stop offset="1" stopColor="#1c1152" stopOpacity="0" /></radialGradient>
      <linearGradient id="ta-i3" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#fff2d9" /><stop offset="0.4" stopColor="#ffb37a" /><stop offset="1" stopColor="#e0408f" /></linearGradient>
    </defs>
    <rect width="300" height="400" fill="url(#ta-ig)" />
    <circle className="m m-ball" style={i(0)} cx="168" cy="262" r="132" fill="url(#ta-i1)" />
    <circle className="m m-core" style={i(1)} cx="184" cy="244" r="118" fill="url(#ta-i2)" />
    <circle className="m m-moon" style={i(2)} cx="74" cy="330" r="46" fill="url(#ta-i3)" />
  </>
);

const ART: Record<Id, () => React.ReactNode> = {
  managed: Managed, cloud: Cloud, security: Security, data: Data,
  apps: Apps, continuity: Continuity, workplace: Workplace, ai: Ai,
};

export default function TileArt({ id }: { id: Id }) {
  const Art = ART[id];
  return <svg className="tile__art" viewBox="0 0 300 400" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><Art /></svg>;
}
