'use client';

import { useState } from 'react';
import Link from 'next/link';
import Photo from '@/components/Photo';
import { CLIENT_LOGOS } from '@/content/clients';
import { FRONT_RESULTS } from '@/content/front';

/*
 * Client results as four bold panels. One is open at a time, with its photo and story; the others show their figure
 * and open on hover, click or keyboard. They sit side by side on wide screens and stack below 1000px.
 */
export default function Results() {
  const [open, setOpen] = useState(0);
  return (
    <section className="res" data-theme="light" aria-labelledby="res-title">
      <div className="wrap">
        <h2 className="front-title res__title reveal" id="res-title">{FRONT_RESULTS.title}</h2>
        <div className="res__box reveal">
          <div className="res__panels">
            {FRONT_RESULTS.panels.map((p, i) => (
              <article
                key={p.id}
                className={`res__panel res__panel--${p.id}${i === open ? ' is-open' : ''}`}
                onPointerMove={(e) => {
                  // a real move of the mouse, not the page scrolling or a panel sliding under a still one
                  if (i === open || e.pointerType !== 'mouse' || (!e.movementX && !e.movementY)) return;
                  if (window.matchMedia('(min-width: 1001px)').matches) setOpen(i);
                }}
              >
                <button type="button" className="res__tab" aria-expanded={i === open} aria-controls={`res-${p.id}`} onClick={() => setOpen(i)} tabIndex={i === open ? -1 : undefined}>
                  <span className="res__small">{p.value}</span>
                  <span>{p.label}</span>
                </button>
                <div className="res__body" id={`res-${p.id}`} inert={i !== open}>
                  <div className="res__text">
                    <p className="res__client">{p.client}</p>
                    <div>
                      <h3><span className="res__big">{p.value}</span> {p.label}</h3>
                      <p className="res__story">{p.text}</p>
                      <Link className="btn res__btn" href={p.href}>
                        Read the story
                        <svg className="btn__arrow" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
                      </Link>
                    </div>
                  </div>
                  <div className="res__photo"><Photo photo={p.photo} alt={p.alt} fill pos={p.pos} sizes="(max-width: 700px) 100vw, 420px" /></div>
                </div>
              </article>
            ))}
          </div>
        </div>
        <ul className="res__logos reveal" aria-label="Some of our clients">
          {CLIENT_LOGOS.map((c) => (
            // eslint-disable-next-line @next/next/no-img-element -- small logo files, nothing to optimise
            <li key={c.name}><img src={c.logo} alt={c.name} loading="lazy" decoding="async" /></li>
          ))}
        </ul>
      </div>
    </section>
  );
}
