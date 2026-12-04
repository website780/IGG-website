import type { Metadata } from 'next';
import Link from 'next/link';
import Cta from '@/components/home/Cta';
import { Arrow } from '@/components/inner/icons';
import PageHero from '@/components/inner/PageHero';
import LineLink from '@/components/ui/LineLink';
import { CASE_STUDIES } from '@/content/cases';
import { CLIENT_LOGOS, CLIENTS_CTA, CLIENTS_PAGE, CLIENTS_WORK } from '@/content/clients';

export const metadata: Metadata = {
  title: 'Our clientele',
  description: CLIENTS_PAGE.lede,
};

/*
 * Our clientele: the client logos on a ruled wall (each cell the same size, so no logo shouts), then the
 * case studies as the evidence behind the names, and a closing call to action.
 */
export default function ClientLogosPage() {
  return (
    <>
      <PageHero short title={CLIENTS_PAGE.title} lede={CLIENTS_PAGE.lede} />

      <section className="isec clients section--white" data-theme="light" aria-labelledby="clients-title">
        <div className="wrap">
          <h2 className="section-title clients__title reveal" id="clients-title">{CLIENTS_PAGE.logosTitle}</h2>
          <ul className="clients__wall reveal">
            {CLIENT_LOGOS.map((c) => (
              <li key={c.name}>
                {/* eslint-disable-next-line @next/next/no-img-element -- client logos from the current site, sized by CSS */}
                <img src={c.logo} alt={c.name} loading="lazy" decoding="async" />
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="isec more-cases section--tint" data-theme="light" aria-labelledby="clients-work-title">
        <div className="wrap">
          <div className="ihead ihead--split reveal">
            <div>
              <h2 className="section-title" id="clients-work-title">{CLIENTS_WORK.title}</h2>
              <p>{CLIENTS_WORK.copy}</p>
            </div>
            <LineLink href="/case-studies">All case studies</LineLink>
          </div>
          <ul className="more-cases__grid more-cases__grid--3">
            {CASE_STUDIES.map((o) => (
              <li key={o.slug} className="reveal">
                <Link className="icard more-cases__card" href={`/case-studies/${o.slug}`}>
                  <span className="meta">{o.client}, {o.industry.toLowerCase()}</span>
                  <h3>{o.title}</h3>
                  <div className="more-cases__fig">
                    <b>{o.metrics[0].value}</b>
                    <span>{o.metrics[0].label}</span>
                  </div>
                  <span className="more">Read the case study<Arrow /></span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <Cta title={CLIENTS_CTA.title} copy={CLIENTS_CTA.copy} button={CLIENTS_CTA.button} tone="white" />
    </>
  );
}
