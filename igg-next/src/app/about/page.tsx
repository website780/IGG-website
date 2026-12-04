import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import Cta from '@/components/home/Cta';
import PageHero from '@/components/inner/PageHero';
import SubNav from '@/components/inner/SubNav';
import IsoSeal from '@/components/ui/IsoSeal';
import { ABOUT_CTA, ABOUT_PAGE, CERTS, LEADERSHIP, PURPOSE, VALUES, type Leader } from '@/content/about';

export const metadata: Metadata = {
  title: 'About IGG',
  description: ABOUT_PAGE.lede,
};

/*
 * About: the founding story over a wide photo of Business Bay that bridges the hero and the page,
 * then purpose, the EPIC values, the leadership team and advisory board, and the certification.
 * The header menu links to #leadership and #certifications.
 */

function Portrait({ person, sizes }: { person: Leader; sizes: string }) {
  return (
    <div className="lead__photo">
      <Image src={person.photo} alt={`Portrait of ${person.name}`} fill sizes={sizes} />
    </div>
  );
}

export default function AboutPage() {
  return (
    <>
      <PageHero title={ABOUT_PAGE.title} lede={ABOUT_PAGE.lede} className="phero--about" />

      {/* the photo straddles the hero's lower edge: warm light above its midline, white below */}
      <div className="about-photo">
        <div className="wrap">
          <div className="about-photo__frame reveal">
            {/* eslint-disable-next-line @next/next/no-img-element -- remote stock photo, sized by CSS */}
            <img src={ABOUT_PAGE.photo.image} alt={ABOUT_PAGE.photo.alt} decoding="async" />
          </div>
        </div>
      </div>

      <SubNav
        title="About IGG"
        items={[
          { id: PURPOSE.id, label: 'Purpose' },
          { id: VALUES.id, label: 'Values' },
          { id: LEADERSHIP.id, label: 'Leadership' },
          { id: CERTS.id, label: 'Certifications' },
        ]}
      />

      <section id={PURPOSE.id} className="isec purpose section--white" data-theme="light" aria-labelledby="purpose-title">
        <div className="wrap">
          <div className="purpose__grid">
            <h2 className="section-title reveal" id="purpose-title">{PURPOSE.title}</h2>
            <div className="purpose__copy reveal">
              {PURPOSE.copy.map((p) => <p key={p}>{p}</p>)}
            </div>
          </div>
          <dl className="purpose__facts">
            {PURPOSE.facts.map((f) => (
              <div key={f.label} className="reveal">
                <dt>{f.value}</dt>
                <dd>{f.label}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section id={VALUES.id} className="isec values section--tint" data-theme="light" aria-labelledby="values-title">
        <div className="wrap">
          <div className="ihead reveal">
            <h2 className="section-title" id="values-title">{VALUES.title}</h2>
            <p>{VALUES.copy}</p>
          </div>
          <ul className="values__grid">
            {VALUES.items.map((v) => (
              <li key={v.letter} className="reveal">
                <span className="values__letter" aria-hidden="true">{v.letter}</span>
                <h3>{v.title}</h3>
                <p>{v.text}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section id={LEADERSHIP.id} className="isec lead section--white" data-theme="light" aria-labelledby="lead-title">
        <div className="wrap">
          <div className="ihead reveal">
            <h2 className="section-title" id="lead-title">{LEADERSHIP.title}</h2>
            <p>{LEADERSHIP.copy}</p>
          </div>
          <ul className="lead__grid">
            {LEADERSHIP.team.map((p) => (
              <li key={p.name} className="lead__card reveal">
                <Portrait person={p} sizes="(max-width: 600px) 100vw, (max-width: 1000px) 50vw, 400px" />
                <h3>{p.name}</h3>
                <p className="lead__role">{p.role}</p>
                <p className="lead__past">{p.past}</p>
                {p.focus && <p className="lead__focus">{p.focus.join(', ')}</p>}
              </li>
            ))}
          </ul>

          <h3 className="lead__sub reveal">{LEADERSHIP.advisoryTitle}</h3>
          <ul className="lead__advisory">
            {LEADERSHIP.advisory.map((p) => (
              <li key={p.name} className="reveal">
                <Portrait person={p} sizes="160px" />
                <div>
                  <h4>{p.name}</h4>
                  <p className="lead__role">{p.role}</p>
                  <p className="lead__bio">{p.bio}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section id={CERTS.id} className="isec certs section--tint" data-theme="light" aria-labelledby="certs-title">
        <div className="wrap certs__grid">
          <div className="reveal">
            <h2 className="section-title" id="certs-title">{CERTS.title}</h2>
            <p className="certs__copy">{CERTS.copy}</p>
          </div>
          <div className="reveal">
            {CERTS.items.map((c) => (
              <article key={c.code} className="certs__card">
                <IsoSeal className="certs__seal" />
                <div>
                  <h3>{c.code}</h3>
                  <p className="certs__name">{c.name}</p>
                  <p className="certs__scope">{c.scope}</p>
                </div>
              </article>
            ))}
            <div className="certs__foot">
              <Link className="btn btn--outline" href={CERTS.request.href}>
                {CERTS.request.label}
                <svg className="btn__arrow" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
              </Link>
              <p>{CERTS.note}</p>
            </div>
          </div>
        </div>
      </section>

      <Cta title={ABOUT_CTA.title} copy={ABOUT_CTA.copy} tone="white" />
    </>
  );
}
