'use client';

import { useEffect, useRef } from 'react';

/*
 * A wrapper that is marked .is-live while it is on screen, so looping animations inside it (the service
 * visuals, product windows) only run while someone can see them.
 */
export default function LiveArea({ className, children }: { className?: string; children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => el.classList.toggle('is-live', e.isIntersecting));
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return <div ref={ref} className={className}>{children}</div>;
}
