'use client';

/*
 * This homepage's pinned, scroll-driven opening. Four films stand side by side, one for each service. Scrolling opens
 * each in turn, with its words on a block of its own colour, while the others wait as narrow strips. At the end the four stand
 * equal again, one film of a whole office rises through all of them, and the gaps between them close.
 * On upright screens the films are stacked rows above the block instead.
 *
 * The words are normal HTML, server-rendered and readable without JavaScript. Every film has its first frame as a
 * photo underneath, which is all that shows with reduced motion. A film plays only while it is open enough to see.
 */

import Link from 'next/link';
import { useEffect, useRef } from 'react';
import Photo from '@/components/Photo';
import LineLink from './LineLink';
import { OPENING, SCENES, WHOLE, type Film } from '../opening';
import { jumpToY, prefersReducedMotion, scrollToY } from '@/lib/scroll';
import { addTicker, TICK } from '@/lib/ticker';

const N = SCENES.length;
const FILMS: Film[] = [...SCENES.map((s) => s.film), WHOLE.film];

/* the scroll, in units: each service opens over MOVE, then holds still long enough to read */
const FIRST = 0.3;
const MOVE = 0.62;
const HOLD = 0.72;
const STEP = MOVE + HOLD;
const END = FIRST + N * STEP; // the four stand equal again
const RISE = END + 0.34; // the office rises through them
const JOIN = RISE + 0.5; // the gaps close
const UNITS = JOIN + 0.95;
const HEADER = 46; // px
const openAt = (i: number) => FIRST + i * STEP + MOVE + 0.12;

const clamp = (v: number) => Math.min(1, Math.max(0, v));
const smooth = (v: number) => { const t = clamp(v); return t * t * (3 - 2 * t); };
const mix = (a: number, b: number, t: number) => a + (b - a) * t;

/* where to look in a film as it opens from a strip to the full width */
const between = ({ focus, strip = focus, start = strip }: Film, t: number, equal: number): [number, number] => {
  // while the four stand equal it looks at its start, as the film narrows to a strip it moves to its strip, and as it opens to its focus
  const s: [number, number] = [mix(strip[0], start[0], equal), mix(strip[1], start[1], equal)];
  return [mix(s[0], focus[0], t), mix(s[1], focus[1], t)];
};

function FilmLayer({ film, priority }: { film: Film; priority?: boolean }) {
  return (
    <div className="p2-open__film">
      <Photo photo={film.poster} alt="" fill sizes="(max-aspect-ratio: 16/9) 178vh, 100vw" priority={priority} />
      <video muted loop playsInline preload="none" disablePictureInPicture tabIndex={-1} />
    </div>
  );
}

export default function Opening() {
  const root = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const go = useRef<(u: number) => void>(() => {});

  useEffect(() => {
    const el = root.current!;
    const stage = stageRef.current!;
    const still = prefersReducedMotion();
    const panes = [...stage.querySelectorAll<HTMLElement>('.p2-open__pane')];
    const films = [...stage.querySelectorAll<HTMLElement>('.p2-open__film')];
    const videos = films.map((f) => f.querySelector('video')!);
    const tabs = [...stage.querySelectorAll<HTMLElement>('.p2-open__tab')];
    const blocks = [...stage.querySelectorAll<HTMLElement>('.p2-open__block')];
    const skip = stage.querySelector<HTMLElement>('.p2-open__skip')!;

    let W = 0, H = 0, tall = false, strip = 0, gap = 0;
    let heights: number[] = [];
    let u = 0, last = performance.now(), seen = true, dirty = true, loaded = false;
    // while the page is being scrolled only the biggest film keeps playing and the others hold their frame: four or five
    // films decoding at once on top of the scroll made it judder. They all play again a moment after the scroll stops
    let scrolling = false, settle = 0;
    const onScroll = () => {
      scrolling = true;
      window.clearTimeout(settle);
      settle = window.setTimeout(() => { scrolling = false; dirty = true; }, 200);
    };

    const measure = () => {
      W = stage.clientWidth;
      H = stage.clientHeight;
      tall = W / H < 0.95;
      strip = tall ? 0 : Math.max(40, Math.min(76, W * 0.048));
      gap = tall ? 4 : 6;
      // a block at the left edge stays against it on every screen. Its words, and the first film's name, are in line with
      // the logo until the page is wider than its content, then keep the last distance from the edge
      const inset = parseFloat(getComputedStyle(stage).getPropertyValue('--pad')) || 40;
      const by = Math.min(48, Math.max(0, Math.max(0, (W - 1400) / 2) + Math.max(20, Math.min(48, W * 0.04)) - inset));
      stage.style.setProperty('--in', `${tall ? 0 : by}px`);
      stage.style.setProperty('--first', `${tall || by + inset > (W / N) * 0.6 ? 0 : by + inset}px`);
      heights = blocks.map((b) => b.offsetHeight);
      dirty = true;
    };

    const span = () => el.offsetHeight - window.innerHeight;
    const raw = () => clamp(-el.getBoundingClientRect().top / Math.max(1, span())) * UNITS;
    const yOf = (at: number) => el.getBoundingClientRect().top + window.scrollY + (at / UNITS) * span();
    go.current = (at) => scrollToY(yOf(at), 1.1 + Math.abs(at - u) * 0.45);

    /* how open each service is at u, 0 to 1; whatever is left over is the four standing equal */
    const openness = () => SCENES.map((_, i) => {
      const a = FIRST + i * STEP;
      return smooth((u - a) / MOVE) * (1 - smooth((u - a - STEP) / MOVE));
    });

    function draw() {
      const open = openness();
      const equal = Math.max(0, 1 - open.reduce((s, v) => s + v, 0));
      const joined = smooth((u - JOIN) / 0.4);
      // in rows, the closed films leave nothing behind, not even the lines between them
      const g = gap * (1 - joined) * (tall ? clamp(equal * 4) : 1);

      // blocks: 0 is the headline, 1 to 4 the services, 5 the Intelligence Layer
      const show = [1 - smooth((u - 0.06) / 0.34), ...SCENES.map((_, i) => {
        const a = FIRST + i * STEP;
        return smooth((u - a - MOVE * 0.6) / 0.3) * (1 - smooth((u - a - STEP + 0.12) / 0.26));
      }), smooth((u - JOIN - 0.12) / 0.32)];

      // upright screens: the films fill whatever the blocks leave free, so they grow to the full height between two blocks
      const length = tall ? H - Math.max(...show.map((v, i) => v * heights[i])) : W;

      // along the row: every service's share of it
      const inner = length - g * (N - 1);
      let at = 0;
      const boxes = open.map((_, i) => {
        // in rows, the first also stands behind the header, so it gets that much more
        const one = (inner - (tall ? HEADER : 0)) / N + (tall && i === 0 ? HEADER : 0);
        const size = equal * one + open.reduce((s, v, k) => s + v * (k === i ? inner - strip * (N - 1) : strip), 0);
        const a = at;
        at += size + g;
        return [a, a + size];
      });
      // rounding and the collapsed rows' gaps never leave a sliver at the end
      boxes[N - 1][1] = length;

      const place = (film: HTMLElement, f: Film, x0: number, y0: number, x1: number, y1: number, zoom: number, [fx, fy] = f.focus) => {
        const bw = Math.max(1, x1 - x0), bh = Math.max(1, y1 - y0);
        const h = Math.max(bh, (bw * 9) / 16) * zoom;
        const w = (h * 16) / 9;
        const x = Math.min(x0, Math.max(x1 - w, (x0 + x1) / 2 - fx * w));
        const y = Math.min(y0, Math.max(y1 - h, (y0 + y1) / 2 - fy * h));
        film.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0) scale(${(w / 1600).toFixed(5)})`;
      };

      const risen = smooth((u - RISE - 0.5) / 0.1);
      boxes.forEach(([a, b], i) => {
        const [x0, y0, x1, y1] = tall ? [0, a, W, b] : [a, 0, b, H];
        const hidden = b - a < 1 || risen === 1;
        panes[i].style.visibility = hidden ? 'hidden' : '';
        if (!hidden) {
          panes[i].style.clipPath = `inset(${y0.toFixed(1)}px ${(W - x1).toFixed(1)}px ${(H - y1).toFixed(1)}px ${x0.toFixed(1)}px)`;
          place(films[i], FILMS[i], x0, y0, x1, y1, mix(1.1, 1, open[i]), tall ? undefined : between(FILMS[i], open[i], equal));
        }
        // the button over each film: a caption while the four stand equal, a name up its side while it waits
        const t = tabs[i];
        t.style.transform = `translate3d(${x0.toFixed(1)}px, ${y0.toFixed(1)}px, 0)`;
        t.style.width = `${(x1 - x0).toFixed(1)}px`;
        t.style.height = `${(y1 - y0).toFixed(1)}px`;
        t.style.setProperty('--cap', String(clamp(equal * 3 - 2) * (u > 1 ? 1 - smooth((u - RISE) / 0.2) : 1)));
        t.style.setProperty('--side', String(tall ? 0 : clamp((1 - equal) * 3 - 1.4) * (1 - clamp(open[i] * 5))));
        t.classList.toggle('p2-is-off', open[i] > 0.5 || u > RISE || b - a < 24);
      });

      // the office rises through the four, one after another
      const all = panes[N];
      const up = boxes.map((_, i) => smooth((u - RISE - i * 0.05) / 0.4));
      all.style.visibility = up[0] > 0 ? 'visible' : 'hidden';
      if (up[0] > 0) {
        all.style.clipPath = joined === 1 ? `inset(0 0 ${(tall ? H - length : 0).toFixed(1)}px 0)` : `path("${boxes.map(([a, b], i) => (tall
          ? `M0 ${a.toFixed(1)}H${(W * up[i]).toFixed(1)}V${b.toFixed(1)}H0Z`
          : `M${a.toFixed(1)} ${H}V${(H * (1 - up[i])).toFixed(1)}H${b.toFixed(1)}V${H}Z`)).join('')}")`;
        place(films[N], WHOLE.film, 0, 0, W, tall ? length : H, mix(1.14, 1, smooth((u - RISE) / 1.1)));
      }

      blocks.forEach((b, i) => {
        const s = show[i];
        const left = i >= 1 && i <= N ? boxes[i - 1][0] : 0;
        b.style.transform = `translate3d(${tall ? 0 : left.toFixed(1)}px, ${((1 - s) * (heights[i] + 4)).toFixed(1)}px, 0)`;
        b.toggleAttribute('data-hidden', s < 0.01);
      });

      const front = open.findIndex((o) => o > 0.5);
      skip.style.setProperty('--right', `${front < 0 || tall ? 0 : (W - boxes[front][1]).toFixed(1)}px`);

      // films: fetched when first needed, played only while there is something to see
      const lead = u > RISE - 0.05 ? N : boxes.reduce((m, [a, b], i) => (b - a > boxes[m][1] - boxes[m][0] ? i : m), 0);
      videos.forEach((v, i) => {
        const wide = i === N ? u > RISE - 0.05 : boxes[i][1] - boxes[i][0] > (tall ? 30 : strip * 1.6) && risen < 1;
        const want = !still && loaded && seen && wide && (!scrolling || i === lead);
        if (i === N && !still && loaded && u > FIRST + 2 * STEP && !v.src) { v.preload = 'auto'; v.src = FILMS[i].src; }
        if (want && !v.src) v.src = FILMS[i].src;
        // a refused play (a phone saving its battery) leaves the photo showing
        if (want && v.paused) v.play().catch(() => {});
        else if (!want && !v.paused) v.pause();
      });
    }

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      if (!seen) return;
      const target = raw();
      const before = u;
      u += (target - u) * (still ? 1 : 1 - Math.exp(-dt * 8));
      if (Math.abs(target - u) < 0.0004) u = target;
      if (u === before && !dirty) return;
      dirty = false;
      draw();
    };

    // the photo stays until the film has really put a picture on the screen: "playing" alone can come before that
    const onPlaying = (e: Event) => {
      const v = e.target as HTMLVideoElement;
      if (v.classList.contains('p2-is-on')) return;
      const reveal = () => v.classList.add('p2-is-on');
      if ('requestVideoFrameCallback' in v) v.requestVideoFrameCallback(() => requestAnimationFrame(reveal));
      else reveal();
    };
    videos.forEach((v) => v.addEventListener('playing', onPlaying));
    measure();
    u = raw();
    draw();
    el.classList.add('p2-is-ready');
    const ro = new ResizeObserver(measure);
    ro.observe(stage);
    blocks.forEach((b) => ro.observe(b));
    const io = new IntersectionObserver((c) => {
      seen = c[c.length - 1].isIntersecting;
      dirty = true;
      if (!seen) videos.forEach((v) => v.pause());
    });
    io.observe(el);
    // the page and its photos first, then the films
    const start = () => { loaded = true; dirty = true; };
    if (document.readyState === 'complete') start(); else window.addEventListener('load', start, { once: true });
    const stop = addTicker(tick, TICK.scene);
    window.addEventListener('scroll', onScroll, { passive: true });

    const debug = new URLSearchParams(window.location.search).has('debug');
    // QA (?debug in the address): __igg.goto(1.7) jumps to a point in the opening, in units
    if (debug) (window as unknown as Record<string, unknown>).__igg = { UNITS, goto(v: number) { jumpToY(yOf(v)); u = v; dirty = true; }, get u() { return u; } };

    return () => {
      go.current = () => {};
      stop();
      window.removeEventListener('scroll', onScroll);
      window.clearTimeout(settle);
      ro.disconnect();
      io.disconnect();
      window.removeEventListener('load', start);
      videos.forEach((v) => { v.pause(); v.removeEventListener('playing', onPlaying); });
      el.classList.remove('p2-is-ready');
      if (debug) delete (window as unknown as Record<string, unknown>).__igg;
    };
  }, []);

  return (
    <section className="p2-open" id="story" data-theme="dark" ref={root} aria-label="What IGG does" style={{ '--units': UNITS } as React.CSSProperties}>
      <div className="p2-open__stage" ref={stageRef}>
        <div className="p2-open__panes" aria-hidden="true">
          {FILMS.map((f, i) => <div className={i < N ? 'p2-open__pane' : 'p2-open__pane p2-open__pane--all'} key={i}><FilmLayer film={f} priority={i < N} /></div>)}
        </div>
        <div className="p2-open__top" aria-hidden="true" />

        <nav aria-label="Services in this opening">
          {SCENES.map((s, i) => (
            <button type="button" className="p2-open__tab" key={s.id} onClick={() => go.current(openAt(i))}>
              <span className="p2-open__cap">{s.short}</span>
              <span className="p2-open__side" aria-hidden="true">{s.short}</span>
            </button>
          ))}
        </nav>

        <div className="p2-open__block p2-open__block--hero">
          <h1>
            {OPENING.lines.map((t) => <span key={t}>{t} </span>)}
            <em>{OPENING.accent}</em>
          </h1>
          <p>{OPENING.lede}</p>
          <div className="p2-open__actions">
            <Link className="p2-btn p2-open__main" href={OPENING.primary.href}>{OPENING.primary.label}</Link>
            <a className="p2-btn p2-open__ghost" href="#story" onClick={(e) => { e.preventDefault(); go.current(openAt(0)); }}>{OPENING.secondary.label}</a>
          </div>
        </div>

        {SCENES.map((s) => (
          <article className={`p2-open__block p2-open__block--${s.id}`} data-hidden="" key={s.id}>
            <p className="p2-open__service">{s.service}</p>
            <h2>{s.heading}</h2>
            <p>{s.body}</p>
            <LineLink href={s.link.href}>{s.link.label}</LineLink>
          </article>
        ))}
        <article className="p2-open__block p2-open__block--all" data-hidden="">
          <p className="p2-open__service">{WHOLE.service}</p>
          <h2>{WHOLE.heading}</h2>
          <p>{WHOLE.body}</p>
          <LineLink href={WHOLE.link.href}>{WHOLE.link.label}</LineLink>
        </article>

        <a
          className="p2-open__skip"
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
  );
}
