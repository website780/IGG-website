import ServiceStory from '@/components/home/ServiceStory';
import AboutBand from '@/components/front/AboutBand';
import PartnerRows from '@/components/front/PartnerRows';
import SolutionTiles from '@/components/front/SolutionTiles';
import StackExplorer from '@/components/home/StackExplorer';
import Difference from '@/components/home/Difference';
import Industries from '@/components/front/Industries';
import Deliver from '@/components/front/Deliver';
import LifeAtIgg from '@/components/front/LifeAtIgg';
import ContactBand from '@/components/front/ContactBand';
import type { Viewport } from 'next';
import '@/styles/flow.css';
import '@/styles/ribbon.css';
import '@/styles/front.css';

// the homepage opens on the light 3D story, so the phone browser bar matches it here
export const viewport: Viewport = {
  themeColor: '#f1ecf9',
};

export default function HomePage() {
  return (
    <>
      {/* without JavaScript: no loader, no 3D, all copy visible */}
      <noscript>
        <style>{`.flow-loader{display:none}.flow{height:auto}.flow__stage{position:relative;container:none;height:auto;padding:120px var(--gutter) 70px;display:grid;gap:56px}.flow__hero,.flow__chapter{position:static;translate:none;width:auto}.flow__hero>p,.flow__actions,.flow__chapter,.flow__line>span,.reveal{opacity:1;transform:none;translate:none}.flow__pins,.flow__nav,.flow__skip{display:none}.rib{height:auto}.rib__stage{position:relative;container:none;height:auto;padding:70px var(--gutter)}.rib__copy{position:relative;left:auto;right:auto;top:auto;translate:none;width:auto}.rib__chaps{gap:48px}.rib__chap{grid-area:auto;opacity:1;visibility:visible;transform:none}.gulf__key,.life__lead{display:none}.life__end{opacity:1;visibility:visible}`}</style>
      </noscript>
      <ServiceStory />
      <AboutBand />
      <PartnerRows />
      <SolutionTiles />
      <StackExplorer />
      <Difference />
      <Industries />
      <Deliver />
      <LifeAtIgg />
      <ContactBand />
    </>
  );
}
