'use client';

/*
 * "The IGG difference": a pinned, scroll-driven flow of the four services through the Intelligence Layer into results
 * (scene/stream), with the five texts beside it.
 *
 * The copy is normal HTML, server-rendered and readable without JavaScript. Screen readers skip the drawing, because
 * the copy says the same in sentences.
 */

import { useEffect, useRef } from 'react';
import LineLink from './LineLink';
import { DIFFERENCE } from '../story';
import { jumpToY, prefersReducedMotion, scrollToY } from '@/lib/scroll';
import { addTicker, TICK } from '@/lib/ticker';
import { Stream } from '../scene/stream/Stream';
import { RESULTS, SERVICES, STARTS, STOPS, UNITS, clamp } from '../scene/stream/plan';

export default function Difference() {
  const sectionRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const goRef = useRef<(u: number) => void>(() => {});

  useEffect(() => {
    const section = sectionRef.current!;
    const stage = stageRef.current!;
    const still = prefersReducedMotion();
    const debug = new URLSearchParams(window.location.search).has('debug');

    let disposed = false;
    let stream: Stream | null = null;
    let visible = false;
    let u = 0;
    let last = performance.now();

    const span = () => Math.max(1, section.offsetHeight - window.innerHeight);
    const raw = () => clamp(-section.getBoundingClientRect().top / span()) * UNITS;
    const yOf = (at: number) => section.getBoundingClientRect().top + window.scrollY + (at / UNITS) * span();
    goRef.current = (at) => scrollToY(yOf(at), 1.2 + Math.abs(at - u) * 0.5);

    /* ---------- copy and the row of links under it ---------- */
    const chaps = [...stage.querySelectorAll<HTMLElement>('.p3-rib__chap')];
    const steps = [...stage.querySelectorAll<HTMLElement>('.p3-rib__nav button')];
    let active = -1;
    function updateCopy() {
      let now = 0;
      STARTS.forEach((s, i) => { if (u >= s) now = i; });
      steps.forEach((el, i) => el.style.setProperty('--p', clamp((u - STARTS[i]) / ((STARTS[i + 1] ?? UNITS) - STARTS[i])).toFixed(3)));
      if (now === active) return;
      active = now;
      chaps.forEach((el, i) => el.classList.toggle('p3-is-on', i === now));
      steps.forEach((el, i) => { if (i === now) el.setAttribute('aria-current', 'step'); else el.removeAttribute('aria-current'); });
    }
    updateCopy();

    /* ---------- frame loop ---------- */
    function tick(now: number) {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      if (!visible) return;
      const target = raw();
      u += (target - u) * (still ? 1 : 1 - Math.exp(-dt * 7));
      if (Math.abs(target - u) < 0.0002) u = target;
      updateCopy();
      stream?.update(u, now / 1000);
    }
    // a resize can report several changes at once, and only the last one is true now
    const io = new IntersectionObserver((changes) => {
      visible = changes[changes.length - 1].isIntersecting;
      if (visible) { u = raw(); last = performance.now(); }
    });
    io.observe(section);
    const stopLoop = addTicker(tick, TICK.scene);
    const onResize = () => { stream?.resize(); stream?.update(u, performance.now() / 1000); };
    window.addEventListener('resize', onResize);

    // QA (?debug in the address): __rib.goto(1.6) jumps to a point in the section, in units
    if (debug) (window as unknown as Record<string, unknown>).__rib = { goto(v: number) { jumpToY(yOf(v)); u = v; } };

    (async () => {
      await document.fonts?.ready.catch(() => undefined); // the flow is measured from the names beside it
      if (disposed) return;
      stream = new Stream(stage.querySelector<HTMLElement>('.p3-stream')!, still);
      stream.update(u, 0);
      section.classList.add('p3-is-ready');
    })();

    return () => {
      disposed = true;
      goRef.current = () => {};
      stopLoop();
      io.disconnect();
      window.removeEventListener('resize', onResize);
      if (debug) delete (window as unknown as Record<string, unknown>).__rib;
      section.classList.remove('p3-is-ready');
    };
  }, []);

  return (
    <section className="p3-rib" id="intel" data-theme="light" ref={sectionRef} aria-labelledby="rib-title" style={{ '--units': UNITS } as React.CSSProperties}>
      <div className="p3-rib__stage" ref={stageRef}>
        <div className="p3-stream" aria-hidden="true">
          <canvas />
          <div className="p3-stream__area">{/* only marks out the space the flow may use */}</div>
          {SERVICES.map((s) => <b className="p3-stream__service" key={s}>{s}</b>)}
          {RESULTS.map((r) => <p className="p3-stream__result" key={r}><b>{r}</b><span><i />On target</span></p>)}
          <b className="p3-stream__layer">Intelligence Layer</b>
          <p className="p3-stream__event" />
          <p className="p3-stream__example">Example data</p>
        </div>

        <div className="p3-rib__copy">
          <h2 className="p3-rib__label" id="rib-title">{DIFFERENCE.title}</h2>
          <div className="p3-rib__chaps">
            {DIFFERENCE.chapters.map((c) => (
              <article className="p3-rib__chap" key={c.id}>
                <h3>{c.title}</h3>
                <p className="p3-rib__sub">{c.sub}</p>
                <p className="p3-rib__text">{c.text}</p>
                {c.proof && <p className="p3-rib__proof">{c.proof}</p>}
                {c.link && <LineLink href={c.link.href}>{c.link.label}</LineLink>}
              </article>
            ))}
          </div>
        </div>

        <nav className="p3-flow__nav p3-rib__nav" aria-label="Parts of The IGG difference">
          {DIFFERENCE.chapters.map((c, i) => <button type="button" key={c.id} onClick={() => goRef.current(STOPS[i])}>{c.title}</button>)}
        </nav>
      </div>
    </section>
  );
}
