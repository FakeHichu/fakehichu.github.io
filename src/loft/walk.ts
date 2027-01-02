import { loft, mezzanine, solids, spawn, stairs } from './layout'

export type Spot = { x: number; y: number; z: number }
export const body = { radius: 0.25, height: 1.72, eye: 1.6, step: 0.45 }
const probes = [
  [0, 0],
  [body.radius, 0],
  [-body.radius, 0],
  [0, body.radius],
  [0, -body.radius],
]
const blocks = solids
  .filter((s) => !s.open)
  .map(({ at: [x, y, z], size: [w, h, d] }) => ({
    x0: x - w / 2,
    x1: x + w / 2,
    z0: z - d / 2,
    z1: z + d / 2,
    y0: y,
    y1: y + h,
  }))

/** Height of the walkable surface under a point that can be reached from height y. */
export function ground(x: number, z: number, y: number) {
  if (Math.abs(x) > loft.width / 2 || Math.abs(z) > loft.depth / 2) return
  const near = (h: number) => (Math.abs(h - y) <= body.step ? h : undefined)
  if (z >= mezzanine.z) return near(mezzanine.y) ?? near(0)
  if (x <= stairs.x1 && z >= stairs.z0)
    return near((mezzanine.y * (z - stairs.z0)) / (stairs.z1 - stairs.z0))
  return near(0)
}
/** Floor height if a body fits here, otherwise undefined. Needing floor on every side also prevents falls. */
export function fits(x: number, z: number, y: number) {
  for (const [dx, dz] of probes) if (ground(x + dx, z + dz, y) === undefined) return
  const h = ground(x, z, y)!
  for (const b of blocks) {
    if (b.y1 <= h + 0.1 || b.y0 >= h + body.height) continue
    const dx = x - Math.max(b.x0, Math.min(x, b.x1)),
      dz = z - Math.max(b.z0, Math.min(z, b.z1))
    if (dx * dx + dz * dz < body.radius ** 2) return
  }
  return h
}
/** Moves in short steps and slides along whatever it meets. */
export function move(from: Spot, dx: number, dz: number): Spot {
  const n = Math.max(1, Math.ceil(Math.hypot(dx, dz) / 0.08))
  let { x, y, z } = from
  for (let i = 0; i < n; i++) {
    for (const [sx, sz] of [
      [dx / n, dz / n],
      [dx / n, 0],
      [0, dz / n],
    ]) {
      const h = fits(x + sx, z + sz, y)
      if (h === undefined) continue
      x += sx
      z += sz
      y = h
      break
    }
  }
  return { x, y, z }
}
export function safe(s?: Partial<Spot>): Spot {
  const { x, y, z } = s ?? {}
  if ([x, y, z].every(Number.isFinite)) {
    const h = fits(x!, z!, y!)
    if (h !== undefined) return { x: x!, y: h, z: z! }
  }
  return { x: spawn.x, y: spawn.y, z: spawn.z }
}
