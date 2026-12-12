import { canopy, pavilion, pennants } from './canopies.js'
import { headland, altitude } from './headland.js'
import grassURL from '../assets/decor/lawn.jpg'
import { texture } from './world.js'
import { fire } from './lounges.js'
import {
  T,
  V,
  scene,
  frames,
  group,
  box,
  panel,
  add,
  beam,
  ball,
  cyl,
  ring,
  PI,
  glow,
  lamp,
  blockAt,
  blockers,
  stop,
  places,
  bright,
  canvas,
  wood,
  stone,
  trim,
  floor,
  iron,
  dark,
  wall,
  range,
  rand,
  gold,
} from './world.js'
import {
  oak,
  walnut,
  brass,
  lathe,
  runner,
  prop,
  soft,
  finish,
  tube,
  armchair,
  chandelier,
  column,
} from './craft.js'
import { windowAt, plaque, arch } from './art.js'
import { tree, distant, forestTree } from './grove.js'
const lawnTexture = texture(grassURL)
function grass(tint, unit) {
  const mat = new T.MeshLambertMaterial({
    map: lawnTexture,
    side: T.DoubleSide,
    color: tint,
    vertexColors: true,
  })
  mat.unit = unit
  return mat
}
const turf = [grass(0xd8e69d, 6.7), grass(0xacc886, 6.7)]
const S = [-1, 1],
  tau = PI * 2
const X = 79,
  Z = 173,
  TX = -28,
  TZ = 121,
  HX = -59,
  HZ = 171
const stadium = (x, z) => Math.hypot((x - X) / 36, (z - Z) / 60)
const oRadius = (x, z) => Math.hypot(x - TX, z - TZ)
const groundBlocks = [],
  trees = []
export function groundsWalk(x, z, y) {
  if (z < 98) return Math.abs(x) < 3.7 ? 0 : null
  if (x < -99 || x > 141 || z > 254 || (z < 99.2 && Math.abs(x) > 3.67)) return null
  if (altitude(x, z) < -0.06) return null
  const R = oRadius(x, z)
  if (y >= 16 && R < 5.4) {
    if (R > 4.53) return null
    return 18
  }
  if (R < 5.92) {
    if (R > 5.06 && x < TX + 4.4) return null
    if (R >= 4.8 && Math.abs(z - TZ) > 1.01) return null
    if (R < 1.1) return null
  }
  if (y > 5 && Math.abs(x - (X - 36)) < 5 && Math.abs(z - Z) < 7) {
    return Math.abs(x - X + 36) < 1.91 && Math.abs(z - Z) < 4.85 ? 9 : null
  }
  const n = stadium(x, z)
  if (n > 0.956 && n < 1.15 && Math.abs(z - Z) > 3.62) return null
  if (n < 0.96)
    for (let s of S)
      for (let j = -1; j <= 1; j++) if (Math.hypot(x - X - j * 6, z - Z - s * 43) < 0.56) return null
  for (const [cx, cz, r] of trees) if (Math.hypot(x - cx, z - cz) < r) return null
  for (const { x: X, z: Z, dx, dz, nx, nz, len, th } of groundBlocks) {
    let u = x - X,
      v = z - Z
    if (Math.abs(u * dx + v * dz) < len && Math.abs(u * nx + v * nz) < th) return null
  }
  for (const b of blockers)
    if (b.z > 98 && y >= b.y && y < b.top && Math.abs(x - b.x) < b.w && Math.abs(z - b.z) < b.d)
      return null
  return altitude(x, z)
}
export function groundsName(p) {
  const { x, z, y } = p
  const name =
    stadium(x, z) < 1.18
      ? y === 9
        ? 'Quidditch Stands'
        : 'Quidditch Pitch'
      : oRadius(x, z) < 14
        ? y > 16
          ? 'Owlery'
          : 'Owlery Tower'
        : Math.hypot(x - HX, z - HZ) < 8
          ? 'Inside Hagrid’s Hut'
          : x < -38 && z > 143 && z < 192
            ? 'Hagrid’s Hut'
            : z > 202 || x < -76
              ? 'Forest Edge'
              : 'Outer Gardens'
  return places.find((l) => l.name === name)
}
export function groundsAction(p) {
  if (p.z < 98) return null
  const visit = (name) => places.find((l) => l.name === name)
  if (oRadius(p.x, p.z) < 4.97) return visit(p.y > 16 ? 'Owlery Tower' : 'Owlery')
  if (p.y === 9) return visit('Quidditch Pitch')
  if (Math.abs(p.x - X + 36) < 8.5 && Math.abs(p.z - Z) < 4.9) return visit('Quidditch Stands')
  return null
}
function wallPart(m, x, y, z, w, h, d, a) {
  box(m, x, y, z, w, h, d, a)
  groundBlocks.push({
    x,
    z,
    dx: Math.cos(a),
    dz: -Math.sin(a),
    nx: Math.sin(a),
    nz: Math.cos(a),
    len: w / 2 + 0.25,
    th: d / 2 + 0.25,
  })
}
function strip(points, width, mat) {
  const path = new T.CatmullRomCurve3(points.map(([x, z]) => new V(x, 0, z))),
    g = new T.PlaneGeometry(1, 1, 1, 64)
  const p = g.attributes.position
  for (let i = 0; i <= 64; i++) {
    let v = path.getPoint(i / 64),
      d = path.getTangent(i / 64)
    for (let j = 0; j < 2; j++) {
      const q = (j - 0.5) * width * range(0.96, 1.05)
      p.setXYZ(2 * i + j, v.x + q * d.z, 0.022, v.z - q * d.x)
    }
  }
  g.computeVertexNormals()
  add(g, mat, 0, 0, 0)
}
const fieldPaint = bright(0xe9e1c4)
function ellipse(cx, y, cz, w, d, r) {
  const points = []
  for (let j = 0; j <= 112; j++)
    points.push([cx + w * Math.cos((tau * j) / 112), y, cz + d * Math.sin((tau * j) / 112)])
  tube(fieldPaint, points, r, 150, 5)
}
function pitch() {
  group('pitch')
  // Trim each mowing stripe to the same ellipse, without stepped ends.
  for (let i = 0; i < 22; i++) {
    const g = new T.PlaneGeometry(1, 1, 8, 1)
    const p = g.attributes.position
    for (let j = 0; j < p.count; j++) {
      const a = ((i + p.getX(j) + 0.5) * PI) / 22
      p.setXYZ(j, 33.8 * Math.cos(a), 0.035, 108 * Math.sin(a) * p.getY(j))
    }
    g.computeVertexNormals()
    add(g, turf[i % 2], X, 0, Z)
  }
  const body = new T.CylinderGeometry(0.77, 1, 1, 7, 1, true)
  const head = new T.SphereGeometry(1, 6, 3)
  const cap = new T.SphereGeometry(1, 6, 2, 0, tau, 0, PI * 0.567)
  const robes = [0x312427, 0x302d39, 0x86303a, 0x365069, 0x234837, 0x986930]
  ellipse(X, 0.066, Z, 31.9, 52.7, 0.082)
  ellipse(X, 0.066, Z, 10.8, 9.88, 0.078)
  box(fieldPaint, X, 0.059, Z, 63.8, 0.018, 0.133)
  const goal = new T.TorusGeometry(1.58, 0.119, 10, 72)
  for (let a of S) {
    for (let j = -1; j <= 1; j++) {
      const x = X + 6 * j,
        z = Z + a * 43,
        h = [10.5, 14, 8.25][j + 1]
      cyl(brass, x, h * 0.5, z, 0.178, h, 0.118, 24)
      lathe(
        brass,
        x,
        0,
        z,
        [
          [0.356, 0.039],
          [0.351, 0.245],
          [0.312, 0.314],
          [0.251, 0.371],
          [0.201, 0.784],
          [0.181, 0.851],
        ],
        1,
        1,
        20,
      )
      add(goal, 0xffc862, x, h + 1.49, z)
      for (let offset of [0, 0.42, h - 0.56, h - 0.23]) cyl(gold, x, offset + 0.11, z, 0.239, 0.175)
    }
    ellipse(X, 0.06, Z + 40 * a, 11, 8, 0.069)
  }
  for (let j = 0; j < 80; j++) {
    const a = (tau * j) / 80,
      s = Math.sin(a),
      c = Math.cos(a)
    const rot = Math.atan2(60 * s, 36 * c)
    const gate = j === 20 || j === 60
    // Leave a full 7.24 m span clear through both archways at ground level.
    const w =
      Math.abs(j - 20) === 1 || Math.abs(j - 60) === 1
        ? 1.81
        : (tau / 80) * Math.hypot(36 * c, 60 * s) + 0.12
    let x = X + s * 36,
      z = Z + c * 60
    if (!gate) {
      box(wood, x, 1.71, z, w, 3.5, 0.56, rot)
      for (let t = 0; t < 7; t++) {
        const u = (36 + 0.61 * t) * s,
          v = (60 + 0.61 * t) * c
        box(t % 2 ? wood : walnut, X + u, 3.3 + t * 0.59, Z + v, w + 0.4, 0.62, 0.82, rot)
      }
      box(wood, x + 3.62 * s, 3.42, z + 3.62 * c, 0.37, 7.12, 0.45, rot)
    } else {
      for (const a of S) {
        arch(x + a * 1.98, 0, z, 8.36, 4.31, 2.79, rot, 0.328, 0.578, walnut)
        box(wood, x + a * 1.98, 7.638, z, 0.462, 1.063, 8.59)
        for (const b of S) {
          box(walnut, x + a * 1.98, 4.25, z + b * 4.18, 0.406, 8.5, 0.419)
          beam(oak, [x + a * 1.98, 5.66, z + b * 4.18], [x + a * 1.98, 7.43, z + b * 2.04], 0.231)
        }
      }
      box(walnut, x, 8.329, z, 4.54, 0.512, 10.089)
    }
    const k = Math.floor((j + 2) / 5) % 4
    box(walnut, x, 7.73, z, w + 0.21, 1.37, 1.14, rot)
    if (!gate) {
      for (let row = 0; row < 5; row++) {
        const q = 0.62 * row,
          X0 = X + s * (36 + q),
          Z0 = Z + c * (60 + q),
          y = 3.93 + row * 0.59
        for (let seat = 0; seat < 4; seat++) {
          if (rand() < 0.24) continue
          const t = (seat - 1.5) * Math.min(0.68, w / 4.32)
          const xx = X0 + Math.cos(rot) * t,
            zz = Z0 - Math.sin(rot) * t
          const r = 0.89 + 0.112 * Math.cos(j * 3.09 + seat * 2.157 + row * 4.28)
          add(body, robes[(seat + j + row) % 6], xx, y - 0.31 + 0.3 * r, zz, 0.214, 0.6 * r, 0.204, rot)
          add(head, seat % 2 ? 0xb77f56 : 0x653c25, xx, y - 0.188 + 0.6 * r, zz, 0.123, 0.144, 0.123)
          add(cap, seat % 2 ? 0x2f1b15 : 0x402b20, xx, y - 0.141 + 0.6 * r, zz, 0.142, 0.126, 0.136)
        }
      }
    }
    box(oak, x, 8.49, z, w + 0.21, 0.22, 1.39, rot)
    if (!gate) {
      // A pleated, scalloped hem stays proud of the wooden stadium wall.
      const fabric = new T.PlaneGeometry(1, 1, 12, 3)
      const p = fabric.attributes.position
      for (let i = 0; i < p.count; i++) {
        const u = p.getX(i),
          v = 0.5 - p.getY(i)
        p.setXYZ(
          i,
          u * w * 0.884,
          3.53 - v * 2.82 - 0.257 * v * v * Math.cos(PI * u),
          0.068 * v * Math.sin(6 * PI * u),
        )
      }
      fabric.computeVertexNormals()
      add(fabric, pennants[k], x - 0.434 * Math.sin(rot), 0, z - 0.434 * Math.cos(rot), 1, 1, 1, rot)
    }
    if (j % 5 !== 0) continue
    const h = j % 10 === 0 ? 23.5 : 19.2
    x += s * 1.69
    z += c * 1.69
    pavilion(x, z, rot, h, k, gate)
  }
  box(wood, X - 36, 8.83, Z, 4.52, 0.33, 10.67)
  for (let a of S) box(walnut, X - 36 + a * 2.21, 9.52, Z, 0.18, 1.04, 10.6)
  stop('Quidditch Pitch', X, 0, Z + 19, 0, 0.157, 'Grounds')
  stop('Quidditch Stands', X - 35.37, 9, Z, -1.25, -0.062, 'Grounds')
}
function cabin() {
  group('hut')
  const x = HX,
    z = HZ,
    r = 5.9,
    w = 2 * r * Math.tan(PI / 8)
  const logs = finish('woodgrain', 0xc89154, 2.3)
  for (let j = 0; j < 8; j++) {
    let a = (j * PI) / 4,
      u = Math.sin(a),
      v = Math.cos(a),
      X = x + r * u,
      Z = z + r * v
    if (j === 4) {
      for (let s of S) wallPart(stone, x + (s * (w + 2.41)) / 4, 2.23, Z, (w - 2.41) / 2, 4.46, 0.57, 0)
      box(wood, x, 3.88, Z, 2.48, 1.22, 0.61)
      arch(x, 0, Z, 2.59, 2.29, 1.08, 0, 0.195, 0.77, wood)
      for (let b of S) lamp(x + 1.83 * b, 1.63, Z - 0.48, 0.93)
    } else {
      wallPart(stone, X, 2.23, Z, w + 0.24, 4.46, 0.56, a)
      if (j !== 0)
        for (let b of S) {
          if (b === 1 && (j === 1 || j === 2)) continue
          windowAt(
            X + b * u * 0.36,
            2.18,
            Z + b * v * 0.36,
            1.31,
            1.94,
            b > 0 ? a : a + PI,
            b < 0 ? 3 : 0,
          )
          box(logs, X + b * u * 0.34, 1.12, Z + b * v * 0.34, 1.69, 0.142, 0.35, a)
        }
    }
    const ax = x + 6.39 * Math.sin(a + PI / 8),
      az = z + 6.39 * Math.cos(a + PI / 8)
    box(logs, ax, 2.25, az, 0.386, 4.56, 0.38, a)
    box(logs, X, 4.33, Z, w + 0.34, 0.28, 0.94, a)
    beam(wood, [X, 4.3, Z], [x, 8.72, z], 0.29)
  }
  // The two circular slate skirts have different radii and pitches.
  canopy(x, 4.508, z, 7.142, 7.142, 5.685, { weathered: true, ribs: 8, courses: 15, flare: 0.182 })
  cyl(iron, x, 10.37, z, 0.137, 0.49, 0.083, 14)
  ball(brass, x, 10.636, z, 0.143)
  const bx = x + 6.73,
    bz = z + 2.56
  // Clip the adjoining turret to the outside of the main room. Its old
  // solid cylinder projected through the right-hand wall into the chairs.
  const join = Math.atan2(bx - x, bz - z),
    sweep = 1.933
  const shell = new T.CylinderGeometry(2.968, 3, 3.928, 34, 1, true, join - sweep, 2 * sweep)
  add(shell, stone, bx, 1.96, bz)
  canopy(bx, 3.882, bz, 3.353, 3.353, 4.49, { ribs: 8, courses: 11, weathered: true })
  for (const side of [-1, 1]) {
    const a = join + 0.761 * side
    windowAt(bx + Math.sin(a) * 3.033, 1.993, bz + Math.cos(a) * 3.033, 1.16, 1.739, a, 0)
  }
  for (let j = 0; j < 8; j++) {
    const a = ((j + 0.5) * PI) / 4,
      s = Math.sin(a),
      c = Math.cos(a)
    const ax = x + s * 6.363,
      az = z + c * 6.363
    if (j !== 1 && j !== 2) {
      beam(logs, [ax, 3.428, az], [ax + 0.545 * s, 4.372, az + 0.545 * c], 0.131)
      beam(logs, [ax, 4.305, az], [ax + 0.583 * s, 4.305, az + 0.583 * c], 0.144)
    }
  }
  trees.push([x + 6.73, z + 2.56, 3.23])
  box(stone, x - 1.37, 5.14, z + 4.99, 1.16, 10.28, 1.21)
  box(trim, x - 1.37, 10.27, z + 4.99, 1.49, 0.31, 1.53)
  for (const a of S) {
    const X = x - 1.37 + 0.33 * a
    cyl(0x7e4831, X, 10.859, z + 4.99, 0.239, 0.943, 0.197, 14)
    cyl(0x6e3829, X, 11.292, z + 4.99, 0.251, 0.171, 0.251, 14)
    cyl(dark, X, 11.381, z + 4.99, 0.175, 0.01, 0.175, 14)
  }
  const smokeMap = canvas(128, 128, (c) => {
    const g = c.createRadialGradient(64, 64, 0, 64, 64, 63)
    g.addColorStop(0, '#d3c3b4ab')
    g.addColorStop(1, '#d3c3b400')
    c.fillStyle = g
    c.fillRect(0, 0, 128, 128)
  })
  for (let j = 0; j < 15; j++) {
    let puff = new T.Sprite(
      new T.SpriteMaterial({ map: smokeMap, transparent: true, depthWrite: false }),
    )
    scene.add(puff)
    frames.push((t, c) => {
      let k = (j / 15 + t * 0.065) % 1
      puff.visible = c.position.z > 85
      puff.material.opacity = (1 - k) * 0.46
      puff.scale.setScalar(1.43 + 4.8 * k)
      puff.position.set(
        x - 1.37 + k * k * 5 + 0.34 * Math.sin(k * 11),
        11.392 + 10 * k,
        z + 4.99 + k * 2.4,
      )
    })
  }
  const planks = new T.CylinderGeometry(6.402, 6.402, 0.12, 8)
  planks.rotateY(PI / 8)
  add(planks, wood, x, -0.021, z)
  runner(x, 0, z, 5.56, 6.73, 'carpet')
  chandelier(x, 3.79, z, 1.23, 4.69, 9)
  box(stone, x, 1.42, z + 5, 3.88, 2.84, 1.21)
  box(dark, x, 1.18, z + 4.36, 2.74, 2.09, 0.12)
  box(wood, x, 2.65, z + 4.29, 4.26, 0.21, 0.69)
  for (let j = 0; j < 12; j++)
    beam(
      wood,
      [x + range(-1.2, 1.2), 0.24, z + 3.89],
      [x + range(-1.1, 1.1), range(0.3, 0.72), z + 4.29],
      0.193,
    )
  panel(fire, x, 1.19, z + 4.118, 2.72, 1.92)
  panel(fire, x, 0.91, z + 3.977, 2.16, 1.28)
  for (let i of [-1, 1]) {
    column(x + i * 1.53, 0.08, z + 4.28, 2.54, 0.202, stone)
    prop('flame', x + i * 1.12, 2.77, z + 4.18, 0.62)
    for (let n = 0; n < 3; n++) {
      const u = x + i * 3.29,
        v = z + 2.45
      box(wood, u, 1.85 + 0.531 * n, v, 1.35, 0.087, 0.48, -i * 0.79)
      for (let l of [-1, 0, 1]) {
        const X = u + l * 0.313,
          Z = v + l * i * 0.313
        cyl([0x7b5630, 0x455441, 0x6c3820][l + 1], X, 2.075 + 0.531 * n, Z, 0.131, 0.383, 0.121)
        cyl(walnut, X, 2.294 + 0.531 * n, Z, 0.087, 0.116)
      }
    }
  }
  for (let j = 0; j < 14; j++) {
    const u = x + Math.cos(j) * 2.41,
      v = z + Math.sin(j) * 2.41,
      H = range(3.25, 4.65)
    beam(iron, [u, 5.76, v], [u, H, v], 0.012)
    for (let i = 0; i < 7; i++)
      beam(
        0x746839,
        [u, H, v],
        [u + range(-0.27, 0.27), H - range(0.23, 0.69), v + range(-0.27, 0.27)],
        0.054,
      )
  }
  glow(x, 0.87, z + 3.78, 5.48, 0xff9d34)
  blockAt(x, z + 4.74, 4.01, 1.88)
  prop('gothic', x, 0.06, z, 0.932, 0.12, true)
  prop('vase', x - 0.43, 1.02, z, 0.561)
  prop('flame', x + 0.38, 1.01, z - 0.31, 0.58)
  for (let a of S) {
    lathe(
      0xdac398,
      x + a * 0.29,
      1.02,
      z + 0.48,
      [
        [0.12, 0],
        [0.154, 0.052],
        [0.16, 0.23],
        [0.151, 0.241],
        [0.135, 0.041],
      ],
      1,
      1,
      14,
    )
    ring(0xddc79f, x + a * 0.463, 1.17, z + 0.48, 0.074, 0.019)
    armchair(x + a * 2.64, 0, z - 0.37, -a * 1.35, 4, true)
    prop('case', x + a * 3.39, 0.051, z + 2.07, 1.04, a * 0.72, true)
  }
  prop('clock', x - 3.8, 0.071, z - 2.36, 3.13, -0.8, true)
  for (let i = 0; i < 5; i++) {
    let u = x + 4.56,
      v = z - 2 + i * 0.91
    cyl(wood, u, 0.66, v, 0.391, 1.32, 0.42, 15)
    for (let y of [0.23, 1.03]) cyl(iron, u, y, v, 0.435, 0.089)
  }
  const pumpkin = new T.SphereGeometry(1, 32, 11)
  const skin = pumpkin.attributes.position
  for (let j = 0; j < skin.count; j++) {
    const u = skin.getX(j),
      v = skin.getY(j),
      w = skin.getZ(j)
    const r = 0.805 + 0.054 * Math.cos(8 * Math.atan2(u, w))
    skin.setXYZ(j, u * r, v * (0.756 - 0.139 * v ** 6), w * r)
  }
  pumpkin.computeVertexNormals()
  for (let a of S)
    for (let i = 0; i < 15; i++) {
      const X = x + a * range(2.91, 9.48),
        Z = z - range(7.83, 13.32),
        r = range(0.275, 0.842)
      add(pumpkin, i % 2 ? 0xc85416 : 0xe9731c, X, r * 0.598, Z, r, r, r, i, 0.878 + 0.082 * a)
      beam(0x6c7626, [X, r * 1.157, Z], [X + 0.119 * r, r * 1.444, Z - 0.091 * r], 0.149 * r)
      if (i % 3 === 0) prop('fern', X, 0.05, Z - 0.79, 0.678)
      trees.push([X, Z, 0.78 * r])
    }
  for (let a of S)
    for (let j = 0; j < 9; j++) {
      let X = x + a * (2.3 + 1.12 * j),
        Z = z - 14.2
      cyl(walnut, X, 0.63, Z, 0.084, 1.26)
      for (let h of [0.44, 0.96])
        box(wood, X + 0.5 * a, h, Z, 1.15, 0.116, 0.09, 0, 1, 0, range(-0.088, 0.088))
    }
  stop('Hagrid’s Hut', x - 3.42, 0, z - 22, PI + 0.149, 0.149, 'Grounds')
  stop('Inside Hagrid’s Hut', x, 0, z - 4.86, PI, 0.113, 'Grounds')
}
function owlTower() {
  group('owls')
  const x = TX,
    z = TZ
  const gap = Math.asin(1.207 / 5.53)
  for (const r of [5.204, 5.859]) {
    const outside = new T.CylinderGeometry(r, r, 18, 96, 1, true, PI / 2 + gap, tau - 2 * gap)
    add(outside, wall, x, 9, z)
  }
  for (let i = 0; i < 16; i++) {
    let a = (i * PI) / 8,
      u = Math.sin(a),
      v = Math.cos(a),
      X = x + 5.53 * u,
      Z = z + 5.53 * v
    if (i === 4) {
      box(wall, X - 0.146, 10.973, Z, 2.61, 14.06, 0.82, a)
      arch(X, 0, Z, 2.24, 2.31, 1.64, a, 0.218, 0.83, trim)
      plaque('Owlery', X + 0.393, 4.63, Z, PI / 2, 2.38)
    }
    for (let h of [7, 13]) if (i % 2 === 0) windowAt(X + 0.33 * u, h, Z + 0.33 * v, 1.13, 2.77, a, 0)
    if (i % 2 === 0) column(X, 18, Z, 4.61, 0.316)
    box(trim, X, 18.53, Z, 2.36, 1.08, 0.611, a)
    if (i % 2 === 1) {
      const offset = 5.53 * Math.cos(PI / 8)
      arch(
        x + u * offset,
        19,
        z + v * offset,
        2 * 5.53 * Math.sin(PI / 8) - 0.24,
        1.47,
        1.92,
        a,
        0.193,
        0.42,
      )
      cyl(trim, x + u * 5.81, 9.24, z + v * 5.81, 0.209, 17.29, 0.161, 12)
      for (const y of [1.044, 4.82, 10, 16.81])
        cyl(trim, x + 5.81 * u, y, z + 5.81 * v, 0.307, 0.265, 0.287, 12)
    }
    if (i % 3 === 0) {
      const A = i * 0.7,
        B = x + Math.sin(A) * 4.41,
        C = z + Math.cos(A) * 4.41
      cyl(wood, B, 18.74, C, 0.063, 1.46)
      box(wood, B, 19.47, C, 0.85, 0.089, 0.093, A)
      const bird = 0xab9378
      ball(bird, B, 19.76, C, 0.17, 0.321, 0.161)
      ball(0xc0ab90, B, 20.04, C, 0.184, 0.164, 0.163)
      for (let s of S) {
        const U = B - Math.sin(A) * 0.137 + s * Math.cos(A) * 0.076,
          W = C - Math.cos(A) * 0.137 - s * Math.sin(A) * 0.076
        ball(gold, U, 20.067, W, 0.047)
        ball(0x191710, U - 0.025 * Math.sin(A), 20.065, W - 0.025 * Math.cos(A), 0.029)
        ball(
          0x655440,
          B + s * 0.144 * Math.cos(A),
          19.73,
          C - s * 0.144 * Math.sin(A),
          0.063,
          0.241,
          0.063,
        )
      }
      cyl(0xc38133, B - 0.167 * Math.sin(A), 19.984, C - 0.167 * Math.cos(A), 0.009, 0.083, 0.04)
    }
  }
  cyl(floor, x, 17.81, z, 6.13, 0.38, 6.13, 32)
  for (let y of [4.82, 10, 16.81, 17.52, 22.46]) ring(trim, x, y, z, 5.87, 0.186, 0, PI / 2)
  // Open ring mouldings leave the central stair chamber free.
  for (let y of [2.5, 6.5, 10.5, 14.5]) {
    for (let j = 0; j < 15; j++) {
      let a = (j * PI) / 9 + y
      box(wood, x + Math.sin(a) * 4.41, y, z + Math.cos(a) * 4.41, 1.68, 0.119, 1.38, a)
    }
  }
  cyl(walnut, x, 22.564, z, 6.251, 0.353, 6.626, 48)
  canopy(x, 22.765, z, 6.774, 6.774, 9.735, { ribs: 16, courses: 20 })
  for (let j = 0; j < 8; j++) {
    const a = (j * PI) / 4
    const X = x + Math.sin(a) * 5.913,
      Z = z + Math.cos(a) * 5.913
    beam(walnut, [X, 21.67, Z], [X + Math.sin(a) * 0.568, 22.558, Z + Math.cos(a) * 0.568], 0.184)
  }
  ring(brass, x, 33.244, z, 0.329, 0.041)
  ball(brass, x, 34.244, z, 0.103)
  cyl(brass, x, 33.03, z, 0.129, 2.41, 0)
  for (let i of S) lamp(x + 5.94, 1.69, z + 1.64 * i)
  lamp(x, 18, z - 3.63)
  stop('Owlery Tower', x + 3.74, 0, z, PI / 2, 0.13, 'Grounds')
  stop('Owlery', x + 0.89, 18, z - 3.31, -0.215, -0.056, 'Grounds')
}
function lane(x1, z1, x2, z2) {
  const length = Math.hypot(x2 - x1, z2 - z1),
    rot = Math.atan2(x1 - x2, z1 - z2)
  box(floor, (x1 + x2) / 2, 0.018, (z1 + z2) / 2, 2.75, 0.045, length + 0.24, rot)
}
function groundsGarden() {
  group('gardens')
  const hedge = finish('moss', 0x688346, 1.25)
  for (let s of S) {
    lane(s * 3, 120, s * 3, 148)
    for (let j = 0; j < 3; j++) {
      const X = 11.4 * s,
        Z = 114 + j * 14
      box(hedge, X, 0.123, Z, 11, 0.25, 10)
      blockAt(X, Z, 11.02, 10)
      for (let a of S) {
        soft(hedge, X + 5.37 * a, 0.431, Z, 0.482, 0.91, 10.2, 0.172)
        soft(hedge, X, 0.431, Z + 4.91 * a, 10.92, 0.91, 0.493, 0.172)
        for (let b of S) {
          let u = X + 5.31 * a,
            v = Z + 4.94 * b
          cyl(trim, u, 0.544, v, 0.53, 1.08, 0.435, 12)
          cyl(walnut, u, 1.67, v, 0.107, 1.65)
          ball(hedge, u, 2.51, v, 0.836, 1.3, 0.836)
        }
      }
      for (let i = 0; i < 26; i++) {
        const a = (i * tau) / 26,
          U = X + 3.91 * Math.sin(a),
          W = Z + 3.41 * Math.cos(a)
        ball(hedge, U, 0.698, W, 0.856, 0.604, 0.856)
        for (let j = 0; j < 6; j++)
          ball(
            [0xedb539, 0xb73a49, 0xf7d4b9, 0x9e65c5][(i + j) % 4],
            U + range(-0.58, 0.58),
            range(1.16, 1.41),
            W + range(-0.52, 0.52),
            0.111,
            0.112,
            0.121,
          )
      }
      cyl(trim, X, 0.84, Z, 0.84, 1.66, 0.63, 16)
      cyl(trim, X, 1.68, Z, 0.87, 0.14, 0.87, 16)
      if (j === 1) prop('statue', X, 1.76, Z, 2.53, (Math.PI / 2) * s)
      else prop('vase', X, 1.76, Z, 1.4)
    }
    for (let i = 0; i < 8; i++) {
      let z = 102 + i * 6.57
      cyl(iron, s * 2.14, 1.14, z, 0.14, 2.34, 0.061)
      lamp(s * 2.14, 2.32, z, 1.11)
    }
  }
  for (let z of [106, 121, 135, 150]) lane(-20, z, 21, z)
  for (let s of S)
    for (let i = 0; i < 2; i++) {
      let x = s * 19.6,
        z = 132 + i * 8
      box(wood, x, 0.59, z, 0.99, 0.19, 4.12)
      for (let j of S) box(stone, x, 0.285, z + j * 1.39, 0.836, 0.56, 0.286)
      box(wood, x + 0.41 * s, 1.13, z, 0.11, 0.89, 4.12)
      blockAt(x, z, 1, 4.12)
    }
  for (let [x, z, label] of [
    [-3, 108, '←  Owlery'],
    [3, 108, 'Quidditch  →'],
    [-3, 151, '←  Hagrid’s Hut'],
    [3, 151, 'Castle  ↑'],
  ]) {
    cyl(wood, x, 0.92, z, 0.08, 1.87)
    box(walnut, x, 1.71, z, 2.78, 0.57, 0.18)
    plaque(
      label.replace('←', '@').replace('→', '←').replace('@', '→').replace('↑', '↓'),
      x,
      1.73,
      z - 0.109,
      PI,
      2.64,
    )
    plaque(label, x, 1.73, z + 0.109, 0, 2.64)
  }
  stop('Outer Gardens', 0, 0, 103, PI, 0.093, 'Grounds')
  stop('Forest Edge', -56, altitude(-56, 206), 206, 0.21, 0.07, 'Grounds')
}
function land() {
  group('landscape')
  headland(lawnTexture)

  // Spring the last arch into a short masonry abutment, below the road and
  // set back between the existing piers. The hillside covers its foot.
  box(stone, 0, -8.61, 97.57, 8.68, 15.56, 2.42)
  for (let y of [-1.3, -3.4, -7.25]) box(trim, 0, y, 96.38, 8.29, 0.271, 0.41)
  arch(0, -8, 96.27, 6.24, 3.89, 2.51, 0, 0.41, 0.46, trim)
  strip(
    [
      [0, 98],
      [0, 116],
      [0, 151],
      [1, 169],
      [0, 205],
    ],
    3.83,
    floor,
  )
  strip(
    [
      [-1, 150],
      [-24, 146],
      [-49, 150],
      [-59, 157],
      [-59, 166],
    ],
    3.49,
    floor,
  )
  strip(
    [
      [0, 150],
      [23, 155],
      [32, 171],
      [47, 173],
      [51, 173],
    ],
    4.77,
    floor,
  )
  strip(
    [
      [-16, 121],
      [-26, 121],
    ],
    3.12,
    floor,
  )

  for (let j = 0; j < 142; j++) {
    const x = range(-107, 31),
      z = range(103, 253)
    if ((z < 196 && x > -78) || Math.hypot(x + 56, z - 206) < 9) continue
    const y = altitude(x, z),
      h = range(5.5, 13.6)
    if (y < -0.1) {
      // Keep the deterministic prop stream even on a submerged slope.
      for (let i = 0; i < 246; i++) rand()
      continue
    }
    trees.push([x, z, 0.538])
    tree(x, y, z, h, j % 5 === 0 ? 1 : j % 2 === 0 ? 2 : 0, false)
  }
  for (let j = 0; j < 525; j++) {
    let x = range(-135, 154),
      z = range(105, 284)
    if (z < 244 && x > -98 && x < 135 && !(z > 208 && x < 19)) continue
    const H = range(7.4, 20.5)
    const y = altitude(x, z)
    if (y < -0.1 || j % 3 === 0) {
      rand()
      rand()
      rand()
      continue
    }
    distant(x, y, z, H, j)
    if (x >= -99 && x <= 141 && z <= 254) trees.push([x, z, H * 0.022 + 0.24])
  }
  // Scrub and young pines on the lake side of the pitch break up the exposed
  // cliff. All roots sample the same surface used for foot and flight contact.
  for (let i = 0; i < 331; i++) {
    const x = 18.8 + 119 * (0.5 + 0.5 * Math.sin(i * 3.36)),
      z = 80.22 + 46 * (0.5 + 0.5 * Math.cos(i * 7.233))
    const y = altitude(x, z)
    if (
      y >= -0.34 ||
      y < -23.9 ||
      Math.hypot(x - 52, z - 91) < 10 ||
      Math.abs(altitude(x + 1, z) - altitude(x - 1, z)) > 2.12 ||
      Math.abs(altitude(x, z + 1) - altitude(x, z - 1)) > 3.12
    )
      continue
    forestTree(
      x,
      y - 0.36,
      z,
      3.1 + 2.11 * (1 + Math.sin(11.1 * i)),
      413885 + i * 21987,
      i % 4 === 1 ? 0 : 2,
    )
  }
  // Small, uneven stands follow the high ground where the stadium meadow
  // drops away. Keep the paths, views through the hoops and bridge clear.
  for (let i = 0; i < 151; i++) {
    const x = 13 + 120 * Math.sin(2.391 * i),
      z = 127 - 18 * Math.cos(i * 1.388)
    if (Math.abs(x) < 34 || Math.abs(x + 28) < 10 || stadium(x, z) < 1.237 || z > 139) continue
    const y = altitude(x, z)
    if (y < 0.5 || Math.abs(altitude(x + 1, z) - y) > 0.748) continue
    const height = 3.4 + 6.3 * (0.5 + 0.5 * Math.cos(7.33 * i))
    forestTree(x, y, z, height, 475000 + i * 24599, i % 7 ? 2 : 0)
    trees.push([x, z, height * 0.022 + 0.24])
  }
}
export function grounds() {
  land()
  groundsGarden()
  cabin()
  pitch()
  owlTower()
  group('done')
}
