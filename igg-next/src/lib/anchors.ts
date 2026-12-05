import { HEADER_HIDES_AFTER, scrollToY } from '@/lib/scroll';

/*
 * In-page links. The target lands with its own top padding showing below whatever will be pinned at
 * the top when the scroll ends: the sticky section bar (when the page has one), plus the header if it
 * will be shown. The header slides away on the way down and comes back on the way up.
 * Updates the address bar without a jump.
 */
export function scrollToId(id: string, duration = 1.4) {
  const el = document.getElementById(id);
  if (!el) return;
  const bar = document.querySelector<HTMLElement>('.subnav')?.offsetHeight ?? 0;
  const header = document.querySelector<HTMLElement>('.nav')?.offsetHeight ?? 0;
  const below = el.getBoundingClientRect().top + window.scrollY - bar;
  const headerAway = below > window.scrollY && below > HEADER_HIDES_AFTER;
  scrollToY(headerAway ? below : below - header, duration);
  history.replaceState(null, '', `#${id}`);
}
