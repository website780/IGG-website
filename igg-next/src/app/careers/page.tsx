import type { Metadata } from 'next';
import Link from 'next/link';
import AnchorLink from '@/components/inner/AnchorLink';
import { Arrow } from '@/components/inner/icons';
import PageHero from '@/components/inner/PageHero';
import { VALUES } from '@/content/about';
import { CAREERS_PAGE, CAREERS_WORK, CV_ON_FILE, ROLES, ROLES_SECTION } from '@/content/careers';

export const metadata: Metadata = {
  title: 'Careers',
  description: CAREERS_PAGE.description,
};

/*
 * Careers: the promise, how we work (the EPIC values, set as a ruled row rather than repeating the
 * About page's large letters), the open roles as ruled rows (after Linear's careers list), and a way to
 * send a CV when nothing fits.
 */
export default function CareersPage() {
  return (
    <>
      <PageHero
        title={CAREERS_PAGE.title}
        image={CAREERS_PAGE.hero}
        lede={CAREERS_PAGE.lede}
        actions={
          <AnchorLink id={ROLES_SECTION.id} className="btn btn--gold btn--lg">
            See open roles
            <svg className="btn__arrow" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M6 13l6 6 6-6" /></svg>
          </AnchorLink>
        }
      />

      <section className="isec cwork section--white" data-theme="light" aria-labelledby="cwork-title">
        <div className="wrap">
          <div className="ihead reveal">
            <h2 className="section-title" id="cwork-title">{CAREERS_WORK.title}</h2>
            <p>{CAREERS_WORK.copy}</p>
          </div>
          <ul className="cwork__grid">
            {VALUES.items.map((v) => (
              <li key={v.letter} className="reveal">
                <span className="cwork__letter" aria-hidden="true">{v.letter}</span>
                <h3>{v.title}</h3>
                <p>{v.text}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section id={ROLES_SECTION.id} className="isec roles section--tint" data-theme="light" aria-labelledby="roles-title">
        <div className="wrap">
          <div className="ihead reveal">
            <h2 className="section-title" id="roles-title">{ROLES_SECTION.title}</h2>
            <p>{ROLES_SECTION.copy}</p>
          </div>
          <ul className="roles__list reveal">
            <li className="roles__head" aria-hidden="true">
              <span>Role</span><span>Team</span><span>Location</span><span>Type</span>
            </li>
            {ROLES.map((r) => (
              <li key={r.slug}>
                <Link className="roles__row" href={`/careers/${r.slug}`}>
                  <span className="roles__title">
                    <strong>{r.title}</strong>
                    <span>{r.summary}</span>
                  </span>
                  <span className="roles__cell" data-label="Team">{r.team}</span>
                  <span className="roles__cell" data-label="Location">{r.location}</span>
                  <span className="roles__cell" data-label="Type">{r.workplace}, {r.type.toLowerCase()}</span>
                  <Arrow />
                </Link>
              </li>
            ))}
          </ul>
          <div className="roles__cv reveal">
            <div>
              <h3>{CV_ON_FILE.title}</h3>
              <p>{CV_ON_FILE.copy}</p>
            </div>
            <a className="btn btn--outline" href={CV_ON_FILE.href}>
              Email your CV
              <svg className="btn__arrow" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
            </a>
          </div>
        </div>
      </section>
    </>
  );
}
