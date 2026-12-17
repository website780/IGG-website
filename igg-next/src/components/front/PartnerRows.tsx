import Link from 'next/link';
import { PARTNERS, type Partner } from '@/content/home';
import { FRONT_PARTNERS } from '@/content/front';

/*
 * All 30 partners in three rows that slide in turn left, right and left. The logos keep their own colours, and the
 * rows stop while the pointer is on them. Each row holds its logos twice, so the loop has no seam; the second set is hidden
 * from screen readers. With reduced motion the rows stand still and wrap.
 */
const BY_NAME = new Map(PARTNERS.groups.flatMap((g) => g.items).map((p) => [p.name, p]));
const ALL = PARTNERS.showcase.map((n) => BY_NAME.get(n)).filter((p): p is Partner => !!p);
const ROWS = [0, 1, 2].map((r) => ALL.filter((_, i) => i % 3 === r));

// a common area rather than a common height, so a wide wordmark and a compact mark read at the same weight
const size = (p: Partner) => {
  const s = p.s ?? 1;
  let h = Math.min(50 * Math.sqrt(Math.max(1, s)), Math.sqrt((4300 * s) / p.ar));
  if (h * p.ar > 190) h = 190 / p.ar;
  return { height: Math.round(h), width: Math.round(h * p.ar) };
};

export default function PartnerRows() {
  return (
    <section className="prow" data-theme="light" aria-labelledby="prow-title">
      <div className="wrap prow__head">
        <h2 className="front-title reveal" id="prow-title">{FRONT_PARTNERS.title}</h2>
      </div>
      <div className="prow__rows reveal">
        {ROWS.map((row, r) => (
          <div className="prow__row" key={r}>
            {[0, 1].map((copy) => (
              <ul key={copy} aria-hidden={copy === 1 || undefined}>
                {row.map((p) => (
                  <li key={p.logo}>
                    {/* eslint-disable-next-line @next/next/no-img-element -- static SVG logos, nothing to optimise */}
                    <img src={`/partners/${p.logo}`} alt={copy ? '' : p.name} {...size(p)} loading="lazy" decoding="async" draggable={false} />
                  </li>
                ))}
              </ul>
            ))}
          </div>
        ))}
      </div>
      <div className="wrap prow__foot reveal">
        <Link className="btn btn--gold" href={FRONT_PARTNERS.link.href}>
          {FRONT_PARTNERS.link.label}
          <svg className="btn__arrow" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
        </Link>
      </div>
    </section>
  );
}
