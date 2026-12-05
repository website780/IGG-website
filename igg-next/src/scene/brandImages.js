// The client's logo files (public/brand), loaded once and shared by the 3D scenes' canvas textures.
// Canvases are drawn straight away; whatever uses a logo draws it as soon as the file has loaded.
export const MARK = '/brand/igg-mark.webp'; // the lattice alone, square
export const LOGO_ON_DARK = '/brand/igg-logo-on-dark.webp'; // lattice + wordmark in white, 1200 x 846

const cache = new Map();

export function brandImage(src) {
  if (typeof Image === 'undefined') return null;
  let img = cache.get(src);
  if (!img) {
    img = new Image();
    img.decoding = 'async';
    img.src = src;
    cache.set(src, img);
  }
  return img;
}

export const isReady = (img) => !!img && img.complete && img.naturalWidth > 0;

export function whenReady(img, fn) {
  if (!img) return;
  if (isReady(img)) fn();
  else img.addEventListener('load', fn, { once: true });
}

// the image in one flat colour, its shape (alpha) kept: for engraved and lit versions of the mark
export function tinted(img, color, w, h = w) {
  const c = document.createElement('canvas');
  c.width = Math.round(w);
  c.height = Math.round(h);
  const x = c.getContext('2d');
  x.drawImage(img, 0, 0, c.width, c.height);
  x.globalCompositeOperation = 'source-in';
  x.fillStyle = color;
  x.fillRect(0, 0, c.width, c.height);
  return c;
}
