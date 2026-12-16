import ServiceStory from './_p3/components/ServiceStory';
import Partners from './_p3/components/Partners';
import Services from './_p3/components/Services';
import StackExplorer from './_p3/components/StackExplorer';
import Difference from './_p3/components/Difference';
import WhyIgg from './_p3/components/WhyIgg';
import AboutIgg from './_p3/components/AboutIgg';
import Cta from './_p3/components/Cta';
import type { Metadata, Viewport } from 'next';
import './_p3/p3.css';
import './_p3/charts.css';
import './_p3/stream.css';
import './_p3/service-cards.css';

/*
 * /home-3: one of the homepages for the client to choose from. Same sections, words and light colours as /, with
 * its own two animations. Everything it needs is its own copy in ./_p3 (classes p3-*), so work on one homepage
 * never changes another. Kept out of search and not linked from the menu.
 */
export const metadata: Metadata = {
  title: 'Home (version 3)',
  robots: { index: false, follow: false },
};

export const viewport: Viewport = {
  themeColor: '#f1ecf9',
};

export default function HomeThreePage() {
  return (
    <div className="p3-page">
      {/* without JavaScript: no loader, no animation, all copy visible */}
      <noscript>
        <style>{`.p3-flow-loader{display:none}.p3-flow{height:auto}.p3-flow__stage{position:relative;container:none;height:auto;padding:120px var(--gutter) 70px;display:grid;gap:56px}.p3-flow__hero,.p3-flow__chapter{position:static;translate:none;width:auto}.p3-flow__hero>p,.p3-flow__actions,.p3-flow__chapter,.p3-flow__line>span,.reveal{opacity:1;transform:none;translate:none}.p3-chart,.p3-stream,.p3-flow__pins,.p3-flow__nav,.p3-flow__skip{display:none}.p3-rib{height:auto}.p3-rib__stage{position:relative;container:none;height:auto;padding:70px var(--gutter)}.p3-rib__copy{position:relative;left:auto;right:auto;top:auto;translate:none;width:auto}.p3-rib__chaps{gap:48px}.p3-rib__chap{grid-area:auto;opacity:1;visibility:visible;transform:none}`}</style>
      </noscript>
      <ServiceStory />
      <Partners />
      <Services />
      <StackExplorer />
      <Difference />
      <WhyIgg />
      <AboutIgg />
      <Cta />
    </div>
  );
}
