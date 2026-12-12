import {
  T,
  PI,
  add,
  beam,
  box,
  cyl,
  group,
  iron,
  lamp,
  ring,
  rocky,
  roof,
  stone,
  trim,
  wall,
} from './world.js'
import { S, brass, column, lathe } from './craft.js'
import { arch, rose, windowAt } from './art.js'
import { crag } from './highlands.js'

const west = -PI / 2
const block = crag()

// Each window is set in a projecting stone surround. The bars follow the
// local tangent, so the lights can be used on the drum as well as flat walls.
function lancet(x, z, sill, w, h, glass, rot = west) {
  const u = Math.sin(rot),
    v = Math.cos(rot)
  const rise = Math.min(1.47, h * 0.33)
  // Recess the timber and masonry reveal into the curved or planar wall.
  box(stone, x - 0.128 * u, sill + h / 2, z - 0.128 * v, w + 0.114, h + 0.096, 0.299, rot, 0.64)
  windowAt(x, sill + h / 2, z, w, h, rot, glass, false)
  arch(x + 0.075 * u, sill, z + 0.075 * v, w + 0.098, h - rise, rise + 0.104, rot, 0.115, 0.216, trim)
  box(trim, x + 0.07 * u, sill - 0.04, z + 0.07 * v, w + 0.319, 0.178, 0.31, rot, 1.31)
  box(iron, x + 0.068 * u, sill + (h - rise) * 0.5, z + 0.068 * v, 0.046, h - rise, 0.052, rot)
  for (const t of [0.33, 0.69]) {
    box(iron, x + 0.073 * u, sill + (h - rise) * t, z + 0.073 * v, w, 0.042, 0.046, rot)
  }
}

function buttress(z, width) {
  // The back edge stays bonded to the wall. The front slopes gradually
  // inward above each weathered offset, then terminates in a small pinnacle.
  const section = new T.Shape()
  section.moveTo(-53.86, -35)
  section.lineTo(-57.83, -35)
  section.lineTo(-57.26, -3.35)
  section.lineTo(-56.65, -2.48)
  section.lineTo(-56.65, 3.74)
  section.lineTo(-55.77, 4.64)
  section.lineTo(-55.77, 9.81)
  section.lineTo(-55.14, 10.51)
  section.lineTo(-55.14, 15.24)
  section.lineTo(-53.86, 15.24)
  section.closePath()
  const g = new T.ExtrudeGeometry(section, { depth: width, bevelEnabled: false })
  add(g, wall, 0, 0, z - width * 0.5, 1, 1, 1, 0, 1.44)
  for (const [y, x] of [
    [-3.47, -57.34],
    [3.61, -56.82],
    [9.69, -55.91],
    [15.21, -55.31],
  ]) {
    box(trim, (x - 54.07) / 2, y, z, -54.07 - x, 0.225, width + 0.18, 0, 1.29)
  }
  for (const [x1, y1, x2, y2] of [
    [-57.29, -3.35, -56.61, -2.45],
    [-56.69, 3.74, -55.74, 4.68],
    [-55.81, 9.81, -55.08, 10.54],
  ]) {
    beam(roof, [x1, y1, z], [x2, y2, z], 0.161, width + 0.134)
  }
  lathe(
    trim,
    -54.664,
    15.319,
    z,
    [
      [0.611, 0],
      [0.53, 0.16],
      [0.443, 0.29],
      [0.428, 1.38],
      [0.543, 1.432],
      [0.541, 1.594],
      [0.328, 1.63],
    ],
    1,
    1,
    8,
  )
  cyl(roof, -54.664, 18.42, z, 0.573, 3.018, 0.027, 8)
  cyl(brass, -54.664, 20.137, z, 0.058, 0.554, 0.015, 8)
  add(block, rocky, -56.38, -28.46, z, 4.78, 10.46, 3.78, 0.32 * z, 1.41)
}

function southGallery() {
  // The exposed return of the west wing, between the terrace and round tower.
  const centre = 15
  box(stone, -52.93, -24.77, 15.91, 2.03, 22.72, 16.31, 0, 1.26)
  for (let j = 0; j < 5; j++)
    add(block, rocky, -53.19, -28.39, 9.1 + j * 3.31, 4.5, 8.59 + j * 0.73, 4.32, j * 0.63, 1.2)
  for (const [y, h, width] of [
    [-7.08, 0.285, 0.569],
    [-0.29, 0.373, 0.676],
    [0.076, 0.148, 0.539],
    [13.61, 0.22, 0.653],
    [13.96, 0.33, 0.527],
    [17.27, 0.367, 0.838],
  ]) {
    box(trim, -54.312, y, 15.02, width, h, 8.8, 0, 1.34)
  }
  buttress(10.984, 1.167)
  buttress(19.021, 0.876)
  // A traceried three-light window rises above the narrow basement lights.
  for (const j of [-1, 0, 1]) {
    lancet(-54.367, centre + 1.87 * j, 1.25, 1.488, j ? 6.57 : 7.316, j ? 0 : 2)
    lancet(-54.373, centre + 2.044 * j, -5.976, 0.813, 3.692, j === 1 ? 0 : 1)
    lancet(-54.031, centre + 1.65 * j, 14.67, 0.971, 1.891, 1)
  }
  arch(-54.589, 1.02, centre, 6.29, 6.57, 5.386, west, 0.235, 0.631)
  for (const j of S) column(-54.623, 0.255, centre + j * 3.209, 7.368, 0.218, trim)
  rose(-54.408, 10.384, centre, 1.525, west)
  ring(trim, -54.439, 10.384, centre, 1.572, 0.101, west)
  ring(brass, -54.443, 10.384, centre, 1.482, 0.028, west)
  for (const a of S) {
    ring(trim, -54.406, 8.796, centre + a * 1.814, 0.461, 0.079, west)
    ring(brass, -54.37, 8.796, centre + a * 1.814, 0.338, 0.026, west)
  }
}

// Flatten the concealed side of the bay inside the wall, clear of both rooms.
function wallDrum(mat, x, y, z, r, h, top, segments, shade) {
  const g = new T.CylinderGeometry(top, r, h, segments)
  const p = g.attributes.position
  for (let i = 0; i < p.count; i++) p.setX(i, Math.min(-54.012 - x, p.getX(i)))
  g.computeVertexNormals()
  add(g, mat, x, y, z, 1, 1, 1, 0, shade)
}
function oriel() {
  // A corbelled drum carries the existing north turret. Its narrow foot is
  // centred in the wall above the archivolt, leaving the door at z=-6 open.
  const support = new T.CylinderGeometry(4.013, 1.214, 3.241, 32, 5)
  const pos = support.attributes.position
  for (let i = 0; i < pos.count; i++) {
    const t = 0.5 + pos.getY(i) / 3.241
    pos.setX(i, Math.min(0.208, pos.getX(i) - 2.78 * t))
  }
  support.computeVertexNormals()
  add(support, stone, -54.22, 7.16, -6, 1, 1, 1, 0, 1.68)
  wallDrum(wall, -57, 11.89, -6, 3.965, 6.34, 4, 32, 1.38)
  for (const [y, r, h] of [
    [5.61, 1.35, 0.193],
    [7.959, 3.472, 0.235],
    [8.465, 3.89, 0.19],
    [8.83, 4.027, 0.29],
    [9.123, 4.106, 0.181],
    [14.419, 4.09, 0.198],
    [14.828, 4.161, 0.308],
  ]) {
    const t = T.MathUtils.clamp((y - 5.54) / 3.24, 0, 1)
    wallDrum(trim, -54.22 - 2.78 * t, y, -6, r, h, r + 0.125, 32, 1.41)
  }
  for (let i = -3; i <= 3; i++) {
    const angle = west + (i * PI) / 8,
      u = Math.sin(angle),
      v = Math.cos(angle)
    lancet(
      -57 + 4.014 * u,
      -6 + 4.014 * v,
      9.647,
      1.068,
      i % 2 ? 3.694 : 4.129,
      Math.abs(i) === 2 ? 1 : 0,
      angle,
    )
    const edge = angle + PI / 16
    cyl(
      trim,
      -57 + 3.994 * Math.sin(edge),
      11.744,
      -6 + 3.994 * Math.cos(edge),
      0.126,
      5.258,
      0.124,
      9,
      1.53,
    )
  }
  for (const s of S) {
    beam(trim, [-54.413, 3.908, -6 + s * 3.129], [-59.224, 8.533, -6 + s * 2.56], 0.515, 0.48)
    box(wall, -54.51, 2.084, -6 + 3.129 * s, 0.8, 4.182, 0.695)
    box(trim, -54.559, 3.974, -6 + 3.129 * s, 1.09, 0.31, 0.94)
    column(-54.544, 0, -6 + s * 2.073, 2.981, 0.174)
  }
}

function clockPorch() {
  const z = 5,
    r = 5.895,
    base = 4.481,
    rise = 3.087
  const shape = new T.Shape()
  shape.moveTo(-r, 8.332)
  for (let i = -16; i <= 16; i++) {
    const t = 1 - Math.abs(i) / 16
    shape.lineTo(Math.sign(i) * r * (1 - t * t), base + rise * t * (1.46 - 0.46 * t))
  }
  shape.lineTo(r, 8.332)
  shape.closePath()
  const tympanum = new T.ExtrudeGeometry(shape, { depth: 3.823, bevelEnabled: false })
  add(tympanum, wall, -54.178, 0, z, 1, 1, 1, west, 1.38)
  box(wall, -56.076, 11.203, z, 3.881, 5.824, 11.79, 0, 1.33)
  for (const x of [-54.731, -56.5, -58.064]) arch(x, base, z, 2 * r, 0, rise, west, 0.312, 0.386, trim)
  for (const h of [8.184, 8.523, 13.684, 14.094]) {
    box(trim, -56.142, h, z, 4.267, 0.201, 12.251, 0, 1.51)
  }
  for (const offset of [-3.859, 0, 3.859]) {
    const centre = z + offset
    for (const s of S)
      lancet(-58.047, centre + s * 0.704, 8.907, 1.063, 3.392, offset === 0 ? 2 : s * offset < 0 ? 0 : 1)
    arch(-58.12, 8.768, centre, 3.057, 2.709, 1.803, west, 0.121, 0.29)
    ring(trim, -58.058, 12.655, centre, 0.369, 0.065, west)
  }
  for (const s of S) {
    const Z = z + s * 5.856
    box(trim, -56.165, 4.53, Z, 4.346, 0.448, 0.867)
    beam(wall, [-54.611, 3.354, Z], [-58.031, 4.494, Z], 0.592, 0.697)
    box(trim, -54.69, 3.25, Z, 1.18, 0.452, 0.92)
    column(-54.59, 0, Z, 3.214, 0.281)
    column(-58.006, 4.678, Z, 9.553, 0.341)
    for (const k of [-1, 1]) {
      const X = -56.07 + k * 0.858
      windowAt(X, 11.014, z + s * 5.901, 1.018, 3.659, s === 1 ? 0 : PI, k * s < 0 ? 0 : 1)
    }
  }
  // The southern porch pier is outside the accessible floor. Its foundation
  // straddles the edge of the retaining wall and runs down into the rock.
  box(stone, -57.747, -15.808, 10.879, 1.509, 40.415, 1.544, 0, 1.67)
  for (const h of [-8, 0, 4.147]) box(trim, -57.747, h, 10.879, 1.91, 0.397, 1.84)
  for (const s of S) column(-54.507, 0, z + 2.178 * s, 3.163, 0.172)
}

export function westFront() {
  group('western')
  southGallery()
  oriel()
  clockPorch()
  for (const Z of [-8.521, -3.493, 2.349, 7.651]) {
    box(iron, -54.681, 2.368, Z, 0.804, 0.086, 0.167)
    beam(brass, [-54.345, 2.013, Z], [-54.965, 2.36, Z], 0.083)
    lamp(-54.944, 2.433, Z, 0.914)
  }
  group('done')
}
