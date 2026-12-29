import * as T from 'three'
import { group, panel, paint, random, type Brush } from './model'
import { photograph, printArt } from './art'
import { room, surface } from './layouts'

import { presets, type Preset } from './finishes'
import type { Piece } from './catalog'
const wood = '#794732',
  trim = '#462630',
  linen = '#aba1ad',
  ink = '#182237'
export function plant(p: T.Group, b: Brush, s: number, seed: number) {
  const { cyl, add, wire, shadow } = b,
    r = random(seed)
  shadow(p, [0, 0.002, 0], s * 0.76, s * 0.5)
  cyl(p, '#ad593c', [0, s * 0.125, 0], s * 0.163, s * 0.109, s * 0.25, 'ceramic')
  cyl(p, '#e28d5d', [0, s * 0.23, 0], s * 0.18, s * 0.18, s * 0.05, 'ceramic')
  cyl(p, '#241e22', [0, s * 0.26, 0], s * 0.16, s * 0.16, s * 0.011)
  for (let i = 0; i < 16; i++) {
    const g = group(p, [0, s * 0.24, 0], [0, i * 2.4, 0])
    const h = (0.34 + r() * 0.52) * s,
      w = (1 - h / s) * s * 0.68
    wire(
      g,
      '#637749',
      [
        [0, 0, 0],
        [w * 0.28, h * 0.62, 0],
        [w * 0.66, h * 0.84, 0],
      ],
      0.004 * s,
    )
    const geo = new T.PlaneGeometry(1, 1, 6, 12),
      v = geo.attributes.position
    for (let j = 0; j < v.count; j++) {
      const t = v.getY(j) + 0.5,
        x = v.getX(j)
      v.setXYZ(
        j,
        w * (0.24 + t * 0.96),
        h * (0.57 + 0.48 * Math.sin(t * 2.3)) - 0.09 * s * Math.abs(x),
        s * x * 0.21 * Math.sin(Math.PI * t),
      )
    }
    geo.computeVertexNormals()
    add(g, geo, ['#3b774d', '#6a954d', '#326041'][i % 3], [0, 0, 0])
  }
}
function books(p: T.Group, b: Brush, n: number) {
  const r = random(n),
    cols = ['#b95337', '#b0a583', '#3a695d', '#3a4457', '#b3874a', '#73382d']
  let x = 0
  for (let i = 0; i < n; i++) {
    const w = 0.028 + r() * 0.033,
      h = 0.176 + r() * 0.124
    const lean = i === n - 1 ? -0.142 : (r() - 0.5) * 0.025
    const g = group(
      p,
      [x + w / 2, Math.abs(lean) * w * 0.5, (r() - 0.5) * 0.019],
      [0, (r() - 0.5) * 0.07, lean],
    )
    b.box(g, '#c9ad83', [0, h - 0.001, 0], [w - 0.006, 0.002, 0.136], 0, 'paper')
    b.box(g, cols[i % 6], [0, h / 2, 0], [w, h, 0.154], 0.003, 'paper')
    for (const y of [0.028, 0.037, h - 0.031])
      b.box(g, '#dea960', [0, y, 0.078], [w * 0.88, 0.004, 0.002])
    x += w + 0.002
  }
}
export function worktop(desk: T.Group, b: Brush) {
  const { box, cyl, shadow, wire } = b
  const { width: w, height: y, depth: d } = surface
  box(desk, '#984e2b', [0, y - 0.026, 0], [w, 0.052, d], 0.013, 1)
  box(desk, trim, [0, y - 0.06, 0], [w - 0.025, 0.017, d - 0.016], 0.006, 1)
  for (const s of [-1, 1]) {
    for (const z of [-0.3, 0.3])
      box(desk, wood, [s * (w / 2 - 0.064), 0.355, z], [0.071, 0.71, 0.076], 0.008, 1)
    box(desk, wood, [s * (w / 2 - 0.064), 0.19, 0], [0.044, 0.06, 0.62], 0.005, 1)
  }
  box(desk, wood, [0, 0.514, -0.324], [w - 0.125, 0.29, 0.031], 0.004, 1)
  box(desk, trim, [-0.548, 0.534, 0.02], [0.516, 0.031, 0.69], 0.006, 1)
  for (const x of [-0.793, -0.303]) box(desk, wood, [x, 0.62, 0.02], [0.026, 0.167, 0.69], 0.004, 1)
  shadow(desk, [0, 0.005, 0], w * 1.76, 1.7)
  box(desk, '#714737', [0, y - 0.062, d / 2 - 0.004], [w - 0.042, 0.008, 0.006], 0.002, 1)
  box(desk, '#362b2a', [0.26, 0.633, -0.25], [0.78, 0.051, 0.14], 0.009, 'paintedMetal')
  wire(
    desk,
    '#322831',
    [
      [0.54, 0.641, -0.26],
      [0.64, 0.561, -0.26],
      [0.697, 0.283, -0.26],
      [0.74, 0.029, -0.24],
      [0.42, 0.012, -0.23],
    ],
    0.007,
  )
  for (const x of [-1, 1])
    for (const z of [-0.3, 0.3]) {
      const dx = x * (w / 2 - 0.064)
      box(desk, '#503a31', [dx, 0.024, z], [0.082, 0.048, 0.083], 0.008, 3)
      shadow(desk, [dx, 0.003, z], 0.28, 0.26)
    }
  const top = group(desk, [0, y, 0])
  box(top, '#3b3434', [0.314, 0.003, 0.163], [0.737, 0.005, 0.33], 0.002, 'rubber')
  box(top, '#56433a', [0.31, 0.006, 0.321], [0.66, 0.001, 0.002])
  wire(
    top,
    '#211c23',
    [
      [0.238, 0.022, 0.16],
      [0.455, 0.015, 0.054],
      [0.462, 0.01, -0.119],
      [0.574, 0.011, -0.31],
      [0.592, 0.009, -0.375],
      [0.592, -0.004, -0.395],
      [0.555, -0.105, -0.403],
    ],
    0.004,
  )
  shadow(top, [0.59, 0.007, 0.163], 0.16, 0.23, 0.99)
  b.ball(top, '#cbc1ba', [0.59, 0.022, 0.163], [0.036, 0.022, 0.056], 0)
  const pencil = group(top, [-0.56, 0.007, 0.165], [0, 0.32, 0])
  cyl(pencil, '#e59027', [0, 0, 0], 0.006, 0.006, 0.187, 0, [-Math.PI / 2, 0, 0], 6)
  wire(
    top,
    '#514438',
    [
      [0.554, 0.02, 0.163],
      [0.59, 0.044, 0.163],
      [0.626, 0.02, 0.163],
    ],
    0.0008,
  )
  b.ball(top, '#382b31', [0.59, 0.042, 0.148], [0.003, 0.005, 0.01])
  shadow(pencil, [0, -0.006, 0], 0.036, 0.25)
  const steel = group(top, [0.71, 0, -0.132])
  shadow(steel, [0, 0.001, 0], 0.238, 0.185)
  cyl(steel, '#898797', [0, 0.08, 0], 0.047, 0.036, 0.16, 3)
  cyl(steel, '#e1cebb', [0, 0.16, 0], 0.048, 0.048, 0.008, 3)
  cyl(steel, '#332634', [0, 0.165, 0], 0.044, 0.044, 0.002)
  wire(
    steel,
    '#ffe9ce',
    [
      [0.019, 0.006, 0.031],
      [0.024, 0.157, 0.04],
    ],
    0.0017,
  )
  books(group(top, [-0.827, 0, -0.19]), b, 2)
  cyl(pencil, '#efbb75', [0, 0, -0.102], 0.0005, 0.006, 0.018, 0, [-Math.PI / 2, 0, 0], 6)
  cyl(pencil, '#b57944', [0, 0, 0.086], 0.0067, 0.0067, 0.012, 3, [-Math.PI / 2, 0, 0])
  for (let i = 0; i < 3; i++)
    box(top, '#e8d7ac', [-0.315, 0.001 + i * 0.001, 0.175], [0.339, 0.001, 0.235], 0, 'paper', [
      0,
      i * 0.11 - 0.08,
      0,
    ])
}
function keys(keyboard: T.Group, b: Brush) {
  const labels = paint(840, 250, (c) => {
    c.font = '20px sans-serif'
    c.fillStyle = '#34272a'
    ;['~1234567890-=  ', '  QWERTYUIOP[] ', '  ASDFGHJKL;   ', '  ZXCVBNM,./   '].forEach((row, i) => {
      for (let j = 0; j < row.length; j++) c.fillText(row[j], j * 56 + 19, i * 50 + 32)
    })
  })
  panel(keyboard, labels, [0, 0.0414, 0], 0.42, 0.125, [-Math.PI / 2, 0, 0], true)

  const { shadow, box } = b
  shadow(keyboard, [0, 0.007, 0], 0.65, 0.27)
  box(keyboard, ink, [0, 0.018, 0], [0.442, 0.023, 0.139], 0.009)
  for (let i = 0; i < 5; i++)
    for (let j = 0; j < 15; j++) {
      if (i === 4 && j > 3 && j < 10 && j !== 6) continue
      const wide = i === 4 && j === 6
      box(
        keyboard,
        j + i === 0 ? '#db6634' : i === 0 || j === 14 ? '#655968' : '#b3a7a0',
        [(j - 7 + (wide ? 0.5 : 0)) * 0.028, 0.035, (i - 2) * 0.025],
        [wide ? 0.161 : 0.024, 0.012, 0.021],
        0.002,
      )
    }
}
export function decorate(root: T.Group, b: Brush) {
  const { box, shadow, wire } = b
  box(root, '#824136', [0.145, 0.009, 0.252], [2.09, 0.014, 1.515], 0.005, 2)
  for (let i = 0; i < 10; i++)
    box(
      root,
      i % 2 ? '#dfa969' : ink,
      [0.145, 0.018, i < 5 ? -0.456 + i * 0.026 : 0.96 - (i - 5) * 0.026],
      [2.08, 0.002, 0.01],
      0,
      2,
    )
  // A pinned print and clips on a drooping string
  const r = random(56)
  // Woven wall hanging, with a repeated stepped diamond and cotton fringe.
  const hanging = group(root, [-room.width / 2 + 0.054, 1.69, 0.646], [0, Math.PI / 2, 0])
  b.cyl(hanging, wood, [0, 0.54, 0], 0.013, 0.013, 0.82, 1, [0, 0, Math.PI / 2])
  wire(
    hanging,
    '#dac69a',
    [
      [-0.34, 0.53, 0],
      [0, 0.733, 0],
      [0.34, 0.53, 0],
    ],
    0.004,
  )
  box(hanging, '#29434d', [0, 0.019, 0], [0.62, 1.017, 0.015], 0.005, 'cotton')
  for (const side of [-1, 1]) {
    for (const x of [0.255, 0.276])
      box(hanging, '#da974c', [x * side, 0.02, 0.009], [0.009, 1.015, 0.003], 0, 'cotton')
    for (const y of [0.373, 0.423, 0.455])
      box(hanging, '#c67744', [0, 0.02 + y * side, 0.009], [0.48, 0.015, 0.003], 0, 'cotton')
  }
  for (let i = -8; i <= 8; i++) {
    const w = 0.028 * (9 - Math.abs(i))
    box(hanging, '#db8345', [0, 0.02 + i * 0.033, 0.011], [w * 1.62, 0.033, 0.004], 0, 'cotton')
    if (w > 0.09)
      box(
        hanging,
        '#cfa666',
        [0, 0.02 + i * 0.033, 0.014],
        [(w - 0.09) * 1.62, 0.033, 0.004],
        0,
        'cotton',
      )
  }
  for (let i = 0; i < 39; i++)
    b.cyl(
      hanging,
      '#c7af8f',
      [-0.296 + i * 0.0156, -0.544, 0.003],
      0.004,
      0.006,
      0.124 + r() * 0.05,
      'cotton',
      undefined,
      6,
    )
  const print = group(root, [-0.055, 1.504, -room.depth / 2 + 0.033], [0, 0, -0.043])
  box(print, trim, [0, 0, 0], [0.425, 0.417, 0.029], 0.006, 1)
  box(print, '#d5b895', [0, 0, 0.015], [0.397, 0.39, 0.008])
  panel(print, printArt(), [0, 0.021, 0.021], 0.35, 0.29)
  shadow(print, [0, -0.021, -0.031], 0.736, 0.699, 0.94, [0, 0, 0])
  const line = group(root, [-0.786, 1.737, -room.depth / 2 + 0.057])
  wire(
    line,
    trim,
    [
      [-0.438, 0.059, 0],
      [-0.238, -0.021, 0],
      [0.036, -0.052, 0],
      [0.338, 0.036, 0],
    ],
    0.003,
  )
  for (let i = 0; i < 3; i++) {
    const g = group(
      line,
      [-0.236 + i * 0.217, -0.133 + (i === 1 ? -0.028 : 0.005), 0.008],
      [0, 0, (r() - 0.5) * 0.42],
    )
    shadow(g, [0.01, -0.041, -0.062], 0.321, 0.41, 0.74, [0, 0, 0])
    box(g, '#e3d4ba', [0, 0, 0], [0.176, 0.213, 0.005])
    panel(g, photograph(i), [0, 0.011, 0.003], 0.155, 0.146)
    box(g, '#da9959', [0, 0.103, 0.008], [0.02, 0.052, 0.017], 0.003)
  }
}
function seating(chair: T.Group, b: Brush) {
  const { box, cyl, shadow, wire } = b
  // Turned wooden chair, upholstered seat and bent back
  shadow(chair, [0, 0.019, 0], 1.15, 0.88)
  for (const s of [-1, 1]) {
    for (const t of [-1, 1])
      cyl(chair, wood, [s * 0.206, 0.235, t * 0.196], 0.033, 0.019, 0.445, 1, [t * -0.16, 0, s * 0.13])
    cyl(chair, wood, [s * 0.216, 0.682, 0.21], 0.023, 0.028, 0.55, 1, [0.11, 0, 0])
  }
  box(chair, wood, [0, 0.434, 0], [0.506, 0.078, 0.476], 0.036, 1)
  box(chair, '#495166', [0, 0.494, 0], [0.481, 0.071, 0.45], 0.036, 2)
  for (let i = -2; i <= 2; i++)
    box(
      chair,
      wood,
      [i * 0.067, 0.692, 0.239 - i * i * 0.004],
      [0.029, 0.345, 0.023],
      0.007,
      1,
      [0.117, 0, 0],
    )
  box(chair, wood, [0, 0.912, 0.236], [0.559, 0.158, 0.071], 0.034, 1, [0.1, 0, 0])
  for (const side of [-1, 1]) {
    wire(
      chair,
      wood,
      [
        [side * 0.219, 0.236, -0.198],
        [side * 0.219, 0.23, 0.0],
        [side * 0.219, 0.235, 0.201],
      ],
      0.019,
      1,
    )
    for (const z of [-1, 1]) {
      cyl(chair, '#251c19', [side * 0.235, 0.014, z * 0.231], 0.022, 0.023, 0.025, 'rubber')
      shadow(chair, [side * 0.235, 0.021, z * 0.231], 0.22, 0.18)
    }
    b.ball(chair, '#b99155', [side * 0.211, 0.91, 0.273], [0.008, 0.008, 0.003], 3)
  }
  box(chair, '#3c5861', [0, 0.904, 0.271], [0.4, 0.108, 0.031], 0.015, 'fabric', [0.1, 0, 0])
}
function bedding(bed: T.Group, b: Brush, preset: Preset) {
  const { box, add, shadow, wire } = b
  // Ripple the upper blanket in geometry so the bed keeps its profile in side views.
  shadow(bed, [0, 0.023, 0], 1.98, 2.73)
  for (const side of [-1, 1])
    for (const z of [-0.914, 0.914])
      box(bed, wood, [side * 0.579, 0.095, z], [0.085, 0.19, 0.085], 0.014, 1)
  box(bed, wood, [0, 0.54, -1.015], [1.315, 0.748, 0.072], 0.031, 1)
  box(bed, '#876450', [0, 0.675, -0.97], [1.17, 0.351, 0.036], 0.016, 'fabric')
  box(bed, '#967055', [0, 0.398, 0], [1.32, 0.042, 2.063], 0.01, 1)
  wire(
    bed,
    '#eee5ce',
    [
      [-0.421, 0.655, -0.503],
      [-0.19, 0.657, -0.475],
      [0.267, 0.658, -0.446],
      [0.443, 0.669, -0.45],
    ],
    0.005,
    'cotton',
  )
  box(
    bed,
    '#ba6a40',
    [-0.335, 0.78, -0.852],
    [0.436, 0.379, 0.171],
    0.081,
    'cotton',
    [-0.21, -0.09, 0.187],
  )
  box(bed, wood, [0, 0.282, 0], [1.29, 0.31, 2.04], 0.046, 1)
  box(bed, linen, [0, 0.485, 0], [1.296, 0.197, 2.028], 0.087, 'cotton')
  box(bed, '#a49eac', [0, 0.678, -0.684], [0.97, 0.214, 0.503], 0.104, 'cotton', [0.1, -0.094, 0.035])
  box(bed, '#394764', [0, 0.54, 0.309], [1.292, 0.154, 1.45], 0.084, 2)
  function quilt(t: number, depth: number, col: string, off: number) {
    const geo = new T.PlaneGeometry(1, 1, 64, depth < 0.05 ? 3 : 44),
      a = geo.attributes.position
    for (let i = 0; i < a.count; i++) {
      const x = a.getX(i) * 1.51,
        v = a.getY(i) * depth + t,
        lip = Math.max(0, Math.abs(x) - 0.571)
      a.setXYZ(
        i,
        x - lip * lip * 1.07 * Math.sign(x),
        0.689 +
          off -
          lip * lip * 10.4 +
          0.024 * Math.sin(x * 17 + v * 5) +
          0.014 * Math.cos(v * 23 + x * 5) +
          0.007 * Math.sin(x * 33 - v * 7),
        v + 0.053 * Math.sin(x * 7),
      )
    }
    geo.computeVertexNormals()
    add(bed, geo, col, [0, 0, 0], undefined, 2)
  }
  quilt(0.299, 1.437, presets[preset].cloth, 0)
  quilt(-0.016, 0.44, '#b9673c', 0.025)
  for (const t of [-0.212, -0.193, -0.141, 0.13, 0.165, 0.18]) quilt(t, 0.014, '#e2ab6f', 0.028)
}
function ledge(shelf: T.Group, b: Brush) {
  const { box, shadow, wire } = b
  shadow(shelf, [0, -0.12, -0.117], 1.95, 0.49, 0.65, [0, 0, 0])
  box(shelf, wood, [0, 0, 0], [1.487, 0.057, 0.229], 0.006, 1)
  for (const x of [-0.57, 0.174])
    wire(
      shelf,
      trim,
      [
        [x, -0.189, -0.101],
        [x, -0.166, -0.086],
        [x, -0.045, 0.064],
        [x, -0.033, 0.091],
      ],
      0.014,
    )
  box(shelf, '#9a633b', [0, -0.018, 0.114], [1.46, 0.008, 0.006], 0.002, 1)
  const glow = paint(64, 64, (c) => {
    const g = c.createRadialGradient(32, 32, 0, 32, 32, 32)
    g.addColorStop(0, '#fff9aafa')
    g.addColorStop(0.12, '#ffcf97ab')
    g.addColorStop(0.4, '#ff942628')
    g.addColorStop(1, '#ff752100')
    c.fillStyle = g
    c.fillRect(0, 0, 64, 64)
  })
  const cord: [number, number, number][] = []
  for (let i = 0; i < 15; i++) {
    const x = -0.72 + i * 0.102,
      y = -0.029 - 0.12 * Math.abs(Math.sin((i * Math.PI) / 7))
    cord.push([x, y, 0.115])
    if (i % 2 === 0) {
      b.ball(shelf, '#ffcf88', [x, y - 0.008, 0.12], [0.011, 0.014, 0.011], 6)
      const spot = panel(shelf, glow, [x, y - 0.01, 0.137], 0.169, 0.17, undefined, true)
      spot.material.blending = T.AdditiveBlending
      spot.name = 'fairyHalo'
    }
  }
  wire(shelf, trim, cord, 0.003)
}
function ivy(shelf: T.Group, b: Brush) {
  const { wire } = b
  plant(shelf, b, 0.382, 1)
  for (let j = 0; j < 4; j++) {
    const points: [number, number, number][] = []
    for (let i = 0; i < 5 + j * 2; i++) {
      const x = -0.123 + j * 0.073 + 0.039 * Math.sin(i * 1.23 + j),
        y = 0.125 - i * 0.061
      points.push([x, y, 0.14])
      b.ball(
        shelf,
        i % 2 ? '#648450' : '#396346',
        [x + (i % 2 ? 0.022 : -0.022), y, 0.15],
        [0.027, 0.047, 0.012],
        0,
        [0, 0, i % 2 ? 0.68 : -0.68],
      )
    }
    wire(shelf, '#425736', points, 0.004)
  }
}
const builders: Record<string, (p: T.Group, b: Brush, preset: Preset) => void> = {
  writing: worktop,
  mechanical: keys,
  slatted: seating,
  cot: bedding,
  floating: ledge,
  hardbacks: (p, b) => books(p, b, 7),
  vine: ivy,
  fern: (p, b) => plant(p, b, 0.38, 8),
  palm: (p, b) => plant(p, b, 1.19, 92),
  stacked: (p, b) => {
    for (let i = 0; i < 3; i++) {
      const book = group(p, [0, i * 0.047, 0], [0, i * 0.115, 0])
      b.box(book, i % 2 ? '#af6b4c' : '#ceac79', [0, 0.0235, 0], [0.223, 0.047, 0.169], 0.004, 'paper')
      b.box(book, '#ecd4b4', [0, 0.0235, 0.084], [0.209, 0.033, 0.004], 0.002, 'paper')
    }
  },
}
export function buildPiece(node: T.Group, spec: Piece, b: Brush, preset: Preset) {
  if (!Object.hasOwn(builders, spec.variant)) throw Error('Unknown furniture variant ' + spec.variant)
  builders[spec.variant](node, b, preset)
  b.finish()
}
