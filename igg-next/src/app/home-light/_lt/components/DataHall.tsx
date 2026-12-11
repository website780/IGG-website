'use client';

/*
 * The data hall: a pinned, scroll-driven 3D walk through the IGG Intelligence Layer.
 *
 * The copy is plain server-rendered HTML. The Three.js scene (scene/hall/DataHall.js) is its own
 * chunk, loaded only when the section is a few screens away, and built in steps during pauses in
 * scrolling so it never hitches the page on the way down.
 *
 * The scene renders only while the stage is pinned. While the stage scrolls in or out, the frame
 * at the boundary is drawn once and held: a 3D frame costs more than smooth scroll can spare while
 * the page itself is moving (the same hand-off the hero uses).
 */

import LineLink from './LineLink';
import { useEffect, useRef } from 'react';
import { HALL } from '@/content/home';
import { addTicker, TICK } from '@/lib/ticker';
import { jumpToY, prefersReducedMotion } from '@/lib/scroll';
import { hasWebGL } from '@/lib/webgl';

type HallApi = {
  update(p: number, time: number, dt: number): void;
  render(): void;
  prepare(): Promise<void>;
  resize(): void;
  degrade(): boolean;
  calibrate(budgetMs?: number): Promise<number>;
  setPointer(x: number, y: number): void;
  dispose(): void;
};


const clamp = (v: number) => Math.min(1, Math.max(0, v));
// requestIdleCallback where available (not in Safari)
const idle = (fn: () => void) => {
  if (typeof window.requestIdleCallback === 'function') window.requestIdleCallback(fn, { timeout: 400 });
  else setTimeout(fn, 1);
};

// /home-light: the hall copy is white on a dark shade over the black racks, as on the original. The last
// chapter frames the core against the pale hall, so on desktop it takes dark copy and the shade fades out
// (on phones the core column stands behind the copy, so it stays white; see lt.css).
const ON_LIGHT = new Set(['core']);

export default function DataHall() {
  const sectionRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const section = sectionRef.current!;
    const stage = stageRef.current!;
    const chaps = [...stage.querySelectorAll<HTMLElement>('.lt-hall__chap')];
    const ticks = [...stage.querySelectorAll<HTMLElement>('.lt-hall__ticks li')];
    const num = stage.querySelector<HTMLElement>('.lt-hall__num')!;

    const reducedMotion = prefersReducedMotion();
    const isMobile = matchMedia('(max-width: 900px)').matches || matchMedia('(pointer: coarse)').matches;
    const qs = new URLSearchParams(window.location.search);
    let degraded = qs.has('debug') && qs.has('hq');

    let disposed = false;
    let hall: HallApi | null = null;
    let canvas: HTMLCanvasElement | null = null;
    let visible = false;
    let sP = 0;
    let last = performance.now();
    let active = -1;
    // progress of the frame being held while the stage scrolls in (0) or out (1); -1 = rendering live
    let held = -1;
    let frames = 0;
    let frameAcc = 0; // seconds
    let lastScroll = 0;

    const span = () => Math.max(1, section.offsetHeight - window.innerHeight);
    const rawProgress = () => clamp(-section.getBoundingClientRect().top / span());
    const pinned = () => {
      const r = section.getBoundingClientRect();
      return r.top <= 0 && r.bottom >= window.innerHeight;
    };

    function setChapter(p: number) {
      let idx = 0;
      HALL.chapters.forEach((c, i) => { if (p >= c.start) idx = i; });
      if (idx === active) return;
      active = idx;
      chaps.forEach((el, i) => el.classList.toggle('lt-is-on', i === idx));
      ticks.forEach((el, i) => el.classList.toggle('lt-is-on', i <= idx));
      num.textContent = String(idx + 1);
      stage.toggleAttribute('data-onlight', ON_LIGHT.has(HALL.chapters[idx].id));
    }
    setChapter(0);

    function tick(now: number) {
      const gap = now - last;
      const dt = Math.min(0.05, gap / 1000);
      last = now;
      if (!visible) return;
      const target = rawProgress();
      sP += (target - sP) * (reducedMotion ? 1 : 1 - Math.exp(-dt * 6));
      if (Math.abs(target - sP) < 0.00005) sP = target;
      setChapter(sP);
      stage.style.setProperty('--p', sP.toFixed(4));
      if (!hall) return;

      // (only once the smoothed progress has caught up, so a fast scroll doesn't jump the shot)
      const edge = target < 0.5 ? 0 : 1;
      if (!pinned() && Math.abs(edge - sP) < 0.02) {
        if (held === edge) return;
        held = edge;
        sP = edge;
      } else held = -1;

      hall.update(sP, now / 1000, dt);
      hall.render();
      // adaptive quality while pinned: half-second windows, step down while under ~40 fps
      // (time-based, so a slow device steps down in seconds rather than after 60 slow frames)
      // gaps over 200 ms are the browser throttling the page (window occluded, tab switching),
      // not the scene being slow: they don't count
      if (held === -1 && !degraded && !document.hidden && gap < 200) {
        frames++;
        frameAcc += dt;
        if (frameAcc >= 0.5 && frames >= 8) {
          if (frameAcc / frames > 1 / 40) {
            if (hall.degrade()) hall.render();
            else degraded = true;
          }
          frames = 0;
          frameAcc = 0;
        }
      }
    }

    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (visible) {
        sP = rawProgress();
        held = -1;
        last = performance.now();
      }
    }, { threshold: 0 });
    io.observe(section);
    const stopLoop = addTicker(tick, TICK.scene);

    const onScroll = () => { lastScroll = performance.now(); };
    const onResize = () => { held = -1; hall?.resize(); };
    const onPointer = (e: PointerEvent) =>
      hall?.setPointer((e.clientX / window.innerWidth) * 2 - 1, -((e.clientY / window.innerHeight) * 2 - 1));
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onResize);
    window.addEventListener('pointermove', onPointer, { passive: true });

    // Resolve at a pause in scrolling (or straight away once the hall is about to arrive), in idle
    // time, so the heavy build steps land when nobody is watching the page move.
    const calm = () =>
      new Promise<void>((resolve) => {
        const check = () => {
          if (disposed) return resolve();
          const close = section.getBoundingClientRect().top < window.innerHeight * 1.3;
          if (close || performance.now() - lastScroll > 220) idle(() => resolve());
          else window.setTimeout(check, 120);
        };
        check();
      });

    async function boot() {
      if (!hasWebGL()) return;
      try {
        const { DataHall: Scene } = await import('../scene/hall/DataHall');
        if (disposed) return;
        await calm();
        if (disposed) return;
        canvas = document.createElement('canvas');
        canvas.className = 'lt-hall__canvas';
        canvas.setAttribute('aria-hidden', 'true');
        stage.prepend(canvas);
        const h = new Scene(canvas, { mobile: isMobile, reducedMotion }) as unknown as HallApi;
        if (disposed) { h.dispose(); return; }
        await h.prepare();
        await calm();
        if (disposed) { h.dispose(); return; }
        // first frame (finishes compiling the post-processing shaders), then pick a quality tier
        // this device can hold, before anyone sees it
        h.update(rawProgress() < 0.5 ? 0 : 1, performance.now() / 1000, 0.016);
        h.render();
        if (!degraded) {
          await calm();
          if (disposed) { h.dispose(); return; }
          await h.calibrate();
          if (disposed) { h.dispose(); return; }
        }
        hall = h;
        held = -1;
        section.classList.add('lt-is-ready');
      } catch (e) {
        console.error('Data hall failed to start', e);
      }
    }

    // start building when the hall is about 2.5 screens away
    const near = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      near.disconnect();
      boot();
    }, { rootMargin: '250% 0px 250% 0px' });
    near.observe(section);

    // QA helper (add ?debug to the URL): __hall.goto(0.5) jumps to a progress value
    const debug = qs.has('debug');
    if (debug) {
      (window as unknown as Record<string, unknown>).__hall = {
        get scene() { return hall; },
        goto(p: number) { jumpToY(section.offsetTop + p * span()); },
      };
    }

    return () => {
      disposed = true;
      stopLoop();
      io.disconnect();
      near.disconnect();
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onResize);
      window.removeEventListener('pointermove', onPointer);
      if (debug) delete (window as unknown as Record<string, unknown>).__hall;
      hall?.dispose();
      hall = null;
      canvas?.remove();
      section.classList.remove('lt-is-ready');
    };
  }, []);

  const n = HALL.chapters.length;
  return (
    <section className="lt-hall" id="intel" data-theme="light" ref={sectionRef} aria-labelledby="hall-title">
      <div className="lt-hall__stage" ref={stageRef}>
        {/* the WebGL canvas is inserted here once the 3D chunk has loaded */}
        <div className="lt-hall__shade" aria-hidden="true" />
        <header className="lt-hall__hud lt-wrap">
          <h2 id="hall-title" className="lt-hall__label">{HALL.title}</h2>
          <p className="lt-hall__count" aria-hidden="true">
            <span className="lt-hall__num">1</span> of {n}
          </p>
        </header>
        <div className="lt-hall__chapters lt-wrap">
          {HALL.chapters.map((c) => (
            <article className={ON_LIGHT.has(c.id) ? 'lt-hall__chap lt-hall__chap--onlight' : 'lt-hall__chap'} key={c.id}>
              <h3 className="lt-hall__title">{c.title}</h3>
              <p className="lt-hall__sub">{c.sub}</p>
              <p className="lt-hall__text">{c.text}</p>
              {c.proof && <p className="lt-hall__proof">{c.proof}</p>}
              {c.link && <LineLink className="lt-line-link--gold" href={c.link.href}>{c.link.label}</LineLink>}
            </article>
          ))}
        </div>
        <div className="lt-hall__foot lt-wrap" aria-hidden="true">
          <ol className="lt-hall__ticks">
            {HALL.chapters.map((c) => <li key={c.id} />)}
          </ol>
          <div className="lt-hall__bar"><i /></div>
        </div>
      </div>
    </section>
  );
}
