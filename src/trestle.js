import { T, PI, add, box, beam, cyl, lamp, stone, trim, wall, wood, rocky, iron } from './world.js'
import { S, brass, oak, walnut } from './craft.js'
import { arch } from './art.js'
import { crag } from './highlands.js'

// Roof posts and deck transoms share stations. One pointed span runs between
// every third post, with the last three bays resting on the Stone Circle bank.
const pitch = 3.435
export const station = (i) => -61.97 - i * pitch
const span = pitch * 3
const rock = crag()

function rockFoot(x, y, z, w, h, d, angle, shade = 1.16) {
  add(rock, rocky, x, y, z, w, h, d, angle, shade, 0.079, -0.111)
}

// A single continuous rock core meets both the turf and the bottom of the loch.
// The terraces widen below the waterline, leaving the high arch unobstructed.
function lookoutRock() {
  const levels = [
    [-0.108, 11.15],
    [-0.68, 10.98],
    [-1.42, 10.68],
    [-3.78, 10.73],
    [-5.22, 10.11],
    [-8.51, 10.55],
    [-12.94, 10.86],
    [-14.67, 11.36],
    [-19.67, 11.62],
    [-23.51, 12.18],
    [-26.21, 12.64],
    [-30.04, 13.15],
    [-31.82, 13.77],
    [-36.85, 14.82],
  ]
  const count = 64
  const cliff = new T.CylinderGeometry(1, 1, 1, count, levels.length - 1, true)
  const pos = cliff.attributes.position
  for (let j = 0; j < levels.length; j++)
    for (let i = 0; i <= count; i++) {
      const a = (2 * PI * i) / count,
        [h, r] = levels[j],
        wear = Math.min(1, j * 0.42)
      const radius =
        r +
        wear *
          (0.703 * Math.cos(7 * a) +
            0.613 * Math.sin(15 * a + j * 0.28) +
            0.32 * Math.sin(29 * a + j * 0.82))
      const y = h + wear * (0.463 * Math.sin(4 * a + j * 0.183) + 0.485 * Math.cos(13 * a))
      pos.setXYZ(j * (count + 1) + i, -95 + Math.cos(a) * radius, y, 5 + Math.sin(a) * radius)
    }
  cliff.computeVertexNormals()
  add(cliff, rocky, 0, 0, 0, 1, 1, 1, 0, 1.35)
  for (let j = 0; j < 24; j++) {
    const a = (j * 2 * PI) / 24,
      c = Math.cos(a),
      s = Math.sin(a)
    if (c > 0.91) continue
    rockFoot(-95 + 10.1 * c, -6.37, 5 + 10.1 * s, 2.17, 4.14 + 0.71 * Math.cos(3 * a), 2.26, a)
    rockFoot(-95 + 10.73 * c, -17.49, 5 + 10.73 * s, 2.65, 8.12 + 1.43 * Math.cos(8 * a), 2.08, a)
    rockFoot(-95 + 12.42 * c, -31.67, 5 + 12.42 * s, 3.28, 4.85 + 1.43 * s, 2.7, a)
  }
}

// Battered piers with cutwaters. Each solid stem continues below lake level
// even where nearby cliffs hide its foot from the bridge.
function pier(x, end) {
  const shape = new T.CylinderGeometry(1, 1, 1, 8, 1, false)
  const pos = shape.attributes.position
  const corners = [
    [0, 3.84],
    [1.34, 2.61],
    [1.34, 0],
    [1.34, -2.61],
    [0, -3.84],
    [-1.34, -2.61],
    [-1.34, 0],
    [-1.34, 2.61],
  ]
  for (let i = 0; i < pos.count; i++) {
    if (Math.hypot(pos.getX(i), pos.getZ(i)) < 0.1) continue
    const a = Math.atan2(pos.getX(i), pos.getZ(i))
    const [u, v] = corners[(8 + Math.round((4 * a) / PI)) % 8],
      f = 0.5 - pos.getY(i)
    pos.setXYZ(i, u * (1 + 0.52 * f), pos.getY(i), v * (1 + 0.28 * f))
  }
  shape.computeVertexNormals()
  add(shape, stone, x, -22.22, 5, 1, 27.56, 1, 0, 1.73)
  const baseWidth = end ? 3.85 : 3.16
  box(wall, x, -8.35, 5, baseWidth - 0.39, 1.12, 6.09, 0, 1.42)
  box(trim, x, -8.88, 5, baseWidth - 0.26, 0.26, 6.23, 0, 1.35)
  box(trim, x, -7.82, 5, baseWidth, 0.31, 6.48, 0, 1.32)
  box(stone, x, -7.56, 5, baseWidth - 0.14, 0.253, 6.29, 0, 1.57)
  box(trim, x, -7.344, 5, baseWidth + 0.09, 0.201, 6.77, 0, 1.43)
  // Paired timber sills take the load of the two outer curved ribs.
  for (const s of S) {
    box(walnut, x + s * 0.392, -7.106, 5, 0.436, 0.33, 6.156, 0, 1.64)
    box(oak, x, -6.836, 5 + s * 2.436, 2.64, 0.301, 0.728, 0, 1.34)
    box(iron, x + s * 0.394, -7.087, 5, 0.152, 0.39, 6.183)
    // A tapered stone hood ties the cutwater into the square abacus.
    cyl(trim, x, -8.632, 5 + s * 3.017, 0.864, 1.29, 0.197, 8, 1.27)
    if (!end) {
      box(iron, x, -7.185, 5 + s * 3.27, 0.771, 0.139, 0.674)
      lamp(x, -7.084, 5 + s * 3.245, 0.94)
    }
    rockFoot(x + s * 0.984, -30.8, 5, 2.315, 5.846, 3.772, s * 0.151)
    rockFoot(x, -31.46, 5 + s * 3.213, 1.896, 3.054, 2.42, s * 0.392)
  }
  for (const y of [-17.4, -25.35]) {
    const widen = (-y - 8.44) / 27.56
    box(stone, x, y, 5, 2.82 + 1.46 * widen, 0.48, 5.52 + 1.46 * widen, 0, 1.75)
  }
}

function patio() {
  // Retaining wall under the existing courtyard terrace, with blind arcades
  // on its exposed south and west faces. Their pilasters land on bedrock.
  box(stone, -58, -18.17, -1.82, 7.85, 35.66, 19.32, 0, 1.23)
  box(trim, -58, -0.722, -1.82, 8.21, 0.285, 19.93, 0, 1.43)
  box(wall, -58, -1.176, -1.82, 8.02, 0.669, 19.631)
  box(trim, -58, -1.517, -1.82, 8.147, 0.194, 19.767)
  for (const [x, z, dx, dz, n] of [
    [-60.95, 7.9, 3.23, 0, 2],
    [-61.95, -10.94, 0, 4.06, 3],
  ]) {
    for (let i = 0; i <= n; i++) {
      const X = x + dx * i,
        Z = z + dz * i
      box(wall, X, -20.09, Z, 0.81, 31.54, 0.827, 0, 1.44)
      box(trim, X, -4.42, Z, 1.049, 0.361, 1.027)
      box(trim, X, -10.26, Z, 0.953, 0.336, 0.928)
      rockFoot(X, -29.77, Z, 2.88, 6.69, 2.77, i * 0.481)
      if (i < n)
        arch(X + dx * 0.5, -4.447, Z + dz * 0.5, dx + dz, 0, 2.557, dx ? 0 : PI / 2, 0.361, 0.511, trim)
    }
  }
  // These shoulders carry the timber aprons all the way to each bank.
  for (const i of [0, 6]) {
    const x = station(i)
    box(stone, x + (i ? -1.09 : 0.472), -4.032, 5, i ? 3.03 : 1.847, 6.48, 5.61, 0, 1.56)
    box(trim, x + (i ? -1.09 : 0.472), -1.009, 5, i ? 3.18 : 1.949, 0.367, 5.773, 0, 1.41)
  }
}

const spring = -6.715,
  rise = 5.47,
  run = span / 2 - 0.213
const level = (t) => spring + rise * t * (1.42 - 0.42 * t)
// Each half arch has a chamfered rectangular cross section. The vertical
// tangent at the spring changes continuously to a pointed joint at the crown.
function curvedOak(x, z, dir) {
  const profile = [
    [-0.196, -0.238],
    [0.196, -0.238],
    [0.275, -0.156],
    [0.275, 0.156],
    [0.196, 0.238],
    [-0.196, 0.238],
    [-0.275, 0.156],
    [-0.275, -0.156],
  ]
  const vertices = [],
    indices = []
  for (let i = 0; i <= 16; i++) {
    const t = i / 16,
      dx = run * 2 * t,
      dy = rise * (1.42 - 0.84 * t),
      len = Math.hypot(dx, dy)
    for (const [u, v] of profile) {
      const k = vertices.length / 3
      vertices.push(x + dir * (0.213 + run * t * t + (u * dy) / len), level(t) - (u * dx) / len, z + v)
      if (i) {
        const next = k % 8 === 7 ? k - 7 : k + 1
        indices.push(k - 8, k, next, next, next - 8, k - 8)
      }
    }
  }
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(vertices, 3))
  g.setIndex(indices)
  g.computeVertexNormals()
  add(g, oak, 0, 0, 0, 1, 1, 1, 0, 1.44)
  for (const t of [0.242, 0.522, 0.787]) {
    const angle = -dir * Math.atan2(2 * run * t, rise * (1.42 - 0.84 * t))
    box(iron, x + dir * (0.213 + run * t * t), level(t), z, 0.593, 0.176, 0.514, 0, 1, 0, angle)
  }
}

export function bridgeFootings() {
  lookoutRock()
  patio()
  for (const i of [0, 3, 6]) {
    const x = station(i)
    pier(x, i !== 3)
    box(walnut, x, -0.75, 5, 0.587, 0.48, 6.124, 0, 1.56)
    for (const a of S) {
      const z = 5 + a * 2.436
      box(oak, x, -3.607, z, 0.515, 6.281, 0.474, 0, 1.18)
      for (const y of [-6.314, -1.266]) box(iron, x, y, z, 0.56, 0.232, 0.517)
      if (i === 3) beam(walnut, [x + 0.133 * a, -6.81, z], [x + 0.133 * a, -0.74, 5 - a * 2.436], 0.308)
    }
  }
  for (const a of S) {
    const z = 5 + a * 2.436
    box(walnut, station(4.5), -0.407, z, 31.486, 0.399, 0.412, 0, 1.71)
    box(oak, station(4.5), -0.273, 5 + a * 2.784, 31.397, 0.172, 0.136)
    for (const i of [0, 3]) {
      const mid = station(i + 1.5)
      for (const dir of S) {
        const x = station(dir === -1 ? i : i + 3),
          next = x + dir * pitch
        curvedOak(x, z, dir)
        const h = level(Math.sqrt((pitch - 0.213) / run))
        box(walnut, next, (h - 0.49) / 2, z, 0.341, -0.49 - h, 0.377, 0, 1.67)
        if (a > 0) box(walnut, next, -0.685, 5, 0.316, 0.237, 5.924, 0, 1.37)
        beam(wood, [x, -4.83, z - a * 0.1], [next, -0.604, z - a * 0.1], 0.244)
        beam(wood, [x, -0.625, z + a * 0.093], [next, h, z + a * 0.093], 0.202)
        // The two diagonals lap at different depths. A through-pin crosses
        // both at the intersection of their projections onto the truss.
        const t = 4.205 / (3.601 - h)
        box(iron, x + dir * pitch * t, -4.83 + 4.226 * t, z, 0.127, 0.127, 0.507, 0, 1, 0, PI / 4)
      }
      box(walnut, mid, -0.992, z, 0.491, 1.048, 0.504, 0, 1.57)
      box(iron, mid, -1.144, z, 0.523, 0.42, 0.555)
      box(brass, mid, -1.144, z, 0.139, 0.139, 0.587, 0, 1, 0, PI / 4)
    }
  }
}
