import Opening from './_p2/components/Opening';
import AboutGlobe from './_p2/components/AboutGlobe';
import PartnerFlip from './_p2/components/PartnerFlip';
import ServiceBento from './_p2/components/ServiceBento';
import LayerFold from './_p2/components/LayerFold';
import DifferenceScroll from './_p2/components/DifferenceScroll';
import IndustryGrid from './_p2/components/IndustryGrid';
import DeliverSwitch from './_p2/components/DeliverSwitch';
import WhyProof from './_p2/components/WhyProof';
import Cta from './_p2/components/Cta';
import type { Metadata, Viewport } from 'next';
import './_p2/p2.css';
import './_p2/opening.css';
import './_p2/about-partners.css';
import './_p2/about-globe.css';
import './_p2/partner-flip.css';
import './_p2/service-bento.css';
import './_p2/layer-fold.css';
import './_p2/difference.css';
import './_p2/industry-grid.css';
import './_p2/deliver-switch.css';
import './_p2/why-proof.css';
import './_p2/night.css';
import './_p2/service-cards.css';

/*
 * /home-2: one of the homepages for the client to choose from, led by film, people and flat colour. It has the main
 * homepage's sections in the same order, each in a design of its own, and is being rebuilt one section at a time; the
 * sections not yet rebuilt are still the earlier ones. As it was before is at /home-2-old. Everything it needs is its own copy in ./_p2
 * (classes p2-*), so work on one homepage never changes another. Kept out of search and not linked from the menu.
 */
export const metadata: Metadata = {
  title: 'Home (version 2)',
  robots: { index: false, follow: false },
};

export const viewport: Viewport = {
  themeColor: '#100a16',
};

export default function HomeTwoPage() {
  return (
    <div className="p2-page">
      {/* without JavaScript: no loader, no animation, all copy visible */}
      <noscript>
        <style>{`.p2-open{height:auto}.p2-open__stage{position:relative;container:none;height:auto;overflow:visible}.p2-open__panes{height:60vh;position:relative;inset:auto}.p2-open__block,.p2-open:not(.p2-is-ready) .p2-open__block:not(.p2-open__block--hero){position:static;visibility:visible;width:auto;max-width:none}.p2-open__skip{display:none}.reveal{opacity:1;transform:none;translate:none}.p2-night__scene{display:none}.p2-rib{height:auto}.p2-rib__stage{position:relative;container:none;height:auto;padding:70px var(--gutter)}.p2-rib__copy{position:relative;left:auto;right:auto;top:auto;translate:none;width:auto}.p2-rib__chaps{gap:48px}.p2-rib__chap{grid-area:auto;opacity:1;visibility:visible;transform:none}.p2-pw__wall li{opacity:1;transform:none}`}</style>
      </noscript>
      <Opening />
      <AboutGlobe />
      <PartnerFlip />
      <ServiceBento />
      <LayerFold />
      {/* not on the main homepage: placed here so a dark section breaks the run of light ones (17 Dec, after Team Computers) */}
      <WhyProof />
      <DifferenceScroll />
      <IndustryGrid />
      <DeliverSwitch />
      <Cta />
    </div>
  );
}
