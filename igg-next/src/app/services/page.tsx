import type { Metadata } from 'next';
import Link from 'next/link';
import Cta from '@/components/home/Cta';
import ServiceArt from '@/components/home/ServiceArt';
import AnchorLink from '@/components/inner/AnchorLink';
import { Arrow, ArrowDown, CheckList } from '@/components/inner/icons';
import LiveArea from '@/components/inner/LiveArea';
import PageHero from '@/components/inner/PageHero';
import SubNav from '@/components/inner/SubNav';
import LineLink from '@/components/ui/LineLink';
import { PRACTICE, SERVICE_PILLARS, SERVICES_PAGE } from '@/content/services';

export const metadata: Metadata = {
  title: 'Services',
  description: SERVICES_PAGE.lede,
};

/*
 * Services: the four pillars, each a section of its own (the header menu, footer and homepage link to
 * their anchors), then the seven practice areas as ruled rows.
 * Each pillar pairs its list with the product-style visual from the homepage card, what the Intelligence
 * Layer adds to it, and the case study that shows it working. Visuals alternate sides.
 */
export default function ServicesPage() {
  return (
    <>
      <PageHero
        title={SERVICES_PAGE.title}
        lede={SERVICES_PAGE.lede}
        actions={<Link className="btn btn--gold btn--lg" href="/contact">Talk to us</Link>}
        aside={
          <div>
            <p className="svc-index__title">{SERVICES_PAGE.indexTitle}</p>
            <ul className="hindex">
              {SERVICE_PILLARS.map((p) => (
                <li key={p.anchor}>
                  <AnchorLink id={p.anchor}>
                    <strong>{p.title}</strong>
                    <span>{p.short}</span>
                    <ArrowDown />
                  </AnchorLink>
                </li>
              ))}
            </ul>
          </div>
        }
      />

      <SubNav
        title="Services"
        items={[...SERVICE_PILLARS.map((p) => ({ id: p.anchor, label: p.nav })), { id: PRACTICE.anchor, label: PRACTICE.nav }]}
      />

      {SERVICE_PILLARS.map((p, i) => (
        <section
          key={p.anchor}
          id={p.anchor}
          className={`isec svc ${i % 2 ? 'svc--flip section--tint' : 'section--white'}`}
          data-theme="light"
          aria-labelledby={`${p.anchor}-title`}
        >
          <div className="wrap svc__grid">
            <div className="svc__text reveal">
              <h2 className="section-title" id={`${p.anchor}-title`}>{p.title}</h2>
              <p className="svc__intro">{p.intro}</p>
              <h3 className="svc__label">What we run</h3>
              <CheckList items={p.items} />
              <div className="svc__layer">
                <p className="svc__layer-head">With the Intelligence Layer: {p.layer.title.toLowerCase()}</p>
                <p>{p.layer.text}</p>
                <LineLink href="/intelligence-layer">How the Intelligence Layer works</LineLink>
              </div>
            </div>
            <div className="svc__side reveal">
              <LiveArea className="svc__art">
                <div className="bento__art" aria-hidden="true"><ServiceArt id={p.art} /></div>
              </LiveArea>
              <Link className="svc__story" href={p.story.href}>
                <span className="meta meta--muted">Case study</span>
                <strong>{p.story.title}</strong>
                <Arrow />
              </Link>
            </div>
          </div>
        </section>
      ))}

      <section id={PRACTICE.anchor} className="isec practice section--white" data-theme="light" aria-labelledby="practice-title">
        <div className="wrap">
          <div className="ihead reveal">
            <h2 className="section-title" id="practice-title">{PRACTICE.title}</h2>
            <p>{PRACTICE.copy}</p>
          </div>
          <ul className="practice__rows">
            {PRACTICE.areas.map((a) => (
              <li key={a.title} className="practice__row reveal">
                <div>
                  <h3>{a.title}</h3>
                  <p>{a.scope}</p>
                </div>
                <CheckList items={a.items} />
              </li>
            ))}
          </ul>
        </div>
      </section>

      <Cta />
    </>
  );
}
