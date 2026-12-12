import { T, PI, add, box, beam, cyl, ring, lamp, trim, stone, wall, iron } from './world.js'
import { S, brass, chandelier, column, finish, lathe, marble, plaster, runner, tube } from './craft.js'
import { windowAt } from './art.js'

// Sweep a moulding in the plane of an arch. The profile is expressed in metres
// along the reveal and towards the inside of the curve, including the spring.
function moulding(points, profile, material, shade = 1) {
  const p = points[0],
    q = points.at(-1)
  const length = Math.hypot(q[0] - p[0], q[2] - p[2])
  const dx = (q[0] - p[0]) / length,
    dz = (q[2] - p[2]) / length
  const xyz = [],
    indices = [],
    n = profile.length
  for (let i = 0; i < points.length; i++) {
    const [x, y, z] = points[i]
    const a = points[Math.max(0, i - 1)],
      b = points[Math.min(i + 1, points.length - 1)]
    const run = (b[0] - a[0]) * dx + (b[2] - a[2]) * dz,
      rise = b[1] - a[1]
    const scale = Math.hypot(run, rise)
    for (let j = 0; j < n; j++) {
      const [side, inset] = profile[j]
      const s = (rise * inset) / scale
      xyz.push(x + dx * s - dz * side, y - (run * inset) / scale, z + dz * s + dx * side)
      const k = i * n + j
      if (i && j) indices.push(k - n - 1, k - 1, k, k - n - 1, k, k - n)
    }
  }
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(xyz, 3))
  g.setIndex(indices)
  g.computeVertexNormals()
  add(g, material, 0, 0, 0, 1, 1, 1, 0, shade)
}
const transverse = [
  [-0.214, -0.07],
  [-0.201, 0.1],
  [-0.135, 0.163],
  [-0.095, 0.107],
  [0, 0.251],
  [0.095, 0.107],
  [0.135, 0.163],
  [0.201, 0.1],
  [0.214, -0.07],
]
const tierceron = [
  [-0.122, -0.05],
  [-0.091, 0.072],
  [0, 0.134],
  [0.091, 0.072],
  [0.122, -0.05],
]
const samples = (n, at) => Array.from({ length: n + 1 }, (_, i) => at(Math.sin(PI * (i / n - 0.5))))
const north = [16, 21, 26, 33, 40, 47, 54]
const south = (i) => 16 + (i * 38) / 6
// The two walls have different bay widths. Each rib comes down over a pier,
// or rises clear of a lintel. Neighbouring vaults share one transverse arch.
function bay(a, y, j) {
  const base = y < 0 ? 3.65 : 4.04,
    peak = y < 0 ? 6.08 : 6.51
  const pier = y < 0 ? stone : trim
  const wallAt = (i, v) => T.MathUtils.lerp(north[i], south(i), (1 + v) / 2)
  const point = (u, v) => {
    const t = (u + 1) / 2
    const X = a * T.MathUtils.lerp(wallAt(j, v), wallAt(j + 1, v), t)
    const spring = T.MathUtils.lerp(base, 5.74, j % 2 ? 1 - t : t)
    const r = Math.min(Math.abs(u), Math.abs(v))
    const arc = Math.sqrt(Math.max(0, ((1 - r) * (1 + r + 0.94)) / 1.94))
    return [X, y + spring + (peak - spring) * arc, 5 + v * 2.73]
  }
  const web = new T.PlaneGeometry(1, 1, 12, 12),
    pos = web.attributes.position
  for (let i = 0; i < pos.count; i++) {
    pos.setXYZ(i, ...point(Math.sin(pos.getX(i) * PI), Math.sin(pos.getY(i) * PI)))
  }
  web.computeVertexNormals()
  add(web, y < 0 ? stone : y > 0 ? plaster : wall, 0, 0, 0, 1, 1, 1, 0, 1.13)
  for (const side of S) {
    moulding(
      samples(16, (t) => point(t, side * t)),
      tierceron,
      pier,
      1.47,
    )
    moulding(
      samples(12, (t) => point(t, side)),
      tierceron,
      pier,
      1.32,
    )
  }
  for (const u of j === 5 ? S : [-1]) {
    moulding(
      samples(18, (t) => point(u, t)),
      transverse,
      pier,
      1.54,
    )
    const [x, h] = point(u, 0)
    cyl(pier, x, h - 0.202, 5, 0.135, 0.196, 0.276, 8, 1.4)
    cyl(brass, x, h - 0.317, 5, 0.085, 0.061, 0.142, 8)
  }
  const [x, h] = point(0, 0)
  beam(pier, point(-1, 0), point(1, 0), 0.121, 0.165)
  cyl(pier, x, h - 0.076, 5, 0.281, 0.142, 0.376, 8, 1.5)
  if (j % 2 === 0) chandelier(x, y + 3.91, 5, 0.606, peak - 3.91, 6, y < 0 && a < 0)
  else cyl(brass, x, h - 0.193, 5, 0.072, 0.137, 0.19, 8)
  const end = j + 1
  if (end === 6 || end % 2) return
  for (const s of S)
    column(a * (s > 0 ? south(end) : north[end]), y, 5 + s * 2.505, base + 0.04, 0.199, pier)
}
function pointed(centre, spring, half, rise, segments = 10) {
  const [x, z] = centre
  const path = []
  for (let j = -segments; j <= segments; j++) {
    const t = 1 - Math.abs(j) / segments
    path.push([x + Math.sign(j) * half * (1 - t * t), spring + rise * t * (1.46 - 0.46 * t), z])
  }
  return path
}
// The lanterns share positions with the door lights in the wing builder.
function lanternBracket(x, y, z, nx, nz) {
  const point = (distance, h) => [x + nx * distance, y + h, z + nz * distance]
  box(iron, ...point(-0.342, 0.022), nx ? 0.072 : 0.154, 0.614, nz ? 0.072 : 0.154)
  beam(iron, point(-0.38, -0.018), point(0.03, -0.018), 0.067)
  tube(
    iron,
    [point(-0.374, -0.18), point(-0.184, -0.146), point(-0.038, -0.066), point(0, 0)],
    0.03,
    5,
    4,
  )
  cyl(brass, x, y - 0.054, z, 0.065, 0.067, 0.143, 8)
  // A second forged hook locks the lantern's cap to the wall.
  box(iron, ...point(-0.349, 1.048), nx ? 0.077 : 0.116, 0.303, nz ? 0.077 : 0.116)
  tube(
    iron,
    [point(-0.37, 1.082), point(-0.205, 1.179), point(-0.024, 1.13), point(0, 0.963)],
    0.029,
    6,
    4,
  )
}
function portal(x, y, z, side, dorm) {
  for (const sign of S) {
    lanternBracket(x + sign * 2.48, y + 1.78, z + side * 0.65, 0, side)
    const X = x + sign * 4.173
    box(stone, X, y + 0.384, z + side * 0.294, 4.282, 0.721, 0.084)
    box(trim, X, y + 0.728, z + side * 0.345, 4.282, 0.081, 0.104)
  }
  if (dorm) return
  const path = pointed([x, z], y + 2.68, 1.675, 1.724)
  path.unshift([x - 1.675, y + 0.12, z])
  path.push([x + 1.675, y + 0.12, z])
  const profile = [
    [0.253, -0.296],
    [0.349, -0.294],
    [0.418, -0.234],
    [0.412, -0.173],
    [0.497, -0.109],
    [0.428, -0.029],
  ]
  moulding(
    path,
    profile.map(([d, r]) => [side * d, r]),
    y < 0 ? stone : trim,
    1.38,
  )
  for (const sign of S) {
    const X = x + sign * 1.837,
      Z = z + side * 0.437
    cyl(trim, X, y + 1.395, Z, 0.088, 2.345, 0.091, 8, 1.42)
    for (const h of [0.369, 2.494]) cyl(brass, X, y + h, Z, 0.108, 0.051, 0.119, 8)
  }
}
export function wingNave(a, y) {
  // Courses of dark limestone frame the woven runner on both sides.
  for (const s of S) {
    box(marble, a * 35, y + 0.012, 5 + s * 1.358, 37.34, 0.022, 0.242, 0, 0.48)
    box(brass, a * 35, y + 0.019, 5 + s * 1.507, 37.34, 0.021, 0.031)
  }
  for (let j = 0; j < 6; j++) {
    bay(a, y, j)
    runner(
      a * south(j + 0.5),
      y,
      5,
      2.45,
      38 / 6,
      'runner',
      y < 0 ? 0x7ab4b0 : a === 1 ? 0xb4c1ff : 0xffdaa9,
      PI / 2,
    )
  }
  for (const j of [1, 3, 5]) {
    if (j !== 1) portal(a * north[j], y, 2, 1, false)
    portal(a * south(j), y, 8, -1, y < 0 && j === 1)
  }
}

// A stone wheel with radial bars and cusped tracery just in front of the
// coloured glass. The existing rose and its deep outer rim stay intact.
function roseTracery() {
  const h = 11.9,
    z = -8.352
  const at = (r, a) => [r * Math.sin(a), h + r * Math.cos(a), z]
  for (const [r, t] of [
    [0.493, 0.064],
    [0.622, 0.036],
    [2.86, 0.069],
  ])
    ring(trim, 0, h, z, r, t)
  for (let j = 0; j < 16; j++) {
    const angle = (j * PI) / 8,
      between = angle + PI / 16
    beam(trim, at(0.48, between), at(2.31, between), 0.081, 0.099)
    const cusp = []
    for (let i = -4; i <= 4; i++) {
      const t = (i * PI) / 8
      cusp.push(at(2.296 + 0.538 * Math.cos(t), angle + (Math.sin(t) * PI) / 16))
    }
    tube(trim, cusp, 0.051, 8, 5)
    beam(brass, at(1.422, between), at(1.58, between), 0.136, 0.133)
  }
}
function pinnacles(x, z) {
  // A narrow gabled shrine and a crocketed pinnacle at each buttress.
  box(wall, x, 12.35, z, 0.665, 8.58, 0.748)
  for (const h of [8.2, 13.12, 16.36]) box(trim, x, h, z, 0.808, 0.18, 0.881)
  for (const side of S) cyl(trim, x + side * 0.298, 12.41, z + 0.341, 0.089, 8.07, 0.079, 8, 1.34)
  lathe(
    trim,
    x,
    16.46,
    z,
    [
      [0.54, 0],
      [0.54, 0.19],
      [0.45, 0.27],
      [0.36, 0.58],
      [0.41, 0.711],
      [0.251, 0.825],
      [0.086, 2.36],
      [0.162, 2.43],
      [0.041, 2.85],
    ],
    1,
    1,
    8,
  )
  for (const side of S)
    for (let i = 0; i < 4; i++) {
      const Y = 17.44 + i * 0.346,
        off = side * (0.21 - 0.034 * i)
      beam(trim, [x + off, Y, z], [x + off * 1.57, Y + 0.117, z], 0.095)
    }
}
function hallFront() {
  const hood = [
    [0, -0.298],
    [0.253, -0.307],
    [0.296, -0.238],
    [0.231, -0.193],
    [0.31, -0.103],
    [0.228, -0.038],
  ]
  const arch = pointed([0, -8.559], 4.48, 2.913, 3.039, 16)
  arch.unshift([-2.913, 0.25, -8.559])
  arch.push([2.913, 0.25, -8.559])
  moulding(arch, hood, trim, 1.45)
  roseTracery()
  for (const s of S) {
    const X = s * 3.933
    column(X, 0, -8.325, 8.15, 0.257, trim)
    pinnacles(X, -8.421)
    lamp(X, 2.446, -7.705, 0.98)
    lanternBracket(X, 2.446, -7.705, 0, 1)
    const pane = pointed([s * 7.2, -8.385], 8.517, 1.662, 3.37)
    pane.unshift([s * 7.2 - 1.662, 1.036, -8.385])
    pane.push([s * 7.2 + 1.662, 1.036, -8.385])
    moulding(pane, tierceron, trim, 1.47)
    box(trim, s * 7.2, 1.044, -8.388, 3.56, 0.24, 0.381)
    for (const b of S) cyl(trim, s * 7.2 + b * 0.469, 4.785, -8.451, 0.045, 7.313, 0.045, 8, 1.63)
    for (const level of [0, 0.398])
      beam(trim, [0, 26.27 - level, -8.917], [s * 10.67, 15.797 - level, -8.917], 0.227, 0.287)
  }
  box(trim, 0, 15.78, -8.614, 21, 0.234, 0.407)
  for (const s of [-1, 0, 1]) {
    const h = s ? 3.77 : 5.31,
      x = s * 1.84
    windowAt(x, 16.641 + h / 2, -8.882, 1.29, h, 0, s ? 1 : 0)
    const frame = pointed([x, -8.799], 16.61 + h - 1.308, 0.808, 1.527)
    frame.unshift([x - 0.808, 16.61, -8.799])
    frame.push([x + 0.808, 16.61, -8.799])
    moulding(frame, tierceron, trim, 1.45)
  }
}
// Different cuts of marble form an eight-point compass at the intersection
// of the four cloister walks. All of the inlay lies below the first step.
function compass() {
  const inset = finish('marble', 0x637485, 3.684)
  const mosaic = finish('marble', 0xc2b485, 2.31)
  const lay = (g, m, h) => add(g, m, 0, h, 5, 1, 1, 1, 0, 1, -PI / 2)
  lay(new T.CircleGeometry(3.117, 64), inset, 0.022)
  for (const [r, w, m] of [
    [2.99, 0.129, mosaic],
    [2.843, 0.029, brass],
    [1.87, 0.049, mosaic],
    [0.55, 0.067, brass],
  ]) {
    lay(new T.RingGeometry(r, r + w, 64), m, 0.036)
  }
  for (let i = 0; i < 8; i++) {
    const a = (i * PI) / 4,
      reach = i % 2 ? 1.921 : 2.718
    for (const s of S) {
      const f = new T.Shape()
      f.moveTo(0, 0)
      f.lineTo(reach * Math.cos(a), reach * Math.sin(a))
      f.lineTo(0.843 * Math.cos(a + (s * PI) / 8), 0.843 * Math.sin(a + (s * PI) / 8))
      f.closePath()
      lay(new T.ShapeGeometry(f), s < 0 ? brass : mosaic, 0.045)
    }
  }
  lay(new T.CircleGeometry(0.419, 32), inset, 0.054)
  lay(new T.RingGeometry(0.291, 0.337, 32), brass, 0.06)
  for (const s of S) {
    for (const [z, d] of [
      [-3.664, 10.05],
      [14.852, 12.481],
    ]) {
      box(inset, s * 1.861, 0.011, z, 0.39, 0.024, d)
      box(mosaic, s * 1.618, 0.011, z, 0.095, 0.024, d)
    }
    for (const t of S) box(mosaic, 9.18 * s, 0.012, 5 + 1.628 * t, 11.86, 0.024, 0.094)
  }
}
export function cloisterStonework() {
  hallFront()
  compass()
  for (const side of S) {
    // A clerestory above the ambulatories breaks up the long side walls.
    for (const y of [6.179, 6.527]) box(trim, side * 12.739, y, 6.5, 1.067, 0.169, 30.97)
    for (let i = 0; i < 5; i++) {
      const z = -5.9 + i * 6.18
      const arc = pointed([z, 0], 3.31, 3.09, 2.69, 12).map(([u, v]) => [12.535 * side, v, u])
      moulding(arc, tierceron, trim, 1.62)
      const sill = z - 3.09
      if (i % 2 === 0) lanternBracket(12.35 * side, 2.26, sill, -side, 0)
      if (i > 0) box(trim, 15.583 * side, 10.25, sill, 0.58, 7.33, 0.506)
      windowAt(15.563 * side, 10.349, z, 2.092, 4.916, (-side * PI) / 2, i % 3 === 0 ? 0 : 1)
      const reveal = pointed([z, 0], 11.383, 1.24, 1.699)
      reveal.unshift([z - 1.24, 7.87, 0])
      reveal.push([z + 1.24, 7.87, 0])
      moulding(
        reveal.map(([u, v]) => [15.441 * side, v, u]),
        tierceron,
        trim,
        1.36,
      )
    }
  }
}
