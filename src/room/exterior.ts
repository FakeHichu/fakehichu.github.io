import * as T from 'three'
import { panel, random, paint, place } from './model'
import { sky, skyline } from './art'
import type { Settings } from './settings'
import { glass, room as shell } from './layouts'
export function exterior(room: T.Group) {
  const dome = panel(room, sky(), [1, 3.9, -12], 34, 17)
  const layers = [
    [22, 8, -9, 1.18],
    [17, 6, -6, 0.84],
    [11, 4.1, -4, 0.74],
  ]
  const skylineLayers = layers.map(([w, h, z, y], i) => {
    const mesh = panel(room, skyline(i + 1), [glass.x + 0.13, y, z], w, h, undefined, true)
    mesh.name = 'city'
    mesh.renderOrder = i - 5
    return mesh
  })
  const r = random(123)
  const positions = new Float32Array(6 * 650)
  for (let i = 0; i < positions.length; i += 6) {
    const x = glass.x + (r() - 0.5) * (glass.width + 1),
      y = r() * 3.7,
      z = -shell.depth / 2 - shell.thickness - r() * 0.48
    positions.set([x, y, z, x + 0.016, y + 0.03 + r() * 0.095, z], i)
  }
  const geom = new T.BufferGeometry()
  geom.setAttribute('position', new T.BufferAttribute(positions, 3))
  const rain = place(
    room,
    new T.LineSegments(
      geom,
      new T.LineBasicMaterial({ transparent: true, opacity: 0.31, color: '#a6cbff', depthWrite: false }),
    ),
    [0, 0, 0],
  )
  rain.raycast = () => {}
  const halo = paint(128, 128, (c) => {
    const g = c.createRadialGradient(64, 64, 0, 64, 64, 64)
    g.addColorStop(0, '#fff7acdd')
    g.addColorStop(0.25, '#ffb24177')
    g.addColorStop(1, '#ff7c1200')
    c.fillStyle = g
    c.fillRect(0, 0, 128, 128)
  })
  const reflection = panel(
    room,
    halo,
    [glass.x - 0.26, glass.bottom + glass.height * 0.41, -shell.depth / 2 + 0.015],
    0.24,
    0.145,
    undefined,
    true,
  )
  let blue = 0
  return (dt: number, light: boolean, work: boolean, end: boolean, still: boolean, s: Settings) => {
    rain.visible = s.effects.rain
    for (const mesh of skylineLayers) mesh.visible = s.effects.skyline
    blue += ((end ? 1 : 0) - blue) * (still ? 1 : 1 - Math.exp(-dt * 1.7))
    dome.material.color
      .setRGB(1 + blue * 0.25, 1 + blue * 0.36, 1 + blue * 0.55)
      .multiplyScalar(s.exposure)
    reflection.visible = s.effects.reflections && work && !end
    geom.setDrawRange(0, light ? 420 : 1300)
    if (!still && rain.visible) {
      for (let i = 1; i < (light ? 1260 : positions.length); i += 6) {
        const amount = (positions[i] < 0 ? 3.7 : 0) - dt * (1.8 - (i % 5) * 0.16)
        positions[i] += amount
        positions[i + 3] += amount
      }
      geom.attributes.position.needsUpdate = true
    }
  }
}
