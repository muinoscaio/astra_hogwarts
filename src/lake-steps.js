import {
  T,
  PI,
  box,
  cyl,
  beam,
  add,
  wall,
  stone,
  floor,
  trim,
  iron,
  gold,
  wood,
  glow,
  lamp,
  ball,
  stop,
  bright,
} from './world.js'
import { plaque } from './art.js'
import { quay, stairRuns, stairNodes, station, pierXs } from './lake-route.js'
const tau = PI * 2
const sides = [-1, 1]
function torch(x, y, z) {
  cyl(stone, x, y + 0.638, z, 0.261, 1.276, 0.227, 10)
  for (const h of [0.14, 0.96, 1.25]) cyl(trim, x, y + h, z, 0.3, 0.119, 0.337, 10)
  cyl(iron, x, y + 1.606, z, 0.092, 0.678, 0.078, 12)
  cyl(iron, x, y + 2.017, z, 0.103, 0.316, 0.313, 12)
  cyl(gold, x, y + 2.151, z, 0.318, 0.048, 0.311, 12)
  for (let i = 0; i < 7; i++) {
    const t = (i * tau) / 7
    const dx = 0.268 * Math.sin(t),
      dz = 0.268 * Math.cos(t)
    beam(iron, [x + dx * 0.56, y + 1.9, z + dz * 0.56], [x + dx * 1.23, y + 2.35, z + dz * 1.23], 0.037)
    ball(
      bright(i % 2 ? 0xffac54 : 0xffdc8b),
      x + 0.39 * dx,
      y + 2.24,
      z + 0.39 * dz,
      0.088,
      0.143 + 0.091 * Math.sin(t * 3),
      0.087,
    )
  }
  ball(bright(0xfff7d4), x, y + 2.356, z, 0.096, 0.242, 0.09)
  glow(x, y + 2.291, z, 4.87, 0xffb668, 0.845)
}
function flight(r, index) {
  const { a, b, start, end, steps, len, dx, dz } = r
  const yaw = -Math.atan2(dz, dx)
  const stride = (end - start) / steps,
    rise = (a.y - b.y) / steps
  const band = (mat, offset, height, wide, depth, side = 0) => {
    const tilt = -Math.atan2(rise, stride)
    const p = station(r, (start + end) * 0.5, side)
    box(
      mat,
      p.x,
      p.y + offset,
      p.z,
      Math.hypot(end - start, a.y - b.y) + wide,
      height,
      depth,
      yaw,
      1,
      0,
      tilt,
    )
  }
  // Treads span the full width, and level flags tie them into the round landings.
  for (let i = 0; i < steps; i++) {
    const p = station(r, start + (i + 0.5) * stride)
    box(
      trim,
      p.x,
      p.y - 0.151,
      p.z,
      stride + 0.009,
      0.302,
      3.08,
      yaw,
      0.926 + 0.074 * Math.cos(14.82 * i),
    )
    box(
      stone,
      p.x + dx * (stride / 2 - 0.014),
      p.y - 0.036,
      p.z + dz * (stride / 2 - 0.014),
      0.059,
      0.055,
      3.054,
      yaw,
      0.88,
    )
  }
  const first = index === 0 ? 0.0 : 1.71,
    last = len - 1.71
  for (const [t1, t2, y] of [
    [first, start, a.y],
    [end, last, b.y],
  ]) {
    const p = station(r, (t1 + t2) * 0.5)
    box(floor, p.x, y - 0.198, p.z, t2 - t1 + 0.035, 0.393, 3.149, yaw)
    for (const side of sides) {
      const c = station(r, (t1 + t2) * 0.5, side * 1.661)
      box(wall, c.x, y + 0.25, c.z, t2 - t1 + 0.069, 1.47, 0.387, yaw)
      box(trim, c.x, y + 1.013, c.z, t2 - t1 + 0.053, 0.156, 0.451, yaw)
    }
  }
  // A continuous retaining wall, not a row of intersecting step-sized prisms.
  const profile = new T.Shape()
  profile.moveTo(first, -35)
  profile.lineTo(first, a.y - 0.25)
  profile.lineTo(start, a.y - 0.25)
  profile.lineTo(end, b.y - 0.25)
  profile.lineTo(last, b.y - 0.25)
  profile.lineTo(last, -35)
  profile.closePath()
  const geo = new T.ExtrudeGeometry(profile, { depth: 3.49, bevelEnabled: false })
  add(geo, stone, a.x + 1.745 * dz, 0, a.z - 1.745 * dx, 1, 1, 1, yaw)
  for (const s of sides) {
    band(wall, 0.177, 1.44, 0.45, 0.39, s * 1.66)
    band(trim, 1.02, 0.176, 0.669, 0.487, s * 1.66)
    band(stone, 0.861, 0.069, 0.628, 0.475, s * 1.66)
    band(trim, -0.417, 0.3, 0.607, 0.556, s * 1.66)
    for (let n = 0; n < Math.floor(steps / 12); n++) {
      const t = start + ((end - start) * (n + 0.5)) / Math.floor(steps / 12)
      const p = station(r, t, s * 1.756)
      const H = p.y + 34
      box(wall, p.x, p.y - 0.26 - H * 0.5, p.z, 0.591, H, 0.491, yaw)
      for (const y of [-0.42, -2.535]) box(trim, p.x, p.y + y, p.z, 0.734, 0.241, 0.652, yaw)
      cyl(trim, p.x, p.y + 0.321, p.z, 0.291, 1.395, 0.26, 8)
      cyl(trim, p.x, p.y + 1.098, p.z, 0.314, 0.184, 0.267, 8)
      if ((s === 1 && index % 2 === 1) || (s === -1 && index === 3)) {
        lamp(p.x, p.y + 1.244, p.z, 0.766)
        glow(p.x, p.y + 1.719, p.z, 4.76, 0xffbe72, 0.764)
      }
    }
  }
}
function turning(p, i) {
  const { x, z, y } = p
  const h = 35 + y
  cyl(stone, x, y - h / 2 - 0.16, z, 2.691, h, 2.404, 40)
  cyl(floor, x, y - 0.107, z, 2.49, 0.214, 2.49, 48)
  for (const dep of [0.327, 0.605, 2.68, 5.95]) cyl(trim, x, y - dep, z, 2.446, 0.172, 2.608, 40)
  const ends = [stairNodes[i - 1], stairNodes[i + 1] || { x: 42, z }]
  const gaps = ends.map((q) => Math.atan2(q.z - z, q.x - x))
  const outside = (t) => gaps.every((a) => Math.cos(t - a) < 0.753)
  const N = 72
  let torchAngle
  for (let n = 0; n < N; n++) {
    const t = ((n + 0.5) * tau) / N
    if (!outside(t)) continue
    const X = x + Math.cos(t) * 2.288,
      Z = z + Math.sin(t) * 2.288
    box(wall, X, y + 0.508, Z, 0.365, 1.02, 0.228, -t)
    box(trim, X, y + 1.028, Z, 0.461, 0.154, 0.225, -t)
    if (n % 6 === 2) cyl(trim, X, y + 0.575, Z, 0.248, 1.155, 0.231, 12)
    if (torchAngle == null || Math.sin(t) > Math.sin(torchAngle)) torchAngle = t
  }
  if (torchAngle != null) torch(x + Math.cos(torchAngle) * 2.275, y, z + Math.sin(torchAngle) * 2.275)
}
export function lakeStairs() {
  for (const [i, r] of stairRuns.entries()) flight(r, i)
  for (let j = 1; j < stairNodes.length; j++) turning(stairNodes[j], j)
  plaque('Boathouse', 9.25, 5.46, 21.47, PI, 3.4)
  plaque('Viaduct Courtyard', 9.25, 5.46, 22.57, 0, 3.957)
  for (let s of sides) lamp(9.25 + s * 2.36, 1.714, 21.366, 0.88)
  // Connect both moorings and the west flight to a single boardwalk.
  box(stone, 42.95, quay - 1.752, 44.63, 24.98, 3.18, 3.56)
  for (let i = 0; i < 64; i++) {
    const x = 30.589 + i * 0.388
    box(wood, x, quay - 0.106, 44.625, 0.382, 0.21, 3.48, 0, 0.897 + 0.099 * Math.cos(25 * i))
  }
  for (let j = 0; j < 14; j++) {
    const x = 31.36 + j * 1.807
    if (pierXs.some((X) => Math.abs(X - x) < 0.85)) continue
    cyl(wood, x, quay - 0.69, 46.207, 0.139, 3.005, 0.159, 12)
    cyl(iron, x, quay + 0.67, 46.207, 0.173, 0.084)
    if (j === 0 || j === 13) lamp(x, quay + 0.86, 46.207, 0.75)
  }
  stop('Boathouse Steps', 9.25, 0, 23.19, PI, -0.245, 'Black Lake')
  stop('Boathouse', 43, quay, 44.991, 0, 0.057, 'Black Lake')
}
