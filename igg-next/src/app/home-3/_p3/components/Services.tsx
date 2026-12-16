import Link from 'next/link';
import Photo from '@/components/Photo';
import LineLink from './LineLink';
import { PILLARS, SERVICES, type PillarId } from '../content';
import { SERVICE_PHOTOS } from '../service-photos';

/* how wide each photo is drawn: the cards are taller than a photo of their width would be, so the narrow ones
   (and every card on a phone) are cropped at the sides and need a file wider than the card */
const WIDE = '(max-width: 600px) 600px, (max-width: 900px) 100vw, 800px';
const NARROW = '(max-width: 600px) 600px, 660px';
const SIZES: Record<PillarId, string> = { managed: WIDE, security: NARROW, cloud: NARROW, data: WIDE };

/*
 * The four service pillars as a grid of photo cards in two sizes. The photo fills the card, and the heading and
 * a line on what it covers sit at its foot. Wide cards sit at opposite corners so the grid reads as a balanced block.
 */
export default function Services() {
  return (
    <section className="p3-services p3-section--tint" data-theme="light" aria-labelledby="services-title">
      <div className="p3-wrap">
        <div className="p3-split-head reveal">
          <h2 className="p3-section-title" id="services-title">{SERVICES.title}</h2>
          <LineLink href={SERVICES.link.href}>{SERVICES.link.label}</LineLink>
        </div>
        <div className="p3-bento">
          {PILLARS.map((p) => (
            <Link key={p.id} href={p.href} className={`p3-bento__card p3-bento__card--${p.id} p3-svc-card reveal`}>
              {/* the heading says what the card is, so the photo is left out for screen readers */}
              <Photo photo={SERVICE_PHOTOS[p.id].photo} pos={SERVICE_PHOTOS[p.id].pos} alt="" sizes={SIZES[p.id]} fill />
              <div className="p3-svc-card__text">
                <h3>{p.title}</h3>
                <p>{p.summary}</p>
              </div>
              <span className="p3-bento__go" aria-hidden="true">
                <svg viewBox="0 0 24 24"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
              </span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
