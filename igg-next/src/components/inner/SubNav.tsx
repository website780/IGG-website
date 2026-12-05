'use client';

import { useEffect, useRef, useState } from 'react';
import { scrollToId } from '@/lib/anchors';

/*
 * A sticky bar of the page's sections, like the sub-navigation on Stripe's product pages: the page name on
 * the left, its sections on the right. It sits under the site header, and moves up to the top of the
 * window while the header is tucked away (the header sets data-nav on <html>). The section in view is
 * marked as current. On phones the links scroll sideways.
 */
export type SubNavItem = { id: string; label: string };

export default function SubNav({ title, items }: { title: string; items: SubNavItem[] }) {
  const [current, setCurrent] = useState(items[0]?.id);
  const listRef = useRef<HTMLUListElement>(null);

  useEffect(() => {
    const els = items.map((i) => document.getElementById(i.id)).filter((e): e is HTMLElement => !!e);
    // the current section is the last one whose top has passed a line a little below the bar
    const pick = () => {
      const line = 140;
      let id = items[0]?.id;
      for (const el of els) if (el.getBoundingClientRect().top <= line) id = el.id;
      setCurrent(id);
    };
    pick();
    window.addEventListener('scroll', pick, { passive: true });
    return () => window.removeEventListener('scroll', pick);
  }, [items]);

  // keep the current link in view when the list scrolls sideways on phones
  useEffect(() => {
    const list = listRef.current;
    const a = list?.querySelector<HTMLElement>('[aria-current="true"]');
    if (!list || !a || list.scrollWidth <= list.clientWidth) return;
    // measured against the list itself (offsetLeft would count from the bar, title included, and overshoot)
    const left = list.scrollLeft + a.getBoundingClientRect().left - list.getBoundingClientRect().left - 24;
    list.scrollTo({ left: Math.max(0, left), behavior: 'smooth' });
  }, [current]);

  return (
    <nav className="subnav" aria-label={`${title} sections`}>
      <div className="wrap subnav__inner">
        <span className="subnav__title">{title}</span>
        <ul ref={listRef}>
          {items.map((i) => (
            <li key={i.id}>
              <a
                href={`#${i.id}`}
                aria-current={current === i.id ? 'true' : undefined}
                onClick={(e) => { e.preventDefault(); scrollToId(i.id); }}
              >
                {i.label}
              </a>
            </li>
          ))}
        </ul>
      </div>
    </nav>
  );
}
