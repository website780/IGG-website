import InceptionStory from './_gb/components/InceptionStory';
import Partners from './_gb/components/Partners';
import Services from './_gb/components/Services';
import StackExplorer from './_gb/components/StackExplorer';
import DataHall from './_gb/components/DataHall';
import WhyIgg from './_gb/components/WhyIgg';
import AboutIgg from './_gb/components/AboutIgg';
import Cta from './_gb/components/Cta';
import type { Metadata, Viewport } from 'next';
import './_gb/gb.css';
import './_gb/chrome.css';
import './overrides.css';

/*
 * /home-new: the homepage in the Redington grey-blue (#e6ecf1) and near-black instead of purple.
 * Everything with colour is its own copy in ./_gb (sections, both 3D scenes, styles with gb-* classes),
 * so this page and the live homepage (/) never share a colour. The words come from the same content
 * file. Kept out of search and not linked from the menu.
 */
export const metadata: Metadata = {
  title: 'Home (grey-blue)',
  robots: { index: false, follow: false },
};

export const viewport: Viewport = {
  themeColor: '#0a0d10',
};

export default function HomeNewPage() {
  return (
    <div className="gb-page">
      {/* without JavaScript: no loader, no 3D, all copy visible */}
      <noscript>
        <style>{`.gb-loader{display:none}.gb-hero__title .gb-line>span,.gb-hero .gb-eyebrow,.gb-hero__lede,.gb-hero__actions,.reveal{opacity:1;transform:none}.gb-hall{height:auto}.gb-hall__stage{position:relative;height:auto}.gb-hall__chapters{position:relative;display:grid;gap:56px;padding-block:24px 64px}.gb-hall__chap{position:relative;opacity:1;visibility:visible;transform:none}.gb-hall__typed span{width:auto}.gb-hall__foot{display:none}`}</style>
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
