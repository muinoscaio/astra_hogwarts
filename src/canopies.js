import {
  T,
  PI,
  add,
  beam,
  cyl,
  ball,
  art,
  canvas,
  frames,
  roof,
  iron,
  wood,
  gold,
  bright,
} from './world.js'
import { walnut, oak, brass, tube } from './craft.js'

const tau = PI * 2
const sides = [-1, 1]
const sin = Math.sin,
  cos = Math.cos
const bend = (v, power) => Math.sign(v) * Math.abs(v) ** power

// Radius at a given height. The skirt flares out from a steeper spire.
function taper(t, flare) {
  return 0.032 + 0.968 * ((1 - flare) * (1 - t) + flare * (1 - t) ** 3)
}

// A single continuous surface for the courses of slate. Each course has
// a small turned-under lip, so there are no gaps between concentric rings.
export function canopy(
  x,
  y,
  z,
  rx,
  rz,
  height,
  { yaw = 0, power = 1, ribs = 8, courses = 12, flare = 0.34, weathered = false } = {},
) {
  const n = power === 1 ? 48 : 24
  const rows = []
  for (let j = courses; j > 0; j--) {
    const t = j / courses,
      b = (j - 1) / courses
    rows.push([t, taper(t, flare)], [b, taper(b, flare) + 0.012])
  }
  rows.push([-0.024, 1.006], [-0.028, 0.961])
  const g = new T.CylinderGeometry(1, 1, 1, n, rows.length - 1, true)
  const p = g.attributes.position
  for (let j = 0; j < rows.length; j++) {
    const [t, r] = rows[j]
    for (let i = 0; i <= n; i++) {
      const a = (i * tau) / n
      const wear = weathered ? (1 - t) * (0.015 * sin(3 * a) + 0.012 * cos(7 * a + 0.5 * t)) : 0
      p.setXYZ(j * (n + 1) + i, bend(sin(a), power) * r, t + wear, bend(cos(a), power) * r)
    }
  }
  g.computeVertexNormals()
  add(g, roof, x, y, z, rx, height, rz, yaw, weathered ? 1.01 : 1.33)
  for (let i = 0; i < ribs; i++) {
    const a = ((i + 0.5) * tau) / ribs,
      u = rx * bend(sin(a), power),
      v = rz * bend(cos(a), power)
    const path = []
    for (let k = 0; k <= 8; k++) {
      const t = k / 8,
        r = taper(t, flare) + 0.015
      const wear = weathered ? (1 - t) * (0.015 * sin(3 * a) + 0.012 * cos(7 * a + 0.5 * t)) : 0
      path.push([
        x + r * (u * cos(yaw) + v * sin(yaw)),
        y + height * (t + wear),
        z + r * (v * cos(yaw) - u * sin(yaw)),
      ])
    }
    tube(weathered ? walnut : iron, path, rx * 0.011, power === 1 ? 10 : 6, 4)
  }
  cyl(brass, x, y + height, z, rx * 0.055, 0.219, rx * 0.033, 12)
}

const colours = ['#a6243a', '#285e94', '#10725e', '#cc932b']
const accents = ['#f2c066', '#bdd8e1', '#d8e4cf', '#272328']
function textile(colour, k) {
  const cloth = art(
    canvas(256, 768, (c) => {
      for (let j = 0; j < 12; j++)
        for (let i = 0; i < 4; i++) {
          c.fillStyle = (j + i) % 2 ? colour : accents[k]
          c.fillRect(64 * i, 64 * j, 64, 64)
        }
      for (let u = 0; u < 256; u++) {
        c.fillStyle = 'rgba(33,14,7,' + (0.137 + 0.098 * sin(u * 0.086) + 0.037 * sin(u * 0.336)) + ')'
        c.fillRect(u, 0, 1, 768)
      }
      for (let y = 1; y < 768; y += 3) {
        c.fillStyle = 'rgba(53,26,18,.12)'
        c.fillRect(0, y, 256, 1)
      }
      for (const i of [0, 11, 242, 253]) {
        c.fillStyle = '#c19e55'
        c.fillRect(i, 0, 3, 768)
      }
      for (const y of [0, 721]) {
        c.fillStyle = colour
        c.fillRect(0, y, 256, 48)
        c.fillStyle = '#e6c078'
        for (let j of [3, 42]) c.fillRect(0, y + j, 256, 3)
        for (let j = 0; j < 8; j++) {
          c.save()
          c.translate(16 + 32 * j, y + 24)
          c.rotate(PI / 4)
          c.fillRect(-6, -6, 12, 12)
          c.restore()
        }
      }
    }),
    true,
  )
  cloth.emissiveMap = cloth.map
  cloth.emissive.set(0x323340)
  return cloth
}
export const pennants = colours.map(textile)

// The top pennants use one material. Pin the hem to the pole and delay
// the gust at each successive row of vertices for a travelling ripple.
const breeze = { value: 0 }
const flag = art(
  canvas(512, 128, (c) => {
    c.fillStyle = '#fff'
    c.fillRect(0, 0, 512, 128)
    c.fillStyle = '#8f764a'
    for (let y of [5, 12, 115, 122]) c.fillRect(0, y, 512, 2)
    for (let j = 0; j < 3; j++) {
      c.save()
      c.translate(69 + 40 * j, 64)
      c.rotate(PI / 4)
      c.fillRect(-10, -10, 20, 20)
      c.restore()
    }
  }),
)
flag.onBeforeCompile = (shader) => {
  shader.uniforms.breeze = breeze
  shader.vertexShader =
    'uniform float breeze;\n' +
    shader.vertexShader.replace(
      '#include <begin_vertex>',
      `
   #include <begin_vertex>
   float wind=position.z*.3-breeze*4.6+uv.x*7.;
   transformed.z+=uv.x*(.32*sin(wind)+.111*sin(wind*2.27+uv.y*.79));
   transformed.y+=uv.x*.117*cos(wind+uv.y*.4);
 `,
    )
}
frames.push((t) => {
  breeze.value = t
})
const stream = new T.PlaneGeometry(1, 1, 20, 6)
for (let i = 0; i < stream.attributes.position.count; i++) {
  const p = stream.attributes.position,
    u = p.getX(i) + 0.5,
    v = p.getY(i)
  p.setXYZ(i, u * (1 - 0.243 * (1 - 2 * Math.abs(v))), v * (1 - 0.137 * u) - 0.085 * u, 0)
}
const ember = bright(0xffcf86)

export function pavilion(x, z, yaw, h, k, gate) {
  const u = sin(yaw),
    v = cos(yaw)
  const point = (w, y, d) => [x + v * w + u * d, y, z - u * w + v * d]
  const power = 0.58
  const radial = (a, y, r = 1) =>
    point(2.793 * bend(sin(a), power) * r, y, 2.136 * bend(cos(a), power) * r)
  // No cloth or posts in the tunnel or across the accessible west terrace.
  const bottom = gate ? 12.66 : 8.58,
    top = h - 1.26
  const g = new T.CylinderGeometry(1, 1, 1, 64, 4, true)
  const { position, uv } = g.attributes
  for (let j = 0; j <= 4; j++)
    for (let i = 0; i <= 64; i++) {
      const idx = j * 65 + i,
        a = ((i - 8) * tau) / 64
      const depth = 1.011 + 0.016 * cos(24 * a) + 0.013 * sin(7 * a) * sin((j * PI) / 4)
      position.setXYZ(idx, bend(sin(a), power) * depth, 1 - j / 4, bend(cos(a), power) * depth)
      uv.setXY(idx, (i % 16) / 16, 1 - j / 4)
    }
  // Split texture seams at the corners, keeping a full panel on each face.
  const cloth = g.toNonIndexed()
  const attr = cloth.attributes.uv
  for (let i = 0; i < attr.count; i += 3) {
    if (Math.max(attr.getX(i), attr.getX(i + 1), attr.getX(i + 2)) > 0.9)
      for (let j = i; j < i + 3; j++) if (attr.getX(j) === 0) attr.setX(j, 1)
  }
  cloth.computeVertexNormals()
  add(cloth, pennants[k], x, bottom, z, 2.799, top - bottom, 2.142, yaw, 1.37)
  // Open timber cage and the sloping braces below its eaves.
  const apices = []
  for (let j = 0; j < 8; j++) {
    const a = (j * PI) / 4
    const [X, , Z] = radial(a, h, 1.06)
    const low = gate ? 12.534 : 8.505
    cyl(walnut, X, (h + 1.25 + low) / 2, Z, 0.115, h + 1.25 - low, 0.102, 8)
    cyl(brass, X, top + 0.55, Z, 0.144, 0.112, 0.144, 8)
    if (gate && j % 2 === 1) {
      const side = Math.sign(sin(a)) * 3.169
      const depth = -1.69 + Math.sign(cos(a)) * 2.21
      const knee = point(side, 11.814, depth)
      beam(oak, point(side, 8.527, depth), knee, 0.193)
      beam(oak, knee, [X, low + 0.08, Z], 0.211)
    } else if (!gate && j % 2 === 1) {
      const side = Math.sign(sin(a)) * 1.484
      const back = Math.sign(cos(a)) > 0
      beam(walnut, point(side, back ? 7.089 : 8.274, back ? 1.928 : -1.69), [X, low + 0.076, Z], 0.206)
    }
    apices.push([X, h + 1.13, Z])
  }
  for (let i = 0; i < 8; i++) {
    const a = apices[i],
      b = apices[(i + 1) % 8]
    const p = (f) => [a[0] + (b[0] - a[0]) * f, h + 1.13, a[2] + (b[2] - a[2]) * f]
    beam(walnut, a, b, 0.182)
    for (const height of [bottom, top, top + 0.625])
      beam(height === top ? oak : walnut, [a[0], height, a[2]], [b[0], height, b[2]], 0.165)
    for (const f of [0, 1]) {
      const col = f ? a : b
      beam(oak, [col[0], h + 0.358, col[2]], p(f ? 0.33 : 0.67), 0.101)
    }
  }
  // The lanterns sit inside the gallery, visible from the pitch at night.
  for (const side of sides) {
    const [X, Y, Z] = point(1.213 * side, h, 0.022)
    cyl(iron, X, Y + 0.691, Z, 0.034, 0.994, 0.033, 7)
    cyl(ember, X, Y - 0.042, Z, 0.173, 0.487, 0.145, 8)
    for (const sign of sides) cyl(iron, X, Y - 0.041 + sign * 0.279, Z, 0.224, 0.097, 0.212, 8)
  }
  for (const y of [bottom, top, h + 1.14]) {
    const slab = new T.CylinderGeometry(1, 1, 0.238, 24)
    const p = slab.attributes.position
    for (let i = 0; i < p.count; i++) {
      p.setX(i, bend(p.getX(i), power))
      p.setZ(i, bend(p.getZ(i), power))
    }
    slab.computeVertexNormals()
    add(slab, wood, x, y, z, 3.094, 1, 2.382, yaw)
  }
  canopy(x, h + 1.27, z, 3.68, 2.862, 4.124, { yaw, power: 0.65, ribs: 8, courses: 8, flare: 0.423 })
  cyl(brass, x, h + 6.52, z, 0.058, 2.63, 0.044)
  ball(gold, x, h + 7.934, z, 0.132)
  add(stream, flag, x + 0.027, h + 7.046, z, 4.061, 1.32, 1, 0, 0.971, 0, 0, colours[k])
}
