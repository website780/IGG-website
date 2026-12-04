# The blue version of the dark sections

These are copies of the site files from before the client asked for green instead of blue, saved on 4 December 2026. Nothing here is used by the site. They are kept in case the blue is ever wanted back.

## What each folder holds

**1-before-hero-went-green** holds the homepage 3D hero (the story) in navy blue.

| Backup file | Goes back to |
| --- | --- |
| globals.css | igg-next/src/app/globals.css |
| page.tsx | igg-next/src/app/page.tsx |
| World.js, materials.js, effects.js, screens.js, heroNode.js, rack.js | igg-next/src/scene/ |

**2-before-hall-and-footer-went-green** holds the data hall section and the footer in navy blue, with the hero already green.

| Backup file | Goes back to |
| --- | --- |
| globals.css | igg-next/src/app/globals.css |
| DataHall.js, hallTextures.js | igg-next/src/scene/hall/ |
| DataHall.tsx | igg-next/src/components/home/ (no colour change, same as the current file) |
| SiteFooter.tsx | igg-next/src/components/layout/ (no colour change, same as the current file) |

## Putting the blue back

- **Everything blue again:** copy the files from folder 1 over the current ones, then copy DataHall.js and hallTextures.js from folder 2. Don't use folder 2's globals.css in this case, because it has the green hero.
- **Only the hall and footer blue again:** copy everything from folder 2.

Only colours changed after these copies were made, so restoring them undoes nothing else. That holds only until the site is changed again. If other edits are made to these files later, compare them first instead of copying straight over.
