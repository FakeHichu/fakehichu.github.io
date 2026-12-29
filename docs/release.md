# 02:17 AM v1.0 release verification

The release is staged locally. Follow the [README](../README.md) to publish using your own repository. The manually dispatched workflow uses the official Pages build and deploy steps. The workflow itself needs a configured repository to run.

## Content and room

The portfolio uses the owner-provided identity, field, location, email, education, marks, activities, coursework, languages and project details. The résumé is one A4 page derived from the same content. Phone numbers and private addresses are excluded. Project art is illustrative. GitHub links use the supplied profile and the public projects listed on that profile. The honeypot showcase is descriptive.

| Room object | Action |
| --- | --- |
| Student ID | About me |
| Desk lamp | Toggle lighting and introduce the story |
| Journal | Read the education timeline and open coursework or honours |
| Monitor | Browse all five project showcases, including MoosicH, Willowmere, Memora and the Defensive Network Honeypot |
| Bookshelf | Browse skills and languages |
| Medal | View leadership, sports, NCC and school recognition |
| Smartphone | Email, copy the address, visit GitHub |
| Drawer | Discover the folded cloud and reach the résumé |
| Clock | Switch time format and read Behind the room |
| Window | Read the closing reflection and reach contact |
| Door | Open the closing contact card from Explore objects or the scene |
| Contents | Open all nine portfolio sections and choose how to explore |

The four original discovery IDs still govern Story mode. Education, technical interests and honours are available through the chapter panels and associated objects, including in Free exploration. The project shortcuts share the monitor so the furniture stays legible. Saved state remains compatible with the 02A release.

## Reproduction

1. Run `npm ci`, `npm test`, `npm run build`, and both Vite servers described in the README.
2. Run the existing browser suite with `HARDWARE=1 npm run qa` on Linux, or omit the hardware flag for a software renderer.
3. Serve the built files from a folder called `test-portfolio` within a static server root. Serve port 4174 and run `node tests/release.mjs`. Set `RELEASE_URL` if using another URL. There is no history API rewrite involved.
4. Run `node tests/resume.mjs` with the dev server running to regenerate the PDF after changing data. The résumé print route also works in the static build.

Checks cover pointer and keyboard story completion, replay, free exploration, all four furniture variants, portrait and landscape touch, persistence, context recovery and WebGL-disabled fallback. The release suite checks the nine Contents sections, all five project views, added room inspections, downloadable PDF, print invocation, clipboard result, contact link destinations, return to room, direct hash refresh, and mobile HTML entry with zero room bundle requests. The email action is verified as a mailto link. Launching a device mail client depends on the visitor’s setup.

## Deployment and limits

The static bundle includes a favicon, room poster, actual room render for social previews, PDF and local fonts. Build with `VITE_SITE_URL` to set the absolute share and canonical URLs. The owner’s GitHub Pages workflow supplies the URL automatically. Publication and the hosted social card remain unverified until the workflow is run.

Headless testing used Chromium via Brave on Linux with the GeForce GTX 1650 Max-Q and device pixel ratio 1. Physical iOS and Android devices, Safari, Firefox and assistive technology were outside the test environment. The deployed site needs JavaScript for its shared HTML reading interface. Ambient lighting and the room layout remain the original project’s artistic interpretation.

## Final measurements

| Check | Result |
| --- | --- |
| TypeScript and Vite production build | Passed |
| Vitest | 17 tests passed across 3 files |
| Prettier | Passed on source, tests, Vite config and HTML entry |
| Standalone static server at `/test-portfolio/` | Release suite passed |
| Desktop room cold transfer | 480,399 bytes across 9 requests |
| Direct mobile HTML route | 139,006 bytes across 6 requests, zero 3D requests |
| Main JavaScript | 253.46 kB minified, 80.92 kB gzip estimate |
| Lazy room JavaScript | 972.47 kB minified, 262.30 kB gzip estimate |
| Opening draw calls | 74 across 15 nonempty frames |
| Opening callback rate | About 30.4 per second over 2.5 seconds |
| PDF | One A4 page, 29,470 bytes, text extraction verified |

Cold transfer uses Resource Timing in a fresh Chromium context with Vite preview and includes response overhead. The headless animation rate describes that browser session. Vite reports a large-chunk advisory for the lazy room bundle and a future config-loader advisory. The bundle remains under the room transfer budget. GitHub Pages build behavior was checked with an arbitrary local subdirectory and a separate build with a synthetic absolute URL.

The visual-review archive includes 17 captures and an offline index. The source archive contains the workflow, project code, lockfile, public assets, tests and release documentation. The production archive contains the contents of dist with index.html at the ZIP root. Historical 02A review material remains in the workspace.
