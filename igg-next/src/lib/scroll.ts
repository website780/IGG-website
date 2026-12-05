// Shared smooth-scroll handle. SmoothScroll (in the root layout) creates the Lenis instance;
// anything else scrolls through these helpers so it works with or without Lenis.
import type Lenis from 'lenis';

let lenis: Lenis | null = null;

export const setLenis = (l: Lenis | null) => { lenis = l; };
export const getLenis = () => lenis;

/** px scrolled before the header slides away on the way down (inner pages; the homepage waits for its story) */
export const HEADER_HIDES_AFTER = 240;

export const prefersReducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const easeOutQuart = (t: number) => 1 - Math.pow(1 - t, 4);

export function scrollToY(y: number, duration = 2.0) {
  if (lenis) lenis.scrollTo(y, { duration, easing: easeOutQuart });
  else window.scrollTo({ top: y, behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
}

export function jumpToY(y: number) {
  if (lenis) lenis.scrollTo(y, { immediate: true });
  else window.scrollTo(0, y);
}
