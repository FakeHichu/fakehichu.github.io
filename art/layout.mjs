// Writes src/loft/layout.ts as JSON for Blender. Run: node art/layout.mjs
import { rolldown } from 'rolldown'
import { writeFileSync, mkdirSync } from 'node:fs'
const bundle = await rolldown({ input: 'src/loft/layout.ts', platform: 'node' , transform: { define: { 'import.meta.env.DEV': 'false' } } })
const { output } = await bundle.generate({ format: 'esm' })
const m = await import('data:text/javascript,' + encodeURIComponent(output[0].code))
mkdirSync('art/cache', { recursive: true })
writeFileSync('art/cache/layout.json', JSON.stringify({ loft: m.loft, mezzanine: m.mezzanine, stairs: m.stairs, solids: m.solids, placements: m.placements }))
