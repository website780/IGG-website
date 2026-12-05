import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import AnchorLink from '@/components/inner/AnchorLink';
import ApplyForm from '@/components/inner/ApplyForm';
import PageHero from '@/components/inner/PageHero';
import LineLink from '@/components/ui/LineLink';
import { formatDate } from '@/content/cases';
import { APPLY, CV_ON_FILE, ROLES, roleBySlug } from '@/content/careers';

export const dynamicParams = false;

export function generateStaticParams() {
  return ROLES.map((r) => ({ slug: r.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const r = roleBySlug((await params).slug);
  return r ? { title: `${r.title}, ${r.location}`, description: r.summary } : {};
}

/*
 * A role: title and facts on the hero, the description in a reading column with the facts held
 * beside it, then the application form on a tinted section.
 */
export default async function RolePage({ params }: { params: Promise<{ slug: string }> }) {
  const r = roleBySlug((await params).slug);
  if (!r) notFound();

  const facts = [
    { label: 'Team', value: r.team },
    { label: 'Location', value: r.location },
    { label: 'Type', value: `${r.workplace}, ${r.type.toLowerCase()}` },
    { label: 'Compensation', value: r.pay },
    { label: 'Applications close', value: formatDate(r.closes) },
  ];

  return (
    <>
      <PageHero short title={r.title} lede={r.summary} image={r.hero} crumbs={[{ label: 'Careers', href: '/careers' }, { label: r.team }]}>
        <dl className="facts facts--odd" style={{ '--n': 5 } as React.CSSProperties}>
          {facts.map((f) => <div key={f.label}><dt>{f.label}</dt><dd>{f.value}</dd></div>)}
        </dl>
      </PageHero>

      <section className="isec role section--white" data-theme="light" aria-label="About the role">
        <div className="wrap story__grid">
          <article className="prose">
            <h2>About the role</h2>
            {r.about.map((p) => <p key={p}>{p}</p>)}
            <h2>What you&apos;ll do</h2>
            <ul>{r.todo.map((t) => <li key={t}>{t}</li>)}</ul>
            <h2>What we&apos;re looking for</h2>
            <ul>{r.looking.map((t) => <li key={t}>{t}</li>)}</ul>
            <h2>What we offer</h2>
            <ul>{r.offer.map((t) => <li key={t}>{t}</li>)}</ul>
          </article>
          <aside className="story__aside" aria-label="At a glance">
            <div className="story__card">
              <h2 className="story__label story__label--first">At a glance</h2>
              <dl className="glance">
                {facts.map((f) => <div key={f.label}><dt>{f.label}</dt><dd>{f.value}</dd></div>)}
              </dl>
              <AnchorLink id={APPLY.id} className="btn btn--gold">Apply now</AnchorLink>
              <p className="glance__note">Takes about 5 minutes.</p>
            </div>
            <div className="glance__other">
              <p>Not the right fit? Browse our other open positions or send your CV and we&apos;ll keep it on file.</p>
              <LineLink href="/careers#roles">All positions</LineLink>
            </div>
          </aside>
        </div>
      </section>

      <section id={APPLY.id} className="isec apply section--tint" data-theme="light" aria-labelledby="apply-title">
        <div className="wrap apply__grid">
          <div className="reveal">
            <h2 className="section-title" id="apply-title">{APPLY.title}</h2>
            <p className="apply__copy">{APPLY.copy}</p>
            <p className="apply__alt">
              Prefer email? Send your CV to <a href={`mailto:${CV_ON_FILE.email}?subject=${encodeURIComponent(`Application: ${r.title}`)}`}>{CV_ON_FILE.email}</a>.
            </p>
          </div>
          <div className="apply__card reveal">
            <ApplyForm role={r.title} questions={r.questions} />
          </div>
        </div>
      </section>

      <section className="isec section--white" data-theme="light" aria-label="Other roles">
        <div className="wrap apply__back">
          <p>Looking for something else?</p>
          <Link className="btn btn--outline" href="/careers#roles">See all open roles</Link>
        </div>
      </section>
    </>
  );
}
