'use client';

import { useState } from 'react';
import { STACK, STACK_HEAD } from '../content';

/*
 * The seven layers, with the main homepage's words, in a design of its own (the main homepage draws them as an
 * isometric stack; the earlier copy of that is kept as StackExplorer). Seven white bands on an off-white ground (the
 * user asked for it light, with white and off-white and purple kept to accents, and icons, 17 Dec), the AI layer at
 * the top and the endpoint at the bottom, each with its own icon and coloured edge. Two lit lines,
 * cybersecurity and data governance, run down through every band: the "two disciplines running through all of them"
 * of the heading. Selecting a band opens it to show what the layer is and what IGG runs there; one is always open.
 * The open band is a data attribute, not a class, so it never fights the reveal's is-visible class.
 */
type Vars = React.CSSProperties & Record<`--${string}`, string | number>;

/* the colour of each band's edge, from pink at the AI layer down to sky blue at the endpoint; it also colours the band's icon */
const EDGE = ['#ff5c9a', '#e0629f', '#b45bd0', '#9354cd', '#7a62ee', '#6f98f6', '#2fb8ff'];

/* a line icon for each layer, top layer first, drawn on a 24 grid */
const ICON = [
  // AI intelligence layer: a spark
  'M12 3c.6 4.2 2.8 6.4 7 7-4.2.6-6.4 2.8-7 7-.6-4.2-2.8-6.4-7-7 4.2-.6 6.4-2.8 7-7ZM19 15.5c.3 1.7 1 2.5 2.5 2.8-1.5.3-2.2 1-2.5 2.7-.3-1.7-1-2.4-2.5-2.7 1.5-.3 2.2-1.1 2.5-2.8Z',
  // BI tools: a bar chart
  'M4 20h16M7 16v-4M12 16V7M17 16v-6',
  // applications: four app tiles
  'M4 4h6.5v6.5H4zM13.5 4H20v6.5h-6.5zM4 13.5h6.5V20H4zM13.5 13.5H20V20h-6.5z',
  // data lake: a database
  'M4 6c0-1.7 3.6-3 8-3s8 1.3 8 3-3.6 3-8 3-8-1.3-8-3Zm0 0v12c0 1.7 3.6 3 8 3s8-1.3 8-3V6M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3',
  // public cloud: a cloud
  'M7 18.5a4.5 4.5 0 0 1-.6-9 6 6 0 0 1 11.5 1.7A3.7 3.7 0 0 1 17.3 18.5Z',
  // network: three linked points
  'M12 8.5V12m0 0-5 4m5-4 5 4M12 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5ZM6 15.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5ZM18 15.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5Z',
  // endpoint: a laptop
  'M5 6.5A1.5 1.5 0 0 1 6.5 5h11A1.5 1.5 0 0 1 19 6.5V15H5zM2.5 18.5h19',
];
const Icon = ({ d }: { d: string }) => <svg viewBox="0 0 24 24" aria-hidden="true"><path d={d} /></svg>;
const SHIELD = 'M12 3 4.5 6v5.5c0 4.6 3.2 8.1 7.5 9.5 4.3-1.4 7.5-4.9 7.5-9.5V6zM8.8 12l2.3 2.3 4.2-4.6';
const GOVERN = 'M7 3.5h7.5L18.5 7.5V20a.5.5 0 0 1-.5.5H7a.5.5 0 0 1-.5-.5V4a.5.5 0 0 1 .5-.5ZM14 3.5V8h4.5M9.5 13l2 2 3.5-4';

export default function LayerBands() {
  const [open, setOpen] = useState(0);
  const n = STACK.length;

  return (
    <section className="p2-lb" data-theme="light" id="stack" aria-labelledby="lb-title">
      <div className="p2-wrap">
        <div className="p2-lb__head reveal">
          <h2 className="p2-section-title" id="lb-title">{STACK_HEAD.title}</h2>
          <p>{STACK_HEAD.copy}</p>
        </div>

        <div className="p2-lb__stack reveal">
          <div className="p2-lb__key" aria-hidden="true">
            <span className="p2-lb__key-sec"><Icon d={SHIELD} />Cybersecurity</span>
            <span className="p2-lb__key-mid">built into every layer</span>
            <span className="p2-lb__key-gov">Data governance<Icon d={GOVERN} /></span>
          </div>
          <p className="p2-sr-only">Cybersecurity and data governance are built into every layer.</p>

          <ul className="p2-lb__list">
            {STACK.map((L, k) => {
              const isOpen = k === open;
              return (
                <li key={L.n} className="p2-lb__band" data-open={isOpen ? '' : undefined} style={{ '--k': n - 1 - k, '--i': k, '--edge': EDGE[k] } as Vars}>
                  <button
                    type="button"
                    className="p2-lb__bar"
                    id={`lb-bar-${L.n}`}
                    aria-expanded={isOpen}
                    aria-controls={`lb-panel-${L.n}`}
                    onClick={() => setOpen(k)}
                  >
                    <span className="p2-lb__icon"><Icon d={ICON[k]} /></span>
                    <span className="p2-lb__num">{L.n}</span>
                    <span className="p2-lb__name">{L.t}</span>
                    <span className="p2-lb__kind">{L.k}</span>
                    <span className="p2-lb__sign" aria-hidden="true" />
                  </button>
                  <div className="p2-lb__panel" id={`lb-panel-${L.n}`} role="region" aria-labelledby={`lb-bar-${L.n}`}>
                    <div className="p2-lb__inner">
                      <p className="p2-lb__desc">{L.d}</p>
                      <div className="p2-lb__runs">
                        <h3>What we run</h3>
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
                </li>
              );
            })}
          </ul>

          {/* the two disciplines, drawn over the bands so they run through every one */}
          <span className="p2-lb__rail p2-lb__rail--sec" aria-hidden="true" />
          <span className="p2-lb__rail p2-lb__rail--gov" aria-hidden="true" />
        </div>
      </div>
    </section>
  );
}
