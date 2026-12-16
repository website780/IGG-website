'use client';

/*
 * The homepage's pinned, scroll-driven opening: a light 3D sheet of software cards that rearranges itself to
 * show what each service does (scene/tiles).
 *
 * The copy is normal HTML, server-rendered and readable without JavaScript. The 3D is a separate chunk loaded
 * after hydration. Everything that changes per frame is written straight to the DOM, not through React state.
 */

import Link from 'next/link';
import { useEffect, useRef } from 'react';
import Logo from '@/components/layout/Logo';
import LineLink from '@/components/ui/LineLink';
import { LABELS, NETWORK_STATUS, OPENING, STORY } from '@/content/story';
import { jumpToY, prefersReducedMotion, scrollToY } from '@/lib/scroll';
import { addTicker, TICK } from '@/lib/ticker';
import { hasWebGL } from '@/lib/webgl';
import { UNITS, clamp } from '@/scene/tiles/plan';

type World = {
  update(u: number, time: number, dt: number): void;
  render(): void;
  prepare(): Promise<void>;
  start(): void;
  resize(): void;
  degrade(): boolean;
  setPointer(x: number, y: number): void;
  pin(id: string, out: { x: number; y: number }): { x: number; y: number };
  dispose(): void;
};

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
    const mobile = matchMedia('(max-width: 900px)').matches || matchMedia('(pointer: coarse)').matches;
    const qs = new URLSearchParams(window.location.search);
    const debug = qs.has('debug');

    let disposed = false;
    let world: World | null = null;
    let canvas: HTMLCanvasElement | null = null;
    let stopLoop = () => {};
    let u = 0;
    let visible = true;
    let last = performance.now();
    let frames = 0;
    let frameTime = 0;
    let settled = debug && qs.has('hq'); // QA: ?debug&hq keeps full resolution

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

    /* ---------- labels pinned to places in the 3D ---------- */
    const pins = [...stage.querySelectorAll<HTMLElement>('.flow__pin')].map((el, i) => ({ el, box: el.firstElementChild as HTMLElement, l: LABELS[i], o: 0, half: 0 }));
    const status = stage.querySelector<HTMLElement>('.flow__status')!;
    const at = { x: 0, y: 0 };
    let shownStatus = -2;
    function updatePins(w: World) {
      for (const p of pins) {
        const o = Math.min(clamp((u - p.l.from) / 0.1), clamp((p.l.to - u) / 0.08));
        if (o <= 0 && p.o <= 0) continue;
        if (!p.half || p.o <= 0) p.half = p.box.offsetWidth / 2;
        p.o = o;
        p.el.style.opacity = o.toFixed(2);
        if (o <= 0) continue;
        w.pin(p.l.pin, at);
        // kept inside the screen, for narrow phones
        const edge = p.half + 10;
        const x = p.l.left ? Math.max(at.x, p.half * 2 + 10) : clamp(at.x, edge, stage.clientWidth - edge);
        p.el.style.transform = `translate3d(${x.toFixed(1)}px, ${at.y.toFixed(1)}px, 0)`;
      }
      const s = NETWORK_STATUS.findIndex((n) => u >= n.from && u < n.to);
      if (s === shownStatus) return;
      shownStatus = s;
      status.classList.toggle('is-on', s >= 0);
      if (s < 0) return;
      status.dataset.tone = NETWORK_STATUS[s].tone;
      status.textContent = NETWORK_STATUS[s].text;
    }

    /* ---------- the row of service links: which one is playing, and how far through it is ---------- */
    const nav = stage.querySelector<HTMLElement>('.flow__nav')!;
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
    let goal = 0.3;
    let ready = false;
    let reveal = 0;
    const barTimer = window.setInterval(() => {
      bar += ready ? Math.max(0.03, (1 - bar) * 0.24) : (goal - bar) * 0.06;
      loader.style.setProperty('--load', Math.min(1, bar).toFixed(3));
      if (bar < 1) return;
      window.clearInterval(barTimer);
      reveal = window.setTimeout(() => {
        loader.classList.add('is-done');
        story.classList.add('is-in');
        world?.start();
      }, 260);
    }, 30);

    /* ---------- frame loop ---------- */
    // a resize can report several changes at once, and only the last one is true now
    const io = new IntersectionObserver((changes) => { visible = changes[changes.length - 1].isIntersecting; });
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
      if (!world) return;
      world.update(u, now / 1000, dt);
      world.render();
      updatePins(world);
      // if frames run long, step the resolution down until they don't
      if (!settled && !document.hidden) {
        frames++;
        frameTime += dt;
        if (frames === 60) {
          if (frameTime / 60 > 1 / 42) {
            if (world.degrade()) world.render();
            else settled = true;
          }
          frames = 0;
          frameTime = 0;
        }
      }
    }

    const onResize = () => world?.resize();
    const onPointer = (e: PointerEvent) => world?.setPointer((e.clientX / window.innerWidth) * 2 - 1, 1 - (e.clientY / window.innerHeight) * 2);
    window.addEventListener('resize', onResize);
    window.addEventListener('pointermove', onPointer, { passive: true });

    // QA (?debug in the address): __igg.goto(1.7) jumps to a point in the story, in units
    if (debug) {
      (window as unknown as Record<string, unknown>).__igg = {
        get world() { return world; },
        goto(v: number) { jumpToY(yOf(v)); u = v; },
        to(sel: string) { const el = document.querySelector(sel); if (el) jumpToY(el.getBoundingClientRect().top + window.scrollY); },
      };
    }

    (async () => {
      if (hasWebGL()) {
        try {
          const [{ TilesWorld }] = await Promise.all([import('@/scene/tiles/TilesWorld'), document.fonts?.ready.catch(() => undefined)]);
          if (disposed) return;
          goal = 0.62;
          canvas = document.createElement('canvas');
          canvas.className = 'flow__canvas';
          canvas.setAttribute('aria-hidden', 'true');
          stage.prepend(canvas);
          const w = new TilesWorld(canvas, { mobile, reducedMotion: still }) as unknown as World;
          world = w;
          goal = 0.85;
          await w.prepare();
          if (disposed) return;
          for (const warm of [1.7, 4, 6, 8.2, 9.9, 0]) { w.update(warm, 0, 0.016); w.render(); }
          story.classList.add('is-ready');
        } catch (e) {
          console.error('Homepage 3D failed to start', e);
          world?.dispose();
          world = null;
          canvas?.remove();
        }
      }
      if (disposed) return;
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
      world?.dispose();
      world = null;
      canvas?.remove();
      story.classList.remove('is-ready', 'is-in');
      loader.classList.remove('is-done');
    };
  }, []);

  return (
    <>
      <div className="flow-loader" ref={loaderRef} aria-hidden="true">
        <Logo variant="color" height={52} decorative />
        <span><i /></span>
      </div>

      <section className="flow" id="story" data-theme="light" ref={storyRef} aria-label="What IGG does" style={{ '--units': UNITS } as React.CSSProperties}>
        <div className="flow__stage" ref={stageRef}>
          {/* the WebGL canvas is inserted here once the 3D chunk has loaded */}
          <div className="flow__wash" aria-hidden="true" />

          <div className="flow__pins" aria-hidden="true">
            {LABELS.map((l) => (
              <div className={`flow__pin is-${l.kind}${l.below ? ' is-below' : ''}${l.left ? ' is-left' : ''}`} data-tone={l.tone} key={`${l.pin}-${l.from}`}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <span>{l.logo ? <img src={l.logo} alt="" /> : l.text}{l.pin === 'site-warehouse' && <em className="flow__status" />}</span>
              </div>
            ))}
          </div>

          <div className="flow__hero" data-in={0} data-out={OPENING.out}>
            <h1>
              {OPENING.lines.map((t) => <span className="flow__line" key={t}><span>{t}</span>{' '}</span>)}
              <span className="flow__line"><span><em>{OPENING.accent}</em></span></span>
            </h1>
            <p>{OPENING.lede}</p>
            <div className="flow__actions">
              <Link className="btn btn--gold" href={OPENING.primary.href}>{OPENING.primary.label}</Link>
              <a className="btn flow__ghost" href="#story" onClick={(e) => { e.preventDefault(); goRef.current(STORY[0].at); }}>{OPENING.secondary.label}</a>
            </div>
          </div>

          {STORY.map((c) => (
            <article className="flow__chapter" data-in={c.in} data-out={c.out} key={c.id}>
              <p className="flow__service">{c.service}</p>
              <h2>{c.heading}</h2>
              <p>{c.body}</p>
              <LineLink href={c.link.href}>{c.link.label}</LineLink>
            </article>
          ))}

          <nav className="flow__nav" aria-label="Services in this story" data-hidden="">
            {STORY.map((c) => <button type="button" key={c.id} onClick={() => goRef.current(c.at)}>{c.nav}</button>)}
          </nav>

          <a
            className="flow__skip"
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
