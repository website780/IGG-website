import Link from 'next/link';
import { FRONT_INDUSTRIES, type IndustryIcon } from '@/content/front';

/*
 * The sectors IGG works in, with the main homepage's words: a grid of white cards, each with a line icon on a soft
 * tile of its own colour and the sector's name, after Evren Cloud's "Built for every sector" (the user's pick, 17 Dec).
 * The tints are this page's colours only: lilac, light blue, sky, pink and violet. Three across, two on phones with the
 * icon above the name. The photo row version is kept as IndustryReel.
 */
const TINTS = ['lilac', 'blue', 'sky', 'pink', 'violet'] as const;

/* line icons on a 24 grid */
const ICON: Record<IndustryIcon, string> = {
  bank: 'M3 9.5 12 4l9 5.5M5 10.5v7M9.7 10.5v7M14.3 10.5v7M19 10.5v7M3 20.5h18',
  finance: 'M4 7.5A2.5 2.5 0 0 1 6.5 5H17v4M4 7.5v10A2.5 2.5 0 0 0 6.5 20H20V9H6.5A2.5 2.5 0 0 1 4 7.5ZM16 14.5h1',
  professional: 'M4 8h16v11H4zM9 8V5.5h6V8M4 13h16M11 13v2h2v-2',
  government: 'M12 3v3M7 11a5 5 0 0 1 10 0M4 11h16M6 11v7M10 11v7M14 11v7M18 11v7M3 20.5h18',
  health: 'M7 4h10a3 3 0 0 1 3 3v10a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3V7a3 3 0 0 1 3-3ZM12 8.5v7M8.5 12h7',
  factory: 'M3 20.5h18M4 20.5V11l5 3v-3l5 3v-3l5 3V4h1.5v16.5M8 17.5h1.5M12 17.5h1.5',
  retail: 'M5.5 8h13l-1 12h-11zM9 8V6.5a3 3 0 0 1 6 0V8',
  logistics: 'M3 6h11v10H3zM14 10h4l3 3v3h-7M7 19.5a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3ZM17 19.5a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3Z',
  property: 'M4 20.5V5l8-2v17.5M12 9l8 2v9.5M3 20.5h18M7.5 8h1M7.5 11.5h1M7.5 15h1M15.5 14h1M15.5 17h1',
};

export default function IndustryGrid() {
  return (
    <section className="p2-ig" data-theme="light" aria-labelledby="ig-title">
      <div className="p2-wrap">
        <div className="p2-ig__head">
          <div className="reveal">
            <h2 className="p2-section-title" id="ig-title">{FRONT_INDUSTRIES.title}</h2>
            <p>{FRONT_INDUSTRIES.copy}</p>
          </div>
          <div className="reveal" style={{ '--d': '120ms' } as React.CSSProperties}>
            <Link className="p2-btn p2-btn--gold" href={FRONT_INDUSTRIES.link.href}>
              {FRONT_INDUSTRIES.link.label}
              <svg className="p2-btn__arrow" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
            </Link>
          </div>
        </div>
        <ul className="p2-ig__grid">
          {FRONT_INDUSTRIES.items.map((t, i) => (
            <li key={t.icon} className={`p2-ig__card p2-ig__card--${TINTS[i % TINTS.length]} reveal`} style={{ '--d': `${(i % 3) * 70 + Math.floor(i / 3) * 90}ms` } as React.CSSProperties}>
              <span className="p2-ig__icon">
                <svg viewBox="0 0 24 24" aria-hidden="true"><path d={ICON[t.icon]} /></svg>
              </span>
              <span className="p2-ig__name">{t.name}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
