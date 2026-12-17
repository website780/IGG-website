'use client';

import { useState } from 'react';
import Photo from '@/components/Photo';
import {
  serviceAnalytics, serviceCloud, serviceColleagues, serviceData, serviceManaged, serviceSecurity, serviceSupport,
  type Photo as PhotoData,
} from '@/content/photos';
import { STACK, STACK_DEFAULT, STACK_HEAD } from '../content';

/*
 * The seven layers, with the main homepage's words, as a row that folds open sideways (the layout the user pointed
 * to, 17 Dec): the open layer is a wide photo with its number, name, description and what IGG runs there over a dark
 * fade from the bottom; the other six are narrow tabs in soft colours with the name turned on its side and an icon.
 * Read from left to right, the endpoint to the AI layer, as the intro says. Choosing a tab opens it (on a desktop,
 * pointing at it does too). Below 1100px the row turns into a column of bars. The two disciplines that run through
 * every layer are named above the row. The open layer is a data attribute, so it never fights the reveal's class.
 * Earlier versions kept: LayerBands (white bands with two lines) and StackExplorer (the isometric stack).
 */
type Vars = React.CSSProperties & Record<`--${string}`, string | number>;

/* per layer, top layer first as in STACK: its photo (people at work on software, never hardware), the crop, a line
   icon on a 24 grid, and the soft colour of its tab, taken from the main homepage's light wash and this page's lilac */
const LOOK: { photo: PhotoData; pos: string; icon: string; tint: string }[] = [
  // AI intelligence layer: a woman walking colleagues through a dashboard (https://unsplash.com/photos/6dm4JH8xS7o)
  { photo: serviceData, pos: '42% 40%', tint: '#ece4f8',
    icon: 'M12 3c.6 4.2 2.8 6.4 7 7-4.2.6-6.4 2.8-7 7-.6-4.2-2.8-6.4-7-7 4.2-.6 6.4-2.8 7-7ZM19 15.5c.3 1.7 1 2.5 2.5 2.8-1.5.3-2.2 1-2.5 2.7-.3-1.7-1-2.4-2.5-2.7 1.5-.3 2.2-1.1 2.5-2.8Z' },
  // BI tools: charts on a laptop (https://unsplash.com/photos/KNQUEQwTCY4)
  { photo: serviceAnalytics, pos: '62% 50%', tint: '#d9f3f4', icon: 'M4 20h16M7 16v-4M12 16V7M17 16v-6' },
  // applications: an open office of people at their workstations (https://unsplash.com/photos/RbC4-8CdbVQ)
  { photo: serviceManaged, pos: '20% 50%', tint: '#e1ebfa', icon: 'M4 4h6.5v6.5H4zM13.5 4H20v6.5h-6.5zM4 13.5h6.5V20H4zM13.5 13.5H20V20h-6.5z' },
  // data lake: an engineer at screens of code (https://unsplash.com/photos/B6JINerWMz0)
  { photo: serviceCloud, pos: '60% 50%', tint: '#f6efdf',
    icon: 'M4 6c0-1.7 3.6-3 8-3s8 1.3 8 3-3.6 3-8 3-8-1.3-8-3Zm0 0v12c0 1.7 3.6 3 8 3s8-1.3 8-3V6M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3' },
  // public cloud: two colleagues at a laptop and a tablet (https://unsplash.com/photos/7aRaTGnWcCU)
  { photo: serviceColleagues, pos: '50% 30%', tint: '#ece4f8', icon: 'M7 18.5a4.5 4.5 0 0 1-.6-9 6 6 0 0 1 11.5 1.7A3.7 3.7 0 0 1 17.3 18.5Z' },
  // network: an operations room with a wall of screens (https://unsplash.com/photos/mFe0HCCnJ88)
  { photo: serviceSecurity, pos: '70% 50%', tint: '#d9f3f4',
    icon: 'M12 8.5V12m0 0-5 4m5-4 5 4M12 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5ZM6 15.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5ZM18 15.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5Z' },
  // endpoint: a colleague helping another at his laptop (https://unsplash.com/photos/4edOy1dya1c)
  { photo: serviceSupport, pos: '52% 25%', tint: '#f6efdf', icon: 'M5 6.5A1.5 1.5 0 0 1 6.5 5h11A1.5 1.5 0 0 1 19 6.5V15H5zM2.5 18.5h19' },
];
const SHIELD = 'M12 3 4.5 6v5.5c0 4.6 3.2 8.1 7.5 9.5 4.3-1.4 7.5-4.9 7.5-9.5V6zM8.8 12l2.3 2.3 4.2-4.6';
const GOVERN = 'M7 3.5h7.5L18.5 7.5V20a.5.5 0 0 1-.5.5H7a.5.5 0 0 1-.5-.5V4a.5.5 0 0 1 .5-.5ZM14 3.5V8h4.5M9.5 13l2 2 3.5-4';
const Icon = ({ d }: { d: string }) => <svg viewBox="0 0 24 24" aria-hidden="true"><path d={d} /></svg>;

/* pointing opens a layer only where there is a real pointer and the row is laid out sideways */
const pointerOpens = () => window.matchMedia('(hover: hover) and (pointer: fine) and (min-width: 1101px)').matches;

export default function LayerFold() {
  const [open, setOpen] = useState(STACK_DEFAULT);
  const order = STACK.map((_, k) => k).reverse(); // endpoint first

  return (
    <section className="p2-lf" data-theme="light" id="stack" aria-labelledby="lf-title">
      <div className="p2-wrap">
        <div className="p2-lf__head reveal">
          <h2 className="p2-section-title" id="lf-title">{STACK_HEAD.title}</h2>
          <p>{STACK_HEAD.copy}</p>
          <p className="p2-lf__both">
            <span><Icon d={SHIELD} />Cybersecurity</span>
            <span><Icon d={GOVERN} />Data governance</span>
            <span className="p2-lf__both-note">built into every layer</span>
          </p>
        </div>

        <ul className="p2-lf__row reveal">
          {order.map((k) => {
            const L = STACK[k];
            const look = LOOK[k];
            const isOpen = k === open;
            return (
              <li key={L.n} className="p2-lf__item" data-open={isOpen ? '' : undefined} style={{ '--tint': look.tint } as Vars}>
                <button
                  type="button"
                  className="p2-lf__tab"
                  id={`lf-tab-${L.n}`}
                  aria-expanded={isOpen}
                  aria-controls={`lf-panel-${L.n}`}
                  onClick={() => setOpen(k)}
                  onMouseEnter={() => { if (pointerOpens()) setOpen(k); }}
                >
                  <span className="p2-lf__tab-num">{L.n}</span>
                  <span className="p2-lf__tab-name">{L.t}</span>
                  <span className="p2-lf__tab-icon"><Icon d={look.icon} /></span>
                </button>
                <div className="p2-lf__panel" id={`lf-panel-${L.n}`} role="region" aria-labelledby={`lf-tab-${L.n}`}>
                  <Photo photo={look.photo} pos={look.pos} alt="" fill sizes="(max-width: 1100px) calc(100vw - 40px), 680px" />
                  <div className="p2-lf__body">
                    <span className="p2-lf__num">{L.n}</span>
                    <h3>{L.t}</h3>
                    <p className="p2-lf__kind">{L.k}</p>
                    <p className="p2-lf__desc">{L.d}</p>
                    <ul className="p2-lf__runs" aria-label="What we run">
                      {L.r.map((x) => (
                        <li key={x}>
                          <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3.5 8.5l3 3 6-7" /></svg>
                          {x}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
