import type { Metadata } from 'next';
import Link from 'next/link';
import Cta from '@/components/home/Cta';
import AnchorLink from '@/components/inner/AnchorLink';
import CapabilityArt from '@/components/inner/CapabilityArt';
import { AreaIcon, Arrow, CheckList } from '@/components/inner/icons';
import LayerStory from '@/components/inner/LayerStory';
import PageHero from '@/components/inner/PageHero';
import { IL_CAPABILITIES, IL_CTA, IL_DIFFERENCE, IL_HOW, IL_PAGE, IL_PROOF } from '@/content/intelligence';

export const metadata: Metadata = {
  title: 'Intelligence Layer',
  description: IL_PAGE.description,
};

/*
 * Intelligence Layer: the photo hero, how the layer works told through four example problems, then what
 * the layer changes against a standard IT service, its five capabilities (each with a small drawing),
 * the two case studies where it shows, and the client's own closing line.
 */
export default function IntelligenceLayerPage() {
  return (
    <>
      <PageHero
        title={IL_PAGE.title}
        lede={IL_PAGE.lede}
        image={IL_PAGE.hero}
        actions={
          <>
            <Link className="btn btn--gold btn--lg" href="/contact">Talk to us</Link>
            <AnchorLink id={IL_DIFFERENCE.id} className="line-link">What changes with the layer</AnchorLink>
          </>
        }
      />

      <section id={IL_HOW.id} className="isec section--tint" data-theme="light" aria-labelledby="how-title">
        <div className="wrap">
          <div className="ihead ihead--center reveal">
            <h2 className="section-title" id="how-title">{IL_HOW.title}</h2>
            <p>{IL_HOW.copy}</p>
          </div>
          <LayerStory />
        </div>
      </section>

      <section id={IL_DIFFERENCE.id} className="isec ildiff section--white" data-theme="light" aria-labelledby="ildiff-title">
        <div className="wrap">
          <div className="ildiff__head reveal">
            <h2 className="section-title" id="ildiff-title">{IL_DIFFERENCE.title}</h2>
            <p>{IL_DIFFERENCE.copy}</p>
          </div>
          <div className="ildiff__board reveal" role="table" aria-label="A standard IT service compared with IGG's Intelligence Layer">
            <div className="ildiff__row ildiff__row--head" role="row">
              <span className="ildiff__topic" role="columnheader">{IL_DIFFERENCE.compareHead.topic}</span>
              <span className="ildiff__std" role="columnheader">{IL_DIFFERENCE.compareHead.standard}</span>
              <span className="ildiff__igg" role="columnheader">{IL_DIFFERENCE.compareHead.igg}</span>
            </div>
            {IL_DIFFERENCE.compare.map((r) => (
              <div key={r.topic} className="ildiff__row" role="row">
                <span className="ildiff__topic" role="rowheader">
                  <span className="ildiff__icon"><AreaIcon id={r.icon} /></span>
                  {r.topic}
                </span>
                <span className="ildiff__std" role="cell" data-label={IL_DIFFERENCE.compareHead.standard}>{r.standard}</span>
                <span className="ildiff__igg" role="cell" data-label={IL_DIFFERENCE.compareHead.igg}>
                  <span className="ildiff__turn"><Arrow /></span>
                  {r.igg}
                </span>
              </div>
            ))}
          </div>
          <CheckList items={IL_DIFFERENCE.principles} className="ildiff__principles reveal" />
        </div>
      </section>

      <section id={IL_CAPABILITIES.id} className="isec ilcap section--tint" data-theme="light" aria-labelledby="ilcap-title">
        <div className="wrap">
          <div className="ihead reveal">
            <h2 className="section-title" id="ilcap-title">{IL_CAPABILITIES.title}</h2>
            <p>{IL_CAPABILITIES.copy}</p>
          </div>
          <ul className="ilcap__grid">
            {IL_CAPABILITIES.items.map((c) => (
              <li key={c.id} className={`ilcap__item ilcap__item--${c.id} reveal`}>
                <CapabilityArt id={c.id} />
                <h3>{c.title}</h3>
                <p>{c.text}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section id={IL_PROOF.id} className="isec ilproof section--white" data-theme="light" aria-labelledby="ilproof-title">
        <div className="wrap">
          <div className="ihead reveal">
            <h2 className="section-title" id="ilproof-title">{IL_PROOF.title}</h2>
          </div>
          <ul className="ilproof__grid">
            {IL_PROOF.items.map((p) => (
              <li key={p.href} className="reveal">
                <Link className="icard ilproof__card" href={p.href}>
                  <span className="meta">{p.sector}</span>
                  <h3>{p.title}</h3>
                  <div className="ilproof__metric">
                    <b>{p.metric.value}</b>
                    <span>{p.metric.label}</span>
                  </div>
                  <span className="more">Read the case study<Arrow /></span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <Cta title={IL_CTA.title} copy={IL_CTA.copy} button={IL_CTA.button} />
    </>
  );
}
