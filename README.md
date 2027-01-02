# 02:17 AM

A walkable night loft and personal portfolio for **Hidhesh A Pillai (Hichu)**. Follow a black cat down the hallway, let yourself in with an ID card and pick things up. The plain portfolio page has the projects, skills, education, leadership, coursework, résumé and contact links, and opens without any 3D.

![The loft at night, with its tall window over the city](public/loft-preview.jpg)

Built with React, TypeScript, Vite, Three.js and React Three Fiber. The loft is modelled with Blender scripts and its light is baked into the textures, so phones only draw the result. The first version, a monsoon bedroom, is still included.

## Local development

Use Node.js 22.12 or later on the 22.x line and npm.

```sh
npm ci
npm run dev -- --strictPort
```

Open http://localhost:5173/. Use Contents for a quick overview, or open `/#portfolio/about` directly. The inspector is available at `/?inspect` in development.

## Build and test

```sh
npm run typecheck
npm test
npm run build
npm run preview -- --strictPort
```

Production files are in `dist/`. With development and preview running, use `npm run qa` for Playwright journeys. On Linux, `HARDWARE=1 npm run qa` selects OpenGL acceleration. The tests use local Brave when available. Set `BROWSER` to a compatible Chromium executable or use Playwright Chromium. See the release verification for the subpath suite.

## The loft (V2)

Run `npm run loft` and open http://localhost:5173/, or add `?v2` to any address. `?v1` always opens the original bedroom. A plain `npm run build` still makes the bedroom site. `VITE_LOFT=1 npm run build` makes the loft site, and the publish workflow sets that for you.

Walk with WASD or the arrow keys, look by clicking or dragging, press E to inspect and Escape for the menu. Drag or use the left and right arrows to turn whatever you are holding. Phones get a movement stick. The intro plays once for each visitor and can be replayed from the menu or at `#loft/intro`. Story mode visits the portfolio in four steps.

| To change | Edit |
| --- | --- |
| Where furniture and objects are. Collision and aiming follow | `src/loft/layout.ts` |
| Thingy the cat: route, timing and poses | `src/loft/cat.ts` |
| Cyberdeck commands and the cards for the cat, coffee, lucky cat, basketball and cars | `src/loft/Aside.tsx` |
| Which objects can be held, and how they turn | `grips` in `src/loft/hands.ts` |
| Interface colours. Each kind of object has an accent, used by its card and by the 3D markers | `src/loft/tones.ts` |
| The intro: scenes, captions and hallway | `src/loft/Intro.tsx` and `src/loft/hallway.ts`. The card and the memories take their facts from `src/content/portfolio.ts` |
| The memories drawn in light along the hallway | `src/loft/memories.ts` |
| Easter eggs: Red behind the coffee bar (or `sus` in the cyberdeck), typing 67, and the UFO with its butterfly outside the window (or `ufo`) | `src/loft/eggs.ts` |
| The 3D brackets, beacons and light rings around objects | `src/loft/marker.ts` |
| Little discoveries | `secrets` in `src/loft/prefs.ts` |
| Pictures of the loft: title screen, sharing, and the view through the intro's door. Retake them after a visual change | `loft-poster.jpg`, `loft-preview.jpg`, `loft-door.jpg` in `public/` |
| Furniture models, lights, wall art and car colours. Needs a new bake | `art/`, see [art/README.md](art/README.md) |
| Glass, spacing and motion of the interface | `src/loft/loft.css` |
| Lettering. Doto for big headings, Manrope for reading | `src/loft/type.css` |
| Coffee and basketball: brewing time, number of sips, length of a dribble | `src/loft/brew.ts` |
| How springy things feel | `src/loft/spring.ts`, used by the camera, hands and markers |

`npm test` checks that everything can be reached on foot and that Thingy never walks through furniture. With the dev server running, `npm run qa:loft` runs the browser journeys.

## Publish using GitHub Pages

1. Create your repository and upload the extracted source archive contents to its default branch. Include the hidden `.github` directory.
2. Open the repository’s **Settings → Pages**. Under **Build and deployment**, choose **GitHub Actions** as the source.
3. Open **Actions → Publish portfolio to GitHub Pages → Run workflow**. Select the default branch and run it. Approve the GitHub Pages environment if your repository requires that approval.
4. Open the URL from the deploy job. Verify the room, `#portfolio/projects` and the résumé download.

The workflow also runs on every push to `main`. It publishes the loft. To publish the bedroom again, remove the `VITE_LOFT` line from `.github/workflows/deploy.yml`. It type-checks the production build. Vite uses a relative base and hash navigation. The workflow passes the actual Pages URL to Vite for the canonical URL and absolute social preview URL. For a manual build, set `VITE_SITE_URL` to the final site root in a local environment file or shell. Add an absolute canonical URL in a sitemap once the final URL is known if you choose to submit one.

[Official GitHub Pages workflow documentation](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages)

## Maintain and customise

| Location | Use |
| --- | --- |
| `src/content/portfolio.ts` | Update identity, contact links, education, skills, coursework or project information. Add entries with stable unique IDs |
| `src/room/layouts.ts` and `src/room/catalog.ts` | Change room dimensions and furniture attachments. Keep metre-scale measurements |
| `src/room/variants/` and `src/room/objects.ts` | Register a replacement model or bind a new object to a shared section or action |
| `src/experience/` | Camera motion, interaction and story state |
| `src/ui/` | Portfolio sections, Contents and inspection panels |
| `public/Hidhesh_A_Pillai_Resume.pdf` | Replace with the public résumé. Update the shared data and run `node tests/resume.mjs` against the dev server to regenerate from the print view |

Keep private reference images outside the repository. Use Pinterest boards as inspiration and independently license or create production assets. The [customisation guide](docs/customising.md) documents layouts, lights, placement and the reference workflow. Next milestones can replace individual objects or reconstruct the room from measured references. [Third-party asset licences](docs/assets.md)

Use Tab to reach room controls or Explore objects, Enter to select and Escape to close inspections. The app respects system reduced motion and offers a lighter rendering setting. Browser performance, limitations and test instructions are in the [release verification](docs/release.md).
