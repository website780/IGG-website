'use client';

import { useEffect, useRef } from 'react';
import Link from 'next/link';
import { FRONT_ABOUT } from '@/content/front';
import { prefersReducedMotion } from '@/lib/scroll';
import WorldMap from './WorldMap';

/*
 * Who IGG is, on a deep blue to violet band: a few words and three figures on the left, and the world lit up from
 * Dubai on the right. The figures run up once, when the band comes into view.
 */
export default function AboutBand() {
  const ref = useRef<HTMLDListElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || prefersReducedMotion()) return;
    const nums = [...el.querySelectorAll<HTMLElement>('[data-count]')];
    let frame = 0;
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      const t0 = performance.now();
      const run = (now: number) => {
        const t = Math.min(1, (now - t0) / 1500);
        const k = 1 - Math.pow(1 - t, 3);
        nums.forEach((n) => { n.textContent = String(Math.round(Number(n.dataset.count) * k)); });
        if (t < 1) frame = requestAnimationFrame(run);
      };
      frame = requestAnimationFrame(run);
    }, { threshold: 0.5 });
    io.observe(el);
    return () => {
      io.disconnect();
      cancelAnimationFrame(frame);
      nums.forEach((n) => { n.textContent = n.dataset.count ?? ''; });
    };
  }, []);

  return (
    <section className="gulf" id="after-story" aria-labelledby="gulf-title">
      <WorldMap />
      <div className="wrap gulf__inner">
        <div className="gulf__text">
          <h2 className="front-title reveal" id="gulf-title">{FRONT_ABOUT.title}</h2>
          <p className="gulf__copy reveal">{FRONT_ABOUT.copy}</p>
          <div className="reveal">
            <Link className="btn gulf__btn" href={FRONT_ABOUT.link.href}>
              {FRONT_ABOUT.link.label}
              <svg className="btn__arrow" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
            </Link>
          </div>
          <dl className="gulf__figures reveal" ref={ref}>
            {FRONT_ABOUT.figures.map((f) => (
              <div key={f.label}>
                <dt>{f.label}</dt>
                <dd>
                  {f.count ? (
                    <>
                      <span aria-hidden="true" data-count={f.count}>{f.value}</span>
                      <span className="sr-only">{f.value}</span>
                    </>
                  ) : f.value}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
}
