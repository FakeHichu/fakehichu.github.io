import * as T from 'three'
import { door, glass, room, validateShell } from './layouts'
import { group, type Brush } from './model'
import { presets, type Preset } from './finishes'

export function shell(root: T.Group, b: Brush, preset: Preset) {
  validateShell()
  const { box, cyl, ball } = b,
    { width: W, height: H, depth: D, thickness: t, skirting: s, trim } = room
  const finish = room.wall === 'plaster' ? presets[preset].wall : ''
  const back = -D / 2,
    front = D / 2
  const wood = '#674030'
  function run(x: number, r: number, z: number, y: number, h: number) {
    box(root, finish, [(x + r) / 2, y, z], [r - x, h, t], 0, room.wall)
  }
  for (const side of [-1, 1]) {
    const opening = side < 0 ? glass : door
    const lo = opening.x - opening.width / 2,
      hi = lo + opening.width
    const z = (side * (D + t)) / 2,
      bottom = side < 0 ? glass.bottom : 0,
      top = bottom + opening.height
    run(-W / 2, lo, z, H / 2, H)
    run(hi, W / 2, z, H / 2, H)
    run(lo, hi, z, (H + top) / 2, H - top)
    if (bottom) run(lo, hi, z, bottom / 2, bottom)
    box(root, finish, [(side * (W + t)) / 2, H / 2, 0], [t, H, D + 2 * t], 0, room.wall)
    for (const [a, r] of side < 0
      ? [[-W / 2, W / 2]]
      : [
          [-W / 2, lo - 0.05],
          [hi + 0.05, W / 2],
        ]) {
      box(root, wood, [(a + r) / 2, s / 2, side * (D / 2 - 0.014)], [r - a, s, 0.028], 0.004, trim)
      box(root, '', [(a + r) / 2, s, side * (D / 2 - 0.011)], [r - a, 0.008, 0.019], 0.003, trim)
    }
    box(root, wood, [side * (W / 2 - 0.014), s / 2, 0], [0.028, s, D - 0.056], 0.004, trim)
    box(root, '#d9c9af', [0, H - 0.048, side * (D / 2 - 0.03)], [W, 0.094, 0.06], 0.006, room.ceiling)
    box(
      root,
      '#d9c9af',
      [side * (W / 2 - 0.03), H - 0.048, 0],
      [0.06, 0.094, D - 0.12],
      0.006,
      room.ceiling,
    )
    box(root, '#e8dac2', [0, H - 0.084, side * (D / 2 - 0.052)], [W, 0.019, 0.046], 0.004, room.ceiling)
  }
  box(root, '', [0, H + t / 2, 0], [W, t, D], 0, room.ceiling)
  box(root, '#291e1a', [0, -0.05, 0], [W, 0.06, D])
  const planks = Math.ceil(D / 0.176)
  for (let i = 0; i < planks; i++) {
    const split = W * (0.26 + 0.18 * (i % 4))
    for (const [x, w] of [
      [-W / 2, split],
      [split - W / 2, W - split],
    ]) {
      box(
        root,
        '',
        [x + w / 2, -0.011, back + ((i + 0.5) * D) / planks],
        [w - 0.0015, 0.022, D / planks - 0.0015],
        0.001,
        room.floor,
      )
    }
  }
  const doorframe = group(root, [door.x, 0, front])
  const { width: w, height: h } = door
  box(doorframe, wood, [0, h / 2, t * 0.36], [w, h, 0.045], 0.005, trim)
  for (const side of [-1, 1]) {
    box(doorframe, '', [side * (w / 2 + 0.02), h / 2, 0], [0.074, h + 0.047, 0.084], 0.006, trim)
    box(doorframe, '', [side * (w / 2 - 0.01), h / 2, t / 2], [0.022, h, t], 0.004, trim)
  }
  box(doorframe, '', [0, h + 0.022, 0], [w + 0.11, 0.074, 0.084], 0.006, trim)
  for (const y of [0.24, 0.49, 0.74])
    box(doorframe, '#39231d', [0, h * y, t * 0.36 - 0.024], [w - 0.14, 0.01, 0.007], 0, trim)
  cyl(doorframe, '#ae7948', [-w * 0.38, 0.98, -0.004], 0.037, 0.037, 0.119, 3, [1.57, 0, 0])
  box(doorframe, '#ad8058', [-w * 0.32, 0.98, -0.073], [0.16, 0.031, 0.026], 0.012, 3)
  cyl(root, '#a6a8aa', [0, H - 0.05, 0], 0.21, 0.19, 0.098, 'paintedMetal')
  cyl(root, '', [0, H - 0.108, 0], 0.18, 0.17, 0.023, 'ceiling')
  // Indian three-pin socket and switched plate
  function plate(x: number, y: number, z: number, angle: number) {
    const plate = group(root, [x, y, z], [0, angle, 0])
    box(plate, '#dcd4bd', [0, 0, 0], [0.192, 0.092, 0.013], 0.006)
    for (const side of [-1, 1]) {
      box(plate, '#f2e9cf', [side * 0.058, 0, 0.009], [0.037, 0.055, 0.012], 0.003, 0, [
        side * 0.12,
        0,
        0,
      ])
      ball(plate, '#392b24', [side * 0.014, -0.013, 0.007], [0.004, 0.004, 0.002])
    }
    ball(plate, '#392b24', [0, 0.012, 0.007], [0.006, 0.006, 0.002])
  }
  plate(-1.49, 1.015, back + 0.007, 0)
  plate(door.x - door.width / 2 - 0.22, 1.22, front - 0.007, Math.PI)
  // Wall-mounted reading light and wood backing at the head of the bed
  const reading = group(root, [-W / 2, 1.25, -0.18])
  box(reading, wood, [0.016, 0, 0], [0.032, 0.235, 0.14], 0.009, trim)
  box(reading, '#855530', [0.109, 0.044, 0], [0.16, 0.022, 0.018], 0.005, 3)
  cyl(reading, '', [0.181, -0.025, 0], 0.076, 0.114, 0.174, 'bedside')
  for (const sign of [-1, 1])
    cyl(
      reading,
      '#ab7644',
      [0.181, -0.025 + 0.086 * sign, 0],
      sign > 0 ? 0.077 : 0.115,
      sign > 0 ? 0.077 : 0.115,
      0.009,
      3,
    )
  return reading.localToWorld(new T.Vector3(0.181, -0.075, 0))
}

export function windowDress(p: T.Group, b: Brush) {
  const { box, cyl, add, ball } = b,
    { width: w, height: h, bottom } = glass
  const length = h + bottom + 0.05
  const rod = group(p, [0, h / 2 + 0.13, 0.192])
  cyl(rod, '#aa845d', [0, 0, 0], 0.015, 0.015, w + 0.24, 3, [0, 0, Math.PI / 2])
  for (const side of [-1, 1]) {
    ball(rod, '#a8804e', [side * (w / 2 + 0.12), 0, 0], [0.035, 0.029, 0.029], 3)
    const width = side < 0 ? 0.156 : 0.325
    const edge = side * (w / 2 + 0.105)
    const cloth = new T.PlaneGeometry(1, 1, 72, 32),
      a = cloth.attributes.position
    for (let i = 0; i < a.count; i++) {
      const u = a.getX(i) + 0.5,
        t = 0.5 - a.getY(i),
        wave = u * 10 * Math.PI
      a.setXYZ(
        i,
        edge - side * (u * width * (1 + 0.175 * Math.cos(t * 6.3)) - 0.025 * Math.sin(3.14 * t)),
        -length * t - 0.026 + 0.013 * Math.sin(wave * 0.5) * t,
        (0.016 + 0.016 * t) * Math.cos(wave + t * 0.9) + 0.085 * Math.sin(t * 3.14),
      )
    }
    cloth.computeVertexNormals()
    add(rod, cloth, '#706a70', [0, 0, 0], undefined, 'fabric')
    for (let i = 0; i < 6; i++)
      add(
        rod,
        new T.TorusGeometry(0.026, 0.004, 6, 14),
        '#b2885a',
        [edge - side * width * i * 0.23, -0.013, 0],
        [0, 1.57, 0],
        3,
      )
    box(
      p,
      '#53453e',
      [side * (w / 2 - 0.019), 0, -room.thickness / 2],
      [0.038, h, room.thickness],
      0.004,
      room.trim,
    )
  }
  for (const side of [-1, 1])
    box(
      p,
      '#5b4940',
      [0, side * (h / 2 - 0.018), -room.thickness / 2],
      [w - 0.076, 0.036, room.thickness],
      0.004,
      room.trim,
    )
}
