import * as T from 'three'
import { education, honours, identity, portfolio, projects } from '../content/portfolio'
import { random } from '../room/model'
import { tones, type Tone } from './tones'

type Draw = (c: CanvasRenderingContext2D) => void
export interface Memory {
  /** Small line above the title. */
  when: string
  title: string
  text: string
  tone: Tone
  /** What the light forms, one after another. */
  shapes: { name?: string; draw: Draw | 'ball' | 'moon' }[]
  /** Seconds before walking on. */
  time: number
}
const S = 400
const stroke = (c: CanvasRenderingContext2D, width = 12) => {
  c.lineWidth = width
  c.stroke()
}
const note: Draw = (c) => {
  for (const [x, y] of [
    [128, 292],
    [262, 262],
  ]) {
    c.beginPath()
    c.ellipse(x, y, 42, 30, -0.35, 0, 7)
    c.fill()
  }
  c.beginPath()
  c.moveTo(165, 284)
  c.lineTo(165, 110)
  c.lineTo(299, 80)
  c.lineTo(299, 254)
  stroke(c, 14)
  c.beginPath()
  c.moveTo(165, 150)
  c.lineTo(299, 120)
  stroke(c, 14)
  // The player's equaliser.
  ;[40, 74, 52, 96, 62, 30].forEach((h, i) => c.fillRect(64 + i * 48, 384 - h * 0.6, 24, h * 0.6))
}
const village: Draw = (c) => {
  for (const [x, y, w, h] of [
    [40, 200, 130, 130],
    [212, 232, 110, 98],
  ]) {
    c.beginPath()
    c.moveTo(x - 16, y)
    c.lineTo(x + w / 2, y - w * 0.56)
    c.lineTo(x + w + 16, y)
    c.closePath()
    stroke(c)
    c.strokeRect(x, y, w, h)
    c.fillRect(x + w * 0.2, y + h * 0.24, w * 0.2, w * 0.2)
    c.fillRect(x + w * 0.58, y + h * 0.46, w * 0.22, h * 0.54)
  }
  c.beginPath()
  c.arc(358, 196, 34, 0, 7)
  stroke(c, 10)
  c.fillRect(353, 230, 10, 100)
  c.fillRect(10, 330, 380, 8)
}
const photos: Draw = (c) => {
  c.save()
  c.translate(200, 200)
  for (const [turn, x] of [
    [-0.2, -56],
    [0.14, 52],
  ]) {
    c.save()
    c.translate(x, 0)
    c.rotate(turn)
    c.clearRect(-92, -112, 184, 224)
    c.lineWidth = 9
    c.strokeRect(-92, -112, 184, 224)
    c.strokeRect(-74, -94, 148, 148)
    c.beginPath()
    c.moveTo(-74, 42)
    c.lineTo(-28, -18)
    c.lineTo(6, 20)
    c.lineTo(34, -8)
    c.lineTo(74, 42)
    c.stroke()
    c.beginPath()
    c.arc(38, -56, 15, 0, 7)
    c.fill()
    c.restore()
  }
  c.restore()
}
const radar: Draw = (c) => {
  for (const r of [52, 108, 166]) {
    c.beginPath()
    c.arc(200, 200, r, 0, 7)
    stroke(c, r === 166 ? 12 : 6)
  }
  c.beginPath()
  c.moveTo(200, 200)
  c.arc(200, 200, 160, -1.15, -0.55)
  c.closePath()
  c.globalAlpha = 0.5
  c.fill()
  c.globalAlpha = 1
  for (const [x, y] of [
    [272, 130],
    [126, 246],
    [236, 300],
    [110, 142],
  ]) {
    c.beginPath()
    c.arc(x, y, 12, 0, 7)
    c.fill()
  }
}
const shield: Draw = (c) => {
  c.beginPath()
  c.moveTo(200, 28)
  c.quadraticCurveTo(268, 82, 344, 82)
  c.quadraticCurveTo(352, 290, 200, 374)
  c.quadraticCurveTo(48, 290, 56, 82)
  c.quadraticCurveTo(132, 82, 200, 28)
  c.closePath()
  stroke(c, 14)
  c.beginPath()
  c.arc(200, 176, 38, 0, 7)
  c.fill()
  c.beginPath()
  c.moveTo(184, 196)
  c.lineTo(216, 196)
  c.lineTo(230, 280)
  c.lineTo(170, 280)
  c.fill()
  c.font = '700 26px ui-monospace, monospace'
  c.globalAlpha = 0.6
  c.fillText('01', 92, 140)
  c.fillText('10', 276, 140)
  c.fillText('11', 104, 232)
  c.fillText('00', 264, 232)
}

/** What the card remembers. Every fact comes from the portfolio, so the two cannot disagree. */
export const memories: Memory[] = [
  {
    when: `Until ${education[1].date}`,
    title: education[1].school,
    text: `${honours[0][2]}. NCC cadet. First in school in Class XII. Yes, all three.`,
    tone: 'story',
    shapes: [{ draw: 'ball' }],
    time: 5.6,
  },
  {
    when: `${education[0].date.slice(0, 4)}, ${portfolio.place}`,
    title: identity.field,
    text: 'I break things on purpose, then write down how.',
    tone: 'work',
    shapes: [{ draw: shield }],
    time: 5.4,
  },
  {
    when: 'In between',
    title: 'Four projects, so far',
    text: 'A music player, a village, a photo album and a trap.',
    tone: 'play',
    shapes: [note, village, photos, radar].map((draw, i) => ({ name: projects[i].name, draw })),
    time: 8.8,
  },
  {
    when: `${portfolio.time} AM`,
    title: 'The fifth one is a room',
    text: 'You’re standing outside it.',
    tone: 'story',
    shapes: [{ draw: 'moon' }],
    time: 4.6,
  },
]

/** Points spread over whatever a drawing covers, with a little depth, in a space about one unit across. */
function trace(draw: Draw, count: number, next: () => number) {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = S
  const c = canvas.getContext('2d', { willReadFrequently: true })!
  c.fillStyle = c.strokeStyle = '#fff'
  c.lineJoin = c.lineCap = 'round'
  draw(c)
  const { data } = c.getImageData(0, 0, S, S)
  const lit: number[] = []
  for (let i = 3; i < data.length; i += 4) if (data[i] > 255 * next() + 1) lit.push(i >> 2)
  const out = new Float32Array(count * 3)
  for (let i = 0; i < count; i++) {
    const p = lit[Math.floor(next() * lit.length)] ?? 0
    out[i * 3] = ((p % S) + next()) / S - 0.5
    out[i * 3 + 1] = 0.5 - (Math.floor(p / S) + next()) / S
    out[i * 3 + 2] = (next() - 0.5) * 0.07
  }
  return out
}
function ball(count: number, next: () => number) {
  const out = new Float32Array(count * 3),
    v = new T.Vector3(),
    tip = new T.Vector3(0.5, 0.5, 1).normalize()
  for (let i = 0; i < count; i++) {
    const a = next() * Math.PI * 2,
      kind = next()
    // Two straight seams, two curved ones, and a thin skin between them.
    if (kind < 0.2) v.set(0, Math.cos(a), Math.sin(a))
    else if (kind < 0.4) v.set(Math.cos(a), 0, Math.sin(a))
    else if (kind < 0.7) {
      const side = next() < 0.5 ? -1 : 1
      v.set(side * 0.64, Math.sin(a) * 0.768, Math.cos(a) * 0.768)
    } else {
      const y = next() * 2 - 1,
        r = Math.sqrt(1 - y * y)
      v.set(Math.cos(a) * r, y, Math.sin(a) * r)
    }
    v.multiplyScalar(0.43 + next() * 0.008).applyAxisAngle(tip, 0.5)
    v.toArray(out, i * 3)
  }
  return out
}
function moon(count: number, next: () => number) {
  const out = new Float32Array(count * 3)
  for (let i = 0; i < count;) {
    const a = next() * Math.PI * 2,
      r = Math.sqrt(next()) * 0.4,
      x = Math.cos(a) * r,
      y = Math.sin(a) * r
    // A crescent, and a few stars around it.
    if (i % 12 === 0) {
      out.set([(next() - 0.5) * 1.9, (next() - 0.35) * 1.1, (next() - 0.5) * 0.8], i * 3)
      i++
    } else if (Math.hypot(x - 0.15, y - 0.09) > 0.34) {
      out.set([x, y, Math.sqrt(0.161 - r * r) * 0.5 * (next() < 0.5 ? -1 : 1)], i * 3)
      i++
    }
  }
  return out
}

/** A cloud of light that flies from one shape to the next. */
export function memory(count: number) {
  const next = random(217)
  const from = new T.BufferAttribute(new Float32Array(count * 3), 3),
    to = new T.BufferAttribute(new Float32Array(count * 3), 3),
    seed = new T.BufferAttribute(Float32Array.from({ length: count }, next), 1)
  const geometry = new T.BufferGeometry()
  geometry.setAttribute('position', to)
  geometry.setAttribute('from', from)
  geometry.setAttribute('seed', seed)
  const u = {
    k: { value: 1 },
    time: { value: 0 },
    scale: { value: 1 },
    alpha: { value: 0 },
    tint: { value: new T.Color() },
    pale: { value: new T.Color() },
  }
  const material = new T.ShaderMaterial({
    uniforms: u,
    transparent: true,
    depthWrite: false,
    blending: T.AdditiveBlending,
    vertexShader: `attribute vec3 from;attribute float seed;uniform float k,time,scale;varying float L,A;
void main(){
 // Each grain leaves at its own moment and swings around the line it travels on.
 float t=clamp(k*1.7-seed*.7,0.,1.);t=t*t*(3.-2.*t);
 float air=sin(t*3.14159);
 vec3 p=mix(from,position,t);
 float a=seed*40.+time*.9+t*5.;
 p+=air*vec3(cos(a),sin(a*1.3),sin(a))*(.16+.34*fract(seed*7.));
 p+=.006*vec3(sin(time*1.7+seed*60.),cos(time*1.3+seed*90.),sin(time+seed*30.));
 vec4 v=modelViewMatrix*vec4(p,1.);
 L=fract(seed*13.);A=.55+.45*sin(time*2.3+seed*80.);
 gl_PointSize=scale*(.0085+.0095*L*L+.004*air)/max(.12,-v.z);
 gl_Position=projectionMatrix*v;}`,
    fragmentShader: `uniform vec3 tint,pale;uniform float alpha;varying float L,A;
void main(){float d=length(gl_PointCoord-.5);float s=smoothstep(.5,.0,d);
 gl_FragColor=vec4(mix(tint,pale,L*L*.8),s*s*alpha*A);}`,
  })
  const points = new T.Points(geometry, material)
  points.frustumCulled = false
  const made = new Map<unknown, Float32Array>()
  const shape = (draw: Memory['shapes'][number]['draw']) => {
    let p = made.get(draw)
    if (!p) {
      p =
        draw === 'ball'
          ? ball(count, next)
          : draw === 'moon'
            ? moon(count, next)
            : trace(draw, count, next)
      made.set(draw, p)
    }
    return p
  }
  const colour = (c: T.Color, tone: Tone) => c.setStyle(tones[tone].accent, T.LinearSRGBColorSpace)
  const goal = colour(new T.Color(), 'story')
  u.tint.value.copy(goal)
  u.pale.value.setStyle('#fff3dc', T.LinearSRGBColorSpace)
  let speed = 0.6,
    shown = 0
  /** Where every grain is now becomes the start of its next flight. */
  const depart = () => {
    const a = from.array as Float32Array,
      b = to.array as Float32Array
    for (let i = 0; i < count; i++) {
      let t = Math.min(1, Math.max(0, u.k.value * 1.7 - seed.array[i] * 0.7))
      t = t * t * (3 - 2 * t)
      for (let j = i * 3; j < i * 3 + 3; j++) a[j] += (b[j] - a[j]) * t
    }
    from.needsUpdate = to.needsUpdate = true
    u.k.value = 0
  }
  return {
    points,
    /** All of it starts from one place, such as the card. */
    gather(p: T.Vector3) {
      for (const a of [from, to])
        for (let i = 0; i < count; i++)
          a.setXYZ(
            i,
            p.x + (next() - 0.5) * 0.18,
            p.y + (next() - 0.5) * 0.11,
            p.z + (next() - 0.5) * 0.01,
          )
      from.needsUpdate = to.needsUpdate = true
      u.k.value = 1
    },
    form(
      draw: Memory['shapes'][number]['draw'],
      at: T.Vector3,
      size: number,
      tone: Tone,
      seconds = 1.6,
    ) {
      depart()
      const p = shape(draw),
        b = to.array as Float32Array
      for (let i = 0; i < count; i++) {
        b[i * 3] = at.x + p[i * 3] * size
        b[i * 3 + 1] = at.y + p[i * 3 + 1] * size
        b[i * 3 + 2] = at.z + p[i * 3 + 2] * size
      }
      colour(goal, tone)
      speed = 1 / seconds
      shown = 1
    },
    /** A ring that closes in on a point, used for the lock. */
    pour(at: T.Vector3, radius: number, seconds: number) {
      depart()
      for (let i = 0; i < count; i++) {
        const a = next() * Math.PI * 2,
          r = radius * (0.9 + 0.2 * next())
        to.setXYZ(i, at.x + Math.cos(a) * r, at.y + Math.sin(a) * r, at.z + 0.04 * next())
      }
      speed = 1 / seconds
    },
    fade: () => (shown = 0),
    update(dt: number, still: boolean, height: number, fov: number) {
      u.k.value = still ? 1 : Math.min(1, u.k.value + dt * speed)
      u.time.value += still ? 0 : dt
      const ease = still ? 1 : 1 - Math.exp(-dt * 3)
      u.alpha.value += (shown * 0.85 - u.alpha.value) * ease
      u.tint.value.lerp(goal, ease)
      points.visible = u.alpha.value > 0.01
      // Keeps a grain the same size in the room whatever the screen.
      u.scale.value = height / (2 * Math.tan(T.MathUtils.degToRad(fov / 2)))
    },
  }
}
