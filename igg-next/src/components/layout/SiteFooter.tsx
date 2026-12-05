import Link from 'next/link';
import IsoSeal from '@/components/ui/IsoSeal';
import { CERTIFICATION, CONTACT, FOOTER_COLS } from '@/content/site';
import Logo from './Logo';

/*
 * Site footer: the brand, address and certification on the left, link columns on the right.
 * Links draw an underline from the left on hover and let it run out to the right when the pointer leaves.
 */
export default function SiteFooter() {
  const year = 2026;
  return (
    <footer className="footer">
      <div className="wrap">
        <div className="footer__top">
          <div className="footer__brand">
            <Logo variant="on-dark" height={84} lazy />
            <p>Engineering every layer of the modern enterprise.</p>
            <address>
              {CONTACT.address.map((line, i) => (
                <span key={line}>{line}{i < CONTACT.address.length - 1 && <br />}</span>
              ))}
            </address>
            {CONTACT.mapUrl && (
              <a className="footer__link footer__map" href={CONTACT.mapUrl} target="_blank" rel="noopener noreferrer">
                Get directions
              </a>
            )}
            <Link className="footer__cert" href={CERTIFICATION.href}>
              <IsoSeal />
              <span>{CERTIFICATION.label}</span>
            </Link>
          </div>
          <div className="footer__cols">
            {FOOTER_COLS.map((col) => (
              <div key={col.title}>
                <h2 className="footer__title">{col.title}</h2>
                {col.links.map((l) => <Link key={l.href} className="footer__link" href={l.href}>{l.label}</Link>)}
              </div>
            ))}
            <div>
              <h2 className="footer__title">Contact</h2>
              <a className="footer__link" href={`mailto:${CONTACT.email}`}>{CONTACT.email}</a>
              <a className="footer__link" href={CONTACT.phoneHref}>{CONTACT.phone}</a>
              <a
                className="footer__social"
                href={CONTACT.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="IGG Technology on LinkedIn"
              >
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M7.5 10.5v6.5M7.5 7.3v.01M11 17v-6.5M11 13.4c0-1.7 1.2-2.9 2.8-2.9s2.7 1.1 2.7 2.9V17" />
                </svg>
              </a>
            </div>
          </div>
        </div>
        <div className="footer__bottom">
          <span>© {year} IGG Technology L.L.C. All rights reserved.</span>
          <Link className="footer__link" href="/privacy-policy">Privacy policy</Link>
        </div>
      </div>
    </footer>
  );
}
