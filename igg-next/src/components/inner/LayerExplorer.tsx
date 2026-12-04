'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { IL_DEFAULT, IL_LAYERS } from '@/content/intelligence';
import { prefersReducedMotion } from '@/lib/scroll';
import { addTicker, TICK } from '@/lib/ticker';
import { hasWebGL } from '@/lib/webgl';

type StackApi = {
  resize(): void;
  update(dt: number): void;
  render(): void;
  select(i: number): void;
  setPointer(x: number, y: number): void;
  pick(x: number, y: number): number;
  dispose(): void;
};

/*
 * The Intelligence Layer hero, kept compact: the title on the left with the three layers as tabs under it,
 * and only the selected layer's detail showing; the 3D stack on the right (scene/layers/LayerStack.js).
 * Choosing a tab, or pointing at a plate, lifts that plate. The three panels share one grid cell, so the
 * hero keeps the height of the longest and nothing jumps when the layer changes. An SVG drawing of the
 * stack stands in until the scene is ready, and stays when there is no WebGL. On phones the stack sits
 * between the title and the tabs.
 */
export default function LayerExplorer({ intro }: { intro: React.ReactNode }) {
  const [active, setActive] = useState(IL_DEFAULT);
  const [ready, setReady] = useState(false);
  const stageRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const apiRef = useRef<StackApi | null>(null);
  const activeRef = useRef(active);

  useEffect(() => {
    activeRef.current = active;
    apiRef.current?.select(active);
  }, [active]);

  useEffect(() => {
    const stage = stageRef.current!;
    const canvas = canvasRef.current!;
    if (!hasWebGL()) return;
    const reduced = prefersReducedMotion();
    let disposed = false;
    let visible = true;
    let last = performance.now();
    let stopTicker = () => {};
    let ro: ResizeObserver | null = null;

    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; }, { rootMargin: '100px' });
    io.observe(stage);

    const onMove = (e: PointerEvent) => {
      const api = apiRef.current;
      if (!api) return;
      const r = canvas.getBoundingClientRect();
      api.setPointer(((e.clientX - r.left) / r.width) * 2 - 1, ((e.clientY - r.top) / r.height) * 2 - 1);
      if (e.pointerType === 'mouse') {
        const hit = api.pick(e.clientX - r.left, e.clientY - r.top);
        canvas.style.cursor = hit >= 0 ? 'pointer' : '';
        if (hit >= 0 && hit !== activeRef.current) setActive(hit);
      }
    };
    const onLeave = () => apiRef.current?.setPointer(0, 0);
    const onClick = (e: MouseEvent) => {
      const api = apiRef.current;
      if (!api) return;
      const r = canvas.getBoundingClientRect();
      const hit = api.pick(e.clientX - r.left, e.clientY - r.top);
      if (hit >= 0) setActive(hit);
    };

    import('@/scene/layers/LayerStack').then(({ createLayerStack }) => {
      if (disposed) return;
      const api = createLayerStack(canvas, { reducedMotion: reduced }) as StackApi;
      apiRef.current = api;
      api.select(activeRef.current);
      api.resize();
      api.update(0.016);
      api.render();
      setReady(true);
      ro = new ResizeObserver(() => { api.resize(); api.render(); });
      ro.observe(canvas);
      stage.addEventListener('pointermove', onMove);
      stage.addEventListener('pointerleave', onLeave);
      canvas.addEventListener('click', onClick);
      stopTicker = addTicker((now) => {
        const dt = Math.min(0.05, (now - last) / 1000);
        last = now;
        if (!visible || document.hidden) return;
        api.update(dt);
        api.render();
      }, TICK.scene);
    });

    return () => {
      disposed = true;
      stopTicker();
      io.disconnect();
      ro?.disconnect();
      stage.removeEventListener('pointermove', onMove);
      stage.removeEventListener('pointerleave', onLeave);
      canvas.removeEventListener('click', onClick);
      apiRef.current?.dispose();
      apiRef.current = null;
    };
  }, []);

  return (
    <div className="phero__grid lx">
      <div className="lx__main">
        <div className="phero__main lx__intro">{intro}</div>
        <div className="lx__picker">
          <div className="lx__tabs" role="group" aria-label="The three layers">
            {IL_LAYERS.map((l, i) => (
              <button
                key={l.id}
                type="button"
                aria-pressed={i === active}
                aria-controls={`lx-${l.id}`}
                onClick={() => setActive(i)}
              >
                {/* the short label replaces the full one on phones, where all three have to fit on one line */}
                <span className="lx__tab-full">{l.tab}</span>
                <span className="lx__tab-short">{l.tabShort}</span>
              </button>
            ))}
          </div>
          <div className="lx__panels">
            {IL_LAYERS.map((l, i) => (
              <div key={l.id} id={`lx-${l.id}`} className={`lx__panel${i === active ? ' is-active' : ''}`} inert={i !== active}>
                <p className="lx__short">{l.short}</p>
                <p className="lx__text">{l.text}</p>
                <ul className="lx__items">
                  {l.items.map((it) => (
                    <li key={it.label}>{it.href ? <Link href={it.href}>{it.label}</Link> : it.label}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className={`lx__stage${ready ? ' is-ready' : ''}`} ref={stageRef}>
        <canvas ref={canvasRef} className="lx__canvas" aria-label="A 3D drawing of the three layers: business outcomes on top, the IGG Intelligence Layer in the middle, base IT services below" role="img" />
        <StackPoster active={active} />
      </div>
    </div>
  );
}

/* the same stack in SVG, shown until the 3D scene is ready and kept when there is no WebGL */
function StackPoster({ active }: { active: number }) {
  const cx = 200;
  const a = 150;
  const b = 75;
  const t = 12;
  const ys = [92, 200, 308];
  const fills = ['#dde2f2', 'rgba(227,163,59,0.2)', '#10144a'];
  const strokes = ['#8f98d0', '#e3a33b', '#4c56c4'];
  return (
    <svg className="lx__poster" viewBox="0 0 400 420" aria-hidden="true">
      {[2, 1, 0].map((i) => {
        const y = ys[i] - (i === active ? 10 : 0);
        const top = `${cx},${y - b} ${cx + a},${y} ${cx},${y + b} ${cx - a},${y}`;
        const left = `${cx - a},${y} ${cx},${y + b} ${cx},${y + b + t} ${cx - a},${y + t}`;
        const right = `${cx + a},${y} ${cx},${y + b} ${cx},${y + b + t} ${cx + a},${y + t}`;
        return (
          <g key={i} opacity={i === active ? 1 : 0.45} style={{ transition: 'opacity 0.4s' }}>
            <polygon points={left} fill={fills[i]} stroke={strokes[i]} strokeWidth="1" opacity="0.8" />
            <polygon points={right} fill={fills[i]} stroke={strokes[i]} strokeWidth="1" opacity="0.65" />
            <polygon points={top} fill={fills[i]} stroke={strokes[i]} strokeWidth="1.2" />
          </g>
        );
      })}
    </svg>
  );
}
