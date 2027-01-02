import { sections, type Section } from '../content/portfolio'
import { glass, anchors, layouts, type Layout, type V } from './layouts'
export const chapters = ['firstLight', 'introduction', 'work', 'horizon'] as const
export type Chapter = (typeof chapters)[number]
export const actions = ['toggleLight', 'read', 'browse', 'look', 'pull', 'time', 'detail'] as const
export type Action = (typeof actions)[number]
interface Mount {
  material: import('./finishes').Finish
  target: V
  bounds: V
  eye: V
  bulb?: V
  switchAt?: V
  aimOffset?: V
  cue?: V
  hitCenter?: V
}
export const mounts = {
  enamelArc: {
    material: 'enamel',
    target: [0.09, 0.29, 0],
    bounds: [0.39, 0.59, 0.3],
    bulb: [0.135, 0.425, 0],
    cue: [0.135, 0.47, 0],
    switchAt: [0.042, 0.041, 0.068],
    eye: [0.23, 0.36, 1.16],
    aimOffset: [0, -0.064, 0],
  },
  pleated: {
    material: 'ceramic',
    target: [0, 0.255, 0],
    bounds: [0.37, 0.51, 0.37],
    bulb: [0, 0.34, 0],
    switchAt: [0.093, 0.055, 0.063],
    eye: [0.19, 0.34, 1.12],
    aimOffset: [0, -0.064, 0],
  },
  notebook: {
    material: 'paper',
    target: [0, 0.03, 0],
    bounds: [0.32, 0.085, 0.25],
    eye: [0, 0.55, 0.29],
  },
  display: {
    material: 'paintedMetal',
    target: [0, 0.307, 0],
    bounds: [0.7, 0.41, 0.06],
    eye: [0, 0.02, 0.8],
  },
  rainy: {
    material: 'walnut',
    target: [0, -0.19, 0.03],
    cue: [-glass.width * 0.315, 0, 0.03],
    hitCenter: [0, 0, 0],
    bounds: [glass.width, glass.height, 0.045],
    eye: [0, 0, 0.96],
  },
  walnut: {
    material: 'walnut',
    target: [0, 0, 0],
    bounds: [0.47, 0.155, 0.05],
    eye: [-0.02, 0.674, 0.733],
  },
  digital: {
    material: 'walnut',
    target: [0, 0.055, 0],
    bounds: [0.22, 0.14, 0.13],
    eye: [0.02, 0.11, 0.52],
  },
  card: { material: 'paper', target: [0, 0.02, 0], bounds: [0.17, 0.06, 0.105], eye: [0, 0.47, 0.32] },
  phone: {
    material: 'plastic',
    target: [0, 0.026, 0],
    bounds: [0.091, 0.064, 0.167],
    eye: [0, 0.43, 0.35],
  },
  medal: { material: 'brushed', target: [0, 0, 0], bounds: [0.15, 0.26, 0.067], eye: [0, 0.05, 0.54] },
  shelfMarker: {
    material: 'paper',
    target: [0, 0, 0],
    bounds: [0.31, 0.26, 0.04],
    eye: [0.04, -0.07, 0.77],
  },
  doorMarker: {
    material: 'oak',
    target: [0, 0, 0],
    bounds: [0.65, 0.42, 0.05],
    eye: [0.1, 0.09, -0.85],
  },
} satisfies Record<string, Mount>
export interface Binding {
  section?: Section
  heading?: string
  project?: string
  scale?: number
  notes?: string
  material?: import('./finishes').Finish
  id: string
  label: string
  parent: string
  anchor: keyof typeof anchors
  offset: V
  yaw: number
  variant: keyof typeof mounts
  action: Action
  discovery?: Chapter
}
export function bindings(lamp: 'enamelArc' | 'pleated'): Binding[] {
  return [
    {
      id: 'lamp',
      label: 'Desk lamp',
      parent: 'desk',
      anchor: 'left',
      offset: [0.26, 0, -0.102],
      yaw: -8,
      variant: lamp,
      action: 'toggleLight',
      discovery: 'firstLight',
    },
    {
      id: 'journal',
      label: 'Journal',
      parent: 'desk',
      anchor: 'center',
      offset: [-0.31, 0, 0.184],
      yaw: -9,
      variant: 'notebook',
      action: 'read',
      discovery: 'introduction',
    },
    {
      id: 'monitor',
      label: 'Monitor',
      parent: 'desk',
      anchor: 'center',
      offset: [0.255, 0, -0.185],
      yaw: -6,
      variant: 'display',
      action: 'browse',
      discovery: 'work',
    },
    {
      id: 'window',
      label: 'Window',
      parent: 'room',
      anchor: 'pane',
      offset: [0, 0, 0],
      yaw: 0,
      variant: 'rainy',
      action: 'look',
      discovery: 'horizon',
    },
    {
      id: 'drawer',
      label: 'Desk drawer',
      parent: 'desk',
      anchor: 'front',
      offset: [-0.545, -0.145, -0.027],
      yaw: 0,
      variant: 'walnut',
      action: 'pull',
    },
    {
      id: 'clock',
      label: 'Desk clock',
      parent: 'desk',
      anchor: 'center',
      offset: [-0.2, 0, -0.107],
      yaw: 4,
      variant: 'digital',
      action: 'time',
      section: 'behind',
      heading: sections.behind,
    },
    {
      id: 'id-card',
      label: 'Student ID',
      parent: 'desk',
      anchor: 'center',
      offset: [-0.59, 0, 0.288],
      yaw: 14,
      variant: 'card',
      action: 'detail',
      section: 'about',
      heading: 'About me',
    },
    {
      id: 'phone',
      label: 'Smartphone',
      parent: 'desk',
      anchor: 'center',
      offset: [0.7, 0, 0.255],
      yaw: 12,
      variant: 'phone',
      action: 'detail',
      section: 'contact',
      heading: 'Contact',
    },
    {
      id: 'medal',
      label: 'Medal',
      parent: 'shelf',
      anchor: 'origin',
      offset: [0.247, -0.245, 0.149],
      yaw: -4,
      variant: 'medal',
      action: 'detail',
      section: 'honours',
      heading: 'Leadership & honours',
    },
    {
      id: 'shelf-panel',
      label: 'Bookshelf',
      parent: 'shelf',
      anchor: 'origin',
      offset: [-0.16, 0.15, 0.105],
      yaw: 0,
      variant: 'shelfMarker',
      action: 'detail',
      section: 'skills',
      heading: 'Technical skills',
    },
    {
      id: 'door',
      label: 'Door',
      parent: 'room',
      anchor: 'entryDoor',
      offset: [0, 0, 0],
      yaw: 0,
      variant: 'doorMarker',
      action: 'detail',
      section: 'contact',
      heading: 'Good night',
    },
  ]
}
export function validate(
  items: Binding[],
  layout: Layout,
  parents: string[] = ['room', 'desk', 'chair', 'shelf'],
) {
  if (!Object.hasOwn(layouts, layout)) throw Error('Unknown layout')
  const ids = new Set(parents)
  for (const b of items) {
    if (
      !Number.isFinite(b.yaw) ||
      !b.offset?.every(Number.isFinite) ||
      !(Number.isFinite(b.scale ?? 1) && (b.scale ?? 1) > 0)
    )
      throw Error('Invalid transform ' + b.id)
    if (ids.has(b.id)) throw Error('Duplicate id ' + b.id)
    ids.add(b.id)
    if (!actions.includes(b.action)) throw Error('Unknown action ' + b.action)
    if (!Object.hasOwn(mounts, b.variant)) throw Error('Missing variant ' + b.id)
    if (!Object.hasOwn(anchors, b.anchor)) throw Error('Missing anchor ' + b.id)
  }
  for (const b of items) {
    const path = new Set([b.id])
    let p = b.parent
    while (!parents.includes(p)) {
      if (path.has(p)) throw Error('Cycle ' + p)
      path.add(p)
      const next = items.find((i) => i.id === p)
      if (!next) throw Error('Missing parent ' + p)
      p = next.parent
    }
  }
  for (const c of chapters)
    if (!items.some((b) => b.discovery === c)) throw Error('Unbound chapter ' + c)
}
const query =
  import.meta.env.DEV && typeof location !== 'undefined' ? new URLSearchParams(location.search) : null
export const layout: Layout = query?.get('layout') === 'Window' ? 'Window' : 'Corner'
export const items = bindings(query?.get('lamp') === 'pleated' ? 'pleated' : 'enamelArc')
