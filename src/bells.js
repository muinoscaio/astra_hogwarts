import { T, PI, group, add, box, beam, cyl, ball, wall, stone, trim, roof, iron, gold } from './world.js'
import { arch, windowAt, rose } from './art.js'
import { lathe, brass } from './craft.js'
import { peak, towerWindow } from './spires.js'
import { bedrock } from './escarpment.js'
import { ridge } from './highlands.js'

// The bell court steps back into the hill behind the glasshouses. Its two
// square lanterns face down the lake, distinct from the round stair tower.
const sides = [-1, 1]
const { sin, cos, abs } = Math
function terrace() {
  const nx = 155,
    nz = 120
  const g = new T.PlaneGeometry(1, 1, nx, nz)
  const p = g.attributes.position
  for (let j = 0; j <= nz; j++)
    for (let i = 0; i <= nx; i++) {
      const x = 5 + (121 * i) / nx,
        z = -90 + (106 * j) / nz
      const wave = sin(x * 0.259 + z * 0.019) + 0.55 * cos(z * 0.273) + 0.29 * sin(2.3 * x + 0.46 * z)
      const u = abs((x - 66.8 + 0.177 * (z + 35.82)) / 42.23)
      const v = abs((z + 35.74) / 39.34)
      const radial = Math.pow(u ** 3 + v ** 3, 1 / 3)
      const seam = radial * 26 + wave
      let h = -0.71 - T.MathUtils.smoothstep(seam, 17.77, 32.06) * 35.54
      h += 0.39 * sin(seam * 2.05) + 0.43 * sin(x * 0.26 + z * 0.32) + 0.14 * sin(x * 1.71 - z * 0.85)
      // Keep the skirt entirely below the ward and the accessible dungeon.
      h = Math.min(h, -0.58)
      if (x < 60 && z > -22) h -= 13 * T.MathUtils.smoothstep(z, -22, -14)
      if (z > 7) h -= 35 * T.MathUtils.smoothstep(z, 7, 16)
      p.setXYZ(i + j * (nx + 1), x, h, z)
    }
  g.computeVertexNormals()
  add(g, bedrock(), 0, 0, 0)
}
function bell(x, y, z, r) {
  const alloy = 0xbe8e4c
  lathe(
    alloy,
    x,
    y,
    z,
    [
      [1, 0],
      [0.99, 0.09],
      [0.82, 0.22],
      [0.689, 0.52],
      [0.593, 1.09],
      [0.519, 1.23],
      [0.31, 1.32],
      [0.04, 1.33],
    ],
    r,
    r,
    32,
  )
  cyl(iron, x, y + 1.54 * r, z, 0.134, r * 0.577, 0.132, 12)
  cyl(brass, x, y + 0.226 * r, z, 0.898 * r, 0.065 * r, 0.855 * r, 32)
  ball(iron, x, y - 0.071 * r, z, 0.184 * r)
}
function crown(x, y, z, w, h) {
  // Four slightly swept faces meet at a short lead ridge.
  for (let dir = 0; dir < 4; dir++) {
    const ang = (dir * PI) / 2,
      dx = cos(ang),
      dz = sin(ang)
    const pos = [],
      faces = [],
      uv = []
    const N = 10
    for (let row = 0; row <= N; row++) {
      const t = row / N,
        W = w * (1 - t) * (1 - 0.136 * sin(PI * t))
      const a = W + 0.969 * t,
        b = W + 0.099 * t
      const width = dir % 2 ? b : a,
        extent = dir % 2 ? a : b
      for (let s of sides) {
        pos.push(x + dx * width * s + dz * extent, y + h * t, z - dz * width * s + dx * extent)
        uv.push(0.5 + (s * width) / 4, (t * h) / 4)
      }
      const k = row * 2
      if (row < N) faces.push(k, k + 1, k + 2, k + 1, k + 3, k + 2)
      if (row) {
        beam(iron, pos.slice(k * 3 - 6, k * 3 - 3), pos.slice(k * 3, k * 3 + 3), 0.132)
      }
    }
    const g = new T.BufferGeometry()
    g.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
    g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
    g.setIndex(faces)
    g.computeVertexNormals()
    add(g, slate, 0, 0, 0)
  }
  box(iron, x, y + h, z, 2.24, 0.188, 0.33)
  cyl(iron, x, y + h + 1, z, 0.063, 2.28, 0.04, 8)
  ball(gold, x, y + h + 0.59, z, 0.174)
}
const slate = roof.clone()
function belfry(x, z, h, r, variant) {
  const spring = h - 9.26
  const span = r * 2
  box(stone, x, -14.67, z, span + 0.613, 31.06, span + 0.613)
  box(wall, x, spring / 2, z, span, spring, span)
  for (const level of [
    1.52,
    9.17,
    16.63,
    24.515,
    spring - 0.88,
    spring - 0.35,
    spring,
    h - 1.063,
    h - 0.46,
    h,
  ]) {
    box(trim, x, level, z, span + 0.6, 0.278, span + 0.6)
    box(stone, x, level - 0.181, z, span + 0.35, 0.122, span + 0.35)
  }
  box(stone, x, h - 0.558, z, span, 0.768, span)
  for (let s of sides)
    for (let t of sides) {
      const X = x + s * r,
        Z = z + t * r
      cyl(stone, X, spring * 0.5 - 6, Z, 1.293, spring + 12, 0.922, 8)
      cyl(wall, X, spring + 5.08, Z, 1.016, 11.85, 1.139, 12)
      for (let level of [8.86, 16.57, 24.51, spring, h - 0.53, h + 0.36, h + 1.72])
        cyl(trim, X, level, Z, 1.168, 0.31, 1.299, 12)
      for (let j = 0; j < 6; j++) towerWindow(X, Z, 1.137, h + 0.511, (j * PI) / 3, j % 2)
      peak(X, h + 1.914, Z, 1.404, variant ? 9.836 : 10.457)
    }
  for (let i = 0; i < 4; i++) {
    const angle = (PI * i) / 2,
      dx = cos(angle),
      dz = sin(angle)
    const point = (u, v, d = 0) => [x + u * dx + (r + d) * dz, v, z - u * dz + (r + d) * dx]
    for (let j of [-1, 0, 1]) {
      const offset = (j * (r - 0.86) * 2) / 3
      for (let k = 0; k < 4; k++) {
        const y = 5.58 + k * 7.39
        windowAt(
          ...point(offset, y, 0.066),
          1.469,
          4.809,
          angle,
          (j + i + 2 * k + variant) % 4 === 0 ? 0 : 1,
        )
      }
      const width = ((r - 0.86) * 2) / 3
      arch(...point(offset, spring + 0.08), width, 5.19, 2.89, angle, 0.416, 0.779)
      for (let a of sides) {
        const u = offset + width * 0.5 * a
        box(wall, ...point(u, spring + 4.1), 0.373, 8.06, 0.41, angle)
        box(trim, ...point(u, spring + 5.079), 0.673, 0.353, 0.953, angle)
        box(trim, ...point(u, spring + 1.361), 0.576, 2.691, 0.816, angle)
      }
      box(iron, ...point(offset, spring + 1.58), width, 0.068, 0.071, angle)
      for (let a = -3; a <= 3; a++)
        box(iron, ...point(offset + a * 0.284, spring + 0.826), 0.049, 1.52, 0.049, angle)
    }
    for (let s of sides) {
      box(trim, ...point(s * r * 0.299, spring * 0.5, 0.13), 0.332, spring, 0.389, angle)
      box(trim, ...point(s * r * 0.722, spring * 0.5, 0.122), 0.23, spring, 0.323, angle)
    }
  }
  for (let a of sides) {
    box(iron, x + a * 2.324, h - 1.894, z, 0.491, 0.541, span - 0.282)
    bell(x + a * 2.324, h - 5.267, z, 1.95)
  }
  crown(x, h + 0.12, z, r + 0.583, variant ? 14.5 : 15.267)
}
function evensongArcade(x1, x2, z, width, h) {
  const x = (x1 + x2) / 2,
    n = Math.max(2, Math.round((x2 - x1) / 4.28)),
    step = (x2 - x1) / n
  box(wall, x, (h - 17.76) * 0.5, z, x2 - x1, 17.76 + h, width)
  ridge(x, h, z, width, x2 - x1, 7.54, PI / 2)
  for (let s of sides) {
    const Z = z + s * width * 0.5
    for (let j = 0; j < n; j++) {
      const X = x1 + (j + 0.5) * step
      box(trim, X - step * 0.5, h * 0.496, Z, 0.385, h, 0.65)
      for (let y of [h - 5.118, h - 12.769])
        windowAt(
          X,
          y,
          Z + s * 0.09,
          step * 0.522,
          5.84,
          s > 0 ? 0 : PI,
          (j + (y > 10)) % 3 === 1 ? 0 : 1,
        )
    }
    for (let y of [h, h - 8.19, 1.287]) box(trim, x, y, Z, x2 - x1, 0.352, 0.537)
  }
}
export function bellCourt() {
  group('cliffs')
  terrace()
  group('castle')
  evensongArcade(46.39, 92.17, -44.83, 10.44, 20.13)
  // West end turns into a shorter spine at the back of the observatory.
  box(wall, 49.63, 0.063, -35.62, 10, 38.533, 19.96)
  ridge(49.63, 19.33, -35.62, 10.34, 19.96, 7.291, 0)
  for (let j = 0; j < 3; j++)
    for (let s of sides) {
      windowAt(49.63 + s * 5.087, 10.57, -30.17 - j * 4.2, 2.25, 6.874, (s * PI) / 2, 1)
    }
  belfry(66.488, -43.4, 42.08, 5.797, 0)
  belfry(89.238, -41.86, 42.08, 5.797, 1)
  // The deep north wall steps down to a late-medieval gate lodge.
  box(stone, 86.74, -7.3, -25.46, 10.57, 17.93, 24.56)
  box(wall, 86.74, 9.884, -25.46, 10.568, 18.04, 24.56)
  ridge(86.74, 18.972, -25.46, 11.28, 24.56, 6.341, 0)
  for (let side of sides) {
    for (let i = 0; i < 5; i++) {
      const X = 86.74 + side * 5.36,
        Z = -16.37 - 4.48 * i
      windowAt(X, 10.36, Z, 2.387, 7.655, (side * PI) / 2, 1)
      box(trim, X, 10.146, Z + 2.088, 0.439, 18.96, 0.537)
    }
    peak(86.74 + 4.968 * side, 20.5, -13.546, 1.137, 5.9)
    cyl(trim, 86.74 + 4.968 * side, 11, -13.546, 1.138, 19.063, 0.961, 12)
  }
  rose(86.74, 12.564, -13.035, 2.925)
  group('done')
}
