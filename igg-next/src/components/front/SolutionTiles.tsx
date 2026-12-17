import Link from 'next/link';
import { FRONT_SOLUTIONS } from '@/content/front';
import TileArt from './TileArt';

/* IGG's four services as tall tiles, each with its own colour and picture. */
export default function SolutionTiles() {
  return (
    <section className="tiles" data-theme="light" aria-labelledby="tiles-title">
      <div className="wrap tiles__wrap">
        <h2 className="front-title tiles__title reveal" id="tiles-title">{FRONT_SOLUTIONS.title}</h2>
        <ul className="tiles__grid">
          {FRONT_SOLUTIONS.tiles.map((t) => (
            <li key={t.art} className="reveal">
              <Link className={`tile tile--${t.art}`} href={t.href}>
                <TileArt id={t.art} />
                <h3>{t.title}</h3>
                <p>{t.text}</p>
                <span className="tile__go" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M5 12h14M13 6l6 6-6 6" /></svg></span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
