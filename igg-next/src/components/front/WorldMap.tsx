'use client';

import { useEffect, useRef } from 'react';
import { WORLD_PLACES, type WorldPlace } from '@/content/front';
import { addTicker, TICK } from '@/lib/ticker';
import { prefersReducedMotion } from '@/lib/scroll';
import { COARSE, COAST, FINE, WORLD } from './world-map';

/*
 * The world in dots, with lines of light running from Dubai to the places in WORLD_PLACES. Two pictures of the land
 * are made once per size, a dim one and a bright one; the bright one shows only through a ring that widens from
 * Dubai, so the dots light up in a wave. The lines, the rings they land with and the names are drawn each frame.
 * Nothing runs while the band is off screen; with reduced motion everything is drawn once, fully lit.
 */
const WAVE = 7; // seconds between one ring of light and the next
const REACH = 760; // map units a ring travels
const TAIL = 150; // map units of fading light behind it
const LOOP = 15; // seconds for every place to have its turn
const FLY = 1.5; // seconds a line takes to arrive
const STAY = 5.2; // seconds it then stays lit
const DUBAI = { x: 641, y: 275 };
const COLOUR = { partner: '126, 226, 255', client: '255, 200, 112' } as const;

type Ctx = CanvasRenderingContext2D;
type Pt = { x: number; y: number };

const clamp = (v: number) => Math.min(1, Math.max(0, v));
const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

/* each line is a curve lifted towards the north; this is the point t of the way along it */
const lift = (p: WorldPlace): Pt => {
  const d = Math.hypot(p.x - DUBAI.x, p.y - DUBAI.y);
  return { x: (p.x + DUBAI.x) / 2, y: (p.y + DUBAI.y) / 2 - d * 0.36 };
};
const along = (p: WorldPlace, c: Pt, t: number): Pt => {
  const u = 1 - t;
  return { x: u * u * DUBAI.x + 2 * u * t * c.x + t * t * p.x, y: u * u * DUBAI.y + 2 * u * t * c.y + t * t * p.y };
};

export default function WorldMap() {
  const box = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const el = box.current;
    const cv = canvas.current;
    const ctx = cv?.getContext('2d');
    if (!el || !cv || !ctx) return;

    const still = prefersReducedMotion();
    const layer = () => { const c = document.createElement('canvas'); return { c, x: c.getContext('2d') as Ctx }; };
    const dim = layer();
    const lit = layer();
    const mix = layer();
    const curves = WORLD_PLACES.map(lift);
    const family = getComputedStyle(el).fontFamily;
    let k = 1; // device px to one map unit
    let dpr = 1;
    let ox = 0;
    let oy = 0;
    let small = false;
    let seen = false;
    let start = 0;

    const build = () => {
      const w = el.clientWidth;
      const h = el.clientHeight;
      if (!w || !h) return;
      dpr = Math.min(2, window.devicePixelRatio || 1);
      const s = Math.min(w / WORLD.w, h / WORLD.h);
      small = w < 600;
      k = s * dpr;
      ox = ((w - WORLD.w * s) / 2) * dpr;
      oy = ((h - WORLD.h * s) / 2) * dpr;
      for (const c of [cv, dim.c, lit.c, mix.c]) { c.width = Math.round(w * dpr); c.height = Math.round(h * dpr); }

      const grid = small ? COARSE : FINE;
      const dots = (x: Ctx, r: number) => {
        x.beginPath();
        grid.rows.forEach((row, n) => {
          const y = n * grid.step * 0.866;
          let c = 0;
          for (let i = 0; i < row.length; i += 2) {
            c += row[i];
            for (let m = 0; m < row[i + 1]; m++, c++) {
              const px = (c + (n % 2 ? 0.5 : 0)) * grid.step;
              x.moveTo(px + r, y);
              x.arc(px, y, r, 0, Math.PI * 2);
            }
          }
        });
      };
      const coast = (x: Ctx) => {
        x.beginPath();
        for (const l of COAST) { x.moveTo(l[0], l[1]); for (let i = 2; i < l.length; i += 2) x.lineTo(l[i], l[i + 1]); }
      };
      const wash = (x: Ctx, a: string, b: string, c: string) => {
        const g = x.createLinearGradient(0, 0, WORLD.w, WORLD.h * 0.4);
        g.addColorStop(0, a); g.addColorStop(0.55, b); g.addColorStop(1, c);
        return g;
      };
      for (const { x } of [dim, lit]) { x.setTransform(k, 0, 0, k, ox, oy); x.lineJoin = 'round'; }
      const px = 1 / s; // one CSS px in map units

      const d = dim.x;
      coast(d); d.strokeStyle = 'rgba(150, 195, 255, 0.28)'; d.lineWidth = px * 0.9; d.stroke();
      dots(d, grid.step * 0.25);
      d.fillStyle = wash(d, 'rgba(96, 178, 255, 0.62)', 'rgba(138, 160, 255, 0.62)', 'rgba(214, 150, 255, 0.66)'); d.fill();

      const x = lit.x;
      coast(x); x.shadowColor = '#4fb8ff'; x.shadowBlur = 10 * dpr;
      x.strokeStyle = 'rgba(176, 228, 255, 0.85)'; x.lineWidth = px * 1.1; x.stroke();
      x.shadowBlur = 0;
      dots(x, grid.step * 0.33);
      x.fillStyle = wash(x, '#8fe6ff', '#e4f3ff', '#ffc4f1'); x.fill();

      // the far north fades out rather than ending in a straight cut
      for (const { x: v } of [dim, lit]) {
        const g = v.createLinearGradient(0, 0, 0, 90);
        g.addColorStop(0, '#000'); g.addColorStop(1, 'rgba(0, 0, 0, 0)');
        v.globalCompositeOperation = 'destination-out';
        v.fillStyle = g;
        v.fillRect(-60, -60, WORLD.w + 120, 150);
      }
    };

    const name = (p: WorldPlace, a: number) => {
      if (a <= 0 || (small && !p.main)) return;
      const size = (small ? 11 : 13.5) * dpr;
      ctx.font = `600 ${size}px ${family}`;
      ctx.textBaseline = 'middle';
      const side = p.side ?? 'right';
      ctx.textAlign = side === 'top' || side === 'bottom' ? 'center' : side === 'left' ? 'right' : 'left';
      const gap = (small ? 7 : 11) * dpr;
      const x = p.x * k + ox + (side === 'right' ? gap : side === 'left' ? -gap : 0);
      const y = p.y * k + oy + (side === 'top' ? -gap * 1.5 : side === 'bottom' ? gap * 1.6 : 0);
      ctx.globalAlpha = a;
      // a soft dark edge, so a name stays readable over the dots
      ctx.lineJoin = 'round';
      ctx.lineWidth = 5 * dpr;
      ctx.strokeStyle = 'rgba(26, 24, 110, 0.72)';
      ctx.strokeText(p.name, x, y);
      ctx.fillStyle = '#fff';
      ctx.fillText(p.name, x, y);
      ctx.globalAlpha = 1;
    };

    const disc = (p: Pt, r: number, fill: string) => {
      ctx.beginPath();
      ctx.arc(p.x * k + ox, p.y * k + oy, r * dpr, 0, Math.PI * 2);
      ctx.fillStyle = fill;
      ctx.fill();
    };
    const ring = (p: Pt, r: number, stroke: string) => {
      ctx.beginPath();
      ctx.arc(p.x * k + ox, p.y * k + oy, r * dpr, 0, Math.PI * 2);
      ctx.strokeStyle = stroke;
      ctx.lineWidth = 1.5 * dpr;
      ctx.stroke();
    };
    /* the part of a line between two points along it */
    const line = (i: number, from: number, to: number, stroke: string, width: number) => {
      const p = WORLD_PLACES[i];
      ctx.beginPath();
      const steps = 40;
      for (let n = 0; n <= steps; n++) {
        const q = along(p, curves[i], from + ((to - from) * n) / steps);
        if (n) ctx.lineTo(q.x * k + ox, q.y * k + oy);
        else ctx.moveTo(q.x * k + ox, q.y * k + oy);
      }
      ctx.strokeStyle = stroke;
      ctx.lineWidth = width * dpr;
      ctx.stroke();
    };

    const draw = (time: number) => {
      const W = cv.width;
      const H = cv.height;
      if (!W || !H) return;
      ctx.clearRect(0, 0, W, H);
      ctx.drawImage(dim.c, 0, 0);

      // the bright land, shown through the rings of light
      const m = mix.x;
      const cx = DUBAI.x * k + ox;
      const cy = DUBAI.y * k + oy;
      const grad = m.createRadialGradient(cx, cy, 0, cx, cy, REACH * k);
      const N = 56;
      for (let i = 0; i <= N; i++) {
        const dist = (i / N) * REACH;
        let a = 0.75 * Math.exp(-((dist / 62) ** 2));
        if (still) a += 0.35;
        else {
          for (const off of [0, 0.5]) {
            const age = time / WAVE - off;
            if (age < 0) continue;
            const p = age % 1;
            const gap = dist - p * (REACH + TAIL);
            a += Math.exp(-((gap / (gap > 0 ? 26 : TAIL)) ** 2) * 2) * (1 - p * 0.45);
          }
        }
        grad.addColorStop(i / N, `rgba(0, 0, 0, ${Math.min(1, a)})`);
      }
      m.globalCompositeOperation = 'source-over';
      m.clearRect(0, 0, W, H);
      m.fillStyle = grad;
      m.fillRect(0, 0, W, H);
      m.globalCompositeOperation = 'source-in';
      m.drawImage(lit.c, 0, 0);
      ctx.drawImage(mix.c, 0, 0);

      ctx.lineCap = 'round';
      WORLD_PLACES.forEach((p, i) => {
        const c = COLOUR[p.kind];
        const age = still ? FLY + 1 : time - (i * LOOP) / WORLD_PLACES.length;
        const t = age < 0 ? -1 : age % LOOP;
        const been = age >= FLY; // the line has arrived at least once
        if (been) line(i, 0, 1, `rgba(${c}, 0.2)`, 1);
        disc(p, small ? 1.8 : 2.8, `rgba(${c}, ${been ? 1 : 0.55})`);
        if (t < 0 || t > FLY + STAY) return;
        const head = ease(clamp(t / FLY));
        const a = 1 - clamp((t - FLY - STAY + 1.2) / 1.2);
        line(i, 0, head, `rgba(${c}, ${0.24 * a})`, small ? 3 : 5);
        line(i, 0, head, `rgba(${c}, ${0.95 * a})`, small ? 1 : 1.6);
        if (head < 1) disc(along(p, curves[i], head), small ? 2 : 3.2, '#fff');
        else {
          const land = t - FLY;
          disc(p, small ? 2.6 : 4.4, `rgba(255, 255, 255, ${a})`);
          if (still) ring(p, 8, `rgba(${c}, 0.6)`);
          else if (land < 1.6) ring(p, 4 + land * 15, `rgba(${c}, ${0.9 * (1 - land / 1.6)})`);
          name(p, Math.min(clamp(land / 0.4), a));
        }
      });

      // Dubai: always lit, with a slow ring of its own
      const beat = still ? 0.3 : (time % 2.6) / 2.6;
      ring(DUBAI, 6 + beat * (small ? 12 : 22), `rgba(255, 255, 255, ${0.8 * (1 - beat)})`);
      disc(DUBAI, small ? 6 : 10, 'rgba(255, 255, 255, 0.28)');
      disc(DUBAI, small ? 3.4 : 5.6, '#fff');
      name({ ...DUBAI, name: 'Dubai', kind: 'partner', side: small ? 'top' : 'bottom', main: true }, 1);
    };

    build();
    draw(0);
    const ro = new ResizeObserver(() => { build(); draw(start ? (performance.now() - start) / 1000 : 0); });
    ro.observe(el);
    if (still) return () => ro.disconnect();

    const io = new IntersectionObserver((c) => {
      seen = c[c.length - 1].isIntersecting;
      if (seen && !start) start = performance.now();
    }, { threshold: 0.15 });
    io.observe(el);
    const stop = addTicker((now) => { if (seen) draw(Math.max(0, now - start) / 1000); }, TICK.scene);
    return () => { ro.disconnect(); io.disconnect(); stop(); };
  }, []);

  return (
    <div className="gulf__map" aria-hidden="true">
      <div className="gulf__world" ref={box}><canvas ref={canvas} /></div>
      <ul className="gulf__key"><li>Partners</li><li>Clients</li></ul>
    </div>
  );
}
