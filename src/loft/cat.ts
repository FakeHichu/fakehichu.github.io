import * as T from 'three'
import { paint } from '../room/model'
import { fur, melt, skin } from './skin'

type P = readonly [number, number]
type Act = 'sleep' | 'sit' | 'stretch' | 'walk'
/** Thingy's round: a closed loop of clear floor. A stop has something to do and a number of seconds to do it. */
export const route: { at: P; act?: Act; face?: number; time?: number }[] = [
  { at: [-1.75, -3.3], act: 'sleep', face: 1.2, time: 24 },
  { at: [-1.2, -3.1], act: 'stretch', face: 1.2, time: 3.5 },
  { at: [0.2, -3.3], act: 'sit', face: Math.PI, time: 14 },
  { at: [1.9, -2.5] },
  { at: [1.9, 0.9] },
  { at: [1.9, 2.5], act: 'sit', face: 0, time: 9 },
  { at: [0.2, 1.1] },
  { at: [-2, 0.5], act: 'sit', face: 2.4, time: 10 },
  { at: [-2.1, -2.2] },
]

interface Pose {
  body: number[]
  tilt: number
  head: number[]
  nod: number
  /** Shoulder and paw, then hip and paw, for one side. The other side mirrors them. */
  front: number[]
  hand: number[]
  hind: number[]
  foot: number[]
  tail: number[]
  lift: number
  rise: number
  /** The hook at the tip of the tail. */
  hook: number
  curl: number
  /** How far the back curves to one side, as it does in a sleeping cat. */
  bend: number
}
const poses: Record<Act, Pose> = {
  walk: {
    body: [0, 0.158, 0],
    tilt: -0.06,
    head: [0, 0.262, 0.132],
    nod: 0.04,
    front: [0.035, 0.14, 0.066],
    hand: [0.033, 0.017, 0.07],
    hind: [0.04, 0.14, -0.072],
    foot: [0.04, 0.017, -0.082],
    tail: [0, 0.18, -0.13],
    lift: 1.05,
    rise: 0.07,
    hook: 0.42,
    curl: 0,
    bend: 0,
  },
  sit: {
    body: [0, 0.14, -0.012],
    tilt: -0.98,
    head: [0, 0.288, 0.07],
    nod: 0,
    front: [0.032, 0.165, 0.045],
    hand: [0.025, 0.017, 0.086],
    hind: [0.05, 0.07, -0.04],
    foot: [0.076, 0.017, 0.034],
    tail: [0.02, 0.03, -0.11],
    lift: 0,
    rise: 0,
    hook: 0.03,
    curl: 0.43,
    bend: 0,
  },
  stretch: {
    body: [0, 0.125, 0],
    tilt: 0.52,
    head: [0, 0.145, 0.155],
    nod: -0.22,
    front: [0.036, 0.085, 0.085],
    hand: [0.045, 0.017, 0.19],
    hind: [0.04, 0.155, -0.07],
    foot: [0.042, 0.017, -0.085],
    tail: [0, 0.22, -0.11],
    lift: 1.35,
    rise: 0.05,
    hook: 0.35,
    curl: 0,
    bend: 0,
  },
  sleep: {
    body: [0.01, 0.07, 0],
    tilt: 0,
    head: [0.062, 0.066, 0.098],
    nod: 0.22,
    front: [0.03, 0.055, 0.055],
    hand: [0.035, 0.02, 0.07],
    hind: [0.045, 0.06, -0.055],
    foot: [0.06, 0.02, -0.005],
    tail: [0.03, 0.026, -0.12],
    lift: 0,
    rise: 0,
    hook: 0,
    curl: -0.47,
    bend: -0.045,
  },
}

/** A closed skin around a bending line. `draw` moves it, so nothing is created while the cat is moving. */
function tube(along: number, around: number) {
  const geometry = new T.BufferGeometry(),
    rows = along + 2,
    at = new T.BufferAttribute(new Float32Array(rows * around * 3), 3).setUsage(T.DynamicDrawUsage)
  const faces: number[] = []
  for (let j = 0; j < rows - 1; j++)
    for (let i = 0; i < around; i++) {
      const a = j * around + i,
        b = j * around + ((i + 1) % around)
      faces.push(a, b, a + around, b, b + around, a + around)
    }
  geometry.setAttribute('position', at)
  geometry.setIndex(faces)
  geometry.boundingSphere = new T.Sphere(new T.Vector3(), 1)
  const p = new T.Vector3(),
    ahead = new T.Vector3(),
    side = new T.Vector3(),
    up = new T.Vector3()
  const curve = new T.CatmullRomCurve3([], false, 'centripetal')
  return {
    geometry,
    /** `tall` stretches the section upwards. */
    draw(points: T.Vector3[], radii: number[], tall: number) {
      curve.points = points
      side.set(1, 0, 0)
      for (let j = 0; j < rows; j++) {
        // The first and last rows close the ends.
        const t = Math.min(1, Math.max(0, (j - 0.5) / (along - 1) - 0.5 / (along - 1)))
        curve.getPoint(t, p)
        curve.getTangent(t, ahead)
        // Carried along from row to row, so the skin never twists, whichever way the line turns.
        side.addScaledVector(ahead, -ahead.dot(side)).normalize()
        up.crossVectors(ahead, side)
        const k = t * (radii.length - 1),
          i0 = Math.min(radii.length - 2, Math.floor(k)),
          f = k - i0
        // Both ends are rounded off.
        const end = Math.min(1, Math.min(t, 1 - t) / 0.09 + 0.02)
        const r =
          (radii[i0] + (radii[i0 + 1] - radii[i0]) * f * f * (3 - 2 * f)) *
          (j === 0 || j === rows - 1 ? 0.01 : Math.sqrt(1 - (1 - end) ** 2))
        for (let i = 0; i < around; i++) {
          const a = (i / around) * Math.PI * 2,
            c = Math.cos(a) * r,
            d = Math.sin(a) * r * tall
          at.setXYZ(
            j * around + i,
            p.x + side.x * c + up.x * d,
            p.y + side.y * c + up.y * d,
            p.z + side.z * c + up.z * d,
          )
        }
      }
      at.needsUpdate = true
      geometry.computeVertexNormals()
    },
  }
}

export function cat() {
  const room = new T.Group(),
    coat = fur('#17151e'),
    amber = new T.MeshBasicMaterial({ color: '#ffb52e', toneMapped: false }),
    black = new T.MeshBasicMaterial({ color: '#0a090e' }),
    white = new T.MeshBasicMaterial({ color: '#fff6e0' }),
    dark = new T.MeshBasicMaterial({
      map: paint(64, 64, (c) => {
        const g = c.createRadialGradient(32, 32, 4, 32, 32, 32)
        g.addColorStop(0, '#04050ab3')
        g.addColorStop(1, '#04050a00')
        c.fillStyle = g
        c.fillRect(0, 0, 64, 64)
      }),
      transparent: true,
      depthWrite: false,
    })
  const add = (parent: T.Object3D, g: T.BufferGeometry, at: number[], m: T.Material = coat) => {
    const o = new T.Mesh(g, m)
    o.position.fromArray(at)
    parent.add(o)
    return o
  }
  const ball = (x: number, y: number, z: number, n = 18) =>
    new T.SphereGeometry(1, n, n >> 1).scale(x, y, z)
  const shade = new T.Mesh(new T.PlaneGeometry(0.36, 0.36).rotateX(-Math.PI / 2), dark)
  shade.position.y = 0.008
  shade.scale.z = 1.35
  room.add(shade)

  const head = new T.Group(),
    body = new T.Object3D(),
    tail = new T.Object3D()
  room.add(head)
  // Trunk, neck and four legs share one skin. The tail is a tube of its own, so it can lie against the body.
  const coatOf = skin(18, '#17151e', 0.0135),
    brush = tube(34, 16)
  room.add(coatOf.mesh)
  add(room, brush.geometry, [0, 0, 0])

  // A big, round head with full cheeks and a small muzzle.
  const skull = melt(
    [
      { at: [0, 0.006, -0.004], size: [0.073, 0.063, 0.06] },
      { at: [0.032, -0.019, 0.012], size: [0.042, 0.035, 0.04] },
      { at: [-0.032, -0.019, 0.012], size: [0.042, 0.035, 0.04] },
      { at: [0, -0.024, 0.045], size: [0.021, 0.015, 0.02] },
    ],
    0.009,
  )
  add(head, skull.geometry, [0, 0, 0])
  const pink = new T.MeshBasicMaterial({ color: '#d98a92' }),
    inside = new T.MeshBasicMaterial({ color: '#8a4f62' }),
    line = new T.MeshBasicMaterial({ color: '#a29dbb' }),
    hair = new T.LineBasicMaterial({ color: '#b9bdd0', transparent: true, opacity: 0.6 })
  /** Puts something on the face, turned to lie against it. */
  const stick = (o: T.Object3D, x: number, y: number, up = 0) => {
    const { at, out } = skull.on(x, y)
    o.position.copy(at).addScaledVector(out, up)
    o.lookAt(out.add(o.position))
    head.add(o)
    return o
  }
  // A soft triangle for a nose, and the small w below it.
  const nose = new T.Shape()
  nose.moveTo(-0.0062, 0.0034)
  nose.quadraticCurveTo(0, 0.0052, 0.0062, 0.0034)
  nose.quadraticCurveTo(0.0064, -0.0002, 0, -0.0046)
  nose.quadraticCurveTo(-0.0064, -0.0002, -0.0062, 0.0034)
  stick(
    new T.Mesh(
      new T.ExtrudeGeometry(nose, {
        depth: 0.0015,
        bevelSize: 0.0009,
        bevelThickness: 0.0012,
        bevelSegments: 3,
      }),
      pink,
    ),
    0,
    -0.0175,
  )
  for (const s of [-1, 1]) {
    const lip = new T.Mesh(new T.TorusGeometry(0.0056, 0.0007, 6, 14, Math.PI * 0.8), line)
    stick(lip, s * 0.0056, -0.0258, 0.0004)
    lip.rotateZ(Math.PI * 1.1)
  }
  const whiskers: number[] = []
  const ears: T.Object3D[] = []
  const eyes = [-1, 1].map((s) => {
    // An ear is a rounded triangle with a fold of darker skin inside, rooted well into the head.
    const leaf = (w: number, h: number) => {
      const c = new T.Shape()
      c.moveTo(-w, 0)
      c.bezierCurveTo(-w * 0.95, h * 0.45, -w * 0.42, h * 0.86, -w * 0.14, h * 0.97)
      c.quadraticCurveTo(0, h * 1.03, w * 0.14, h * 0.97)
      c.bezierCurveTo(w * 0.42, h * 0.86, w * 0.95, h * 0.45, w, 0)
      c.closePath()
      return c
    }
    const puff = (g: T.ExtrudeGeometry) => {
      g.computeVertexNormals()
      return g
    }
    const ear = add(
      head,
      puff(
        new T.ExtrudeGeometry(leaf(0.029, 0.062), {
          depth: 0.004,
          bevelSize: 0.004,
          bevelThickness: 0.006,
          bevelSegments: 5,
          curveSegments: 14,
        }),
      ),
      [s * 0.041, 0.037, -0.012],
    )
    ears.push(ear)
    add(ear, new T.ShapeGeometry(leaf(0.0195, 0.045), 14), [0, 0.009, 0.0104], inside)
    const eye = new T.Group()
    stick(eye, s * 0.0315, 0.0055, -0.0012)
    const open = new T.Group()
    eye.add(open)
    add(open, ball(0.0211, 0.0231, 0.0036, 28), [0, 0, 0], black)
    add(open, ball(0.0196, 0.0216, 0.0052, 28), [0, -0.0005, 0.0006], amber)
    add(open, ball(0.0108, 0.0168, 0.0042, 24), [s * -0.0016, 0, 0.0036], black)
    add(open, ball(0.0046, 0.0052, 0.0016, 12), [0.0052, 0.0086, 0.0068], white)
    add(open, ball(0.0021, 0.0023, 0.0012, 10), [-0.0048, -0.0075, 0.0068], white)
    // Shut, an eye is one drawn line: hanging in sleep, arched when pleased.
    const shut = add(
      eye,
      new T.TorusGeometry(0.0155, 0.0014, 8, 22, Math.PI * 0.72),
      [0, 0, 0.003],
      line,
    )
    shut.geometry.rotateZ(Math.PI * 0.14).translate(0, -0.009, 0)
    for (const k of [-1, 0, 1])
      whiskers.push(s * 0.026, -0.022 + k * 0.0045, 0.052, s * 0.094, -0.019 + k * 0.015, 0.034)
    return { open, shut }
  })
  head.add(
    new T.LineSegments(
      new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(whiskers, 3)),
      hair,
    ),
  )
  // A red collar with a small brass tag.
  const collar = new T.Group()
  add(collar, new T.TorusGeometry(0.0445, 0.0062, 12, 40), [0, 0, 0], fur('#b3261f'))
  const tag = add(collar, ball(0.0112, 0.0112, 0.0105, 20), [0, -0.0535, 0.008], fur('#d99a35'))
  room.add(collar)
  const legs = [-1, 1].flatMap((s) =>
    [true, false].map((front) => ({ s, front, phase: (s < 0 ? 0 : 0.5) + (front ? 0.25 : 0) })),
  )
  const hip = new T.Vector3(),
    knee = new T.Vector3(),
    paw = new T.Vector3(),
    toe = new T.Vector3(),
    pole = new T.Vector3(),
    along = new T.Vector3()
  const spine = Array.from({ length: 5 }, () => new T.Vector3()),
    links = Array.from({ length: 8 }, () => new T.Vector3()),
    swing = new T.Object3D()

  // The pose in use is eased towards the current act, so every change of mind is an animation.
  const now: Pose = structuredClone(poses.sleep)
  const mix = (to: Pose, k: number) => {
    for (const key of Object.keys(now) as (keyof Pose)[]) {
      const a = now[key],
        b = to[key]
      if (typeof b === 'number') (now[key] as number) += (b - (a as number)) * k
      else b.forEach((n, i) => ((a as number[])[i] += (n - (a as number[])[i]) * k))
    }
  }
  let stop = 0,
    left = route[0].time!,
    act: Act = 'sleep',
    face = route[0].face!,
    clock = 0,
    happy = 0,
    wary = 0,
    pace = 0,
    gait = 0,
    notice = 0,
    gaze = 0,
    flick = 2,
    ear = 0,
    wink = 3,
    stepped = 0,
    curve = 0
  const guest = new T.Vector3()
  let met = false
  /** Somebody to lead: where to go, how fast, and whom to look at on arrival. */
  let lead: { x: number; z: number; speed: number; watch: T.Vector3 } | undefined
  room.position.set(route[0].at[0], 0.045, route[0].at[1])
  room.rotation.y = face

  return {
    room,
    head,
    /** Puts Thingy somewhere, already on its feet. */
    place(x: number, z: number, facing: number) {
      room.position.set(x, 0, z)
      room.rotation.y = face = facing
      mix(poses.walk, 1)
    },
    /** Walks straight to a spot, sits down there and looks back. The round is forgotten meanwhile. */
    lead(x: number, z: number, speed: number, watch: T.Vector3) {
      lead = { x, z, speed, watch }
    },
    get waiting() {
      return !!lead && act === 'sit'
    },
    /** Attention from a visitor. Thingy stops, sits and looks up at them. */
    meet(eye?: T.Vector3) {
      met = !!eye
      if (eye) guest.copy(eye)
      // Without this a cat met half way would carry on from a stop it never reached.
      else if (act === 'sit' && left <= 0) act = 'walk'
    },
    pet() {
      happy = 3.2
    },
    get asleep() {
      return act === 'sleep' && !met
    },
    /** `passer` is where the visitor's eyes are. Thingy watches whoever comes near. */
    update(dt: number, still: boolean, passer?: T.Vector3) {
      clock += dt
      happy = Math.max(0, happy - dt)
      const p = room.position,
        fromX = p.x,
        fromZ = p.z
      let doing: Act = act
      if (lead) {
        const dx = lead.x - p.x,
          dz = lead.z - p.z,
          d = Math.hypot(dx, dz)
        if (d > 0.02 && !still) {
          const step = Math.min(d, lead.speed * dt)
          p.x += (dx / d) * step
          p.z += (dz / d) * step
          face = Math.atan2(dx, dz)
          act = doing = 'walk'
        } else {
          p.x = lead.x
          p.z = lead.z
          face = Math.atan2(lead.watch.x - p.x, lead.watch.z - p.z)
          act = doing = 'sit'
        }
      } else if (met) {
        doing = 'sit'
        face = Math.atan2(guest.x - p.x, guest.z - p.z)
      } else if (!still) {
        if (left > 0) {
          left -= dt
          if (left <= 0) act = 'walk'
        } else {
          const next = route[(stop + 1) % route.length]
          const dx = next.at[0] - p.x,
            dz = next.at[1] - p.z,
            d = Math.hypot(dx, dz)
          act = doing = 'walk'
          face = Math.atan2(dx, dz)
          // Sets off gently, and slows down before it sits.
          const brake = next.act ? Math.min(1, 0.25 + d * 2.2) : 1
          pace += (brake - pace) * (1 - Math.exp(-dt * 5))
          const step = Math.min(d, 0.44 * pace * dt)
          if (d > 0.001) {
            p.x += (dx / d) * step
            p.z += (dz / d) * step
          }
          if (d <= step + 0.001) {
            stop = (stop + 1) % route.length
            if (next.act) {
              act = next.act
              left = next.time!
              face = next.face!
            }
          }
        }
      }
      // The bed is a little higher than the floor.
      const bed = Math.hypot(p.x - route[0].at[0], p.z - route[0].at[1]) < 0.2 ? 0.045 : 0
      p.y += (bed - p.y) * (still ? 1 : 1 - Math.exp(-dt * 7))
      const turn = Math.atan2(Math.sin(face - room.rotation.y), Math.cos(face - room.rotation.y))
      if (doing !== 'walk') pace = 0
      room.rotation.y += turn * (still ? 1 : 1 - Math.exp(-dt * 5))
      gait +=
        ((doing === 'walk' ? (lead ? 1 : Math.max(0.35, pace)) : 0) - gait) *
        (still ? 1 : 1 - Math.exp(-dt * 9))
      room.rotation.z = still ? 0 : T.MathUtils.clamp(-turn, -1, 1) * 0.07 * gait
      mix(poses[doing], still ? 1 : 1 - Math.exp(-dt * 6))

      const t = still ? 0 : clock
      // Steps are counted by the floor covered, so a planted paw stays where it was put down.
      const went = Math.hypot(p.x - fromX, p.z - fromZ),
        quick = dt > 0 ? went / dt : 0,
        fast = T.MathUtils.clamp(quick - 0.45, 0, 1.2),
        cycle = 0.235 + 0.11 * fast
      stepped = (stepped + went / cycle) % 1
      const round = stepped * Math.PI * 2
      curve += (T.MathUtils.clamp(turn, -1, 1) * gait - curve) * (still ? 1 : 1 - Math.exp(-dt * 6))
      const breath = 1 + 0.02 * Math.sin(t * (doing === 'sleep' ? 1.6 : 2.6))
      body.position.fromArray(now.body)
      // Hips and shoulders rise and fall in turn, and the weight shifts over whichever side is standing.
      body.position.y += gait * 0.0045 * Math.sin(round * 2)
      body.position.x += gait * 0.005 * Math.sin(round)
      body.rotation.x = now.tilt + gait * 0.022 * Math.sin(round * 2 + 1.2)
      head.position.fromArray(now.head)
      // The head stays level while the body works, and leads into a turn.
      head.position.y += gait * 0.003 * Math.sin(round * 2 - 0.9)
      head.position.x += curve * 0.035
      const pleased = Math.min(1, happy)
      wary += ((met || (lead && doing === 'sit') ? 1 : 0) - wary) * (still ? 1 : 1 - Math.exp(-dt * 4))
      // Whoever walks past is followed with the head, as far as a neck goes.
      let side = 0
      if (passer && !still && !met && !lead && doing !== 'sleep') {
        const dx = passer.x - p.x,
          dz = passer.z - p.z
        const angle = Math.atan2(dx, dz) - room.rotation.y
        side = Math.atan2(Math.sin(angle), Math.cos(angle))
        const seen = Math.hypot(dx, dz) < 2.6 && Math.abs(side) < 2 && Math.abs(passer.y - p.y) < 2.2
        notice += ((seen ? 1 : 0) - notice) * (1 - Math.exp(-dt * 3))
      } else notice *= still ? 0 : Math.exp(-dt * 3)
      gaze += (T.MathUtils.clamp(side, -1.05, 1.05) - gaze) * (1 - Math.exp(-dt * 5))
      // Ears never rest, not even asleep.
      flick -= dt
      if (flick < 0) {
        flick = 1.2 + Math.random() * 4
        ear = Math.random() < 0.5 ? 0 : 1
      }
      const twitch = still || flick > 0.24 ? 0 : Math.sin((flick / 0.24) * Math.PI * 4) * 0.28
      ears.forEach((o, i) => {
        const s = i ? 1 : -1
        o.rotation.set(
          -0.1 + (i === ear ? twitch : 0) - 0.12 * pleased,
          s * 0.32,
          s * (-0.36 - 0.2 * pleased - (i === ear ? twitch * 0.5 : 0)),
        )
      })
      head.rotation.set(
        now.nod - 0.42 * wary - 0.2 * notice + gait * 0.025 * Math.sin(round * 2 - 0.5),
        (doing === 'sit' && !met && !lead ? 0.5 * Math.sin(t * 0.45) : 0) * (1 - notice) +
          gaze * notice +
          curve * 0.35 * (1 - notice),
        pleased * 0.28 * Math.sin(t * 2.4) + 0.1 * notice * Math.sin(t * 0.7),
      )
      body.updateMatrix()
      // Rump, hips, waist and chest sit on the back. The neck runs from there into the head.
      for (const [i, z] of [-0.088, -0.045, 0.012, 0.066].entries())
        spine[i].set(now.bend * (1 - (z / 0.08) ** 2), i === 2 ? 0.004 : 0, z).applyMatrix4(body.matrix)
      if (gait > 0.01) {
        // The back snakes from the hips to the shoulders, and bends the way it is going.
        for (let i = 0; i < 4; i++)
          spine[i].x +=
            gait * 0.006 * Math.sin(round - i * 1.1) - curve * 0.016 * Math.cos(i * 0.9 - 1.3)
      }
      spine[4].copy(head.position)
      spine[4].z -= 0.012
      const chest = 0.053 * breath
      coatOf.bone(0, spine[0], spine[1], 0.048, 0.053 * (2 - breath))
      coatOf.bone(1, spine[1], spine[2], 0.053 * (2 - breath), 0.05 * breath)
      coatOf.bone(2, spine[2], spine[3], 0.05 * breath, chest)
      coatOf.bone(3, spine[3], spine[4], 0.043, 0.036)
      along.subVectors(spine[4], spine[3]).normalize()
      collar.position.lerpVectors(spine[3], spine[4], 0.42)
      collar.lookAt(pole.copy(collar.position).add(along).applyMatrix4(room.matrixWorld))
      tag.rotation.z = gait * 0.35 * Math.sin(round * 2) + 0.2 * pleased * Math.sin(t * 9)
      // Blinks come when they like, sometimes in pairs.
      wink -= dt
      if (wink < 0) wink = Math.random() < 0.25 ? 0.28 : 1.8 + Math.random() * 4
      const shut = doing === 'sleep' || happy > 0
      const lids = shut ? 0 : still || wink > 0.14 ? 1 : Math.abs(wink / 0.07 - 1)
      for (const e of eyes) {
        e.open.visible = lids > 0.12
        e.open.scale.y = Math.max(0.1, lids)
        e.shut.visible = !e.open.visible
        e.shut.scale.y = happy > 0 ? 1 : -1
      }
      const stance = 0.62 - 0.14 * Math.min(1, fast)
      legs.forEach((l, i) => {
        const [x, y, z] = l.front ? now.front : now.hind,
          [fx, fy, fz] = l.front ? now.hand : now.foot
        const part = (stepped + l.phase) % 1
        // On the floor the paw travels straight back. In the air it lifts, folds and reaches forward.
        const air = part > stance ? (part - stance) / (1 - stance) : -1
        const reach = air < 0 ? 0.5 - part / stance : -0.5 * Math.cos(air * Math.PI)
        const lift = air < 0 ? 0 : Math.sin(air * Math.PI) ** 1.3
        const bob = gait * 0.004 * Math.sin(round + l.phase * Math.PI * 2)
        const bent = now.bend * 0.6
        hip.set(x * l.s + bent + gait * 0.004 * Math.sin(round), y + bob, z)
        paw.set(
          fx * l.s + bent,
          fy + gait * lift * (l.front ? 0.036 : 0.03),
          fz + gait * reach * cycle * stance,
        )
        // Elbows point back and knees point forward. The joint sits where two bones of this length meet.
        along.subVectors(paw, hip)
        const span = along.length(),
          bone = Math.max(span * 0.506, Math.min(l.front ? 0.066 : 0.07, span * 0.5 + 0.026))
        along.divideScalar(span)
        pole.set(0.25 * l.s, 0.1, l.front ? -1 : 1)
        pole.addScaledVector(along, -pole.dot(along)).normalize()
        knee
          .lerpVectors(hip, paw, 0.5)
          .addScaledVector(pole, Math.sqrt(Math.max(0, bone * bone - (span * span) / 4)))
        const drop = air < 0 ? 0 : gait * 0.9 * Math.sin(Math.min(1, air * 1.5) * Math.PI)
        toe.set(paw.x, paw.y - 0.016 * Math.sin(drop), paw.z + 0.016 * Math.cos(drop))
        const at = 4 + i * 3
        coatOf.bone(at, hip, knee, l.front ? 0.026 : 0.035, l.front ? 0.0185 : 0.024)
        coatOf.bone(at + 1, knee, paw, l.front ? 0.0175 : 0.021, 0.0145)
        coatOf.bone(at + 2, paw, toe, 0.0155, 0.017)
      })
      const sway = happy > 0 ? 0.16 : doing === 'sleep' ? 0.015 : 0.07 + 0.05 * notice
      // It grows out of the rump, wherever that has gone.
      tail.position.fromArray(now.tail).lerp(spine[0], 0.65)
      swing.position.copy(tail.position)
      swing.quaternion.identity()
      swing.rotateX(now.lift)
      links.forEach((p, i) => {
        p.copy(swing.position)
        swing.rotateX(now.rise + (i > 4 ? now.hook : 0))
        // A wave that runs down the tail, strongest at the tip.
        swing.rotateY(now.curl + sway * (i / 4) * Math.sin(t * 1.9 - i * 0.55))
        swing.translateZ(-0.0335)
      })
      // The skin reaches out to meet the tail, so that one grows out of the other.
      coatOf.bone(16, spine[0], links[1], 0.03, 0.017)
      coatOf.bone(17, links[0], links[1], 0.02, 0.0165)
      brush.draw(links, [0.017, 0.0175, 0.0175, 0.0175, 0.0175, 0.018, 0.018, 0.0165], 1)
    },
  }
}
export type Cat = ReturnType<typeof cat>
