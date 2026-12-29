import * as T from 'three'
import { panel, paint, group, type Brush } from '../model'
import { mounts } from '../objects'
export function lamp(p: T.Group, b: Brush, v: 'enamelArc' | 'pleated') {
  const { box, cyl, wire, ball, add, shadow } = b
  const { bulb, switchAt } = mounts[v]
  const brass = '#d79949',
    dark = '#392636'
  shadow(p, [0, 0.002, 0], 0.43, 0.34)
  cyl(p, dark, [0, 0.013, 0], 0.114, 0.119, 0.024, 3)
  cyl(p, brass, [0, 0.026, 0], 0.102, 0.114, 0.009, 3)
  if (v === 'enamelArc') {
    cyl(p, '#c45021', [0, 0.035, 0], 0.087, 0.106, 0.019, 5)
    wire(
      p,
      brass,
      [
        [-0.04, 0.035, 0],
        [-0.048, 0.374, 0],
        [-0.026, 0.522, 0],
        [0.062, 0.568, 0],
        [0.125, 0.541, 0],
        [0.135, 0.49, 0],
      ],
      0.012,
      3,
    )
    cyl(p, dark, [-0.04, 0.078, 0], 0.018, 0.02, 0.084, 3)
    const shade = group(p, [0.135, 0.428, 0], [0, 0, 0.19])
    const profile = [
      [0, 0.116],
      [0.05, 0.111],
      [0.098, 0.09],
      [0.132, 0.05],
      [0.151, 0.008],
      [0.151, 0],
      [0.145, -0.005],
      [0.142, 0.004],
      [0, 0.058],
    ]
    add(
      shade,
      new T.LatheGeometry(
        profile.map((a) => new T.Vector2(...a)),
        48,
      ),
      '#eb6325',
      [0, 0, 0],
      undefined,
      7,
    )
    cyl(shade, brass, [0, 0.123, 0], 0.029, 0.034, 0.032, 3)
    cyl(shade, '#fff1b1', [0, -0.002, 0], 0.15, 0.148, 0.009, 4)
  } else {
    ball(p, '#63a19b', [0, 0.133, 0], [0.105, 0.12, 0.105], 'ceramic')
    cyl(p, '#7aada3', [0, 0.24, 0], 0.043, 0.057, 0.118, 'ceramic')
    for (let i = 0; i < 4; i++) cyl(p, brass, [0, 0.09 + i * 0.016, 0], 0.106, 0.106, 0.004, 3)
    const cone = new T.CylinderGeometry(0.094, 0.183, 0.213, 96, 1, true)
    const a = cone.attributes.position
    for (let i = 0; i < a.count; i += 2) a.setXYZ(i, a.getX(i) * 0.94, a.getY(i), a.getZ(i) * 0.94)
    cone.computeVertexNormals()
    add(p, cone, '#ffe1af', [0, 0.39, 0], undefined, 5)
    cyl(p, brass, [0, 0.284, 0], 0.18, 0.18, 0.006, 3)
  }
  ball(p, '#ffefc0', bulb, [0.038, 0.038, 0.038], 4)
  const soft = paint(128, 128, (c) => {
    const glow = c.createRadialGradient(64, 64, 0, 64, 64, 64)
    glow.addColorStop(0, '#fff4bcbb')
    glow.addColorStop(0.24, '#ffe19758')
    glow.addColorStop(1, '#ff952000')
    c.fillStyle = glow
    c.fillRect(0, 0, 128, 128)
  })
  const halo = panel(p, soft, [bulb[0], bulb[1] - 0.018, 0.169], 0.69, 0.58, undefined, true)
  halo.material.blending = T.AdditiveBlending
  halo.name = 'halo'
  box(p, '#251923', switchAt, [0.034, 0.016, 0.023], 0.004)
}
