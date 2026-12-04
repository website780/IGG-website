/* small monoline icons shared by the inner pages; all decorative (the text beside them says the same) */

export const Check = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.2 4.2L19 7" /></svg>
);

export const Arrow = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
);

export const ArrowDown = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M6 13l6 6 6-6" /></svg>
);

export function CheckList({ items, one, className }: { items: string[]; one?: boolean; className?: string }) {
  return (
    <ul className={['checks', one && 'checks--one', className].filter(Boolean).join(' ')}>
      {items.map((t) => <li key={t}><Check />{t}</li>)}
    </ul>
  );
}
