'use client';

/*
 * The pinned, scroll-driven 3D "inception" story.
 *
 * All copy is rendered as normal HTML (server-rendered, readable without JS). The Three.js
 * scene is a separate chunk loaded with a dynamic import after hydration, so it never blocks
 * first paint and never ships on other pages.
 *
 * Everything that changes every frame (overlay fades, rail, HUD, labels) is written straight
 * to the DOM from the frame loop, not through React state, so scrolling never re-renders.
 */

import Link from 'next/link';
import LineLink from './LineLink';
import { useEffect, useRef } from 'react';
import { CHAPTERS, HERO, RAIL, SCROLL_CUE } from '@/content/home';
import { addTicker, TICK } from '@/lib/ticker';
import { jumpToY, prefersReducedMotion, scrollToY } from '@/lib/scroll';
import { CHAPTERS as PHASES, LABELS, clamp, range } from '../scene/timeline';
import Logo from '@/components/layout/Logo';

type Point = { x: number; y: number; visible: boolean };
type Vec3 = { set(x: number, y: number, z: number): Vec3 };
type WorldApi = {
  camera: { position: { clone(): Vec3 } };
  update(p: number, time: number, dt: number): void;
  render(): void;
  prepare(): Promise<void>;
  resize(): void;
  degrade(): boolean;
  setPointer(x: number, y: number): void;
  project(v: Vec3, out: Point): Point;
  anchor(id: string): Vec3 | null;
  dispose(): void;
};
type StoryApi = { goto(p: number): void; skip(): void };

const FADE = 0.022;

function hasWebGL() {
  try {
    const c = document.createElement('canvas');
    const gl = (c.getContext('webgl2') || c.getContext('webgl')) as WebGLRenderingContext | null;
    gl?.getExtension('WEBGL_lose_context')?.loseContext();
    return !!gl;
  } catch {
    return false;
  }
}

export default function InceptionStory() {
  const storyRef = useRef<HTMLElement>(null);
  const stickyRef = useRef<HTMLDivElement>(null);
  const loaderRef = useRef<HTMLDivElement>(null);
  const labelsRef = useRef<HTMLDivElement>(null);
  const railFillRef = useRef<HTMLDivElement>(null);
  const hudChapterRef = useRef<HTMLSpanElement>(null);
  const hudPctRef = useRef<HTMLSpanElement>(null);
  const api = useRef<StoryApi | null>(null);

  useEffect(() => {
    const story = storyRef.current!;
    const sticky = stickyRef.current!;
    const loader = loaderRef.current!;
    const railFill = railFillRef.current!;
    const hudChapter = hudChapterRef.current!;
    const hudPct = hudPctRef.current!;

    const reducedMotion = prefersReducedMotion();
    const isMobile = matchMedia('(max-width: 900px)').matches || matchMedia('(pointer: coarse)').matches;

    let disposed = false;
    let world: WorldApi | null = null;
    let canvas: HTMLCanvasElement | null = null;
    let stopLoop = () => {};

    let sProgress = 0;
    let storyVisible = true;
    // true while the final frame is held because the stage is scrolling away (see tick)
    let held = false;
    let last = performance.now();
    let frames = 0;
    let frameAcc = 0;
    // QA: ?debug&hq keeps full quality (no adaptive step-down) for visual review
    const qs = new URLSearchParams(window.location.search);
    let degraded = qs.has('debug') && qs.has('hq');
    let lastChapter = -1;

    const storyY = (p: number) => story.offsetTop + p * (story.offsetHeight - window.innerHeight);
    const rawProgress = () => clamp(-story.getBoundingClientRect().top / (story.offsetHeight - window.innerHeight));
    // the story has played out and its stage is scrolling up to hand over to the next section
    const pastEnd = () => -story.getBoundingClientRect().top > story.offsetHeight - window.innerHeight + 1;

    api.current = {
      goto(p) {
        scrollToY(storyY(p), 1.2 + Math.abs(p - sProgress) * 2.2);
      },
      skip() {
        const after = document.getElementById('after-story');
        if (after) scrollToY(after.getBoundingClientRect().top + window.scrollY, 1.6);
      },
    };

    /* ---------- overlays ---------- */
    const overlays = [...sticky.querySelectorAll<HTMLElement>('[data-in]')].map((el) => ({
      el,
      a: parseFloat(el.dataset.in!),
      b: parseFloat(el.dataset.out!),
    }));
    // /home-light: the wash behind the copy is only there while copy is on screen, so the dark hardware
    // stays solid black between chapters instead of passing through a pale haze
    const scrim = sticky.querySelector<HTMLElement>('.lt-story__scrim');
    // on phones the copy sits at the bottom: the wash is solid up to just above the chapter on screen and
    // fades over a short band, so text never lands on dark hardware and the scene above stays clear.
    // Each chapter's top is measured once (and on resize), never in the scroll loop.
    let tops: number[] = [];
    const measureCopy = () => { tops = overlays.map((o) => o.el.offsetTop); };
    measureCopy();
    document.fonts?.ready.then(measureCopy);
    function updateOverlays(p: number) {
      let copyOn = 0;
      let lead = -1;
      for (const [i, o] of overlays.entries()) {
        const fin = o.a <= 0 ? 1 : range(p, o.a, o.a + FADE);
        const fout = 1 - range(p, o.b - FADE, o.b);
        const v = Math.min(fin, fout);
        const y = p < o.a + FADE ? (1 - fin) * 26 : -(1 - fout) * 26;
        o.el.style.setProperty('--o', v.toFixed(3));
        o.el.style.setProperty('--y', `${y.toFixed(1)}px`);
        if (v <= 0.001) o.el.setAttribute('data-hidden', '');
        else o.el.removeAttribute('data-hidden');
        if (!o.el.classList.contains('lt-scrollcue') && v > copyOn) { copyOn = v; lead = i; }
      }
      if (!scrim) return;
      scrim.style.opacity = Math.min(1, copyOn * 1.6).toFixed(3);
      if (lead >= 0 && window.innerWidth <= 900) {
        const h = sticky.clientHeight || window.innerHeight;
        const solid = Math.min(100, Math.max(0, ((h - tops[lead] + 20) / h) * 100));
        scrim.style.setProperty('--solid', `${solid.toFixed(1)}%`);
      }
    }

    /* ---------- rail + HUD ---------- */
    const railBtns = [...sticky.querySelectorAll<HTMLButtonElement>('.lt-rail button')];
    function updateRail(p: number) {
      let idx = 0;
      PHASES.forEach((c, i) => { if (p >= c.start) idx = i; });
      if (idx !== lastChapter) {
        lastChapter = idx;
        railBtns.forEach((b, i) => b.classList.toggle('lt-is-active', i === idx - 1));
        hudChapter.textContent = idx === 0 ? '00 · Seed' : `${String(idx).padStart(2, '0')} · ${PHASES[idx].label}`;
      }
      railFill.style.height = `${(clamp((p - 0.07) / 0.93) * 100).toFixed(2)}%`;
      hudPct.textContent = `${String(Math.round(p * 100)).padStart(3, '0')}%`;
      story.classList.toggle('lt-show-rail', p > 0.05 && p < 0.999);
    }

    /* ---------- annotation labels projected from 3D ---------- */
    const labelEls = [...labelsRef.current!.querySelectorAll<HTMLElement>('.lt-tag')];
    const labels = LABELS.map((l, i) => ({ ...l, el: labelEls[i], v3: null as Vec3 | null, shown: false, cw: 0, ch: 0 }));
    const pt: Point = { x: 0, y: 0, visible: false };
    function updateLabels(p: number, w: WorldApi) {
      const W = window.innerWidth;
      const H = window.innerHeight;
      for (const l of labels) {
        if (l.off && W <= 900) continue; // hero callouts are hidden on tablet and mobile (CSS)
        const fin = l.win[0] <= 0 ? 1 : range(p, l.win[0], l.win[0] + 0.012);
        const o = fin * (1 - range(p, l.win[1] - 0.012, l.win[1]));
        if (o <= 0.001) {
          if (l.shown) { l.el.style.opacity = '0'; l.shown = false; }
          continue;
        }
        if (!l.v3) {
          // hero labels follow named points on the compute node; the rest sit at fixed positions
          l.v3 = l.anchor ? w.anchor(l.anchor) : l.pos ? w.camera.position.clone().set(l.pos[0], l.pos[1], l.pos[2]) : null;
          if (!l.v3) continue;
        }
        w.project(l.v3, pt);
        if (!pt.visible) { l.el.style.opacity = '0'; l.shown = false; continue; }
        l.shown = true;
        // keep annotations out of the copy column (left on desktop, bottom on mobile)
        const guard = W > 900 ? clamp((pt.x - W * 0.4) / 80) : clamp((H * 0.5 - pt.y) / 60);
        const edge = clamp((W - (W > 900 ? 150 : 130) - pt.x) / 60) * clamp((pt.x - 12) / 40) * clamp((pt.y - 90) / 40);
        l.el.style.opacity = (o * guard * edge).toFixed(3);
        l.el.style.transform = `translate3d(${(pt.x - 4).toFixed(1)}px, ${(pt.y - 4).toFixed(1)}px, 0)`;
        if (l.off) placeCallout(l, pt, W);
      }
    }

    // hero callouts: the leader runs from the part to an offset given in vh; the chip hangs off
    // its end (12px elbow). The end is nudged so the chip stays inside the viewport and below the nav.
    function placeCallout(l: (typeof labels)[number], at: Point, W: number) {
      const H = window.innerHeight;
      const chip = l.el.lastElementChild as HTMLElement;
      // measured once (fixed-size text), so the loop never forces a layout
      if (!l.cw) { l.cw = chip.offsetWidth; l.ch = chip.offsetHeight; }
      const ch = l.ch;
      const left = l.off![0] < 0;
      let ex = (l.off![0] * H) / 100;
      let ey = (l.off![1] * H) / 100;
      const x0 = at.x + ex + (left ? -12 - l.cw : 12);
      if (x0 + l.cw > W - 24) ex -= x0 + l.cw - (W - 24);
      if (x0 < 24) ex += 24 - x0;
      if (at.y + ey - ch / 2 < 92) ey = 92 + ch / 2 - at.y;
      const st = l.el.style;
      st.setProperty('--ex', `${ex.toFixed(1)}px`);
      st.setProperty('--ey', `${ey.toFixed(1)}px`);
      st.setProperty('--len', `${Math.hypot(ex, ey).toFixed(1)}px`);
      st.setProperty('--ang', `${Math.atan2(ey, ex).toFixed(4)}rad`);
    }

    /* ---------- loader ----------
     * The logo with a slim progress bar under it. The bar follows the real boot stages: each stage
     * raises a floor; between stages the target creeps towards a cap so it never looks stuck. Once
     * the scene is ready it runs out to full quickly, then the page is revealed. */
    let shown = 1;
    let target = 1;
    let cap = 34;
    let finishing = false;
    let lastCount = 1;
    let revealTimer = 0;
    const stage = (floor: number, nextCap: number) => { target = Math.max(target, floor); cap = Math.max(cap, nextCap); };
    const reveal = () => {
      loader.classList.add('is-full');
      revealTimer = window.setTimeout(() => {
        loader.classList.add('lt-is-done');
        story.classList.add('lt-is-in');
      }, 420);
    };
    const pctTimer = window.setInterval(() => {
      if (finishing) shown = Math.min(100, shown + Math.max(2.5, (100 - shown) * 0.22));
      else {
        target = Math.min(cap, target + 0.3);
        shown += (target - shown) * 0.12;
      }
      const n = Math.max(1, Math.min(100, Math.round(shown)));
      if (n !== lastCount) {
        lastCount = n;
        loader.style.setProperty('--p', (n / 100).toFixed(2));
      }
      if (finishing && n >= 100) {
        window.clearInterval(pctTimer);
        reveal();
      }
    }, 30);
    const nextTask = () => new Promise<void>((resolve) => window.setTimeout(resolve, 0));

    /* ---------- frame loop ---------- */
    const io = new IntersectionObserver(([e]) => { storyVisible = e.isIntersecting; }, { threshold: 0 });
    io.observe(story);

    function tick(now: number) {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const target = rawProgress();
      const k = reducedMotion ? 1 : 1 - Math.exp(-dt * 7);
      sProgress += (target - sProgress) * k;
      if (Math.abs(target - sProgress) < 0.00005) sProgress = target;
      if (!storyVisible) return;

      // Hand-off to the next section: draw the final frame once more, then hold it while the stage
      // scrolls away. Redrawing the 3D here costs whole frames, and smooth scroll shares this loop,
      // so the page would stutter exactly as the white section comes in. Scrolling back resumes.
      if (pastEnd() && 1 - sProgress < 0.02) {
        if (held) return;
        held = true;
        sProgress = 1;
      } else held = false;

      updateOverlays(sProgress);
      updateRail(sProgress);
      if (!world) return;
      world.update(sProgress, now / 1000, dt);
      world.render();
      updateLabels(sProgress, world);
      // adaptive quality: sample 60-frame windows and step down while under ~40 fps
      if (!degraded && !document.hidden) {
        frames++;
        frameAcc += dt;
        if (frames === 60) {
          if (frameAcc / frames > 1 / 40) {
            // a step resizes the canvas, which clears it: redraw now so no blank frame is shown
            if (world.degrade()) world.render();
            else degraded = true;
          }
          frames = 0;
          frameAcc = 0;
        }
      }
    }

    const onResize = () => {
      held = false; // resizing clears the canvas, so a held frame must be drawn again
      world?.resize();
      measureCopy();
    };
    const onPointer = (e: PointerEvent) =>
      world?.setPointer((e.clientX / window.innerWidth) * 2 - 1, -((e.clientY / window.innerHeight) * 2 - 1));
    window.addEventListener('resize', onResize);
    window.addEventListener('pointermove', onPointer, { passive: true });

    // QA helper (add ?debug to the URL): __igg.goto(0.5) jumps to a story progress value
    const debug = new URLSearchParams(window.location.search).has('debug');
    if (debug) {
      (window as unknown as Record<string, unknown>).__igg = {
        get world() { return world; },
        goto(p: number) { jumpToY(storyY(p)); sProgress = p; },
        to(sel: string) {
          const el = document.querySelector(sel);
          if (el) jumpToY(el.getBoundingClientRect().top + window.scrollY);
        },
      };
    }

    async function createWorld(): Promise<WorldApi | null> {
      if (!hasWebGL()) return null;
      try {
        const fontsReady = document.fonts ? document.fonts.ready.catch(() => undefined) : Promise.resolve();
        const [{ World }] = await Promise.all([import('../scene/World'), fontsReady]);
        if (disposed) return null;
        stage(40, 58);
        await nextTask();
        canvas = document.createElement('canvas');
        canvas.className = 'lt-story__canvas';
        canvas.setAttribute('aria-hidden', 'true');
        sticky.prepend(canvas);
        return new World(canvas, { mobile: isMobile, reducedMotion }) as unknown as WorldApi;
      } catch (e) {
        console.error('3D scene failed to start', e);
        return null;
      }
    }

    (async function boot() {
      stage(6, 34);
      const w = await createWorld();
      if (disposed) { w?.dispose(); return; }
      world = w;
      if (world) {
        stage(58, 80);
        // compile shaders off the main thread where possible, then warm up every story state,
        // yielding between renders so the count keeps moving
        await world.prepare();
        if (disposed || !world) return;
        const warm = [0, 0.3, 0.55, 0.7, 0.85, 1, 0];
        stage(80, 84);
        for (let i = 0; i < warm.length; i++) {
          await nextTask();
          if (disposed || !world) return;
          world.update(warm[i], 0, 0.016);
          world.render();
          stage(80 + ((i + 1) / warm.length) * 16, 98);
        }
        story.classList.add('lt-is-ready');
      }
      finishing = true;
      sProgress = rawProgress();
      last = performance.now();
      stopLoop = addTicker(tick, TICK.scene);
    })();

    return () => {
      disposed = true;
      api.current = null;
      window.clearInterval(pctTimer);
      window.clearTimeout(revealTimer);
      stopLoop();
      io.disconnect();
      window.removeEventListener('resize', onResize);
      window.removeEventListener('pointermove', onPointer);
      if (debug) delete (window as unknown as Record<string, unknown>).__igg;
      world?.dispose();
      world = null;
      canvas?.remove();
      story.classList.remove('lt-is-ready', 'lt-is-in', 'lt-show-rail');
      loader.classList.remove('lt-is-done', 'is-full');
    };
  }, []);

  const goto = (p: number) => (e: React.MouseEvent) => {
    e.preventDefault();
    api.current?.goto(p);
  };

  return (
    <>
      <div className="lt-loader" ref={loaderRef} aria-hidden="true">
        <Logo className="lt-loader__logo" variant="color" height={52} decorative />
        <span className="lt-loader__bar"><i /></span>
      </div>

      <section
        className="lt-story"
        id="lt-story"
        data-theme="light"
        ref={storyRef}
        aria-label="How IGG builds an enterprise, from a blank floor to a running, intelligent estate"
      >
        <div className="lt-story__sticky" ref={stickyRef}>
          {/* the WebGL canvas is inserted here once the 3D chunk has loaded */}
          <div className="lt-story__fallback" aria-hidden="true"></div>
          <div className="lt-story__scrim" aria-hidden="true"></div>
          <div className="lt-story__labels" ref={labelsRef} aria-hidden="true">
            {LABELS.map((l, i) => {
              if (l.spec && l.off) {
                // callout: dot on the part, a leader out to clear space, then a chip (geometry is
                // set per frame by placeCallout)
                const [kicker, title] = l.text.split(' · ');
                return (
                  <div
                    className={l.off[0] < 0 ? 'lt-tag lt-tag--spec lt-tag--left' : 'lt-tag lt-tag--spec'}
                    style={{ '--i': i } as React.CSSProperties}
                    key={l.id}
                  >
                    <i></i><span><b>{kicker}</b>{title}</span>
                  </div>
                );
              }
              return (
                <div className={l.layer ? 'lt-tag lt-tag--layer' : 'lt-tag'} key={l.id}>
                  <i></i><span>{l.text}</span>
                </div>
              );
            })}
          </div>

          <div className="lt-hero" data-in={HERO.in} data-out={HERO.out}>
            <h1 className="lt-hero__title">
              {HERO.lines.map((t) => <span className="lt-line" key={t}><span>{t}</span>{' '}</span>)}
              <span className="lt-line"><span><em>{HERO.accent}</em></span></span>
            </h1>
            <p className="lt-hero__lede">{HERO.lede}</p>
            <div className="lt-hero__actions">
              <Link className="lt-btn lt-btn--gold" href={HERO.primary.href}>{HERO.primary.label}</Link>
              <a className="lt-btn lt-btn--ghost" href="#story" onClick={goto(HERO.secondary.goto)}>{HERO.secondary.label}</a>
            </div>
          </div>

          <div className="lt-scrollcue" data-in={SCROLL_CUE.in} data-out={SCROLL_CUE.out}>
            <span>{SCROLL_CUE.label}</span><i></i>
          </div>

          {CHAPTERS.map((c) => (
            <article className={c.final ? 'lt-chapter lt-chapter--final' : 'lt-chapter'} data-in={c.in} data-out={c.out} key={c.num}>
              <p className="lt-chapter__kicker"><b>{c.num}</b> {c.title} <span>{c.when}</span></p>
              <h2>{c.heading}</h2>
              <p>{c.body}</p>
              {c.meta && <p className="lt-chapter__meta"><span>{c.meta.label}</span>{c.meta.text}</p>}
              {c.stats && (
                <div className="lt-chapter__stats">
                  {c.stats.map((s) => <div key={s.label}><strong>{s.value}</strong><span>{s.label}</span></div>)}
                </div>
              )}
              {c.link && <LineLink className="lt-line-link--gold" href={c.link.href}>{c.link.label}</LineLink>}
            </article>
          ))}

          <nav className="lt-rail" aria-label="Story chapters">
            <div className="lt-rail__track"><div className="lt-rail__fill" ref={railFillRef}></div></div>
            <ol>
              {RAIL.map((r) => (
                <li key={r.num}>
                  <button type="button" onClick={goto(r.goto)}><b>{r.num}</b><span>{r.label}</span></button>
                </li>
              ))}
            </ol>
          </nav>

          <div className="lt-hud" aria-hidden="true">
            <span className="hud__brand">IGG / Inception</span>
            <span className="lt-hud__chapter" ref={hudChapterRef}>00 · Seed</span>
            <span className="lt-hud__pct" ref={hudPctRef}>000%</span>
          </div>

          <a
            className="lt-skip"
            href="#after-story"
            onClick={(e) => { e.preventDefault(); api.current?.skip(); }}
          >
            Skip intro <svg viewBox="0 0 12 12" aria-hidden="true"><path d="M3 4.5l3 3 3-3" /></svg>
          </a>
        </div>
      </section>
    </>
  );
}
