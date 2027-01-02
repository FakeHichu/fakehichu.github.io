import * as T from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js'
import { education, identity } from '../content/portfolio'
import { paint } from '../room/model'
import { asset } from '../ui/Portfolio'
import { cat } from './cat'
import { memories, memory } from './memories'

/** Where the visitor stands: at the far end, at each memory, and at the door. Lanterns in art/hall.py match. */
export const stops = { start: 12.4, memories: [10.5, 8.1, 5.7, 3.9], door: 2.6 }
const size = { w: 0.2, h: 0.126 }
const ease = (t: number) => t * t * (3 - 2 * t)
const clamp = (t: number) => Math.min(1, Math.max(0, t))

/** Breaks text to a width. Canvas has no wrapping of its own. */
function wrap(c: CanvasRenderingContext2D, text: string, width: number) {
  const rows = ['']
  for (const word of text.split(' ')) {
    const longer = (rows[rows.length - 1] + ' ' + word).trim()
    if (rows[rows.length - 1] && c.measureText(longer).width > width) rows.push(word)
    else rows[rows.length - 1] = longer
  }
  return rows
}
const W = 1280,
  H = 806
function ground(c: CanvasRenderingContext2D) {
  const g = c.createLinearGradient(0, 0, W, H)
  g.addColorStop(0, '#20294a')
  g.addColorStop(0.55, '#151b33')
  g.addColorStop(1, '#2b2035')
  c.fillStyle = g
  c.fillRect(0, 0, W, H)
}
/** The card says only what the portfolio already says. It is a loft pass, not a copy of a real college card. */
export function front() {
  return paint(W, H, (c) => {
    const sans = '"Manrope Variable", sans-serif',
      dots = '"Doto Variable", monospace'
    ground(c)
    c.fillStyle = '#ffda99'
    c.fillRect(0, 0, W, 12)
    c.font = '700 30px ' + sans
    c.letterSpacing = '6px'
    c.fillText('LOFT 0217 · RESIDENT', 72, 92)
    c.letterSpacing = '0px'
    // Where a photo would be: the night the portfolio is named after.
    c.save()
    c.beginPath()
    c.roundRect(72, 140, 292, 372, 28)
    c.clip()
    const sky = c.createLinearGradient(0, 140, 0, 512)
    sky.addColorStop(0, '#1d2c5c')
    sky.addColorStop(1, '#5b4a6e')
    c.fillStyle = sky
    c.fillRect(72, 140, 292, 372)
    c.fillStyle = '#fff0cf'
    c.beginPath()
    c.arc(276, 226, 42, 0, 7)
    c.fill()
    c.fillStyle = '#0b0e1c'
    c.fillRect(72, 468, 292, 44)
    // Thingy on the ledge.
    c.beginPath()
    c.ellipse(190, 430, 46, 62, 0, 0, 7)
    c.ellipse(190, 352, 38, 34, 0, 0, 7)
    c.fill()
    c.beginPath()
    c.moveTo(156, 340)
    c.lineTo(160, 290)
    c.lineTo(188, 324)
    c.lineTo(192, 324)
    c.lineTo(220, 290)
    c.lineTo(224, 340)
    c.fill()
    c.strokeStyle = '#0b0e1c'
    c.lineWidth = 15
    c.lineCap = 'round'
    c.beginPath()
    c.moveTo(228, 466)
    c.quadraticCurveTo(302, 470, 296, 404)
    c.stroke()
    c.restore()
    c.fillStyle = '#fff4dd'
    c.font = '900 84px ' + dots
    c.fillText(identity.fullName, 416, 216)
    c.fillStyle = '#ffda99'
    c.font = '900 52px ' + dots
    c.fillText('aka ' + identity.name, 416, 284)
    let y = 356
    const row = (label: string, text: string) => {
      c.fillStyle = '#a9b6d8'
      c.font = '600 24px ' + sans
      c.fillText(label, 416, y)
      c.fillStyle = '#fff4dd'
      c.font = '600 34px ' + sans
      for (const line of wrap(c, text, 790)) c.fillText(line, 416, (y += 44))
      y += 54
    }
    row('Field', identity.field)
    row('Studies at', education[0].school)
    row('Based in', identity.location)
    // A barcode that is only decoration.
    c.fillStyle = '#ffffffb3'
    for (let x = 72, i = 0; x < 360; i++) {
      const w = [3, 7, 4, 10, 3, 5, 8][(i * 5) % 7]
      c.fillRect(x, 580, w, 92)
      x += w + [5, 4, 9, 5][i % 4]
    }
    c.fillStyle = '#a9b6d8'
    c.font = '600 24px ' + sans
    c.fillText('0217', 72, 714)
  })
}
function back() {
  return paint(W / 2, H / 2, (c) => {
    c.scale(0.5, 0.5)
    ground(c)
    c.fillStyle = '#080a14'
    c.fillRect(0, 90, W, 130)
    c.fillStyle = '#ffda99'
    c.textAlign = 'center'
    c.font = '900 190px "Doto Variable", monospace'
    c.fillText('02:17 AM', W / 2, 500)
  })
}
function plate(w: number, h: number, r: number) {
  const s = new T.Shape()
  s.moveTo(-w / 2 + r, -h / 2)
  s.lineTo(w / 2 - r, -h / 2).quadraticCurveTo(w / 2, -h / 2, w / 2, -h / 2 + r)
  s.lineTo(w / 2, h / 2 - r).quadraticCurveTo(w / 2, h / 2, w / 2 - r, h / 2)
  s.lineTo(-w / 2 + r, h / 2).quadraticCurveTo(-w / 2, h / 2, -w / 2, h / 2 - r)
  s.lineTo(-w / 2, -h / 2 + r).quadraticCurveTo(-w / 2, -h / 2, -w / 2 + r, -h / 2)
  const g = new T.ShapeGeometry(s, 6)
  const p = g.getAttribute('position'),
    uv = g.getAttribute('uv')
  for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / w + 0.5, p.getY(i) / h + 0.5)
  return g
}

/** The hallway keeps its lanterns in one baked picture. Those the visitor has not reached yet are held down in the shader. */
function corridor(
  base: T.Texture,
  spill: T.Texture | undefined,
  power: { value: number },
  reach: { value: number },
) {
  for (const t of [base, spill]) {
    if (!t) continue
    t.colorSpace = T.NoColorSpace
    t.flipY = false
    t.needsUpdate = true
  }
  return new T.ShaderMaterial({
    uniforms: {
      base: { value: base },
      spill: { value: spill ?? null },
      power: spill ? power : { value: 0 },
      reach,
      time: { value: 0 },
    },
    vertexShader: `varying vec2 U;varying float Z;void main(){U=uv;vec4 w=modelMatrix*vec4(position,1.);Z=w.z;gl_Position=projectionMatrix*viewMatrix*w;}`,
    fragmentShader: `uniform sampler2D base,spill;uniform float power,reach,time;varying vec2 U;varying float Z;
void main(){
 vec3 c=texture2D(base,U).rgb;
 float on=smoothstep(reach-.7,reach+.7,Z);
 // A lantern stutters as it catches, and each stretch of the hall has one of its own.
 float edge=on*(1.-on)*4.;
 on*=1.-.55*edge*step(.35,fract(sin(floor(time*17.))*43.7));
 float dark=mix(.62,.42,smoothstep(0.,6.,Z));
 vec3 night=vec3(dot(c,vec3(.3,.5,.2)))*vec3(.55,.72,1.25);
 c=mix(mix(night,c,.35)*dark,c,on);
 gl_FragColor=vec4(c+power*texture2D(spill,U).rgb,1.);}`,
  })
}

export async function hallway(light: boolean) {
  const gltfs = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder)
  const images = new T.TextureLoader()
  const at = (name: string) => asset(`loft/${name}${light ? '-s' : ''}.webp`)
  const power = { value: 0 },
    reach = { value: 20 }
  const [gltf, view, hall, spill, leaf] = await Promise.all([
    gltfs.loadAsync(asset('loft/hall.glb')),
    images.loadAsync(asset('loft-door.jpg')),
    images.loadAsync(at('hall')),
    images.loadAsync(at('hall-lamp')),
    images.loadAsync(at('leaf')),
    document.fonts.load('900 84px "Doto Variable"'),
    document.fonts.load('600 34px "Manrope Variable"'),
  ])
  hall.anisotropy = 8
  const room = new T.Group()
  room.add(gltf.scene)
  const clocks: { value: number }[] = []
  const dress = (name: string, base: T.Texture, lamp?: T.Texture) => {
    const node = gltf.scene.getObjectByName(name)!
    const material = corridor(base, lamp, power, reach)
    clocks.push(material.uniforms.time)
    node.traverse((o) => {
      if (o instanceof T.Mesh) o.material = material
    })
    return node
  }
  dress('hall', hall, spill)
  // The door turns on its left edge.
  const door = dress('leaf', leaf)
  const hinge = new T.Group()
  hinge.position.set(-0.51, 0, -0.04)
  room.add(hinge)
  room.updateMatrixWorld(true)
  hinge.attach(door)

  view.colorSpace = T.SRGBColorSpace
  // Taken standing just inside, so it fills the doorway from the ceiling down to the floorboards.
  const beyond = new T.Mesh(
    new T.PlaneGeometry(7.05, 9.4),
    new T.MeshBasicMaterial({ map: view, toneMapped: false }),
  )
  beyond.position.set(0, 1.5, -3.2)
  beyond.visible = false
  room.add(beyond)
  // Somebody is still up: a line of light under the door.
  const crack = new T.Mesh(
    new T.PlaneGeometry(0.98, 0.014),
    new T.MeshBasicMaterial({ color: '#ffc27a', toneMapped: false }),
  )
  crack.position.set(0, 0.012, 0.004)
  const led = new T.Mesh(
    new T.CircleGeometry(0.009, 16),
    new T.MeshBasicMaterial({ color: '#ff4b32', toneMapped: false }),
  )
  led.position.set(0.8, 1.215, 0.0495)
  const halo = paint(64, 64, (c) => {
    const g = c.createRadialGradient(32, 32, 0, 32, 32, 32)
    g.addColorStop(0, '#ffffffcc')
    g.addColorStop(1, '#ffffff00')
    c.fillStyle = g
    c.fillRect(0, 0, 64, 64)
  })
  const flare = (color: string, opacity = 1) =>
    new T.Sprite(
      new T.SpriteMaterial({
        map: halo,
        color,
        opacity,
        blending: T.AdditiveBlending,
        depthWrite: false,
      }),
    )
  const glow = flare('#ff4b32'),
    seep = flare('#ff9d4a', 0.5),
    spark = flare('#ffdca6', 0),
    aura = flare('#ffce8f', 0)
  glow.position.set(0.8, 1.215, 0.07)
  glow.scale.setScalar(0.11)
  seep.position.set(0, 0.03, 0.06)
  seep.scale.set(1.7, 0.34, 1)
  room.add(crack, led, glow, seep)

  const card = new T.Group(),
    shape = plate(size.w, size.h, 0.009)
  const faces = [front(), back()].map((map, i) => {
    map.anisotropy = 8
    const m = new T.Mesh(shape, new T.MeshBasicMaterial({ map, toneMapped: false }))
    m.position.z = i ? -0.0008 : 0.0008
    if (i) m.rotation.y = Math.PI
    card.add(m)
    return m
  })
  // Colour multiplies the picture, so the card can lie in the dark and brighten in the hand.
  const lit = (k: number) => faces.forEach((f) => f.material.color.setScalar(k))
  room.add(card, spark, aura)

  const thingy = cat()
  room.add(thingy.room)
  // In the dark the eyes come first.
  const shine = [-1, 1].map((s) => {
    const o = flare('#ffb340', 0.8)
    o.position.set(s * 0.0315, 0.0055, 0.066)
    thingy.head.add(o)
    return o
  })
  const grains = memory(light ? 3200 : 7000)
  room.add(grains.points)

  const drop = new T.Vector3(0.04, 0.02, 10.86),
    flat = new T.Quaternion().setFromEuler(new T.Euler(-Math.PI / 2, 0, 0.3, 'YXZ'))
  const from = new T.Vector3(),
    turned = new T.Quaternion(),
    spot = new T.Vector3(),
    facing = new T.Quaternion(),
    lean = new T.Quaternion(),
    euler = new T.Euler(),
    jaw = new T.Vector3()
  const reader = new T.Vector3(0.8, 1.13, 0.09)
  let grown = 0.5
  /** Carries the card to a place in front of the camera. x and y are shares of the half picture. */
  const bring = (camera: T.PerspectiveCamera, x: number, y: number, share: number, ease: number) => {
    const half = Math.tan(T.MathUtils.degToRad(camera.fov / 2))
    const away = Math.max(
      size.h / (2 * half * share),
      size.w / (2 * half * camera.aspect * Math.min(0.9, share * 1.8)),
    )
    spot.set(x * away * half * camera.aspect, y * away * half, -away).applyMatrix4(camera.matrixWorld)
    card.visible = true
    card.position.lerpVectors(from, spot, ease)
    card.quaternion.slerpQuaternions(turned, facing, ease)
  }
  const api = {
    room,
    cat: thingy,
    /** How far the lit part of the hall comes. Everything on the door's side of it is dark. */
    reach,
    /** Keeps where the card is now as the start of the next move. */
    hold() {
      from.copy(card.position)
      turned.copy(card.quaternion)
      grown = card.scale.x
    },
    hide() {
      card.visible = false
    },
    /** In Thingy's mouth. */
    carry() {
      card.visible = true
      thingy.room.updateWorldMatrix(true, true)
      card.position.copy(thingy.head.localToWorld(jaw.set(0, -0.05, 0.082)))
      thingy.head.getWorldQuaternion(card.quaternion)
      card.scale.setScalar(0.5)
      lit(0.5)
    },
    /** Let go: a short drop with one bounce, sliding towards the visitor. */
    drop(t: number) {
      const k = clamp(t / 0.55),
        high = from.y - drop.y
      card.visible = true
      card.position.lerpVectors(from, drop, ease(k))
      card.position.y =
        drop.y + (k < 0.6 ? high * (1 - (k / 0.6) ** 2) : 0.035 * (1 - ((k - 0.8) / 0.2) ** 2))
      card.quaternion.slerpQuaternions(turned, flat, ease(k))
      card.scale.setScalar(grown + (0.85 - grown) * k)
      lit(0.5 + 0.2 * k)
    },
    glint(t: number) {
      const k = Math.max(0, Math.sin(t * 2.2)) ** 6
      spark.position.set(drop.x + 0.07, 0.045, drop.z - 0.03)
      spark.scale.setScalar(0.1 + 0.16 * k)
      spark.material.opacity = 0.25 + 0.6 * k
    },
    show(k: number, camera: T.PerspectiveCamera, tall: boolean, tilt: { x: number; y: number }) {
      facing
        .copy(camera.quaternion)
        .multiply(lean.setFromEuler(euler.set(tilt.y * 0.16, tilt.x * 0.26, 0)))
      // It turns over once on the way up, so both sides are seen.
      bring(camera, 0, tall ? 0.1 : 0.06, 0.56, k)
      card.position.y += 0.1 * Math.sin(Math.PI * k)
      card.quaternion.multiply(lean.setFromEuler(euler.set(0, Math.PI * 2 * k, 0)))
      card.scale.setScalar(grown + (1 - grown) * k)
      spark.material.opacity = 0
      lit(0.7 + 0.3 * k)
    },
    /** Held low at the side while walking, with the light coming out of it. */
    lead(k: number, camera: T.PerspectiveCamera, tall: boolean, beat: number) {
      facing
        .copy(camera.quaternion)
        .multiply(lean.setFromEuler(euler.set(-0.5, -0.42, 0.12 + 0.02 * Math.sin(beat * 2))))
      bring(camera, tall ? 0.62 : 0.84, tall ? 0.74 : -0.5, tall ? 0.1 : 0.17, k)
      card.scale.setScalar(1)
      aura.position.copy(card.position)
      aura.scale.setScalar(tall ? 0.34 : 0.42)
      aura.material.opacity = k * (0.3 + 0.08 * Math.sin(beat * 5))
      lit(0.9)
    },
    /** The next memory takes shape ahead of the visitor. */
    remember(stop: number, part: number, still: boolean) {
      const m = memories[stop]
      if (!stop && !part) {
        grains.gather(card.position)
      }
      spot.set(0, 1.8, stops.memories[stop] - 2.1)
      grains.form(m.shapes[part].draw, spot, 1.02, m.tone, still ? 0.01 : part ? 1.1 : 2)
    },
    /** What is left of the light waits around the lock. */
    gatherAtLock: () => grains.pour(reader, 0.17, 1.6),
    enter(k: number) {
      const tap = ease(clamp(k / 0.2)),
        open = ease(clamp((k - 0.28) / 0.4)),
        yes = k > 0.2
      card.visible = k < 0.34
      card.position.lerpVectors(from, reader, tap)
      card.quaternion.slerpQuaternions(turned, lean.identity(), tap)
      aura.material.opacity = 0
      if (yes) grains.fade()
      const colour = yes ? '#5dffa0' : '#ff4b32'
      led.material.color.set(colour)
      glow.material.color.set(colour)
      glow.scale.setScalar(yes ? 0.2 : 0.11)
      beyond.visible = open > 0
      crack.visible = seep.visible = open === 0
      hinge.rotation.y = open * 1.75
      power.value = open
    },
    update(dt: number, still: boolean, height: number, fov: number) {
      for (const c of clocks) c.value += still ? 0 : dt
      thingy.update(dt, still)
      grains.update(dt, still, height, fov)
      // Seen from far away they are two sparks, and close up they are only eyes.
      const away = clamp((stops.start - thingy.room.position.z - 2.2) / 5)
      for (const s of shine) {
        s.scale.setScalar(0.04 + 0.13 * away)
        s.material.opacity = reach.value > 15 ? 0.35 + 0.6 * away : 0
      }
      // Something moves behind the door now and then.
      seep.material.opacity =
        0.5 + (still ? 0 : 0.12 * Math.sin(clocks[0].value * 1.3) * Math.sin(clocks[0].value * 3.1))
    },
    dispose() {
      for (const t of [view, hall, spill, leaf, halo]) t.dispose()
      for (const s of [glow, seep, spark, aura, ...shine]) s.material.dispose()
      room.traverse((o) => {
        if (!(o instanceof T.Mesh || o instanceof T.Points || o instanceof T.LineSegments)) return
        o.geometry.dispose()
        o.material.map?.dispose()
        o.material.dispose()
      })
    },
  }
  return api
}
export type Hallway = Awaited<ReturnType<typeof hallway>>
