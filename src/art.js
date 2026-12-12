import { paneLight } from './night.js'
import { tex } from './craft.js'
import {
  T,
  art,
  canvas,
  lion,
  rand,
  range,
  PI,
  box,
  panel,
  beam,
  add,
  trim,
  wall,
  iron,
  gold,
  solid,
  bright,
  glow,
  cyl,
} from './world.js'
const cache = {}
export function glass(k = 0) {
  if (k === 2) return (cache.metGlass ??= art(tex.glass))
  if (cache['g' + k]) return cache['g' + k]
  return (cache['g' + k] = art(
    canvas(256, 640, (c, w, h) => {
      c.fillStyle = '#221d22'
      c.beginPath()
      c.moveTo(0, h)
      c.lineTo(0, 190)
      c.quadraticCurveTo(0, 74, 128, 0)
      c.quadraticCurveTo(256, 74, 256, 190)
      c.lineTo(w, h)
      c.fill()
      c.clip()
      const palettes = [
        ['#ff9d38', '#ffdf84', '#ffd271', '#ffb744'],
        ['#72829e', '#505772', '#403a43', '#272933'],
        ['#d35b32', '#ffc865', '#ef994a', '#6694a9', '#b34138', '#eec984'],
        ['#70a7b8', '#97ccd9', '#ffe3a0', '#6391ab'],
      ]
      const colors = palettes[k],
        n = k > 1 ? 4 : 2
      for (let i = 0; i < n; i++) {
        let x = 12 + (i * 232) / n,
          b = 232 / n - 10
        c.save()
        c.beginPath()
        c.moveTo(x, h - 14)
        c.lineTo(x, 230)
        c.quadraticCurveTo(x, 180, x + b / 2, 138)
        c.quadraticCurveTo(x + b, 180, x + b, 230)
        c.lineTo(x + b, h - 14)
        c.clip()
        for (let j = 0; j < 28; j++)
          for (let l = 0; l < 6; l++) {
            c.fillStyle = colors[Math.floor(rand() * colors.length)]
            let X = x + l * 32 + (j % 2) * 16,
              Y = j * 25
            c.beginPath()
            c.moveTo(X - 15, Y)
            c.lineTo(X, Y - 24)
            c.lineTo(X + 15, Y)
            c.lineTo(X, Y + 24)
            c.fill()
          }
        c.fillStyle = '#4a3329'
        for (let j = 230; j < 640; j += 130) c.fillRect(x, j, b, 6)
        c.restore()
      }
      for (let i = 0; i < 7; i++) {
        c.beginPath()
        c.fillStyle = colors[i % colors.length]
        c.arc(
          128 + (i ? 37 : 0) * Math.sin((i * PI) / 3),
          103 + (i ? 37 : 0) * Math.cos((i * PI) / 3),
          i ? 16 : 18,
          0,
          2 * PI,
        )
        c.fill()
      }
      const g = c.createLinearGradient(0, 0, 0, h)
      g.addColorStop(0, '#210e1666')
      g.addColorStop(0.6, '#210e1600')
      g.addColorStop(1, '#210e1677')
      c.fillStyle = g
      c.fillRect(0, 0, w, h)
    }),
  ))
}
export function windowAt(x, y, z, w, h, rot = 0, k = 0, detail = true) {
  const sx = Math.sin(rot),
    sz = Math.cos(rot)
  paneLight(x, y, z, w, h, rot)
  const lit = Math.sin(x * 3.51 + y * 4.53 + z * 2.46)
  const brightness = k === 2 ? 0.64 : k === 0 ? 1.83 : lit > 0.64 ? 0.49 : 0.11
  panel(glass(k), x + sx * 0.045, y, z + sz * 0.045, w, h, rot, brightness)
  if (detail) {
    box(trim, x + sx * 0.05, y - h / 2, z + sz * 0.05, w + 0.33, 0.16, 0.3, rot)
    for (let a of [-1, 1])
      box(trim, x + a * sz * w * 0.53, y - h * 0.15, z - a * sx * w * 0.53, 0.09, h * 0.7, 0.18, rot)
  }
}
export function rose(x, y, z, r, rot = 0) {
  if (!cache.rose)
    cache.rose = art(
      canvas(512, 512, (c) => {
        c.translate(256, 256)
        c.fillStyle = '#302421'
        c.beginPath()
        c.arc(0, 0, 256, 0, PI * 2)
        c.fill()
        for (let i = 0; i < 16; i++) {
          c.rotate(PI / 8)
          for (let [d, a, b, color] of [
            [190, 29, 53, '#edaa55'],
            [175, 19, 33, '#9d4030'],
            [119, 15, 38, '#78afb6'],
            [65, 8, 19, '#ffdb7a'],
            [221, 11, 10, '#fadd93'],
          ]) {
            c.beginPath()
            c.ellipse(0, d, a, b, 0, 0, PI * 2)
            c.fillStyle = color
            c.fill()
            c.save()
            c.clip()
            c.globalAlpha = 0.62
            c.drawImage(tex.glass.image, -a, d - b, 2 * a, 2 * b)
            c.restore()
          }
        }
        c.beginPath()
        c.arc(0, 0, 36, 0, PI * 2)
        c.fill()
      }),
    )
  panel(cache.rose, x, y, z, 2 * r, 2 * r, rot)
}
export function banner(x, y, z, w, h, rot = 0, k = 0) {
  if (!cache['b' + k])
    cache['b' + k] = art(
      canvas(384, 1024, (c, W, H) => {
        c.beginPath()
        c.moveTo(0, 0)
        c.lineTo(W, 0)
        c.lineTo(W, 880)
        c.lineTo(192, H)
        c.lineTo(0, 880)
        c.clip()
        c.fillStyle = ['#97172a', '#135344', '#174178', '#ae6c19'][k]
        c.fillRect(0, 0, W, H)
        c.strokeStyle = '#efb957'
        for (const a of [9, 24, 32]) {
          c.lineWidth = a == 24 ? 3 : 7
          c.beginPath()
          c.moveTo(a, 0)
          c.lineTo(a, 880 - a * 0.6)
          c.lineTo(192, 1024 - a * 1.3)
          c.lineTo(384 - a, 880 - a * 0.6)
          c.lineTo(384 - a, 0)
          c.stroke()
        }
        for (let Y of [60, 86, 823, 844]) c.fillRect(0, Y, W, 4)
        c.fillStyle = '#fbd383'
        c.strokeStyle = '#e5ac54'
        for (let i = 0; i < 22; i++) {
          let x = 43 + i * 14
          for (let Y of [106, 797]) {
            c.beginPath()
            c.moveTo(x, Y - 12)
            c.lineTo(x + 4, Y)
            c.lineTo(x, Y + 12)
            c.lineTo(x - 4, Y)
            c.fill()
          }
        }
        for (let Y of [75, 821, 881]) {
          c.lineWidth = 4
          c.beginPath()
          c.moveTo(34, Y)
          c.lineTo(350, Y)
          c.stroke()
        }
        for (let Y of [172, 722, 916]) {
          c.beginPath()
          for (let i = 0; i < 8; i++) {
            let a = (PI * i) / 4,
              R = i % 2 ? 9 : 42
            c.lineTo(192 + Math.sin(a) * R, Y + Math.cos(a) * R)
          }
          c.fill()
        }
        if (!k) c.drawImage(lion, 44, 259, 296, 362)
        else {
          // Embroidered animal devices, drawn for these banners.
          c.save()
          c.translate(192, 434)
          c.fillStyle = c.strokeStyle = k === 1 ? '#dddfd5' : k === 3 ? '#281910' : '#f4c073'
          if (k === 1) {
            c.lineCap = 'round'
            c.lineWidth = 28
            c.beginPath()
            c.moveTo(58, -129)
            c.bezierCurveTo(-80, -195, -124, -42, -12, -14)
            c.bezierCurveTo(164, 34, 42, 156, -52, 99)
            c.bezierCurveTo(-154, 39, -83, 24, -25, 40)
            c.stroke()
            c.beginPath()
            c.moveTo(-37, 92)
            c.quadraticCurveTo(55, 157, -68, 189)
            c.quadraticCurveTo(12, 154, -37, 92)
            c.fill()
            c.beginPath()
            c.ellipse(68, -117, 46, 23, 0.54, 0, 2 * PI)
            c.fill()
            c.fillStyle = '#182f27'
            c.beginPath()
            c.arc(81, -117, 5, 0, PI * 2)
            c.fill()
            c.beginPath()
            c.moveTo(97, -93)
            c.lineTo(111, -76)
            c.lineTo(126, -78)
            c.lineWidth = 4
            c.stroke()
          } else if (k === 2) {
            for (let s of [-1, 1]) {
              c.save()
              c.scale(s, 1)
              for (let i = 0; i < 9; i++) {
                c.beginPath()
                c.moveTo(7, 46 - i * 9)
                c.quadraticCurveTo(89, -36 - i * 8, 140, -161 + i * 23)
                c.quadraticCurveTo(73, 23 + i * 11, 7, 55 - i * 6)
                c.fill()
              }
              c.beginPath()
              c.moveTo(0, 30)
              c.lineTo(65, 160)
              c.lineTo(12, 141)
              c.lineTo(0, 183)
              c.fill()
              c.restore()
            }
            c.beginPath()
            c.ellipse(0, 0, 31, 89, 0, 0, 2 * PI)
            c.fill()
            c.beginPath()
            c.moveTo(-21, -65)
            c.quadraticCurveTo(15, -145, 58, -91)
            c.lineTo(32, -87)
            c.lineTo(22, -46)
            c.fill()
          } else {
            c.beginPath()
            c.ellipse(-16, 0, 113, 75, -0.19, 0, PI * 2)
            c.fill()
            c.beginPath()
            c.moveTo(48, -74)
            c.lineTo(143, -3)
            c.lineTo(80, 7)
            c.lineTo(16, -17)
            c.fill()
            for (let x of [-85, 36]) {
              c.beginPath()
              c.moveTo(x - 28, 31)
              c.lineTo(x + 7, 41)
              c.lineTo(x + 27, 103)
              c.lineTo(x - 11, 96)
              c.fill()
            }
            c.fillStyle = '#dbc991'
            c.beginPath()
            c.moveTo(38, -67)
            c.lineTo(89, -48)
            c.lineTo(130, -7)
            c.lineTo(79, -30)
            c.fill()
            c.fillStyle = '#18100c'
            c.beginPath()
            c.arc(89, -29, 7, 0, PI * 2)
            c.fill()
          }
          c.restore()
        }
        for (let i = 0; i < W; i++) {
          c.fillStyle =
            'rgba(14,0,9,' +
            (0.27 + 0.19 * Math.sin(i * 0.064) + 0.05 * Math.cos(i * 0.11) + rand() * 0.047) +
            ')'
          c.fillRect(i, 0, 1, H)
        }
        for (let i = 0; i < 22000; i++) {
          c.fillStyle = rand() > 0.5 ? '#fff1' : '#0002'
          c.fillRect(rand() * W, rand() * H, 1, 3)
        }
      }),
    )
  const cloth = new T.PlaneGeometry(w, h, 26, 12),
    p = cloth.attributes.position
  for (let i = 0; i < p.count; i++) {
    let u = p.getX(i) / w,
      v = 0.5 - p.getY(i) / h
    p.setZ(i, w * (0.022 * Math.sin(19 * u + v) + 0.05 * v * Math.cos(6 * u + v)))
    p.setX(i, w * (u + v * 0.018 * Math.sin(v * 5)))
    p.setY(i, p.getY(i) + 0.018 * w * v * Math.cos(u * 21))
  }
  cloth.computeVertexNormals()
  add(cloth, cache['b' + k], x, y, z, 1, 1, 1, rot)
  box(gold, x, y + h / 2, z, w * 1.22, 0.068, 0.068, rot)
}
export function arch(x, y, z, width, spring, rise, rot = 0, thick = 0.25, depth = 0.55, m = trim) {
  const point = (u, v) => [x + Math.cos(rot) * u, y + v, z - Math.sin(rot) * u]
  for (let side of [-1, 1]) {
    const r = (side * width) / 2
    if (spring > 0) {
      box(m, ...point(r, spring / 2), thick, spring, depth, rot)
      for (let h of [0.14, spring - 0.11]) box(m, ...point(r, h), thick * 1.7, 0.24, depth + 0.16, rot)
    }
    let last = point(r, spring)
    for (let i = 1; i <= 9; i++) {
      let t = i / 9,
        p = point(r * (1 - t * t), spring + rise * (1.46 * t - 0.46 * t * t))
      const angle = Math.atan2(
        last[0] * Math.cos(rot) - last[2] * Math.sin(rot) - p[0] * Math.cos(rot) + p[2] * Math.sin(rot),
        p[1] - last[1],
      )
      box(
        m,
        ...p.map((v, j) => (v + last[j]) / 2),
        thick,
        Math.hypot(...p.map((v, j) => v - last[j])) + thick * 0.18,
        depth,
        rot,
        1,
        0,
        angle,
      )
      last = p
    }
  }
}
export function door(x, y, z, width, h, opening = 3.6, rot = 0, depth = 0.54) {
  for (let a of [-1, 1])
    box(
      wall,
      x + (Math.cos(rot) * a * (width + opening)) / 4,
      y + h / 2,
      z - (Math.sin(rot) * a * (width + opening)) / 4,
      (width - opening) / 2,
      h,
      depth,
      rot,
    )
  const s = opening * 0.8,
    r = opening * 0.59
  box(wall, x, y + (h + s + r) / 2, z, opening, h - s - r, depth, rot)
  for (let a of [-1, 1]) {
    let shape = new T.Shape()
    shape.moveTo(0, s + r)
    shape.lineTo((a * opening) / 2, s + r)
    shape.lineTo((a * opening) / 2, s)
    for (let i = 0; i <= 12; i++) {
      let t = i / 12
      shape.lineTo(((a * opening) / 2) * (1 - t * t), s + r * (1.46 * t - 0.46 * t * t))
    }
    const geo = new T.ExtrudeGeometry(shape, { depth, bevelEnabled: false })
    add(geo, wall, x - (Math.sin(rot) * depth) / 2, y, z - (Math.cos(rot) * depth) / 2, 1, 1, 1, rot)
  }
  arch(x, y, z, opening, s, r, rot, 0.28, depth + 0.3)
}
export function plaque(text, x, y, z, rot = 0, w = 3) {
  if (!cache[text]) {
    cache[text] = art(
      canvas(640, 110, (c) => {
        c.fillStyle = '#201919'
        c.fillRect(0, 0, 640, 110)
        c.strokeStyle = '#b7904b'
        c.lineWidth = 3
        c.strokeRect(6, 6, 628, 98)
        c.strokeRect(13, 13, 614, 84)
        c.fillStyle = '#ffe2a3'
        c.font = '46px Cinzel,serif'
        c.textAlign = 'center'
        c.fillText(text, 320, 72, 566)
      }),
    )
    cache[text].side = T.FrontSide
  }
  panel(cache[text], x, y, z, w, w * 0.172, rot)
}
