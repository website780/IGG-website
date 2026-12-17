'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useCallback, useEffect, useRef, useState } from 'react';
import { MOBILE_NAV, NAV } from '@/content/site';
import { HEADER_HIDES_AFTER } from '@/lib/scroll';
import { addTicker } from '@/lib/ticker';
import Logo from './Logo';

/*
 * Site header in Stripe's style, with the menu centred: logo left, menu in the middle, "Talk to us" alone on the right.
 * The menus open in one white panel that slides and resizes from one menu to the next, while each menu's links
 * stay in the page right after their button, so keyboard users tab straight into them.
 */

const Chevron = () => (
  <svg viewBox="0 0 12 12" aria-hidden="true"><path d="M3 4.5l3 3 3-3" /></svg>
);

/* a chevron that grows a stem and moves right on hover */
const HoverArrow = ({ className }: { className: string }) => (
  <svg className={className} viewBox="0 0 10 10" aria-hidden="true">
    <path className="hover-arrow__line" d="M0 5h7" />
    <path className="hover-arrow__tip" d="M1 1l4 4-4 4" />
  </svg>
);

type Rect = { x: number; w: number; h: number };

export default function SiteHeader() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false); // phone menu
  const [scrolled, setScrolled] = useState(false);
  // the homepage opens on its dark 3D story, so the header starts light-on-dark there and turns light over light sections
  const [light, setLight] = useState(false);
  // every other page opens with a solid white bar above its hero photo; once it scrolls, the bar turns to the
  // homepage's see-through glass, dark over dark sections and light over light ones
  // (the other homepages the client is choosing from open the same way, so they get the homepage's header)
  const whiteTop = !['/', '/home-1', '/home-purple', '/home-2', '/home-2-old', '/home-3'].includes(pathname) && !scrolled;
  const [hidden, setHidden] = useState(false);

  // desktop menus: which one is open, which one the panel last showed, and whether it is moving between two
  const [active, setActive] = useState<number | null>(null);
  const [shown, setShown] = useState<number | null>(null);
  const [switching, setSwitching] = useState(false);
  const [rects, setRects] = useState<Rect[]>([]);

  const openRef = useRef(open);
  const activeRef = useRef(active);
  useEffect(() => { openRef.current = open; }, [open]);
  useEffect(() => { activeRef.current = active; }, [active]);

  const innerRef = useRef<HTMLDivElement>(null);
  const btnRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const panelRefs = useRef<(HTMLDivElement | null)[]>([]);
  const closeTimer = useRef<number | undefined>(undefined);

  // where each menu's panel sits: centred under its button, kept inside the bar
  const measure = useCallback(() => {
    const inner = innerRef.current;
    if (!inner) return;
    const box = inner.getBoundingClientRect();
    const pad = 12;
    setRects(NAV.map((_, i) => {
      const b = btnRefs.current[i];
      const p = panelRefs.current[i];
      if (!b || !p) return { x: 0, w: 0, h: 0 };
      const r = b.getBoundingClientRect();
      const w = p.offsetWidth;
      const centre = r.left - box.left + r.width / 2;
      return { x: Math.round(Math.min(Math.max(centre - w / 2, pad), box.width - pad - w)), w, h: p.offsetHeight };
    }));
  }, []);

  const openMenu = useCallback((i: number) => {
    window.clearTimeout(closeTimer.current);
    measure();
    setSwitching(activeRef.current !== null && activeRef.current !== i);
    setActive(i);
    setShown(i);
  }, [measure]);

  const closeMenu = useCallback(() => {
    window.clearTimeout(closeTimer.current);
    setSwitching(false);
    setActive(null);
  }, []);

  const closeSoon = () => {
    window.clearTimeout(closeTimer.current);
    closeTimer.current = window.setTimeout(closeMenu, 160);
  };
  const keepOpen = () => window.clearTimeout(closeTimer.current);

  // close everything on navigation
  useEffect(() => {
    setOpen(false);
    closeMenu();
  }, [pathname, closeMenu]);

  useEffect(() => {
    let lastY = window.scrollY;
    const lightSections = () => document.querySelectorAll<HTMLElement>('[data-theme="light"]');
    // runs after smooth scroll in the shared frame loop
    return addTicker(() => {
      const y = window.scrollY;
      // on the homepage the header stays transparent over the 3D story
      const story = document.getElementById('story');
      // turns to glass as soon as the story's last screen starts to move, so its copy never slides under a clear bar
      const solidAt = story ? story.offsetHeight - window.innerHeight : 40;
      const hideAfter = story ? story.offsetHeight : HEADER_HIDES_AFTER;
      setScrolled(y > solidAt);

      let isLight = false;
      for (const s of lightSections()) {
        const r = s.getBoundingClientRect();
        if (r.top <= 38 && r.bottom >= 38) { isLight = true; break; }
      }
      setLight(isLight);

      const past = y > hideAfter;
      const busy = openRef.current || activeRef.current !== null;
      // an instant jump (arriving on a #section link, or back/forward) is not someone scrolling down: the page
      // has just placed the section below the header as it stands, so the header stays as it is
      const jump = Math.abs(y - lastY) > 400;
      if (past && y > lastY + 4 && !busy && !jump) setHidden(true);
      else if (y < lastY - 4 || !past) setHidden(false);
      lastY = y;
    }, 5);
  }, []);

  // lets sticky bars further down the page (the section bar on inner pages) move up while the header is away
  useEffect(() => {
    document.documentElement.dataset.nav = hidden ? 'hidden' : 'shown';
  }, [hidden]);

  // Escape closes the phone menu
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  // while a desktop menu is open: Escape closes it and returns focus to its button; a tap elsewhere closes it
  useEffect(() => {
    if (active === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      btnRefs.current[active]?.focus();
      closeMenu();
    };
    const onDown = (e: PointerEvent) => {
      if (!innerRef.current?.contains(e.target as Node)) closeMenu();
    };
    window.addEventListener('keydown', onKey);
    document.addEventListener('pointerdown', onDown);
    window.addEventListener('resize', closeMenu);
    return () => {
      window.removeEventListener('keydown', onKey);
      document.removeEventListener('pointerdown', onDown);
      window.removeEventListener('resize', closeMenu);
    };
  }, [active, closeMenu]);

  const cls = ['nav', whiteTop && 'is-solid', scrolled && 'is-scrolled', (whiteTop || light) && 'is-light', hidden && 'is-hidden', open && 'is-open']
    .filter(Boolean)
    .join(' ');
  const menuCls = ['nav__menu', active !== null && 'is-open', switching && 'is-switching'].filter(Boolean).join(' ');
  const bg = shown !== null ? rects[shown] : undefined;

  return (
    <header className={cls} id="nav">
      <div className="nav__inner" ref={innerRef}>
        <Link className="nav__logo" href="/" aria-label="IGG Technology home">
          <Logo className="nav__logo-light" variant="on-dark" height={52} preload />
          <Logo className="nav__logo-dark" variant="color" height={52} decorative />
        </Link>

        <nav
          className={menuCls}
          aria-label="Primary"
          onPointerEnter={keepOpen}
          onPointerLeave={(e) => { if (e.pointerType === 'mouse') closeSoon(); }}
          onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget as Node | null)) closeMenu(); }}
        >
          <ul className="nav__list">
            {NAV.map((item, i) => {
              if (!('links' in item)) {
                return (
                  <li key={item.label}>
                    <Link
                      className="nav__item"
                      href={item.href}
                      onPointerEnter={(e) => { if (e.pointerType === 'mouse') closeMenu(); }}
                    >
                      {item.label}
                    </Link>
                  </li>
                );
              }
              const isActive = active === i;
              const place = active === null || isActive ? '' : i < active ? ' is-before' : ' is-after';
              const rows = item.links.length > 3 ? Math.ceil(item.links.length / 2) : item.links.length;
              return (
                <li key={item.label}>
                  <button
                    ref={(el) => { btnRefs.current[i] = el; }}
                    className="nav__item"
                    type="button"
                    aria-expanded={isActive}
                    aria-controls={`nav-menu-${i}`}
                    onPointerEnter={(e) => { if (e.pointerType === 'mouse') openMenu(i); }}
                    onClick={(e) => {
                      // a mouse has already opened it on hover, so a click keeps it open; keys and taps toggle
                      const byMouse = (e.nativeEvent as PointerEvent).pointerType === 'mouse';
                      if (isActive && !byMouse) closeMenu();
                      else openMenu(i);
                    }}
                  >
                    {item.label} <Chevron />
                  </button>
                  <div
                    ref={(el) => { panelRefs.current[i] = el; }}
                    id={`nav-menu-${i}`}
                    className={`menu__panel${isActive ? ' is-active' : ''}${place}`}
                    style={{ left: rects[i]?.x ?? 0 }}
                  >
                    <ul className="menu__links" style={{ gridTemplateRows: `repeat(${rows}, auto)` }}>
                      {item.links.map((l) => (
                        <li key={l.href}>
                          <Link href={l.href} onClick={closeMenu}>
                            <strong>{l.title}<HoverArrow className="hover-arrow" /></strong>
                            <span>{l.text}</span>
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                </li>
              );
            })}
          </ul>
          <div
            className="menu__bg"
            aria-hidden="true"
            style={bg ? { width: bg.w, height: bg.h, transform: `translateX(${bg.x}px)` } : undefined}
          />
        </nav>

        <Link className="btn btn--gold nav__cta" href="/contact">
          Talk to us <HoverArrow className="hover-arrow" />
        </Link>
        <button
          className="nav__burger"
          type="button"
          aria-label={open ? 'Close menu' : 'Open menu'}
          aria-expanded={open}
          aria-controls="mobileMenu"
          onClick={() => setOpen((o) => !o)}
        >
          <span></span><span></span>
        </button>
      </div>
      {/* data-lenis-prevent: a wheel over the menu scrolls the menu (on a short screen), not the page behind it */}
      <div className="nav__mobile" id="mobileMenu" data-lenis-prevent>
        {MOBILE_NAV.map((l) => (
          <Link key={l.href} href={l.href} onClick={() => setOpen(false)}>{l.label}</Link>
        ))}
        <Link className="btn btn--gold" href="/contact" onClick={() => setOpen(false)}>Talk to us</Link>
      </div>
    </header>
  );
}
