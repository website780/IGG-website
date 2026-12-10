'use client';

import Photo from '@/components/Photo';
import Link from 'next/link';
import { useState } from 'react';
import IsoSeal from './IsoSeal';
import { CLIENTS, WHY, type WhyIcon } from '@/content/home';

/*
 * Why IGG, laid out like Retool's "Why enterprises choose Retool": three reasons, then one bordered
 * board of proof. The board has a scrolling row of client names with a pause control, a three-column
 * grid of outcome tiles and photo tiles, and a bottom row with the certification.
 *
 * Grid (desktop):  s1 s2 p1
 *                  p2 s3 p1
 *                  p2 s4 s5
 * Proof tiles tint on hover and show a bar with where they lead; photo tiles open a short description.
 */

const ICONS: Record<WhyIcon, React.ReactNode> = {
  team: (
    <>
      <circle cx="9" cy="8" r="3.2" />
      <path d="M3 19.5c.6-3.4 3-5.4 6-5.4s5.4 2 6 5.4" />
      <circle cx="16.6" cy="9" r="2.6" />
      <path d="M15.8 14.1c2.6.2 4.5 2 5 4.9" />
    </>
  ),
  layers: (
    <>
      <path d="M12 3.5l8.5 4.5-8.5 4.5-8.5-4.5z" />
      <path d="M3.5 12.2l8.5 4.5 8.5-4.5" />
      <path d="M3.5 16.2l8.5 4.5 8.5-4.5" />
    </>
  ),
  shield: (
    <>
      <path d="M12 3l7.5 2.8v5.6c0 4.6-3.1 8.4-7.5 9.6-4.4-1.2-7.5-5-7.5-9.6V5.8z" />
      <path d="M8.8 12.2l2.2 2.2 4.4-4.6" />
    </>
  ),
};

const Arrow = () => (
  <svg className="gb-why__arrow" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
);

export default function WhyIgg() {
  const [paused, setPaused] = useState(false);

  return (
    <section className="gb-why gb-section--tint" data-theme="light" aria-labelledby="why-title">
      <div className="gb-wrap">
        <h2 className="gb-section-title gb-why__title reveal" id="why-title">{WHY.title}</h2>

        <ul className="gb-why__reasons reveal">
          {WHY.reasons.map((r) => (
            <li key={r.icon}>
              <svg viewBox="0 0 24 24" aria-hidden="true">{ICONS[r.icon]}</svg>
              <h3>{r.title}</h3>
              <p>{r.text}</p>
            </li>
          ))}
        </ul>

        <div className="gb-why__board reveal">
          <div className={`gb-why__clients${paused ? ' gb-is-paused' : ''}`}>
            {/* two copies side by side so the loop is seamless; the second is hidden from screen readers */}
            <div className="gb-why__marquee">
              {[0, 1].map((copy) => (
                <ul key={copy} aria-hidden={copy === 1 || undefined} aria-label={copy === 0 ? 'Clients' : undefined}>
                  {CLIENTS.map((c) => <li key={c}>{c}</li>)}
                </ul>
              ))}
            </div>
            <button
              type="button"
              className="gb-why__pause"
              onClick={() => setPaused((p) => !p)}
              aria-label={paused ? 'Play the client names' : 'Pause the client names'}
            >
              <svg viewBox="0 0 16 16" aria-hidden="true">
                {paused ? <path className="gb-why__play" d="M5.5 4v8l6.5-4z" /> : <path d="M6 4.5v7M10 4.5v7" />}
              </svg>
            </button>
          </div>

          <div className="gb-why__grid">
            {WHY.stats.map((t) => (
              <Link key={t.area} href={t.href} className="gb-why__stat" style={{ gridArea: t.area }}>
                <p>{t.text}</p>
                <span className="gb-why__bar">
                  <span className="gb-why__source">{t.source}</span>
                  <span className="gb-why__more">
                    <span>{t.more ?? 'Read story'}</span>
                    <Arrow />
                  </span>
                </span>
              </Link>
            ))}
            {WHY.photos.map((t) => (
              <Link key={t.area} href={t.href} className="gb-why__photo" style={{ gridArea: t.area }}>
                <Photo photo={t.image} alt={t.alt} fill sizes="(max-width: 700px) 100vw, (max-width: 1100px) 50vw, 34vw" pos={t.pos} />
                <span className="gb-why__card">
                  <span className="gb-why__card-head">
                    <span>{t.label}</span>
                    <Arrow />
                  </span>
                  <span className="gb-why__card-body"><span>{t.text}</span></span>
                </span>
              </Link>
            ))}
          </div>

          <div className="gb-why__foot">
            <p>{WHY.foot}</p>
            <div className="gb-why__badges">
              <span className="gb-why__badge" title={WHY.cert}>
                <IsoSeal label={WHY.cert} />
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
