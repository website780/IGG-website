import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import Cta from '@/components/home/Cta';
import { Arrow } from '@/components/inner/icons';
import PageHero from '@/components/inner/PageHero';
import LineLink from '@/components/ui/LineLink';
import { formatDate } from '@/content/cases';
import { ARTICLES, articleBySlug, type Block } from '@/content/insights';

export const dynamicParams = false;

export function generateStaticParams() {
  return ARTICLES.map((a) => ({ slug: a.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const a = articleBySlug((await params).slug);
  return a ? { title: a.title, description: a.dek } : {};
}

function Body({ blocks }: { blocks: Block[] }) {
  return blocks.map((b, i) => {
    if (!('items' in b)) return b.type === 'h2' ? <h2 key={i}>{b.text}</h2> : <p key={i}>{b.text}</p>;
    const items = b.items.map((it) => (
      <li key={it.text}>{it.lead && <strong>{it.lead} </strong>}{it.text}</li>
    ));
    return b.type === 'ol' ? <ol key={i} className="steps">{items}</ol> : <ul key={i}>{items}</ul>;
  });
}

/* An article: the title and standfirst on the hero, the text in a reading column with related links beside it. */
export default async function ArticlePage({ params }: { params: Promise<{ slug: string }> }) {
  const a = articleBySlug((await params).slug);
  if (!a) notFound();
  const others = ARTICLES.filter((o) => o.slug !== a.slug);

  return (
    <>
      <PageHero
        short
        title={a.title}
        lede={a.dek}
        crumbs={[{ label: 'Insights', href: '/insights' }, { label: a.topics[0] }]}
        className="phero--article"
      >
        <p className="article__meta">
          <time dateTime={a.date}>{formatDate(a.date)}</time>
          <span>{a.topics.join(', ')}</span>
        </p>
      </PageHero>

      <section className="isec article section--white" data-theme="light" aria-label="Article">
        <div className="wrap story__grid">
          <article className="prose article__body">
            <Body blocks={a.body} />
          </article>
          <aside className="story__aside" aria-label="Related">
            <div className="story__card">
              <h2 className="story__label story__label--first">Read next</h2>
              <ul className="story__services">
                {a.related.map((r) => <li key={r.href}><LineLink href={r.href}>{r.label}</LineLink></li>)}
              </ul>
              <Link className="btn btn--gold" href="/contact">
                Talk to us
                <svg className="btn__arrow" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
              </Link>
            </div>
          </aside>
        </div>
      </section>

      {others.length > 0 && (
        <section className="isec more-cases section--light" data-theme="light" aria-labelledby="more-insights-title">
          <div className="wrap">
            <div className="ihead ihead--split reveal">
              <div><h2 className="section-title" id="more-insights-title">More insights</h2></div>
              <LineLink href="/insights">All insights</LineLink>
            </div>
            <ul className="more-cases__grid">
              {others.map((o) => (
                <li key={o.slug} className="reveal">
                  <Link className="icard more-cases__card" href={`/insights/${o.slug}`}>
                    <span className="meta">{formatDate(o.date)}, {o.topics.join(', ').toLowerCase()}</span>
                    <h3>{o.title}</h3>
                    <p className="more-cases__dek">{o.dek}</p>
                    <span className="more">Read the article<Arrow /></span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      <Cta />
    </>
  );
}
