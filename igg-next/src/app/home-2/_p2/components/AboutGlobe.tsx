import Link from 'next/link';
import Globe from './Globe';
import { ABOUT } from '../about';

/*
 * Who IGG is: the main homepage's About, with the same words and figures, told with a turning globe instead of a flat
 * map. The words and the three figures sit on the left; the globe fills the right. On phones the globe comes between
 * the words and the figures.
 */
export default function AboutGlobe() {
  return (
    <section className="p2-ag" data-theme="light" id="after-story" aria-labelledby="ag-title">
      <div className="p2-wrap p2-ag__grid">
        <div className="p2-ag__text">
          <h2 className="p2-section-title reveal" id="ag-title">{ABOUT.title}</h2>
          <p className="reveal">{ABOUT.copy}</p>
          <div className="reveal">
            <Link className="p2-btn p2-btn--gold" href={ABOUT.link.href}>
              {ABOUT.link.label}
              <svg className="p2-btn__arrow" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
            </Link>
          </div>
        </div>

        <div className="p2-ag__globe">
          <Globe />
        </div>

        <dl className="p2-ag__figs">
          {ABOUT.figures.map((f) => (
            <div className="p2-ag__fig reveal" key={f.label}>
              {/* the label comes first, as a list needs, and shows under the figure */}
              <dt>{f.label}</dt>
              <dd>{f.value}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
