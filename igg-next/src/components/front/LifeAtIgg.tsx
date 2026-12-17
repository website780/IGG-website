'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import Photo from '@/components/Photo';
import { FRONT_LIFE } from '@/content/front';
import { prefersReducedMotion } from '@/lib/scroll';
import { addTicker, TICK } from '@/lib/ticker';

/*
 * "Life at IGG": a short film of people at work plays inside three giant letters, and scrolling flies into the middle
 * of the word until it fills the screen. The letters are holes in one white sheet laid over the film. They are the site's own
 * headline font (Archivo, extra bold and wide) as an outline, not the client's logo.
 *
 * The film starts as wide as the screen, behind the word, and grows with the letters until it covers the screen, so an
 * upright phone shows the whole scene in the letters and then its main person, not a close-up of a sleeve.
 * It has no sound. It is fetched once the section is a screen away, and plays only while it is on screen; until
 * it runs, or where the browser won't play it, its first frame shows. With reduced motion, or without JavaScript,
 * there is only that frame and nothing is pinned: the letters stand still above the closing words.
 */
const WORD = 'M77 0V-688H289V0ZM773 12Q584 12 489 -77Q394 -165 394 -344Q394 -462 443 -541Q492 -620 585 -660Q678 -700 809 -700Q888 -700 958 -683Q1027 -667 1080 -635Q1132 -603 1162 -554Q1191 -506 1191 -441H986Q986 -466 972 -485Q959 -504 935 -517Q912 -530 882 -537Q852 -543 818 -543Q768 -543 729 -532Q690 -520 664 -497Q638 -474 625 -440Q612 -407 612 -364V-324Q612 -264 634 -224Q656 -184 700 -164Q744 -145 809 -145Q859 -145 899 -156Q939 -168 962 -190Q986 -213 986 -243V-248H789V-382H1192V0H1073L1053 -74Q1018 -46 976 -26Q933 -7 883 3Q833 12 773 12ZM1667 12Q1478 12 1383 -77Q1288 -165 1288 -344Q1288 -462 1337 -541Q1386 -620 1479 -660Q1572 -700 1703 -700Q1782 -700 1852 -683Q1921 -667 1974 -635Q2026 -603 2056 -554Q2085 -506 2085 -441H1880Q1880 -466 1866 -485Q1853 -504 1829 -517Q1806 -530 1776 -537Q1746 -543 1712 -543Q1662 -543 1623 -532Q1584 -520 1558 -497Q1532 -474 1519 -440Q1506 -407 1506 -364V-324Q1506 -264 1528 -224Q1550 -184 1594 -164Q1638 -145 1703 -145Q1753 -145 1793 -156Q1833 -168 1856 -190Q1880 -213 1880 -243V-248H1683V-382H2086V0H1967L1947 -74Q1912 -46 1870 -26Q1827 -7 1777 3Q1727 12 1667 12Z';
/* the outline's own units: the word's box, and the solid part of the middle letter, at the word's centre, to fly through */
const BOX = { x: 77, w: 2009, top: -700, h: 712 };
const DOOR = { x: 1089, y: -228, w: 206, h: 308 };
const SHEET = `M-99999 -99999H99999V99999H-99999Z${WORD}`;

const clamp = (v: number) => Math.min(1, Math.max(0, v));
const smooth = (v: number) => { const t = clamp(v); return t * t * (3 - 2 * t); };

export default function LifeAtIgg() {
  const root = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const sheet = useRef<SVGPathElement>(null);
  const reel = useRef<HTMLDivElement>(null);
  const film = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    const el = root.current;
    const st = stage.current;
    const path = sheet.current;
    const frame = reel.current;
    const video = film.current;
    if (!el || !st || !path || !frame || !video) return;
    const still = prefersReducedMotion();
    if (!still) el.classList.add('is-pinned');
    let seen = false;
    let was = '';
    let focus = FRONT_LIFE.cuts[0][1];

    const place = () => {
      const w = st.clientWidth;
      const h = st.clientHeight;
      const r = el.getBoundingClientRect();
      const p = still ? 0 : clamp(-r.top / Math.max(1, r.height - h));
      // 1 while the section is still below the screen, 0 once it fills it
      const enter = still ? 0 : clamp(r.top / Math.max(1, h));
      const key = `${w} ${h} ${p.toFixed(4)} ${enter.toFixed(4)} ${focus}`;
      if (key === was) return;
      was = key;
      const z = smooth((p - 0.1) / 0.62);
      const s0 = Math.min(w * 0.86, 1240, h * 1.75) / BOX.w;
      const s1 = Math.max(w / DOOR.w, h / DOOR.h) * 1.06;
      const s = s0 * Math.pow(s1 / s0, z);
      // where the way in sits: in its place in the word at first, in the middle of the screen at the end
      const x0 = w / 2 + (DOOR.x - (BOX.x + BOX.w / 2)) * s0;
      // the word comes in near the top of its section, so no empty screen leads up to it, and settles in the middle
      const top = h * 0.54 - (BOX.h / 2) * s0;
      const lift = Math.max(0, top - Math.min(170, h * 0.2)) * smooth(enter);
      const y0 = h * 0.54 - lift + (DOOR.y - (BOX.top + BOX.h / 2)) * s0;
      // it travels with the zoom itself, so the flight runs straight in
      const m = (s - s0) / (s1 - s0);
      const e = Math.pow(m, 0.42);
      const x = x0 + (w / 2 - x0) * e;
      const y = y0 + (h / 2 - y0) * e;
      path.setAttribute('transform', `translate(${(x - DOOR.x * s).toFixed(2)} ${(y - DOOR.y * s).toFixed(2)}) scale(${s.toFixed(5)})`);
      // the film: full width at first, always taller than the word, and in the end tall enough for the screen
      const f0 = (w * 9) / 16;
      const f1 = Math.max(f0, h);
      const fh = Math.min(f1, Math.max(f0, BOX.h * s * 1.25));
      const fw = (fh * 16) / 9;
      const k = f1 > f0 ? (fh - f0) / (f1 - f0) : 1;
      const fx = Math.min(0, Math.max(w - fw, w / 2 - focus * fw));
      // it stays behind the part of the word that is on screen, and ends in the middle of the screen
      const t = Math.max(0, y + (BOX.top - DOOR.y) * s);
      const b = Math.min(h, y + (BOX.top + BOX.h - DOOR.y) * s);
      const mid = (t + b) / 2;
      const fy = Math.min(t, Math.max(b - fh, mid + (h / 2 - mid) * k - fh / 2));
      frame.style.transform = `translate(${fx.toFixed(2)}px, ${fy.toFixed(2)}px) scale(${(fh / f0).toFixed(5)})`;
      st.style.setProperty('--lead', String(1 - clamp((p - 0.06) / 0.12)));
      st.style.setProperty('--word', `${(top - lift).toFixed(1)}px`);
      const open = p > 0.7;
      st.classList.toggle('is-open', open);
      // the header turns white-on-dark once the film reaches the top of the screen
      el.dataset.theme = p > 0.6 ? 'dark' : 'light';
    };

    place();
    el.classList.add('is-ready');
    const ro = new ResizeObserver(place);
    ro.observe(st);
    const io = new IntersectionObserver((c) => {
      seen = c[c.length - 1].isIntersecting;
      if (still) return;
      // a refused play (a phone saving its battery) leaves the first frame showing
      if (seen) { load(); video.play().catch(() => {}); } else video.pause();
    });
    const load = () => { if (!video.src) video.src = FRONT_LIFE.video; };
    // which clip is on: asked with each frame shown where the browser can, so the aim moves on the cut itself
    const aim = (t: number) => { focus = FRONT_LIFE.cuts.findLast(([from]) => t >= from - 0.01)?.[1] ?? focus; };
    const exact = typeof video.requestVideoFrameCallback === 'function';
    let ask = 0;
    const onFrame = (_: number, shown: VideoFrameCallbackMetadata) => {
      aim(shown.mediaTime);
      place();
      ask = video.requestVideoFrameCallback(onFrame);
    };
    if (exact && !still) ask = video.requestVideoFrameCallback(onFrame);
    const near = new IntersectionObserver((c) => { if (c[c.length - 1].isIntersecting) { load(); near.disconnect(); } }, { rootMargin: '100% 0px' });
    if (!still) near.observe(el);
    io.observe(el);
    const stop = still ? () => {} : addTicker(() => { if (!seen) return; if (!exact) aim(video.currentTime); place(); }, TICK.scene);
    return () => { ro.disconnect(); io.disconnect(); near.disconnect(); stop(); if (exact) video.cancelVideoFrameCallback(ask); video.pause(); };
  }, []);

  return (
    <section className="life" ref={root} data-theme="light" aria-labelledby="life-title">
      <div className="life__stage" ref={stage}>
        <div className="life__film" aria-hidden="true">
          <div className="life__reel" ref={reel}>
            <Photo photo={FRONT_LIFE.poster} alt="" fill sizes="(max-aspect-ratio: 16/9) 178vh, 100vw" />
            <video ref={film} className={playing ? 'is-on' : undefined} muted loop playsInline preload="auto" disablePictureInPicture tabIndex={-1} onPlaying={() => setPlaying(true)} />
          </div>
        </div>
        <svg className="life__sheet" aria-hidden="true"><path ref={sheet} d={SHEET} fillRule="evenodd" fill="#fff" /></svg>
        <h2 className="life__lead" id="life-title">{FRONT_LIFE.lead}<span className="sr-only"> {FRONT_LIFE.word}</span></h2>
        <div className="life__end">
          <p>{FRONT_LIFE.title}</p>
          <Link className="btn life__btn" href={FRONT_LIFE.link.href}>
            {FRONT_LIFE.link.label}
            <svg className="btn__arrow" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
          </Link>
        </div>
      </div>
    </section>
  );
}
