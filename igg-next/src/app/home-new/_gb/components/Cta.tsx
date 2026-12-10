import Link from 'next/link';
import LineLink from './LineLink';
import { CTA, type CtaIcon } from '@/content/home';

/*
 * The closing call to action, laid out like Stripe's "Ready to get started?": the heading, one line and the
 * main button on the left, and two short ways to reach IGG directly (email and phone) on the right.
 * Inner pages pass their own heading, line and button, and a background that keeps the alternation going
 * (tint by default; white or the warm light when the section above is already tinted).
 */

const ICONS: Record<CtaIcon, React.ReactNode> = {
  mail: (
    <>
      <rect x="3.5" y="5.5" width="17" height="13" rx="2" />
      <path d="M4 7l8 6 8-6" />
    </>
  ),
  phone: (
    <path d="M6.6 3.8h2.6l1.4 3.9-1.9 1.3a10.6 10.6 0 0 0 6.3 6.3l1.3-1.9 3.9 1.4v2.6a2 2 0 0 1-2.2 2A16 16 0 0 1 4.6 6a2 2 0 0 1 2-2.2z" />
  ),
};

type Props = {
  title?: string;
  copy?: string;
  button?: { label: string; href: string };
  tone?: 'tint' | 'white' | 'light';
};

export default function Cta({ title = CTA.title, copy = CTA.copy, button = CTA.button, tone = 'tint' }: Props) {
  return (
    <section className={`gb-cta gb-section--${tone}`} data-theme="light" aria-labelledby="cta-title">
      <div className="gb-wrap gb-cta__grid">
        <div className="gb-cta__lead reveal">
          <h2 className="gb-section-title" id="cta-title">{title}</h2>
          <p>{copy}</p>
          <Link className="gb-btn gb-btn--gold gb-btn--lg" href={button.href}>
            {button.label}
            <svg className="gb-btn__arrow" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
          </Link>
        </div>
        <ul className="gb-cta__ways reveal">
          {CTA.ways.map((w) => (
            <li key={w.icon}>
              <span className="gb-cta__icon"><svg viewBox="0 0 24 24" aria-hidden="true">{ICONS[w.icon]}</svg></span>
              <h3>{w.title}</h3>
              <p>{w.text}</p>
              <LineLink href={w.href}>{w.link}</LineLink>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
