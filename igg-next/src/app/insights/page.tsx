import type { Metadata } from 'next';
import Cta from '@/components/home/Cta';
import InsightList from '@/components/inner/InsightList';
import PageHero from '@/components/inner/PageHero';
import { INSIGHTS_PAGE } from '@/content/insights';

export const metadata: Metadata = {
  title: 'Insights',
  description: INSIGHTS_PAGE.description,
};

/* Insights: a short hero, then every article in an editorial list filtered by topic. */
export default function InsightsPage() {
  return (
    <>
      <PageHero title={INSIGHTS_PAGE.title} lede={INSIGHTS_PAGE.lede} image={INSIGHTS_PAGE.hero} />
      <section className="isec insights section--white" data-theme="light" aria-label="Articles">
        <div className="wrap reveal">
          <InsightList />
        </div>
      </section>
      <Cta />
    </>
  );
}
