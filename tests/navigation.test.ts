import { it, expect, vi } from 'vitest'
import * as T from 'three'
import { navigation } from '../src/experience/navigation'

function setup() {
  const canvas = {
    getBoundingClientRect: () => ({ left: 0, top: 0, width: 200, height: 200 }),
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    style: {},
    setPointerCapture: vi.fn(),
  } as unknown as HTMLCanvasElement
  const room = new T.Group(),
    camera = new T.PerspectiveCamera(45, 1, 0.025, 42)
  const nav = navigation(canvas, room, camera)
  const event = { isPrimary: true, button: 0, clientX: 100, clientY: 100 } as PointerEvent
  return { room, camera, nav, event }
}
it('a solid foreground mesh blocks a target even when the latter has a generous hit box', () => {
  const { room, nav, event } = setup()
  const solid = new T.Mesh(new T.BoxGeometry(1, 1, 1))
  solid.position.z = -2
  const target = solid.clone()
  target.userData.id = 'journal'
  target.position.z = -4
  room.add(target, solid)
  room.updateMatrixWorld()
  const select = vi.fn()
  nav.input.select = select
  nav.input.press(event)
  nav.input.release(event)
  expect(select).not.toHaveBeenCalled()
  solid.position.x = 2
  room.updateMatrixWorld()
  nav.input.press(event)
  nav.input.release(event)
  expect(select).toHaveBeenCalledWith('journal')
  nav.dispose()
})
it('cancels an inspection to the previous dragged orientation and position', () => {
  const { nav, camera, event } = setup(),
    n = nav.input
  n.update(null, undefined, 0, false)
  n.press(event)
  n.move({ ...event, clientX: 137, clientY: 90 })
  n.release(event)
  n.update(null, undefined, 0.01, false)
  const position = camera.position.clone(),
    orientation = camera.quaternion.clone()
  expect(n.update('lamp', { aim: new T.Vector3(), eye: new T.Vector3(0, 1, 1) }, 0.22, false)).toBe(
    false,
  )
  expect(camera.position.equals(position)).toBe(false)
  n.update(null, undefined, 0.8, false)
  expect(camera.position.distanceTo(position)).toBeLessThan(0.0001)
  expect(camera.quaternion.angleTo(orientation)).toBeLessThan(0.0001)
  nav.dispose()
})
