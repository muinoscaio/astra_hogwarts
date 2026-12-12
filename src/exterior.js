import { firmament } from './loch.js'
import { crag, highlands, roofscape } from './highlands.js'
import { additions, clockExterior, archiveExterior } from './campus.js'
import { distant } from './grove.js'
import { spire } from './airspace.js'
import { garden } from './architecture.js'
import {
  T,
  V,
  PI,
  scene,
  sky,
  frames,
  range,
  rand,
  box,
  cyl,
  beam,
  ball,
  add,
  wall,
  trim,
  rocky,
  roof,
  wood,
  stone,
  floor,
  gold,
  iron,
  dark,
  bright,
  group,
  glow,
  pool,
  lamp,
  stop,
  blockAt,
  ring,
} from './world.js'
import { windowAt, banner, arch, door, rose, plaque } from './art.js'
const both = [-1, 1]
function landscape() {
  firmament()
  group('cliffs')
  highlands()
  const boulder = crag()
  for (let i = 0; i < 430; i++) {
    const a = rand() * PI * 2,
      r = range(0.66, 1.14),
      x = Math.cos(a) * 61 * r,
      z = -11 + Math.sin(a) * 45 * r
    const y = -3 - (r - 0.65) * 30,
      width = range(4, 12),
      height = range(15, 21)
    const scaleZ = range(5, 13),
      v = range(0.45, 1),
      tilt = range(-0.22, 0.22)
    if (z + scaleZ > 20 && x + width > 3) continue
    add(boulder, rocky, x, Math.min(y - 15, -1.22 * height - 0.56), z, width, height, scaleZ, a, v, tilt)
  }
  for (let i = 0; i < 215; i++) {
    const x = range(-74, 74),
      z = range(24, 38),
      Y = -5 - (z - 24) * 1.12 + range(-3, 0.41),
      h = range(2, 10)
    if (Math.abs(x) < 9 || Math.abs(x) > 60) continue
    if (x > 0) {
      rand()
      rand()
      rand()
      continue
    }
    distant(x, Y - 2.1, z, h * 1.21, i)
  }
  group('castle')
}
function peak(x, y, z, r, h, n = 20) {
  cyl(roof, x, y + h * 0.07, z, r * 1.13, h * 0.14, r * 0.83, n)
  cyl(roof, x, y + h * 0.57, z, r * 0.84, h * 0.862, 0.035, n)
  for (let k of [0.14, 0.38, 0.66, 0.89])
    cyl(iron, x, y + h * k, z, r * (1 - k) * 0.99 + 0.038, 0.106, undefined, n)
  cyl(iron, x, y + h + 0.63, z, 0.069, 1.8, 0.025, 7)
  ball(gold, x, y + h + 0.14, z, 0.185)
  if (r > 4) {
    for (let i = 0; i < 10; i++) {
      let a = (i * PI) / 5,
        X = x + r * 0.82 * Math.sin(a),
        Z = z + r * 0.82 * Math.cos(a)
      cyl(wood, X, y + 1, Z, 0.58, 2, 0.55, 8)
      cyl(roof, X, y + 3.26, Z, 0.72, 2.62, 0, 8)
      windowAt(
        X + 0.55 * Math.sin(a),
        y + 1.16,
        Z + 0.55 * Math.cos(a),
        0.48,
        1.24,
        a,
        i % 3 ? 1 : 0,
        false,
      )
    }
  }
}
function tower(x, z, r, h, cap, base = -5, style = 0) {
  spire(x, z, r, h, cap)
  const n = r > 4 ? 48 : 24
  cyl(wall, x, (h + base) / 2, z, r, h - base, r, n)
  for (let a of [h - 1.55, h - 0.93, h - 0.27, h * 0.53, base + 1.1])
    if (a > base) cyl(trim, x, a, z, r + 0.06, 0.32, r + 0.27, n)
  const count = Math.max(5, Math.floor(r * 1.82))
  for (let j = 0; j < count; j++) {
    const a = (j * 2 * PI) / count,
      s = Math.sin(a),
      c = Math.cos(a)
    for (let Y = h - 4.1; Y > base + 1.6; Y -= 5.3) {
      windowAt(
        x + r * s,
        Y,
        z + r * c,
        Math.min(0.96, r * 0.52),
        r > 3 ? 2.72 : 1.94,
        a,
        rand() > 0.48 ? 1 : 0,
        false,
      )
    }
    if (r >= 3 && h > 18) {
      const u = ((j + 0.5) * 2 * PI) / count,
        sn = Math.sin(u),
        cs = Math.cos(u)
      const R = r + 0.146
      box(trim, x + sn * R, h - 1.18, z + cs * R, 0.334, 2.244, 0.317, u)
      cyl(trim, x + sn * R, h - 2.46, z + cs * R, 0.056, 0.714, 0.245, 9)
      if (j % 2 === 0) {
        cyl(roof, x + sn * R, h + 1.86, z + cs * R, 0.543, 4.27, 0.023, 12)
        ball(gold, x + sn * R, h + 4.025, z + cs * R, 0.119)
      }
    }
    if (r > 4) {
      box(trim, x + s * (r + 0.08), h - 1.1, z + c * (r + 0.08), 0.38, 1.7, 0.55, a)
      if (j % 2 === 0) {
        const u = a + PI / count
        box(trim, x + Math.sin(u) * r, (h + base) / 2, z + Math.cos(u) * r, 0.308, h - base, 0.289, u)
      }
    }
  }
  if (style === 1) {
    for (let i = 0; i < 18; i++) {
      let a = (i * PI) / 9
      box(trim, x + Math.sin(a) * r, h + 0.52, z + Math.cos(a) * r, r * 0.19, 1.05, 0.64, a)
    }
  } else peak(x, h, z, r, cap, n)
}
function gable(x, y, z, w, d, h) {
  for (let s of both) {
    const a = Math.atan2(h, w / 2)
    box(
      roof,
      x + s * w * 0.25,
      y + h / 2,
      z,
      Math.hypot(h, w / 2) + 0.5,
      0.38,
      d + 0.68,
      0,
      1,
      0,
      -s * a,
    )
    let g = new T.Shape()
    g.moveTo(-w / 2, 0)
    g.lineTo(0, h)
    g.lineTo(w / 2, 0)
    add(new T.ShapeGeometry(g), wall, x, y, z + (s * d) / 2)
  }
  box(iron, x, y + h, z, 0.39, 0.35, d + 0.77)
}
function skyline() {
  tower(-24, -15, 10.6, 53, 35, 14)
  // Openwork lantern ring and the three satellite spires of the west keep.
  for (let j = 0; j < 32; j++) {
    const a = ((j + 0.5) * PI) / 16,
      s = Math.sin(a),
      c = Math.cos(a)
    const X = -24 + s * 10.72,
      Z = -15 + c * 10.72
    box(trim, X, 50.99, Z, 0.313, 3.91, 0.444, a)
    arch(-24 + s * 10.77, 48.65, -15 + c * 10.77, 2.11, 2.27, 1.225, a, 0.165, 0.287)
    cyl(roof, X, 54.45, Z, 0.366, 3.01, 0.031, 10)
    if (j % 4 === 0) {
      const x = -24 + 7.54 * s,
        z = -15 + 7.54 * c
      cyl(wall, x, 57.54, z, 0.81, 4.68, 0.74, 16)
      windowAt(x + 0.83 * s, 58.24, z + 0.83 * c, 0.681, 1.47, a, j % 8 === 0 ? 0 : 1, false)
      cyl(roof, x, 61.72, z, 0.99, 3.83, 0.017, 16)
    }
  }
  cyl(trim, -24, 48.54, -15, 10.71, 0.522, 11.12, 52)
  cyl(trim, -24, 53.01, -15, 11.27, 0.34, 11.54, 52)
  for (let [x, z, h, r] of [
    [-32, -9, 51, 2.1],
    [-16, -10, 39, 1.84],
    [-26, -4.8, 39, 1.68],
    [-18, -20, 45, 2.1],
  ])
    tower(x, z, r, h, 10, 23)
  for (let [x, z, r, h, c] of [
    [-49, -25, 6.3, 32, 18],
    [-57, -6, 4, 23, 14],
    [-45, -12, 4.1, 26, 12],
    [-39, -18, 3.3, 29, 15],
    [18, -22, 4.6, 28, 10],
    [21, -38, 3, 37, 16],
    [12, -35, 4, 32, 17],
    [49, -23, 5, 25, 12],
    [54, -15, 4, 29, 17],
    [58.6, -14.86, 2.93, 23, 11],
    [3, -46, 5, 37, 17],
    [-6, -41, 3, 30, 16],
  ])
    tower(x, z, r, h, c, Math.abs(x) < 16 ? 16.55 : z < -18 || Math.abs(x) > 57 ? -5 : 15)
  for (let s of both) {
    box(wall, 35 * s, 15.8, 5, 38, 3.6, 38)
    box(roof, 35 * s, 17.54, 5, 39, 0.58, 39)
    for (const level of [0.18, 6.94, 13.82, 17.2]) {
      box(trim, 35 * s, level, 24.467, 37.86, 0.311, 0.425)
      box(stone, 35 * s, level - 0.285, 24.391, 37.86, 0.217, 0.245)
    }
    if (s < 0) for (let j = 0; j < 19; j++) box(trim, s * (16 + j * 2), 18.18, 24, 1.16, 1.44, 0.72)
    for (let j = 0; j < 8; j++) {
      if (s > 0) continue
      const x = s * (18.5 + j * 4.72)
      for (let k of [3.5, 10.6, 15.8])
        windowAt(x, k, 24.39, 1.55, k === 15.8 ? 2.4 : 4.68, 0, rand() < 0.56 ? 0 : 1)
      for (const y of [1.16, 8.26]) {
        arch(x, y, 24.432, 2.34, 3.269, 1.848, 0, 0.154, 0.248, trim)
        box(iron, x, y + 1.844, 24.48, 0.053, 3.697, 0.086)
        box(iron, x, y + 2.67, 24.48, 1.53, 0.061, 0.075)
        if (y > 2) ring(trim, x, 14.522, 24.384, 0.297, 0.075)
      }
      const b = x - s * 2.3
      box(trim, b, 6.4, 24.64, 0.8, 19.5, 1.1)
      for (let y of [3, 9, 15]) box(trim, b, y, 24.64, 1.12, 0.35, 1.34)
      cyl(roof, b, 17.7, 24.64, 0.74, 3.6, 0, 4)
    }
    tower(s * 53, 23, 4, s < 0 ? 23 : 21, s < 0 ? 14 : 10, -16)
    tower(s * 43, s < 0 ? 20 : 5.3, 3.5, s < 0 ? 23 : 31, 11, 14)
    if (s < 0) {
      tower(-16, 22.68, 3.4, 22, 12, -14)
    } else {
      tower(16.51, 24.42, 3.33, 21.89, 7.44, -16)
    }
  }
  // Astronomy Tower and open observation deck
  spire(37, -26, 8.6, 52, 16)
  const X = 37,
    Z = -26,
    H = 44
  tower(X, Z, 8, H, 0, -3, 1)
  cyl(floor, X, H, Z, 8.3, 0.2, 8.3, 32)
  for (let i = 0; i < 12; i++) {
    let a = (i * PI) / 6,
      x = X + Math.sin(a) * 7.77,
      z = Z + Math.cos(a) * 7.77
    cyl(trim, x, 48, z, 0.35, 8)
    cyl(trim, x, 44.6, z, 0.56, 1.1)
    box(
      trim,
      X + Math.sin(a + PI / 12) * 7.5,
      H + 0.45,
      Z + Math.cos(a + PI / 12) * 7.5,
      4.25,
      0.9,
      0.5,
      a + PI / 12,
    )
  }
  peak(X, 52, Z, 8.6, 16)
  for (let j of [-1, 1]) {
    lamp(X + j * 1.8, H + 0.12, Z + 5.9)
    blockAt(X + j * 1.8, Z + 5.9, 0.43, 0.43, H)
  }
  tower(32, -16.6, 2.7, 53, 12, 0)
  tower(44, -33.5, 2.45, 48, 11, 0)
  for (let j of [-1, 1]) {
    let x = X + j * 3.8
    for (let k = -1; k < 2; k++)
      beam(wood, [x, 45.36, Z], [x + k * 0.53, 44, Z + (k === 0 ? 0.6 : -0.4)], 0.08)
    const near = new V(x, 45.18, Z - 0.58),
      far = new V(x, 45.81, Z + 0.67),
      axis = far.clone().sub(near).normalize()
    const q = new T.Quaternion().setFromUnitVectors(new V(0, 1, 0), axis)
    const tube = (f, r, h, m) => {
      const v = near.clone().lerp(far, f)
      add(new T.CylinderGeometry(r, r, h, 16), m, v.x, v.y, v.z, 1, 1, 1, q)
    }
    tube(0.5, 0.115, 1.4, iron)
    tube(0.78, 0.149, 0.63, gold)
    for (let f of [0, 0.28, 0.56, 1]) tube(f, 0.173, 0.055, gold)
    tube(1.03, 0.14, 0.024, 0x173e55)
    tube(-0.05, 0.058, 0.1, iron)
    blockAt(x, Z, 1.3, 1.5, 44)
  }
  stop('Astronomy Tower', 30.7, 44.1, -24.3, 1.815, -0.115, 'Towers')
  group('gate')
  // Viaduct gate and lower arch to the Boathouse.
  for (let s of both) {
    if (s === 1) {
      door(9.25, 0, 22, 12.5, 10, 3.67, 0, 0.88)
      for (const X of [6.55, 12.14]) windowAt(X, 6.53, 22.49, 1.25, 4.617, 0, 0)
      rose(9.25, 7.675, 22.511, 1.506)
      arch(9.25, 0, 21.544, 3.76, 2.99, 2.25, PI, 0.255, 0.35)
    } else {
      box(wall, s * 9, 5, 22, 12, 10, 0.88)
      for (let x of [7.84, 10.12, 12.4]) windowAt(-x, 5, 22.49, 1.75, 5.35, 0, 0)
    }
    box(trim, s * 9, 10.07, 22, 12, 0.44, 1.27)
    for (let i = 0; i < 6; i++) box(trim, s * (4 + i * 2), 10.79, 22, 1, 1.15, 0.84)
    tower(5.2 * s, 23, 1.4, 13, 5.5, 0)
    blockAt(s * 5.2, 23, 2.65, 2.65)
  }
  door(0, 0, 22, 6.2, 12.2, 6, 0, 1.1)
  arch(0, 0, 22.65, 6.83, 4.8, 4.07, 0, 0.42, 0.62)
  for (let i = -2; i <= 2; i++) box(trim, i * 1.33, 12.6, 22, 0.78, 1, 0.92)
  rose(0, 10.58, 22.6, 1.15)
  box(floor, 0, -0.31, 6.5, 32.1, 0.62, 31.8)
  for (let s of both) {
    for (let i = 0; i < 5; i++) {
      let z = -5.9 + i * 6.18
      arch(s * 12.9, 0, z, 6.18, 3.3, 2.7, PI / 2, 0.43, 0.65)
      blockAt(s * 12.9, z - 3.09, 0.68, 0.72)
      if (i % 2 === 0) {
        lamp(s * 12.35, 2.26, z - 3.09, 0.86)
        pool(s * 12, 0, z - 3, 5)
      }
    }
    box(trim, s * 12.9, 6.15, 6.5, 0.8, 0.6, 31)
    box(stone, s * 14.52, 6.34, 6.5, 3.4, 0.37, 31)
    box(wall, s * 13.5, 7, -9, 5, 14, 0.75)
  }
  garden()
  stop('Viaduct Courtyard', 0, 0, 18, 0, 0.18)
  gable(0, 16, -31, 22, 44, 14.52)
  for (let s of both) {
    tower(10.8 * s, -9, 1.66, 20, 9, s < 0 ? 5.42 : -5)
    blockAt(10.8 * s, -9, 3.3, 3.3)
    for (let j = 0; j < 6; j++) {
      if (s < 0 && j === 0) continue
      let z = -12 - j * 7.3
      box(trim, s * 11.37, 7, z, 0.95, 17, 1.2)
      cyl(roof, s * 11.37, 17.53, z, 0.89, 4.45, 0, 4)
    }
  }
  tower(0, -31, 1.64, 34.27, 8.94, 25)
}
function bridge() {
  group('bridge')
  stop('Stone Bridge', 0, 0, 86, 0, 0.219, 'Outdoors')
  box(floor, 0, -0.46, 60, 9.6, 0.92, 76)
  box(rocky, 0, -17.68, 99, 13.32, 33.64, 7.29)
  for (let s of both) {
    box(stone, 4.5 * s, 0.39, 60, 0.72, 0.87, 76)
    box(trim, 4.5 * s, 0.91, 60, 0.89, 0.19, 76)
    box(stone, 4.5 * s, 0.18, 60, 0.94, 0.37, 76)
    for (let i = 0; i < 76; i++)
      box(trim, 4.5 * s, 1.05, 22.5 + i, 0.94, 0.142, 0.978, 0, range(0.65, 1.04))
    for (let i = 0; i < 7; i++) {
      let z = 24 + 12 * i,
        x = s * 4.39
      box(stone, x, 0.73, z, 1.31, 1.48, 1.42)
      for (let a of [0.16, 1.26, 1.49]) box(trim, x, a, z, 1.5, 0.166, 1.62)
      lamp(x, 1.62, z, 1.28)
      pool(x * 0.92, 0, z, 6.4, 6.4)
      if (i < 6) {
        arch(x, -34, z + 6, 12, 23, 9.8, PI / 2, 1.3, 1.3, stone)
        arch(x + s * 0.42, -34, z + 6, 10.9, 22.97, 9.13, PI / 2, 0.386, 0.75, trim)
        for (const h of [-1.36, -10.99]) box(trim, x, h, z, 2.03, 0.521, 3.93)
        box(stone, x, -17, z, 1.56, 33.5, 3.82)
      }
    }
    for (let z of [42, 66, 80]) {
      let x = s * 4.59
      cyl(iron, x, 3.25, z, 0.084, 5.15, 0.062)
      cyl(gold, x, 5.99, z, 0.12, 0.56, 0, 8)
      ball(gold, x, 5.7, z, 0.124)
      for (let y of [1.2, 1.45, 5.38, 5.59]) cyl(gold, x, y, z, 0.135, 0.08)
      banner(x, 3.79, z + 0.18, 1.19, 3.32, 0, 0)
    }
  }
}
export function exterior() {
  landscape()
  skyline()
  group('castle')
  roofscape()
  peak(-29, 40, -53.7, 10.26, 20, 32)
  spire(-29, -53.7, 10.26, 40, 20)
  peak(-54, 39, -40, 9.51, 18, 32)
  spire(-54, -40, 9.51, 39, 18)
  additions()
  group('clockShell')
  clockExterior()
  archiveExterior()
  bridge()
  group('hall')
}
