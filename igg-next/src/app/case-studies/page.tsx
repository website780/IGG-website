import type { Metadata } from 'next';
import Link from 'next/link';
import Cta from '@/components/home/Cta';
import CaseList from '@/components/inner/CaseList';
import PageHero from '@/components/inner/PageHero';
import { CASE_STUDIES, CASES_CTA, CASES_PAGE } from '@/content/cases';

export const metadata: Metadata = {
  title: 'Case studies',
  description: CASES_PAGE.description,
};

/*
 * Case studies: the headline figure from each engagement across the hero (each one opens its story),
 * then every engagement as a ruled row with its figures, filtered by service.
 */
export default function CaseStudiesPage() {
  return (
    <>
      <PageHero title={CASES_PAGE.title} lede={CASES_PAGE.lede} image={CASES_PAGE.hero}>
        <div className="figs" style={{ '--n': CASE_STUDIES.length } as React.CSSProperties}>
          {CASE_STUDIES.map((c) => (
            <Link key={c.slug} href={`/case-studies/${c.slug}`}>
              <b>{c.metrics[0].value}</b>
              <span>{c.metrics[0].label}<small>{c.client}</small></span>
            </Link>
          ))}
        </div>
      </PageHero>

      <section className="isec cases section--white" data-theme="light" aria-labelledby="cases-title">
        <div className="wrap">
          <h2 className="section-title cases__title reveal" id="cases-title">{CASES_PAGE.listTitle}</h2>
          <div className="reveal">
            <CaseList />
          </div>
        </div>
      </section>

      <Cta title={CASES_CTA.title} copy={CASES_CTA.copy} button={CASES_CTA.button} />
    </>
  );
}
