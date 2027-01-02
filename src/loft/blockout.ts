import * as T from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { centre, extras, eye, loft, mezzanine, placements, solids, stairs, validateLoft } from './layout'
import type { View } from './explorer'

/** Unseen boxes from the layout data. Aiming tests these instead of the detailed models. */
export function blockout() {
  validateLoft()
  const room = new T.Group(),
    unseen = new T.MeshBasicMaterial({ visible: false })
  const box = ([x, y, z]: readonly number[], [w, h, d]: readonly number[]) =>
    new T.BoxGeometry(w, h, d).translate(x, y + h / 2, z)
  const run = (stairs.z1 - stairs.z0) / stairs.steps,
    wide = stairs.x1 - stairs.x0,
    deep = loft.depth / 2 - mezzanine.z
  const chunks = [
    ...solids.map((s) => box(s.at, s.size)),
    box([0, mezzanine.y - loft.slab, mezzanine.z + deep / 2], [loft.width, loft.slab, deep]),
    ...Array.from({ length: stairs.steps }, (_, i) =>
      box(
        [stairs.x0 + wide / 2, 0, stairs.z0 + run * (i + 0.5)],
        [wide, ((i + 1) * mezzanine.y) / stairs.steps, run],
      ),
    ),
  ]
  const targets: T.Object3D[] = [new T.Mesh(mergeGeometries(chunks), unseen)]
  for (const c of chunks) c.dispose()
  const views = new Map<string, View>()
  for (const p of [...placements, ...extras]) {
    const at = new T.Vector3(...centre(p))
    // Small things get a volume large enough to aim at or tap.
    const hit = new T.Mesh(new T.BoxGeometry(...p.size.map((n) => Math.max(0.2, n))), unseen)
    hit.position.copy(at)
    hit.userData.id = p.id
    targets.push(hit)
    views.set(p.id, { eye: new T.Vector3(...eye(p)), aim: at.clone() })
  }
  room.add(...targets)
  room.updateMatrixWorld()
  return {
    room,
    targets,
    views,
    dispose() {
      for (const o of targets) (o as T.Mesh).geometry.dispose()
      unseen.dispose()
    },
  }
}
