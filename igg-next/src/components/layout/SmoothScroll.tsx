'use client';

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';
import { addTicker, TICK } from '@/lib/ticker';
import { getLenis, prefersReducedMotion, setLenis } from '@/lib/scroll';

/** Site-wide Lenis smooth scroll. Off when the visitor prefers reduced motion. */
export default function SmoothScroll() {
  const pathname = usePathname();

  useEffect(() => {
    if (prefersReducedMotion()) return;
    let stop = () => {};
    let cancelled = false;
    import('lenis')
      .then(({ default: Lenis }) => {
        if (cancelled) return;
        const lenis = new Lenis({ lerp: 0.085, wheelMultiplier: 0.9, smoothWheel: true, syncTouch: false });
        setLenis(lenis);
        const off = addTicker((now) => lenis.raf(now), TICK.scroll);
        stop = () => { off(); lenis.destroy(); setLenis(null); };
      })
      .catch((e) => console.warn('Lenis unavailable, using native scroll', e));
    return () => { cancelled = true; stop(); };
  }, []);

  // new page: start at the top without easing
  useEffect(() => {
    if (!window.location.hash) getLenis()?.scrollTo(0, { immediate: true });
  }, [pathname]);

  return null;
}
