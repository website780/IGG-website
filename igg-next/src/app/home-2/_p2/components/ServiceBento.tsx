import Link from 'next/link';
import { FRONT_SOLUTIONS } from '@/content/front';
import type { PillarId } from '../content';
import BentoArt from './BentoArt';

/*
 * IGG's four services: the main homepage's section, with the same heading, names, lines and links, laid out as a bento
 * grid (the user's pick, 17 Dec): one big card for Managed IT, a wide one for Cybersecurity and two small ones. Each card
 * is filled with the main homepage's kind of tile picture, lit shapes in the card's colour (BentoArt), with the words at
 * the top as on the main homepage's tiles. Earlier versions are kept: ServiceBentoArt (drawn moving pictures) and
 * ServiceBentoPhoto (full photos). Each card is one link; under the pointer its shapes move.
 */
export default function ServiceBento() {
  return (
    <section className="p2-sb p2-sb--tile" data-theme="light" aria-labelledby="sb-title">
      <div className="p2-wrap">
        <h2 className="p2-section-title p2-sb__title reveal" id="sb-title">{FRONT_SOLUTIONS.title}</h2>
        <ul className="p2-sb__grid">
          {FRONT_SOLUTIONS.tiles.map((t, i) => (
            <li className={`p2-sb__item p2-sb__item--${t.art} reveal`} key={t.art} style={{ '--d': `${i * 90}ms` } as React.CSSProperties}>
              <Link className="p2-sb__card" href={t.href}>
                <BentoArt id={t.art as PillarId} />
                <div className="p2-sb__top">
                  <span className="p2-sb__num">{String(i + 1).padStart(2, '0')}</span>
                  <span className="p2-sb__go" aria-hidden="true">
                    <svg viewBox="0 0 24 24"><path d="M7 17 17 7M9 7h8v8" /></svg>
                  </span>
                </div>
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
