'use client';

/*
 * This homepage's pinned, scroll-driven opening: a field of thin marks behind the headline rearranges itself into
 * an exact chart for each service (components/Charts.tsx, scene/charts).
 *
 * The copy is normal HTML, server-rendered and readable without JavaScript. Everything that changes per frame is
 * written straight to the DOM, not through React state.
 */

import Link from 'next/link';
import { useEffect, useRef } from 'react';
import Logo from '@/components/layout/Logo';
import Charts from './Charts';
import LineLink from './LineLink';
import { OPENING, STORY } from '../story';
import { jumpToY, prefersReducedMotion, scrollToY } from '@/lib/scroll';
import { addTicker, TICK } from '@/lib/ticker';
import { Charts as ChartScene } from '../scene/charts/Charts';
import { UNITS, clamp } from '../scene/charts/plan';

const FADE = 0.14; // how long copy takes to arrive or leave, in units

export default function ServiceStory() {
  const storyRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const loaderRef = useRef<HTMLDivElement>(null);
  const goRef = useRef<(u: number) => void>(() => {});

  useEffect(() => {
    const story = storyRef.current!;
    const stage = stageRef.current!;
    const loader = loaderRef.current!;
    const still = prefersReducedMotion();
    const debug = new URLSearchParams(window.location.search).has('debug');

    let disposed = false;
    let charts: ChartScene | null = null;
    let stopLoop = () => {};
    let u = 0;
    let visible = true;
    let last = performance.now();

    const span = () => story.offsetHeight - window.innerHeight;
    const raw = () => clamp(-story.getBoundingClientRect().top / span()) * UNITS;
    const yOf = (at: number) => story.offsetTop + (at / UNITS) * span();
    goRef.current = (at) => scrollToY(yOf(at), 1.2 + Math.abs(at - u) * 0.5);

    /* ---------- copy ---------- */
    const copy = [...stage.querySelectorAll<HTMLElement>('[data-in]')].map((el) => ({ el, a: +el.dataset.in!, b: +el.dataset.out!, o: -1 }));
    function updateCopy() {
      for (const c of copy) {
        const arrive = c.a <= 0 ? 1 : clamp((u - c.a) / FADE);
        const leave = 1 - clamp((u - (c.b - FADE)) / FADE);
        const o = Math.min(arrive, leave);
        if (o === c.o) continue;
        c.o = o;
        c.el.style.setProperty('--o', o.toFixed(3));
        c.el.style.setProperty('--y', `${(arrive < 1 ? (1 - arrive) * 24 : -(1 - leave) * 24).toFixed(1)}px`);
        c.el.toggleAttribute('data-hidden', o <= 0.001);
      }
    }

    /* ---------- the row of service links: which one is playing, and how far through it is ---------- */
    const nav = stage.querySelector<HTMLElement>('.p3-flow__nav')!;
    const steps = [...nav.querySelectorAll<HTMLElement>('button')];
    const starts = STORY.map((c) => c.in);
    function updateNav() {
      nav.style.setProperty('--o', clamp((u - 0.7) / 0.3).toFixed(2));
      nav.toggleAttribute('data-hidden', u < 0.71);
      steps.forEach((el, i) => {
        const end = starts[i + 1] ?? UNITS;
        const here = u >= starts[i] && (u < end || i === steps.length - 1);
        el.style.setProperty('--p', clamp((u - starts[i]) / (end - starts[i])).toFixed(3));
        if (here !== el.hasAttribute('aria-current')) { if (here) el.setAttribute('aria-current', 'step'); else el.removeAttribute('aria-current'); }
      });
    }

    /* ---------- loader: the bar follows the real stages, creeping between them so it never looks stuck ---------- */
    let bar = 0;
    const goal = 0.7;
    let ready = false;
    let reveal = 0;
    const barTimer = window.setInterval(() => {
      bar += ready ? Math.max(0.03, (1 - bar) * 0.24) : (goal - bar) * 0.06;
      loader.style.setProperty('--load', Math.min(1, bar).toFixed(3));
      if (bar < 1) return;
      window.clearInterval(barTimer);
      reveal = window.setTimeout(() => {
        loader.classList.add('p3-is-done');
        story.classList.add('p3-is-in');
        charts?.start();
      }, 260);
    }, 30);

    /* ---------- frame loop ---------- */
    const io = new IntersectionObserver((changes) => { visible = changes[changes.length - 1].isIntersecting; story.classList.toggle('is-away', !visible); });
    io.observe(story);

    function tick(now: number) {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      if (!visible) return;
      const target = raw();
      u += (target - u) * (still ? 1 : 1 - Math.exp(-dt * 7.5));
      if (Math.abs(target - u) < 0.0002) u = target;
      updateCopy();
      updateNav();
      charts?.update(u, now / 1000, dt);
    }

    const onResize = () => charts?.resize();
    const onPointer = (e: PointerEvent) => charts?.setPointer((e.clientX / window.innerWidth) * 2 - 1, 1 - (e.clientY / window.innerHeight) * 2);
    window.addEventListener('resize', onResize);
    window.addEventListener('pointermove', onPointer, { passive: true });

    // QA (?debug in the address): __igg.goto(1.7) jumps to a point in the story, in units
    if (debug) {
      (window as unknown as Record<string, unknown>).__igg = {
        get charts() { return charts; },
        goto(v: number) { jumpToY(yOf(v)); u = v; },
        to(sel: string) { const el = document.querySelector(sel); if (el) jumpToY(el.getBoundingClientRect().top + window.scrollY); },
      };
    }

    (async () => {
      await document.fonts?.ready.catch(() => undefined); // the charts are measured from the copy beside them
      if (disposed) return;
      charts = new ChartScene(stage, still);
      charts.update(0, 0, 0.016);
      story.classList.add('p3-is-ready');
      ready = true;
      u = raw();
      last = performance.now();
      stopLoop = addTicker(tick, TICK.scene);
    })();

    return () => {
      disposed = true;
      goRef.current = () => {};
      window.clearInterval(barTimer);
      window.clearTimeout(reveal);
      stopLoop();
      io.disconnect();
      window.removeEventListener('resize', onResize);
      window.removeEventListener('pointermove', onPointer);
      if (debug) delete (window as unknown as Record<string, unknown>).__igg;
      charts?.dispose();
      charts = null;
      story.classList.remove('p3-is-ready', 'p3-is-in', 'is-away');
      loader.classList.remove('p3-is-done');
    };
  }, []);

  return (
    <>
      <div className="p3-flow-loader" ref={loaderRef} aria-hidden="true">
        <Logo variant="color" height={52} decorative />
        <span><i /></span>
      </div>

      <section className="p3-flow" id="story" data-theme="light" ref={storyRef} aria-label="What IGG does" style={{ '--units': UNITS } as React.CSSProperties}>
        <div className="p3-flow__stage" ref={stageRef}>
          <Charts />

          <div className="p3-flow__hero" data-in={0} data-out={OPENING.out}>
            <h1>
              {OPENING.lines.map((t) => <span className="p3-flow__line" key={t}><span>{t}</span>{' '}</span>)}
              <span className="p3-flow__line"><span><em>{OPENING.accent}</em></span></span>
            </h1>
            <p>{OPENING.lede}</p>
            <div className="p3-flow__actions">
              <Link className="p3-btn p3-btn--gold" href={OPENING.primary.href}>{OPENING.primary.label}</Link>
              <a className="p3-btn p3-flow__ghost" href="#story" onClick={(e) => { e.preventDefault(); goRef.current(STORY[0].at); }}>{OPENING.secondary.label}</a>
            </div>
          </div>

          {STORY.map((c) => (
            <article className="p3-flow__chapter" data-in={c.in} data-out={c.out} key={c.id}>
              <p className="p3-flow__service">{c.service}</p>
              <h2>{c.heading}</h2>
              <p>{c.body}</p>
              <LineLink href={c.link.href}>{c.link.label}</LineLink>
            </article>
          ))}

          <nav className="p3-flow__nav" aria-label="Services in this story" data-hidden="">
            {STORY.map((c) => <button type="button" key={c.id} onClick={() => goRef.current(c.at)}>{c.nav}</button>)}
          </nav>

          <a
            className="p3-flow__skip"
            href="#after-story"
            onClick={(e) => {
              e.preventDefault();
              const after = document.getElementById('after-story');
              if (after) scrollToY(after.getBoundingClientRect().top + window.scrollY, 1.6);
            }}
          >
            Skip intro <svg viewBox="0 0 12 12" aria-hidden="true"><path d="M3 4.5l3 3 3-3" /></svg>
          </a>
        </div>
      </section>
    </>
  );
}
