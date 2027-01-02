import * as T from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { Spring } from './spring'
import { toneOf, tones } from './tones'

/** Thin bars along the eight corners of a box. */
function brackets(size: T.Vector3) {
  const thick = T.MathUtils.clamp(Math.max(size.x, size.y, size.z) * 0.012, 0.003, 0.012)
  const bars: T.BufferGeometry[] = []
  for (const sx of [-1, 1])
    for (const sy of [-1, 1])
      for (const sz of [-1, 1]) {
        const side = [sx, sy, sz]
        for (const axis of [0, 1, 2]) {
          const full = size.getComponent(axis),
            long = Math.min(full * 0.3, 0.16)
          const dims = [thick, thick, thick]
          dims[axis] = long
          const at = side.map(
            (s, i) => s * (size.getComponent(i) / 2 - (i === axis ? long / 2 - thick / 2 : 0)),
          )
          bars.push(
            new T.BoxGeometry(...(dims as [number, number, number])).translate(at[0], at[1], at[2]),
          )
        }
      }
  const all = mergeGeometries(bars)
  for (const b of bars) b.dispose()
  return all
}
/** The interface that lives in the room: beacons over what can be used, brackets around what is aimed at, and a
    ring of light when something happens. It reads the same targets as aiming, so the two cannot disagree. */
export function marker(targets: T.Object3D[]) {
  const room = new T.Group()
  const things = targets.filter((o): o is T.Mesh => !!o.userData.id)
  const half = new Map(
    things.map((o) => {
      o.geometry.computeBoundingBox()
      return [o.userData.id as string, o.geometry.boundingBox!.getSize(new T.Vector3())]
    }),
  )
  const light = (opacity: number) =>
    new T.MeshBasicMaterial({
      color: tones.story.accent,
      transparent: true,
      opacity,
      depthTest: false,
      depthWrite: false,
      blending: T.AdditiveBlending,
      toneMapped: false,
    })
  const frame = new T.Mesh(new T.BufferGeometry(), light(0))
  const beacon = new T.InstancedMesh(
    new T.OctahedronGeometry(0.02).scale(1, 1.5, 1),
    // Lighter and darker by face direction, so the diamond reads as solid while it turns.
    new T.ShaderMaterial({
      vertexShader: `varying vec3 W,C;void main(){C=instanceColor;vec4 w=modelMatrix*instanceMatrix*vec4(position,1.);W=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,
      fragmentShader: `varying vec3 W,C;void main(){vec3 n=normalize(cross(dFdx(W),dFdy(W)));gl_FragColor=vec4(mix(C*.55,C*1.06+.04,.5+.5*dot(n,normalize(vec3(.4,.8,.5)))),1.);}`,
    }),
    things.length,
  )
  beacon.frustumCulled = false
  // This shader writes its colours straight to the screen, so they are stored without conversion.
  things.forEach((o, i) =>
    beacon.setColorAt(
      i,
      new T.Color().setStyle(tones[toneOf(o.userData.id)].accent, T.LinearSRGBColorSpace),
    ),
  )
  const rings = [0, 1].map(() => new T.Mesh(new T.TorusGeometry(1, 0.018, 6, 48), light(0)))
  room.add(frame, beacon, ...rings)
  const holds = things.map(() => 0)
  let aimed: string | undefined,
    wave = 9,
    beat = 0,
    reach = 0.2
  const shown = new Spring(0, 170, 15)
  const m = new T.Matrix4(),
    at = new T.Vector3(),
    turn = new T.Quaternion(),
    size = new T.Vector3(),
    up = new T.Vector3(0, 1, 0)
  const find = (id?: string) => things.find((o) => o.userData.id === id)
  return {
    room,
    aim(id?: string) {
      if (id === aimed) return
      aimed = id
      const o = find(id)
      if (!o) return
      frame.geometry.dispose()
      frame.geometry = brackets(size.copy(half.get(id!)!).addScalar(0.05))
      frame.material.color.set(tones[toneOf(id)].accent)
      shown.value = 0
      shown.speed = 0
    },
    pulse(id: string) {
      const o = find(id)
      if (!o) return
      const s = half.get(id)!
      reach = T.MathUtils.clamp(Math.max(s.x, s.y, s.z) * 0.6, 0.12, 0.45)
      for (const r of rings) {
        r.position.copy(o.position)
        r.material.color.set(tones[toneOf(id)].accent)
      }
      wave = 0
    },
    update(dt: number, camera: T.Camera, focus: string | null, still: boolean) {
      beat += still ? 0 : dt
      const ease = still ? 1 : 1 - Math.exp(-dt * 12)
      const o = focus ? undefined : find(aimed)
      const k = shown.to(o ? 1 : 0, dt, still)
      frame.visible = k > 0.01
      if (o) frame.position.copy(o.position)
      frame.scale.setScalar(1 + 0.3 * (1 - k) + (still ? 0 : 0.008 * Math.sin(beat * 4)))
      frame.material.opacity = 0.9 * T.MathUtils.clamp(k, 0, 1)
      turn.setFromAxisAngle(up, beat * 1.4)
      things.forEach((thing, i) => {
        const id = thing.userData.id as string
        const away = thing.position.distanceTo(camera.position)
        // Close enough to walk to, on this floor, and out of the way of whatever is being looked at.
        const near =
          !focus &&
          id !== aimed &&
          away < 5.5 &&
          Math.abs(thing.position.y + 0.6 - camera.position.y) < 1.7
        holds[i] += ((near ? 1 : 0) - holds[i]) * ease
        const k = holds[i] * T.MathUtils.clamp(away * 0.42, 0.5, 1.5)
        at.copy(thing.position)
        at.y += Math.min(half.get(id)!.y / 2, 0.5) + 0.09 + 0.012 * Math.sin(beat * 2 + i)
        beacon.setMatrixAt(i, m.compose(at, turn, size.setScalar(Math.max(k, 0.0001))))
      })
      beacon.instanceMatrix.needsUpdate = true
      wave += dt
      rings.forEach((r, i) => {
        const k = T.MathUtils.clamp((wave - i * 0.16) / 0.9, 0, 1)
        r.visible = !still && k > 0 && k < 1
        r.quaternion.copy(camera.quaternion)
        if (i) r.rotateX(0.9)
        r.scale.setScalar(reach * (0.35 + 1.1 * (1 - (1 - k) ** 3)))
        r.material.opacity = 0.6 * (1 - k) ** 1.5
      })
    },
  }
}
