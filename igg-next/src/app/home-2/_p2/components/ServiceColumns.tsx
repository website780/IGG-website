import Link from 'next/link';
import { FRONT_SOLUTIONS } from '@/content/front';

/*
 * IGG's four services: the main homepage's section, with the same heading, names, lines and links, set out the way
 * Kyndryl's "how kyndryl helps" is (the user's pick, 17 Dec; the huge words above it were taken out on their word):
 * four columns, each with a large outlined number, the service's name, its line and a link, on the main homepage's
 * light wash (cream to pale aqua) with purple numbers and links.
 * Each column is one link; under the pointer its rule runs across in purple and its number fills.
 */
export default function ServiceColumns() {
  return (
    <section className="p2-sv" data-theme="light" aria-labelledby="sv-title">
      <div className="p2-wrap">
        <h2 className="p2-section-title p2-sv__title reveal" id="sv-title">{FRONT_SOLUTIONS.title}</h2>
        <ul className="p2-sv__cols">
          {FRONT_SOLUTIONS.tiles.map((t, i) => (
            <li className="reveal" key={t.art}>
              <Link className="p2-sv__col" href={t.href}>
                <span className="p2-sv__num" aria-hidden="true">{String(i + 1).padStart(2, '0')}</span>
                <h3>{t.title}</h3>
                <p>{t.text}</p>
                <span className="p2-sv__more">
                  Explore<span className="p2-sr-only"> {t.title}</span>
                  <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
