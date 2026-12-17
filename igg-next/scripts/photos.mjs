// Makes every size of the site's photos and logo ahead of time, so no image is ever resized while a visitor waits.
//
// next/image resizes a photo on Vercel the first time each size is asked for, and Vercel drops those copies again
// within hours, so a page could show for a second or two before its photo arrived. Instead, this writes each
// photo at a set of widths to public/img/, with a fingerprint of the file in each name (so browsers and the CDN
// can keep them for a year, and a changed photo gets a new address), and writes src/content/photos.ts, which
// the content files import. Hero photos also get a tiny copy, shown blurred for the moment before they arrive.
//
// Run after adding or changing a photo:  npm run photos
import { createHash } from 'node:crypto';
import { mkdirSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import sharp from 'sharp';

const OUT = 'public/img';
const SETS = [
  // full-width inner-page heroes (the masters are kept out of public/, as only these sizes are served)
  { dir: 'src/assets/photos', match: /^hero-/, widths: [640, 960, 1280, 1920, 2560, 2880], blur: true },
  // the four service cards on the homepage
  { dir: 'src/assets/photos', match: /^service-/, widths: [480, 720, 960, 1280, 1640, 2000] },
  // the photos inside the giant letters on the homepage
  { dir: 'src/assets/photos', match: /^life-/, widths: [640, 960, 1280, 1640, 2200] },
  // the first frames of the films that open /home-2
  { dir: 'src/assets/photos', match: /^film-/, widths: [640, 960, 1440] },
  // the tall industry cards on /home-2 (about 300px wide, twice that on sharp screens)
  { dir: 'src/assets/photos', match: /^industry-/, widths: [400, 600, 800, 1200] },
  // the homepage's office photo and the two photos in the "why IGG" grid
  { dir: 'public/photos', match: /^(home-office-dubai|why-)/, widths: [480, 720, 960, 1280, 1600, 2000] },
  // the leadership and advisory portraits on the About page
  { dir: 'public/team', match: /\.webp$/, prefix: 'team-', widths: [160, 320, 480, 640, 960] },
  // the client's logo, resampled only (never redrawn), at the sizes the header and footer show it
  { dir: 'public/brand', match: /^igg-logo(-on-dark)?\.webp$/, widths: [120, 180, 240, 360], logo: true },
];

const camel = (s) => s.replace(/-([a-z0-9])/g, (_, c) => c.toUpperCase());

rmSync(OUT, { recursive: true, force: true });
mkdirSync(OUT, { recursive: true });

const entries = [];
let total = 0;
for (const set of SETS) {
  for (const file of readdirSync(set.dir).filter((f) => f.endsWith('.webp') && set.match.test(f)).sort()) {
    const name = (set.prefix ?? '') + file.replace(/\.webp$/, '');
    const path = join(set.dir, file);
    const { width, height } = await sharp(path).metadata();
    const widths = [...new Set(set.widths.map((w) => Math.min(w, width)))];
    const srcs = [];
    for (const w of widths) {
      const img = sharp(path).resize({ width: w });
      const buf = await (set.logo ? img.webp({ quality: 92, alphaQuality: 100, effort: 6 }) : img.webp({ quality: 80, effort: 6 })).toBuffer();
      const out = `${name}-${w}.${createHash('sha256').update(buf).digest('hex').slice(0, 10)}.webp`;
      writeFileSync(join(OUT, out), buf);
      srcs.push([w, `/img/${out}`]);
      total += buf.length;
    }
    const entry = { key: camel(name), width, height, srcs };
    if (set.blur) entry.blur = `data:image/webp;base64,${(await sharp(path).resize({ width: 24 }).webp({ quality: 60 }).toBuffer()).toString('base64')}`;
    entries.push(entry);
    console.log(name.padEnd(28), widths.join(' '));
  }
}

const body = entries
  .map((e) => [
    `export const ${e.key}: Photo = {`,
    `  width: ${e.width},`,
    `  height: ${e.height},`,
    ...(e.blur ? [`  blur: '${e.blur}',`] : []),
    `  srcs: [`,
    ...e.srcs.map(([w, u]) => `    [${w}, '${u}'],`),
    `  ],`,
    `};`,
  ].join('\n'))
  .join('\n\n');

writeFileSync(
  'src/content/photos.ts',
  [
    '// Written by scripts/photos.mjs: run `npm run photos` instead of editing this file.',
    "// Each photo's sizes in public/img, narrowest first, and for hero photos a tiny copy to show blurred while it loads.",
    '',
    'export type Photo = { width: number; height: number; blur?: string; srcs: [number, string][] };',
    '',
    body,
    '',
  ].join('\n'),
);
console.log(`${entries.length} images, ${(total / 1024 / 1024).toFixed(1)} MB in ${OUT}`);
