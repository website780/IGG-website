/* small monoline icons shared by the inner pages; all decorative (the text beside them says the same) */

export const Check = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.2 4.2L19 7" /></svg>
);

export const Arrow = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
);

/* the four areas the Intelligence Layer comparison covers: a server, a shield, a cloud and a bar chart */
const AREA_PATHS: Record<string, React.ReactNode> = {
  infra: <><rect x="4" y="4" width="16" height="6.5" rx="1.6" /><rect x="4" y="13.5" width="16" height="6.5" rx="1.6" /><path d="M7.5 7.25h2.5M7.5 16.75h2.5" /></>,
  security: <><path d="M12 3.5l7 2.8v5.2c0 4.3-2.9 7.6-7 9-4.1-1.4-7-4.7-7-9V6.3z" /><path d="M9 12l2.2 2.2L15.5 10" /></>,
  cloud: <path d="M7.5 18.5h9.6a3.9 3.9 0 0 0 .5-7.8 5.5 5.5 0 0 0-10.6-1.1 4.5 4.5 0 0 0 .5 8.9z" />,
  reporting: <><path d="M4 20h16" /><path d="M7.5 16v-4.5M12 16V7M16.5 16v-6.5" /></>,
};

export const AreaIcon = ({ id }: { id: string }) => (
  <svg viewBox="0 0 24 24" aria-hidden="true">{AREA_PATHS[id]}</svg>
);

export function CheckList({ items, one, className }: { items: string[]; one?: boolean; className?: string }) {
  return (
    <ul className={['checks', one && 'checks--one', className].filter(Boolean).join(' ')}>
      {items.map((t) => <li key={t}><Check />{t}</li>)}
    </ul>
  );
}
