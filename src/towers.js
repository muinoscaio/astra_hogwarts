import {
  T,
  PI,
  dark,
  box,
  cyl,
  stone,
  trim,
  floor,
  wall,
  wood,
  stop,
  group,
  places,
  blockers,
  add,
  lamp,
  beam,
  ring,
} from './world.js'
import { arch, door, plaque } from './art.js'
import {
  S,
  finish,
  vault,
  column,
  turned,
  tube,
  brass,
  walnut,
  runner,
  textile,
  vista,
  prop,
} from './craft.js'
export const residences = [
  { name: 'Gryffindor', x: -29, y: 24.5, z: -46, s: 1, arrival: [-29, 24.5, -40.4, 0, 0.095] },
  { name: 'Slytherin', x: -67 / 3, y: -7, z: 7.58, s: -1, arrival: [-67 / 3, -7, 3.63, PI, 0.05] },
  { name: 'Ravenclaw', x: -54, y: 24.5, z: -32, s: 1, arrival: [-39, 17.5, -26, PI / 2, 0.12] },
  { name: 'Hufflepuff', x: 67 / 3, y: -7, z: 7.58, s: -1, arrival: [67 / 3, -7, 3.6, PI, 0.036] },
]
export const tower = (x, z) => (z < -37.97 && x < -16) || (x < -40.98 && z < -14)
export function arrival(l) {
  const h = residences.find((h) => h.name === l.name)
  if (!h) return l
  const [x, y, z, yaw, pitch] = h.arrival
  return { ...l, x, y, z, yaw, pitch }
}
export function towerLocation(p) {
  const k = p.x < -41 ? 2 : 0,
    h = residences[k]
  if (p.z < h.z - 0.24) return places.find((l) => l.name === (p.y > 30 ? 'Dormitory · ' : '') + h.name)
  return places.find((l) => l.name === (k ? 'Ravenclaw Staircase' : 'Seventh-Floor Corridor'))
}
export function towerWalk(x, z, y) {
  for (const h of [residences[0], residences[2]]) {
    const X = Math.abs(x - h.x),
      Z = z - h.z
    if (X < 5.63 && Z < 0.57 && Z > -15.19) {
      if (y !== 24.5 && y !== 31.5) return null
      if (y === 24.5 && Z > -0.73 && X > (h.x === -29 ? 0.89 : 1.17)) return null
      if (y === 31.5 && Z > -0.77) return null
      if (h.x === -54 && y === 24.5 && Math.hypot(X, (Z + 8) * 0.82) > 5.42 && X > 1.45) return null
      if (
        blockers.some((b) => y >= b.y && y < b.top && Math.abs(x - b.x) < b.w && Math.abs(z - b.z) < b.d)
      )
        return null
      return y
    }
  }
  if (y === 24.5 && Math.abs(x + 29) < (z > -38.64 ? 1.05 : 1.73) && z <= -37.13 && z > -46) return y
  if (y < 17.64 && x < -40.06 && x >= -46 && Math.abs(z + 26) < 0.94) return 17.5
  if (
    y >= 24.36 &&
    ((x <= -46 && x >= -55.55 && Math.abs(z + 26) < 0.99) ||
      (Math.abs(x + 54) < 1.5 && z > -32 && z <= -26))
  )
    return 24.5
  const r = Math.hypot(x + 46, z + 28.5)
  if (r < 1.69 || r > 3.34) return null
  let a = Math.atan2(-x - 46, z + 28.5)
  if (a < 0) a += PI * 2
  const h = 17.5 + (a * 7) / (PI * 2)
  return Math.abs(h - y) < 0.13 ? h : null
}
export function towerShell(room) {
  group('towerWing')
  const Y = 24.5
  // The seventh-floor corridor continues past the north landing.
  box(floor, -29, Y - 0.2, -42, 4.65, 0.4, 8.2)
  box(wall, -29, Y + 4.92, -42, 4.65, 0.27, 8)
  runner(-29, Y, -42, 1.92, 7.9, 'runner')
  for (let s of S) {
    if (s === 1) {
      door(-26.75, Y, -42, 8, 5, 2.93, PI / 2, 0.43)
      continue
    }
    box(wall, -31.25, Y + 2.5, -42, 0.43, 5, 8)
    textile(-29 + s * 1.89, Y + 2.29, -42, 3.24, 3.52, (-s * PI) / 2, s < 0 ? 'forestArt' : 'redArt')
  }
  for (let z of [-40, -44]) vault(-29, Y, z, 4.05, 4, 2.98, 1.7)
  // The gallery's brass cornice projects 0.79 m beyond the wall centre.
  // Carry the board past it so the upper edge of the lettering stays clear.
  box(walnut, -29, Y + 2.87, -37.855, 2.84, 0.456, 1.33)
  plaque('Seventh Floor', -29, Y + 2.87, -37.18, 0, 1.95)
  plaque('Grand Staircase', -29, Y + 2.87, -38.53, PI, 2.29)
  for (const s of S) lamp(-29 + s * 1.78, Y + 1.51, -45.24, 0.93)
  stop('Seventh-Floor Corridor', -29, Y, -39.42, 0, 0.097, 'Gryffindor Tower')
  // Curved spiral stair around a central column, with separate upper and lower exits.
  const X = -46,
    Z = -28.5,
    B = 17.5,
    footing = B - 0.2,
    ceiling = 29.18
  stop('Ravenclaw Staircase', -43, B, -26, PI / 2, 0.23, 'West Tower')
  // The lower landing spans the stairwell. Its underside stays above the
  // library soffit at 17.167, even where the two passages are visible together.
  box(floor, -45.7, B - 0.14, Z, 9.4, 0.28, 8.2)
  box(floor, -50.75, Y - 0.18, -26, 9.5, 0.36, 2.98)
  box(floor, -54, Y - 0.18, -29.6, 3.86, 0.36, 5.2)
  // Build concentric treads and wool nosings along the helix. A straight
  // rectangular runner would cut through the inside of each bend.
  const wool = finish('velvet', 0x32577b, 1.2)
  for (let i = 0; i < 48; i++) {
    const t = (PI * 2 * (i + 0.5)) / 48
    const P = (r, a = t) => [X - r * Math.sin(a), Z + r * Math.cos(a)]
    const H = B + (7 * (i + 1)) / 48
    function sector(r0, r1, material, depth, lift, bevel = 0) {
      const shape = new T.Shape()
      const A = PI / 48
      const [sx, sz] = P(r0, t - A)
      shape.moveTo(sx, -sz)
      for (let r of [r1, r0]) {
        for (let j = 0; j <= 3; j++) {
          const [x, z] = P(r, t + (r === r1 ? 1 : -1) * A * ((j * 2) / 3 - 1))
          shape.lineTo(x, -z)
        }
      }
      shape.closePath()
      const geo = new T.ExtrudeGeometry(shape, {
        depth,
        bevelEnabled: bevel > 0,
        bevelSize: bevel,
        bevelThickness: bevel,
        bevelSegments: 2,
      })
      geo.rotateX(-PI / 2)
      add(geo, material, 0, H + lift - depth, 0)
    }
    sector(1.353, 3.726, trim, 0.22, -0.012, 0.012)
    sector(1.861, 3.151, wool, 0.155, 0.016)
    for (const r of [1.913, 3.099]) sector(r - 0.016, r + 0.016, brass, 0.01, 0.019)
    const [ax, az] = P(1.833, t - PI / 48)
    const [bx, bz] = P(3.181, t - PI / 48)
    beam(brass, [ax, H + 0.027, az], [bx, H + 0.027, bz], 0.022)
    const [ox, oz] = P(3.59)
    turned(walnut, ox, H, oz, 0.928, 0.086)
    if (i % 4 === 0) cyl(brass, ox, H + 0.82, oz, 0.079, 0.047, 0.089)
    const [u, v] = P(1.42)
    turned(walnut, u, H, v, 0.9, 0.096)
    if (i % 8 === 0) lamp(u, H + 0.94, v, 0.67)
  }
  for (let s of S) {
    const path = []
    for (let j = 0; j <= 48; j++) {
      let t = (j * PI) / 24,
        r = s > 0 ? 3.59 : 1.42
      path.push([X - r * Math.sin(t), B + (7 * j) / 48 + 1, Z + r * Math.cos(t)])
    }
    tube(walnut, path, 0.087, 96, 10)
    tube(
      brass,
      path.map(([x, y, z]) => [x, y - 0.086, z]),
      0.037,
      96,
      7,
    )
  }
  function spiralWall(x, z, width, depth, angle = 0) {
    box(wall, x, (footing + ceiling) / 2, z, width, ceiling - footing, depth, angle)
  }
  column(X, footing, Z, ceiling - footing, 1.04)
  for (let i = 0; i < 32; i++) {
    const a = ((i + 0.5) * PI) / 16,
      ax = X - 3.94 * Math.sin(a),
      az = Z + 3.94 * Math.cos(a)
    if (az > -27.43) continue
    spiralWall(ax, az, 0.837, 0.34, -a)
    if (i % 5 === 0) lamp(X - 3.52 * Math.sin(a), 21 + Math.sin(a) * 1.23, Z + 3.52 * Math.cos(a), 0.92)
  }
  spiralWall(-48.6, -24.44, 15.4, 0.38)
  box(wall, -55.95, 26.8, -28.27, 0.36, 5.3, 7.67)
  box(wall, -52.03, 26.8, -29.79, 0.34, 5.3, 4.55)
  box(wall, -50.58, 26.8, -27.58, 3.2, 5.3, 0.27)
  box(wall, -48.27, ceiling, -28.4, 16, 0.42, 8.8)
  box(wall, -50, 20.91, -25.87, 0.35, 6.9, 4.32)
  // Close the space above the entrance without crossing the upper spiral.
  box(wall, -41.54, 24.44, -26, 1.18, 4.8, 3.5)
  spiralWall(-50.3, -29.58, 0.41, 5.22)
  spiralWall(-41.69, -29.58, 0.41, 5.22)
  spiralWall(-46, -32.59, 8.93, 0.45)
  for (let a of [-1, 1]) {
    lamp(-54 + a * 1.45, Y + 1.45, -31.41, 0.74)
    column(-54 + a * 1.59, Y, -31.51, 2.87, 0.112)
  }
  runner(-54, Y, -29, 2.39, 5.7, 'blueRug')
  box(wall, -42.98, 19.8, -27.52, 4.35, 4.6, 0.28)
  box(walnut, -40.855, 20.45, -26, 2.93, 0.51, 1.33, PI / 2)
  plaque('Ravenclaw Tower', -40.18, 20.45, -26, PI / 2, 2.54)
  plaque('Grand Staircase', -41.53, 20.45, -26, -PI / 2, 2.45)
  for (let k of [0, 2]) {
    const { x, z } = residences[k]
    for (let top of [false, true]) {
      const y = top ? 31.5 : Y
      group('towerWing')
      for (let s of S) box(wall, x + 6.32 * s, y + 3.5, z - 8, 0.64, 7, 16)
      box(wall, x, y + 3.5, z - 16, 12.7, 7, 0.71)
      box(floor, x, y - 0.17, z - 8, 12.71, 0.34, 16)
      if (top) {
        box(wall, x, y + 3.5, z, 12.7, 7, 0.62)
        box(wall, x, y + 7, z - 8, 12.7, 0.42, 16)
        // The door leads back down to this tower's common room.
        const face = z - 0.42
        box(walnut, x, y + 1.26, face, 2.08, 2.52, 0.18)
        for (const a of S) {
          box(trim, x + a * 1.14, y + 1.26, face, 0.19, 2.52, 0.32)
          box(brass, x, y + 1.26 + a * 0.96, face - 0.11, 2, 0.066, 0.045)
          lamp(x + a * 1.63, y + 1.4, face - 0.22, 0.72)
        }
        box(trim, x, y + 2.61, face, 2.55, 0.21, 0.32)
        ring(brass, x + 0.72, y + 1.01, face - 0.14, 0.102, 0.023)
        plaque('Common Room', x, y + 1.76, face - 0.13, PI, 1.76)
      } else if (k === 0) {
        // Circular stone passage concealed by the entire swinging picture.
        const frame = new T.Shape()
        frame.moveTo(-6.35, 0)
        frame.lineTo(6.35, 0)
        frame.lineTo(6.35, 7)
        frame.lineTo(-6.35, 7)
        frame.closePath()
        const opening = new T.Path()
        opening.absarc(0, 1.67, 1.225, 0, 2 * PI, true)
        frame.holes.push(opening)
        const face = new T.ExtrudeGeometry(frame, {
          depth: 0.74,
          bevelEnabled: false,
          curveSegments: 48,
        })
        add(face, wall, x, y, z - 0.37)
        for (let a of S) {
          ring(trim, x, y + 1.67, z + a * 0.38, 1.274, 0.102)
          ring(walnut, x, y + 1.67, z + a * 0.42, 1.393, 0.055)
          for (let j = 0; j < 22; j++) {
            const t = (j * PI) / 11
            box(
              trim,
              x + Math.sin(t) * 1.353,
              y + 1.67 + Math.cos(t) * 1.353,
              z + a * 0.382,
              0.368,
              0.259,
              0.107,
              0,
              j % 2 ? 0.97 : 0.76,
              0,
              -t,
            )
          }
          for (let i = 0; i < 3; i++)
            box(walnut, x, y + 0.07 + i * 0.142, z + a * (1.16 - i * 0.32), 1.81, 0.14, 0.336)
        }
      } else door(x, y, z, 12.7, 7, 3.36)
      room(
        (top ? 'Dormitory · ' : '') + residences[k].name,
        top ? 'beds' : 'common',
        x,
        y,
        z - 8,
        12.67,
        16,
        1,
        k,
      )
      places.at(-1).type = top ? 'Dormitories' : k ? 'West Tower' : 'Seventh Floor'
      if (top) places.at(-1).exitZ = z - 1.02
    }
  }
  group('done')
}
