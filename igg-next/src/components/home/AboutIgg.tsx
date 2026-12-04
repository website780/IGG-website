import LineLink from '@/components/ui/LineLink';
import { ABOUT } from '@/content/home';

/*
 * A short About IGG section, laid out like Thoughtworks' About page: the heading and a link on the left,
 * a two-paragraph introduction on the right, and one wide office photo across the full width below.
 * The team itself lives on the About page; this only says who runs IGG and links there.
 */
export default function AboutIgg() {
  return (
    <section className="about section--white" data-theme="light" aria-labelledby="about-title">
      <div className="wrap">
        <div className="about__grid">
          <div className="about__head reveal">
            <h2 className="section-title" id="about-title">{ABOUT.title}</h2>
            <LineLink href={ABOUT.link.href}>{ABOUT.link.label}</LineLink>
          </div>
          <div className="about__text reveal">
            <p className="about__lead">{ABOUT.lead}</p>
            <p>{ABOUT.copy}</p>
          </div>
        </div>

        <div className="about__photo reveal">
          {/* eslint-disable-next-line @next/next/no-img-element -- remote stock photo, sized by CSS */}
          <img
            src={ABOUT.photo.image}
            alt={ABOUT.photo.alt}
            loading="lazy"
            decoding="async"
            style={ABOUT.photo.pos ? { objectPosition: ABOUT.photo.pos } : undefined}
          />
        </div>
      </div>
    </section>
  );
}
