import type { Metadata } from 'next';
import Link from 'next/link';
import ContactForm from '@/components/inner/ContactForm';
import { Arrow } from '@/components/inner/icons';
import PageHero from '@/components/inner/PageHero';
import LineLink from '@/components/ui/LineLink';
import { CONTACT_PAGE, CONTACT_ROUTES, CONTACT_WAYS } from '@/content/contact';

export const metadata: Metadata = {
  title: 'Contact',
  description: CONTACT_PAGE.description,
};

/*
 * Contact: the photo hero with the promise, then, after Stripe's contact-sales page, what happens next on the
 * left (held in view while the form scrolls) and the form in a white card on the right. Under it, the direct
 * lines and the office, then routes for people who came for something other than a project.
 * There is no closing call to action: the whole page is one.
 */
export default function ContactPage() {
  return (
    <>
      <PageHero title={CONTACT_PAGE.title} lede={CONTACT_PAGE.lede} image={CONTACT_PAGE.hero} />

      <section className="isec chero section--white" data-theme="light" aria-labelledby="chero-title">
        <div className="wrap">
          <div className="chero__grid">
            <div className="chero__main">
              <h2 className="section-title" id="chero-title">{CONTACT_PAGE.stepsTitle}</h2>
              <ol className="chero__steps">
                {CONTACT_PAGE.steps.map((s, i) => (
                  <li key={s.title}>
                    <span className="chero__num" aria-hidden="true">{i + 1}</span>
                    <div>
                      <h3>{s.title}</h3>
                      <p>{s.text}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>
            <div>
              <div className="chero__card">
                <ContactForm />
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="isec cways section--tint" data-theme="light" aria-labelledby="cways-title">
        <div className="wrap">
          <div className="ihead ihead--split reveal">
            <div>
              <h2 className="section-title" id="cways-title">{CONTACT_WAYS.title}</h2>
            </div>
            <LineLink href={CONTACT_WAYS.linkedin.href}>{CONTACT_WAYS.linkedin.label}</LineLink>
          </div>
          <dl className="cways__grid">
            {CONTACT_WAYS.items.map((w) => (
              <div key={w.label} className="reveal">
                <dt>{w.label}</dt>
                <dd>
                  {w.href ? <a className="cways__value" href={w.href}>{w.value}</a> : <span className="cways__value">{w.value}</span>}
                  <span className="cways__text">{w.text}</span>
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section className="isec croutes section--white" data-theme="light" aria-labelledby="croutes-title">
        <div className="wrap">
          <div className="ihead reveal">
            <h2 className="section-title" id="croutes-title">{CONTACT_ROUTES.title}</h2>
          </div>
          <ul className="croutes__grid">
            {CONTACT_ROUTES.items.map((r) => (
              <li key={r.href} className="reveal">
                <Link className="icard croutes__card" href={r.href}>
                  <h3>{r.title}</h3>
                  <p>{r.text}</p>
                  <span className="more">{r.link}<Arrow /></span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </>
  );
}
