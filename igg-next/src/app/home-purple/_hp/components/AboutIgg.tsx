import Photo from '@/components/Photo';
import LineLink from './LineLink';
import { ABOUT } from '../content';

/*
 * A short About IGG section, laid out like Thoughtworks' About page: the heading and a link on the left,
 * a two-paragraph introduction on the right, and one wide office photo across the full width below.
 * The team itself lives on the About page; this only says who runs IGG and links there.
 */
export default function AboutIgg() {
  return (
    <section className="hp-about hp-section--white" data-theme="light" aria-labelledby="about-title">
      <div className="hp-wrap">
        <div className="hp-about__grid">
          <div className="hp-about__head reveal">
            <h2 className="hp-section-title" id="about-title">{ABOUT.title}</h2>
            <LineLink href={ABOUT.link.href}>{ABOUT.link.label}</LineLink>
          </div>
          <div className="hp-about__text reveal">
            <p className="hp-about__lead">{ABOUT.lead}</p>
            <p>{ABOUT.copy}</p>
          </div>
        </div>

        <div className="hp-about__photo reveal">
          <Photo photo={ABOUT.photo.image} alt={ABOUT.photo.alt} fill sizes="(max-width: 1400px) 100vw, 1400px" pos={ABOUT.photo.pos} />
        </div>
      </div>
    </section>
  );
}
