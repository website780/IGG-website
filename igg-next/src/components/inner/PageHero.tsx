import Link from 'next/link';
import Photo from '@/components/Photo';
import type { Photo as PhotoData } from '@/content/photos';

/*
 * The photo every inner page opens with, after Kyndryl's inner pages: a full-width photograph under the
 * see-through header, darkened from the left so the white title, one short line and the actions read over it.
 * `children` sit in a dark glass strip along the photo's foot (a figures row, a facts row, an article's date).
 * `short` is for detail pages (a case study, a role, an article), whose titles are full sentences.
 */
export type Crumb = { label: string; href?: string };
/**
 * src: a hero photo from content/photos, made in every size ahead of time by `npm run photos` (see Photo)
 * pos: a CSS object-position, to keep a photo's subject in the crop
 */
export type HeroImage = { src: PhotoData; alt: string; pos?: string };

type Props = {
  title: string;
  lede?: React.ReactNode;
  crumbs?: Crumb[];
  actions?: React.ReactNode;
  image: HeroImage;
  children?: React.ReactNode;
  short?: boolean;
  className?: string;
};

export default function PageHero({ title, lede, crumbs, actions, image, children, short, className }: Props) {
  const cls = ['phero', short && 'phero--short', children && 'phero--strip', className].filter(Boolean).join(' ');
  return (
    <section className={cls}>
      <div className="phero__media">
        {/* the photo's tiny copy, blurred, under the photo: what shows for the moment before it arrives */}
        <span className="phero__blur" style={{ backgroundImage: `url(${image.src.blur})`, backgroundPosition: image.pos }} aria-hidden="true" />
        {/* fetched from the <head>, at top priority, before the browser has even read the hero */}
        <Photo photo={image.src} alt={image.alt} sizes="100vw" pos={image.pos} priority />
      </div>
      <div className="wrap phero__body">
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
      </div>
      {children && (
        <div className="phero__strip">
          <div className="wrap">{children}</div>
        </div>
      )}
    </section>
  );
}
