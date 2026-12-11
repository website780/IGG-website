import InceptionStory from './_lt/components/InceptionStory';
import Partners from './_lt/components/Partners';
import Services from './_lt/components/Services';
import StackExplorer from './_lt/components/StackExplorer';
import DataHall from './_lt/components/DataHall';
import WhyIgg from './_lt/components/WhyIgg';
import AboutIgg from './_lt/components/AboutIgg';
import Cta from './_lt/components/Cta';
import type { Metadata, Viewport } from 'next';
import './_lt/lt.css';
import './_lt/chrome.css';
import './overrides.css';

/*
 * /home-light: the homepage in light, the Redington grey-blue (#e6ecf1) and white from the 3D hero down,
 * with near-black ink for text and buttons and a steel-blue accent. Everything with colour is its own copy
 * in ./_lt (sections, both 3D scenes relit for a light studio, styles with lt-* classes), so this page,
 * /home-new and the live homepage (/) never share a colour. The words come from the same content file.
 * Kept out of search and not linked from the menu.
 */
export const metadata: Metadata = {
  title: 'Home (light)',
  robots: { index: false, follow: false },
};

export const viewport: Viewport = {
  themeColor: '#e6ecf1',
};

export default function HomeLightPage() {
  return (
    <div className="lt-page">
      {/* without JavaScript: no loader, no 3D, all copy visible */}
      <noscript>
        <style>{`.lt-loader{display:none}.lt-hero__title .lt-line>span,.lt-hero .lt-eyebrow,.lt-hero__lede,.lt-hero__actions,.reveal{opacity:1;transform:none}.lt-hall{height:auto}.lt-hall__stage{position:relative;height:auto}.lt-hall__chapters{position:relative;display:grid;gap:56px;padding-block:24px 64px}.lt-hall__chap{position:relative;opacity:1;visibility:visible;transform:none}.lt-hall__typed span{width:auto}.lt-hall__foot{display:none}`}</style>
      </noscript>
      <InceptionStory />
      <Partners />
      <Services />
      <StackExplorer />
      <DataHall />
      <WhyIgg />
      <AboutIgg />
      <Cta tone="white" />
    </div>
  );
}
