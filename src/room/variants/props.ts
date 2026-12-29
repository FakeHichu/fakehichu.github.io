import { cloud } from '../artPath'
import * as T from 'three'
import { flat, group, paint, panel, type Brush } from '../model'
import { droplets, landscape } from '../art'
import { glass } from '../layouts'
import { materials } from '../finishes'
import { plant } from '../furniture'
import { windowDress } from '../shell'
import { lamp } from './lamps'
import type { Binding } from '../objects'
import { portfolio } from '../../content/portfolio'

function notebook(p: T.Group, { box, shadow }: Brush) {
  shadow(p, [0, 0.002, 0], 0.5, 0.36)
  box(p, '#813625', [0, 0.011, 0], [0.307, 0.015, 0.217], 0.005)
  box(p, '#fae0aa', [0, 0.022, 0], [0.297, 0.022, 0.208], 0.005, 'paper')
  const cover = group(p, [-0.148, 0.033, 0])
  cover.name = 'cover'
  const page = paint(600, 420, (c) => {
    c.fillStyle = '#ffedc7'
    c.fillRect(0, 0, 600, 420)
    for (let i = 0; i < 14; i++) {
      c.fillStyle = '#b5a58a'
      c.fillRect(45, 41 + i * 26, 508, 1)
    }
    c.save()
    c.translate(378, 169)
    c.scale(6, 6)
    c.lineWidth = 0.85
    c.strokeStyle = '#405275'
    c.stroke(new Path2D(cloud))
    c.restore()
    c.fillStyle = '#59412e'
    c.font = 'italic 35px serif'
    c.fillText('02:17 AM', 62, 85)
  })
  panel(p, page, [0, 0.0336, 0], 0.29, 0.202, flat).name = 'paper'
  const title = paint(600, 420, (c) => {
    c.fillStyle = '#d9a464'
    c.fillRect(0, 0, 600, 420)
    c.fillStyle = '#f9e1ae'
    c.fillRect(125, 98, 327, 153)
    c.font = 'italic 65px serif'
    c.fillStyle = '#573626'
    c.fillText('Journal', 180, 195)
    c.fillStyle = '#673527'
    c.fillRect(524, 0, 15, 420)
  })
  const label = panel(cover, title, [0.149, 0.006, 0], 0.3, 0.211, flat)
  label.name = 'paper'
  label.material.side = T.DoubleSide
  const note = paint(512, 74, (c) => {
    c.font = 'italic 31px serif'
    c.fillStyle = '#502e25'
    c.fillText(portfolio.firstLight, 8, 43)
  })
  panel(cover, note, [0.134, 0.007, 0.057], 0.22, 0.032, flat, true).name = 'note'
  box(p, '#9c3624', [0.078, 0.018, 0.126], [0.018, 0.005, 0.06])
}
function display(p: T.Group, { box, shadow, wire }: Brush) {
  shadow(p, [0, 0.002, 0.045], 0.57, 0.32)
  shadow(p, [0, 0.001, 0], 0.38, 0.24, 0.98)
  box(p, '#383443', [0, 0.014, 0], [0.265, 0.025, 0.174], 0.012, 3)
  box(p, '#46404a', [0, 0.163, -0.04], [0.067, 0.3, 0.034], 0.008, 3)
  box(p, '#1c1923', [0, 0.304, 0], [0.695, 0.41, 0.044], 0.013, 'paintedMetal')
  panel(p, landscape(), [0, 0.31, 0.023], 0.663, 0.37).name = 'screen'
  box(p, '#b5e7fc', [0.3, 0.113, 0.023], [0.011, 0.003, 0.002], 0, 'indicator')
  wire(
    p,
    '#130e19',
    [
      [0.04, 0.23, -0.03],
      [0.07, 0.015, -0.091],
      [-0.065, 0.012, -0.173],
      [-0.07, -0.25, -0.2],
    ],
    0.006,
  )
}
function digital(p: T.Group, { box, shadow }: Brush) {
  shadow(p, [0, 0.001, 0], 0.303, 0.185)
  box(p, '#774328', [0, 0.054, 0], [0.205, 0.105, 0.088], 0.015, 1)
  box(p, '#190f1a', [0, 0.054, 0.042], [0.19, 0.091, 0.012], 0.009)
  for (const am of [true, false]) {
    const face = paint(448, 180, (c) => {
      c.fillStyle = '#180e19'
      c.fillRect(0, 0, 448, 180)
      c.fillStyle = '#ffc779'
      c.font = 'bold 119px monospace'
      c.fillText(portfolio.time, am ? 16 : 42, 130)
      c.font = 'bold 38px sans-serif'
      if (am) c.fillText('AM', 374, 129)
    })
    panel(p, face, [0, 0.054, 0.049], 0.179, 0.076).name = am ? 'twelve' : 'full'
  }
}
function walnut(p: T.Group, b: Brush) {
  p.name = 'slide'
  const { box, wire } = b
  box(p, '#874128', [0, 0, 0], [0.455, 0.138, 0.032], 0.007, 1)
  box(p, '#e3a556', [0, 0.014, 0.038], [0.155, 0.019, 0.024], 0.007, 3)
  for (const s of [-1, 1]) {
    box(p, '#ae7146', [s * 0.065, 0.014, 0.026], [0.016, 0.016, 0.034], 0, 3)
    box(p, '#a56035', [s * 0.215, -0.01, -0.25], [0.018, 0.111, 0.491], 0.004, 1)
  }
  box(p, '#a96232', [0, -0.057, -0.254], [0.432, 0.018, 0.49], 0, 1)
  box(p, '#eed8ae', [0, -0.038, -0.165], [0.263, 0.012, 0.168], 0.005, 0, [0, 0.12, 0])
  wire(
    p,
    '#876340',
    [
      [-0.13, -0.031, -0.237],
      [0.008, -0.026, -0.142],
      [0.12, -0.031, -0.25],
    ],
    0.002,
  )
  panel(
    p,
    paint(96, 96, (c) => {
      c.scale(4, 4)
      c.lineWidth = 1.8
      c.strokeStyle = '#394465'
      c.stroke(new Path2D(cloud))
    }),
    [0, -0.022, -0.19],
    0.108,
    0.108,
    flat,
    true,
  )
}
function rainy(p: T.Group, b: Brush) {
  const { box } = b
  windowDress(p, b)
  const { width: w, height: h } = glass
  plant(group(p, [-0.265 * w, -h / 2 + 0.032, 0.15]), b, 0.39, 143)
  for (const s of [1, -1]) {
    box(p, '#70514b', [(s * w) / 2, 0, 0.015], [0.079, h + 0.1, 0.164], 0.008, 1)
    box(p, '#805046', [0, (s * h) / 2, 0.015], [w, 0.084, 0.164], 0.008, 1)
    box(p, '#2b2838', [((s * w) / 2) * 0.93, 0, 0.031], [0.035, h, 0.038])
  }
  box(p, '#363040', [0, 0, 0.048], [0.047, h, 0.073], 0.004)
  box(p, '#363040', [0, 0.37, 0.043], [w, 0.043, 0.073], 0.004)
  box(p, '#96644d', [0, -h / 2, 0.086], [w + 0.18, 0.064, 0.283], 0.008, 1)
  panel(p, droplets(), [0, 0, -0.014], w - 0.08, h - 0.09, undefined, true).name = 'drops'
  const sheen = paint(384, 384, (c) => {
    const g = c.createLinearGradient(0, 0, 384, 168)
    ;['#e6f6ff', '#6e9ec460', '#acd1e2bb', '#52679833', '#e2efff55'].forEach((v, i) =>
      g.addColorStop(i / 4, v),
    )
    c.fillStyle = g
    c.fillRect(0, 0, 384, 384)
    c.fillStyle = '#ffffff65'
    c.fillRect(30, 0, 3, 384)
  })
  const pane = panel(p, sheen, [0, 0, -0.018], w - 0.08, h - 0.09, undefined, true)
  pane.name = 'glass'
  pane.material.opacity = materials.glass.opacity
  pane.material.color.set(materials.glass.base)
  box(p, '#c5a361', [0.056, -0.347, 0.087], [0.022, 0.158, 0.025], 0.009, 3)
  box(p, '#766146', [0.04, -0.282, 0.076], [0.056, 0.029, 0.023], 0.005, 3)
}
function card(p: T.Group, b: Brush) {
  b.box(p, '#393645', [0, 0.008, 0], [0.144, 0.016, 0.093], 0.005)
  const texture = paint(336, 200, (c) => {
    c.fillStyle = '#ded2b7'
    c.fillRect(0, 0, 336, 200)
    c.fillStyle = '#3c5260'
    c.fillRect(0, 0, 336, 43)
    c.font = 'bold 30px sans-serif'
    c.fillText(portfolio.name, 106, 120)
    c.beginPath()
    c.arc(59, 111, 24, 0, Math.PI * 2)
    c.fill()
    c.fillRect(28, 156, 280, 2)
  })
  panel(p, texture, [0, 0.017, 0], 0.135, 0.085, flat)
}
function phone(p: T.Group, b: Brush) {
  b.box(p, '#43434a', [0, 0.01, 0], [0.079, 0.02, 0.146], 0.009, 'paintedMetal')
  const texture = paint(96, 174, (c) => {
    const g = c.createLinearGradient(0, 0, 96, 174)
    g.addColorStop(0, '#243b5b')
    g.addColorStop(1, '#111823')
    c.fillStyle = g
    c.fillRect(0, 0, 96, 174)
    c.fillStyle = '#dfbe90'
    c.font = '25px serif'
    c.fillText('02:17', 18, 54)
    c.strokeStyle = '#a5c3d1'
    c.strokeRect(32, 105, 32, 24)
    c.beginPath()
    c.moveTo(32, 105)
    c.lineTo(48, 119)
    c.lineTo(64, 105)
    c.stroke()
  })
  panel(p, texture, [0, 0.021, 0], 0.068, 0.133, flat)
}
function medal(p: T.Group, b: Brush) {
  b.box(p, '#713c36', [0, 0.071, -0.012], [0.034, 0.159, 0.008], 0.002, 'cotton', [0, 0, 0.08])
  b.cyl(p, '#ba9150', [0, -0.034, 0], 0.047, 0.047, 0.011, 'paintedMetal', [Math.PI / 2, 0, 0])
  b.cyl(p, '#efd195', [0, -0.034, 0.007], 0.027, 0.027, 0.007, 'paintedMetal', [Math.PI / 2, 0, 0])
}
export const renderers: Record<Binding['variant'], (p: T.Group, b: Brush) => void> = {
  card,
  phone,
  medal,
  shelfMarker: () => {},
  doorMarker: () => {},
  enamelArc: (p, b) => lamp(p, b, 'enamelArc'),
  pleated: (p, b) => lamp(p, b, 'pleated'),
  display,
  notebook,
  digital,
  walnut,
  rainy,
}
