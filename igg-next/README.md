# IGG Technology website (Next.js)

A Next.js 16 (App Router) port of the homepage prototype. It looks and behaves the same, with better loading.

## Run it

```powershell
npm install
npm run dev        # http://localhost:3000
```

Production build:

```powershell
npm run build
npm start          # http://localhost:3000
```

Add `?debug` to the URL, then call `__igg.goto(0.5)` in the console to jump to any point in the story.
Add `&hq` as well (`?debug&hq`) to switch off the adaptive quality step-down while reviewing visuals.

## What changed from the static prototype

| | Prototype | Next.js |
|---|---|---|
| HTML | Hand-written `index.html` | Prerendered at build time from React components; all copy is in the HTML |
| 3D code | 13 unminified files from jsDelivr (about 1.29 MB) | One minified chunk: 621 KB, **162 KB gzipped** (including the new hero), loaded after the page is visible |
| Fonts | Google Fonts request | `next/font`: self-hosted, preloaded, no layout shift |
| Logos and photos | Hotlinked full-size PNGs | WebP in every size, made ahead of time by `npm run photos` (see Images below) |
| Other pages | Not built | Header, footer, smooth scroll and reveals live in the shared layout, ready for inner pages |
| Leaving the page | n/a | The 3D scene frees its GPU memory when you navigate away and rebuilds when you return |

## Structure

```
src/
  app/
    layout.tsx         fonts, metadata, header, footer, smooth scroll (shared by every page)
    page.tsx           the homepage
    not-found.tsx      placeholder for routes that are not built yet
    globals.css        the design system (ported unchanged apart from fonts and loader classes)
  components/
    layout/            SiteHeader, SiteFooter, SmoothScroll (Lenis), RevealObserver, Logo
    home/              InceptionStory (the pinned 3D story), Partners, Services, StackExplorer,
                       DataHall (the second 3D section), CaseStudies, Trust, Cta
  content/
    site.ts            navigation, contact details, footer links
    home.ts            all homepage copy: edit text here, not in the components
  lib/
    ticker.ts          a single requestAnimationFrame loop shared by smooth scroll, header and 3D
    scroll.ts          scroll helpers that work with or without Lenis
  scene/               the Three.js world, unchanged from the prototype except:
                       fonts.js (canvas text uses the self-hosted fonts) and World.dispose()
    hall/              the data hall scene (DataHall.js) and its canvas textures
```

### The hero

The opening shot is an open 2U IGG compute node at real scale, modelled in code (`scene/heroNode.js`)
with procedural canvas textures (`scene/heroTextures.js`): circuit board, gold accelerator with
engraved mark, memory, heat sinks, fans, drive bays and LEDs. There are no model files and no video.

- **Lighting:** a hard key light behind and above the node (with a visible beam and dust in it) and a
  cool front fill. The studio lights dim while the hero is on screen.
- **Lens:** `scene/post.js` adds depth of field (half resolution, focused on the node) and corner
  fringing. Both fade out as the camera pulls back.
- **On scroll:** the copy leaves, the gold core rises out of the accelerator and the node burns away
  from the chip outwards. The core then drops to the floor and the story continues as before.
- **Tuning:** placement and the camera framing are the `HERO` constants at the top of `scene/World.js`.
  Timing is `orbRise`, `heroDissolve` and `heroOut` in `scene/timeline.js`. The spec callouts are the
  `h-*` entries in `LABELS`: `anchor` names a point on the node and `off` is where the chip sits
  relative to it, in vh. The frame loop keeps each chip inside the viewport and below the nav.
  Callouts are hidden at 900px and below.
- Loader: `components/home/LoaderMark.tsx` draws the IGG mark as SVG (geometry measured from the
  logo). The count from 1 to 100 follows the real boot stages and the mark builds one arm per
  sixth of the count.

### How the 3D story works in React

`InceptionStory` renders the hero, chapter copy, rail and HUD as normal HTML. After hydration it
dynamically imports `scene/World.js`, creates the canvas and runs the frame loop. Everything that
changes per frame (overlay fades, rail, HUD, labels) is written straight to the DOM, not through
React state, so scrolling never triggers a re-render.

To tune the story pacing, edit `src/scene/timeline.js` (3D) and the `in`/`out` values in
`src/content/home.ts` (copy).

## The data hall (second 3D section)

After the technology stack, a pinned section walks down a dark IGG data hall to the intelligence
core: one chapter per Intelligence Layer capability. Everything is procedural (no model or image files).

| Progress | Chapter | In the scene |
|---|---|---|
| 0.00 | Intelligence layer | The hall, with one rack already failing in red |
| 0.16 | Self-healing | A gold scan line sweeps the hall; the failing rack turns green as it passes |
| 0.38 | Predictive security | A hex firewall across the cross aisle stops incoming threats |
| 0.60 | Cloud intelligence | Data streams rise from the racks into a lit ceiling lattice |
| 0.80 | Business outcomes | The IGG mark (built from the loader's geometry) over the core, under a beam |

- **Copy:** `HALL` in `src/content/home.ts`. Each chapter's `start` must match the timings in
  `update()` in `scene/hall/DataHall.js`. Camera framing is the `KEYS` table at the top of that file.
- **Loading:** the chunk loads when the section is about 2.5 screens away. The scene is built in
  steps during pauses in scrolling, then times a few frames and picks a quality tier the device can
  hold, all before the section is on screen. On the integrated-GPU test machine a frame costs
  about 11 ms at the chosen tier, against about 37 ms for the hero at full quality.
- **Scrolling:** the scene renders only while the section is pinned. Scrolling in or out, it draws the
  edge frame once and holds it, so smooth scroll never competes with it.
- `?debug` adds `__hall.goto(0.5)` to the console; `?debug&hq` disables the quality step-down.
- Condensed type (the hall titles, case and trust figures, the CTA) uses Archivo's width axis from a
  self-hosted file, `src/app/fonts/archivo-wide-latin.woff2` (SIL Open Font License, Latin only). It
  is not preloaded, so the hero still loads only the regular Archivo.

## Images

The photos and the IGG logo are not resized by `next/image`. On Vercel that resized each photo on the
first request for each size and dropped the copies again within hours, so a page could show for a
second or two before its photo arrived. Instead, `scripts/photos.mjs` makes every size ahead of time:

- **Masters:** hero photos in `src/assets/photos`; the homepage photos in `public/photos`; the
  portraits in `public/team`; the logo in `public/brand` (resampled only, never redrawn).
- **Output:** each size goes to `public/img` with a fingerprint in its name, served with a one-year
  cache (`headers()` in `next.config.ts`). The list of sizes is written to `src/content/photos.ts`.
  Content files import photos from there. Hero photos also get a tiny copy that shows blurred
  underneath until the photo arrives.
- **Showing one:** `components/Photo.tsx` (`priority` for anything above the fold); the logo is
  `components/layout/Logo.tsx`.
- **Adding or changing a photo:** put the master in place, add its folder to `SETS` in the script
  if it is new, run `npm run photos`, and commit `public/img` with `src/content/photos.ts`.

## Before launch

- Partner logos (`public/partners`, listed in `PARTNERS` in `src/content/home.ts`) are stand-ins
  taken from open sources: Simple Icons, the Iconify `logos` and `devicon` sets, and Wikimedia
  Commons. ITSS is from iggtechnology.com. Replace them with the official artwork from each OEM's
  partner portal, and follow each programme's logo rules. Crop each SVG's viewBox to the artwork
  and update `ar`, its width / height. Zscaler and ITSS are small PNGs, so they look slightly soft
  on retina screens.
- Build the inner pages. Until they exist, Next.js prefetches the nav links and logs 404s in the
  console; those disappear once the routes are real.
- Test on a dedicated-GPU machine, real phones, and with reduced motion turned on.
- Startup: on the integrated-GPU test machine the loader shows for about 4 s, mostly shader
  compilation and the first frame. Check this on target devices. If it is too long, an option is to
  reveal the hero copy first and fade the 3D in when it is ready.
