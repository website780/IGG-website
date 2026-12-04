// One requestAnimationFrame loop for the whole site. Subscribers run in priority order
// (lower first), so smooth scroll always updates before anything that reads the scroll position.

type Tick = (now: number) => void;
type Sub = { fn: Tick; priority: number };

const subs: Sub[] = [];
let frame = 0;

function loop(now: number) {
  for (const s of subs.slice()) s.fn(now);
  frame = subs.length ? requestAnimationFrame(loop) : 0;
}

export function addTicker(fn: Tick, priority = 0): () => void {
  const sub = { fn, priority };
  subs.push(sub);
  subs.sort((a, b) => a.priority - b.priority);
  if (!frame) frame = requestAnimationFrame(loop);
  return () => {
    const i = subs.indexOf(sub);
    if (i >= 0) subs.splice(i, 1);
  };
}

export const TICK = { scroll: 0, scene: 10 } as const;
