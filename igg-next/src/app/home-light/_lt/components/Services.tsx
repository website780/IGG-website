'use client';

import Link from 'next/link';
import { useEffect, useRef } from 'react';
import LineLink from './LineLink';
import { PILLARS, SERVICES } from '@/content/home';
import ServiceArt from './ServiceArt';

/*
 * The four service pillars as a grid of cards in two sizes, each with a product-style visual of the
 * work behind it. Wide cards sit at opposite corners so the grid reads as a balanced block.
 * The looping parts of the visuals run only while the grid is on screen.
 */
export default function Services() {
  const grid = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = grid.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => el.classList.toggle('lt-is-live', e.isIntersecting));
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <section className="lt-services lt-section--tint" data-theme="light" aria-labelledby="services-title">
      <div className="lt-wrap">
        <div className="lt-split-head reveal">
          <h2 className="lt-section-title" id="services-title">{SERVICES.title}</h2>
          <LineLink href={SERVICES.link.href}>{SERVICES.link.label}</LineLink>
        </div>
        <div className="lt-bento" ref={grid}>
          {PILLARS.map((p) => (
            <Link key={p.id} href={p.href} className={`lt-bento__card lt-bento__card--${p.id} reveal`}>
              <div className="lt-bento__text">
                <h3>{p.title}</h3>
                <p>{p.summary}</p>
              </div>
              <span className="lt-bento__go" aria-hidden="true">
                <svg viewBox="0 0 24 24"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
              </span>
              <div className="lt-bento__art" aria-hidden="true">
                <ServiceArt id={p.id} />
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
