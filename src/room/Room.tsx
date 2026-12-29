import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { useLayoutEffect, useMemo, useRef } from 'react'
import * as T from 'three'
import { assemble } from './assemble'
import { navigation } from '../experience/navigation'
import type { State } from '../experience/story'

import type { Settings } from './settings'
interface Props {
  config: Settings
  state: State
  paused: boolean
  blocked: boolean
  cue?: string
  select: (id: string) => void
  hover: (id?: string) => void
  ready: () => void
  arrive: (id: string | null) => void
  fail: () => void
}
function Scene(props: Props) {
  const config = props.config
  const a = useMemo(() => assemble(config), [config.layout, config.lamp, config.preset])
  useLayoutEffect(() => a.configure(config), [a, config])
  const { gl, camera } = useThree()
  useLayoutEffect(() => {
    for (const plane of a.art.shadows) plane.visible = !props.state.light
  }, [a, props.state.light])
  const nav = useRef<ReturnType<typeof navigation> | null>(null)
  const current = useRef<string | null | undefined>(undefined)
  const refs = useMemo(() => {
    const node = (name: string) => a.room.getObjectByName(name)
    const slide = node('slide')
    return {
      cover: node('cover'),
      note: node('note'),
      slide,
      base: slide?.position.z ?? 0,
      twelve: node('twelve'),
      full: node('full'),
    }
  }, [a])
  useLayoutEffect(() => {
    const canvas = gl.domElement
    nav.current = navigation(canvas, a.room, camera as T.PerspectiveCamera, config.layout)
    canvas.addEventListener('webglcontextlost', props.fail)
    props.ready()
    return () => {
      nav.current?.dispose()
      a.dispose()
      canvas.removeEventListener('webglcontextlost', props.fail)
    }
  }, [a, camera, gl, props.fail, props.ready])
  const cue = useRef<HTMLDivElement | null>(null)
  const pos = useMemo(() => new T.Vector3(), [])
  useLayoutEffect(() => {
    cue.current = document.querySelector('#cue')
  }, [])
  useFrame(({ size }, delta) => {
    const { state: s } = props
    const dt = Math.min(0.2, delta),
      id = s.focus?.id ?? null
    const n = nav.current!.input
    n.blocked = props.blocked || !!id
    n.select = props.select
    n.hover = props.hover
    const preview = import.meta.env.DEV && config.shot !== 'Opening' ? config.shot.toLowerCase() : null
    const key = id ?? preview
    const arrived = n.update(key, key ? a.views.get(key) : undefined, dt, s.still)
    if (arrived && current.current !== id) {
      current.current = id
      props.arrive(id)
    }
    if (!arrived) current.current = undefined
    const ease = s.still ? 1 : 1 - Math.exp(-dt * 8)
    const power = a.art.uniforms.power
    power.value +=
      ((s.lamp ? 1 : s.mode === 'story' && !s.seen.includes('firstLight') ? 0.19 : 0) - power.value) *
      ease
    if (refs.note) refs.note.visible = s.lamp
    if (refs.cover)
      refs.cover.rotation.z += ((s.focus?.action === 'read' ? 2.02 : 0) - refs.cover.rotation.z) * ease
    if (refs.slide)
      refs.slide.position.z += (refs.base + (s.drawer ? 0.29 : 0) - refs.slide.position.z) * ease
    if (refs.twelve) refs.twelve.visible = !s.full
    if (refs.full) refs.full.visible = s.full
    a.update(
      dt,
      s.light,
      s.seen.includes('work'),
      s.seen.includes('horizon') || s.focus?.action === 'look',
      s.still,
      config,
    )
    if (cue.current) {
      const v = props.cue && a.views.get(props.cue)
      cue.current.style.visibility = v && arrived ? 'visible' : 'hidden'
      if (v) {
        pos.copy(v.cue).project(camera)
        const x = Math.round(((1 + pos.x) * size.width) / 2)
        const y = Math.round(((1 - pos.y) * size.height) / 2)
        cue.current.style.transform = 'translate(' + x + 'px,' + y + 'px)'
        if (cue.current.firstElementChild) {
          const shift = T.MathUtils.clamp(x, 76, size.width - 76) - x
          cue.current.style.setProperty('--shift', shift + 'px')
        }
      }
    }
    if (import.meta.env.DEV) gl.domElement.dataset.draws = String(gl.info.render.calls)
  })
  return <primitive object={a.room} />
}
export default function Room(props: Props) {
  return (
    <Canvas
      dpr={props.state.light ? 0.85 : [1, 1.5]}
      gl={{ antialias: true }}
      camera={{ fov: 46, near: 0.025, far: 42 }}
      frameloop={props.paused ? 'never' : 'always'}
    >
      <Scene {...props} />
    </Canvas>
  )
}
