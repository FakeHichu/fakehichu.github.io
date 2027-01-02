import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import { identity } from './src/content/portfolio'

const escape = (value: string) =>
  value
    .replaceAll('&', '&amp;')
    .replaceAll('"', '&quot;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, '.', 'VITE_')
  const raw = env.VITE_SITE_URL?.trim()
  const loft = env.VITE_LOFT === '1'
  const preview = loft ? 'loft-preview.jpg' : 'social-preview.jpg'
  const url = raw ? new URL(raw.endsWith('/') ? raw : raw + '/') : undefined
  if (url && (!['https:', 'http:'].includes(url.protocol) || url.search || url.hash)) {
    throw Error('VITE_SITE_URL must be an HTTP(S) site root with no query or fragment.')
  }
  const structured = {
    '@context': 'https://schema.org',
    '@type': 'Person',
    name: identity.fullName,
    alternateName: identity.name,
    knowsAbout: identity.field,
    sameAs: [identity.github],
    ...(url && { url: url.href }),
  }
  return {
    base: './',
    plugins: [
      react(),
      {
        name: 'portfolio-metadata',
        transformIndexHtml(html) {
          const description = escape(identity.description)
          const title = escape(identity.title)
          return html.replace(
            '<!-- portfolio-metadata -->',
            [
              `<title>${title}</title>`,
              `<meta name="description" content="${description}">`,
              '<meta property="og:type" content="website">',
              `<meta property="og:title" content="${title}">`,
              `<meta property="og:description" content="${description}">`,
              `<meta property="og:image" content="${url ? escape(new URL(preview, url).href) : './' + preview}">`,
              '<meta property="og:image:width" content="1200">',
              '<meta property="og:image:height" content="630">',
              `<meta property="og:image:alt" content="${loft ? 'A warm two-storey loft at night with tall windows over a city' : 'Warm desk lamp in a bedroom overlooking a rainy night skyline'}">`,
              ...(url
                ? [
                    `<link rel="canonical" href="${escape(url.href)}">`,
                    `<meta property="og:url" content="${escape(url.href)}">`,
                  ]
                : []),
              `<script type="application/ld+json">${JSON.stringify(structured).replaceAll('<', '\\u003c')}</script>`,
            ].join('\n'),
          )
        },
      },
    ],
  }
})
