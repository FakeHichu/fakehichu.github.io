import { expect, test } from 'vitest'
import { body, fits, move, safe, type Spot } from '../src/loft/walk'
import {
  centre,
  extras,
  eye,
  mezzanine,
  placements,
  solids,
  spawn,
  validateLoft,
  zones,
} from '../src/loft/layout'
import { items } from '../src/room/objects'
import { route } from '../src/loft/cat'
import { held } from '../src/loft/hands'
import { Spring } from '../src/loft/spring'
import { base, toneOf, tones } from '../src/loft/tones'

const start = safe()
/** Everywhere a visitor can walk from the door, on a 20 cm grid, using the real movement code. */
const reached = (() => {
  const found = new Map<string, Spot>(),
    queue = [start]
  const key = (s: Spot) => [s.x, s.y, s.z].map((n) => Math.round(n * 5)).join()
  found.set(key(start), start)
  for (const s of queue)
    for (const [dx, dz] of [
      [0.2, 0],
      [-0.2, 0],
      [0, 0.2],
      [0, -0.2],
    ]) {
      const to = move(s, dx, dz)
      if (!found.has(key(to))) {
        found.set(key(to), to)
        queue.push(to)
      }
    }
  return [...found.values()]
})()

test('the door is a safe place to start and bad positions return to it', () => {
  expect(fits(spawn.x, spawn.z, spawn.y)).toBe(0)
  for (const bad of [undefined, {}, { x: NaN, y: 0, z: 0 }, { x: 90, y: 0, z: 0 }, { x: 0, y: 0, z: 0 }])
    expect(safe(bad)).toEqual({ x: spawn.x, y: spawn.y, z: spawn.z })
})
test.each(Object.entries(zones))('%s can be reached on foot', (_, { at: [x, y, z] }) => {
  expect(reached.some((s) => Math.hypot(s.x - x, s.z - z) < 0.3 && Math.abs(s.y - y) < 0.1)).toBe(true)
})
test.each(placements.map((p) => [p.id, p] as const))(
  '%s is within reach of the walkable floor',
  (_, p) => {
    const [x, y, z] = centre(p)
    expect(
      reached.some(
        (s) => Math.hypot(s.x - x, s.y + body.eye - y, s.z - z) < 2.3 && y >= s.y && y < s.y + 2.6,
      ),
    ).toBe(true)
  },
)
test('the stairs climb to the mezzanine and back, and its edge never lets anyone fall', () => {
  let s: Spot = { x: -5.4, y: 0, z: -3.5 }
  s = move(s, 0, 5)
  expect(s.y).toBe(mezzanine.y)
  const edge = move(move(s, 3, 0), 0, -4)
  expect(edge.y).toBe(mezzanine.y)
  expect(edge.z).toBeGreaterThan(mezzanine.z)
  const down = move({ ...s, x: -5.4 }, 0, -5)
  expect(down.y).toBe(0)
})
test('nobody can stand inside furniture or cross the walls', () => {
  for (const s of reached) {
    expect(Math.abs(s.x)).toBeLessThan(6)
    expect(Math.abs(s.z)).toBeLessThan(4)
    for (const b of solids) {
      if (b.open || b.at[1] + b.size[1] <= s.y + 0.1 || b.at[1] >= s.y + body.height) continue
      const inside = Math.abs(s.x - b.at[0]) < b.size[0] / 2 && Math.abs(s.z - b.at[2]) < b.size[2] / 2
      expect(inside).toBe(false)
    }
  }
})
test('a slow frame cannot tunnel through a wall', () => {
  expect(Math.abs(move(start, 40, 0).x)).toBeLessThan(6)
  expect(move(start, 0, -40).z).toBeGreaterThan(-4)
})
test('inspection cameras stay inside the loft and out of the furniture', () => {
  for (const p of placements) {
    const [x, y, z] = eye(p)
    expect(Math.abs(x) < 5.95 && Math.abs(z) < 3.95 && y > 0.1, p.id).toBe(true)
    for (const s of solids)
      expect(
        Math.abs(x - s.at[0]) < s.size[0] / 2 + 0.05 &&
          Math.abs(z - s.at[2]) < s.size[2] / 2 + 0.05 &&
          y > s.at[1] - 0.05 &&
          y < s.at[1] + s.size[1] + 0.05,
        p.id,
      ).toBe(false)
  }
})
test('the loft and the shared portfolio objects stay in step', () => {
  expect(() => validateLoft()).not.toThrow()
  expect(placements).toHaveLength(items.length)
  expect(() => validateLoft(placements.slice(1))).toThrow('Unplaced')
  expect(() => validateLoft([...placements, placements[0]])).toThrow('Duplicate')
  expect(() => validateLoft([{ ...placements[0], id: 'ghost' }])).toThrow('Unknown object')
})
test('Thingy walks a clear loop around the furniture', () => {
  const paw = 0.12
  for (const [i, { at: a }] of route.entries()) {
    const b = route[(i + 1) % route.length].at
    for (let t = 0; t <= 1; t += 0.02) {
      const x = a[0] + (b[0] - a[0]) * t,
        z = a[1] + (b[1] - a[1]) * t
      for (const s of solids) {
        if (s.open || s.at[1] > 0.4) continue
        const dx = Math.max(0, Math.abs(x - s.at[0]) - s.size[0] / 2),
          dz = Math.max(0, Math.abs(z - s.at[2]) - s.size[2] / 2)
        expect(Math.hypot(dx, dz), `leg ${i} at ${x.toFixed(2)}, ${z.toFixed(2)}`).toBeGreaterThan(paw)
      }
    }
  }
})
test.each(extras.map((p) => [p.id, p] as const))('%s is extra and within reach', (id, p) => {
  expect(items.some((b) => b.id === id)).toBe(false)
  const [x, y, z] = centre(p)
  expect(
    reached.some(
      (s) => Math.hypot(s.x - x, s.y + body.eye - y, s.z - z) < 2.3 && y >= s.y && y < s.y + 2.6,
    ),
  ).toBe(true)
})

const light = (hex: string) => {
  const [r, g, b] = [1, 3, 5]
    .map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
    .map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4))
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}
const contrast = (a: string, b: string) => {
  const [hi, lo] = [light(a), light(b)].sort((x, y) => y - x)
  return (hi + 0.05) / (lo + 0.05)
}
/** A pane of glass as it looks in front of something bright, which is the hardest case for the text on it. */
const over = (pane: string, behind: string, k: number) =>
  '#' +
  [1, 3, 5]
    .map((i) => parseInt(pane.slice(i, i + 2), 16) * k + parseInt(behind.slice(i, i + 2), 16) * (1 - k))
    .map((n) => Math.round(n).toString(16).padStart(2, '0'))
    .join('')
test.each(Object.entries(tones))('%s can be read on glass and written on', (_, { accent }) => {
  const pane = over(base.midnight, '#d99a52', 0.8)
  expect(contrast(accent, pane)).toBeGreaterThan(4.5)
  expect(contrast(base.paper, pane)).toBeGreaterThan(7)
  expect(contrast(base.ink, accent)).toBeGreaterThan(7)
})
test('every object has its colour and only real objects can be held', () => {
  const ids = [...placements, ...extras].map((p) => p.id)
  expect(new Set(ids.map(toneOf))).toEqual(new Set(Object.keys(tones)))
  expect(ids.filter((id) => held(id))).toEqual([
    'journal',
    'clock',
    'id-card',
    'phone',
    'medal',
    'deck',
    'lucky',
    'ball',
  ])
  expect(held('cars')).toBeUndefined()
  expect(held('cars', 'w124')).toBe('w124')
  expect(held(null)).toBeUndefined()
})

test('a spring overshoots a little, settles, and survives a slow frame', () => {
  for (const dt of [1 / 144, 1 / 60, 0.1]) {
    const s = new Spring(0, 62, 10.5)
    let most = 0
    for (let t = 0; t < 4; t += dt) most = Math.max(most, s.to(1, dt))
    expect(most).toBeLessThan(1.25)
    expect(s.value).toBeCloseTo(1, 2)
  }
  expect(new Spring().to(1, 0.016, true)).toBe(1)
})
