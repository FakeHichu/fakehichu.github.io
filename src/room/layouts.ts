export type V = [number, number, number]
export type Pose = { at: V; yaw: number }
import type { Finish } from './finishes'
export const room = {
  width: 4.4,
  height: 2.88,
  depth: 3.75,
  thickness: 0.165,
  skirting: 0.105,
  floor: 'walnut',
  wall: 'plaster',
  ceiling: 'concrete',
  trim: 'oak',
} satisfies Record<string, Finish | number>
export const door = { x: 1.24, width: 0.91, height: 2.13 }

export const surface = { width: 1.68, height: 0.77, depth: 0.76 }
export const glass = { x: 1.24, bottom: 0.86, width: 1.56, height: 1.61 }
export const layouts = {
  Corner: { desk: { at: [-0.46, 0, -1.36], yaw: 0 }, chair: { at: [0.48, 0, -0.38], yaw: -32 } },
  Window: { desk: { at: [0.63, 0, -1.07], yaw: -16 }, chair: { at: [1.12, 0, -0.13], yaw: -48 } },
} satisfies Record<string, Record<'desk' | 'chair', Pose>>
export type Layout = keyof typeof layouts
export const opening: Record<Layout, { wide: V; portrait: V; aim: V; mobileAim: V }> = {
  Corner: {
    wide: [0.42, 1.48, 1.62],
    portrait: [0, 1.51, 1.76],
    aim: [-0.27, 1.12, -1.32],
    mobileAim: [-0.292, 1.1, -1.32],
  },
  Window: {
    wide: [-0.6, 1.48, 1.55],
    portrait: [-0.22, 1.55, 1.68],
    aim: [0.1, 1.15, -1.35],
    mobileAim: [0.53, 1.13, -1.2],
  },
}
export const anchors = {
  origin: [0, 0, 0],
  entryDoor: [door.x, 1.05, room.depth / 2 - 0.055],
  left: [-surface.width / 2, surface.height, 0],
  center: [0, surface.height, 0],
  front: [0, surface.height, surface.depth / 2],
  pane: [glass.x, glass.bottom + glass.height / 2, -room.depth / 2],
} satisfies Record<string, V>

export function validateShell(r: typeof room = room, w = glass, d = door) {
  if (
    ![r.width, r.depth, r.height, r.thickness, r.skirting, w.width, w.height, d.width, d.height].every(
      (n) => Number.isFinite(n) && n > 0,
    ) ||
    !(w.bottom > r.skirting && w.bottom + w.height + 0.15 < r.height && d.height + 0.09 < r.height) ||
    [w, d].some((o) => !(Math.abs(o.x) + o.width / 2 + 0.09 < r.width / 2))
  )
    throw Error('Invalid room dimensions or opening clearance')
}
