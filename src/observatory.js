// The watch rooms sit above the existing open circular observation deck.
// Local u follows the roof rake, v faces the viaduct, h starts at deck level.
import {
  T,
  PI,
  add,
  box,
  beam,
  cyl,
  ball,
  ring,
  panel,
  wall,
  stone,
  trim,
  roof,
  iron,
  canvas,
  art,
} from './world.js'
import { windowAt, arch } from './art.js'
import { brass } from './craft.js'

const tau = 2 * PI
const sides = [-1, 1]

function dial() {
  return art(
    canvas(640, 640, (c) => {
      c.translate(320, 320)
      const field = c.createRadialGradient(-42, 13, 13, 0, 0, 319)
      field.addColorStop(0, '#305565')
      field.addColorStop(0.62, '#192d42')
      field.addColorStop(0.701, '#101724')
      field.addColorStop(0.709, '#aa7933')
      field.addColorStop(0.734, '#f4d695')
      field.addColorStop(0.93, '#ffebbd')
      field.addColorStop(0.95, '#3b2b1e')
      field.addColorStop(1, '#121c24')
      const circle = (r, w) => {
        c.beginPath()
        c.arc(0, 0, r, 0, tau)
        c.lineWidth = w
        c.stroke()
      }
      c.fillStyle = field
      c.beginPath()
      c.arc(0, 0, 318, 0, tau)
      c.fill()
      c.strokeStyle = '#ebc16b'
      for (const r of [56, 123, 127, 181, 217, 222]) circle(r, r === 56 ? 4 : 2)
      c.save()
      c.translate(34, -37)
      circle(158, 3)
      circle(146, 2)
      c.restore()
      c.textAlign = 'center'
      c.textBaseline = 'middle'
      c.font = 'bold 45px Georgia,serif'
      const roman = ['XII', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI']
      for (let i = 0; i < 60; i++) {
        if (i % 5 === 0) {
          c.fillStyle = '#211d1b'
          c.fillText(roman[i / 5], 0, -261)
        }
        c.fillStyle = '#523a20'
        c.fillRect(-1.5, -300, 3, i % 5 ? 8 : 14)
        c.fillStyle = '#f8d68b'
        c.fillRect(-1.5, -216, 3, i % 5 ? 7 : 20)
        c.rotate(tau / 60)
      }
      for (let i = 0; i < 104; i++) {
        const t = i * 2.39996,
          r = 58 + (141 * ((i * 23) % 101)) / 101
        const x = Math.sin(t) * r,
          y = Math.cos(t) * r
        c.fillStyle = '#ffe2a2'
        c.fillRect(x - 1.5, y - 1.5, 3, 3)
        if (i % 11 === 0) {
          c.fillRect(x - 1, y - 7, 2, 14)
          c.fillRect(x - 6, y - 1, 12, 2)
        }
      }
      for (let i = 0; i < 12; i++) {
        c.beginPath()
        c.moveTo(-5, -35)
        c.lineTo(0, i % 3 ? -75 : -105)
        c.lineTo(5, -35)
        c.fill()
        c.rotate(tau / 12)
      }
      c.beginPath()
      c.arc(0, 0, 36, 0, tau)
      c.fill()
    }),
  )
}

export function watchRooms(x, y, z, cap, curvedWindow) {
  const yaw = 0.269,
    s = Math.sin(yaw),
    c = Math.cos(yaw)
  const at = (u, h, v) => [x + c * u + s * v, y + h, z - s * u + c * v]
  const block = (mat, u, h, v, w, H, d, slope = 0) => box(mat, ...at(u, h, v), w, H, d, yaw, 1, 0, slope)
  const rod = (m, a, b, d) => beam(m, at(...a), at(...b), d)
  const width = 10.56,
    depth = 9.76,
    sill = 8.02,
    shoulder = 18.83,
    crown = 30.15
  // A rectangular transition course ties the four corbelled stairs into the circular capital.
  block(stone, 0, sill + 0.16, 0, width + 0.47, 0.69, depth + 0.41)
  block(wall, 0, (sill + shoulder) / 2, 0, width, shoulder - sill, depth)
  for (const h of [8.54, 10.28, 17.63, 18.46]) block(trim, 0, h, 0, width + 0.41, 0.227, depth + 0.41)

  // Leaded windows in slender carved frames on all four elevations.
  for (let edge = 0; edge < 4; edge++) {
    const a = yaw + (edge * PI) / 2,
      n = Math.sin(a),
      m = Math.cos(a)
    const face = (edge % 2 ? width : depth) / 2
    for (const side of [-1, 0, 1]) {
      const u = side * 2.509,
        X = x + n * face + m * u,
        Z = z + m * face - n * u
      const type = (edge + side + 1) % 3 === 0 ? 0 : 1
      windowAt(X, y + 13.84, Z, 1.682, 6.19, a, type, false)
      arch(X + 0.063 * n, y + 10.558, Z + 0.063 * m, 1.83, 4.75, 1.83, a, 0.139, 0.26)
      box(trim, X + 0.14 * n, y + 10.568, Z + 0.14 * m, 2.11, 0.289, 0.536, a)
      box(trim, X + 0.086 * n, y + 12.848, Z + 0.086 * m, 0.091, 4.438, 0.143, a)
      box(trim, X + 0.108 * n, y + 13.294, Z + 0.108 * m, 1.693, 0.114, 0.137, a)
      ring(trim, X + 0.124 * n, y + 15.784, Z + 0.124 * m, 0.358, 0.075, a)
      windowAt(X, y + 9.394, Z, 0.462, 1.078, a, 1, false)
    }
    for (const u of [-3.753, -1.258, 1.258, 3.753]) {
      const X = x + n * (face + 0.131) + m * u,
        Z = z + m * (face + 0.131) - n * u
      box(trim, X, y + 13.485, Z, 0.248, 9.915, 0.383, a)
      for (const h of [10.29, 15.38, 17.682]) box(trim, X, y + h, Z, 0.409, 0.25, 0.572, a)
    }
  }
  // Closed gable ends under a long asymmetric slate pitch.
  const highX = 2.47,
    run = width / 2 + highX,
    rise = crown - shoulder
  const outline = new T.Shape()
  outline.moveTo(-width / 2, 0)
  outline.lineTo(width / 2, 0)
  outline.lineTo(width / 2, rise)
  outline.lineTo(highX, rise)
  outline.closePath()
  add(
    new T.ExtrudeGeometry(outline, { depth, bevelEnabled: false }),
    wall,
    ...at(0, shoulder, -depth / 2),
    1,
    1,
    1,
    yaw,
  )
  const slope = Math.atan2(rise, run),
    len = Math.hypot(run, rise)
  block(
    roof,
    highX - run / 2 - 0.069,
    shoulder + rise / 2 + 0.058,
    0,
    len + 0.8,
    0.213,
    depth + 0.743,
    slope,
  )
  block(roof, (width / 2 + highX) / 2, crown + 0.123, 0, width / 2 - highX + 0.374, 0.25, depth + 0.661)
  for (let k = -4; k <= 4; k++)
    rod(
      iron,
      [-width / 2 - 0.176, shoulder + 0.106, k * 1.21],
      [highX - 0.148, crown + 0.122, k * 1.21],
      0.098,
    )
  for (const side of sides) {
    rod(
      trim,
      [-width / 2 - 0.49, shoulder - 0.54, side * 5.223],
      [highX - 0.042, crown + 0.196, side * 5.223],
      0.254,
    )
    block(trim, 3.88, crown, side * 5.085, 3.385, 0.512, 0.472)
    for (const h of [20.952, 24.302, 27.784]) {
      windowAt(...at(width / 2, h, side * 1.548), 1.237, 3.063, yaw + PI / 2, h > 26 ? 0 : 1)
    }
  }
  // A recessed astrolabe face, separate raised hands and a stone archivolt.
  const dialFace = dial()
  for (const side of sides) {
    const C = (du, dh, d) => at(1.365 + side * du, 23.746 + dh, side * (depth / 2 + d))
    const a = side > 0 ? yaw : yaw + PI
    add(new T.CylinderGeometry(2.555, 2.555, 0.312, 48), stone, ...C(0, 0, 0.118), 1, 1, 1, a, 1, PI / 2)
    panel(dialFace, ...C(0, 0, 0.294), 4.589, 4.589, a, 1.08)
    for (const [r, m, t] of [
      [2.47, trim, 0.152],
      [2.224, brass, 0.076],
      [1.585, brass, 0.032],
    ]) {
      ring(m, ...C(0, 0, 0.295), r, t, a)
    }
    for (let i = 0; i < 12; i++) {
      const theta = (i * PI) / 6
      ball(brass, ...C(2.47 * Math.sin(theta), 2.47 * Math.cos(theta), 0.414), 0.088)
    }
    for (const [t, l, w, d] of [
      [-1.14, 1.338, 0.102, 0.426],
      [0.805, 1.942, 0.075, 0.489],
    ]) {
      beam(
        brass,
        C(-0.295 * Math.sin(t), -0.295 * Math.cos(t), d),
        C(l * Math.sin(t), l * Math.cos(t), d),
        w,
      )
      ball(brass, ...C(l * 0.864 * Math.sin(t), l * 0.864 * Math.cos(t), d), 0.094)
    }
    ball(brass, ...C(0, 0, 0.534), 0.162)
    for (const u of [-1.81, 0.086, 1.989])
      windowAt(...at(u, 20.106, (side * depth) / 2), 0.675, 1.74, a, 1)
  }
  // The corner turrets rise to different levels along the pitch. Their bases
  // are built into the gallery walls and stay clear of the viewing platform.
  for (const side of sides)
    for (const end of sides) {
      const east = side === 1
      const H = (east ? 28.676 : 19.422) + end * (east ? 1.723 : 1.043)
      const bottom = east ? 13.76 : 9.271,
        r = east ? 1.051 : 0.877
      const [X, , Z] = at(side * 5.043, 0, end * 4.706)
      cyl(trim, X, y + bottom - 0.891, Z, 0.128, 1.93, r + 0.117, 24)
      cyl(wall, X, y + (bottom + H) / 2, Z, r, H - bottom, r, 32)
      for (const h of [bottom, H - 0.751, H - 0.313])
        cyl(trim, X, y + h, Z, r + 0.025, 0.201, r + 0.177, 32)
      for (let n = 0; n < 4; n++) {
        const a = yaw + Math.atan2(side, end) + (n - 1.5) * 1.058
        curvedWindow(X, Z, r, y + H - 2.131, a, (n + side + 1) % 3 ? 1 : 0)
      }
      cap(X, y + H, Z, r * 1.045, (east ? 8.8 : 6.84) + 0.741 * end)
    }
  // Bell lantern with open pointed lights atop the high side of the roof.
  const [X, , Z] = at(3.287, 0, -1.078)
  cyl(trim, X, y + crown + 0.081, Z, 2.21, 0.572, 2.29, 32)
  cyl(iron, X, y + crown + 0.486, Z, 2.016, 0.202, 2.169, 32)
  cyl(wall, X, y + crown - 1.07, Z, 1.471, 2.408, 2.181, 32)
  for (let i = 0; i < 8; i++) {
    const a = yaw + (i * tau) / 8,
      U = X + Math.sin(a) * 1.79,
      W = Z + Math.cos(a) * 1.79
    cyl(trim, U, y + crown + 1.65, W, 0.163, 2.115, 0.143, 12)
    cyl(trim, U, y + crown + 2.607, W, 0.218, 0.23, 0.239, 12)
    const mid = a + PI / 8
    arch(
      X + Math.sin(mid) * 1.654,
      y + crown + 2.531,
      Z + Math.cos(mid) * 1.654,
      1.37,
      0,
      0.99,
      mid,
      0.156,
      0.214,
    )
  }
  cyl(iron, X, y + crown + 2.87, Z, 0.055, 1.849)
  cyl(brass, X, y + crown + 1.619, Z, 0.548, 0.736, 0.201, 18)
  cyl(brass, X, y + crown + 1.257, Z, 0.649, 0.152, 0.589, 18)
  ball(brass, X, y + crown + 1.123, Z, 0.151)
  cyl(trim, X, y + crown + 3.62, Z, 1.91, 0.29, 2.037, 24)
  cap(X, y + crown + 3.899, Z, 2.031, 6.644)
}
