// The stacks are stepped into a battered base. The lower northern reading
// room meets the taller Library at a change in roof width and pitch.
import { T, PI, add, box, cyl, beam, ring, ball, roof, wall, stone, trim, iron, gold } from './world.js'
import { arch, windowAt, glass, rose } from './art.js'
import { peak } from './spires.js'
const { cos, sin, abs, hypot } = Math
const sides = [-1, 1]

// All points along a light, including the outer jambs, lie on the drum.
// Thin sash frames go into the stone rather than sitting on a flat decal.
const panes = new Map()
function curvedLight(x, z, r, a, y, w, h, k) {
  const id = [r, w, h].join()
  if (!panes.has(id)) {
    const g = new T.PlaneGeometry(w, h, 5, 1),
      p = g.attributes.position
    for (let j = 0; j < p.count; j++) {
      const t = p.getX(j) / r
      p.setXYZ(j, r * sin(t), p.getY(j), r * (cos(t) - 1) + 0.035)
    }
    g.computeVertexNormals()
    panes.set(id, g)
  }
  const X = x + r * sin(a),
    Z = z + r * cos(a)
  add(panes.get(id), glass(k), X, y, Z, 1, 1, 1, a, k === 1 ? 0.246 : k === 2 ? 0.63 : 1.49)
  for (const side of sides) {
    const t = a + (side * (w * 0.5 + 0.037)) / r
    box(trim, x + r * sin(t), y - h * 0.128, z + r * cos(t), 0.099, h * 0.752, 0.197, t)
  }
  box(trim, X, y - h * 0.5 - 0.037, Z, w + 0.278, 0.172, 0.348, a)
}
function towerBay(x, z, r, a, level, variant, warm) {
  const wide = variant === 1
  const y = [10.48, 19.96, 27.84, 34.89][level]
  const h = [3.117, 4.415, 3.916, 3.34][level]
  if (wide) {
    for (const s of sides) curvedLight(x, z, r, a + (s * 0.571) / r, y, 0.924, h, warm)
    if (level === 1 || level === 2)
      arch(
        x + sin(a) * (r + 0.024),
        y - h / 2,
        z + cos(a) * (r + 0.024),
        2.409,
        h * 0.735,
        1.574,
        a,
        0.127,
        0.343,
      )
  } else {
    curvedLight(x, z, r, a, y, variant === 2 ? 1.5 : 1.017, h, warm)
    if (variant === 2) {
      const u = x + sin(a) * (r + 0.061),
        v = z + cos(a) * (r + 0.061)
      box(iron, u, y - 0.39, v, 0.071, h - 0.838, 0.067, a)
      box(trim, u, y - 0.513, v, 1.498, 0.088, 0.132, a)
    }
  }
}
export function residence(x, z, r, h, west) {
  const bays = west ? 14 : 16,
    N = bays * 5
  cyl(stone, x, -15.57, z, r * 1.204, 40.74, r, N)
  cyl(wall, x, (h + 4.62) / 2, z, r, h - 4.62, r, N)
  for (const y of [-17.16, -7.43, 4.79, 14.53, 24.12, 31.03, h - 1.596, h - 0.607]) {
    const R = r * (1 + (0.204 * Math.max(0, 4.8 - y)) / 40.74)
    cyl(trim, x, y, z, R + 0.079, 0.366, R + 0.312, N)
    if (y >= 14) cyl(stone, x, y - 0.252, z, R + 0.058, 0.136, R + 0.176, N)
  }
  for (let i = 0; i < bays; i++) {
    const a = ((i + (west ? 0.35 : 0)) * 2 * PI) / bays
    const X = x + r * sin(a),
      Z = z + r * cos(a)
    // Discard buried bays where the stair vestibule or library meets a tower.
    if (west ? X < -57.52 || Z > -32.5 : Z > -46.6 && X < -23.09) continue
    for (let k = 0; k < 4; k++) {
      if (!k && i % 2) continue
      const t = sin(i * 125.78 + k * 67.15 + r * 3.417)
      const type = k === 1 ? 1 : k === 3 ? (i % 3 === 2 ? 2 : 0) : k === 2 ? (i % 2 ? 1 : 2) : 0
      const light = t < -0.54 ? 1 : t > 0.73 && k !== 0 ? 2 : 0
      towerBay(x, z, r, a, k, type, light)
    }
    const b = a + PI / bays
    const point = (radius) => [x + radius * sin(b), z + radius * cos(b)]
    const [u, v] = point(r + 0.087)
    box(trim, u, h - 1.011, v, 0.475, 1.882, 0.765, b)
    cyl(trim, u, h - 2.354, v, 0.105, 0.834, 0.317, 8)
    if (i % 2 === 0) {
      const [u2, v2] = point(r * 1.196)
      beam(stone, [u2, -36, v2], [u, 4.84, v], 0.994, 1.083)
      box(trim, u, 20.824, v, 0.408, 32.3, 0.478, b)
      for (const y of [4.712, 14.531, 24.15, 31.137]) box(trim, u, y, v, 0.771, 0.37, 0.845, b)
    }
  }
}

// True pitched slabs with a lead-capped ridge. The face of the larger
// southern roof is supplied by libraryFront, including its original rose.
function pitched(x, z, span, depth, y, rise, panels) {
  const tilt = Math.atan2(rise, span),
    length = hypot(span, rise)
  for (const side of sides) {
    box(
      roof,
      x + side * span * 0.5,
      y + rise * 0.5,
      z,
      length + 0.624,
      0.354,
      depth + 0.663,
      0,
      1,
      0,
      -side * tilt,
    )
    box(trim, x + side * span, y - 0.155, z, 0.551, 0.412, depth + 0.496)
    for (let n = 0; n <= panels; n++) {
      const Z = z + depth * (n / panels - 0.5)
      const mat = n === 0 || n === panels ? trim : iron
      const rail = mat === trim ? 0.183 : 0.063
      box(
        mat,
        x + side * span * 0.5,
        y + rise * 0.5 + 0.257,
        Z,
        length + 0.631,
        0.146,
        rail,
        0,
        1,
        0,
        -side * tilt,
      )
    }
  }
  box(iron, x, y + rise + 0.153, z, 0.43, 0.326, depth + 0.824)
}

function cornerTower(x, z, r, h) {
  cyl(stone, x, -12, z, r * 1.297, 47.2, r, 24)
  cyl(wall, x, (h + 11.49) / 2, z, r, h - 11.49, r, 36)
  for (const k of [11.55, 14.03, h - 4.283, h - 0.996, h - 0.353])
    cyl(trim, x, k, z, r + 0.04, 0.225, r + 0.197, 32)
  for (let j = 0; j < 7; j++) {
    const a = (2 * PI * j) / 7
    if (cos(a) > 0.66) continue
    curvedLight(x, z, r, a, h - 2.773, 0.65, 1.832, j % 3 === 1 ? 1 : 0)
  }
  peak(x, h, z, r, h > 25 ? 8.621 : 6.87)
}
function rearArcade(x, Z) {
  // Slightly tapered foundation piers stay seated below the lake's surface.
  for (let i = -1; i <= 1; i++) {
    const X = x + i * 5.025
    arch(X, -16.92, Z - 0.162, 4.449, 23.021, 5.315, PI, 0.451, 0.68, trim)
    arch(X, 5.839, Z - 0.181, 3.969, 0, 4.89, PI, 0.179, 0.948, stone)
    const W = i === 0 ? 1.752 : 1.123
    box(stone, X, 5.441, Z - 0.021, W + 0.148, 5.943, 0.095)
    windowAt(X, 5.441, Z - 0.042, W, 5.809, PI, i === 0 ? 2 : 1)
    for (const y of [-8.46, -2.42]) windowAt(X, y, Z - 0.019, 0.513, 1.788, PI, 1, false)
    box(trim, X, 1.954, Z - 0.418, 3.123, 0.245, 0.921)
    for (const s of sides) {
      box(stone, X + s * 0.962, 1.39, Z - 0.36, 0.417, 1.085, 0.647)
      cyl(trim, X + s * 0.962, 0.718, Z - 0.506, 0.101, 0.347, 0.237, 8)
    }
  }
  for (let i = 0; i < 4; i++) {
    const X = x + (i - 1.5) * 5.025
    box(stone, X, -12.72, Z - 0.607, 1.127, 51.85, 1.719)
    box(stone, X, -19.055, Z - 1.556, 1.499, 33.196, 1.049)
    box(trim, X, -1.592, Z - 1.605, 1.53, 2.44, 0.374, 0, 0.936, 0.443)
    for (let y of [-14.38, -5.17, 5.99, 12.364]) box(trim, X, y, Z - 0.663, 1.55, 0.486, 1.982)
  }
  for (let y of [12.75, 13.404, 13.914]) box(trim, x, y, Z - 0.17, 18.823, 0.314, 0.638)
}
function northernGable(x, z) {
  const shape = new T.Shape()
  shape.moveTo(-7.16, 0)
  shape.lineTo(0, 7.891)
  shape.lineTo(7.16, 0)
  shape.closePath()
  add(new T.ExtrudeGeometry(shape, { depth: 16.124, bevelEnabled: false }), wall, x, 20.961, z)
  for (const s of sides) {
    beam(trim, [x + s * 7.316, 20.887, z - 0.251], [x, 28.962, z - 0.251], 0.354)
    beam(stone, [x + s * 6.775, 20.747, z - 0.194], [x, 28.171, z - 0.194], 0.189)
  }
  // Three tall stained-glass lights beneath a radially carved oculus.
  for (let j = -1; j <= 1; j++) {
    const X = x + j * 3.759
    const h = j ? 5.39 : 6.51
    arch(X, 14.51, z - 0.146, 2.867, h - 1.797, 1.937, PI, 0.216, 0.377)
    for (const s of sides) {
      const mid = 14.584 + (h - 0.461) / 2
      box(stone, X + s * 0.595, mid, z - 0.029, 1.116, h - 0.321, 0.146)
      windowAt(X + s * 0.595, mid, z - 0.081, 1.068, h - 0.461, PI, j ? 0 : 2)
    }
    box(trim, X, 14.51, z - 0.182, 3.274, 0.213, 0.697)
    ring(trim, X, 14.51 + h - 0.306, z - 0.331, 0.289, 0.066)
  }
  const drum = new T.CylinderGeometry(2.194, 2.194, 0.203, 48)
  add(drum, stone, x, 23.59, z - 0.063, 1, 1, 1, 0, 1, PI / 2)
  rose(x, 23.59, z - 0.189, 1.858, PI)
  for (const [r, t] of [
    [1.889, 0.122],
    [2.122, 0.108],
  ])
    ring(trim, x, 23.59, z - 0.219, r, t)
  for (const side of sides) {
    const X = x + side * 3.671
    arch(X, 20.632, z - 0.219, 2.222, 0, 1.92, PI, 0.151, 0.234)
    box(trim, X, 20.599, z - 0.2, 2.563, 0.217, 0.304)
  }
  cyl(iron, x, 29.68, z, 0.064, 1.68, 0.043)
  ball(gold, x, 29.497, z, 0.173)
}
export function northLibrary() {
  const x = -68,
    Z = -72.115
  box(stone, x, -10.62, -48, 18.22, 49.01, 48)
  box(wall, x, 19.801, -43, 18.24, 11.763, 26.34)
  box(wall, x, 17.475, -64.015, 14.31, 7.143, 16.16)
  box(trim, x, 13.944, -48, 18.43, 0.392, 48.29)
  // The existing covered walkway supplies its own wall and the entrance end.
  box(wall, -54.48, 13.58, -26, 25, 0.79, 4.42)
  box(roof, -54.48, 18.1, -26, 25, 0.68, 4.34)
  for (const a of sides) {
    const rot = (a * PI) / 2
    for (let j = 0; j < 5; j++) {
      const z = -32.6 - j * 5.2
      if (a < 0 || z < -48.5) {
        windowAt(x + a * 9.169, 20, z, 3.013, 7.46, rot, 2)
        arch(x + a * 9.256, 16.183, z, 3.437, 4.629, 3.469, rot, 0.23, 0.432)
        arch(x + a * 9.226, -12.039, z, 4.267, 18.574, 5.376, rot, 0.393, 0.813, stone)
        windowAt(x + a * 9.166, 7.421, z, 1.021, 3.17, rot, j % 2 ? 1 : 0)
      }
      const edge = z - 2.6
      const X = x + a * 9.34
      if (a > 0 && edge > -48.5) continue
      box(trim, X, -4.881, edge, 0.972, 62.411, 1.08)
      for (let y of [-12.12, -1.564, 6.54, 13.99, 24.94]) box(trim, X, y, edge, 1.318, 0.437, 1.273)
      cyl(roof, X, 28.26, edge, 0.94, 5.73, 0.05, 10)
    }
    for (let j = 0; j < 3; j++) {
      const z = -58.82 - 5.119 * j
      windowAt(x + a * 7.182, 17.568, z, 2.27, 4.728, rot, j === 1 ? 2 : 1)
      const X = x + a * 9.237
      arch(X, -12.039, z, 4.079, 18.574, 5.376, rot, 0.393, 0.813)
      windowAt(X - a * 0.086, 5.27, z, 1.061, 4.69, rot, j === 1 ? 0 : 1)
      if (j !== 2) box(stone, X, -11, z - 2.537, 1.51, 49.18, 0.877)
    }
  }
  pitched(x, -43, 9.23, 26.482, 25.405, 9.131, 7)
  pitched(x, -64.038, 7.182, 16.142, 20.97, 7.91, 5)
  northernGable(x, Z)
  rearArcade(x, -72)
  cornerTower(x - 8.038, -71.125, 1.484, 26.61)
  cornerTower(x + 8.038, -71.125, 1.373, 22.063)
}
