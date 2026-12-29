import { expect, it } from 'vitest'
import { Group, Vector3, Texture } from 'three'
import { room, glass, door, validateShell, anchors } from '../src/room/layouts'
import { defaults, validateSettings } from '../src/room/settings'
import { lighting } from '../src/room/lighting'
import { finish } from '../src/room/finishes'
import { pieces, mountPieces } from '../src/room/catalog'
import { bindings, mounts, validate } from '../src/room/objects'
import { initial, reduce, missing } from '../src/experience/story'
it('uses stable wood properties for a finish swap and leaves other materials alone', () => {
  expect(finish('Monsoon', 'walnut').key).toBe('walnut')
  expect(finish('Sandstone', 'walnut').key).toBe('oak')
  expect(finish('Sage', 'cotton').roughness).toBeGreaterThan(finish('Sage', 'plastic').roughness)
  expect(() => finish('Sage', 99)).toThrow()
})
it('separates switch power, source colour and scene exposure', () => {
  const rig = lighting(new Texture())
  rig.configure(defaults)
  const sky = rig.uniforms.moon.value.clone()
  rig.uniforms.power.value = 0
  rig.configure({
    ...defaults,
    exposure: 1.7,
    lights: { ...defaults.lights, lamp: { color: '#00ff00', intensity: 0.65 } },
  })
  expect(rig.uniforms.lamp.value.toArray()).toEqual([0, 0.65, 0])
  expect(rig.uniforms.power.value).toBe(0)
  expect(rig.uniforms.exposure.value).toBe(1.7)
  expect(rig.uniforms.moon.value).toEqual(sky)
})
it('rejects incomplete light, effect, preset and invalid opening configurations', () => {
  for (const patch of [
    { lights: {} },
    { effects: {} },
    { preset: '?' },
    { exposure: NaN },
    { lamp: 'bad' },
    { lights: { ...defaults.lights, ambient: { color: 'xyz', intensity: 0.3 } } },
  ]) {
    expect(() => validateSettings({ ...defaults, ...patch } as typeof defaults)).toThrow()
  }
  validateShell(
    { ...room, width: 5, depth: 4, height: 3, thickness: 0.2 },
    { ...glass, x: 0.94, width: 1.8 },
    { ...door, x: 1.8 },
  )
  expect(() => validateShell(room, { ...glass, x: 2 })).toThrow()
  expect(() => validateShell(room, glass, { ...door, height: 3 })).toThrow()
})
it('moves and rotates mounted props with each parent', () => {
  const corner = mountPieces(new Group(), pieces('Corner'))
  const moved = pieces('Window')
  moved.find((x) => x.id === 'shelf')!.at[1] += 0.13
  const window = mountPieces(new Group(), moved)
  for (const id of ['fern', 'ivy', 'volumes', 'stack']) {
    const pos = (m: typeof corner) => m.get(id)!.getWorldPosition(new Vector3())
    expect(pos(window).y - pos(corner).y).toBeCloseTo(0.13)
  }
  const local = (nodes: typeof window) =>
    nodes.get('desk')!.worldToLocal(nodes.get('keyboard')!.getWorldPosition(new Vector3()))
  expect(local(corner).distanceTo(local(window))).toBeLessThan(0.00001)
  expect(corner.get('desk')!.rotation.y).not.toBe(window.get('desk')!.rotation.y)
  expect(() => mountPieces(new Group(), moved.slice(1))).toThrow()
})
it('mounts the two bulbs at distinct positions without changing the discovery binding or progress', () => {
  let s = initial()
  const bulbPoints = []
  for (const layout of ['Corner', 'Window'] as const) {
    const nodes = mountPieces(new Group(), pieces(layout))
    for (const variant of ['enamelArc', 'pleated'] as const) {
      const items = bindings(variant)
      validate(items, layout)
      const lamp = items.find((i) => i.action === 'toggleLight')!
      const node = new Group()
      nodes.get(lamp.parent)!.add(node)
      node.position.set(...anchors[lamp.anchor]).add(new Vector3(...lamp.offset))
      node.rotation.y = (lamp.yaw * Math.PI) / 180
      bulbPoints.push(
        node
          .localToWorld(new Vector3(...mounts[variant].bulb))
          .toArray()
          .join(','),
      )
      expect(node.position.y).toBeCloseTo(anchors.center[1])
      s = reduce(reduce(reduce(s, { type: 'visit', item: lamp }), { type: 'arrive', id: lamp.id }), {
        type: 'back',
      })
      expect(missing(s)).toBe('introduction')
    }
  }
  expect(new Set(bulbPoints).size).toBe(4)
  expect(s.seen).toEqual(['firstLight'])
})
it('applies a measured override to the parent and its attachments without changing native records', () => {
  const changes = pieces('Corner', {
    desk: { dimensions: [1.68, 0.8, 0.76], material: 'oak' },
    shelf: { scale: 0.9 },
  })
  const nodes = mountPieces(new Group(), changes)
  expect(nodes.get('keyboard')!.getWorldPosition(new Vector3()).y).toBeCloseTo(0.8)
  expect(nodes.get('desk')!.userData.piece.material).toBe('oak')
  expect(nodes.get('ivy')!.getWorldScale(new Vector3()).x).toBeCloseTo(0.9)
  expect(pieces('Corner')[0].material).toBe('walnut')
  expect(() => pieces('Window', { missing: { scale: 1 } })).toThrow()
})
