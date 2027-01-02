import * as T from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js'
import { landscape } from '../room/art'
import { paint, panel } from '../room/model'
import { asset } from '../ui/Portfolio'
import { baked } from './baked'
import { blockout } from './blockout'
import { brew } from './brew'
import { cat as makeCat } from './cat'
import { hands } from './hands'
import { fur } from './skin'
import { air } from './air'
import { makeEggs } from './eggs'
import { extras, placements } from './layout'
import { marker } from './marker'
import { fits } from './walk'

export const groups = ['shell', 'things', 'props', 'art', 'drawer', 'hero'] as const

function halo() {
  return paint(128, 128, (c) => {
    const g = c.createRadialGradient(64, 64, 0, 64, 64, 64)
    g.addColorStop(0, '#ffc98a66')
    g.addColorStop(0.35, '#ff9d4a26')
    g.addColorStop(1, '#ff8a3000')
    c.fillStyle = g
    c.fillRect(0, 0, 128, 128)
  })
}
function mug(parent: T.Object3D, at: [number, number, number]) {
  const clay = fur('#a8501f'),
    cup = new T.Group()
  const wall = [
    [0, 0],
    [0.0225, 0],
    [0.0262, 0.0022],
    [0.0338, 0.0125],
    [0.0372, 0.032],
    [0.0388, 0.055],
    [0.0388, 0.0605],
    [0.0376, 0.0622],
    [0.036, 0.061],
    [0.0346, 0.05],
  ].map(([x, y]) => new T.Vector2(x, y))
  const grip = new T.CatmullRomCurve3(
    [
      [-0.034, 0.052],
      [-0.05, 0.0535],
      [-0.062, 0.043],
      [-0.06, 0.027],
      [-0.047, 0.016],
      [-0.033, 0.0155],
    ].map(([x, y]) => new T.Vector3(x, y, 0)),
  )
  cup.add(
    new T.Mesh(new T.LatheGeometry(new T.SplineCurve(wall).getPoints(60), 56), clay),
    new T.Mesh(new T.TubeGeometry(grip, 40, 0.0046, 14), clay),
  )
  cup.position.set(...at)
  parent.add(cup)
  return cup
}
/** Takes the faces a test accepts out of a mesh and returns them as a piece of their own. */
function detach(node: T.Mesh, mine: (p: T.Vector3) => boolean, drop: (p: T.Vector3) => boolean) {
  node.updateWorldMatrix(true, false)
  const { geometry } = node,
    index = geometry.index!,
    at = geometry.getAttribute('position')
  const keep: number[] = [],
    taken: number[] = []
  const corners = [0, 1, 2].map(() => new T.Vector3())
  for (let i = 0; i < index.count; i += 3) {
    const face = [0, 1, 2].map((k) => index.getX(i + k))
    face.forEach((v, k) => corners[k].fromBufferAttribute(at, v).applyMatrix4(node.matrixWorld))
    if (!corners.every(mine)) keep.push(...face)
    else if (!corners.every(drop)) taken.push(...face)
  }
  geometry.setIndex(keep)
  const part = new T.BufferGeometry()
  for (const [name, a] of Object.entries(geometry.attributes)) part.setAttribute(name, a)
  part.setIndex(taken)
  // Without the other vertices, so its size can be measured.
  const piece = new T.Mesh(part.toNonIndexed(), node.material)
  piece.position.copy(node.position)
  piece.quaternion.copy(node.quaternion)
  piece.scale.copy(node.scale)
  node.parent!.add(piece)
  return piece
}
export async function world(light: boolean, anisotropy: number) {
  const plan = blockout()
  const images = new T.TextureLoader()
  const file = (name: string) => asset(`loft/${name}${light ? '-s' : ''}.webp`)
  const picture = async (url: string) => {
    const t = await images.loadAsync(url)
    t.anisotropy = anisotropy
    return t
  }
  const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder)
  const [gltf, court, city, ...maps] = await Promise.all([
    loader.loadAsync(asset('loft/loft.glb')),
    loader.loadAsync(asset('loft/court.glb')),
    images.loadAsync(asset('loft/city.webp')),
    ...[...groups, 'court', 'ball'].flatMap((g) => [picture(file(g)), picture(file(g + '-lamp'))]),
  ])
  const power = { value: 1 }
  // The rest of the room dims a little while something is held up to be looked at.
  const around = { value: 1 }
  const nodes = new Map<string, T.Object3D>()
  const pieces = new Map<string, T.Object3D>()
  const gains = new Map<string, { value: number }>()
  const dress = (node: T.Object3D, material: T.Material) =>
    node.traverse((o) => {
      if (o instanceof T.Mesh) o.material = material
    })
  groups.forEach((g, i) => {
    const pictures = [maps[i * 2], maps[i * 2 + 1], power] as const
    if (g !== 'hero') {
      const node = gltf.scene.getObjectByName(g)!
      dress(node, baked(...pictures, around))
      nodes.set(g, node)
      return
    }
    // One picture for all of them, but each can be lit on its own.
    for (const node of gltf.scene.children.filter((o) => o.name.startsWith('hero-'))) {
      const id = node.name.slice(5),
        gain = { value: 1 }
      dress(node, baked(...pictures, gain))
      pieces.set(id, node)
      gains.set(id, gain)
    }
  })
  // The basketball corner was lit on its own, so it arrives in its own file.
  ;['court', 'ball'].forEach((g, i) => {
    const node = court.scene.getObjectByName(g)!,
      k = (groups.length + i) * 2,
      gain = { value: 1 }
    dress(node, baked(maps[k], maps[k + 1], power, g === 'ball' ? gain : around))
    gltf.scene.add(node)
    if (g === 'ball') {
      pieces.set(g, node)
      gains.set(g, gain)
    }
  })
  // The cup was made standing on the machine. Here it becomes a thing that can be taken, without its painted coffee.
  const machine = pieces.get('coffee')!
  const bar = [...placements, ...extras].find((p) => p.id === 'coffee')!.at
  const cup = detach(
    (machine instanceof T.Mesh ? machine : machine.getObjectByProperty('isMesh', true)) as T.Mesh,
    (p) =>
      p.x > bar[0] - 0.068 &&
      p.x < bar[0] + 0.041 &&
      p.y > bar[1] + 0.056 &&
      p.y < bar[1] + 0.122 &&
      Math.abs(p.z - bar[2] + 0.05) < 0.0415,
    (p) => Math.abs(p.y - bar[1] - 0.107) < 0.0012,
  )
  // Seen from a hand's width away it needs smoother clay than the model on the machine has.
  cup.removeFromParent()
  cup.geometry.dispose()
  pieces.set('cup', mug(gltf.scene, [bar[0], bar[1] + 0.057, bar[2] - 0.05]))
  gains.set('cup', { value: 1 })
  // Compression stores an offset on each node, so the drawer slides from wherever it starts.
  // It was lit open, which is how its inside can be seen, so it is closed by pushing it in.
  const drawer = nodes.get('drawer')!
  const closed = drawer.position.x + 0.25
  drawer.position.x = closed
  const room = plan.room
  room.add(gltf.scene)
  gltf.scene.updateMatrixWorld(true)
  const held = hands(room, pieces, gains)

  city.colorSpace = T.SRGBColorSpace
  city.anisotropy = anisotropy
  const night = new T.Mesh(
    new T.PlaneGeometry(64, 24),
    new T.MeshBasicMaterial({ map: city, toneMapped: false }),
  )
  night.position.set(0, 5, -22)
  room.add(night)

  // The room's own picture was finished before the corner moved in, so its soft shadows are laid on top.
  const soft = paint(128, 128, (c) => {
    c.filter = 'blur(13px)'
    c.fillStyle = '#05060c'
    c.fillRect(28, 28, 72, 72)
  })
  const shadow = (at: [number, number, number], w: number, h: number, wall: boolean, k: number) => {
    const o = new T.Mesh(
      new T.PlaneGeometry(w, h),
      new T.MeshBasicMaterial({ map: soft, transparent: true, opacity: k, depthWrite: false }),
    )
    o.position.set(...at)
    if (wall) o.rotation.y = -Math.PI / 2
    else o.rotation.x = -Math.PI / 2
    room.add(o)
  }
  shadow([5.76, 0.006, -1.5], 0.72, 1.9, false, 0.62)
  shadow([5.9835, 0.2, -1.5], 1.9, 0.6, true, 0.5)
  shadow([5.9835, 1.56, -1.2], 0.86, 1.24, true, 0.55)
  shadow([5.9835, 1.82, -1.86], 0.9, 1.16, true, 0.5)

  const at = (id: string) => [...placements, ...extras].find((p) => p.id === id)!.at
  const [mx, my, mz] = at('monitor')
  panel(room, landscape(), [mx, my + 0.33, mz + 0.018], 0.76, 0.42).name = 'screen'
  const mist = paint(64, 64, (c) => {
    const g = c.createRadialGradient(32, 32, 0, 32, 32, 32)
    g.addColorStop(0, '#fff2dc55')
    g.addColorStop(1, '#fff2dc00')
    c.fillStyle = g
    c.fillRect(0, 0, 64, 64)
  })
  const [ex, ey, ez] = at('coffee')
  const steam = Array.from({ length: 6 }, () => {
    const s = new T.Sprite(new T.SpriteMaterial({ map: mist, depthWrite: false, opacity: 0 }))
    room.add(s)
    return s
  })
  const pour = new T.Mesh(
    mergeGeometries(
      [-1, 1].map((s) => new T.CylinderGeometry(0.0026, 0.0018, 0.068, 8).translate(s * 0.01, 0, 0)),
    ),
    new T.MeshBasicMaterial({ color: '#4a2412', toneMapped: false }),
  )
  pour.position.set(ex, ey + 0.138, ez - 0.05)
  pour.visible = false
  room.add(pour)
  const thingy = makeCat()
  room.add(thingy.room)
  const meow = plan.targets.find((o) => o.userData.id === 'cat')!
  const mark = marker(plan.targets)
  room.add(mark.room)
  // After the markers, so nothing in the room gives them away.
  const eggs = makeEggs(room, plan.targets)
  const spare = new T.Vector3()
  let brewed = -1,
    waved = 0,
    beat = 0
  const warm = halo()
  const glows = [
    [0, 4.08, -1.3, 2.6],
    [-3.4, 4.62, 2.4, 1.2],
    [1.35, 1.9, 3.3, 0.9],
    [2.45, 1.9, 3.3, 0.9],
  ].map(([x, y, z, size]) => {
    const s = new T.Sprite(
      new T.SpriteMaterial({ map: warm, blending: T.AdditiveBlending, depthWrite: false }),
    )
    s.position.set(x, y, z)
    s.scale.setScalar(size)
    room.add(s)
    return s
  })
  return {
    ...plan,
    air: air(room),
    mark,
    eggs,
    drawer,
    closed,
    power,
    around,
    hands: held,
    /** The moving parts of the loft: Thingy, the coffee and the lucky cat. */
    life: {
      brew: () => {
        brewed = 0
        held.fill(0)
      },
      sip: held.sip,
      dribble: held.dribble,
      whirl: held.whirl,
      wave: () => {
        waved = 2.6
        held.nudge()
      },
      pet: thingy.pet,
      /** Points the camera at Thingy, wherever that is, from a spot a visitor could stand in. */
      meet(eye?: T.Vector3) {
        if (!eye) return thingy.meet()
        const p = thingy.room.position
        const first = Math.atan2(eye.x - p.x, eye.z - p.z)
        let angle = first
        for (const turn of [0, 0.6, -0.6, 1.2, -1.2, 1.9, -1.9, 2.6, -2.6, Math.PI]) {
          if (fits(p.x + Math.sin(first + turn), p.z + Math.cos(first + turn), 0) === undefined) continue
          angle = first + turn
          break
        }
        const view = plan.views.get('cat')!
        view.eye.set(p.x + Math.sin(angle), 0.75, p.z + Math.cos(angle))
        view.aim.set(p.x, 0.2, p.z)
        thingy.meet(view.eye)
      },
      update(dt: number, still: boolean, visitor: T.Vector3) {
        beat += dt
        thingy.update(dt, still, visitor)
        // Paper lanterns and bulbs are never perfectly steady.
        glows.forEach((s, i) => {
          s.material.opacity = still
            ? 1
            : 0.93 + 0.05 * Math.sin(beat * 1.3 + i * 2) + 0.02 * Math.sin(beat * 7.1 + i)
        })
        meow.position.copy(thingy.room.position).y += 0.17
        waved = Math.max(0, waved - dt)
        held.paw.rotation.x = still ? 0 : (waved ? 0.5 : 0.14) * Math.sin(beat * (waved ? 11 : 2.2))
        if (brewed >= 0) brewed += dt
        pour.visible = brewed >= brew.grind && brewed < brew.pour
        if (pour.visible) held.fill((brewed - brew.grind) / (brew.pour - brew.grind), true)
        const hot = Math.min(1, held.level * 2.5)
        steam.forEach((s, i) => {
          const k = still ? (i + 0.5) / 6 : (beat * 0.32 + i / 6) % 1
          s.visible = brewed > brew.grind + 0.6 && hot > 0.02
          s.material.opacity =
            Math.sin(k * Math.PI) * Math.min(1, Math.max(0, brewed - brew.grind - 0.6)) * 0.8 * hot
          s.position.copy(
            // It rises from the cup, wherever that is.
            spare
              .set(0.016 * Math.sin(k * 5 + i), 0.05 + k * 0.2, 0.01 - k * 0.02)
              .add(held.mug.position),
          )
          s.scale.setScalar(0.05 + k * 0.09)
        })
      },
    },
    dispose() {
      plan.dispose()
      for (const t of [city, warm, mist, ...maps]) t.dispose()
      for (const s of [...glows, ...steam]) s.material.dispose()
      room.traverse((o) => {
        if (!(o instanceof T.Mesh)) return
        o.geometry.dispose()
        o.material.map?.dispose()
        o.material.dispose()
      })
    },
  }
}
export type World = Awaited<ReturnType<typeof world>>
