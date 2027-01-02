import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { useCallback, useEffect, useRef, useState, type RefObject } from 'react'
import * as T from 'three'
import { education, identity } from '../content/portfolio'
import { Icon } from '../ui/Pages'
import { hallway, stops, type Hallway } from './hallway'
import { memories } from './memories'
import { palette } from './tones'

/** quiet: a dark hallway. fetch: Thingy comes with something. rest: it waits at your feet. read: it is in your hand.
    walk: down the hall, one memory at a time. door: the lock. open: the door swings and we go in. */
type Act = 'quiet' | 'fetch' | 'rest' | 'read' | 'walk' | 'door' | 'open'
const media = matchMedia('(prefers-reduced-motion: reduce)')
const smooth = (t: number) => t * t * (3 - 2 * t)
const clamp = (t: number) => Math.min(1, Math.max(0, t))
/** Seconds before Thingy shows up, then of the walk through the door. */
const hush = 2.4,
  enter = 3.6

function Scene(props: {
  act: Act
  stop: number
  part: number
  still: boolean
  light: RefObject<HTMLDivElement | null>
  go: (act: Act) => void
  inside: () => void
  fail: () => void
}) {
  const { gl, camera } = useThree()
  const [hall, setHall] = useState<Hallway>()
  const clock = useRef(0),
    beat = useRef(0),
    was = useRef(''),
    told = useRef(false),
    dropped = useRef(0)
  const tilt = useRef({ x: 0, y: 0 })
  // The camera is always on its way somewhere, which keeps every cut between acts soft.
  const eye = useRef(new T.Vector3(0, 1.5, stops.start + 0.5)),
    aim = useRef(new T.Vector3(0, 1.1, 0)),
    to = useRef(new T.Vector3()),
    look = useRef(new T.Vector3())
  const { fail, go } = props
  useEffect(() => {
    let live = true,
      made: Hallway | undefined
    hallway(matchMedia('(pointer: coarse)').matches).then(
      (h) => {
        if (!live) return h.dispose()
        made = h
        setHall(h)
      },
      () => live && fail(),
    )
    const lost = () => fail()
    gl.domElement.addEventListener('webglcontextlost', lost)
    const lean = (e: PointerEvent) => {
      tilt.current = { x: (e.clientX / innerWidth) * 2 - 1, y: (e.clientY / innerHeight) * 2 - 1 }
    }
    window.addEventListener('pointermove', lean)
    return () => {
      live = false
      made?.dispose()
      gl.domElement.removeEventListener('webglcontextlost', lost)
      window.removeEventListener('pointermove', lean)
    }
  }, [gl, fail])
  useFrame(({ size }, delta) => {
    if (!hall) return
    const { act, still, stop, part } = props,
      dt = Math.min(0.05, delta),
      view = camera as T.PerspectiveCamera,
      tall = size.width / size.height < 0.8,
      thingy = hall.cat
    const now = `${act}${act === 'walk' ? stop : ''}`
    if (was.current !== now + part) {
      const fresh = !was.current.startsWith(now)
      was.current = now + part
      if (fresh) {
        clock.current = 0
        told.current = false
        hall.hold()
        if (act === 'quiet') {
          hall.hide()
          thingy.place(0.25, 3.2, 0)
        }
        if (act === 'fetch') thingy.lead(0.02, 10.45, 1.55, eye.current)
        if (act === 'walk')
          thingy.lead(
            stop % 2 ? -0.66 : 0.66,
            Math.max(0.95, stops.memories[stop] - 4.4),
            1.9,
            eye.current,
          )
        if (act === 'door') {
          thingy.lead(-0.42, 0.75, 1.5, eye.current)
          hall.gatherAtLock()
        }
      }
      if (act === 'walk') hall.remember(stop, part, still)
    }
    clock.current += dt
    beat.current += dt
    const t = clock.current
    const fov = tall ? 74 : 56
    if (view.fov !== fov) {
      view.fov = fov
      view.updateProjectionMatrix()
    }
    const once = (fn: () => void) => {
      if (told.current) return
      told.current = true
      fn()
    }
    let pace = 2.2
    if (act === 'quiet') {
      to.current.set(0, 1.5, stops.start + 0.3)
      look.current.set(0, 1.0, 2)
      if (t > hush || still) once(() => go('fetch'))
    } else if (act === 'fetch') {
      // Down to the height of a cat as it gets closer.
      const near = clamp((thingy.room.position.z - 5) / 5)
      to.current.set(0.05, 1.5 - 0.62 * near, stops.start + 0.3 - 0.35 * near)
      look.current.set(thingy.room.position.x, 0.95 - 0.68 * near, thingy.room.position.z)
      pace = 3
      if (thingy.waiting) {
        if (!dropped.current) hall.hold()
        dropped.current += dt
        hall.drop(still ? 1 : dropped.current)
        if (dropped.current > 0.9 || still) once(() => go('rest'))
      } else hall.carry()
    } else if (act === 'rest') {
      hall.glint(still ? 0 : t)
      to.current.set(0.05, 0.9, stops.start - 0.05)
      look.current.set(0.02, 0.24, 10.55)
    } else if (act === 'read') {
      to.current.set(0, 1.5, stops.start)
      look.current.set(0, 1.45, 6)
    } else if (act === 'walk') {
      const z = stops.memories[stop]
      to.current.set(0, 1.52, z)
      look.current.set(0, tall ? 1.5 : 1.4, z - 4)
      hall.reach.value += (z - 4 - hall.reach.value) * (still ? 1 : 1 - Math.exp(-dt * 1.5))
      pace = 1.5
    } else if (act === 'door') {
      to.current.set(tall ? 0.34 : 0.12, 1.5, stops.door)
      look.current.set(tall ? 0.34 : 0.16, 1.22, 0)
      hall.reach.value += (-2 - hall.reach.value) * (still ? 1 : 1 - Math.exp(-dt * 1.5))
      pace = 1.7
    }
    if (act === 'open') {
      const k = still ? 1 : clamp(t / enter)
      hall.enter(k)
      // Thingy never waits for a door to open all the way.
      if (k > 0.42) thingy.lead(0, -1.6, 1.6, look.current)
      const step = smooth(clamp((k - 0.42) / 0.58))
      to.current.set(0, 1.5 + (still ? 0 : 0.018 * Math.sin(step * 14)), stops.door - 2.5 * step)
      look.current.set(0, 1.4, to.current.z - 2)
      pace = 9
      if (props.light.current)
        props.light.current.style.opacity = String(smooth(clamp((k - 0.74) / 0.26)))
      if (k === 1) once(props.inside)
    }
    const ease = still ? 1 : 1 - Math.exp(-dt * pace)
    const before = eye.current.z
    eye.current.lerp(to.current, ease)
    aim.current.lerp(look.current, still ? 1 : 1 - Math.exp(-dt * pace * 1.1))
    // Steps are felt only while there is ground being covered. Otherwise the camera just breathes.
    const speed = still ? 0 : clamp(Math.abs(eye.current.z - before) / dt / 1.6)
    view.position.copy(eye.current)
    if (!still) {
      view.position.y += 0.02 * speed * Math.sin(beat.current * 9) + 0.004 * Math.sin(beat.current * 1.1)
      view.position.x +=
        0.012 * speed * Math.sin(beat.current * 4.5) + 0.005 * Math.sin(beat.current * 0.7)
    }
    view.lookAt(aim.current)
    view.rotateZ(still ? 0 : 0.004 * Math.sin(beat.current * 0.6))
    view.updateMatrixWorld()
    if (act === 'read')
      hall.show(still ? 1 : smooth(clamp(t / 1.3)), view, tall, still ? { x: 0, y: 0 } : tilt.current)
    if (act === 'walk' || act === 'door')
      hall.lead(
        still || stop || act === 'door' ? 1 : smooth(clamp(t / 1.2)),
        view,
        tall,
        still ? 0 : beat.current,
      )
    hall.update(dt, still, gl.domElement.height, view.fov)
  })
  return (
    hall && (
      <primitive
        object={hall.room}
        onClick={() => {
          if (props.act === 'rest') go('read')
        }}
      />
    )
  )
}
const lines: Record<Exclude<Act, 'walk'>, string> = {
  quiet: 'Everyone on this floor is asleep.',
  fetch: 'Except the cat.',
  rest: 'That’s for you. Only slightly chewed.',
  read: `Hi, ${identity.name} here. The courier is called Thingy.`,
  door: '0217. That card opens it.',
  open: 'Shoes off, please.',
}
/** The way into the loft. `done` is called once, whether the visitor watched, skipped or the scene could not open. */
export function Intro({ done }: { done: () => void }) {
  const [act, setAct] = useState<Act>('quiet')
  const [stop, setStop] = useState(0)
  const [part, setPart] = useState(0)
  const [still, setStill] = useState(media.matches)
  const light = useRef<HTMLDivElement>(null),
    next = useRef<HTMLButtonElement>(null)
  useEffect(() => {
    const change = () => setStill(media.matches)
    media.addEventListener('change', change)
    // The loft starts downloading now, so the walk through the door is also the loading screen.
    void import('./Loft').catch(() => {})
    return () => media.removeEventListener('change', change)
  }, [])
  useEffect(() => {
    const key = (e: KeyboardEvent) => e.key === 'Escape' && done()
    window.addEventListener('keydown', key)
    return () => window.removeEventListener('keydown', key)
  }, [done])
  useEffect(() => next.current?.focus({ preventScroll: true }), [act])
  const memory = memories[stop]
  const onward = useCallback(() => {
    setPart(0)
    if (stop < memories.length - 1) setStop(stop + 1)
    else setAct('door')
  }, [stop])
  useEffect(() => {
    if (act !== 'walk') return
    const count = memory.shapes.length,
      each = (memory.time * 1000) / count
    // With reduced motion nothing moves on by itself.
    if (still) return
    const timer = setTimeout(() => (part < count - 1 ? setPart(part + 1) : onward()), each)
    return () => clearTimeout(timer)
  }, [act, part, still, memory, onward])
  return (
    <main className="loft intro" style={palette('story')} data-still={still} data-act={act}>
      <div className="scene" aria-hidden="true">
        <Canvas
          dpr={[1, 1.5]}
          camera={{ fov: 56, near: 0.03, far: 24, position: [0, 1.5, stops.start + 0.5] }}
        >
          <Scene
            act={act}
            stop={stop}
            part={part}
            still={still}
            light={light}
            go={setAct}
            inside={done}
            fail={done}
          />
        </Canvas>
      </div>
      <i className="bar" />
      <i className="bar" />
      <header>
        <span className="stamp">02:17 AM</span>
        <button className="pill" onClick={done}>
          Skip intro
        </button>
      </header>
      {act === 'read' && (
        <dl className="sr-only">
          <dt>Name</dt>
          <dd>
            {identity.fullName} ({identity.name})
          </dd>
          <dt>Field</dt>
          <dd>{identity.field}</dd>
          <dt>Studies at</dt>
          <dd>
            {education[0].school}, {education[0].date}
          </dd>
          <dt>Location</dt>
          <dd>{identity.location}</dd>
        </dl>
      )}
      <footer>
        {act === 'walk' ? (
          <section key={stop} className="memory" role="status" style={palette(memory.tone)}>
            <small>{memory.when}</small>
            <h2>{memory.title}</h2>
            <p>{memory.text}</p>
            {memory.shapes.length > 1 && (
              <ul>
                {memory.shapes.map(({ name }, i) => (
                  <li key={name} data-on={still || i === part}>
                    {name}
                  </li>
                ))}
              </ul>
            )}
          </section>
        ) : (
          <p key={act} className="line" role="status">
            {lines[act]}
          </p>
        )}
        {act === 'rest' && (
          <button className="primary" ref={next} onClick={() => setAct('read')}>
            Take the card
          </button>
        )}
        {act === 'read' && (
          <button className="primary" ref={next} onClick={() => setAct('walk')}>
            Follow Thingy
            <Icon name="arrow" />
          </button>
        )}
        {act === 'walk' && (
          <button className="onward" ref={next} onClick={onward}>
            <span className="dots" aria-hidden="true">
              {memories.map((m, i) => (
                <i key={m.title} data-on={i <= stop} />
              ))}
            </span>
            Keep walking
          </button>
        )}
        {act === 'door' && (
          <button className="primary" ref={next} onClick={() => setAct('open')}>
            Tap the card
            <Icon name="arrow" />
          </button>
        )}
      </footer>
      <div className="flood" ref={light} />
    </main>
  )
}
