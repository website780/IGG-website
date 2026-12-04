// next/font self-hosts the fonts under generated family names and exposes them as CSS variables
// on <html>. Canvas text (dashboards, server bezels) has to use those same names.
function cssFont(variable, fallback) {
  if (typeof document === 'undefined') return fallback;
  const family = getComputedStyle(document.documentElement).getPropertyValue(variable).trim();
  return family ? `${family}, ${fallback}` : fallback;
}

export const MONO = cssFont('--font-plex-mono', '"IBM Plex Mono", ui-monospace, monospace');
export const SANS = cssFont('--font-inter', 'Inter, system-ui, sans-serif');
