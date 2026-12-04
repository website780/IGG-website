import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import Cta from '@/components/home/Cta';
import { Arrow, CheckList } from '@/components/inner/icons';
import PageHero from '@/components/inner/PageHero';
import LineLink from '@/components/ui/LineLink';
import { CASE_STUDIES, CASES_CTA, caseBySlug, formatDate, SERVICE_LINKS } from '@/content/cases';

export const dynamicParams = false;

export function generateStaticParams() {
  return CASE_STUDIES.map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const c = caseBySlug((await params).slug);
  return c ? { title: c.title, description: c.summary } : {};
}

/*
 * One case study, after Linear's customer stories: the title over a row of facts, the figures large,
 * then the story in a reading column with the services and a way to talk about it held beside it.
 * The other case studies follow.
 */
export default async function CaseStudyPage({ params }: { params: Promise<{ slug: string }> }) {
  const c = caseBySlug((await params).slug);
  if (!c) notFound();
  const others = CASE_STUDIES.filter((o) => o.slug !== c.slug);

  return (
    <>
      <PageHero
        short
        title={c.title}
        lede={c.summary}
        crumbs={[{ label: 'Case studies', href: '/case-studies' }, { label: c.client }]}
      >
        <dl className="facts" style={{ '--n': 4 } as React.CSSProperties}>
          <div><dt>Client</dt><dd>{c.client}</dd></div>
          <div><dt>Industry</dt><dd>{c.industry}</dd></div>
          <div><dt>Region</dt><dd>{c.region}</dd></div>
          <div><dt>Services</dt><dd>{c.services.map((s) => SERVICE_LINKS[s].label).join(', ')}</dd></div>
        </dl>
      </PageHero>

      <section className="isec story section--white" data-theme="light" aria-label="The engagement">
        <div className="wrap">
          <dl className="story__figs reveal" style={{ '--n': c.metrics.length } as React.CSSProperties}>
            {c.metrics.map((m) => (
              <div key={m.label}>
                <dt>{m.value}</dt>
                <dd>{m.label}</dd>
              </div>
            ))}
          </dl>

          <div className="story__grid">
            <article className="prose story__body">
              <h2>The challenge</h2>
              {c.challenge.map((p) => <p key={p}>{p}</p>)}

              <h2>What IGG did</h2>
              {c.did.intro.map((p) => <p key={p}>{p}</p>)}
              {c.did.phases?.map((ph) => (
                <div key={ph.title} className="story__phase">
                  <h3>{ph.title}</h3>
                  <p>{ph.text}</p>
                  <ul>{ph.list.map((l) => <li key={l}>{l}</li>)}</ul>
                  <p>{ph.after}</p>
                </div>
              ))}

              <h2>The outcome</h2>
              {c.outcome.intro && <p>{c.outcome.intro}</p>}
              {c.outcome.list && <CheckList items={c.outcome.list} one className="story__checks" />}
              {c.outcome.items && (
                <ul className="story__outcomes">
                  {c.outcome.items.map((o) => (
                    <li key={o.title}>
                      <h3>{o.title}</h3>
                      <p>{o.text}</p>
                    </li>
                  ))}
                </ul>
              )}
            </article>

            <aside className="story__aside" aria-label="About this case study">
              <div className="story__card">
                <p className="story__by">
                  Written by <strong>{c.author.name}</strong>, {c.author.role}
                </p>
                <p className="story__date">{formatDate(c.date)}</p>
                <h2 className="story__label">Services in this engagement</h2>
                <ul className="story__services">
                  {c.services.map((s) => (
                    <li key={s}><LineLink href={SERVICE_LINKS[s].href}>{SERVICE_LINKS[s].label}</LineLink></li>
                  ))}
                </ul>
                <Link className="btn btn--gold" href={CASES_CTA.button.href}>
                  {CASES_CTA.button.label}
                  <svg className="btn__arrow" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
                </Link>
              </div>
            </aside>
          </div>
        </div>
      </section>

      <section className="isec more-cases section--light" data-theme="light" aria-labelledby="more-cases-title">
        <div className="wrap">
          <div className="ihead ihead--split reveal">
            <div><h2 className="section-title" id="more-cases-title">More case studies</h2></div>
            <LineLink href="/case-studies">All case studies</LineLink>
          </div>
          <ul className="more-cases__grid">
            {others.map((o) => (
              <li key={o.slug} className="reveal">
                <Link className="icard more-cases__card" href={`/case-studies/${o.slug}`}>
                  <span className="meta">{o.client}, {o.industry.toLowerCase()}</span>
                  <h3>{o.title}</h3>
                  <div className="more-cases__fig">
                    <b>{o.metrics[0].value}</b>
                    <span>{o.metrics[0].label}</span>
                  </div>
                  <span className="more">Read the case study<Arrow /></span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <Cta title={CASES_CTA.title} copy={CASES_CTA.copy} button={CASES_CTA.button} />
    </>
  );
}
