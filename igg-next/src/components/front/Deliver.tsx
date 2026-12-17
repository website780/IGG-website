'use client';

import { useEffect, useRef, useState } from 'react';
import { FRONT_DELIVER, type DeliverIcon } from '@/content/front';
import { prefersReducedMotion } from '@/lib/scroll';
import { addTicker, TICK } from '@/lib/ticker';

/*
 * How IGG delivers, as a map: one shared start, two paths through three steps each, and a shared finish. A light
 * leaves step 1, splits along both paths and joins again, and every step it reaches switches on; then it keeps
 * going round. All of it (light, lines, steps and rings) is set from one clock each frame, so nothing can drift apart.
 * The drawing is redrawn at the width of the map, so lines and circles meet at any size. Below 1100px
 * the map is cards and columns (see front.css). Without JavaScript or with reduced motion it stands complete.
 */

/* where things stand across the map, as parts of its width; front.css places the cards at the same parts */
const X = { one: 0.0925, fork: 0.2085, bendIn: 0.262, bendOut: 0.628, join: 0.6815, six: 0.9315 };
const MID = 259;
/* seconds after the light sets off that it reaches each step, and when it is on each line; it then rests till LOOP */
const AT = { 1: 0, 2: 1.59, 3: 2.54, 4: 3.49, 5: 4.94, 6: 5.99 } as Record<number, number>;
const LINE = { start: [0, 0.79], a: [0.79, 4.29], b: [0.79, 4.29], end: [4.29, 6] } as Record<string, [number, number]>;
const LOOP = 8;
const RING = 1.1; // seconds a ring takes to spread from a step

const ICONS: Record<DeliverIcon, React.ReactNode> = {
  talk: <path d="M4 5.5h16v10.5h-8.5L7 19.5V16H4z M8 9.2h8 M8 12.3h5" />,
  run: <path d="M12 3.5l7 2.6v5.3c0 4.3-2.9 7.7-7 8.9-4.1-1.2-7-4.6-7-8.9V6.1z M9 12l2.2 2.2L15.2 10" />,
  improve: <path d="M4 17l5-5 3.5 3.5L20 8 M14.5 8H20v5.5" />,
};

function Card({ n, icon, title, text, id }: { n: number; icon: DeliverIcon; title: string; text: string; id: string }) {
  return (
    <div className={`dlv__card dlv__card--${id}`} data-step={n}>
      <span className="dlv__icon" aria-hidden="true">
        <svg viewBox="0 0 24 24">{ICONS[icon]}</svg>
        <b>{n}</b>
      </span>
      <h3>{title}</h3>
      <p>{text}</p>
    </div>
  );
}

export default function Deliver() {
  const { title, copy, startLabel, endLabel, start, paths, run, improve } = FRONT_DELIVER;
  const map = useRef<HTMLDivElement>(null);
  const [w, setW] = useState(1240);

  useEffect(() => {
    const el = map.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setW(Math.round(el.clientWidth)));
    ro.observe(el);
    if (prefersReducedMotion()) return () => ro.disconnect();

    const steps = [...el.querySelectorAll<HTMLElement>('[data-step]')].map((node) => ({ node, at: AT[Number(node.dataset.step)] }));
    const lines = [...el.querySelectorAll<SVGGElement>('[data-line]')].map((g) => ({
      ink: g.querySelector('.dlv__ink') as SVGPathElement,
      light: g.querySelector('.dlv__light') as SVGGElement,
      span: LINE[g.dataset.line ?? ''],
    }));
    const wide = window.matchMedia('(min-width: 1101px)');
    let clock = 0;
    let last = 0;
    let seen = false;

    const draw = () => {
      const t = clock % LOOP;
      for (const { node, at } of steps) {
        node.classList.toggle('is-on', clock >= at);
        const ring = clock < at ? 1 : Math.min(1, ((clock - at) % LOOP) / RING);
        node.style.setProperty('--ring', ring.toFixed(3));
      }
      if (!wide.matches) return;
      for (const { ink, light, span: [from, to] } of lines) {
        ink.style.strokeDashoffset = String(1 - Math.min(1, Math.max(0, (clock - from) / (to - from))));
        const on = t >= from && t < to;
        light.style.opacity = on ? '1' : '0';
        if (!on) continue;
        const p = ink.getPointAtLength((ink.getTotalLength() * (t - from)) / (to - from));
        light.setAttribute('transform', `translate(${p.x.toFixed(2)} ${p.y.toFixed(2)})`);
      }
    };

    el.classList.add('is-armed');
    draw();
    const io = new IntersectionObserver((c) => { seen = c[c.length - 1].isIntersecting; last = 0; }, { rootMargin: '0px 0px -30% 0px' });
    io.observe(el);
    const stop = addTicker((now) => {
      if (!seen) return;
      // a long gap (another tab, a busy moment) holds the clock rather than making it jump
      if (last) clock += Math.min(0.05, (now - last) / 1000);
      last = now;
      draw();
    }, TICK.scene);
    return () => {
      ro.disconnect();
      io.disconnect();
      stop();
      el.classList.remove('is-armed');
      steps.forEach(({ node }) => node.classList.remove('is-on'));
      lines.forEach(({ ink, light }) => { ink.style.strokeDashoffset = ''; light.style.opacity = ''; });
    };
  }, []);

  const x = (p: number) => Math.round(p * w * 10) / 10;
  const branch = (y: number) => {
    const a = x((X.fork + X.bendIn) / 2);
    const b = x((X.bendOut + X.join) / 2);
    return `M${x(X.fork)} ${MID}C${a} ${MID} ${a} ${y} ${x(X.bendIn)} ${y}H${x(X.bendOut)}C${b} ${y} ${b} ${MID} ${x(X.join)} ${MID}`;
  };
  const lines = [
    { id: 'start', d: `M${x(X.one)} ${MID}H${x(X.fork)}` },
    { id: 'a', d: branch(200) },
    { id: 'b', d: branch(318) },
    { id: 'end', d: `M${x(X.join)} ${MID}H${x(X.six)}` },
  ];

  return (
    <section className="dlv" data-theme="light" aria-labelledby="dlv-title">
      <div className="wrap">
        <div className="dlv__head reveal">
          <h2 className="front-title" id="dlv-title">{title}</h2>
          <p>{copy}</p>
        </div>
        <div className="reveal">
          <div className="dlv__map" ref={map}>
            <svg className="dlv__lines" viewBox={`0 0 ${w} 518`} aria-hidden="true" fill="none">
              {lines.map((l) => (
                <g key={l.id} className={`dlv__line dlv__line--${l.id}`} data-line={l.id}>
                  <path className="dlv__rail" d={l.d} />
                  <path className="dlv__ink" d={l.d} pathLength="1" />
                  <g className="dlv__light"><circle r="14" /><circle r="6.5" /></g>
                </g>
              ))}
              <circle className="dlv__joint" cx={x(X.fork)} cy={MID} r="6.5" />
              <circle className="dlv__joint" cx={x(X.join)} cy={MID} r="6.5" />
            </svg>
            <p className="dlv__label dlv__label--start">{startLabel}</p>
            <Card n={1} id="start" {...start} />
            {paths.map((p) => (
              <div className={`dlv__panel dlv__panel--${p.id}`} key={p.id}>
                <h3>{p.title}</h3>
                <ol start={2}>
                  {p.steps.map((s, i) => (
                    <li key={s.title} data-step={i + 2}>
                      <span className="dlv__num" aria-hidden="true">{i + 2}</span>
                      <h4>{s.title}</h4>
                      <p>{s.text}</p>
                    </li>
                  ))}
                </ol>
              </div>
            ))}
            <p className="dlv__label dlv__label--end">{endLabel}</p>
            <Card n={5} id="run" {...run} />
            <Card n={6} id="improve" {...improve} />
          </div>
        </div>
      </div>
    </section>
  );
}
