'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { PARTNERS, type Partner } from '@/content/home';
import { FRONT_PARTNERS } from '@/content/front';
import { logoSize } from '@/content/partners';

/*
 * The partners: the main homepage's section, with the same heading, button and 30 logos, but as a board of 15 white
 * tiles on the main homepage's dark ground instead of moving rows. Each tile holds two logos, one on each face, and every few seconds the
 * tiles turn over one after another, so all 30 are seen within one turn of the board. The board sits on the left and
 * the words on the right, the other way round from About above it.
 *
 * The board stops turning while the pointer or keyboard is on it, while it is off screen and while the tab is hidden.
 * With reduced motion nothing turns: the tiles open out into one still wall of all 30 logos.
 */
const BY_NAME = new Map(PARTNERS.groups.flatMap((g) => g.items).map((p) => [p.name, p]));
const ALL = PARTNERS.showcase.map((n) => BY_NAME.get(n)).filter((p): p is Partner => !!p);
const HALF = Math.ceil(ALL.length / 2);
const TILES = ALL.slice(0, HALF).map((front, i) => ({ front, back: ALL[HALF + i] }));
const EVERY = 4200; // ms between turns

export default function PartnerFlip() {
  const board = useRef<HTMLUListElement>(null);
  const [turned, setTurned] = useState(false);

  useEffect(() => {
    const el = board.current;
    if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let seen = false;
    let held = false;
    let timer = 0;
    const run = () => {
      window.clearInterval(timer);
      if (seen && !held && !document.hidden) timer = window.setInterval(() => setTurned((t) => !t), EVERY);
    };
    const io = new IntersectionObserver((c) => { seen = c[c.length - 1].isIntersecting; run(); }, { threshold: 0.3 });
    io.observe(el);
    const hold = () => { held = true; run(); };
    const free = () => { held = false; run(); };
    el.addEventListener('pointerenter', hold);
    el.addEventListener('pointerleave', free);
    el.addEventListener('focusin', hold);
    el.addEventListener('focusout', free);
    document.addEventListener('visibilitychange', run);
    return () => {
      window.clearInterval(timer);
      io.disconnect();
      el.removeEventListener('pointerenter', hold);
      el.removeEventListener('pointerleave', free);
      el.removeEventListener('focusin', hold);
      el.removeEventListener('focusout', free);
      document.removeEventListener('visibilitychange', run);
    };
  }, []);

  return (
    <section className="p2-pf" data-theme="dark" aria-labelledby="pf-title">
      {/* the main homepage's dark ground: wide rings in the site's purple, sky blue and pink, turning slowly behind the words */}
      <svg className="p2-pf__rings" viewBox="-400 -400 800 800" aria-hidden="true">
        <defs>
          <linearGradient id="pf-r1"><stop stopColor="#9354cd" /><stop offset="1" stopColor="#9354cd" stopOpacity="0" /></linearGradient>
          <linearGradient id="pf-r2"><stop stopColor="#2fb8ff" /><stop offset="1" stopColor="#2fb8ff" stopOpacity="0" /></linearGradient>
          <linearGradient id="pf-r3"><stop stopColor="#ff5c9a" /><stop offset="1" stopColor="#ff5c9a" stopOpacity="0" /></linearGradient>
        </defs>
        <g fill="none" strokeLinecap="round">
          <circle stroke="url(#pf-r1)" strokeWidth="26" r="150" />
          <circle stroke="url(#pf-r2)" strokeWidth="18" r="224" />
          <circle stroke="url(#pf-r3)" strokeWidth="12" r="290" />
          <circle stroke="url(#pf-r1)" strokeWidth="7" r="350" />
        </g>
      </svg>
      <div className="p2-wrap p2-pf__grid">
        <div className="p2-pf__text">
          <h2 className="p2-section-title reveal" id="pf-title">{FRONT_PARTNERS.title}</h2>
          <div className="reveal">
            <Link className="p2-btn p2-btn--gold" href={FRONT_PARTNERS.link.href}>
              {FRONT_PARTNERS.link.label}
              <svg className="p2-btn__arrow" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
            </Link>
          </div>
        </div>

        {/* the turn is an attribute, not a class: the page adds is-visible to the class when the board comes into view */}
        <ul className="p2-pf__board reveal" data-turned={turned} ref={board}>
          {TILES.map((t, i) => (
            <li className="p2-pf__tile" key={t.front.logo} style={{ '--d': `${i * 60}ms` } as React.CSSProperties}>
              <div className="p2-pf__card">
                <Face partner={t.front} side="front" />
                {t.back && <Face partner={t.back} side="back" />}
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

function Face({ partner, side }: { partner: Partner; side: 'front' | 'back' }) {
  const { w, h } = logoSize(partner, 3400, 44, 136);
  return (
    <span className={`p2-pf__face p2-pf__face--${side}`}>
      {/* eslint-disable-next-line @next/next/no-img-element -- static SVG logos, nothing to optimise */}
      <img src={`/partners/${partner.logo}`} alt={partner.name} width={w} height={h} style={{ width: w }} loading="lazy" decoding="async" draggable={false} />
    </span>
  );
}
