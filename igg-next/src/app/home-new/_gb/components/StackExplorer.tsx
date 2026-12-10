'use client';

import { useId, useState, useSyncExternalStore } from 'react';
import { STACK, STACK_DEFAULT, STACK_HEAD } from '@/content/home';

/*
 * The seven-layer stack as an isometric drawing: plates stacked from the endpoint up to the AI layer,
 * each with a callout on the right, inside a dashed case that stands for the cybersecurity and data
 * governance wrapped around every layer. Selecting a layer (its callout or its plate) lifts the plate
 * and shows what IGG runs there beside the drawing. On desktop, hovering a callout or a plate selects it.
 *
 * The drawing is SVG in its own units; the callouts are HTML buttons placed over it in percentages of
 * the same box, so they stay on their leader lines at any width. Phones get a narrower drawing with
 * shorter callouts. Both are rendered and CSS shows one, so server and client markup match.
 */

type Geo = {
  a: number; // half the width of a plate's top face
  b: number; // half its height (2:1 isometric, so a / 2)
  t: number; // plate thickness
  pitch: number; // vertical distance between plates
  m: number; // margin between the plates and the case
  cx: number; // centre line of the stack
  yt: number; // top vertex of the case; the case note sits above it
  noteH: number; // height of the case note
  drop: number; // the note's leader drops this far left of the centre line
  lift: number; // how far the selected plate rises
  lead: number; // callout leader length past the case
  pad: number; // gap between a leader and its callout
  labelW: number; // callout column width
  bottom: number; // room below the case for the floor shadow
};

const WIDE: Geo = {
  a: 128, b: 64, t: 22, pitch: 50, m: 14, cx: 162, yt: 54, noteH: 40, drop: 70,
  lift: 10, lead: 20, pad: 10, labelW: 220, bottom: 18,
};
const NARROW: Geo = {
  a: 70, b: 35, t: 12, pitch: 44, m: 8, cx: 90, yt: 46, noteH: 34, drop: 40,
  lift: 6, lead: 12, pad: 8, labelW: 140, bottom: 16,
};

type Vars = React.CSSProperties & Record<`--${string}`, string | number>;

const pts = (...p: [number, number][]) => p.map(([x, y]) => `${x},${y}`).join(' ');
const pct = (v: number, of: number) => `${(v / of) * 100}%`;

/* desktop hover selection, only where there is a real pointer and the callouts sit beside the detail */
const HOVER = '(hover: hover) and (pointer: fine) and (min-width: 901px)';
const subscribe = (onChange: () => void) => {
  const m = window.matchMedia(HOVER);
  m.addEventListener('change', onChange);
  return () => m.removeEventListener('change', onChange);
};
const useHoverSelects = () => useSyncExternalStore(subscribe, () => window.matchMedia(HOVER).matches, () => false);

export default function StackExplorer() {
  const [active, setActive] = useState(STACK_DEFAULT);
  const hover = useHoverSelects();
  const L = STACK[active];

  return (
    <section className="gb-stack gb-section--white" data-theme="light" id="gb-stack" aria-labelledby="stack-title">
      <div className="gb-wrap">
        <div className="gb-stack__head reveal">
          <h2 className="gb-section-title" id="stack-title">{STACK_HEAD.title}</h2>
          <p>{STACK_HEAD.copy}</p>
        </div>
        <div className="gb-stack__grid reveal">
          <div className="gb-stack__fig">
            <Iso g={WIDE} variant="wide" active={active} select={setActive} hover={hover} />
            <Iso g={NARROW} variant="narrow" active={active} select={setActive} hover={false} />
          </div>
          <div className="gb-stack__card" aria-live="polite">
            {/* keyed so the fade-in replays on every change */}
            <div className="gb-fade-in" key={L.n}>
              <h3>{L.t}</h3>
              <p className="gb-stack__key">{L.k}</p>
              <p className="gb-stack__desc">{L.d}</p>
              <h4>What we run</h4>
              <ul>
                {L.r.map((x) => (
                  <li key={x}>
                    <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3.5 8.5l3 3 6-7" /></svg>
                    {x}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function Iso({ g, variant, active, select, hover }: {
  g: Geo;
  variant: 'wide' | 'narrow';
  active: number;
  select: (k: number) => void;
  hover: boolean;
}) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, '');
  const n = STACK.length;
  const { a, b, t, cx } = g;
  const lx = cx - a; // left corner of every plate
  const rx = cx + a; // right corner

  // the case: a box around the plates, keeping the 2:1 proportions
  const ca = a + 2 * g.m;
  const cb = b + g.m;
  const top = g.yt + g.m + g.lift + 6; // top vertex of the top plate, clear of the case lid when lifted
  const ys = STACK.map((_, k) => top + k * g.pitch); // top vertex of each plate, top layer first
  const mid = (y: number) => y + b + t / 2; // where a plate's right corner meets its callout leader
  const floorY = ys[n - 1] + b + t + g.m * 0.6; // centre of the case floor
  const caseFront = floorY + cb;

  const labelX = cx + ca + g.lead + g.pad;
  const W = labelX + g.labelW;
  const H = caseFront + g.bottom;
  const dropX = cx - g.drop;
  const dropTo = g.yt + (g.drop * cb) / ca; // where the note's leader meets the case lid

  return (
    <div className={`gb-iso gb-iso--${variant}`} style={{ aspectRatio: `${W} / ${H}` }}>
      <svg viewBox={`0 0 ${W} ${H}`} aria-hidden="true">
        <defs>
          <linearGradient id={`${uid}top`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" style={{ stopColor: 'var(--stack-1)' }} />
            <stop offset="0.55" style={{ stopColor: 'var(--stack-2)' }} />
            <stop offset="1" style={{ stopColor: 'var(--stack-3)' }} />
          </linearGradient>
          <filter id={`${uid}blur`} x="-30%" y="-60%" width="160%" height="220%">
            <feGaussianBlur stdDeviation={t * 0.9} />
          </filter>
        </defs>

        <polygon
          className="gb-iso__shadow"
          filter={`url(#${uid}blur)`}
          points={pts([cx, floorY - cb * 0.6], [cx + ca * 0.9, floorY], [cx, floorY + cb * 0.9], [cx - ca * 0.9, floorY])}
        />

        {ys.map((y, k) => (
          <line key={`l${k}`} className={`gb-iso__lead${k === active ? ' gb-is-on' : ''}`} style={{ '--i': n - 1 - k } as Vars}
            x1={rx + 6} x2={cx + ca + g.lead} y1={mid(y)} y2={mid(y)} />
        ))}

        {/* plates, bottom first so each one covers the one below it */}
        {ys.map((y, k) => ({ y, k })).reverse().map(({ y, k }) => {
          const face = pts([cx, y], [rx, y + b], [cx, y + 2 * b], [lx, y + b]);
          const i = 0.68; // inset panel on the selected plate's top face
          return (
            <g key={k} className={`gb-iso__plate${k === active ? ' gb-is-active' : ''}`} style={{ '--i': n - 1 - k } as Vars}>
              <g className="gb-iso__slab" style={{ '--lift': `${g.lift}px` } as Vars}>
                <polygon className="gb-iso__left" points={pts([lx, y + b], [cx, y + 2 * b], [cx, y + 2 * b + t], [lx, y + b + t])} />
                <polygon className="gb-iso__right" points={pts([cx, y + 2 * b], [rx, y + b], [rx, y + b + t], [cx, y + 2 * b + t])} />
                <polygon className="gb-iso__top" points={face} />
                <polygon className="gb-iso__top-on" points={face} fill={`url(#${uid}top)`} />
                <polygon className="gb-iso__inset" points={pts(
                  [cx, y + b - b * i], [cx + a * i, y + b], [cx, y + b + b * i], [cx - a * i, y + b],
                )} />
                <polyline className="gb-iso__edge" points={pts([lx, y + b], [cx, y + 2 * b], [rx, y + b])} />
              </g>
            </g>
          );
        })}

        {/* pointer targets: each plate's outline at rest, bottom first like the plates. They stay put when the
            selected plate lifts, so hovering near an edge cannot flick between two layers. */}
        {ys.map((y, k) => ({ y, k })).reverse().map(({ y, k }) => (
          <polygon
            key={`h${k}`}
            className="gb-iso__hit"
            points={pts([cx, y], [rx, y + b], [rx, y + b + t], [cx, y + 2 * b + t], [lx, y + b + t], [lx, y + b])}
            onClick={() => select(k)}
            onMouseEnter={hover ? () => select(k) : undefined}
          />
        ))}

        {/* the case, drawn over the plates like the edges of a glass box (its hidden back edges left out) */}
        <g className="gb-iso__case">
          <polygon points={pts([cx, g.yt], [cx + ca, g.yt + cb], [cx, g.yt + 2 * cb], [cx - ca, g.yt + cb])} />
          <polyline points={pts([cx - ca, g.yt + cb], [cx - ca, floorY], [cx, caseFront], [cx + ca, floorY], [cx + ca, g.yt + cb])} />
          <line x1={cx} x2={cx} y1={g.yt + 2 * cb} y2={caseFront} />
        </g>
        <line className="gb-iso__drop" x1={dropX} x2={dropX} y1={g.noteH + 4} y2={dropTo} />
      </svg>

      <p className="gb-iso__note" style={{ top: 0, left: 0 }}>
        <b>Cybersecurity and data governance</b> built into every layer
      </p>

      {STACK.map((L, k) => (
        <button
          key={L.n}
          type="button"
          className={`gb-iso__label${k === active ? ' gb-is-active' : ''}`}
          style={{ left: pct(labelX, W), top: pct(mid(ys[k]), H), width: pct(g.labelW, W), '--i': n - 1 - k } as Vars}
          aria-pressed={k === active}
          onClick={() => select(k)}
          onMouseEnter={hover ? () => select(k) : undefined}
        >
          <b>{L.n}</b>
          <span>{variant === 'narrow' ? (L.s ?? L.t) : L.t}</span>
        </button>
      ))}

    </div>
  );
}
