import type { Metadata } from 'next';
import AnchorLink from '@/components/inner/AnchorLink';
import PageHero from '@/components/inner/PageHero';
import { formatDate } from '@/content/cases';
import { PRIVACY } from '@/content/privacy';

export const metadata: Metadata = {
  title: 'Privacy policy',
  description: PRIVACY.lede,
};

// email addresses in the policy become mailto links
const linkEmails = (text: string) =>
  text.split(/([\w.+-]+@[\w-]+\.[\w.]+[a-z])/g).map((part, i) =>
    /@/.test(part) ? <a key={i} href={`mailto:${part}`}>{part}</a> : part,
  );

/* The privacy policy: a short hero, the numbered sections in a reading column, and a contents list held beside them. */
export default function PrivacyPolicyPage() {
  const sections = [...PRIVACY.sections, { id: PRIVACY.contact.id, title: PRIVACY.contact.title }];
  return (
    <>
      <PageHero title={PRIVACY.title} lede={PRIVACY.lede} image={PRIVACY.hero}>
        <p className="article__meta"><span>Last updated {formatDate(PRIVACY.updated)}</span></p>
      </PageHero>

      <section className="isec legal section--white" data-theme="light" aria-label="Policy">
        <div className="wrap legal__grid">
          <nav className="legal__toc" aria-label="Sections">
            <p>On this page</p>
            <ol>
              {sections.map((s, i) => (
                <li key={s.id}><AnchorLink id={s.id}><span>{i + 1}</span>{s.title}</AnchorLink></li>
              ))}
            </ol>
          </nav>
          <article className="prose legal__body">
            <p className="legal__intro">{PRIVACY.intro}</p>
            {PRIVACY.sections.map((s, i) => (
              <section key={s.id} id={s.id} aria-labelledby={`${s.id}-h`}>
                <h2 id={`${s.id}-h`}><span className="legal__num">{i + 1}.</span> {s.title}</h2>
                {s.body.map((b, j) =>
                  typeof b === 'string' ? (
                    <p key={j}>{linkEmails(b)}</p>
                  ) : (
                    <ul key={j}>
                      {b.list.map((it) => <li key={it.text}>{it.lead && <strong>{it.lead} </strong>}{it.text}</li>)}
                    </ul>
                  ),
                )}
              </section>
            ))}
            <section id={PRIVACY.contact.id} aria-labelledby="contact-h">
              <h2 id="contact-h"><span className="legal__num">{sections.length}.</span> {PRIVACY.contact.title}</h2>
              <address className="legal__address">
                {PRIVACY.contact.lines.map((l) => <span key={l}>{linkEmails(l)}</span>)}
              </address>
            </section>
          </article>
        </div>
      </section>
    </>
  );
}
