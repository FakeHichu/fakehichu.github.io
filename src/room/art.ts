import { paint, random } from './model'
import { portfolio } from '../content/portfolio'
import { cloud } from './artPath'
export function landscape(seed = 12) {
  const r = random(seed)
  return paint(1024, 576, (c) => {
    const g = c.createLinearGradient(0, 0, 0, 480)
    const palette =
      seed === 12
        ? ['#121c43', '#355388', '#8096bd', '#feb583']
        : seed % 2
          ? ['#364559', '#84808c', '#ffb767', '#ffd592']
          : ['#152c4b', '#45727f', '#79b1b1', '#ffe0b3']
    palette.forEach((v, i) => g.addColorStop(i / 3, v))
    c.fillStyle = g
    c.fillRect(0, 0, 1024, 576)
    c.fillStyle = '#ffebcd'
    for (let i = 0; i < 220; i++) c.fillRect(r() * 1024, r() * 300, r() * 3, r() * 3)
    c.beginPath()
    c.shadowColor = '#ffc88a'
    c.shadowBlur = 53
    c.arc(663, 202, 61, 0, Math.PI * 2)
    c.fill()
    c.shadowBlur = 0
    for (let j = 0; j < 5; j++) {
      c.fillStyle = ['#63658a', '#454e74', '#2b3c62', '#172545', '#0d162e'][j]
      let n = 0
      c.beginPath()
      c.moveTo(0, 576)
      for (let i = 0; i <= 1024; i += 2) {
        n = n * 0.975 + r() * 9 - 4.5
        const y = 320 + j * 48 + n + Math.sin(i / 120 + seed + j * 3) * 57 + i * 0.04
        c.lineTo(i, y)
        if (j >= 3 && r() < 0.28) {
          const h = r() ** 4 * 140 + 8
          for (let b = 0; b < 8; b++) {
            c.lineTo(i + h * 0.13 * (1 - b / 8), y - (b * h) / 8)
            c.lineTo(i, y - (b * h) / 8)
          }
          c.lineTo(i, y - h)
        }
      }
      c.lineTo(1024, 576)
      c.fill()
    }
    if (seed === 12) {
      c.fillStyle = '#eef5ff'
      c.font = '500 25px sans-serif'
      portfolio.projects.forEach(({ name, id }, i) => {
        c.save()
        c.translate(41 + Math.floor(i / 3) * 216, 56 + (i % 3) * 116)
        if (id === 'room') {
          c.scale(2.4, 2.4)
          c.strokeStyle = '#fff4cf'
          c.lineWidth = 1.6
          c.stroke(new Path2D(cloud))
          c.scale(1 / 2.4, 1 / 2.4)
        } else {
          c.fillStyle = i === 1 ? '#ffb87b' : '#88dacf'
          c.fillRect(2, 12, 52, 33)
          c.fillRect(2, 6, 25, 7)
        }
        c.fillStyle = 'white'
        c.fillText(id === 'honeypot' ? 'Honeypot' : name, -10, 77)
        c.restore()
      })
    }
  })
}
export function sky() {
  return paint(1536, 1024, (c) => {
    const r = random(31),
      g = c.createLinearGradient(0, 0, 0, 740)
    ;['#030e2d', '#0d2a58', '#244f90', '#659ecc', '#e3bcba'].forEach((v, i) =>
      g.addColorStop(i * 0.25, v),
    )
    c.fillStyle = g
    c.fillRect(0, 0, 1536, 1024)
    for (let j = 0; j < 55; j++) {
      const x = r() * 1536,
        y = 170 + r() * 430,
        w = r() * 290 + 50
      c.fillStyle = 'rgba(5,17,59,.07)'
      c.beginPath()
      c.ellipse(x, y, w, 10 + r() * 34, 0, 0, Math.PI * 2)
      c.fill()
    }
  })
}
export function skyline(seed: number) {
  const r = random(seed)
  return paint(2048, 768, (c) => {
    let x = 0
    while (x < 2048) {
      const y = 150 + r() * 230,
        w = 55 + r() * 142
      const face = c.createLinearGradient(0, y, 0, y + 350)
      face.addColorStop(0, seed === 1 ? '#315889' : seed === 2 ? '#1e3967' : '#10294c')
      face.addColorStop(1, seed === 1 ? '#243559' : seed === 2 ? '#131f49' : '#060f24')
      c.fillStyle = face
      c.fillRect(x, y, w + 1, 768)
      c.fillRect(x - 5, y - 5, w + 10, 7)
      c.fillRect(x + 15, y - 28, 37, 30)
      if (r() < 0.6) {
        c.fillRect(x + w * 0.65, y - 51, 29, 51)
        c.fillRect(x + w * 0.65 + 4, y - 55, 20, 6)
        for (let i = 0; i < 4; i++) {
          c.fillStyle = '#43579955'
          c.fillRect(x + w * 0.65, y - 46 + i * 10, 29, 2)
        }
      }
      if (r() < 0.56) {
        c.fillRect(x + w * 0.4, y - 89, 2, 90)
        c.fillRect(x + w * 0.4 - 13, y - 81, 26, 2)
      }
      for (let i = x + 11; i < x + w - 13; i += 25)
        for (let j = y + 13; j < 760; j += 37) {
          const lit = r()
          c.fillStyle =
            lit > 0.89 ? '#ffbe70' : lit > 0.81 ? '#ce966f' : lit > 0.72 ? '#667db0' : '#060f3055'
          if (lit > 0.86) {
            c.shadowBlur = seed === 1 ? 25 : 15
            c.shadowColor = '#ffaf65'
          }
          c.fillRect(i, j, 12, 16)
          c.shadowBlur = 0
          c.fillStyle = '#0c183777'
          c.fillRect(i + 5, j, 1, 16)
        }
      x += w
    }
    c.fillStyle = c.strokeStyle = '#091831'
    if (seed === 3) {
      for (const x of [385, 700, 1230, 1620]) {
        const y = 119 + r() * 150
        c.lineWidth = 12
        c.beginPath()
        c.moveTo(x, y)
        c.quadraticCurveTo(x + 70, y + 180, x + 52, y + 630)
        c.stroke()
        for (let j = 0; j < 12; j++) {
          const len = (r() * 122 + 47) * (j % 2 ? 1 : -1),
            lift = r() * 156 - 5
          c.lineWidth = 4
          c.beginPath()
          c.moveTo(x, y)
          for (let i = 0; i < 60; i++) {
            const t = i / 60,
              px = x + len * t,
              py = y - lift * t + t * t * 135
            c.lineTo(px, py)
            if (i % 2 === 0) {
              const h = Math.sin(t * 3.08) * (r() * 17 + 18)
              const sign = Math.sign(len)
              c.lineTo(px + sign * 10, py + h)
              c.lineTo(px + sign * 3, py)
            }
          }
          c.stroke()
        }
      }
      for (let j = 0; j < 3; j++) {
        c.lineWidth = 2
        c.beginPath()
        c.moveTo(0, 32 * j)
        c.quadraticCurveTo(1040, 540, 2048, -160 + j * 82)
        c.stroke()
      }
    }
  })
}
export function droplets() {
  const r = random(782)
  return paint(768, 1024, (c) => {
    for (let i = 0; i < 1700; i++) {
      const x = r() * 768,
        y = r() * 1024,
        s = 0.5 + r() ** 4 * 3.5
      c.fillStyle = '#00091e60'
      c.beginPath()
      c.ellipse(x, y, s, s * 1.45, 0, 0, Math.PI * 2)
      c.fill()
      c.fillStyle = '#c0e0ffb0'
      c.fillRect(x - s * 0.55, y + s * 0.52, s, s * 0.53)
      if (r() < 0.05) {
        c.strokeStyle = '#99cfff39'
        c.lineWidth = s * 0.69
        c.beginPath()
        c.moveTo(x, y)
        for (let j = 1; j < 16; j++) c.lineTo(x + Math.sin(j / 3) * 3 + j * 0.27, y - j * 6)
        c.stroke()
      }
    }
  })
}

export function photograph(i: number) {
  return paint(300, 300, (c) => {
    const r = random(i + 33)
    c.fillStyle = ['#8bbcbc', '#e7ad79', '#46689b'][i]
    c.fillRect(0, 0, 300, 300)
    if (i === 0) {
      c.shadowBlur = 0
      for (let j = 0; j < 5; j++) {
        c.fillStyle = ['#e3d2b0', '#6596a1', '#385678', '#23465d', '#0d2233'][j]
        c.beginPath()
        c.moveTo(0, 300)
        for (let x = 0; x <= 301; x++)
          c.lineTo(x, 130 + j * 37 + 42 * Math.cos(x * 0.013 + j * 3) + 7 * r())
        c.lineTo(300, 300)
        c.fill()
      }
    } else if (i === 1) {
      c.fillStyle = '#fef5c2'
      c.beginPath()
      c.arc(101, 130, 71, 0, 7)
      c.fill()
      for (let x = 0; x < 300; x += 25) {
        c.fillStyle = '#26273e'
        c.fillRect(x, r() * 113 + 143, 26, 200)
      }
      c.fillRect(169, 83, 21, 171)
      c.fillRect(142, 58, 76, 49)
      c.fillRect(150, 50, 60, 10)
    } else {
      for (let j = 0; j < 110; j++) {
        c.fillStyle = '#fbd196'
        c.fillRect(r() * 300, r() * 300, r() * 7, 4)
      }
      for (let j = 0; j < 6; j++) {
        const x = r() * 320
        c.fillStyle = '#0e2335'
        const h = r() * 165
        for (let k = 0; k < 26; k++) c.fillRect(x - k * 1.72, h + 7 * k, k * 3.46, 180)
      }
    }
  })
}
export function printArt() {
  return paint(420, 380, (c) => {
    c.fillStyle = '#233941'
    c.fillRect(0, 0, 420, 380)
    c.fillStyle = '#dc8551'
    c.beginPath()
    c.arc(233, 151, 106, 0, Math.PI * 2)
    c.fill()
    const r = random(217)
    for (let i = 0; i < 5; i++) {
      c.fillStyle = ['#e8b778', '#c98a53', '#916955', '#485354', '#192a37'][i]
      c.beginPath()
      c.moveTo(0, 380)
      for (let x = 0; x <= 424; x += 2)
        c.lineTo(x, 206 + 32 * i + Math.cos(x * 0.012 + i) * 49 + r() * 6)
      c.lineTo(420, 380)
      c.fill()
    }
    c.fillStyle = '#fff0d3'
    c.textAlign = 'center'
    c.font = '24px serif'
    c.fillText('W E S T E R N   G H A T S', 210, 357)
  })
}
