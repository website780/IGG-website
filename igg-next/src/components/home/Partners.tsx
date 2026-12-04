'use client';

import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import Link from 'next/link';
import { PARTNERS, type Partner } from '@/content/home';

/*
 * The OEM partners as a wall of colour logos that changes in place: ten slots (six on phones), and
 * every few seconds each slot rolls on to its next partner in a left-to-right wave, so all 30 come
 * round. The full list, grouped by area with detail, belongs on the OEM partners page.
 *
 * The wave runs only while the wall is on screen and the tab is visible, and holds while the pointer
 * is over it. With reduced motion every logo is shown at once instead.
 *
 * Logos are sized to a common area rather than a common height, so a wide wordmark and a compact mark
 * read at the same weight, then capped to fit their slot. Sizes are px at desktop; CSS scales them
 * down on smaller screens.
 */
const AREA = 3400;
const H_MAX = 44;
const W_MAX = 170;
const EVERY = 3200; // ms between waves
const STEP = 250; // ms between checks of whether the wall may move

const size = (p: Partner) => {
  const s = p.s ?? 1;
  // a nudged-up logo may exceed the height cap a little (compact marks like Dell's need it)
  let h = Math.min(H_MAX * Math.sqrt(Math.max(1, s)), Math.sqrt((AREA * s) / p.ar));
  if (h * p.ar > W_MAX) h = W_MAX / p.ar;
  return { h: Math.round(h * 10) / 10, w: Math.round(h * p.ar) };
};

const BY_NAME = new Map(PARTNERS.groups.flatMap((g) => g.items).map((p) => [p.name, p]));
const LOGOS = PARTNERS.showcase.map((name) => {
  const p = BY_NAME.get(name);
  if (!p) throw new Error(`PARTNERS.showcase names an unknown partner: ${name}`);
  return { ...p, ...size(p) };
});
type Logo = (typeof LOGOS)[number];

/* how the wall is laid out: slots shown at once and columns. Phones get six slots in three columns. */
const NARROW = '(max-width: 600px)';
const REDUCED = '(prefers-reduced-motion: reduce)';
type Layout = 'wide' | 'narrow' | 'still-wide' | 'still-narrow';
const subscribe = (onChange: () => void) => {
  const lists = [NARROW, REDUCED].map((q) => window.matchMedia(q));
  lists.forEach((m) => m.addEventListener('change', onChange));
  return () => lists.forEach((m) => m.removeEventListener('change', onChange));
};
const snapshot = (): Layout =>
  `${window.matchMedia(REDUCED).matches ? 'still-' : ''}${window.matchMedia(NARROW).matches ? 'narrow' : 'wide'}` as Layout;
const useLayout = () => useSyncExternalStore(subscribe, snapshot, (): Layout => 'wide');

type Vars = React.CSSProperties & Record<`--${string}`, string | number>;

export default function Partners() {
  const layout = useLayout();
  const narrow = layout.endsWith('narrow');
  const slots = layout.startsWith('still') ? LOGOS.length : narrow ? 6 : 10;

  return (
    <section className="partners section--light" data-theme="light" id="after-story" aria-labelledby="partners-title">
      <div className="wrap">
        <div className="partners__head reveal">
          <h2 className="section-title" id="partners-title">{PARTNERS.title}</h2>
          <p>{PARTNERS.copy}</p>
        </div>
        {/* the wall is decorative motion; the same partners are listed for screen readers below.
            The reveal wrapper stays mounted while the wall itself is rebuilt when the layout changes. */}
        <div className="reveal">
          <Wall key={layout} slots={slots} cols={narrow ? 3 : 5} />
        </div>
        <ul className="sr-only">
          {LOGOS.map((p) => <li key={p.logo}>{p.name}</li>)}
        </ul>
        <div className="partners__foot reveal">
          <Link className="btn btn--sm btn--outline" href={PARTNERS.link.href}>
            {PARTNERS.link.label}
            <svg className="btn__arrow" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
          </Link>
        </div>
      </div>
    </section>
  );
}

function Wall({ slots, cols }: { slots: number; cols: number }) {
  const ref = useRef<HTMLUListElement>(null);
  const [step, setStep] = useState(0);

  // the logos split into sets of one per slot; the wall shows one set at a time
  const sets: Logo[][] = [];
  for (let i = 0; i < LOGOS.length; i += slots) sets.push(LOGOS.slice(i, i + slots));
  const n = sets.length;
  const cur = step % n;
  const prev = step > 0 ? (step - 1) % n : -1;

  useEffect(() => {
    const el = ref.current;
    if (!el || n < 2) return;
    let seen = false;
    let held = false;
    let waited = 0;
    const io = new IntersectionObserver(([e]) => { seen = e.isIntersecting; }, { threshold: 0.35 });
    io.observe(el);
    const hold = () => { held = true; };
    const release = () => { held = false; };
    el.addEventListener('pointerenter', hold);
    el.addEventListener('pointerleave', release);
    // count only time the wall is actually watchable, so it never moves the moment it comes into view
    const id = window.setInterval(() => {
      if (!seen || held || document.hidden) { waited = 0; return; }
      waited += STEP;
      if (waited >= EVERY) { waited = 0; setStep((s) => s + 1); }
    }, STEP);
    return () => {
      window.clearInterval(id);
      io.disconnect();
      el.removeEventListener('pointerenter', hold);
      el.removeEventListener('pointerleave', release);
    };
  }, [n]);

  return (
    <ul ref={ref} className="wall" aria-hidden="true" style={{ '--cols': cols } as Vars}>
      {Array.from({ length: slots }, (_, i) => (
        // a left-to-right wave, the second row a beat behind the first
        <li key={i} style={{ '--d': `${(i % cols) * 70 + Math.floor(i / cols) * 140}ms` } as Vars}>
          {sets.map((set, k) => {
            const p = set[i];
            if (!p) return null;
            const state = k === cur ? 'is-in' : k === prev ? 'is-out' : undefined;
            return (
              // eslint-disable-next-line @next/next/no-img-element -- static SVG/PNG logos, nothing to optimise
              <img
                key={p.logo}
                className={state}
                src={`/partners/${p.logo}`}
                alt=""
                width={p.w}
                height={p.h}
                loading="lazy"
                decoding="async"
                draggable={false}
                style={{ '--h': p.h } as Vars}
              />
            );
          })}
        </li>
      ))}
    </ul>
  );
}
