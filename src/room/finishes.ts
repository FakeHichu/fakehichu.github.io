// Values in metres for texture repetition, sRGB for colour inputs.
function surface(
  base: string,
  roughness: number,
  metalness = 0,
  scale = 1,
  normal = 0.04,
  emissive = '#000000',
  intensity = 0,
  opacity = 1,
) {
  return { base, roughness, metalness, scale, normal, emissive, intensity, opacity }
}
export const materials = {
  plastic: surface('#37343c', 0.53),
  walnut: surface('#85462b', 0.48, 0, 0.86, 0.08),
  fabric: surface('#516073', 0.94, 0, 0.4, 0.22),
  brushed: surface('#afaba0', 0.28, 0.86, 0.4, 0.09),
  bulb: surface('#fff0b0', 0.22, 0, 1, 0, '#fff5dc', 3),
  shade: surface('#ffd095', 0.78, 0, 0.3, 0.08, '#ffb565', 0.75),
  string: surface('#ffcb69', 0.3, 0, 1, 0, '#ffedb8', 3),
  enamel: surface('#c85423', 0.24, 0.34, 1, 0.01, '#ff631b', 0.19),
  oak: surface('#c08b57', 0.59, 0, 1.23, 0.09),
  plaster: surface('#a89b89', 0.93, 0, 1, 0.13),
  concrete: surface('#898789', 0.88, 0, 1.6, 0.2),
  paintedMetal: surface('#293138', 0.65, 0.4),
  cotton: surface('#e4d6b8', 0.9, 0, 0.58, 0.15),
  paper: surface('#eed5b5', 0.94, 0, 0.62, 0.045),
  ceramic: surface('#5b907b', 0.22, 0.04),
  rubber: surface('#191821', 0.89),
  glass: surface('#abcde4', 0.08, 0.02, 1, 0, '#000000', 0, 0.095),
  display: surface('#121626', 0.32, 0, 1, 0, '#ffffff', 1),
  indicator: surface('#c3faff', 0.27, 0, 1, 0, '#b8f4ff', 2.3),
  bedside: surface('#e9ac75', 0.85, 0, 0.56, 0.06, '#ffbf79', 1.8),
  ceiling: surface('#fff5e9', 0.44, 0, 1, 0, '#fff6d9', 1.7),
}
export type Finish = keyof typeof materials
export const finishNames = Object.keys(materials) as Finish[]
export const presets = {
  Monsoon: { wood: 'walnut', wall: '#a49886', cloth: '#405875' },
  Sandstone: { wood: 'oak', wall: '#eab383', cloth: '#844531' },
  Sage: { wood: 'walnut', wall: '#879d8f', cloth: '#547362' },
} as const
export type Preset = keyof typeof presets
export function finish(preset: Preset, kind: Finish | number) {
  const key = typeof kind === 'number' ? finishNames[kind] : kind
  const palette = presets[preset]
  if (!palette || !Object.hasOwn(materials, key)) throw Error('Unknown material or preset')
  const resolved = key === 'walnut' ? palette.wood : key
  return { key: resolved, ...materials[resolved] }
}
