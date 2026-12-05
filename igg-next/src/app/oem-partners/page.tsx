import type { Metadata } from 'next';
import Cta from '@/components/home/Cta';
import PageHero from '@/components/inner/PageHero';
import SubNav from '@/components/inner/SubNav';
import type { Partner } from '@/content/home';
import { BANKING, ECOSYSTEMS, logoSize, PARTNER_FIGURES, PARTNERS_CTA, PARTNERS_PAGE } from '@/content/partners';

export const metadata: Metadata = {
  title: 'OEM partners',
  description: PARTNERS_PAGE.description,
};

type Vars = React.CSSProperties & Record<`--${string}`, string | number>;

function Logo({ p }: { p: Partner }) {
  const { w, h } = logoSize(p);
  return (
    <li className="eco__tile">
      {/* eslint-disable-next-line @next/next/no-img-element -- static SVG/PNG logos, nothing to optimise */}
      <img src={`/partners/${p.logo}`} alt={p.name} width={w} height={h} loading="lazy" decoding="async" style={{ '--h': h } as Vars} />
    </li>
  );
}

/*
 * OEM partners: the count across the hero, then each ecosystem as a ruled row (what we do with it on the
 * left, its logos on white tiles on the right), the core banking partner on its own, and the client's
 * closing question. The section bar jumps between ecosystems.
 */
export default function OemPartnersPage() {
  return (
    <>
      <PageHero title={PARTNERS_PAGE.title} lede={PARTNERS_PAGE.lede} image={PARTNERS_PAGE.hero}>
        <div className="figs" style={{ '--n': PARTNER_FIGURES.length } as Vars}>
          {PARTNER_FIGURES.map((f) => (
            <div key={f.label}><b>{f.value}</b><span>{f.label}</span></div>
          ))}
        </div>
      </PageHero>

      <SubNav title="OEM partners" items={[...ECOSYSTEMS.map((e) => ({ id: e.id, label: e.nav })), { id: BANKING.id, label: BANKING.nav }]} />

      <div className="eco section--white" data-theme="light">
        <div className="wrap">
          {ECOSYSTEMS.map((e) => (
            <section key={e.id} id={e.id} className="eco__row" aria-labelledby={`${e.id}-title`}>
              <div className="eco__text reveal">
                <h2 id={`${e.id}-title`}>{e.title}</h2>
                <p>{e.text}</p>
                <span className="eco__count">{e.items.length} partners</span>
              </div>
              <ul className="eco__tiles reveal">
                {e.items.map((p) => <Logo key={p.logo} p={p} />)}
              </ul>
            </section>
          ))}
        </div>
      </div>

      <section id={BANKING.id} className="isec bank section--tint" data-theme="light" aria-labelledby="bank-title">
        <div className="wrap bank__grid">
          <div className="reveal">
            <h2 className="section-title" id="bank-title">{BANKING.title}</h2>
            <p className="bank__copy">{BANKING.text}</p>
          </div>
          <div className="bank__card reveal">
            {/* eslint-disable-next-line @next/next/no-img-element -- static PNG logo */}
            <img src={`/partners/${BANKING.partner.logo}`} alt={BANKING.partner.name} width={logoSize(BANKING.partner, 6000, 64, 200).w} height={logoSize(BANKING.partner, 6000, 64, 200).h} />
            <p>{BANKING.role}</p>
          </div>
        </div>
      </section>

      <Cta title={PARTNERS_CTA.title} copy={PARTNERS_CTA.copy} button={PARTNERS_CTA.button} tone="white" />
    </>
  );
}
