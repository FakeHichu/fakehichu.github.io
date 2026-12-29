# Runtime asset ledger

| Work | Author and origin | Licence and changes | Local path |
| --- | --- | --- | --- |
| Bedroom geometry, textures, cloud, photos, poster, desktop, skyline, foliage, rain and icons | Original project work created for this room | Procedural source, no external artwork or sample files | src/room, src/ui/Pages.tsx |
| Manrope | The Manrope Project Authors, [source](https://github.com/googlefonts/manrope) | SIL OFL 1.1, unmodified Fontsource variable web font | node_modules/@fontsource-variable/manrope, public/licenses/Manrope.txt |
| Cormorant Garamond | The Cormorant Project Authors, [source](https://github.com/CatharsisFonts/Cormorant) | SIL OFL 1.1, unmodified Fontsource Latin 500 normal and italic | node_modules/@fontsource/cormorant-garamond, public/licenses/Cormorant.txt |
| Portfolio text | Owner-supplied brief with editable draft descriptions | Project content | src/content/portfolio.ts |

Fonts are served from the local build. No remote images, GLBs, sound files or private references are shipped. Software dependencies are tracked separately in package-lock.json. The dependency packages include their respective software notices. Do not assume a tool's licence grants rights to art imported with it.

## Goal 02A additions

Original work generated in this project includes the architectural shell and fittings (`src/room/shell.ts`), furniture and textiles (`furniture.ts`), finish definitions, lighting shader, seeded rain and skyline revisions (`finishes.ts`, `lighting.ts`, `art.ts`, `exterior.ts`). No new third-party files or dependencies. All review images are local captures. Image 01 preserves the former draft identity for comparison only. The archive and gallery are outside the production build.

## Portfolio release additions

The favicon, project illustrations and added room props are original to the project. The room poster and 1200 × 630 sharing image are derived from locally captured 02:17 AM artwork. The résumé is generated from the public portfolio copy and uses the system browser’s PDF renderer. No real individuals appear in the project illustrations.
