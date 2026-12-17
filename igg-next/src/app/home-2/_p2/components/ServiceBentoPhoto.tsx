import Link from 'next/link';
import Photo from '@/components/Photo';
import { FRONT_SOLUTIONS } from '@/content/front';
import { serviceAnalytics, serviceColleagues, serviceEngineers, serviceSupport, type Photo as PhotoData } from '@/content/photos';
import type { PillarId } from '../content';

/*
 * The photo that fills each card: people at work on software, not hardware (the user found server and cable photos
 * "too hardwary", 17 Dec). All four are free Unsplash photos, kept at 2000px in src/assets/photos.
 * pos keeps the subject in the crop, as each card shows only part of its photo.
 */
const PHOTOS: Record<PillarId, { photo: PhotoData; pos: string; sizes: string }> = {
  // https://unsplash.com/photos/4edOy1dya1c: a colleague helping another at his laptop in an open office
  managed: { photo: serviceSupport, pos: '52% 22%', sizes: '(max-width: 600px) calc(100vw - 40px), (max-width: 1000px) calc(100vw - 80px), 600px' },
  // https://unsplash.com/photos/HQRrEUTBfaU: two engineers going over code on their screens
  security: { photo: serviceEngineers, pos: '50% 22%', sizes: '(max-width: 600px) calc(100vw - 40px), (max-width: 1000px) calc(100vw - 80px), 600px' },
  // https://unsplash.com/photos/7aRaTGnWcCU: two colleagues working together at a laptop and a tablet
  cloud: { photo: serviceColleagues, pos: '50% 20%', sizes: '(max-width: 600px) calc(100vw - 40px), (max-width: 1000px) 50vw, 300px' },
  // https://unsplash.com/photos/KNQUEQwTCY4: charts on a laptop at an office desk
  data: { photo: serviceAnalytics, pos: '62% 50%', sizes: '(max-width: 600px) calc(100vw - 40px), (max-width: 1000px) 50vw, 300px' },
};

/*
 * IGG's four services: the main homepage's section, with the same heading, names, lines and links, laid out as a bento
 * grid (the user's pick, 17 Dec): one big card for Managed IT, a wide one for Cybersecurity and two small ones. Each card
 * is a full photo with only a neutral dark fade rising from the bottom behind the words, no colour over it (the user,
 * 17 Dec). Kept, not shown: the user then asked for the main homepage's kind of tile picture instead (see ServiceBento).
 * Each card is one link.
 */
export default function ServiceBentoPhoto() {
  return (
    <section className="p2-sb p2-sb--photo" data-theme="light" aria-labelledby="sb-title">
      <div className="p2-wrap">
        <h2 className="p2-section-title p2-sb__title reveal" id="sb-title">{FRONT_SOLUTIONS.title}</h2>
        <ul className="p2-sb__grid">
          {FRONT_SOLUTIONS.tiles.map((t, i) => {
            const p = PHOTOS[t.art as PillarId];
            return (
              <li className={`p2-sb__item p2-sb__item--${t.art} reveal`} key={t.art} style={{ '--d': `${i * 90}ms` } as React.CSSProperties}>
                <Link className="p2-sb__card" href={t.href}>
                  {/* the heading says what the card is, so the photo is left out for screen readers */}
                  <div className="p2-sb__bg"><Photo photo={p.photo} pos={p.pos} alt="" sizes={p.sizes} fill /></div>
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
            );
          })}
        </ul>
      </div>
    </section>
  );
}
