import Link from 'next/link';

/*
 * The light band every inner page opens with. It is marked light so the header switches to dark text over it.
 * The title and lede sit on the left; `aside` takes the right column for something the page actually has
 * to show (an index of its sections, headline figures, a product window), never decoration.
 * `children` render full width under the grid (a facts row, a figures strip).
 */
export type Crumb = { label: string; href?: string };

type Props = {
  title: string;
  lede?: React.ReactNode;
  crumbs?: Crumb[];
  actions?: React.ReactNode;
  aside?: React.ReactNode;
  children?: React.ReactNode;
  /** short: less height, for detail and legal pages */
  short?: boolean;
  className?: string;
};

export default function PageHero({ title, lede, crumbs, actions, aside, children, short, className }: Props) {
  const cls = ['phero', short && 'phero--short', aside && 'phero--aside', className].filter(Boolean).join(' ');
  return (
    <section className={cls} data-theme="light">
      <div className="wrap">
        <div className="phero__grid">
          <div className="phero__main">
            {crumbs && (
              <nav className="crumbs" aria-label="Breadcrumb">
                <ol>
                  {crumbs.map((c, i) => (
                    <li key={c.label}>
                      {c.href ? <Link href={c.href}>{c.label}</Link> : <span aria-current={i === crumbs.length - 1 ? 'page' : undefined}>{c.label}</span>}
                    </li>
                  ))}
                </ol>
              </nav>
            )}
            <h1 className="phero__title">{title}</h1>
            {lede && <p className="phero__lede">{lede}</p>}
            {actions && <div className="phero__actions">{actions}</div>}
          </div>
          {aside && <div className="phero__aside">{aside}</div>}
        </div>
        {children}
      </div>
    </section>
  );
}
