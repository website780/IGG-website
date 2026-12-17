import Link from 'next/link';
import { PARTNERS, type Partner } from '@/content/home';
import { FRONT_PARTNERS } from '@/content/front';

/*
 * The partners: the main homepage's section, with the same heading and the same 30 logos, but standing still as one
 * wall of white tiles on warm yellow instead of moving rows. The tiles come in as a wave from the top left when the
 * wall reaches the screen, and lift a little under the pointer.
 */
const BY_NAME = new Map(PARTNERS.groups.flatMap((g) => g.items).map((p) => [p.name, p]));
const ALL = PARTNERS.showcase.map((n) => BY_NAME.get(n)).filter((p): p is Partner => !!p);

// a common area rather than a common height, so a wide wordmark and a compact mark read at the same weight
const size = (p: Partner) => {
  const s = p.s ?? 1;
  let h = Math.min(40 * Math.sqrt(Math.max(1, s)), Math.sqrt((2400 * s) / p.ar));
  if (h * p.ar > 128) h = 128 / p.ar;
  return { height: Math.round(h), width: Math.round(h * p.ar) };
};

const COLS = 6;

export default function PartnerWall() {
  return (
    <section className="p2-pw" data-theme="light" aria-labelledby="pw-title">
      <div className="p2-wrap">
        <div className="p2-pw__head">
          <h2 className="p2-section-title reveal" id="pw-title">{FRONT_PARTNERS.title}</h2>
          <div className="reveal">
            <Link className="p2-btn p2-btn--gold" href={FRONT_PARTNERS.link.href}>
              {FRONT_PARTNERS.link.label}
              <svg className="p2-btn__arrow" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
            </Link>
          </div>
        </div>
        <ul className="p2-pw__wall reveal">
          {ALL.map((p, i) => {
            const { width, height } = size(p);
            return (
              <li key={p.logo} style={{ '--d': `${((i % COLS) + Math.floor(i / COLS)) * 50}ms` } as React.CSSProperties}>
                {/* eslint-disable-next-line @next/next/no-img-element -- static SVG logos, nothing to optimise */}
                <img src={`/partners/${p.logo}`} alt={p.name} width={width} height={height} style={{ width }} loading="lazy" decoding="async" draggable={false} />
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
