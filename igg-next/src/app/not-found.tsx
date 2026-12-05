import type { Metadata } from 'next';
import Link from 'next/link';
import LineLink from '@/components/ui/LineLink';

const PLACES = [
  { href: '/services', label: 'Services' },
  { href: '/intelligence-layer', label: 'Intelligence Layer' },
  { href: '/ai-products', label: 'AI Products' },
  { href: '/case-studies', label: 'Case studies' },
  { href: '/about', label: 'About IGG' },
  { href: '/careers', label: 'Careers' },
];

export const metadata: Metadata = { title: 'Page not found' };

/* Any address the site does not have: say so plainly and offer the main pages. */
export default function NotFound() {
  return (
    <section className="nf" data-theme="light">
      <div className="wrap">
        <div>
          <p className="nf__code">Error 404</p>
          <h1 className="nf__title">We can&apos;t find that page</h1>
          <p className="nf__lede">It may have moved when we rebuilt the site, or the link may be mistyped. These are the places most people are looking for.</p>
          <div className="nf__actions">
            <Link className="btn btn--gold btn--lg" href="/">Back to the homepage</Link>
            <LineLink href="/contact">Talk to us</LineLink>
          </div>
          <ul className="nf__links">
            {PLACES.map((p) => <li key={p.href}><Link href={p.href}>{p.label}</Link></li>)}
          </ul>
        </div>
      </div>
    </section>
  );
}
