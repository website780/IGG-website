import Link from 'next/link';
import type { ReactNode } from 'react';
import { FRONT_SOLUTIONS } from '@/content/front';

/*
 * IGG's four services: the main homepage's section, with the same heading, names, lines and links, laid out as a bento
 * grid (the user's pick, 17 Dec): one big card for Managed IT and three smaller ones, each in its own colour from the site
 * (the logo purple, the globe's blue, the violet of the About band on /, and the pink of the rings on /), each with a small
 * moving picture of what the service does. Kept, not shown: the user asked for photos instead (17 Dec), see ServiceBento. Only shapes move, nothing that reads as a dashboard. Each card is one link.
 */
export default function ServiceBentoArt() {
  return (
    <section className="p2-sb" data-theme="light" aria-labelledby="sb-title">
      <div className="p2-wrap">
        <h2 className="p2-section-title p2-sb__title reveal" id="sb-title">{FRONT_SOLUTIONS.title}</h2>
        <ul className="p2-sb__grid">
          {FRONT_SOLUTIONS.tiles.map((t, i) => (
            <li className={`p2-sb__item p2-sb__item--${t.art} reveal`} key={t.art} style={{ '--d': `${i * 90}ms` } as React.CSSProperties}>
              <Link className="p2-sb__card" href={t.href}>
                <div className="p2-sb__top">
                  <span className="p2-sb__num">{String(i + 1).padStart(2, '0')}</span>
                  <span className="p2-sb__go" aria-hidden="true">
                    <svg viewBox="0 0 24 24"><path d="M7 17 17 7M9 7h8v8" /></svg>
                  </span>
                </div>
                <div className="p2-sb__pic" aria-hidden="true">{ART[t.art]}</div>
                <div className="p2-sb__text">
                  <h3>{t.title}</h3>
                  <p>{t.text}</p>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/* ---------- the four pictures, each 400 by 240 ---------- */

/* a network: a hub with its devices around it, a signal running out along each link and the devices answering */
function Network() {
  const hub = [200, 120];
  const nodes = [[64, 70], [112, 196], [156, 30], [300, 40], [352, 138], [270, 210]];
  const ties = [[0, 2], [3, 4], [1, 5]];
  return (
    <svg className="p2-sb__art p2-sb__art--managed" viewBox="0 0 400 240">
      <g className="ln">
        {nodes.map(([x, y], i) => <line key={i} x1={hub[0]} y1={hub[1]} x2={x} y2={y} />)}
        {ties.map(([a, b]) => <line key={`${a}${b}`} x1={nodes[a][0]} y1={nodes[a][1]} x2={nodes[b][0]} y2={nodes[b][1]} />)}
      </g>
      <g className="run">
        {nodes.map(([x, y], i) => (
          <line key={i} x1={hub[0]} y1={hub[1]} x2={x} y2={y} pathLength={100} style={{ '--i': i } as React.CSSProperties} />
        ))}
      </g>
      <g className="node">
        {nodes.map(([x, y], i) => <circle key={i} cx={x} cy={y} r={7} style={{ '--i': i } as React.CSSProperties} />)}
      </g>
      <circle className="wave" cx={hub[0]} cy={hub[1]} r={20} />
      <circle className="hub" cx={hub[0]} cy={hub[1]} r={15} />
    </svg>
  );
}

/* a shield: a scan passes down through it, rings go out from it and the tick draws itself again */
function Shield() {
  const shape = 'M200 26 270 52v62c0 50-30 82-70 100-40-18-70-50-70-100V52z';
  return (
    <svg className="p2-sb__art p2-sb__art--security" viewBox="0 0 400 240">
      <defs>
        <clipPath id="p2-sb-shield"><path d={shape} /></clipPath>
      </defs>
      <g className="ring">
        {[0, 1, 2].map((i) => <circle key={i} cx={200} cy={120} r={74} style={{ '--i': i } as React.CSSProperties} />)}
      </g>
      <path className="body" d={shape} />
      <g clipPath="url(#p2-sb-shield)"><rect className="scan" x={120} y={20} width={160} height={26} /></g>
      <path className="tick" d="M172 118l20 20 38-40" pathLength={100} />
    </svg>
  );
}

/* the cloud: work rises into it in three lanes while it floats */
function Cloud() {
  const lanes = [168, 204, 240];
  return (
    <svg className="p2-sb__art p2-sb__art--cloud" viewBox="0 0 400 240">
      <g className="lane">{lanes.map((x) => <line key={x} x1={x} y1={128} x2={x} y2={236} />)}</g>
      <g className="box">
        {lanes.flatMap((x, l) => [0, 1].map((k) => (
          <rect key={`${l}${k}`} x={x - 7} y={214} width={14} height={14} rx={3.5} style={{ '--i': l * 2 + k * 3 } as React.CSSProperties} />
        )))}
      </g>
      <g className="puff">
        <circle cx={160} cy={92} r={24} />
        <circle cx={206} cy={72} r={38} />
        <circle cx={252} cy={94} r={22} />
        <rect x={160} y={84} width={92} height={32} />
      </g>
    </svg>
  );
}

/* data: three streams flowing across the card from edge to edge */
function Streams() {
  const wave = (y: number, a: number) => {
    let d = `M-400 ${y} Q-350 ${y - a} -300 ${y}`;
    for (let x = -200; x <= 1200; x += 100) d += ` T${x} ${y}`; // wider than the card, so the ends never show
    return d;
  };
  return (
    <svg className="p2-sb__art p2-sb__art--data" viewBox="0 0 400 240">
      <path className="s3" d={wave(132, 54)} />
      <path className="s2" d={wave(124, 30)} />
      <path className="s1" d={wave(120, 42)} />
    </svg>
  );
}

const ART: Record<string, ReactNode> = { managed: <Network />, security: <Shield />, cloud: <Cloud />, data: <Streams /> };
