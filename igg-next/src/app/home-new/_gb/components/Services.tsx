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
    const io = new IntersectionObserver(([e]) => el.classList.toggle('gb-is-live', e.isIntersecting));
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <section className="gb-services gb-section--tint" data-theme="light" aria-labelledby="services-title">
      <div className="gb-wrap">
        <div className="gb-split-head reveal">
          <h2 className="gb-section-title" id="services-title">{SERVICES.title}</h2>
          <LineLink href={SERVICES.link.href}>{SERVICES.link.label}</LineLink>
        </div>
        <div className="gb-bento" ref={grid}>
          {PILLARS.map((p) => (
            <Link key={p.id} href={p.href} className={`gb-bento__card gb-bento__card--${p.id} reveal`}>
              <div className="gb-bento__text">
                <h3>{p.title}</h3>
                <p>{p.summary}</p>
              </div>
              <span className="gb-bento__go" aria-hidden="true">
                <svg viewBox="0 0 24 24"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
              </span>
              <div className="gb-bento__art" aria-hidden="true">
                <ServiceArt id={p.id} />
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
