# 02:17 AM

An interactive bedroom and personal portfolio for **Hidhesh A Pillai (Hichu)**. Explore a monsoon-lit room in Story mode or at your own pace. The Contents panel and standalone portfolio provide direct access to projects, skills, education, leadership, coursework, a résumé and contact links.

![The desk lamp and workstation overlooking a rainy night skyline](public/social-preview.jpg)

Built with React, TypeScript, Vite, Three.js and React Three Fiber. The scene uses procedural geometry, local textures and a shared lighting shader. The HTML portfolio uses the same data as room inspections and can open independently of WebGL. Mobile visitors can open it before requesting the 3D bundle.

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

## Publish using GitHub Pages

1. Create your repository and upload the extracted source archive contents to its default branch. Include the hidden `.github` directory.
2. Open the repository’s **Settings → Pages**. Under **Build and deployment**, choose **GitHub Actions** as the source.
3. Open **Actions → Publish portfolio to GitHub Pages → Run workflow**. Select the default branch and run it. Approve the GitHub Pages environment if your repository requires that approval.
4. Open the URL from the deploy job. Verify the room, `#portfolio/projects` and the résumé download.

The manual workflow checks the unit tests and type-checks the production build. Vite uses a relative base and hash navigation. The workflow passes the actual Pages URL to Vite for the canonical URL and absolute social preview URL. For a manual build, set `VITE_SITE_URL` to the final site root in a local environment file or shell. Add an absolute canonical URL in a sitemap once the final URL is known if you choose to submit one.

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
