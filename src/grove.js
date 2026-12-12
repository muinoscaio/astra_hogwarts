import { T, canvas, art, add, PI, V, rand } from './world.js'
import { finish } from './craft.js'

const tau = 2 * PI,
  golden = PI * (3 - Math.sqrt(5))
const { sin, cos } = Math
const trunk = finish('woodgrain', 0x674939, 1.27)
const axis = new V(0, 1, 0)
const woodShapes = new Map()
const palettes = [
  ['#253921', '#384e25', '#50652f', '#71863b', '#889e47', '#a2ac57'],
  ['#52291c', '#7b3521', '#a1491e', '#c16723', '#eb8d38', '#f5b74b'],
  ['#172d26', '#1f4030', '#30553b', '#426542', '#5e7952', '#76925d'],
]
function generator(seed) {
  let s = seed >>> 0
  return () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0
    return s / 4294967296
  }
}

// Each texture represents a single compound branch. The silhouette comes
// from sprays of leaves and needles, never the outline of the mesh.
function spray(kind) {
  const pine = kind === 2,
    colors = palettes[kind],
    rng = generator(3214 + 119 * kind)
  const m = art(
    canvas(384, 448, (c) => {
      c.lineCap = 'round'
      function line(x, y, X, Y, w, color) {
        c.strokeStyle = color
        c.lineWidth = w
        c.beginPath()
        c.moveTo(x, y)
        c.lineTo(X, Y)
        c.stroke()
      }
      line(192, 444, 192, 49, 5, '#493829')
      for (let j = 0; j < 69; j++) {
        const t = j / 69,
          side = j % 2 ? 1 : -1
        const x = 192,
          y = 432 - 368 * t
        const reach = (pine ? 1 - t * 0.91 : Math.pow(sin(0.17 + t * 2.91), 0.64)) * (73 + rng() * 68)
        const X = x + side * reach,
          Y = y - (pine ? 34 : 72) * rng() - 31
        line(x, y, X, Y, 2.45, '#443927')
        for (let k = 0; k < 11; k++) {
          const v = k / 11,
            u = x + (X - x) * v,
            w = y + (Y - y) * v
          const dx = side * (0.19 + rng()) * Math.min(41, 169 - reach * v)
          const dy = -26 + rng() * 49 - 12 * v
          line(u, w, u + dx, w + dy, 1.47, colors[1])
          for (let j = 0; j < 8; j++) {
            const f = (j + rng()) / 8,
              A = u + f * dx,
              B = w + f * dy
            const col = colors[Math.min(5, Math.floor((0.41 * v + 0.22 * t + 0.37 * rng()) * 6))]
            const a = -0.88 + side * 0.87 + rng() * 2.79
            const l = (pine ? 6.1 : 4.56) * (1.16 + rng() * 0.69)
            if (pine) line(A, B, A + l * sin(a) * side, B - l * cos(a), 1.67 + rng() * 2.14, col)
            else {
              c.beginPath()
              c.ellipse(A + sin(a) * 4, B + cos(a) * 5, l, l * (0.41 + 0.35 * rng()), a, 0, tau)
              c.fillStyle = col
              c.fill()
            }
          }
        }
      }
    }),
    true,
  )
  m.emissiveMap = m.map
  m.emissive.set(0x172031)
  m.alphaTest = 0.355
  return m
}
// Older versions painted three small branch textures and four entire tree
// silhouettes with the world generator. Preserve its stream for room layouts.
function advanceWorld(count) {
  for (let i = 0; i < count; i++) rand()
}
advanceWorld(3 * 28671 + 4 * 83701)
const leaves = palettes.map((_, k) => spray(k))

// Folded surfaces arc out from the end of a twig. Each has a distinct sweep,
// centre ridge, sag at the sides and upturned tip. Normals follow the folds.
function bough(pine, k, close) {
  const g = new T.PlaneGeometry(1, 1, close ? 4 : 3, close ? 3 : 2),
    p = g.attributes.position,
    uv = g.attributes.uv
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i),
      t = uv.getY(i)
    const lift = (pine ? -0.54 : 0.16) * t + (pine ? 0.24 : 0.197) * t * t * t
    const bend = (pine ? 0.65 : 1.1) * x * x
    const curl = 0.129 * sin(t * 3.7 + k * 2) * x
    p.setXYZ(
      i,
      x * (0.72 + 0.31 * sin(t * PI)) + 0.09 * t * sin(k + t * 4.5),
      lift - bend + curl + 0.125 * sin(t * PI),
      t - 0.115 + x * x * 0.21,
    )
  }
  g.computeVertexNormals()
  return g
}
const sprays = [false, true].map((close) =>
  [false, true].map((kind) => [0, 1, 2, 3].map((i) => bough(kind, i, close))),
)
function branch(a, b, r, ratio = 0.62, sides = 6) {
  const key = ratio + ':' + sides
  if (!woodShapes.has(key)) woodShapes.set(key, new T.CylinderGeometry(ratio, 1, 1, sides, 1, true))
  const dir = b.clone().sub(a),
    L = dir.length(),
    mid = a.clone().lerp(b, 0.5)
  const rot = new T.Quaternion().setFromUnitVectors(axis, dir.normalize())
  add(woodShapes.get(key), trunk, mid.x, mid.y, mid.z, r, L + r * 0.34, r, rot)
}
function tip(origin, angle, rise, reach) {
  return new V(origin.x + sin(angle) * reach, origin.y + rise, origin.z + cos(angle) * reach)
}
function plant(x, y, z, h, seed, kind, detail) {
  const rng = generator(
    (seed ^ Math.imul(Math.round(x * 137), 48271) ^ Math.imul(Math.round(z * 173), 51971)) >>> 0,
  )
  const light = 0.82 + 0.35 * rng(),
    phase = tau * rng(),
    pine = kind === 2
  const width = (0.88 + 0.24 * rng()) * (detail === 2 ? 0.91 : 1)
  const lean = (rng() - 0.5) * h * (pine ? 0.064 : 0.108)
  const base = new V(x, y - Math.max(0.15, h * 0.031), z)
  const fork = tip(base, phase, h * (pine ? 0.453 : 0.346), lean * 0.41)
  const end = tip(fork, phase + 0.43, h * (pine ? 0.55 : 0.499), lean * 0.64)
  const radius = h * (detail === 2 ? 0.043 : pine ? 0.02 : 0.024)
  branch(base, fork, radius, 0.72, detail ? 10 : 8)
  branch(fork, end, radius * 0.73, 0.13, 8)
  if (detail > 0)
    for (let j = 0; j < 6; j++) {
      const foot = tip(base, phase + j * golden, h * 0.018, radius * (1.86 + rng()))
      branch(foot, base.clone().lerp(fork, 0.369), radius * 0.333, 1.57)
    }
  function foliage(start, angle, length, breadth, tilt, roll, exposure) {
    const shape = sprays[detail ? 1 : 0][pine ? 1 : 0][Math.floor(rng() * 4)]
    add(
      shape,
      leaves[kind],
      start.x,
      start.y,
      start.z,
      breadth,
      length,
      length,
      angle,
      light * exposure * (0.871 + 0.239 * rng()),
      tilt,
      roll,
    )
  }
  if (pine) {
    // The radial whorls are helically offset, leaving irregular windows onto
    // the trunk. Every drooping branch joins the tapered stem at its own level.
    const count = detail ? 41 : 29 + Math.floor(rng() * 6)
    for (let i = 0; i < count; i++) {
      const t = (i + rng() * 0.68) / count,
        a = phase + i * golden + (rng() - 0.5) * 0.59
      const v = 0.37 + 0.63 * t
      const joint =
        v < 0.453 ? base.clone().lerp(fork, v / 0.453) : fork.clone().lerp(end, (v - 0.453) / 0.55)
      const reach = h * width * (0.052 + 0.227 * Math.pow(1 - t, 0.815)) * (0.781 + 0.31 * rng())
      const twig = tip(joint, a, -reach * 0.143, reach * 0.34)
      branch(joint, twig, 0.042 * reach, 0.21, 4)
      const shade = 0.665 + 0.419 * t
      foliage(
        twig,
        a,
        reach * 0.971,
        reach * (0.66 + rng() * 0.34),
        rng() * 0.291 - 0.28,
        (rng() - 0.5) * 1.12,
        shade,
      )
      if (detail || i % 2 === 0)
        foliage(joint, a + 0.4, reach * 0.831, reach * 0.726, -0.313, -0.592, shade * 0.81)
    }
    for (let j = 0; j < 5; j++)
      foliage(end, phase + j * golden, h * 0.058, h * 0.052, -1.12, 0.383, 0.99)
    return
  }
  // Limbs subdivide at unequal angles before leafing out into overlapping
  // sprays with different elevations. The same structure is seen from below.
  const limbs = detail === 2 ? 12 : detail ? 10 : 8
  for (let j = 0; j < limbs; j++) {
    const a = phase + j * golden + (rng() - 0.5) * 0.524
    const t = (j + 0.2) / limbs
    const joint = fork.clone().lerp(end, t * 0.887)
    const radius = h * width * (0.257 - 0.129 * t) * (0.78 + 0.334 * rng())
    const elbow = tip(joint, a - 0.33, h * (0.091 + 0.045 * rng()), radius * 0.6)
    const bud = tip(elbow, a + 0.22, h * (0.08 + 0.106 * rng()) * (1 - 0.49 * t), radius * 0.403)
    branch(joint, elbow, h * (0.016 - 0.008 * t), 0.72)
    branch(elbow, bud, h * (0.012 - 0.006 * t), 0.34)
    const n = detail === 2 ? 5 : detail ? 4 : 3
    for (let k = 0; k < n; k++) {
      const dir = a + (k * tau) / n + (rng() - 0.5) * 0.53
      const shoot = tip(bud, dir, h * (0.023 + rng() * 0.063), h * width * (0.042 + 0.038 * rng()))
      branch(bud, shoot, h * 0.0046, 0.26, 4)
      const extent = (0.175 + 0.076 * rng()) * h * width * (1 - 0.153 * t)
      const shade = 0.619 + 0.433 * t
      foliage(shoot, dir, extent, 1.24 * extent, -0.157 - rng() * 0.341, (rng() - 0.5) * 1.27, shade)
      foliage(
        shoot,
        dir + 1.979,
        extent * 0.913,
        1.273 * extent,
        rng() * 0.697 - 0.38,
        -0.653 - rng() * 0.53,
        shade * 0.927,
      )
      if (detail)
        foliage(bud, dir - 0.714, extent * 0.741, 1.04 * extent, -0.87 + rng() * 0.523, 0.74, shade)
    }
  }
}

// For additions on separately seeded shorelines; y is the terrain elevation.
export function forestTree(x, y, z, height, seed = 0, kind = 2) {
  plant(x, y, z, height, seed, kind, 0)
}
export function tree(x, y, z, h, kind = 0, detailed = true) {
  const seed = Math.floor(rand() * 4294967296)
  advanceWorld(detailed ? 946 : 245)
  plant(x, y, z, h, seed, kind, detailed ? 2 : 1)
}
export function distant(x, y, z, h, i) {
  const seed = Math.floor(rand() * 4294967296)
  advanceWorld(2)
  const kind = i % 13 === 2 ? 1 : i % 3 === 0 || i % 7 === 5 ? 0 : 2
  forestTree(x, y, z, h, seed, kind)
}
