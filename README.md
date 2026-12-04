# IGG Technology: homepage redesign (prototype for approval)

> **The Next.js version is in [`igg-next/`](igg-next/README.md).** This static prototype is kept for side-by-side comparison and can be deleted once the port is signed off.

A static homepage. Its opening is a scroll-driven, real-time 3D "inception" story built with Three.js. It uses no video, no image sequences and no 3D model files: every object is procedural.

## Run it

```powershell
python -m http.server 5173
```

Then open http://localhost:5173. ES modules need a server; opening the file directly won't work.

## The scroll story (about 680vh desktop, 560vh mobile)

The chapters follow IGG's own four-phase approach and its seven-layer stack:

| # | Chapter | What happens in 3D |
|---|---|---|
| 0 | Hero | A gold "seed" core with orbiting nodes, echoing the IGG mark |
| 1 | Ground truth | The seed drops and a scan wave sweeps the floor. A grid, dimensioned footprints and annotations appear |
| 2 | Blueprint | Top-down view. Every object is drafted as blueprint line-work |
| 3 | Build | Trunk cables arrive from the dark and the rack rolls in. Servers slide into their bays, the desk is assembled, then the monitors, peripherals, chair and props. Patch and desk cables are routed |
| 4 | Run | Lights come on and rack LEDs cascade. Monitors boot (IGG splash), then show live NOC and SOC dashboards. Data pulses flow along the cables. Labels mark stack layers 01–06 |
| 5 | Secure | A hexagonal security dome rises over the estate: cyber security and data governance |
| 6 | Elevate | Beams rise to the AI intelligence layer: a halo shaped like the IGG mark, with the seed as its core |

After the story, the page switches to normal HTML sections: partners, four service pillars, the interactive seven-layer stack, the Intelligence Layer, case studies, credentials and clients, then the CTA and footer.

## Files

- `index.html` — markup and all copy (taken from iggtechnology.com)
- `assets/css/main.css` — design system and layout
- `assets/js/main.js` — Lenis smooth scroll, scroll-to-progress mapping, overlays, labels, rail and HUD, stack section, adaptive quality
- `assets/js/scene/` — the 3D world
  - `timeline.js` — every scroll window and label in one place; tune pacing here
  - `World.js` — renderer, lights, post-processing, camera path, per-frame state
  - `workstation.js`, `rack.js`, `cables.js`, `effects.js`, `screens.js`, `materials.js`

## Notes

- Dependencies come from jsDelivr, pinned via an import map: three@0.160.0 and lenis@1.1.13.
- The logos are hotlinked from iggtechnology.com. Copy them locally before going live.
- Performance: the pixel ratio is capped. Quality steps down automatically below about 40 fps (pixel ratio, then MSAA, then shadows and grain). On an Intel UHD 630 this settles at about 40 fps at 1440×900. Rendering pauses when the story is off-screen.
- Accessibility: all chapter copy is real HTML. There is a "Skip intro" link, and `prefers-reduced-motion` turns off smooth scrolling, camera drift and parallax. Without WebGL, a static gradient fallback shows instead.
- QA: add `?debug` to the URL, then call `__igg.goto(0.5)` in the console to jump to any point in the story.
