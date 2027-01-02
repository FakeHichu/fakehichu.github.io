import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { useEffect, useLayoutEffect, useRef, useState, type RefObject } from 'react'
import { Raycaster, Vector2, type PerspectiveCamera } from 'three'
import type { State } from '../experience/story'
import { explorer, type Controls } from './explorer'
import { isEgg, type Egg } from './eggs'
import { held, type Live } from './hands'
import type { Extra } from './layout'
import { Spring } from './spring'
import { world as build, type World } from './world'

export type Explorer = ReturnType<typeof explorer>
interface Props {
  state: State
  controls: Controls
  api: RefObject<Explorer | null>
  veil: RefObject<HTMLDivElement | null>
  paused: boolean
  blocked: boolean
  /** A loft-only object being looked at. Shared objects arrive through the story state. */
  extra?: Extra
  /** Something the visitor just did to it. A new object each time. */
  deed?: { id: Extra | Egg | 'sip' | 'dribble' | 'whirl' }
  /** The cup itself was clicked. */
  grab: () => void
  live: Live
  ready: () => void
  fail: () => void
  select: (id: string) => void
  aim: (id?: string) => void
  arrive: (id: string) => void
}
// Phones and the lighter setting get half-size pictures.
const coarse = matchMedia('(pointer: coarse)').matches
function Loader(props: Props) {
  const gl = useThree((s) => s.gl)
  const [world, setWorld] = useState<World>()
  const small = coarse || props.state.light
  const { fail } = props
  useEffect(() => {
    let live = true
    build(small, Math.min(8, gl.capabilities.getMaxAnisotropy())).then(
      (w) => (live ? setWorld(w) : w.dispose()),
      () => live && fail(),
    )
    return () => {
      live = false
    }
  }, [small, gl, fail])
  return world && <Walker {...props} world={world} />
}
function Walker(props: Props & { world: World }) {
  const { gl, camera } = useThree()
  const { world } = props
  const arrived = useRef<string | null>(null),
    wait = useRef(0)
  const [slide] = useState(() => new Spring(0, 85, 13))
  const { api, controls, fail, ready, extra, deed } = props
  useLayoutEffect(() => {
    if (extra !== 'cat') return
    world.life.meet(camera.position)
    return () => world.life.meet()
  }, [extra, world, camera])
  useEffect(() => {
    if (isEgg(deed?.id)) {
      world.eggs.go(deed.id)
      return
    }
    if (deed?.id === 'sip' || deed?.id === 'dribble' || deed?.id === 'whirl')
      return world.life[deed.id]()
    if (deed) world.mark.pulse(deed.id)
    if (deed?.id === 'cat') world.life.pet()
    if (deed?.id === 'coffee') world.life.brew()
    if (deed?.id === 'lucky') world.life.wave()
  }, [deed, world])
  useLayoutEffect(() => {
    const canvas = gl.domElement
    api.current = explorer(canvas, camera as PerspectiveCamera, world.targets, controls)
    canvas.addEventListener('webglcontextlost', fail)
    ready()
    return () => {
      api.current?.record()
      api.current?.dispose()
      api.current = null
      world.dispose()
      canvas.removeEventListener('webglcontextlost', fail)
    }
  }, [world, gl, camera, api, controls, fail, ready])
  const { grab } = props
  // While something is held, a drag anywhere beside the card turns it. The arrow keys do the same.
  useEffect(() => {
    let from: { id: number; x: number; y: number } | undefined, tap: { x: number; y: number } | undefined
    const ray = new Raycaster()
    const beside = (e: Event) =>
      e.target instanceof Element &&
      !!e.target.closest('.loft .inspect') &&
      !e.target.closest('.page, button, a')
    const press = (e: PointerEvent) => {
      tap = beside(e) && extra === 'coffee' ? { x: e.clientX, y: e.clientY } : undefined
      if (!world.hands.holding || !beside(e)) return
      from = { id: e.pointerId, x: e.clientX, y: e.clientY }
    }
    const drag = (e: PointerEvent) => {
      if (from?.id !== e.pointerId) return
      world.hands.spin((e.clientX - from.x) * 0.008, (e.clientY - from.y) * 0.006)
      from = { id: e.pointerId, x: e.clientX, y: e.clientY }
    }
    const drop = () => (from = undefined)
    const lift = (e: PointerEvent) => {
      drop()
      if (!tap || Math.hypot(e.clientX - tap.x, e.clientY - tap.y) > 7) return
      const r = gl.domElement.getBoundingClientRect()
      ray.setFromCamera(
        new Vector2(((e.clientX - r.left) / r.width) * 2 - 1, 1 - ((e.clientY - r.top) / r.height) * 2),
        camera,
      )
      // A little room around it, for fingers.
      if (ray.ray.distanceToPoint(world.hands.mug.position) < 0.065) grab()
    }
    const key = (e: KeyboardEvent) => {
      const step = { ArrowLeft: -0.22, ArrowRight: 0.22 }[e.key]
      if (!step || !world.hands.holding || (e.target as Element).closest('input, [role=radiogroup]'))
        return
      e.preventDefault()
      world.hands.spin(step, 0)
    }
    window.addEventListener('pointerdown', press)
    window.addEventListener('pointermove', drag)
    window.addEventListener('pointerup', lift)
    window.addEventListener('pointercancel', drop)
    window.addEventListener('keydown', key)
    return () => {
      window.removeEventListener('pointerdown', press)
      window.removeEventListener('pointermove', drag)
      window.removeEventListener('pointerup', lift)
      window.removeEventListener('pointercancel', drop)
      window.removeEventListener('keydown', key)
    }
  }, [world, extra, grab, gl, camera])
  const { live } = props
  useEffect(() => world.hands.say(live.echo), [live.echo, world])
  // Operating a shared object sends out the same ring of light.
  const focus = props.state.focus?.id
  const operated = `${props.state.lamp}${props.state.drawer}${props.state.full}`
  const before = useRef(operated)
  useEffect(() => {
    if (before.current !== operated && focus) world.mark.pulse(focus)
    before.current = operated
  }, [operated, focus, world])
  useFrame((_, delta) => {
    const s = props.state,
      n = api.current!,
      dt = Math.min(0.1, delta),
      id = props.extra ?? s.focus?.id ?? null
    n.blocked = props.blocked
    n.select = props.select
    const now = n.update(id, id ? world.views.get(id) : undefined, dt, s.still)
    if (props.veil.current) props.veil.current.style.opacity = String(now.veil)
    if (!now.arrived) arrived.current = null
    else if (arrived.current !== id) {
      arrived.current = id
      if (id) {
        props.arrive(id)
        world.mark.pulse(id)
      }
    }
    wait.current -= dt
    if (wait.current <= 0) {
      wait.current = 0.1
      const aimed = now.arrived && !id && !props.blocked ? n.target() : undefined
      world.mark.aim(aimed)
      props.aim(aimed)
    }
    world.life.update(dt, s.still, camera.position)
    world.air.update(dt, s.still, gl.domElement.height, (camera as PerspectiveCamera).fov)
    world.eggs.update(dt, s.still, camera)
    world.mark.update(dt, camera, id, s.still)
    const ease = s.still ? 1 : 1 - Math.exp(-dt * 8)
    world.power.value += ((s.lamp ? live.dim : 0) - world.power.value) * ease
    const { drawer, closed } = world
    drawer.position.x = Math.min(closed, closed - slide.to(s.drawer ? 0.25 : 0, dt, s.still))
    world.hands.clock[0].visible = !s.full
    world.hands.clock[1].visible = s.full
    const view = id && now.arrived ? world.views.get(id) : undefined
    const close = world.hands.update(
      view && held(id, live.car, live.cup),
      view,
      camera as PerspectiveCamera,
      dt,
      s.still,
    )
    world.around.value = 1 - 0.42 * close
  })
  return <primitive object={world.room} />
}
export default function Scene(props: Props) {
  return (
    <Canvas
      dpr={props.state.light ? 0.85 : [1, 1.5]}
      gl={{ antialias: true }}
      camera={{ fov: 66, near: 0.05, far: 40 }}
      frameloop={props.paused ? 'never' : 'always'}
    >
      <Loader {...props} />
    </Canvas>
  )
}
