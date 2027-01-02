import * as T from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { paint } from '../room/model'

/** Jokes for people who look around. They are never listed anywhere until somebody has found them. */
export const eggs = {
  sus: 'Caught Red venting',
  six: 'Six seven',
  ufo: 'A UFO and a butterfly, together',
} as const
export type Egg = keyof typeof eggs
export const isEgg = (id?: string): id is Egg => !!id && Object.hasOwn(eggs, id)
/** What can be typed into the cyberdeck. */
export const spells: Record<string, [Egg, string[]]> = {
  sus: ['sus', ['Red is not in this terminal.', 'Check behind the coffee bar.']],
  67: ['six', ['six', 'seven']],
  ufo: ['ufo', ['Two objects over the city.', 'One of them has wings. Look out of the window.']],
}
/** Where Red stands. layout.ts keeps visitors from walking through. */
export const vent = [3.34, 0, 3.66] as const
const clamp = (t: number) => Math.min(1, Math.max(0, t))
const ease = (t: number) => t * t * (3 - 2 * t)

/** Simple painted light from above and from the windows, like the rest of the small moving things. */
const paintwork = (color: string, lift = 1) =>
  new T.ShaderMaterial({
    uniforms: {
      c: { value: new T.Color().setStyle(color, T.LinearSRGBColorSpace) },
      lift: { value: lift },
    },
    vertexShader: `varying vec3 N,W;void main(){vec4 w=modelMatrix*vec4(position,1.);W=w.xyz;N=mat3(modelMatrix)*normal;gl_Position=projectionMatrix*viewMatrix*w;}`,
    fragmentShader: `uniform vec3 c;uniform float lift;varying vec3 N,W;void main(){vec3 n=normalize(N);
 float up=.5+.5*n.y,cool=max(0.,-n.z),rim=pow(1.-max(0.,dot(n,normalize(cameraPosition-W))),3.);
 gl_FragColor=vec4(c*lift*(.34+.5*up+.22*smoothstep(.55,.75,up))+cool*vec3(.03,.05,.1)+rim*vec3(.08,.1,.16),1.);}`,
  })

function crewmate() {
  const red = paintwork('#d8352c'),
    dark = paintwork('#3a1216'),
    glass = paintwork('#8fd0e6', 1.1),
    metal = paintwork('#6f7684'),
    hole = new T.MeshBasicMaterial({ color: '#050609' })
  const room = new T.Group(),
    bean = new T.Group()
  const part = (
    g: T.BufferGeometry,
    m: T.Material,
    x: number,
    y: number,
    z: number,
    to: T.Object3D = bean,
  ) => {
    const o = new T.Mesh(g, m)
    o.position.set(x, y, z)
    to.add(o)
    return o
  }
  part(new T.CapsuleGeometry(0.1, 0.14, 8, 22).scale(1, 1, 0.86), red, 0, 0.23, 0)
  for (const s of [-1, 1]) part(new T.CapsuleGeometry(0.042, 0.07, 6, 14), red, s * 0.054, 0.07, 0)
  part(new T.CapsuleGeometry(0.045, 0.11, 6, 14).scale(1.3, 1, 0.8), red, 0, 0.215, -0.1)
  part(new T.SphereGeometry(1, 22, 14).scale(0.082, 0.053, 0.05), dark, 0, 0.292, 0.062)
  part(new T.SphereGeometry(1, 22, 14).scale(0.07, 0.042, 0.05), glass, 0.002, 0.294, 0.068)
  part(
    new T.SphereGeometry(1, 12, 8).scale(0.022, 0.009, 0.01),
    new T.MeshBasicMaterial({ color: '#f4fdff' }),
    0.022,
    0.312,
    0.112,
  )
  part(new T.PlaneGeometry(0.34, 0.26).rotateX(-Math.PI / 2), hole, 0, 0.013, 0, room)
  const grate = new T.Group()
  grate.position.set(0, 0.016, -0.14)
  room.add(grate)
  const bars = [
    new T.BoxGeometry(0.38, 0.012, 0.02).translate(0, 0, 0.005),
    new T.BoxGeometry(0.38, 0.012, 0.02).translate(0, 0, 0.275),
    ...[-0.18, 0.18].map((x) => new T.BoxGeometry(0.02, 0.012, 0.28).translate(x, 0, 0.14)),
    ...[1, 2, 3, 4, 5].map((i) =>
      new T.BoxGeometry(0.34, 0.008, 0.022).rotateX(0.5).translate(0, 0, i * 0.046),
    ),
  ]
  part(mergeGeometries(bars), metal, 0, 0, 0, grate)
  for (const b of bars) b.dispose()
  room.add(bean)
  room.position.set(...vent)
  room.rotation.y = Math.PI - 0.3
  let t = 99
  return {
    room,
    go: () => t > 9 && (t = 0),
    update(dt: number, still: boolean, beat: number) {
      t += dt
      // Startled, a hop, down the vent, and back a little later as if nothing happened.
      const down = still
        ? Number(t < 9)
        : ease(clamp((t - 0.55) / 0.35)) * (1 - ease(clamp((t - 9) / 0.8)))
      const hop = still ? 0 : Math.sin(Math.PI * clamp((t - 0.2) / 0.5)) * 0.1
      bean.position.y = 0.012 + hop - down * 0.5
      bean.visible = down < 0.98
      bean.scale.set(1 - 0.25 * down, 1 + 0.2 * hop, 1 - 0.25 * down)
      bean.rotation.y = still ? 0 : 0.25 * Math.sin(beat * 0.5)
      const lid =
        clamp(t / 0.25) * (1 - clamp((t - 1) / 0.3)) +
        clamp((t - 8.8) / 0.25) * (1 - clamp((t - 10) / 0.3))
      // It normally stands on the closed grate.
      grate.rotation.x = -1.9 * Math.min(1, t > 90 ? 0 : lid)
    },
  }
}

function saucer() {
  const room = new T.Group(),
    craft = new T.Group()
  const hull = new T.Mesh(
    new T.LatheGeometry(
      [
        [0, -0.2],
        [0.35, -0.19],
        [0.8, -0.06],
        [1.05, 0.02],
        [0.98, 0.07],
        [0.5, 0.17],
        [0, 0.2],
      ].map(([x, y]) => new T.Vector2(x, y)),
      40,
    ),
    paintwork('#8793ad', 0.95),
  )
  const dome = new T.Mesh(
    new T.SphereGeometry(0.44, 28, 14, 0, 7, 0, Math.PI / 2).scale(1, 0.85, 1),
    paintwork('#9fe6d8', 1.15),
  )
  dome.position.y = 0.15
  const lamps = Array.from({ length: 10 }, (_, i) => {
    const o = new T.Mesh(
      new T.SphereGeometry(0.052, 10, 8),
      new T.MeshBasicMaterial({ color: '#ffc46b', toneMapped: false }),
    )
    o.position.set(Math.cos((i / 10) * Math.PI * 2) * 0.92, 0.0, Math.sin((i / 10) * Math.PI * 2) * 0.92)
    return o
  })
  const ray = paint(64, 128, (c) => {
    const g = c.createLinearGradient(0, 0, 0, 128)
    g.addColorStop(0, '#b9ffe2b0')
    g.addColorStop(1, '#b9ffe200')
    c.fillStyle = g
    c.fillRect(0, 0, 64, 128)
  })
  const beam = new T.Mesh(
    new T.CylinderGeometry(0.3, 0.95, 2.6, 28, 1, true),
    new T.MeshBasicMaterial({
      map: ray,
      transparent: true,
      depthWrite: false,
      side: T.DoubleSide,
      blending: T.AdditiveBlending,
      toneMapped: false,
    }),
  )
  beam.position.y = -1.48
  craft.add(hull, dome, beam, ...lamps)
  // A blue morpho, drawn once and used for both wings.
  const pattern = paint(256, 256, (c) => {
    const wing = (path: () => void) => {
      const g = c.createRadialGradient(20, 130, 8, 20, 130, 230)
      g.addColorStop(0, '#d4f6ff')
      g.addColorStop(0.35, '#4cb4ff')
      g.addColorStop(0.8, '#2b62e0')
      g.addColorStop(1, '#101a4a')
      c.beginPath()
      path()
      c.fillStyle = g
      c.fill()
      c.strokeStyle = '#0a1030'
      c.lineWidth = 11
      c.stroke()
    }
    wing(() => {
      c.moveTo(6, 128)
      c.bezierCurveTo(40, 20, 170, -10, 240, 30)
      c.bezierCurveTo(250, 100, 170, 150, 6, 132)
    })
    wing(() => {
      c.moveTo(6, 130)
      c.bezierCurveTo(110, 130, 190, 170, 160, 226)
      c.bezierCurveTo(120, 262, 40, 220, 6, 136)
    })
    c.fillStyle = '#eafcff'
    for (const [x, y] of [
      [206, 48],
      [222, 72],
      [150, 216],
      [176, 62],
    ]) {
      c.beginPath()
      c.arc(x, y, 6, 0, 7)
      c.fill()
    }
  })
  const fly = new T.Group()
  const wings = [-1, 1].map((s) => {
    const hinge = new T.Group()
    const o = new T.Mesh(
      new T.PlaneGeometry(0.62, 0.62).translate(0.31, 0, 0),
      new T.MeshBasicMaterial({
        map: pattern,
        transparent: true,
        side: T.DoubleSide,
        alphaTest: 0.3,
        toneMapped: false,
      }),
    )
    hinge.scale.x = s
    hinge.add(o)
    fly.add(hinge)
    return hinge
  })
  fly.add(new T.Mesh(new T.CapsuleGeometry(0.028, 0.3, 4, 8), paintwork('#1b2140')))
  room.add(craft, fly)
  room.visible = false
  let t = 99,
    rest = 45
  const length = 15
  return {
    room,
    go() {
      if (t > length) t = 0
      rest = 90
    },
    update(dt: number, still: boolean, beat: number) {
      t += dt
      rest -= dt
      // It also passes by on its own now and then, for anyone who happens to look up.
      if (rest < 0 && !still) {
        t = 0
        rest = 90
      }
      room.visible = t < length
      if (!room.visible) return
      const come = still ? 1 : ease(clamp(t / 2.6)),
        leave = still ? 0 : clamp((t - 11.5) / 3) ** 3
      craft.position.set(
        -1.2 + 11 * (1 - come) - 16 * leave + (still ? 0 : 0.35 * Math.sin(beat * 0.7)),
        3.55 + 2.4 * (1 - come) + 7 * leave + (still ? 0 : 0.12 * Math.sin(beat * 1.6)),
        -9 - 3 * leave,
      )
      craft.rotation.set(0.16, still ? 0 : beat * 0.5, 0.1 * Math.sin(beat) + 0.35 * (1 - come))
      lamps.forEach((l, i) =>
        l.material.color.set((Math.floor(beat * 6) + i) % 3 ? '#ffc46b' : '#ff6f91'),
      )
      beam.material.opacity = come * (1 - clamp(leave * 9)) * 0.75
      // The butterfly circles in the beam, then hitches a ride on the dome.
      const aboard = still ? 0 : ease(clamp((t - 8.8) / 1.8)),
        a = beat * 1.5
      fly.position.set(
        craft.position.x + Math.cos(a) * 0.62 * (1 - aboard),
        craft.position.y + (-1.35 + 0.3 * Math.sin(beat * 2.3)) * (1 - aboard) + 0.86 * aboard,
        craft.position.z + 0.5 + Math.sin(a) * 0.4 * (1 - aboard),
      )
      fly.rotation.set(-0.35, 0.3 * Math.sin(a), 0.22 * Math.cos(a))
      const flap = still ? 0.45 : 0.2 + 1.05 * Math.abs(Math.sin(beat * (aboard > 0.95 ? 2 : 8)))
      wings.forEach((w, i) => (w.rotation.y = (i ? -1 : 1) * flap))
    },
  }
}

function sixSeven() {
  const room = new T.Group()
  const digits = ['6', '7'].map((text, i) => {
    const map = paint(256, 320, (c) => {
      c.font = '800 270px "Manrope Variable", sans-serif'
      c.textAlign = 'center'
      c.textBaseline = 'middle'
      c.lineJoin = 'round'
      c.lineWidth = 34
      c.strokeStyle = '#10172a'
      c.strokeText(text, 128, 172)
      const g = c.createLinearGradient(0, 50, 0, 290)
      g.addColorStop(0, i ? '#d8f0c0' : '#ffe2b0')
      g.addColorStop(1, i ? '#7fa562' : '#e8893a')
      c.fillStyle = g
      c.fillText(text, 128, 172)
    })
    const o = new T.Mesh(
      new T.PlaneGeometry(0.34, 0.425),
      new T.MeshBasicMaterial({ map, transparent: true, depthTest: false, toneMapped: false }),
    )
    o.renderOrder = 9
    room.add(o)
    return o
  })
  room.visible = false
  let t = 99
  return {
    room,
    go: () => (t = 0),
    update(dt: number, still: boolean, camera: T.Camera) {
      t += dt
      room.visible = t < 4.6
      if (!room.visible) return
      room.position.set(0, 0.02, -1.5).applyMatrix4(camera.matrixWorld)
      room.quaternion.copy(camera.quaternion)
      const size = ease(clamp(t / 0.3)) * (1 - ease(clamp((t - 4.2) / 0.4)))
      digits.forEach((d, i) => {
        // Up, down, up, down, like the hands.
        const swing = still ? 0 : Math.sin(t * 7.5 + i * Math.PI)
        d.position.set((i ? 1 : -1) * 0.21, swing * 0.11, 0)
        d.rotation.z = swing * 0.1
        d.scale.setScalar(Math.max(0.001, size))
      })
    },
  }
}

export function makeEggs(room: T.Object3D, targets: T.Object3D[]) {
  const red = crewmate(),
    ship = saucer(),
    numbers = sixSeven()
  room.add(red.room, ship.room, numbers.room)
  const hit = new T.Mesh(
    new T.BoxGeometry(0.44, 0.52, 0.44),
    new T.MeshBasicMaterial({ visible: false }),
  )
  hit.position.set(vent[0], 0.27, vent[2])
  hit.userData.id = 'sus'
  hit.updateMatrixWorld()
  room.add(hit)
  targets.push(hit)
  let beat = 0
  return {
    go: (id: Egg) => ({ sus: red, six: numbers, ufo: ship })[id].go(),
    update(dt: number, still: boolean, camera: T.Camera) {
      beat += dt
      red.update(dt, still, beat)
      ship.update(dt, still, beat)
      numbers.update(dt, still, camera)
    },
  }
}
