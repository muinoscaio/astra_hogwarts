import { watchRooms } from './observatory.js'
import { T, PI, add, beam, cyl, box, ball, roof, stone, wall, trim, iron, gold } from './world.js'
import { windowAt, glass, arch } from './art.js'

// Continuous courses wrap each roof, independent of the axis of projection.
// Raise the lead seams out of the slate itself so no trim can float beyond it.
const slate = roof.clone()
const { sin, cos, min, max, round } = Math
const tau = PI * 2
function radiusAt(t, r, h) {
  const sweep = h / r > 2.9 ? 0.214 : 0.143
  return r * (1 - t) * (1.008 - sweep * sin(t * PI * 0.971) + 0.159 * Math.exp(-20 * t)) + 0.038 * t
}
function canopy(x, y, z, r, h) {
  const folds = r > 5 ? 20 : r > 3 ? 13 : 9,
    n = folds * 5
  const courses = [
    0, 0.013, 0.036, 0.07, 0.127, 0.203, 0.302, 0.426, 0.575, 0.705, 0.812, 0.895, 0.956, 1,
  ]
  const g = new T.PlaneGeometry(1, 1, n, courses.length - 1)
  const { position: p, uv } = g.attributes
  const rib = min(0.108, r * 0.031)
  const repeat = max(1, round((tau * r) / 4.25))
  for (let j = 0; j < courses.length; j++) {
    const t = courses[courses.length - 1 - j],
      R = radiusAt(t, r, h)
    const delta = min(0.132, (tau * 0.0082) / r)
    for (let i = 0; i <= n; i++) {
      const f = i % 5
      const a = (Math.floor(i / 5) + [0, delta, 0.337, 0.663, 1 - delta][f]) / folds
      const b = R + (f === 0 ? rib * (1 - t) : 0)
      const id = j * (n + 1) + i
      p.setXYZ(id, b * sin(a * tau), h * t, b * cos(a * tau))
      uv.setXY(id, a * repeat, (h * t) / 3.78)
    }
  }
  g.computeVertexNormals()
  add(g, slate, x, y, z, 1, 1, 1, 0, 1.26)
  const skirt = radiusAt(0, r, h)
  cyl(iron, x, y - 0.071, z, skirt - 0.09, 0.168, skirt + 0.034, n)
  cyl(trim, x, y - 0.223, z, r * 0.987, 0.218, skirt - 0.083, n)
  // Short steps on the weathered metal collar beneath the finial.
  const tip = y + h
  cyl(iron, x, tip - 0.015 * h, z, radiusAt(0.97, r, h) + 0.033, 0.031 * h, 0.079, 14)
  cyl(iron, x, tip + 0.57, z, 0.071, 1.469, 0.021, 10)
  ball(gold, x, tip + 0.148, z, min(0.203, r * 0.054))
}
function dormer(x, y, z, r, h, t, angle, w, lit) {
  const top = y + t * h,
    s = sin(angle),
    c = cos(angle)
  const radial = Math.max(radiusAt(t, r, h) + w * 0.47, radiusAt(t - (0.742 * w) / h, r, h) + 0.072)
  const X = x + s * radial,
    Z = z + c * radial
  // A recessed back, two cheeks and a pitched hood reach down behind the slate.
  box(stone, X - s * w * 0.572, top, Z - c * w * 0.572, w, 1.67 * w, 1.16 * w, angle)
  windowAt(X, top, Z, w * 0.648, w * 1.301, angle, lit, false)
  box(trim, X, top - w * 0.722, Z, w * 1.14, 0.123, w * 0.29, angle)
  for (const side of [-1, 1]) {
    const dx = c * side * w * 0.295,
      dz = -s * side * w * 0.295
    box(
      slate,
      X + dx - s * 0.61 * w,
      top + w * 1.069,
      Z + dz - c * 0.61 * w,
      0.872 * w,
      0.123,
      1.81 * w,
      angle,
      1.19,
      0,
      -side * 0.797,
    )
    beam(
      trim,
      [X + s * 0.266 * w, top + w * 1.364, Z + c * 0.266 * w],
      [X + dx * 1.98 + s * 0.266 * w, top + 0.781 * w, Z + dz * 1.98 + c * 0.266 * w],
      0.082,
    )
  }
  const gable = new T.Shape()
  gable.moveTo(-0.499, 0.802)
  gable.lineTo(0, 1.358)
  gable.lineTo(0.499, 0.802)
  gable.closePath()
  add(
    new T.ExtrudeGeometry(gable, { depth: 1.29, bevelEnabled: false }),
    wall,
    X - s * w * 1.138,
    top,
    Z - c * w * 1.138,
    w,
    w,
    w,
    angle,
  )
}
export function peak(x, y, z, r, h) {
  canopy(x, y, z, r, h)
  if (r < 3.33) return
  const main = r > 10.5
  const rows = main ? [0.197, 0.411, 0.602] : r > 7 ? [0.19, 0.452] : [0.237]
  for (const [j, t] of rows.entries()) {
    const count = main ? 13 - j * 3 : r > 7 ? 10 - j * 3 : 6
    const w = min(main ? 1.37 : r > 7 ? 1.01 : 0.84, r * 0.215) * (1 - j * 0.147)
    for (let i = 0; i < count; i++)
      dormer(x, y, z, r, h, t, (tau * (i + 0.47 * j)) / count, w, (2 * i + j) % 5 > 2 ? 1 : 0)
  }
}

// Splay each light along the curve of its drum, instead of a tangent card
// whose edges would become visibly detached over the smaller turrets.
const windows = new Map()
export function towerWindow(x, z, r, Y, a, k) {
  if (!windows.has(r)) {
    const w = min(1.175, r * 0.475),
      h = r > 3 ? 2.72 : 1.94
    const g = new T.PlaneGeometry(w, h, 6, 1),
      p = g.attributes.position
    for (let i = 0; i < p.count; i++) {
      const u = p.getX(i)
      p.setZ(i, Math.sqrt(r * r - u * u) - r + 0.026)
    }
    g.computeVertexNormals()
    windows.set(r, { g, w, h })
  }
  const { g, w, h } = windows.get(r)
  const s = sin(a),
    c = cos(a),
    X = x + r * s,
    Z = z + r * c
  const lit = sin(X * 3.51 + Y * 4.53 + Z * 2.46)
  add(g, glass(k), X, Y, Z, 1, 1, 1, a, k === 0 ? 1.62 : lit > 0.64 ? 0.49 : 0.11)
  box(trim, X, Y - h * 0.5 - 0.04, Z, w + 0.186, 0.117, 0.264, a)
}
export function foundation(x, z, r, base) {
  if (base <= 0) {
    // The lower shafts continue through the escarpment below the lake plane.
    if (z > 20 || z < -18 || x > 54) {
      const foot = -35.5
      cyl(stone, x, (base + foot) / 2, z, r * 1.148, base - foot + 0.06, r, 32)
      cyl(trim, x, base - 0.08, z, r + 0.17, 0.31, r + 0.13, 32)
    }
    return
  }
  if (base === 23) return
  if (base === 5.42) {
    // Keep the Marble Staircase clear beneath the western corbel.
    cyl(trim, x, base - 0.43, z, 0.32, 0.92, r + 0.07, 32)
    return
  }
  const height = min(r * 1.75, base - 7.3)
  // The uppermost satellites spring off the walls on raked masonry brackets.
  const dx = x === -57 ? 2.98 : 0
  const shape = new T.CylinderGeometry(r + 0.08, r * 0.49, height, 40, 1, false)
  const p = shape.attributes.position
  for (let i = 0; i < p.count; i++) {
    const k = 0.5 - p.getY(i) / height
    p.setX(i, p.getX(i) + dx * k)
  }
  shape.computeVertexNormals()
  add(shape, stone, x, base - height * 0.5 + 0.018, z)
  cyl(trim, x, base + 0.02, z, r + 0.13, 0.24, r + 0.19, 40)
}
export function observatory(x, y, z) {
  const r = 7.77
  for (let i = 0; i < 12; i++) {
    const a = ((i + 0.5) * PI) / 6,
      s = sin(a),
      c = cos(a)
    const centre = r * cos(PI / 12)
    arch(x + s * centre, y + 5.094, z + c * centre, 2 * r * sin(PI / 12), 0, 2.446, a, 0.263, 0.56)
    beam(iron, [x + s * centre, y + 7.661, z + c * centre], [x, y + 7.76, z], 0.14)
  }
  cyl(trim, x, y + 7.701, z, r + 0.244, 0.392, r + 0.967, 48)
  cyl(iron, x, y + 7.413, z, r + 0.382, 0.145, r + 0.446, 48)
  cyl(iron, x, y + 7.264, z, 0.801, 0.27, 0.945, 24)
  watchRooms(x, y, z, canopy, towerWindow)
}
