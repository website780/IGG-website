'use client';

import { scrollToId } from '@/lib/anchors';

/* a link to a section further down the same page, scrolled to smoothly and clear of the section bar */
export default function AnchorLink({ id, className, children }: { id: string; className?: string; children: React.ReactNode }) {
  return (
    <a href={`#${id}`} className={className} onClick={(e) => { e.preventDefault(); scrollToId(id); }}>
      {children}
    </a>
  );
}
