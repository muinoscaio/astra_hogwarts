import { T, PI, group, add, box, beam, cyl, ball, ring, wall, trim, stone, roof, iron } from './world.js'
import { arch, windowAt, rose } from './art.js'
import { brass } from './craft.js'

const sides = [-1, 1]

// The pointed cut follows the archivolt already fitted in the lower arcade.
// Fill only the spandrels above it, keeping the openings clear to the garden.
function spandrel(x, z, span, spring, rise, top, rot = 0) {
  const r = span / 2
  const shape = new T.Shape()
  shape.moveTo(-r, top)
  shape.lineTo(r, top)
  shape.lineTo(r, spring)
  shape.quadraticCurveTo(r, spring + 0.73 * rise, 0, spring + rise)
  shape.quadraticCurveTo(-r, spring + 0.73 * rise, -r, spring)
  shape.closePath()
  const g = new T.ExtrudeGeometry(shape, { depth: 0.225, bevelEnabled: false, curveSegments: 10 })
  add(g, wall, x - Math.sin(rot) * 0.113, 0, z - Math.cos(rot) * 0.113, 1, 1, 1, rot)
}

// A continuous pitched roof with a lead roll over the ridge and a seam at
// each bay. Run is parallel to world X for a cloister and Z for a range.
function roofRun(x, z, length, half, base, rise, alongX, bays) {
  const angle = Math.atan2(rise, half),
    slope = Math.hypot(half, rise)
  const dims = (m, y, offset, w, h, d, roll = 0) =>
    box(
      m,
      x + (alongX ? 0 : offset),
      y,
      z - (alongX ? offset : 0),
      w,
      h,
      d,
      alongX ? PI / 2 : 0,
      1,
      0,
      roll,
    )
  for (const a of sides) {
    dims(roof, base + rise * 0.5, a * half * 0.5, slope + 0.14, 0.157, length, -a * angle)
    dims(trim, base - 0.156, a * (half - 0.234), 0.425, 0.283, length - 0.08)
    for (let j = 0; j <= bays; j++) {
      const v = (length - 0.21) * (j / bays - 0.5)
      const start = alongX ? [x + v, base + 0.11, z - a * half] : [x + a * half, base + 0.11, z + v]
      const end = alongX ? [x + v, base + rise + 0.11, z] : [x, base + rise + 0.11, z + v]
      beam(iron, start, end, 0.059)
    }
  }
  dims(iron, base + rise + 0.094, 0, 0.177, 0.164, length + 0.097)
}

function cloister(z, south) {
  const outer = south ? 20.888 : -10.806,
    inner = south ? 17.809 : -7.89
  roofRun(67.756, z, 27.316, south ? 2.146 : 1.828, 6.246, south ? 2.127 : 1.89, true, 9)
  for (let j = 0; j < 5; j++) {
    const x = 57 + j * 6
    spandrel(x, inner, 6, 3, 2.946, 6.213)
    if (!south && j === 2) {
      arch(x, 0, inner, 6, 3, 2.946, 0, 0.244, 0.472)
      continue
    }
    // The greenhouse entry wall already supports the centre of the north walk.
    if (south || j === 0 || j === 4) {
      arch(x, 1.741, outer, 6, 1.261, 2.946, 0, 0.276, 0.388)
      spandrel(x, outer, 6, 3, 2.946, 6.24)
    }
    if (j === 4) continue
    const X = x + 3
    for (const Z of [inner, outer]) {
      box(trim, X, 4.66, Z, 0.416, 3.145, 0.416)
      box(trim, X, 5.94, Z, 0.63, 0.266, 0.58)
      cyl(trim, X, 6.548, Z, 0.276, 1.327, 0.218, 8)
      cyl(roof, X, 7.813, Z, 0.381, 1.374, 0.019, 8)
    }
  }
  if (!south) return
  // Outer pilasters land on the cliff foundation, never on the path inside.
  for (let j = 0; j < 5; j++) {
    const X = 54.72 + 5.82 * j
    box(stone, X, -15.5, 21.04, 0.68, 33, 0.804)
    for (const h of [-0.26, -3.12, -9.05]) box(trim, X, h, 21.125, 0.795, 0.265, 0.944)
  }
  box(trim, 68.44, -0.46, 21.015, 28.96, 0.315, 0.72)
}

function eastGallery() {
  const x = 83.046
  // Cap both ends of the high walk. The southern corner meets its round turret.
  box(wall, 83.084, 6.065, -10.766, 3.812, 12.115, 0.388)
  box(wall, 83.084, 6.065, 20.779, 3.812, 12.115, 0.36)
  box(wall, 84.523, 5.946, 4.993, 0.558, 12.004, 31.536)
  box(stone, 84.307, -16.019, 4.993, 1.008, 32.122, 31.536)
  box(wall, 80.981, 9.049, 5, 0.38, 5.956, 31.732)
  box(stone, 82.437, 11.75, 5, 2.773, 0.373, 31.674)
  roofRun(x, 5.224, 31.55, 2.633, 12.305, 4.313, false, 10)
  const cap = new T.Shape()
  cap.moveTo(-2.48, 0)
  cap.lineTo(0, 4.28)
  cap.lineTo(2.48, 0)
  cap.closePath()
  for (const z of [-10.568, 20.991]) {
    add(new T.ExtrudeGeometry(cap, { depth: 0.196, bevelEnabled: false }), wall, x, 12.097, z - 0.067)
    for (const s of sides) beam(trim, [x + s * 2.521, 12.25, z], [x, 16.495, z], 0.22)
    windowAt(
      z > 0 ? 82.12 : x,
      9.683,
      z > 0 ? 21.183 : -10.98,
      z > 0 ? 1.085 : 1.934,
      3.326,
      z > 0 ? 0 : PI,
      1,
    )
  }
  for (const y of [6.34, 7.01, 11.596, 12.032]) {
    box(trim, 80.825, y, 5, 0.32, 0.189, 31.754)
    box(trim, 84.872, y, 5, 0.364, 0.196, 31.754)
  }
  for (let i = -2; i <= 2; i++) {
    const z = 5 + i * 6.19
    spandrel(80.942, z, 6.19, 3.34, 2.77, 6.3, PI / 2)
    // Paired cusped lights above the garden arches.
    for (const s of sides) {
      windowAt(80.748, 9.298, z + s * 0.724, 1.162, 3.693, -PI / 2, (i + s) % 2 === 0 ? 1 : 0)
      arch(80.697, 7.37, z + s * 0.724, 1.3, 2.706, 1.118, PI / 2, 0.117, 0.227)
    }
    const Z = z - 3.095
    box(trim, 80.84, 7.714, Z, 0.374, 8.597, 0.395)
    box(wall, 84.987, -9.12, Z, 1.078, 42, 0.681)
    for (const h of [-13.573, -5.997, 1.559, 7.042, 11.63]) box(trim, 85.141, h, Z, 1.115, 0.304, 0.943)
    cyl(trim, 85.038, 12.712, Z, 0.377, 1.867, 0.296, 8)
    cyl(roof, 85.038, 14.648, Z, 0.483, 2.109, 0.018, 8)
    ball(brass, 85.038, 15.779, Z, 0.071)
    // Stained glass on the back of the existing gallery windows.
    arch(84.867, 1.36, z, 3.837, 6.318, 3.005, PI / 2, 0.244, 0.362)
    for (const a of [-1, 0, 1]) {
      const tall = a === 0 ? 7.818 : 6.803
      windowAt(84.847, 1.517 + tall / 2, z + a * 1.184, 1.059, tall, PI / 2, (i + a) % 3 === 0 ? 0 : 1)
    }
    box(trim, 84.973, 4.892, z, 0.37, 0.204, 3.861)
    if (i % 2 === 0) {
      const h = i === 0 ? 4.597 : 3.114,
        w = i === 0 ? 4.351 : 3.419
      const g = new T.Shape()
      g.moveTo(-w / 2, 0)
      g.lineTo(0, h)
      g.lineTo(w / 2, 0)
      g.closePath()
      add(
        new T.ExtrudeGeometry(g, { depth: 3.272, bevelEnabled: false }),
        wall,
        82.13,
        11.965,
        z,
        1,
        1,
        1,
        PI / 2,
      )
      roofRun(83.828, z, 3.52, w * 0.535, 12.143, h, true, 2)
      rose(85.433, 12.992, z, i === 0 ? 0.831 : 0.62, PI / 2)
      ring(trim, 85.5, 12.992, z, i === 0 ? 0.88 : 0.66, 0.078, PI / 2)
    }
  }
}

// Shallow weathered glazing across the existing opaque skylight. Each panel
// gets its own hue; the raised ironwork remains visible from either side.
function conservatory() {
  const panes = new T.MeshPhongMaterial({
    color: 0xb0d3c4,
    emissive: 0x233335,
    specular: 0xedf9ff,
    shininess: 56,
    vertexColors: true,
    side: T.DoubleSide,
  })
  const ridge = 9.868
  const eave = 6.0
  const edge = 7.906
  const roofHeight = (x) => ridge - ((ridge - eave) * Math.abs(x)) / edge
  for (const s of sides) {
    const x = 69 + s * edge
    for (let j = 0; j < 7; j++) {
      const z = -11.05 - j * 2.27
      box(panes, x, 3.644, z - 1.135, 0.028, 4.722, 2.267, 0, 0.317 + 0.124 * Math.cos(j * 1.612 + s))
      beam(iron, [69, ridge, z], [x, eave, z], 0.13)
      const slope = Math.hypot(edge, ridge - eave)
      box(
        panes,
        69 + s * edge * 0.5,
        (ridge + eave) * 0.5,
        z - 1.135,
        slope,
        0.047,
        2.27,
        0,
        0.631 + 0.102 * Math.sin(j * 2.32 + s),
        0,
        -s * Math.atan2(ridge - eave, edge),
      )
      for (let k = 0; k < 2; k++) {
        const u = z - 0.756 * (1 + k)
        box(iron, x, 3.627, u, 0.112, 4.826, 0.044)
        beam(iron, [69, ridge, u], [x, eave, u], 0.051)
      }
    }
    for (const y of [1.397, 2.601, 3.796, 4.92, 5.97]) box(iron, x, y, -19, 0.145, 0.067, 16.1)
    for (let j = 0; j < 7; j++) {
      const u = (s * edge * (j + 1)) / 8
      box(iron, 69 + u, roofHeight(u) + 0.041, -19, 0.068, 0.088, 16.293)
    }
    box(trim, x, 1.292, -19, 0.432, 0.153, 16.086)
    for (const z of [-27, -11]) beam(iron, [69, ridge, z], [x, eave, z], 0.15)
  }
  box(iron, 69, ridge, -19, 0.297, 0.237, 16.397)
  for (let j = 0; j <= 16; j++) {
    const z = -11.1 - 0.988 * j
    cyl(iron, 69, ridge + 0.247, z, 0.056, 0.448, 0.031, 7)
    ball(brass, 69, ridge + 0.506, z, 0.073)
  }
  for (const z of [-27.236, -10.724]) {
    const face = z < -15 ? -1 : 1
    const profile = new T.Shape()
    const glazingBase = z < -15 ? 6.81 : 7.35
    const halfSpan = (edge * (ridge - glazingBase)) / (ridge - eave)
    profile.moveTo(-halfSpan, glazingBase)
    profile.lineTo(halfSpan, glazingBase)
    profile.lineTo(0, ridge)
    profile.closePath()
    add(
      new T.ExtrudeGeometry(profile, { depth: 0.068, bevelEnabled: false }),
      panes,
      69,
      0,
      z - 0.034,
      1,
      1,
      1,
      0,
      0.496,
    )
    const front = z + face * 0.086
    const sill = z < -15 ? 6.86 : 7.43
    // Cap the triangular span with an arched lattice fan.
    for (const a of sides) beam(iron, [69, ridge, front], [69 + edge * a, eave, front], 0.14)
    box(iron, 69, sill, front, (2 * edge * (ridge - sill)) / (ridge - eave), 0.131, 0.11)
    for (let j = -6; j <= 6; j++) {
      const u = j * 1.035
      if (roofHeight(u) > sill)
        beam(iron, [69 + u * 0.61, sill, front], [69 + u, roofHeight(u), front], 0.077)
    }
    cyl(iron, 69, ridge + 0.516, z, 0.091, 1.349, 0.031, 9)
    ball(brass, 69, ridge + 1.12, z, 0.132)
  }
  const z = -27.301
  for (let i = -2; i <= 2; i++) {
    const x = 69 + i * 3.014
    arch(x, 1.26, z, 2.35, 3.475, 1.605, PI, 0.17, 0.257)
    windowAt(x, 3.71, z, 1.947, 4.584, PI, i % 2 ? 1 : 3)
  }
  for (let i = -2.5; i <= 2.5; i++) {
    const x = 69 + 3.014 * i
    box(trim, x, 2.981, z, 0.343, 6.472, 0.516, 0, 1.06)
    cyl(trim, x, 6.52, z, 0.302, 1.201, 0.055, 8)
  }
  box(trim, 69, 1.143, z, 16.264, 0.25, 0.446)
}

export function eastRange() {
  group('eastern')
  cloister(19.38, true)
  cloister(-9.087, false)
  eastGallery()
  conservatory()
  group('done')
}
