import InceptionStory from './_hp/components/InceptionStory';
import Partners from './_hp/components/Partners';
import Services from './_hp/components/Services';
import StackExplorer from './_hp/components/StackExplorer';
import DataHall from './_hp/components/DataHall';
import WhyIgg from './_hp/components/WhyIgg';
import AboutIgg from './_hp/components/AboutIgg';
import Cta from './_hp/components/Cta';
import type { Metadata, Viewport } from 'next';
import './_hp/hp.css';

/*
 * /home-purple: the safe copy of the dark purple homepage as it stood on 16 December 2026, before its two
 * animations were replaced on /. Sections, 3D scenes, styles (hp-* classes) and words are all its own in
 * ./_hp, so work on the live homepage never changes it. Kept out of search and not linked from the menu.
 */
export const metadata: Metadata = {
  title: 'Home (purple)',
  robots: { index: false, follow: false },
};

export const viewport: Viewport = {
  themeColor: '#190b22',
};

export default function HomePurplePage() {
  return (
    <div className="hp-page">
      {/* without JavaScript: no loader, no 3D, all copy visible */}
      <noscript>
        <style>{`.hp-loader{display:none}.hp-hero__title .hp-line>span,.hp-hero__lede,.hp-hero__actions,.reveal{opacity:1;transform:none}.hp-hall{height:auto}.hp-hall__stage{position:relative;height:auto}.hp-hall__chapters{position:relative;display:grid;gap:56px;padding-block:24px 64px}.hp-hall__chap{position:relative;opacity:1;visibility:visible;transform:none}.hp-hall__foot{display:none}`}</style>
      </noscript>
      <InceptionStory />
      <Partners />
      <Services />
      <StackExplorer />
      <DataHall />
      <WhyIgg />
      <AboutIgg />
      <Cta />
    </div>
  );
}
