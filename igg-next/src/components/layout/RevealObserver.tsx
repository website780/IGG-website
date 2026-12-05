'use client';

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';

/**
 * Fades `.reveal` elements in, staggering siblings. Each one starts a little before it reaches the screen (the
 * observer looks 15% of a screen below the fold) and on the first pixel, so a section peeking in under the hero
 * or a tall grid never sits there empty waiting for more of it to scroll into view.
 */
export default function RevealObserver() {
  const pathname = usePathname();

  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add('is-visible');
            io.unobserve(e.target);
          }
        });
      },
      { rootMargin: '0px 0px 15% 0px', threshold: 0 },
    );
    document.querySelectorAll<HTMLElement>('.reveal:not(.is-visible)').forEach((el) => {
      const siblings = el.parentElement ? [...el.parentElement.children].filter((c) => c.classList.contains('reveal')) : [];
      const k = siblings.indexOf(el);
      if (k > 0) el.style.transitionDelay = `${Math.min(k, 5) * 0.08}s`;
      io.observe(el);
    });
    return () => io.disconnect();
  }, [pathname]);

  return null;
}
