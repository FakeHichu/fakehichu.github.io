import { items, type Binding } from '../room/objects'
import type { V } from '../room/layouts'

// One unit is one metre. Y is up, negative Z faces the windows, the origin is the centre of the ground floor.
export const loft = { width: 12, depth: 8, height: 5.8, slab: 0.25 }
export const mezzanine = { y: 2.9, z: 1 }
export const stairs = { x0: -6, x1: -4.8, z0: -3.16, z1: mezzanine.z, steps: 16 }
export const spawn = { x: -0.6, y: 0, z: 2.9, yaw: 0 }

export const zones = {
  studio: { label: 'Development studio', at: [3, 0, -2.4] },
  gallery: { label: 'Automotive & tech gallery', at: [4.9, 0, 0] },
  library: { label: 'Library', at: [-4.2, 0, 2.9] },
  lounge: { label: 'Central lounge', at: [-1.2, 0, -1.4] },
  coffee: { label: 'Coffee bar', at: [1.9, 0, 2.7] },
  fashion: { label: 'Fashion & lifestyle wall', at: [4.6, 0, 2.6] },
  bedroom: { label: 'Mezzanine bedroom', at: [-1, 2.9, 1.7] },
  archive: { label: 'Personal archive', at: [4, 2.9, 2.5] },
} satisfies Record<string, { label: string; at: V }>
export type Zone = keyof typeof zones

/** The space a piece of furniture takes up. `at` is the centre of its base. It blocks movement unless `open` is set. */
export type Solid = { zone: Zone; at: V; size: V; open?: true }
const up = mezzanine.y
export const solids: Solid[] = [
  { zone: 'lounge', at: [0, 0, -1.3], size: [3.4, 0.02, 2.6], open: true },
  { zone: 'lounge', at: [0, 0, 0], size: [2.4, 0.78, 0.95] },
  { zone: 'lounge', at: [0, 0, -1.5], size: [1.2, 0.4, 0.7] },
  { zone: 'lounge', at: [0, 3.7, -1.3], size: [0.9, 0.75, 0.9], open: true },
  { zone: 'lounge', at: [-2.6, 0, -3.4], size: [0.5, 1.5, 0.5] },
  { zone: 'lounge', at: [-3.15, 0, -3.62], size: [0.36, 0.65, 0.36] },
  { zone: 'studio', at: [4, 0, -3.4], size: [2.2, 0.77, 0.8] },
  { zone: 'studio', at: [4.1, 0, -2.2], size: [0.72, 1, 0.72] },
  { zone: 'studio', at: [5.95, 1.1, -3], size: [0.06, 1, 1.4] },
  // Nobody important. Definitely not by a vent.
  { zone: 'coffee', at: [3.34, 0, 3.66], size: [0.3, 0.36, 0.3] },
  // The bench with the shoes and the ball.
  { zone: 'gallery', at: [5.79, 0, -1.5], size: [0.36, 0.45, 1.14] },
  { zone: 'gallery', at: [5.72, 0, 0], size: [0.45, 1.9, 1.7] },
  { zone: 'library', at: [-4.1, 0, 3.78], size: [3.2, 2.2, 0.36] },
  { zone: 'library', at: [-2.9, 0, 2], size: [0.8, 0.75, 0.8] },
  { zone: 'library', at: [-3.75, 0, 2.15], size: [0.4, 0.42, 0.4] },
  { zone: 'library', at: [-2.15, 0, 2.55], size: [0.5, 0.3, 0.5] },
  { zone: 'fashion', at: [5.66, 0, 1.55], size: [0.36, 0.3, 0.5] },
  { zone: 'archive', at: [4.5, up, 3.02], size: [0.36, 0.5, 0.36] },
  { zone: 'archive', at: [5.6, up, 1.45], size: [0.45, 0.42, 0.5] },
  { zone: 'coffee', at: [1.9, 0, 3.66], size: [2, 0.95, 0.6] },
  { zone: 'fashion', at: [4.7, 0, 3.7], size: [1.8, 1.7, 0.5] },
  { zone: 'fashion', at: [5.95, 0.1, 2.3], size: [0.06, 1.9, 0.8] },
  { zone: 'bedroom', at: [0.4, up, 3.1], size: [2.1, 0.55, 1.7] },
  { zone: 'bedroom', at: [1.8, up, 3.7], size: [0.45, 0.5, 0.45] },
  { zone: 'bedroom', at: [-1.5, up, 3.5], size: [0.6, 0.85, 0.6] },
  { zone: 'archive', at: [4.5, up, 3.62], size: [1.8, 0.77, 0.7] },
  { zone: 'archive', at: [5.74, up, 2.2], size: [0.5, 0.95, 0.9] },
  { zone: 'coffee', at: [-1.6, 0, 1.12], size: [0.16, up - loft.slab, 0.16] },
  { zone: 'coffee', at: [2.7, 0, 1.12], size: [0.16, up - loft.slab, 0.16] },
]

/** Where a portfolio object sits in the loft. Content, action and discovery come from the shared binding. */
export type Placement = {
  id: string
  zone: Zone
  at: V
  size: V
  /** Camera offset from the centre of the object while it is being inspected. */
  from: V
}
const spot = (id: string, zone: Zone, at: V, size: V, from: V): Placement => ({
  id,
  zone,
  at,
  size,
  from,
})
export const placements: Placement[] = [
  spot('lamp', 'studio', [3.15, 0.77, -3.5], [0.28, 0.5, 0.28], [0.2, 0.3, 1.15]),
  spot('journal', 'archive', [4.3, up + 0.77, 3.5], [0.32, 0.05, 0.25], [0, 0.72, -0.44]),
  spot('monitor', 'studio', [4, 0.77, -3.6], [0.8, 0.46, 0.06], [0, 0.14, 1.08]),
  spot('window', 'lounge', [-1, 0.9, -3.92], [2, 2.6, 0.05], [0, -0.3, 1.7]),
  spot('drawer', 'archive', [5.47, up + 0.6, 2.2], [0.05, 0.24, 0.7], [-0.6, 0.78, 0]),
  spot('clock', 'studio', [4.85, 0.77, -3.5], [0.24, 0.14, 0.12], [-0.25, 0.5, 0.42]),
  spot('id-card', 'studio', [3.45, 0.77, -3.15], [0.17, 0.02, 0.11], [0, 0.5, 0.3]),
  spot('phone', 'lounge', [0.3, 0.4, -1.5], [0.08, 0.02, 0.16], [0, 0.55, 0.32]),
  spot('medal', 'archive', [5.1, up + 0.77, 3.7], [0.16, 0.26, 0.07], [0, 0.1, -0.65]),
  spot('shelf-panel', 'library', [-4.1, 1.2, 3.57], [0.6, 0.4, 0.06], [0, 0.05, -0.95]),
  spot('door', 'coffee', [-0.6, 0.02, 3.95], [0.95, 2.1, 0.06], [0, 0.35, -1.6]),
]
/** Things that belong to the loft alone. They hold no portfolio content, so the shared bindings never mention them. */
export const extras = [
  { ...spot('cat', 'lounge', [-1.75, 0, -3.3], [0.3, 0.34, 0.3], [0, 0.6, 1]), label: 'Thingy' },
  {
    ...spot('deck', 'studio', [4.74, 0.77, -3.2], [0.36, 0.09, 0.22], [0, 0.64, 0.6]),
    label: 'Cyberdeck',
  },
  {
    ...spot('coffee', 'coffee', [1.35, 0.94, 3.66], [0.36, 0.42, 0.4], [0.12, 0.25, -0.95]),
    label: 'Coffee machine',
  },
  {
    ...spot('lucky', 'coffee', [2.72, 0.94, 3.72], [0.16, 0.24, 0.16], [-0.1, 0.16, -0.62]),
    label: 'Lucky cat',
  },
  {
    ...spot('ball', 'gallery', [5.77, 0.31, -1.2], [0.24, 0.24, 0.24], [-1.5, 0.5, -0.12]),
    label: 'Basketball',
  },
  { ...spot('cars', 'gallery', [5.6, 0.95, 0], [0.3, 0.75, 1.6], [-1.5, 0.2, 0]), label: 'Car shelf' },
] as const satisfies (Placement & { label: string })[]
export type Extra = (typeof extras)[number]['id']
export const centre = (p: Placement): V => [p.at[0], p.at[1] + p.size[1] / 2, p.at[2]]
export const eye = (p: Placement) => centre(p).map((v, i) => v + p.from[i]) as V

/** Every shared binding needs exactly one place in the loft, and nothing may point at a missing one. */
export function validateLoft(list = placements, bindings: Binding[] = items) {
  const ids = new Set<string>()
  for (const p of list) {
    if (ids.has(p.id)) throw Error('Duplicate placement ' + p.id)
    ids.add(p.id)
    if (!bindings.some((b) => b.id === p.id)) throw Error('Unknown object ' + p.id)
    if (!Object.hasOwn(zones, p.zone)) throw Error('Unknown zone ' + p.zone)
    if (![...p.at, ...p.size, ...p.from].every(Number.isFinite) || p.size.some((n) => n <= 0))
      throw Error('Invalid placement ' + p.id)
  }
  for (const b of bindings) if (!ids.has(b.id)) throw Error('Unplaced object ' + b.id)
}
