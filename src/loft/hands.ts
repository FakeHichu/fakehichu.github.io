import * as T from 'three'
import { paint, panel, flat } from '../room/model'
import { front } from './hallway'
import { extras, placements } from './layout'
import { bounce, sip, sips } from './brew'
import type { View } from './explorer'
import { Spring } from './spring'

export const cars = ['supra', 'hilux', 'crown', 'w124'] as const
export type Car = (typeof cars)[number]
/** Live settings a visitor can change from a card. */
export interface Live {
  /** Desk lamp brightness, from 0 to 1. */
  dim: number
  car?: Car
  /** The cyberdeck's last line, repeated on the little screen of the model. */
  echo: string
  /** The coffee cup is off the machine. */
  cup: boolean
  /** Sips left in it. */
  sips: number
}
export const calm: Live = { dim: 1, echo: '0217 // awake', cup: false, sips: 0 }

interface Grip {
  /** The side that should face the visitor, before its own turn on the table is undone. */
  front: [number, number, number]
  yaw?: number
  /** How far it may be turned away from that side. Things that lie flat have nothing to show underneath. */
  free?: number
  /** Extra light in the hand. Dark paint needs more of it. */
  glow?: number
  /** Held this many times further away than would fill the picture. */
  far?: number
}
const grips: Record<string, Grip> = {
  'id-card': { front: [0, 1, 0], yaw: 14, free: 0.8 },
  phone: { front: [0, 1, 0], yaw: 12, free: 0.8 },
  journal: { front: [0, 1, 0], yaw: 8, free: 0.8 },
  deck: { front: [0, 1, 0.55], yaw: -12, free: 0.9 },
  clock: { front: [0, 0.25, 1], free: 2.4 },
  medal: { front: [0, 0.1, -1], free: 1.2 },
  lucky: { front: [0, 0.15, -1] },
  cup: { front: [0, 0.5, -1], free: 1.1, far: 1.75 },
  ball: { front: [-1, 0.1, 0], far: 1.3 },
  supra: { front: [-1, 0.22, 0] },
  hilux: { front: [-1, 0.22, 0], glow: 0.55 },
  crown: { front: [-1, 0.22, 0], glow: 0.5 },
  w124: { front: [-1, 0.22, 0], glow: 0.55 },
}
const models: Record<string, string> = { 'id-card': 'card' }
/** What ends up in the visitor's hand when they look at something. */
export const held = (id: string | null, car?: Car, cup?: boolean) =>
  id === 'cars'
    ? car
    : id === 'coffee'
      ? cup
        ? 'cup'
        : undefined
      : id && Object.hasOwn(grips, id)
        ? id
        : undefined

const lock = () =>
  paint(384, 792, (c) => {
    const g = c.createLinearGradient(0, 0, 200, 792)
    g.addColorStop(0, '#18243c')
    g.addColorStop(0.6, '#33405f')
    g.addColorStop(1, '#a8672c')
    c.fillStyle = g
    c.fillRect(0, 0, 384, 792)
    c.fillStyle = '#fbf3e4'
    c.beginPath()
    c.arc(292, 420, 34, 0, 7)
    c.fill()
    c.fillStyle = '#10172a'
    for (let i = 0, x = 0; x < 384; i++) {
      const w = 26 + ((i * 37) % 31),
        h = 70 + ((i * 53) % 120)
      c.fillRect(x, 792 - h, w, h)
      x += w
    }
    c.fillStyle = '#f4b86d'
    for (let i = 0; i < 22; i++) c.fillRect((i * 67) % 372, 700 + ((i * 29) % 80), 5, 7)
    c.fillStyle = '#fbf3e4'
    c.textAlign = 'center'
    c.font = '900 128px "Doto Variable", monospace'
    c.fillText('02:17', 192, 210)
    c.font = '600 25px "Manrope Variable", sans-serif'
    c.fillText('No new notifications', 192, 262)
  })

/** The pieces a visitor can pick up. Each hangs from a pivot at its middle, so it lifts and turns about itself. */
export function hands(
  room: T.Object3D,
  pieces: Map<string, T.Object3D>,
  gains: Map<string, { value: number }>,
) {
  const spot = (id: string) => [...placements, ...extras].find((p) => p.id === id)!.at
  const box = new T.Box3(),
    size = new T.Vector3()
  const grabbed = Object.entries(grips).map(([id, grip]) => {
    const node = pieces.get(models[id] ?? id)!
    box.setFromObject(node)
    const pivot = new T.Group()
    box.getCenter(pivot.position)
    box.getSize(size)
    room.add(pivot)
    pivot.attach(node)
    return {
      id,
      pivot,
      free: grip.free ?? Infinity,
      rest: pivot.position.clone(),
      face: new T.Quaternion(),
      size: size.clone(),
      gain: gains.get(models[id] ?? id)!,
      k: new Spring(0, 62, 10.5),
      /** Where it is held, remembered so it can find its way back. */
      at: pivot.position.clone(),
      turn: new T.Quaternion(),
    }
  })
  const find = (id: string) => grabbed.find((g) => g.id === id)!
  for (const g of grabbed) {
    const grip = grips[g.id]
    // Turns the front towards the visitor with its top upwards. The journal is read from the other side of its table.
    const [x, y, z] = grip.front
    const front = new T.Vector3(x, y, z).normalize()
    const turn = new T.Quaternion()
    const up = new T.Vector3(0, 1, 0)
    if (x) turn.setFromAxisAngle(up, Math.PI / 2)
    else if (z < 0 || g.id === 'journal') turn.setFromAxisAngle(up, Math.PI)
    const tip = new T.Quaternion().setFromUnitVectors(
      front.applyQuaternion(turn),
      new T.Vector3(0, 0, 1),
    )
    const level = new T.Quaternion().setFromAxisAngle(up, -T.MathUtils.degToRad(grip.yaw ?? 0))
    g.face.copy(tip).multiply(turn).multiply(level)
  }

  /** A picture fixed to a piece, placed in loft coordinates as the piece lies at rest. */
  const stick = (
    id: string,
    tex: T.Texture,
    offset: [number, number, number],
    w: number,
    h: number,
    up = false,
  ) => {
    const g = find(id),
      at = spot(id),
      frame = new T.Group()
    frame.position.set(...at)
    frame.rotation.y = T.MathUtils.degToRad(grips[id].yaw ?? 0)
    room.add(frame)
    const p = panel(frame, tex, offset, w, h, up ? flat : undefined)
    frame.updateMatrixWorld(true)
    g.pivot.attach(p)
    room.remove(frame)
    return p
  }
  const time = (text: string) =>
    paint(512, 188, (c) => {
      c.fillStyle = '#101116'
      c.fillRect(0, 0, 512, 188)
      c.fillStyle = '#ffb45e'
      c.font = '900 168px "Doto Variable", monospace'
      c.textAlign = 'center'
      c.textBaseline = 'middle'
      c.fillText(text, 256, 102)
    })
  const clock = ['2:17', '02:17'].map((text) =>
    stick('clock', time(text), [0, 0.065, 0.0512], 0.19, 0.07),
  )
  stick('id-card', front(), [0, 0.0037, 0], 0.106, 0.0675, true)
  stick('phone', lock(), [0, 0.0098, 0], 0.0705, 0.1505, true)
  const glass = document.createElement('canvas')
  glass.width = 736
  glass.height = 136
  const shown = new T.CanvasTexture(glass)
  shown.colorSpace = T.SRGBColorSpace
  stick('deck', shown, [-0.05, 0.06, -0.0368], 0.18, 0.0345)
  let echo = ''
  const say = (text: string) => {
    if (text === echo) return
    echo = text
    const c = glass.getContext('2d')!
    c.fillStyle = '#120c06'
    c.fillRect(0, 0, 736, 136)
    c.fillStyle = '#ffa63d'
    c.font = '700 44px ui-monospace, monospace'
    c.textBaseline = 'middle'
    c.fillText(text.length > 25 ? text.slice(0, 24) + '…' : text, 28, 44)
    c.fillText('> _', 28, 98)
    // Dot-matrix gaps.
    c.fillStyle = '#120c0677'
    for (let x = 0; x < 736; x += 5) c.fillRect(x, 0, 1, 136)
    for (let y = 0; y < 136; y += 5) c.fillRect(0, y, 736, 1)
    shown.needsUpdate = true
  }
  say(calm.echo)

  // The lucky cat waves from the shoulder.
  const paw = new T.Group(),
    [lx, ly, lz] = spot('lucky')
  paw.position.set(lx - 0.062, ly + 0.1, lz - 0.008)
  room.add(paw)
  paw.updateMatrixWorld()
  paw.attach(pieces.get('paw')!)
  find('lucky').pivot.attach(paw)

  // The cup gets an inside and a surface of coffee that can rise and sink.
  const mug = find('cup'),
    foot = spot('coffee')[1] + 0.057
  const bowl = new T.LatheGeometry(
    [
      [0, 0.005],
      [0.022, 0.005],
      [0.0315, 0.014],
      [0.0347, 0.05],
    ].map(([x, y]) => new T.Vector2(x, y)),
    36,
  )
  const depth = bowl.getAttribute('position')
  bowl.setAttribute(
    'color',
    new T.Float32BufferAttribute(
      Array.from({ length: depth.count }, (_, i) => {
        const k = 0.35 + 13 * depth.getY(i)
        return [0.42 * k, 0.19 * k, 0.08 * k]
      }).flat(),
      3,
    ),
  )
  const inside = new T.Mesh(
    bowl,
    new T.MeshBasicMaterial({ vertexColors: true, side: T.DoubleSide, toneMapped: false }),
  )
  inside.position.set(spot('coffee')[0], foot, spot('coffee')[2] - 0.05)
  const coffee = new T.Mesh(
    new T.CircleGeometry(1, 36).rotateX(-Math.PI / 2),
    new T.MeshBasicMaterial({
      map: paint(128, 128, (c) => {
        const g = c.createRadialGradient(64, 64, 20, 64, 64, 64)
        g.addColorStop(0, '#4a2410')
        g.addColorStop(0.72, '#5d3014')
        g.addColorStop(0.9, '#b87a3e')
        g.addColorStop(1, '#8a5226')
        c.fillStyle = g
        c.fillRect(0, 0, 128, 128)
      }),
      toneMapped: false,
    }),
  )
  coffee.position.copy(inside.position)
  room.add(inside, coffee)
  room.updateMatrixWorld(true)
  mug.pivot.attach(inside)
  mug.pivot.attach(coffee)
  const base = coffee.position.y
  let level = 0,
    goal = 0,
    drinking = 9,
    dribbling = 99,
    whirling = 0
  const ball = find('ball')

  const look = new T.Object3D(),
    own = new T.Quaternion(),
    lips = new T.Vector3(),
    euler = new T.Euler(0, 0, 0, 'XYZ')
  let now: string | undefined,
    yaw = 0,
    pitch = 0,
    push = 0,
    twirl = 0,
    beat = 0
  const tilt = new Spring(0, 70, 9),
    shake = new Spring(0, 420, 9)
  return {
    clock,
    paw,
    say(text: string) {
      if (text !== echo && now === 'deck') shake.speed += 1.1
      say(text)
    },
    /** The cup, for whatever rises out of it, and how full it is. */
    mug: mug.pivot,
    get level() {
      return level
    },
    /** Sets how full the cup should be, from 0 to 1. */
    fill(k: number, now = false) {
      goal = k
      if (now) level = k
    },
    /** Up to the mouth, a tilt, and back down with less in it. */
    sip: () => void (drinking = 0),
    dribble: () => void (dribbling = 0),
    whirl: () => void (whirling = 1),
    /** A small knock, for something that was just used. */
    nudge: (force = 1.6) => void (shake.speed += force),
    get holding() {
      return now
    },
    spin(dx: number, dy: number) {
      const g = grabbed.find((g) => g.id === now)
      // Past its limit it gives a little, then comes back.
      const past = !!g && Math.abs(yaw) > g.free && Math.sign(dx) === Math.sign(yaw)
      push = past ? 0 : dx * 0.5
      yaw += past ? dx * 0.3 : dx
      pitch = T.MathUtils.clamp(pitch + dy, -0.7, 0.7)
    },
    update(
      id: string | undefined,
      view: View | undefined,
      camera: T.PerspectiveCamera,
      dt: number,
      still: boolean,
    ) {
      if (id && id !== now) {
        yaw = pitch = push = beat = 0
        // It comes round to face the visitor as it is picked up.
        twirl = Math.min(1.5, find(id).free * 0.7)
      }
      now = id
      beat += dt
      yaw += push * Math.min(2, dt * 60)
      push *= Math.exp(-dt * 6)
      twirl = still ? 0 : twirl * Math.exp(-dt * 3.4)
      dribbling += dt
      whirling = still ? 0 : whirling * Math.exp(-dt * 0.9)
      if (now === 'ball') yaw += whirling * dt * 19
      const before = drinking
      drinking += dt
      if (before < sip.up && drinking >= sip.up) goal = Math.max(0, goal - 1 / sips)
      level += (goal - level) * (still ? 1 : 1 - Math.exp(-dt * 3.5))
      coffee.visible = level > 0.02
      coffee.position.y = base + 0.009 + 0.041 * level
      coffee.scale.setScalar(0.0265 + 0.008 * Math.sqrt(level))
      const ease = (t: number) => T.MathUtils.smootherstep(t, 0, 1)
      const drink =
        still || drinking > sip.end
          ? 0
          : ease(drinking / sip.up) * (1 - ease((drinking - sip.hold) / (sip.end - sip.hold)))
      tilt.to(T.MathUtils.clamp(push * -1.6, -0.3, 0.3), dt, still)
      shake.to(0, dt, still)
      for (const g of grabbed) {
        const mine = g.id === id && !!view
        const k = g.k.to(mine ? 1 : 0, dt, still)
        if (!mine && k <= 0) {
          // It meets the table, and a fast one knocks once before it lies still.
          g.k.value = 0
          g.k.speed = g.k.speed < -0.9 ? g.k.speed * -0.22 : 0
        }
        g.gain.value = 1 + (grips[g.id].glow ?? 0.3) * T.MathUtils.clamp(k, 0, 1)
        if (!mine && !g.k.value) {
          g.pivot.position.copy(g.rest)
          g.pivot.quaternion.identity()
          continue
        }
        if (mine) {
          yaw += (T.MathUtils.clamp(yaw, -g.free, g.free) - yaw) * (still ? 1 : 1 - Math.exp(-dt * 9))
          look.position.copy(view.eye)
          look.lookAt(view.aim)
          look.rotateY(Math.PI)
          // As close as it can be while still fitting in the part of the picture the card leaves free.
          const tall = Math.tan(T.MathUtils.degToRad(camera.fov / 2)),
            side = camera.aspect > 1.05
          const standing = g.size.y > Math.max(g.size.x, g.size.z) * 0.6 || g.id === 'deck'
          const w = (cars as readonly string[]).includes(g.id) ? g.size.z : g.size.x
          const h = standing ? g.size.y : g.size.z
          const room = side ? [0.5, 0.62] : [0.84, 0.36]
          const need =
            (grips[g.id].far ?? 1) *
              Math.max(w / (room[0] * 2 * tall * camera.aspect), h / (room[1] * 2 * tall), 0.16) +
            g.size.x * 0.25
          // Never so far that it would sink back into the table.
          const away = Math.min(need, view.eye.distanceTo(g.rest) * 0.72)
          g.at.set(0, 0, -1).applyQuaternion(look.quaternion).multiplyScalar(away).add(view.eye)
          const sway = still ? 0 : 1
          euler.set(
            pitch + sway * (0.03 * Math.sin(beat * 0.9) + 0.012 * Math.sin(beat * 2.3)),
            yaw - twirl + sway * (0.13 * Math.sin(beat * 0.8) + 0.03 * Math.sin(beat * 1.9)),
            tilt.value + shake.value + sway * 0.012 * Math.sin(beat * 1.1),
          )
          const beats = dribbling / bounce.time
          g.pivot.scale.setScalar(1)
          if (g === ball && !still && beats < bounce.count) {
            // Down in front of the bench, fast at the floor and slow at the hand, a little flatter as it hits.
            const u = Math.abs(2 * (beats % 1) - 1),
              flat = 0.16 * Math.exp(-((u / 0.13) ** 2)),
              near = Math.min(1, beats * 2.5, (bounce.count - beats) * 2.5)
            lips.set(g.rest.x - 0.46, 0, g.rest.z)
            lips.y = g.size.y * 0.5 * (1 - flat) + 0.5 * (1 - (1 - u) ** 2)
            g.at.lerp(lips, T.MathUtils.smootherstep(near, 0, 1))
            g.pivot.scale.set(1 + flat * 0.45, 1 - flat, 1 + flat * 0.45)
            euler.set(0, yaw, 0)
          }
          if (g === mug && drink) {
            // To just below the eyes, tipping further the less there is left.
            lips.set(0, -0.06, -0.125).applyQuaternion(camera.quaternion).add(camera.position)
            g.at.lerp(lips, drink)
            euler.x += drink * (0.55 + 0.55 * (1 - level))
            euler.y *= 1 - drink
          }
          g.turn.copy(look.quaternion).multiply(own.setFromEuler(euler)).multiply(g.face)
          g.at.y += sway * Math.sin(beat * 1.3) * 0.0022
        }
        const t = Math.max(0, g.k.value)
        // Up off the table first, then towards the visitor.
        g.pivot.position.lerpVectors(g.rest, g.at, t)
        g.pivot.position.y += still ? 0 : 0.045 * Math.sin(Math.PI * Math.min(1, t)) * (1 - t * 0.4)
        g.pivot.quaternion.identity().slerp(g.turn, Math.min(1, t))
      }
      return grabbed.reduce((k, g) => Math.max(k, Math.min(1, g.k.value)), 0)
    },
  }
}
export type Hands = ReturnType<typeof hands>
