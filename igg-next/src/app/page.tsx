import InceptionStory from '@/components/home/InceptionStory';
import Partners from '@/components/home/Partners';
import Services from '@/components/home/Services';
import StackExplorer from '@/components/home/StackExplorer';
import DataHall from '@/components/home/DataHall';
import WhyIgg from '@/components/home/WhyIgg';
import AboutIgg from '@/components/home/AboutIgg';
import Cta from '@/components/home/Cta';
import type { Viewport } from 'next';

// the homepage opens on the dark purple 3D story, so the phone browser bar matches it here
export const viewport: Viewport = {
  themeColor: '#190b22',
};

export default function HomePage() {
  return (
    <>
      {/* without JavaScript: no loader, no 3D, all copy visible */}
      <noscript>
        <style>{`.loader{display:none}.hero__title .line>span,.hero .eyebrow,.hero__lede,.hero__actions,.reveal{opacity:1;transform:none}.hall{height:auto}.hall__stage{position:relative;height:auto}.hall__chapters{position:relative;display:grid;gap:56px;padding-block:24px 64px}.hall__chap{position:relative;opacity:1;visibility:visible;transform:none}.hall__typed span{width:auto}.hall__foot{display:none}`}</style>
      </noscript>
      <InceptionStory />
      <Partners />
      <Services />
      <StackExplorer />
      <DataHall />
      <WhyIgg />
      <AboutIgg />
      <Cta />
    </>
  );
}
