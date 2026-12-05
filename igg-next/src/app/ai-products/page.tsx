import type { Metadata } from 'next';
import Link from 'next/link';
import Cta from '@/components/home/Cta';
import AnchorLink from '@/components/inner/AnchorLink';
import { CheckList } from '@/components/inner/icons';
import PageHero from '@/components/inner/PageHero';
import { GenesisWindow, SearchWindow } from '@/components/inner/ProductMocks';
import { GENESIS, PRODUCTS, PRODUCTS_CTA, PRODUCTS_PAGE, SPOTLIGHT } from '@/content/products';

export const metadata: Metadata = {
  title: 'AI Products',
  description: PRODUCTS_PAGE.description,
};

/*
 * AI Products (IGG Labs.ai): the photo hero; AI-Genesis in a spotlight with its window, showing what AI-Gate
 * does to every exchange; the six products as cards, each with its own anchor; Smart Search in a spotlight
 * with its search window; then the client's demo call to action.
 */
export default function AiProductsPage() {
  return (
    <>
      <PageHero
        title={PRODUCTS_PAGE.title}
        lede={PRODUCTS_PAGE.lede}
        image={PRODUCTS_PAGE.hero}
        actions={
          <>
            <Link className="btn btn--gold btn--lg" href={PRODUCTS_PAGE.demo.href}>{PRODUCTS_PAGE.demo.label}</Link>
            <AnchorLink id={PRODUCTS.id} className="line-link">See the six products</AnchorLink>
          </>
        }
      />

      <section id={GENESIS.id} className="isec spot spot--flip section--tint" data-theme="light" aria-labelledby="genesis-title">
        <div className="wrap spot__grid">
          <div className="reveal">
            <GenesisWindow />
          </div>
          <div className="spot__text reveal">
            <p className="meta">AI-Genesis</p>
            <h2 className="section-title" id="genesis-title">{GENESIS.title}</h2>
            {GENESIS.copy.map((c) => <p key={c} className="spot__copy">{c}</p>)}
            <AnchorLink id="ai-gate" className="line-link">How AI-Gate governs it</AnchorLink>
          </div>
        </div>
      </section>

      <section id={PRODUCTS.id} className="isec prods section--white" data-theme="light" aria-labelledby="prods-title">
        <div className="wrap">
          <div className="ihead reveal">
            <h2 className="section-title" id="prods-title">{PRODUCTS.title}</h2>
            <p>{PRODUCTS.copy}</p>
          </div>
          <div className="prods__grid">
            {PRODUCTS.items.map((p) => (
              <article key={p.id} id={p.id} className={`prod reveal${p.id === 'ai-gate' ? ' prod--gate' : ''}`} aria-labelledby={`${p.id}-name`}>
                <div className="prod__head">
                  <h3 id={`${p.id}-name`}>{p.name}</h3>
                  <span className="meta meta--muted">{p.kind}</span>
                </div>
                <p className="prod__text">{p.text}</p>
                <CheckList items={p.features} one />
              </article>
            ))}
          </div>
        </div>
      </section>

      <section id={SPOTLIGHT.id} className="isec spot section--tint" data-theme="light" aria-labelledby="spot-title">
        <div className="wrap spot__grid">
          <div className="spot__text reveal">
            <p className="meta">Smart Search</p>
            <h2 className="section-title" id="spot-title">{SPOTLIGHT.title}</h2>
            {SPOTLIGHT.copy.map((c) => <p key={c} className="spot__copy">{c}</p>)}
            <h3 className="spot__label">Searches across</h3>
            <ul className="spot__connectors">
              {SPOTLIGHT.connectors.map((c) => <li key={c}>{c}</li>)}
            </ul>
            <Link className="btn btn--outline" href={PRODUCTS_PAGE.demo.href}>
              Request a demo
              <svg className="btn__arrow" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
            </Link>
          </div>
          <div className="reveal">
            <SearchWindow />
          </div>
        </div>
      </section>

      <Cta title={PRODUCTS_CTA.title} copy={PRODUCTS_CTA.copy} button={PRODUCTS_PAGE.demo} tone="white" />
    </>
  );
}
