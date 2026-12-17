'use client';

import { useEffect, useRef, useState } from 'react';
import { FRONT_DELIVER, type DeliverIcon } from '@/content/front';

/*
 * How IGG delivers, with the main homepage's words, in a design of its own (the main homepage draws both paths at once
 * as a map with a travelling light). Here the two paths are two tabs over one track of six stops: Talk, the chosen
 * path's three steps, then Run and Improve. Switching tabs swaps the middle three, which come in one after another,
 * and the line fills from the first stop to the last when the section comes into view. A wide row on desktop, a
 * column on phones. With reduced motion everything stands complete.
 */

const ICONS: Record<DeliverIcon, React.ReactNode> = {
  talk: <path d="M4 5.5h16v10.5h-8.5L7 19.5V16H4z M8 9.2h8 M8 12.3h5" />,
  run: <path d="M12 3.5l7 2.6v5.3c0 4.3-2.9 7.7-7 8.9-4.1-1.2-7-4.6-7-8.9V6.1z M9 12l2.2 2.2L15.2 10" />,
  improve: <path d="M4 17l5-5 3.5 3.5L20 8 M14.5 8H20v5.5" />,
};

/* a small mark for each path's tab */
const TAB_ICON = {
  a: <path d="M20 12a8 8 0 1 1-2.3-5.7M20 4v4.5h-4.5" />,
  b: <path d="M12 4v16M4 12h16" />,
};

export default function DeliverSwitch() {
  const { title, copy, startLabel, endLabel, start, paths, run, improve } = FRONT_DELIVER;
  const [pick, setPick] = useState(0);
  const [inView, setInView] = useState(false);
  const track = useRef<HTMLOListElement>(null);

  useEffect(() => {
    const el = track.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setInView(true); io.disconnect(); } }, { rootMargin: '0px 0px -25% 0px' });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const path = paths[pick];
  const stops = [
    { key: 'talk', n: 1, icon: start.icon, title: start.title, text: start.text, shared: true },
    ...path.steps.map((s, i) => ({ key: `${path.id}-${s.title}`, n: i + 2, icon: null, title: s.title, text: s.text, shared: false })),
    { key: 'run', n: 5, icon: run.icon, title: run.title, text: run.text, shared: true },
    { key: 'improve', n: 6, icon: improve.icon, title: improve.title, text: improve.text, shared: true },
  ];

  return (
    <section className="p2-dv" data-theme="dark" aria-labelledby="dv-title">
      <div className="p2-wrap">
        <div className="p2-dv__head reveal">
          <h2 className="p2-section-title" id="dv-title">{title}</h2>
          <p>{copy}</p>
        </div>

        <div className="p2-dv__board reveal" data-path={path.id} data-in={inView || undefined}>
          <div className="p2-dv__tabs" role="tablist" aria-label="Choose a path">
            {paths.map((p, i) => (
              <button
                key={p.id}
                type="button"
                role="tab"
                id={`dv-tab-${p.id}`}
                aria-selected={pick === i}
                aria-controls="dv-track"
                className="p2-dv__tab"
                data-path={p.id}
                onClick={() => setPick(i)}
              >
                <svg viewBox="0 0 24 24" aria-hidden="true">{TAB_ICON[p.id as 'a' | 'b']}</svg>
                {p.title}
              </button>
            ))}
          </div>

          <div className="p2-dv__labels" aria-hidden="true">
            <span>{startLabel}</span>
            <span>{endLabel}</span>
          </div>

          <ol className="p2-dv__track" id="dv-track" ref={track} role="tabpanel" aria-labelledby={`dv-tab-${path.id}`}>
            <span className="p2-dv__rail" aria-hidden="true"><i /></span>
            {stops.map((s) => (
              <li
                key={s.key}
                className="p2-dv__stop"
                data-shared={s.shared || undefined}
                style={{ '--i': s.n - 1 } as React.CSSProperties}
              >
                <span className="p2-dv__dot" aria-hidden="true">
                  {s.icon ? <svg viewBox="0 0 24 24">{ICONS[s.icon]}</svg> : <b>{s.n}</b>}
                </span>
                <div className="p2-dv__text">
                  <h3>{s.title}</h3>
                  <p>{s.text}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
