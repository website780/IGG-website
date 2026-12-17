'use client';

import { useEffect, useRef, useState } from 'react';
import LineLink from './LineLink';
import { HALL } from '../content';

/*
 * "The IGG difference", with the main homepage's words, in a design of its own (the main homepage flies a 3D ribbon;
 * the earlier /home-2 version, a night at your company, is kept as Night). The five points scroll on the right; on
 * the left a big card stays in view and changes its picture and colour to match the point being read: lit shapes,
 * the kind of picture the user picked for the services cards. On narrow screens each point carries its own card.
 * Which point is being read is worked out from the scroll and kept in a data attribute.
 */
type Vars = React.CSSProperties & Record<`--${string}`, string | number>;
const range = (n: number) => Array.from({ length: n }, (_, k) => k);

/*
 * The five pictures, one per point, each 300 by 400 with its own background. Each tells its point as a short story
 * that loops while its picture is showing (the user, 17 Dec): .m shapes come up into place when the picture appears,
 * .s-* parts play the story (styles in difference.css).
 */
const ART: ((id: string) => React.ReactNode)[] = [
  // the intelligence layer: signals rise from the systems below into the layer, which lights up as it reads them
  (id) => (
    <>
      <defs>
        <linearGradient id={`${id}g`} x1="0" y1="0" x2="1" y2="1"><stop stopColor="#9a5ad8" /><stop offset="1" stopColor="#2c0d55" /></linearGradient>
        <linearGradient id={`${id}p`} x1="0" y1="0" x2="1" y2="0"><stop stopColor="#5e2aa6" /><stop offset="0.45" stopColor="#c9a7f2" /><stop offset="1" stopColor="#5e2aa6" /></linearGradient>
        <linearGradient id={`${id}t`} x1="0" y1="0" x2="1" y2="0"><stop stopColor="#d9c2f5" /><stop offset="0.5" stopColor="#ffffff" /><stop offset="1" stopColor="#c9a7f2" /></linearGradient>
        <linearGradient id={`${id}s`} x1="0" y1="0" x2="1" y2="0"><stop stopColor="#ffffff" stopOpacity="0" /><stop offset="0.5" stopColor="#ffffff" /><stop offset="1" stopColor="#ffffff" stopOpacity="0" /></linearGradient>
        <clipPath id={`${id}c`}><rect x="40" y="160" width="220" height="30" rx="15" /></clipPath>
      </defs>
      <rect width="300" height="400" fill={`url(#${id}g)`} />
      {range(4).map((k) => {
        const w = 196 + k * 30;
        const y = 236 + k * 42;
        return (
          <g key={k} className="m" style={{ '--i': k } as Vars}>
            <rect x={150 - w / 2} y={y + 10} width={w} height="26" rx="13" fill="#2a0b52" />
            <rect x={150 - w / 2} y={y} width={w} height="26" rx="13" fill={`url(#${id}p)`} />
          </g>
        );
      })}
      {/* signals leaving each plate for the layer */}
      {[[92, 3], [208, 2], [124, 1], [176, 0], [150, 3], [70, 2]].map(([x, k], n) => (
        <rect key={n} className="s-signal" style={{ '--i': n, '--rise': `${(236 + k * 42) - 196}px` } as Vars} x={x - 3} y={236 + k * 42 - 14} width="6" height="14" rx="3" fill="#ffffff" />
      ))}
      <g className="m m-up" style={{ '--i': 4 } as Vars}>
        <rect x="40" y="172" width="220" height="30" rx="15" fill="#b48ae6" opacity="0.55" />
        <rect x="40" y="160" width="220" height="30" rx="15" fill={`url(#${id}t)`} />
        <rect className="s-glow" x="40" y="160" width="220" height="30" rx="15" fill="#ffffff" />
        <g clipPath={`url(#${id}c)`}><rect className="s-scan" x="10" y="160" width="60" height="30" fill={`url(#${id}s)`} /></g>
      </g>
    </>
  ),
  // self-healing: a piece of the ring breaks loose and turns pink, the inner ring turns, and the piece is put back
  (id) => (
    <>
      <defs>
        <linearGradient id={`${id}g`} x1="0" y1="0" x2="1" y2="1"><stop stopColor="#3fb3f0" /><stop offset="1" stopColor="#1c3f9e" /></linearGradient>
        <linearGradient id={`${id}r`} x1="0" y1="0" x2="1" y2="1"><stop stopColor="#ffffff" /><stop offset="0.5" stopColor="#a9e4ff" /><stop offset="1" stopColor="#3f8fe0" /></linearGradient>
      </defs>
      <rect width="300" height="400" fill={`url(#${id}g)`} />
      <g transform="translate(150 250)" fill="none" strokeWidth="34" strokeLinecap="round">
        {range(5).map((k) => (
          <g key={k} className="m" style={{ '--i': k } as Vars}>
            <g className={k === 1 ? 's-break' : undefined}>
              <path d={arc(118, k * 72 + 8, k * 72 + 62)} stroke={`url(#${id}r)`} opacity={0.65 + k * 0.07} />
              {k === 1 && <path className="s-hurt" d={arc(118, k * 72 + 8, k * 72 + 62)} stroke="#ff5c9a" />}
            </g>
          </g>
        ))}
        <g className="m m-heal" style={{ '--i': 5 } as Vars}>
          <g className="s-turn"><circle r="70" fill="none" /><path d={arc(70, -60, 200)} stroke="#ffffff" strokeWidth="18" opacity="0.9" /></g>
        </g>
        <circle className="s-mend" r="118" stroke="#ffffff" strokeWidth="6" />
      </g>
    </>
  ),
  // predictive security: threats fly in and are stopped at the outer ring, which flashes as it holds
  (id) => (
    <>
      <defs>
        <linearGradient id={`${id}g`} x1="0" y1="0" x2="1" y2="1"><stop stopColor="#4a72e8" /><stop offset="1" stopColor="#10226a" /></linearGradient>
        {range(5).map((k) => (
          <linearGradient key={k} id={`${id}r${k}`} x1="0" y1="0" x2="1" y2="1">
            <stop stopColor={['#2a48b8', '#3f63d6', '#6f98f6', '#a9c2ff', '#ffffff'][k]} />
            <stop offset="1" stopColor={['#14287a', '#1c3596', '#3157c8', '#5f86ee', '#b8cdfd'][k]} />
          </linearGradient>
        ))}
      </defs>
      <rect width="300" height="400" fill={`url(#${id}g)`} />
      {range(5).map((k) => (
        <circle key={k} className="m" style={{ '--i': k } as Vars} cx="30" cy="420" r={300 - k * 56} fill={`url(#${id}r${k})`} />
      ))}
      <circle className="s-hold" cx="30" cy="420" r="300" fill="none" stroke="#ffffff" strokeWidth="5" />
      {/* each threat starts out at the top and stops where it meets the outer ring */}
      {[[268, 46, -70, 101, 0], [150, 18, -34, 113, 1], [290, 150, -48, 50, 2]].map(([x, y, tx, ty, n]) => (
        <rect key={n} className="s-threat" style={{ '--i': n, '--tx': `${tx}px`, '--ty': `${ty}px` } as Vars} x={x - 9} y={y - 9} width="18" height="18" rx="5" fill="#ff5c9a" />
      ))}
    </>
  ),
  // cloud intelligence: cost, performance and risk start apart and come together into one view
  (id) => (
    <>
      <defs>
        <linearGradient id={`${id}g`} x1="0" y1="0" x2="1" y2="1"><stop stopColor="#7a62ee" /><stop offset="1" stopColor="#2e1590" /></linearGradient>
        <radialGradient id={`${id}c`} cx="0.35" cy="0.3" r="0.8"><stop stopColor="#ffffff" stopOpacity="0.95" /><stop offset="0.5" stopColor="#c7b8ff" stopOpacity="0.6" /><stop offset="1" stopColor="#6a48e0" stopOpacity="0.35" /></radialGradient>
      </defs>
      <rect width="300" height="400" fill={`url(#${id}g)`} />
      {[[108, 236, -34, -30, 'Cost', 70, 226], [192, 236, 34, -30, 'Performance', 214, 226], [150, 310, 0, 40, 'Risk', 150, 340]].map(([x, y, ox, oy, label, lx, ly], k) => (
        <g key={k} className="m" style={{ '--i': k } as Vars}>
          <g className="s-join" style={{ '--ox': `${ox}px`, '--oy': `${oy}px` } as Vars}>
            <circle cx={x} cy={y} r="88" fill={`url(#${id}c)`} />
            <text x={lx} y={ly} textAnchor="middle" className="s-label">{label}</text>
          </g>
        </g>
      ))}
      <circle className="s-one" cx="150" cy="262" r="26" fill="#ffffff" />
    </>
  ),
  // business outcomes: the steps grow one after another, then a line traces the rise to the top one
  (id) => (
    <>
      <defs>
        <linearGradient id={`${id}g`} x1="0" y1="0" x2="1" y2="1"><stop stopColor="#e0629f" /><stop offset="1" stopColor="#5f238f" /></linearGradient>
        <linearGradient id={`${id}s`} x1="0" y1="0" x2="1" y2="1"><stop stopColor="#ffd0e6" /><stop offset="1" stopColor="#c04c9a" /></linearGradient>
        <linearGradient id={`${id}h`} x1="0" y1="0" x2="1" y2="1"><stop stopColor="#ffffff" /><stop offset="1" stopColor="#ffc3e2" /></linearGradient>
      </defs>
      <rect width="300" height="400" fill={`url(#${id}g)`} />
      {range(5).map((k) => (
        <g key={k} className="m m-up" style={{ '--i': k } as Vars}>
          <rect className="s-grow" style={{ '--i': k } as Vars} x={-14 + k * 64} y={330 - k * 48} width="56" height={70 + k * 48} rx="16" fill={k === 4 ? `url(#${id}h)` : `url(#${id}s)`} />
        </g>
      ))}
      <polyline className="s-trace" points={range(5).map((k) => `${14 + k * 64},${312 - k * 48}`).join(' ')} fill="none" stroke="#ffffff" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" pathLength={100} />
      <circle className="s-top" cx={14 + 4 * 64} cy={312 - 4 * 48} r="9" fill="#ffffff" />
    </>
  ),
];

/* an arc of a circle of radius r, from one angle to another in degrees, clockwise from the top */
function arc(r: number, from: number, to: number) {
  const p = (a: number) => [r * Math.sin((a * Math.PI) / 180), -r * Math.cos((a * Math.PI) / 180)].map((v) => v.toFixed(1)).join(' ');
  return `M${p(from)}A${r} ${r} 0 ${to - from > 180 ? 1 : 0} 1 ${p(to)}`;
}

/* the card in view keeps each picture's foot; the short cards on narrow screens show its middle */
const Art = ({ k, id, mid }: { k: number; id: string; mid?: boolean }) => (
  <svg viewBox="0 0 300 400" preserveAspectRatio={mid ? 'xMidYMid slice' : 'xMidYMax slice'} aria-hidden="true">{ART[k](id)}</svg>
);

export default function DifferenceScroll() {
  const [on, setOn] = useState(0);
  const listRef = useRef<HTMLOListElement>(null);

  // the point being read is the last one whose top has passed the middle of the screen
  useEffect(() => {
    const items = [...listRef.current!.children] as HTMLElement[];
    let frame = 0;
    const update = () => {
      frame = 0;
      const mid = window.innerHeight * 0.5;
      let now = 0;
      items.forEach((el, i) => { if (el.getBoundingClientRect().top < mid) now = i; });
      setOn(now);
    };
    const onScroll = () => { if (!frame) frame = requestAnimationFrame(update); };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  return (
    <section className="p2-dx" data-theme="light" id="intel" aria-labelledby="dx-title">
      <div className="p2-wrap p2-dx__wrap">
        <div className="p2-dx__aside">
          <h2 className="p2-section-title reveal" id="dx-title">{HALL.title}</h2>
          {/* the card that stays in view on wide screens; every picture is drawn and the one in use shows */}
          <div className="p2-dx__card" data-on={on} aria-hidden="true">
            {HALL.chapters.map((c, k) => (
              <div key={c.id} className="p2-dx__art" data-shown={k === on ? '' : undefined}><Art k={k} id={`dx-a${k}`} /></div>
            ))}
            <ol className="p2-dx__steps">
              {HALL.chapters.map((c, k) => <li key={c.id} data-shown={k === on ? '' : undefined}>{c.title}</li>)}
            </ol>
          </div>
        </div>

        <ol className="p2-dx__list" ref={listRef}>
          {HALL.chapters.map((c, k) => (
            <li key={c.id} className="p2-dx__point" data-on={k === on ? '' : undefined}>
              <div className="p2-dx__mini" aria-hidden="true"><Art k={k} id={`dx-m${k}`} mid /></div>
              <span className="p2-dx__num">{String(k + 1).padStart(2, '0')}</span>
              <h3>{c.title}</h3>
              <p className="p2-dx__sub">{c.sub}</p>
              <p className="p2-dx__text">{c.text}</p>
              {c.proof && <p className="p2-dx__proof">{c.proof}</p>}
              {c.link && <LineLink href={c.link.href}>{c.link.label}</LineLink>}
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
