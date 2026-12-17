'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import Photo from '@/components/Photo';
import { FRONT_SOLUTIONS } from '@/content/front';
import { SERVICE_PHOTOS } from '../service-photos';

/*
 * IGG's four services: the main homepage's section, with the same heading, names, lines and links, as four panels
 * side by side instead of illustrated tiles. One panel is open at a time and shows its photograph, its line and a
 * link; the other three are closed to a block of the service's colour, the same colours as the opening's cards.
 * The open panel moves on to the next one when the line along its foot fills; pointing at a panel opens it.
 * Below 1000px wide the panels stack and open downwards.
 *
 * The line stops while the pointer or keyboard is on the panels and while they are off screen. With reduced motion
 * there is no line and nothing moves on by itself. Holding is an attribute, not a class: the page adds is-visible to
 * the class when the panels come into view.
 */
type Id = keyof typeof SERVICE_PHOTOS;
const TILES = FRONT_SOLUTIONS.tiles.map((t) => ({ ...t, id: t.art as Id }));

export default function ServicePanels() {
  const list = useRef<HTMLUListElement>(null);
  const [open, setOpen] = useState(0);
  const [held, setHeld] = useState(false);
  const [seen, setSeen] = useState(false);

  useEffect(() => {
    const el = list.current;
    if (!el) return;
    const io = new IntersectionObserver((c) => setSeen(c[c.length - 1].isIntersecting), { threshold: 0.35 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const next = () => setOpen((o) => (o + 1) % TILES.length);

  return (
    <section className="p2-sp" data-theme="light" aria-labelledby="sp-title">
      <div className="p2-wrap">
        <h2 className="p2-section-title p2-sp__title reveal" id="sp-title">{FRONT_SOLUTIONS.title}</h2>
        <ul
          className="p2-sp__row reveal"
          data-held={held || !seen}
          ref={list}
          onPointerEnter={() => setHeld(true)}
          onPointerLeave={() => setHeld(false)}
          onFocus={() => setHeld(true)}
          onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget as Node)) setHeld(false); }}
        >
          {TILES.map((t, i) => {
            const on = i === open;
            const look = SERVICE_PHOTOS[t.id];
            return (
              <li key={t.id} className={`p2-sp__panel p2-sp__panel--${t.id}${on ? ' is-open' : ''}`} onPointerEnter={(e) => { if (e.pointerType === 'mouse') setOpen(i); }}>
                <Photo photo={look.photo} pos={look.pos} alt="" sizes="(max-width: 1000px) 100vw, 760px" fill className="p2-sp__photo" />
                <span className="p2-sp__wash" aria-hidden="true" />
                <div className="p2-sp__text">
                  <h3>
                    {/* the open panel's heading links to the service and covers the whole panel */}
                    <Link href={t.href} className="p2-sp__link" tabIndex={on ? 0 : -1} aria-hidden={!on}>{t.title}</Link>
                  </h3>
                  <p>{t.text}</p>
                </div>
                <span className="p2-sp__go" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M5 12h14M13 6l6 6-6 6" /></svg></span>
                {!on && <button type="button" className="p2-sp__open" onClick={() => setOpen(i)} aria-label={`Show ${t.title}`} />}
                {on && <span className="p2-sp__bar" aria-hidden="true" onAnimationEnd={next} />}
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
