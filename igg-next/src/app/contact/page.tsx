import type { Metadata } from 'next';
import Link from 'next/link';
import ContactForm from '@/components/inner/ContactForm';
import { Arrow } from '@/components/inner/icons';
import LineLink from '@/components/ui/LineLink';
import { CONTACT_PAGE, CONTACT_ROUTES, CONTACT_WAYS } from '@/content/contact';

export const metadata: Metadata = {
  title: 'Contact',
  description: CONTACT_PAGE.lede,
};

/*
 * Contact, after Stripe's contact-sales page: the promise and what happens next on the left of the dark
 * band (held in view while the form scrolls), the form in a white card on the right. Under it, the direct
 * lines and the office, then routes for people who came for something other than a project.
 * There is no closing call to action: the whole page is one.
 */
export default function ContactPage() {
  return (
    <>
      <section className="phero phero--aside chero" data-theme="light">
        <div className="wrap">
          <div className="phero__grid">
            <div className="phero__main chero__main">
              <h1 className="phero__title">{CONTACT_PAGE.title}</h1>
              <p className="phero__lede">{CONTACT_PAGE.lede}</p>
              <h2 className="chero__steps-title">{CONTACT_PAGE.stepsTitle}</h2>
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
            <div className="phero__aside">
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
