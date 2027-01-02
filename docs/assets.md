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

## The loft (V2)

| Work | Author and origin | Licence and changes | Local path |
| --- | --- | --- | --- |
| Loft building, sofa, tables, desks, shelves, bed, clothes, shoes, miniature cars, coffee machine, lucky cat, cyberdeck, clock, phone, ID card, medal, journal, lamps, books and small props | Original, modelled in code | Project work | art/build.py, art/rooms.py, art/heroes.py, public/loft |
| Night city and wall art | Original, painted in code | Project work | art/paint.py, public/loft/city.webp |
| Camera_01, mid_century_lounge_chair, modern_arm_chair_01, desk_lamp_arm_01, potted_plant_01, potted_plant_02, potted_plant_04, throw_pillows_01, boombox, cassette_player, portable_cassette_player, classic_laptop, television_02, digital_wrist_watch, vintage_electric_kettle, metal_stool_01, standing_picture_frame_01, vintage_suitcase, wicker_basket_01, tea_set_01, rubber_duck_toy, vintage_video_camera | [Poly Haven](https://polyhaven.com/models) | CC0. Resized, simplified, repainted with a brush filter and baked into the loft pictures | public/loft |

The miniature cars carry no badges. They are provisional silhouettes of a Supra, a Hilux, a Crown and a W124.

### Interface components

| Component | Licence | Used for |
| --- | --- | --- |
| [cmdk](https://github.com/pacocoursey/cmdk) 1.1.1 | MIT | Searchable list of objects in the loft |
| [Sonner](https://github.com/emilkowalski/sonner) 2.0.8 | MIT | Notices when a discovery is found |
| [Doto](https://github.com/oliverlalan/Doto) | OFL 1.1 | Dot-matrix headings in the loft |
| [React Bits](https://github.com/DavidHDev/react-bits) SpotlightCard, unchanged | MIT with Commons Clause. Free to use in a site, not to resell or repackage | The two choices on the title screen |

Licence texts are in `public/licenses`.
