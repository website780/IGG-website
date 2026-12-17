'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import IsoSeal from './IsoSeal';
import { CLIENTS, WHY, type WhyIcon } from '../content';

/*
 * Why IGG, on a deep purple ground between the lavender delivery section and the white contact band (17 Dec; the
 * Retool-style board is kept as WhyIgg). The heading with the "trusted by" line beside it, the three reasons in
 * columns, then the proof as big figures that count up when they come into view, each leading to its story, with
 * the ISO seal as the fifth, and the client names running along the bottom with a pause control. The two photo tiles
 * of the old board are left out: the services section above already shows those services.
 */

const ICONS: Record<WhyIcon, React.ReactNode> = {
  team: <><circle cx="9" cy="8" r="3.2" /><path d="M3 19.5c.6-3.4 3-5.4 6-5.4s5.4 2 6 5.4" /><circle cx="16.6" cy="9" r="2.6" /><path d="M15.8 14.1c2.6.2 4.5 2 5 4.9" /></>,
  layers: <><path d="M12 3.5l8.5 4.5-8.5 4.5-8.5-4.5z" /><path d="M3.5 12.2l8.5 4.5 8.5-4.5" /><path d="M3.5 16.2l8.5 4.5 8.5-4.5" /></>,
  shield: <><path d="M12 3l7.5 2.8v5.6c0 4.6-3.1 8.4-7.5 9.6-4.4-1.2-7.5-5-7.5-9.6V5.8z" /><path d="M8.8 12.2l2.2 2.2 4.4-4.6" /></>,
};

/* the four figures of WHY.stats split into the number that counts up and the words after it (same words) */
const FIGURES: Record<string, { pre?: string; to: number; post?: string; rest: string }> = {
  s1: { to: 31, post: '%', rest: 'lower cloud spend across Azure and AWS' },
  s2: { pre: '< ', to: 15, post: ' min', rest: 'mean time to detect a threat' },
  s3: { to: 100, post: '%', rest: 'of critical data domains brought under governance' },
  s4: { to: 30, rest: 'leading OEMs in partnership, one accountable partner' },
};

const Arrow = () => <svg className="p2-wp__arrow" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg>;

export default function WhyProof() {
  const [paused, setPaused] = useState(false);
  /* 1 = the figures at their full values (the first paint, no script, reduced motion); below 1 while counting */
  const [t, setT] = useState(1);
  const grid = useRef<HTMLUListElement>(null);

  useEffect(() => {
    const el = grid.current;
    if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let raf = 0;
    const r = el.getBoundingClientRect();
    if (r.top < window.innerHeight && r.bottom > 0) return; // already on screen: leave them as they are
    setT(0);
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      const t0 = performance.now();
      const step = (now: number) => {
        const k = Math.min(1, (now - t0) / 1600);
        setT(1 - Math.pow(1 - k, 3));
        if (k < 1) raf = requestAnimationFrame(step);
      };
      raf = requestAnimationFrame(step);
    }, { rootMargin: '0px 0px -20% 0px' });
    io.observe(el);
    return () => { io.disconnect(); cancelAnimationFrame(raf); };
  }, []);

  const s5 = WHY.stats.find((s) => s.area === 's5');

  return (
    <section className="p2-wp" data-theme="dark" aria-labelledby="wp-title">
      <div className="p2-wrap">
        <div className="p2-wp__head reveal">
          <h2 className="p2-section-title" id="wp-title">{WHY.title}</h2>
          <p>{WHY.foot}</p>
        </div>

        <ul className="p2-wp__reasons">
          {WHY.reasons.map((r, i) => (
            <li key={r.icon} className="reveal" style={{ '--d': `${i * 110}ms` } as React.CSSProperties}>
              <span className="p2-wp__icon"><svg viewBox="0 0 24 24" aria-hidden="true">{ICONS[r.icon]}</svg></span>
              <h3>{r.title}</h3>
              <p>{r.text}</p>
            </li>
          ))}
        </ul>

        <ul className="p2-wp__figures reveal" ref={grid}>
          {WHY.stats.filter((s) => FIGURES[s.area]).map((s) => {
            const f = FIGURES[s.area];
            return (
              <li key={s.area}>
                <Link href={s.href} className="p2-wp__fig">
                  <span className="p2-wp__num" aria-label={s.text}>
                    <span aria-hidden="true">{f.pre && <small>{f.pre.trim()}</small>}{Math.round(f.to * t)}{f.post && <small>{f.post}</small>}</span>
                  </span>
                  <span className="p2-wp__rest" aria-hidden="true">{f.rest}</span>
                  <span className="p2-wp__src">
                    <span>{s.source}</span>
                    <span className="p2-wp__more">{s.more ?? 'Read story'}<Arrow /></span>
                  </span>
                </Link>
              </li>
            );
          })}
          {s5 && (
            <li>
              <Link href={s5.href} className="p2-wp__fig p2-wp__fig--cert">
                <IsoSeal className="p2-wp__seal" />
                <span className="p2-wp__rest">{s5.text}</span>
                <span className="p2-wp__src">
                  <span>{s5.source}</span>
                  <span className="p2-wp__more">{s5.more}<Arrow /></span>
                </span>
              </Link>
            </li>
          )}
        </ul>

        <div className={`p2-wp__clients reveal${paused ? ' p2-is-paused' : ''}`}>
          <div className="p2-wp__run">
            {[0, 1].map((copy) => (
              <ul key={copy} aria-hidden={copy === 1 || undefined} aria-label={copy === 0 ? 'Clients' : undefined}>
                {CLIENTS.map((c) => <li key={c}>{c}</li>)}
              </ul>
            ))}
          </div>
          <button type="button" className="p2-wp__pause" onClick={() => setPaused((p) => !p)} aria-label={paused ? 'Play the client names' : 'Pause the client names'}>
            <svg viewBox="0 0 16 16" aria-hidden="true">{paused ? <path className="p2-wp__play" d="M5.5 4v8l6.5-4z" /> : <path d="M6 4.5v7M10 4.5v7" />}</svg>
          </button>
        </div>
      </div>
    </section>
  );
}
