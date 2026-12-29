import * as T from 'three'
import { group, rad, studio } from './model'
import { anchors } from './layouts'
import { bindings, mounts, validate, type Binding } from './objects'
import { renderers } from './variants/props'
import { mountPieces, pieces } from './catalog'
import { shell } from './shell'
import { validateSettings, type Settings } from './settings'
import { decorate, buildPiece } from './furniture'
import { exterior } from './exterior'

export function assemble(config: Settings) {
  validateSettings(config)
  const { layout, preset } = config,
    items = bindings(config.lamp)
  const room = new T.Group(),
    art = studio(preset),
    records = pieces(layout)
  const nodes = mountPieces(room, records)
  validate(items, layout, [...nodes.keys()])
  const b = art.batch(room)
  art.uniforms.bedAt.value.copy(shell(room, b, preset))
  decorate(room, b)
  b.finish()
  for (const spec of records) {
    const node = nodes.get(spec.id)!
    buildPiece(node, spec, art.batch(node), preset)
    if (spec.light) node.localToWorld(art.uniforms.shelfAt.value.set(...spec.light))
  }
  const desk = nodes.get('desk')!
  desk.updateWorldMatrix(true, false)
  art.uniforms.deskInv.value.copy(desk.matrixWorld).invert()
  const outside = exterior(room)
  const views = new Map<string, { eye: T.Vector3; aim: T.Vector3; cue: T.Vector3; fov?: number }>()
  function build(item: Binding): T.Group {
    const existing = nodes.get(item.id)
    if (existing) return existing
    const parent = nodes.get(item.parent) ?? build(items.find((i) => i.id === item.parent)!)
    const root = group(parent, anchors[item.anchor], [0, rad(item.yaw), 0])
    root.position.add(new T.Vector3(...item.offset))
    root.userData.id = item.id
    root.scale.setScalar(item.scale ?? 1)
    root.userData.piece = item
    root.userData.defaultMaterial = mounts[item.variant].material
    nodes.set(item.id, root)
    const brush = art.batch(root)
    renderers[item.variant](root, brush)
    brush.finish()
    const m = mounts[item.variant]
    const aim = root.localToWorld(new T.Vector3(...m.target))
    const eye = root.localToWorld(new T.Vector3(...m.target).add(new T.Vector3(...m.eye)))
    if ('aimOffset' in m)
      aim.add(new T.Vector3(...m.aimOffset).applyQuaternion(root.getWorldQuaternion(new T.Quaternion())))
    const cue = 'cue' in m ? root.localToWorld(new T.Vector3(...m.cue)) : aim
    views.set(item.id, { eye, aim, cue })
    if ('bulb' in m) root.localToWorld(art.uniforms.bulb.value.set(...m.bulb))
    if (item.variant === 'display') art.uniforms.reflected.value.copy(aim)
    const proxy = new T.Mesh(new T.BoxGeometry(...m.bounds), new T.MeshBasicMaterial({ visible: false }))
    proxy.position.set(...('hitCenter' in m ? m.hitCenter : m.target))
    root.add(proxy)
    return root
  }
  items.forEach(build)
  if (import.meta.env.DEV) {
    function view(
      id: string,
      parent: T.Group,
      from: [number, number, number],
      to: [number, number, number],
      fov: number,
    ) {
      const aim = parent.localToWorld(new T.Vector3(...to))
      views.set(id, { aim, eye: parent.localToWorld(new T.Vector3(...from)), cue: aim, fov })
    }
    view('workstation', nodes.get('desk')!, [0.47, 1.37, 1.64], [-0.05, 0.987, 0], 39)
    view('bed & shelf', room, [1.35, 1.53, 1.22], [-1.2, 1.12, -0.52], 56)
    view('entry', room, [-0.3, 1.42, -0.36], [0.81, 1, 1.85], 56)
  }
  function dispose() {
    room.traverse((obj) => {
      if (obj instanceof T.Mesh || obj instanceof T.Line) {
        obj.geometry.dispose()
        obj.material.map?.dispose()
        obj.material.dispose()
      }
    })
    art.dispose()
  }
  const surfaces: T.Mesh<T.BufferGeometry, T.MeshBasicMaterial>[] = []
  room.traverse((o) => {
    if (o instanceof T.Mesh && o.material instanceof T.MeshBasicMaterial && o.material.map)
      surfaces.push(o)
  })
  function configure(s: Settings) {
    validateSettings(s)
    art.configure(s)
    const u = art.uniforms
    for (const mesh of surfaces) {
      const m = mesh.material
      if (mesh.name === 'fairyHalo') m.color.copy(u.string.value).multiplyScalar(s.exposure * 1.45)
      if (mesh.name === 'glass' || mesh.name === 'glints') mesh.visible = s.effects.reflections
      if (mesh.name === 'drops') mesh.visible = s.effects.droplets
      if (mesh.name === 'screen') m.color.copy(u.monitor.value).multiplyScalar(1.53 * s.exposure)
      if (mesh.name === 'twelve' || mesh.name === 'full')
        m.color.copy(u.indicator.value).multiplyScalar(s.exposure * 2)
      if (mesh.name === 'city') m.color.copy(u.apartments.value).multiplyScalar(s.exposure)
      if (mesh.name === 'halo') m.color.copy(u.lamp.value).multiplyScalar(s.exposure)
    }
  }
  const papers = surfaces.filter((m) => m.name === 'paper')
  const halo = surfaces.find((m) => m.name === 'halo')
  let phase = 0
  function update(dt: number, light: boolean, work: boolean, end: boolean, still: boolean, s: Settings) {
    if (!still && s.effects.activity) phase += dt
    const u = art.uniforms
    u.pulse.value = still || !s.effects.activity ? 1 : 0.86 + 0.14 * Math.sin(phase * 1.24)
    const intensity = u.power.value * s.lights.lamp.intensity
    for (const p of papers)
      p.material.color
        .setRGB(0.21 + intensity * 0.92, 0.25 + intensity * 0.58, 0.33 + intensity * 0.19)
        .multiplyScalar(s.exposure)
    if (halo) halo.material.opacity = u.power.value * 0.86
    outside(dt, light, work, end, still, s)
  }
  return { room, art, views, configure, update, dispose }
}
