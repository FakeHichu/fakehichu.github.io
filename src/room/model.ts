import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { lighting, shader } from './lighting'
import { finish as resolveFinish, finishNames, type Finish, type Preset } from './finishes'
import type { V } from './layouts'

export const rad = T.MathUtils.degToRad
export function random(seed: number) {
  return () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
}
export function paint(w: number, h: number, draw: (c: CanvasRenderingContext2D) => void) {
  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  draw(canvas.getContext('2d')!)
  const tex = new T.CanvasTexture(canvas)
  tex.colorSpace = T.SRGBColorSpace
  tex.anisotropy = 4
  return tex
}
export function place<TObject extends T.Object3D>(
  parent: T.Object3D,
  obj: TObject,
  pos: V,
  rot: V = [0, 0, 0],
) {
  obj.position.set(...pos)
  obj.rotation.set(...rot)
  parent.add(obj)
  return obj
}
export function group(p: T.Object3D, pos: V = [0, 0, 0], rot?: V) {
  return place(p, new T.Group(), pos, rot)
}
export function panel(
  p: T.Object3D,
  tex: T.Texture,
  pos: V,
  w: number,
  h: number,
  rot?: V,
  alpha = false,
) {
  const m = new T.MeshBasicMaterial({
    map: tex,
    transparent: alpha,
    depthWrite: !alpha,
    toneMapped: false,
  })
  const mesh = place(p, new T.Mesh(new T.PlaneGeometry(w, h), m), pos, rot)
  if (alpha) mesh.raycast = () => {}
  return mesh
}
export const flat: V = [-Math.PI / 2, 0, 0]
export function studio(preset: Preset = 'Monsoon') {
  const rnd = random(217)
  const noise = paint(256, 256, (c) => {
    for (let i = 0; i < 65536; i++) {
      const n = Math.floor(rnd() * 255)
      c.fillStyle = 'rgb(' + n + ',' + n + ',' + n + ')'
      c.fillRect(i % 256, i >> 8, 1, 1)
    }
  })
  noise.colorSpace = T.NoColorSpace
  noise.wrapS = noise.wrapT = T.RepeatWrapping
  const shadows: T.Mesh[] = []
  const shade = paint(128, 128, (c) => {
    const g = c.createRadialGradient(64, 64, 0, 64, 64, 64)
    g.addColorStop(0, '#040311ef')
    g.addColorStop(0.55, '#07041580')
    g.addColorStop(1, '#09051800')
    c.fillStyle = g
    c.fillRect(0, 0, 128, 128)
  })
  const { uniforms, configure } = lighting(noise)
  const mat = new T.ShaderMaterial({ uniforms, side: T.DoubleSide, ...shader })
  function batch(root: T.Object3D) {
    const chunks: T.BufferGeometry[] = []
    function add(
      parent: T.Object3D,
      geo: T.BufferGeometry,
      col: string,
      pos: V,
      rot: V = [0, 0, 0],
      kind: Finish | number = 0,
    ) {
      const idx = geo.index ? geo.toNonIndexed() : geo
      const matrix = new T.Matrix4().makeRotationFromEuler(new T.Euler(...rot)).setPosition(...pos)
      for (let g: T.Object3D | null = parent; g && g !== root; g = g.parent) {
        g.updateMatrix()
        matrix.premultiply(g.matrix)
      }
      idx.setAttribute('localPoint', idx.attributes.position.clone())
      idx.applyMatrix4(matrix)
      const key = typeof kind === 'number' ? finishNames[kind] : kind
      const primary = root.userData.piece?.material as Finish | undefined
      const override = primary && key === root.userData.defaultMaterial && primary !== key
      const f = resolveFinish(preset, override ? primary : key)
      const rgb = new T.Color(override ? f.base : col || f.base)
      if ((kind === 1 || kind === 'walnut') && f.key === 'oak') rgb.lerp(new T.Color(f.base), 0.79)
      const E = new T.Color(f.emissive).multiplyScalar(f.intensity)
      const response = new Float32Array(idx.attributes.position.count * 4)
      const emission = new Float32Array(idx.attributes.position.count * 3)
      const index = finishNames.indexOf(f.key)
      const params = [f.roughness, f.metalness, f.scale, f.normal]
      const t = new Float32Array(idx.attributes.position.count * 4)
      for (let i = 0; i < t.length; i += 4) {
        t[i] = rgb.r
        t[i + 1] = rgb.g
        t[i + 2] = rgb.b
        t[i + 3] = index
        response.set(params, i)
        E.toArray(emission, (i / 4) * 3)
      }
      idx.setAttribute('response', new T.BufferAttribute(response, 4))
      idx.setAttribute('emission', new T.BufferAttribute(emission, 3))
      idx.setAttribute('tint', new T.BufferAttribute(t, 4))
      idx.deleteAttribute('uv')
      chunks.push(idx)
    }
    function box(p: T.Object3D, col: string, pos: V, s: V, r = 0, k: Finish | number = 0, rot?: V) {
      add(p, r ? new RoundedBoxGeometry(...s, 1, r) : new T.BoxGeometry(...s), col, pos, rot, k)
    }
    function cyl(
      p: T.Object3D,
      col: string,
      pos: V,
      top: number,
      bot: number,
      h: number,
      k: Finish | number = 0,
      rot?: V,
      count = 28,
    ) {
      add(p, new T.CylinderGeometry(top, bot, h, count), col, pos, rot, k)
    }
    function ball(p: T.Object3D, col: string, pos: V, s: V, k: Finish | number = 0, rot?: V) {
      add(p, new T.SphereGeometry(1, 16, 10).scale(...s), col, pos, rot, k)
    }
    function wire(p: T.Object3D, col: string, points: V[], r = 0.007, k: Finish | number = 0) {
      add(
        p,
        new T.TubeGeometry(
          new T.CatmullRomCurve3(points.map((v) => new T.Vector3(...v))),
          Math.max(10, points.length * 4),
          r,
          7,
        ),
        col,
        [0, 0, 0],
        undefined,
        k,
      )
    }
    function shadow(p: T.Object3D, pos: V, width: number, height: number, opacity = 0.8, rot = flat) {
      const plane = panel(p, shade, pos, width, height, rot, true)
      plane.material.opacity = opacity
      if (opacity < 0.8) shadows.push(plane)
    }
    function finish() {
      if (chunks.length) {
        root.add(new T.Mesh(mergeGeometries(chunks), mat))
        chunks.length = 0
      }
    }
    return { box, cyl, ball, wire, shadow, add, finish }
  }
  return {
    batch,
    configure,
    uniforms,
    shadows,
    dispose() {
      mat.dispose()
      noise.dispose()
      shade.dispose()
    },
  }
}
export type Brush = ReturnType<ReturnType<typeof studio>['batch']>
