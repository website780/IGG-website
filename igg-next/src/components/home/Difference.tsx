'use client';

/*
 * "The IGG difference": a pinned, scroll-driven ribbon (scene/ribbon) with the five texts beside it.
 *
 * The copy is normal HTML, server-rendered and readable without JavaScript. The 3D is a separate chunk, loaded
 * when the section is a couple of screens away and set up during a pause in scrolling.
 */

import { useEffect, useRef } from 'react';
import LineLink from '@/components/ui/LineLink';
import { HALL } from '@/content/home';
import { RIBBON_LABELS } from '@/content/story';
import { jumpToY, prefersReducedMotion, scrollToY } from '@/lib/scroll';
import { addTicker, TICK } from '@/lib/ticker';
import { hasWebGL } from '@/lib/webgl';
import { STARTS, STOPS, UNITS, clamp } from '@/scene/ribbon/plan';

type World = {
  update(u: number, time: number, dt: number): void;
  render(): void;
  prepare(): Promise<void>;
  resize(): void;
  degrade(): boolean;
  setPointer(x: number, y: number): void;
  pin(id: string, out: { x: number; y: number }): { x: number; y: number };
  dispose(): void;
};

// requestIdleCallback where available (not in Safari)
const idle = (fn: () => void) => {
  if (typeof window.requestIdleCallback === 'function') window.requestIdleCallback(fn, { timeout: 400 });
  else setTimeout(fn, 1);
};

export default function Difference() {
  const sectionRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const goRef = useRef<(u: number) => void>(() => {});

  useEffect(() => {
    const section = sectionRef.current!;
    const stage = stageRef.current!;
    const still = prefersReducedMotion();
    const mobile = matchMedia('(max-width: 900px)').matches || matchMedia('(pointer: coarse)').matches;
    const qs = new URLSearchParams(window.location.search);
    const debug = qs.has('debug');

    let disposed = false;
    let world: World | null = null;
    let canvas: HTMLCanvasElement | null = null;
    let visible = false;
    let u = 0;
    let last = performance.now();
    let lastScroll = 0;
    let frames = 0;
    let frameTime = 0;
    let settled = debug && qs.has('hq'); // QA: ?debug&hq keeps full resolution

    const span = () => Math.max(1, section.offsetHeight - window.innerHeight);
    const raw = () => clamp(-section.getBoundingClientRect().top / span()) * UNITS;
    const yOf = (at: number) => section.getBoundingClientRect().top + window.scrollY + (at / UNITS) * span();
    goRef.current = (at) => scrollToY(yOf(at), 1.2 + Math.abs(at - u) * 0.5);

    /* ---------- copy and the row of links under it ---------- */
    const chaps = [...stage.querySelectorAll<HTMLElement>('.rib__chap')];
    const steps = [...stage.querySelectorAll<HTMLElement>('.rib__nav button')];
    let active = -1;
    function updateCopy() {
      let now = 0;
      STARTS.forEach((s, i) => { if (u >= s) now = i; });
      steps.forEach((el, i) => el.style.setProperty('--p', clamp((u - STARTS[i]) / ((STARTS[i + 1] ?? UNITS) - STARTS[i])).toFixed(3)));
      if (now === active) return;
      active = now;
      chaps.forEach((el, i) => el.classList.toggle('is-on', i === now));
      steps.forEach((el, i) => { if (i === now) el.setAttribute('aria-current', 'step'); else el.removeAttribute('aria-current'); });
    }
    updateCopy();

    /* ---------- labels pinned to the ribbon ---------- */
    const pins = [...stage.querySelectorAll<HTMLElement>('.flow__pin')].map((el, i) => ({ el, box: el.firstElementChild as HTMLElement, l: RIBBON_LABELS[i], o: 0, half: 0 }));
    const at = { x: 0, y: 0 };
    function updatePins(w: World) {
      for (const p of pins) {
        const o = Math.min(p.l.from <= 0 ? 1 : clamp((u - p.l.from) / 0.1), clamp((p.l.to - u) / 0.1));
        if (o <= 0 && p.o <= 0) continue;
        if (!p.half || p.o <= 0) p.half = p.box.offsetWidth / 2;
        p.o = o;
        p.el.style.opacity = o.toFixed(2);
        if (o <= 0) continue;
        w.pin(p.l.pin, at);
        const x = clamp(at.x, p.half + 10, stage.clientWidth - p.half - 10);
        p.el.style.transform = `translate3d(${x.toFixed(1)}px, ${at.y.toFixed(1)}px, 0)`;
      }
    }

    /* ---------- frame loop ---------- */
    function tick(now: number) {
      const gap = now - last;
      const dt = Math.min(0.05, gap / 1000);
      last = now;
      if (!visible) return;
      const target = raw();
      u += (target - u) * (still ? 1 : 1 - Math.exp(-dt * 7));
      if (Math.abs(target - u) < 0.0002) u = target;
      updateCopy();
      if (!world) return;
      world.update(u, now / 1000, dt);
      world.render();
      updatePins(world);
      // if frames run long, step the resolution down until they don't (gaps over 200 ms are the browser
      // pausing the page, not the scene being slow)
      if (settled || document.hidden || gap > 200) return;
      frames++;
      frameTime += dt;
      if (frames < 45) return;
      if (frameTime / frames > 1 / 42) {
        if (world.degrade()) world.render();
        else settled = true;
      }
      frames = 0;
      frameTime = 0;
    }

    // a resize can report several changes at once, and only the last one is true now
    const io = new IntersectionObserver((changes) => {
      visible = changes[changes.length - 1].isIntersecting;
      if (visible) { u = raw(); last = performance.now(); }
    });
    io.observe(section);
    const stopLoop = addTicker(tick, TICK.scene);

    const onScroll = () => { lastScroll = performance.now(); };
    const onResize = () => world?.resize();
    const onPointer = (e: PointerEvent) => world?.setPointer((e.clientX / window.innerWidth) * 2 - 1, 1 - (e.clientY / window.innerHeight) * 2);
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onResize);
    window.addEventListener('pointermove', onPointer, { passive: true });

    /* ---------- set up the 3D while nobody is watching the page move ---------- */
    const calm = () => new Promise<void>((resolve) => {
      const check = () => {
        if (disposed || section.getBoundingClientRect().top < window.innerHeight * 1.3 || performance.now() - lastScroll > 220) idle(() => resolve());
        else window.setTimeout(check, 120);
      };
      check();
    });
    async function boot() {
      if (!hasWebGL()) return;
      try {
        const { RibbonWorld } = await import('@/scene/ribbon/RibbonWorld');
        await calm();
        if (disposed) return;
        canvas = document.createElement('canvas');
        canvas.className = 'rib__canvas';
        canvas.setAttribute('aria-hidden', 'true');
        stage.prepend(canvas);
        const w = new RibbonWorld(canvas, { mobile, reducedMotion: still }) as unknown as World;
        await w.prepare();
        if (disposed) { w.dispose(); return; }
        w.update(raw(), performance.now() / 1000, 0.016);
        w.render();
        world = w;
        section.classList.add('is-ready');
      } catch (e) {
        console.error('Ribbon failed to start', e);
        canvas?.remove();
      }
    }
    const near = new IntersectionObserver((changes) => {
      if (!changes.some((e) => e.isIntersecting)) return;
      near.disconnect();
      boot();
    }, { rootMargin: '250% 0px 250% 0px' });
    near.observe(section);

    // QA (?debug in the address): __rib.goto(1.6) jumps to a point in the section, in units
    if (debug) {
      (window as unknown as Record<string, unknown>).__rib = {
        get world() { return world; },
        goto(v: number) { jumpToY(yOf(v)); u = v; },
      };
    }

    return () => {
      disposed = true;
      goRef.current = () => {};
      stopLoop();
      io.disconnect();
      near.disconnect();
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onResize);
      window.removeEventListener('pointermove', onPointer);
      if (debug) delete (window as unknown as Record<string, unknown>).__rib;
      world?.dispose();
      world = null;
      canvas?.remove();
      section.classList.remove('is-ready');
    };
  }, []);

  return (
    <section className="rib" id="intel" data-theme="light" ref={sectionRef} aria-labelledby="rib-title" style={{ '--units': UNITS } as React.CSSProperties}>
      <div className="rib__stage" ref={stageRef}>
        {/* the WebGL canvas is inserted here once the 3D chunk has loaded */}
        <div className="rib__wash" aria-hidden="true" />

        <div className="flow__pins" aria-hidden="true">
          {RIBBON_LABELS.map((l) => (
            <div className={`flow__pin is-${l.kind}${l.below ? ' is-below' : ''}${l.left ? ' is-left' : ''}`} data-tone={l.tone} key={`${l.pin}-${l.from}`}><span>{l.text}</span></div>
          ))}
        </div>

        <div className="rib__copy">
          <h2 className="rib__label" id="rib-title">{HALL.title}</h2>
          <div className="rib__chaps">
            {HALL.chapters.map((c) => (
              <article className="rib__chap" key={c.id}>
                <h3>{c.title}</h3>
                <p className="rib__sub">{c.sub}</p>
                <p className="rib__text">{c.text}</p>
                {c.proof && <p className="rib__proof">{c.proof}</p>}
                {c.link && <LineLink href={c.link.href}>{c.link.label}</LineLink>}
              </article>
            ))}
          </div>
        </div>

        <nav className="flow__nav rib__nav" aria-label="Parts of The IGG difference">
          {HALL.chapters.map((c, i) => <button type="button" key={c.id} onClick={() => goRef.current(STOPS[i])}>{c.title}</button>)}
        </nav>
      </div>
    </section>
  );
}
