import ServiceStory from './_p2/components/ServiceStory';
import Partners from './_p2/components/Partners';
import Services from './_p2/components/Services';
import StackExplorer from './_p2/components/StackExplorer';
import Night from './_p2/components/Night';
import WhyIgg from './_p2/components/WhyIgg';
import AboutIgg from './_p2/components/AboutIgg';
import Cta from './_p2/components/Cta';
import type { Metadata, Viewport } from 'next';
import './_p2/p2.css';
import './_p2/desk.css';
import './_p2/night.css';
import './_p2/service-cards.css';

/*
 * /home-2-old: /home-2 as it was on 17 December 2026, kept until the client picks a homepage.
 * One of the homepages for the client to choose from. Same sections and light colours as /, with its
 * own two animations and words beside them that say what they show. Everything it needs is its own copy in ./_p2 (classes p2-*), so work on one homepage
 * never changes another. Kept out of search and not linked from the menu.
 */
export const metadata: Metadata = {
  title: 'Home (version 2, before the film redesign)',
  robots: { index: false, follow: false },
};

export const viewport: Viewport = {
  themeColor: '#f1ecf9',
};

export default function HomeTwoPage() {
  return (
    <div className="p2-page">
      {/* without JavaScript: no loader, no animation, all copy visible */}
      <noscript>
        <style>{`.p2-flow-loader{display:none}.p2-flow{height:auto}.p2-flow__stage{position:relative;container:none;height:auto;padding:120px var(--gutter) 70px;display:grid;gap:56px}.p2-flow__hero,.p2-flow__chapter{position:static;translate:none;width:auto}.p2-flow__hero>p,.p2-flow__actions,.p2-flow__chapter,.p2-flow__line>span,.reveal{opacity:1;transform:none;translate:none}.p2-desk,.p2-night__scene,.p2-flow__nav,.p2-flow__skip{display:none}.p2-rib{height:auto}.p2-rib__stage{position:relative;container:none;height:auto;padding:70px var(--gutter)}.p2-rib__copy{position:relative;left:auto;right:auto;top:auto;translate:none;width:auto}.p2-rib__chaps{gap:48px}.p2-rib__chap{grid-area:auto;opacity:1;visibility:visible;transform:none}`}</style>
      </noscript>
      <ServiceStory />
      <Partners />
      <Services />
      <StackExplorer />
      <Night />
      <WhyIgg />
      <AboutIgg />
      <Cta />
    </div>
  );
}
