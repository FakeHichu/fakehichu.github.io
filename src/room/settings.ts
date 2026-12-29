import { type Preset, presets } from './finishes'
import { layouts, type Layout } from './layouts'
import { layout, items } from './objects'
const light = (color: string, intensity: number) => ({ color, intensity })
export const lights = {
  ambient: light('#abb3d3', 0.105),
  moon: light('#82beff', 1.04),
  lamp: light('#ffab53', 1.12),
  monitor: light('#92cfff', 0.56),
  bedside: light('#ffad67', 0.42),
  ceiling: light('#fff2d6', 0),
  string: light('#ffb464', 0.74),
  indicator: light('#b9f2ff', 0.82),
  apartments: light('#fff4ed', 1),
}
export const effects = { rain: true, droplets: true, reflections: true, skyline: true, activity: true }
export const shots = [
  'Opening',
  'Workstation',
  'Window',
  'Bed & shelf',
  'Entry',
  'Lamp',
  'Journal',
  'Monitor',
  'Drawer',
  'Clock',
] as const
export type Settings = {
  layout: Layout
  lamp: 'enamelArc' | 'pleated'
  preset: Preset
  lights: typeof lights
  effects: typeof effects
  exposure: number
  shot: (typeof shots)[number]
  hide: boolean
}
export const defaults: Settings = {
  layout,
  lamp: items.find((i) => i.action === 'toggleLight')?.variant === 'pleated' ? 'pleated' : 'enamelArc',
  preset: 'Monsoon',
  lights,
  effects,
  exposure: 1,
  shot: 'Opening',
  hide: false,
}
export function validateSettings(s: Settings) {
  if (
    !s ||
    !Object.hasOwn(layouts, s.layout) ||
    !Object.hasOwn(presets, s.preset) ||
    !shots.includes(s.shot) ||
    !['enamelArc', 'pleated'].includes(s.lamp)
  )
    throw Error('Invalid scene selection')
  if (!(s.exposure > 0 && s.exposure <= 3)) throw Error('Invalid exposure')
  for (const id of Object.keys(lights) as (keyof typeof lights)[]) {
    const l = s.lights?.[id]
    if (
      !l ||
      !/^#[a-f\d]{6}$/i.test(l.color) ||
      !Number.isFinite(l.intensity) ||
      l.intensity < 0 ||
      l.intensity > 5
    )
      throw Error('Invalid light ' + id)
  }
  for (const id of Object.keys(effects) as (keyof typeof effects)[])
    if (typeof s.effects?.[id] !== 'boolean') throw Error('Missing effect ' + id)
}
