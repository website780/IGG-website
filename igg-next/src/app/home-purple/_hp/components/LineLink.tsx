'use client';

import Link from 'next/link';

/*
 * A text link with a hairline underline. On hover (or keyboard focus) the line runs out to the right
 * and draws back in from the left. Once started it always finishes, even if the pointer moves away,
 * so it never snaps halfway. Styles: .line-link in globals.css.
 */
export default function LineLink({ href, className, children }: { href: string; className?: string; children: React.ReactNode }) {
  const draw = (e: React.SyntheticEvent<HTMLAnchorElement>) => e.currentTarget.classList.add('hp-is-drawing');
  return (
    <Link
      href={href}
      className={className ? `hp-line-link ${className}` : 'hp-line-link'}
      onMouseEnter={draw}
      onFocus={draw}
      onAnimationEnd={(e) => e.currentTarget.classList.remove('hp-is-drawing')}
    >
      {children}
    </Link>
  );
}
