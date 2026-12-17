import Link from 'next/link';
import Photo from '@/components/Photo';
import { FRONT_ABOUT } from '@/content/front';
import { heroIntelligenceCity } from '@/content/photos';

/*
 * Who IGG is: the main homepage's About, with the same words and figures, told with a photograph and flat colour
 * instead of a map. The words sit on the left beside a large photo, and the three figures stand as solid blocks of
 * the opening's colours across the foot of the photo, reaching a little past its left edge.
 * Photo by Vitaly Gariev, free under the Unsplash licence (also the Intelligence Layer page's hero).
 */
const COLOURS = ['blue', 'green', 'red'];

export default function AboutBlocks() {
  return (
    <section className="p2-ab" data-theme="light" id="after-story" aria-labelledby="ab-title">
      <div className="p2-wrap">
        <div className="p2-ab__top">
          <div className="p2-ab__text">
            <h2 className="p2-section-title reveal" id="ab-title">{FRONT_ABOUT.title}</h2>
            <p className="reveal">{FRONT_ABOUT.copy}</p>
            <div className="reveal">
              <Link className="p2-btn p2-btn--gold" href={FRONT_ABOUT.link.href}>
                {FRONT_ABOUT.link.label}
                <svg className="p2-btn__arrow" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
              </Link>
            </div>
          </div>
          <div className="p2-ab__photo reveal">
            <Photo photo={heroIntelligenceCity} alt="A woman working at her laptop by a high-rise window, the city behind her" sizes="(max-width: 900px) 100vw, 60vw" fill pos="60% 34%" />
          </div>
          <dl className="p2-ab__figures">
            {FRONT_ABOUT.figures.map((f, i) => (
              <div className={`p2-ab__fig p2-ab__fig--${COLOURS[i]} reveal`} key={f.label}>
                {/* the label comes first, as a list needs, and shows under the figure */}
                <dt>{f.label}</dt>
                <dd>{f.value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
}
