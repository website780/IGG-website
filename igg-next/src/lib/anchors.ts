import { scrollToY } from '@/lib/scroll';

/*
 * In-page links. The target lands just under the sticky section bar (when the page has one), with the
 * header tucked away since the page scrolls down to reach it. Updates the address bar without a jump.
 */
export function scrollToId(id: string, duration = 1.4) {
  const el = document.getElementById(id);
  if (!el) return;
  const bar = document.querySelector<HTMLElement>('.subnav');
  const offset = bar ? bar.offsetHeight : 0;
  const y = el.getBoundingClientRect().top + window.scrollY - offset;
  scrollToY(y, duration);
  history.replaceState(null, '', `#${id}`);
}
