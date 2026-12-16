'use client';

import Link from 'next/link';
import { useEffect, useRef } from 'react';
import LineLink from './LineLink';
import { PILLARS, SERVICES } from '../content';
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
    // a resize can report several changes at once, and only the last one is true now
    const io = new IntersectionObserver((changes) => el.classList.toggle('p2-is-live', changes[changes.length - 1].isIntersecting));
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <section className="p2-services p2-section--tint" data-theme="light" aria-labelledby="services-title">
      <div className="p2-wrap">
        <div className="p2-split-head reveal">
          <h2 className="p2-section-title" id="services-title">{SERVICES.title}</h2>
          <LineLink href={SERVICES.link.href}>{SERVICES.link.label}</LineLink>
        </div>
        <div className="p2-bento" ref={grid}>
          {PILLARS.map((p) => (
            <Link key={p.id} href={p.href} className={`p2-bento__card p2-bento__card--${p.id} reveal`}>
              <div className="p2-bento__text">
                <h3>{p.title}</h3>
                <p>{p.summary}</p>
              </div>
              <span className="p2-bento__go" aria-hidden="true">
                <svg viewBox="0 0 24 24"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
              </span>
              <div className="p2-bento__art" aria-hidden="true">
                <ServiceArt id={p.id} />
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
