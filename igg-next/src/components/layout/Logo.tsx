import { preload as preloadImage } from 'react-dom';
import { fallbackOf, srcSetOf } from '@/components/Photo';
import { iggLogo, iggLogoOnDark } from '@/content/photos';

/*
 * The client's logo (December 2026): as supplied for light grounds, and with the wordmark in white for dark ones.
 * The masters are public/brand/igg-logo.webp and igg-logo-on-dark.webp; scripts/photos.mjs resamples them (and
 * nothing more) to the few widths shown here, served as plain files so the logo is there as soon as the page is.
 */
/** preload: fetch it from the <head> first (the header's); lazy: only when scrolled near (the footer's) */
type Props = { variant: 'on-dark' | 'color'; height: number; className?: string; preload?: boolean; lazy?: boolean; decorative?: boolean };

export default function Logo({ variant, height, className, preload, lazy, decorative }: Props) {
  const photo = variant === 'on-dark' ? iggLogoOnDark : iggLogo;
  const width = Math.round((height * photo.width) / photo.height);
  const srcSet = srcSetOf(photo);
  const sizes = `${width}px`;
  const src = fallbackOf(photo, width * 2);
  if (preload) preloadImage(src, { as: 'image', imageSrcSet: srcSet, imageSizes: sizes, fetchPriority: 'high' });
  return (
    // eslint-disable-next-line @next/next/no-img-element -- the sizes are made ahead of time, see above
    <img
      className={className}
      src={src}
      srcSet={srcSet}
      sizes={sizes}
      alt={decorative ? '' : 'IGG Technology'}
      width={width}
      height={height}
      loading={lazy ? 'lazy' : undefined}
      decoding="async"
      fetchPriority={preload ? 'high' : undefined}
    />
  );
}
