'use client';

/*
 * "The IGG difference", told as one night at your company: a clock runs from six in the evening to eight in the
 * morning as you scroll, and the five texts beside it say what happens at that hour (scene/night).
 *
 * The copy is normal HTML, server-rendered and readable without JavaScript. The scene is plain HTML and SVG, and
 * screen readers skip it because the copy tells the same story.
 */

import { useEffect, useRef } from 'react';
import Icon from './DeskIcon';
import LineLink from './LineLink';
import { NIGHT } from '../story';
import { jumpToY, prefersReducedMotion, scrollToY } from '@/lib/scroll';
import { addTicker, TICK } from '@/lib/ticker';
import { Night as NightScene } from '../scene/night/Night';
import { FROM, JOBS, LANES, NOTES, REPORT, STARTS, STOPS, TO, UNITS, clamp, clock, timeAt } from '../scene/night/plan';

const HOURS = Array.from({ length: TO - FROM + 1 }, (_, i) => FROM + i);

export default function Night() {
  const sectionRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const goRef = useRef<(u: number) => void>(() => {});

  useEffect(() => {
    const section = sectionRef.current!;
    const stage = stageRef.current!;
    const still = prefersReducedMotion();
    const debug = new URLSearchParams(window.location.search).has('debug');

    let disposed = false;
    let scene: NightScene | null = null;
    let visible = false;
    let u = 0;
    let last = performance.now();

    const span = () => Math.max(1, section.offsetHeight - window.innerHeight);
    const raw = () => clamp(-section.getBoundingClientRect().top / span()) * UNITS;
    const yOf = (at: number) => section.getBoundingClientRect().top + window.scrollY + (at / UNITS) * span();
    goRef.current = (at) => scrollToY(yOf(at), 1.2 + Math.abs(at - u) * 0.5);

    /* ---------- copy and the row of links under it ---------- */
    const chaps = [...stage.querySelectorAll<HTMLElement>('.p2-rib__chap')];
    const steps = [...stage.querySelectorAll<HTMLElement>('.p2-rib__nav button')];
    let active = -1;
    function updateCopy() {
      let now = 0;
      STARTS.forEach((s, i) => { if (u >= s) now = i; });
      steps.forEach((el, i) => el.style.setProperty('--p', clamp((u - STARTS[i]) / ((STARTS[i + 1] ?? UNITS) - STARTS[i])).toFixed(3)));
      if (now === active) return;
      active = now;
      chaps.forEach((el, i) => el.classList.toggle('p2-is-on', i === now));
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
      scene?.update(u);
    }
    // a resize can report several changes at once, and only the last one is true now
    const io = new IntersectionObserver((changes) => {
      visible = changes[changes.length - 1].isIntersecting;
      if (visible) { u = raw(); last = performance.now(); }
    });
    io.observe(section);
    const stopLoop = addTicker(tick, TICK.scene);
    const onResize = () => { scene?.resize(); scene?.update(u); };
    window.addEventListener('resize', onResize);

    // QA (?debug in the address): __night.goto(1.6) jumps to a point in the section, in units
    if (debug) (window as unknown as Record<string, unknown>).__night = { goto(v: number) { jumpToY(yOf(v)); u = v; } };

    (async () => {
      await document.fonts?.ready.catch(() => undefined); // the lanes are measured from their names
      if (disposed) return;
      scene = new NightScene(stage.querySelector<HTMLElement>('.p2-night__scene')!);
      scene.update(u);
      section.classList.add('p2-is-ready');
    })();

    return () => {
      disposed = true;
      goRef.current = () => {};
      stopLoop();
      io.disconnect();
      window.removeEventListener('resize', onResize);
      if (debug) delete (window as unknown as Record<string, unknown>).__night;
      section.classList.remove('p2-is-ready');
    };
  }, []);

  return (
    <section className="p2-rib p2-night" id="intel" data-theme="light" ref={sectionRef} aria-labelledby="rib-title" style={{ '--units': UNITS } as React.CSSProperties}>
      <div className="p2-rib__stage" ref={stageRef}>
        <div className="p2-night__light is-night" aria-hidden="true" />
        <div className="p2-night__light is-morning" aria-hidden="true" />

        <div className="p2-night__scene" aria-hidden="true">
          <div className="p2-night__sky"><i className="p2-night__sun" /><i className="p2-night__moon" /></div>
          <p className="p2-night__clock"><b>{clock(timeAt(0))}</b><span /></p>

          <div className="p2-night__board">
            <div className="p2-night__hours"><div className="p2-night__strip">{HOURS.map((h) => <span data-t={h} key={h}>{clock(h)}</span>)}</div></div>
            {LANES.map((l) => <div className="p2-night__lane" key={l.id}><p><Icon name={l.icon} /><b>{l.name}</b></p></div>)}
            <div className="p2-night__lane is-layer"><p><Icon name="layers" /><b>Intelligence Layer</b></p><em>Example<span> data</span></em></div>
            <div className="p2-night__past">
              <div className="p2-night__strip">
                <svg className="p2-night__graph" />
                {JOBS.map((j) => <div className="p2-night__job" key={j.text}>{j.text}<Icon name="tick" /></div>)}
                {NOTES.map((n) => <span className={`p2-night__note${n.lane === LANES.length ? ' is-layer' : ''}`} key={`${n.lane}-${n.at}`} />)}
              </div>
            </div>
            <div className="p2-night__now"><i className="p2-night__head" /><i className="p2-night__head" /></div>
          </div>

          <div className="p2-night__report">
            <p><b>Good morning</b><span>Last night at your company, an example</span></p>
            <ul>
              {REPORT.rows.map((r) => <li data-at={r.u} key={r.time}><time>{r.time}</time><span>{r.text}{r.extra && <b>{r.extra}</b>}</span></li>)}
            </ul>
            <p className="p2-night__ready" data-at={REPORT.end.u}><Icon name="tick" />{REPORT.end.text}</p>
          </div>
        </div>

        <div className="p2-rib__copy">
          <h2 className="p2-rib__label" id="rib-title">{NIGHT.title}</h2>
          <div className="p2-rib__chaps">
            {NIGHT.chapters.map((c) => (
              <article className="p2-rib__chap" key={c.id}>
                <h3>{c.title}</h3>
                <p className="p2-rib__sub">{c.sub}</p>
                <p className="p2-rib__text">{c.text}</p>
                {c.proof && <p className="p2-rib__proof">{c.proof}</p>}
                {c.link && <LineLink href={c.link.href}>{c.link.label}</LineLink>}
              </article>
            ))}
          </div>
        </div>

        <nav className="p2-flow__nav p2-rib__nav" aria-label="Parts of The IGG difference">
          {NIGHT.chapters.map((c, i) => <button type="button" key={c.id} onClick={() => goRef.current(STOPS[i])}>{c.title}</button>)}
        </nav>
      </div>
    </section>
  );
}
