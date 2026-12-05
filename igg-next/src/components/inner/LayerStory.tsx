'use client';

import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent } from 'react';
import { IL_HOW, type IlExample } from '@/content/intelligence';
import { prefersReducedMotion } from '@/lib/scroll';
import { AreaIcon, Check } from './icons';

const { columns: COLS, examples: EXAMPLES } = IL_HOW;

/* when each part of an example plays, in seconds after it starts; the tab's timer runs a little longer so there is
   time to read the result before the next example */
const AT = { signal: 1.3, link1: 1.7, steps: 2.4, step: 0.7, time: 4.6, link2: 4.9, value: 5.6, note: 6.1 };

const delay = (s: number) => ({ '--d': `${s}s` }) as CSSProperties;

/*
 * The Intelligence Layer's place, shown by following one problem through it: what the client's systems report on
 * the left, what the layer does about it in the deep purple panel in the middle, and what the board sees on the
 * right. Four examples, one per tab, play one after another while the tabs are on screen; choosing a tab stops
 * the rotation, and pointing at or focusing inside the section pauses it.
 */
export default function LayerStory() {
  const [active, setActive] = useState(0);
  const [auto, setAuto] = useState(true);
  const [on, setOn] = useState(false);
  const [inView, setInView] = useState(false);
  const [hold, setHold] = useState(false);
  const tabsRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);

  useEffect(() => {
    if (prefersReducedMotion()) setAuto(false);
    // the first example starts once the panels are well on screen
    const start = new IntersectionObserver(([e]) => { if (e.isIntersecting) setOn(true); }, { rootMargin: '0px 0px -20% 0px' });
    // and the examples only move on while the tabs can be seen, so on a phone nothing changes under the reader
    // while they're further down the panels
    const watch = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { rootMargin: '-72px 0px 0px 0px', threshold: 1 });
    start.observe(stageRef.current!);
    watch.observe(tabsRef.current!);
    return () => { start.disconnect(); watch.disconnect(); };
  }, []);

  const choose = (i: number, focus = false) => {
    setAuto(false);
    setActive(i);
    if (focus) tabRefs.current[i]?.focus();
  };
  const onKey = (e: KeyboardEvent, i: number) => {
    const n = EXAMPLES.length;
    const to = { ArrowRight: i + 1, ArrowDown: i + 1, ArrowLeft: i - 1, ArrowUp: i - 1, Home: 0, End: n - 1 }[e.key];
    if (to === undefined) return;
    e.preventDefault();
    choose((to + n) % n, true);
  };

  const ex = EXAMPLES[active];
  const paused = !inView || hold;

  return (
    <div
      className={`ilx${on ? ' is-on' : ''}${paused ? ' is-paused' : ''}`}
      onPointerEnter={(e) => { if (e.pointerType === 'mouse') setHold(true); }}
      onPointerLeave={() => setHold(false)}
      onFocus={() => setHold(true)}
      onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget as Node)) setHold(false); }}
    >
      <div className="ilx__tabs" ref={tabsRef} role="tablist" aria-label="Examples of the Intelligence Layer at work">
        {EXAMPLES.map((x, i) => (
          <button
            key={x.id}
            ref={(el) => { tabRefs.current[i] = el; }}
            type="button"
            role="tab"
            id={`ilx-tab-${x.id}`}
            aria-selected={i === active}
            aria-controls="ilx-panel"
            tabIndex={i === active ? 0 : -1}
            className={`ilx__tab${i === active ? ' is-active' : ''}`}
            onClick={() => choose(i)}
            onKeyDown={(e) => onKey(e, i)}
          >
            <span className="ilx__tab-icon"><AreaIcon id={x.id} /></span>
            <span className="ilx__tab-text">
              <small>{x.area}</small>
              <strong>{x.name}</strong>
            </span>
            {/* the time left on this example; when it runs out the next one starts */}
            {auto && on && i === active && (
              <span className="ilx__timer" aria-hidden="true" onAnimationEnd={() => setActive((a) => (a + 1) % EXAMPLES.length)} />
            )}
          </button>
        ))}
      </div>

      <div className="ilx__stage" ref={stageRef} id="ilx-panel" role="tabpanel" aria-labelledby={`ilx-tab-${ex.id}`}>
        <Panel kind="base" icon={<AreaIcon id="infra" />}>
          <div className="ilx__body" key={ex.id}>
            <span className="ilx__src ilx__a" style={delay(0)}>{ex.source}</span>
            <Chart chart={ex.chart} />
            <p className="ilx__signal ilx__a" style={delay(AT.signal)}>
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4l9 16H3z" /><path d="M12 10v4.5M12 17.4v.1" /></svg>
              {ex.signal}
            </p>
          </div>
        </Panel>

        <Pass at={AT.link1} id={ex.id} />

        <Panel kind="layer" icon={<LayersIcon />}>
          <div className="ilx__body" key={ex.id}>
            <ol className="ilx__steps">
              {ex.steps.map((s, i) => (
                <li key={s} className="ilx__a" style={delay(AT.steps + i * AT.step)}>
                  <span className="ilx__tick"><Check /></span>
                  {s}
                </li>
              ))}
            </ol>
            <p className="ilx__time ilx__a" style={delay(AT.time)}>
              <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8.5" /><path d="M12 7.5V12l3 2" /></svg>
              {ex.time}
            </p>
          </div>
        </Panel>

        <Pass at={AT.link2} id={ex.id} />

        <Panel kind="outcome" icon={<AreaIcon id="reporting" />}>
          <div className="ilx__body" key={ex.id}>
            <p className="ilx__result ilx__a" style={delay(AT.value)}>
              <b>{ex.value}</b>
              <span>{ex.unit}</span>
            </p>
            <p className="ilx__note ilx__a" style={delay(AT.note)}>
              <Check />
              {ex.note}
            </p>
          </div>
        </Panel>
      </div>
    </div>
  );
}

/* one of the three panels: what the column is, the example's part in it, and what the column covers in general */
function Panel({ kind, icon, children }: { kind: keyof typeof COLS; icon: React.ReactNode; children: React.ReactNode }) {
  const c = COLS[kind];
  return (
    <div className={`ilx__panel ilx__panel--${kind}`}>
      <div className="ilx__head">
        <span className="ilx__icon">{icon}</span>
        <span>
          <small>{c.short}</small>
          <strong>{c.title}</strong>
        </span>
      </div>
      {children}
      <p className="ilx__scope">{c.scope}</p>
    </div>
  );
}

/* the arrow between two panels, which fills in purple as the example passes along it */
function Pass({ at, id }: { at: number; id: string }) {
  return (
    <span className="ilx__link" aria-hidden="true">
      <i key={id} style={delay(at)} />
      <svg viewBox="0 0 12 12"><path d="M3 1.5L8 6l-5 4.5" /></svg>
    </span>
  );
}

/* the small chart in the left panel: a line with its area, or bars, drawn in as the example starts. The plot
   stretches to the panel's width at a fixed height, so the end marker and the limit's name sit over it in HTML,
   placed in percent, where they keep their shape */
function Chart({ chart }: { chart: IlExample['chart'] }) {
  const W = 280;
  const base = 96;
  const span = 82;
  const n = chart.points.length;
  const x = (i: number) => 6 + (i * (W - 12)) / (n - 1);
  const y = (v: number) => base - v * span;
  const line = chart.points.map((v, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)} ${y(v).toFixed(1)}`).join(' ');
  const slot = (W - 12) / n;
  return (
    <div className={`ilx__chart ilx__chart--${chart.kind}`} aria-hidden="true">
      <svg viewBox={`0 0 ${W} 100`} preserveAspectRatio="none">
        <path className="ilx__axis" d={`M0 ${base + 0.5}H${W}`} />
        {chart.limit && <path className="ilx__limit" d={`M0 ${y(chart.limit.at)}H${W}`} />}
        {chart.kind === 'line' ? (
          <g className="ilx__plot">
            <path className="ilx__area" d={`${line} L${x(n - 1)} ${base} L${x(0)} ${base} Z`} />
            <path className="ilx__line" d={line} />
          </g>
        ) : (
          chart.points.map((v, i) => (
            <rect
              key={i}
              className="ilx__bar"
              x={6 + slot * i + slot * 0.19}
              y={y(v)}
              width={slot * 0.62}
              height={base - y(v)}
              style={delay(0.15 + i * 0.06)}
            />
          ))
        )}
      </svg>
      {chart.limit && (
        <span className="ilx__limit-name" style={{ top: `${y(chart.limit.at)}%` }}>{chart.limit.label}</span>
      )}
      {chart.kind === 'line' && (
        <span className="ilx__end" style={{ left: `${(x(n - 1) / W) * 100}%`, top: `${y(chart.points[n - 1])}%` }} />
      )}
    </div>
  );
}

/* three stacked sheets, the layer's own mark in the middle panel */
const LayersIcon = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <path d="M12 3.5l8.5 4.25L12 12 3.5 7.75z" />
    <path d="M3.5 12L12 16.25 20.5 12" />
    <path d="M3.5 16.25L12 20.5l8.5-4.25" />
  </svg>
);
