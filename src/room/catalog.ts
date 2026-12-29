import { group, rad } from './model'
import { Vector3, type Group } from 'three'
import { layouts, room, surface, type V, type Layout } from './layouts'
import { materials, type Finish } from './finishes'

export type Piece = {
  id: string
  category: 'furniture' | 'decor' | 'equipment'
  variant: string
  parent: string
  attachment: 'top' | 'ledge' | 'floor' | 'wall'
  dimensions: V
  at: V
  yaw: number
  scale: number
  material: Finish
  light?: V
  notes?: string
}
// Native dimensions describe the mesh at a scale of one. Apply measured changes below.
function nativePieces(layout: Layout): Piece[] {
  const { desk, chair } = layouts[layout]
  return [
    {
      id: 'desk',
      category: 'furniture',
      variant: 'writing',
      parent: 'room',
      attachment: 'floor',
      dimensions: [surface.width, surface.height, surface.depth],
      ...desk,
      scale: 1,
      material: 'walnut',
    },
    {
      id: 'chair',
      category: 'furniture',
      variant: 'slatted',
      parent: 'room',
      attachment: 'floor',
      dimensions: [0.56, 1, 0.51],
      ...chair,
      scale: 1,
      material: 'walnut',
    },
    {
      id: 'bed',
      category: 'furniture',
      variant: 'cot',
      parent: 'room',
      attachment: 'floor',
      dimensions: [1.32, 0.75, 2.04],
      at: [-room.width / 2 + 0.736, 0, 0.66],
      yaw: 0,
      scale: 1,
      material: 'cotton',
    },
    {
      id: 'shelf',
      category: 'furniture',
      variant: 'floating',
      parent: 'room',
      attachment: 'wall',
      dimensions: [1.487, 0.057, 0.229],
      at: [-0.56, 1.883, -room.depth / 2 + 0.12],
      yaw: 0,
      scale: 1,
      material: 'walnut',
      light: [0, -0.12, 0.14],
    },
    {
      id: 'keyboard',
      category: 'equipment',
      variant: 'mechanical',
      parent: 'desk',
      attachment: 'top',
      dimensions: [0.442, 0.037, 0.139],
      at: [0.254, 0, 0.16],
      yaw: -3,
      scale: 1,
      material: 'plastic',
    },
    {
      id: 'volumes',
      category: 'decor',
      variant: 'hardbacks',
      parent: 'shelf',
      attachment: 'ledge',
      dimensions: [0.36, 0.3, 0.154],
      at: [-0.339, 0.0015, 0],
      yaw: 0,
      scale: 1,
      material: 'paper',
    },
    {
      id: 'stack',
      category: 'decor',
      variant: 'stacked',
      parent: 'shelf',
      attachment: 'ledge',
      dimensions: [0.23, 0.15, 0.17],
      at: [0.252, 0, 0],
      yaw: 0,
      scale: 1,
      material: 'paper',
    },
    {
      id: 'ivy',
      category: 'decor',
      variant: 'vine',
      parent: 'shelf',
      attachment: 'ledge',
      dimensions: [0.25, 0.39, 0.22],
      at: [-0.571, 0.0015, 0.004],
      yaw: 0,
      scale: 1,
      material: 'ceramic',
    },
    {
      id: 'fern',
      category: 'decor',
      variant: 'fern',
      parent: 'shelf',
      attachment: 'ledge',
      dimensions: [0.32, 0.4, 0.27],
      at: [0.548, 0.0015, 0.004],
      yaw: 0,
      scale: 1,
      material: 'ceramic',
    },
    {
      id: 'palm',
      category: 'decor',
      variant: 'palm',
      parent: 'room',
      attachment: 'floor',
      dimensions: [0.65, 1.4, 0.68],
      at: [room.width / 2 - 0.36, 0, -0.82],
      yaw: 0,
      scale: 1,
      material: 'ceramic',
    },
  ]
}
type Overrides = Record<string, Partial<Omit<Piece, 'id'>>>
export const referenceOverrides: Overrides = {}
export function pieces(layout: Layout, overrides = referenceOverrides): Piece[] {
  const records = nativePieces(layout)
  for (const id of Object.keys(overrides))
    if (!records.some((r) => r.id === id)) throw Error('Missing reference target ' + id)
  return records.map((record) => ({ ...record, ...overrides[record.id] }))
}
const native = new Map(
  nativePieces('Corner').map((s) => [s.id, { material: s.material, dimensions: s.dimensions }]),
)
export function mountPieces(root: Group, records: Piece[]) {
  const nodes = new Map([['room', root]])
  for (const spec of records) {
    const parent = nodes.get(spec.parent)
    if (
      !parent ||
      nodes.has(spec.id) ||
      !Object.hasOwn(materials, spec.material) ||
      !(spec.scale > 0) ||
      ![spec.yaw, spec.scale, ...spec.at, ...spec.dimensions].every(Number.isFinite) ||
      spec.dimensions.some((d) => !(d > 0))
    )
      throw Error('Invalid piece ' + spec.id)
    const node = group(parent, spec.at, [0, rad(spec.yaw), 0])
    if (spec.attachment === 'top') node.position.y += surface.height
    if (spec.attachment === 'ledge') node.position.y += 0.0285
    node.name = spec.id
    const source = native.get(spec.id)
    const d = source?.dimensions ?? spec.dimensions
    node.scale
      .set(...spec.dimensions)
      .divide(new Vector3(...d))
      .multiplyScalar(spec.scale)
    node.userData.piece = spec
    node.userData.defaultMaterial = source?.material ?? spec.material
    nodes.set(spec.id, node)
  }
  return nodes
}
