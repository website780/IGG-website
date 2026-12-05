import type { CSSProperties } from 'react';
import { preload } from 'react-dom';
import type { Photo as PhotoData } from '@/content/photos';

/*
 * A photo from content/photos, made in every size ahead of time by `npm run photos` and served as plain files.
 * It stands in for next/image, which resizes on Vercel on the first visit to each size and keeps the result
 * only for hours, so photos used to arrive a second or two after the page.
 */
export const srcSetOf = (p: PhotoData) => p.srcs.map(([w, url]) => `${url} ${w}w`).join(', ');
/** the file for a browser that ignores srcset: the first at least `min` wide, else the widest */
export const fallbackOf = (p: PhotoData, min = 1280) => (p.srcs.find(([w]) => w >= min) ?? p.srcs[p.srcs.length - 1])[1];

type Props = {
  photo: PhotoData;
  alt: string;
  /** as for <img sizes>: how wide the photo shows, so the browser picks the right file */
  sizes: string;
  /** fill the nearest positioned parent, like next/image's fill */
  fill?: boolean;
  /** a CSS object-position, to keep the subject in the crop */
  pos?: string;
  /** above the fold: fetched from the <head> at top priority rather than when scrolled near */
  priority?: boolean;
  className?: string;
};

export default function Photo({ photo, alt, sizes, fill, pos, priority, className }: Props) {
  const srcSet = srcSetOf(photo);
  const src = fallbackOf(photo);
  if (priority) preload(src, { as: 'image', imageSrcSet: srcSet, imageSizes: sizes, fetchPriority: 'high' });
  const style: CSSProperties | undefined = fill
    ? { position: 'absolute', inset: 0, width: '100%', height: '100%', color: 'transparent', objectPosition: pos }
    : pos ? { objectPosition: pos } : undefined;
  return (
    // eslint-disable-next-line @next/next/no-img-element -- the sizes are made ahead of time, see above
    <img
      className={className}
      src={src}
      srcSet={srcSet}
      sizes={sizes}
      alt={alt}
      width={fill ? undefined : photo.width}
      height={fill ? undefined : photo.height}
      loading={priority ? 'eager' : 'lazy'}
      decoding="async"
      fetchPriority={priority ? 'high' : undefined}
      style={style}
    />
  );
}
