import { grandTrim } from './architecture.js'
import { walnut, turned, tube, soft, finish } from './craft.js'
import {
  T,
  PI,
  V,
  scene,
  frames,
  box,
  add,
  beam,
  panel,
  ball,
  cyl,
  ring,
  solid,
  bright,
  group,
  batches,
  wall,
  trim,
  wood,
  floor,
  stone,
  gold,
  dark,
  iron,
  art,
  canvas,
  glow,
  pool,
  lamp,
  stop,
  places,
} from './world.js'
import { windowAt, plaque, door, arch, rose, banner } from './art.js'
import files from './paintings.js'
import { corridorPortrait, galleryLayout } from './portrait-layout.js'
export const CX = -29,
  CZ = -26,
  spacing = 3.5,
  flights = [],
  pictures = [],
  destinations = [
    'Potions',
    'Great Hall',
    'Hospital Wing',
    'Charms',
    'Study Hall',
    'Library',
    'Ravenclaw Staircase',
    'Clock Tower',
    'Seventh Floor',
  ]
const radius = 6,
  edge = 4.4,
  start = radius - edge,
  end = radius + edge,
  span = end - start
export const grand = (x, z) => x < -16 && z < -14
export const levelOf = (y) => Math.max(0, Math.min(8, Math.round(y / spacing) + 1))
const sides = [-1, 1]
let elapsed = 0
// Use the same endpoints for the retracting balustrades and for collision.
function landingGap(x, z, j) {
  function offset(f, d) {
    return f ? Math.hypot(f.x - Math.sin(f.angle) * d - x, f.z - Math.cos(f.angle) * d - z) : Infinity
  }
  return Math.min(offset(flights[j], start), offset(flights[j - 1], end))
}
export function project(f, x, z) {
  const X = x - f.x,
    Z = z - f.z,
    c = Math.cos(f.angle),
    s = Math.sin(f.angle)
  return { d: -X * s - Z * c, u: X * c - Z * s }
}
export function onStair(p) {
  return flights.find((f) => {
    const { u, d } = project(f, p.x, p.z)
    return (
      Math.abs(u) < 1.22 &&
      d > start + 0.015 &&
      d < end - 0.015 &&
      Math.abs(p.y - f.y - ((d - start) * spacing) / span) < 0.16
    )
  })
}
export function grandWalk(x, z, y) {
  const X = Math.abs(x - CX),
    Z = Math.abs(z - CZ)
  if (X > 11.26 || (Z > 11.27 && !(z > -15 && Math.abs(x + 21) < 0.86 && Math.abs(y) === 3.5)))
    return null
  for (const f of flights) {
    // Moving flights carry their existing rider in step(). A new rider must
    // wait until the flight lines up with the landing again.
    if (f.moving || y < f.y - 0.01 || y > f.y + spacing + 0.01) continue
    const { u, d } = project(f, x, z)
    if (d < start - 0.1 || d > end + 0.1 || Math.abs(u) > 1.12) continue
    let h = f.y + spacing * T.MathUtils.clamp((d - start) / span, 0, 1)
    if (Math.abs(h - y) < 0.092) return h
  }
  const base = (levelOf(y) - 1) * spacing
  if (Math.abs(base - y) > 0.045) return null
  if (Math.max(X, Z) < 9.1 && Math.min(X, Z) < edge) return null
  if (Math.min(X, Z) < edge + 0.34 && Math.max(X, Z) < radius + 1.83) {
    const gateX = CX + Math.sign(x - CX) * (X < Z ? edge : radius)
    const gateZ = CZ + Math.sign(z - CZ) * (X < Z ? radius : edge)
    if (landingGap(gateX, gateZ, levelOf(y)) > 0.04 || Math.abs(Math.max(X, Z) - radius) > 1.05)
      return null
  }
  return base
}
export function advance(dt, p, manual = false) {
  elapsed += dt
  const rider = onStair(p)
  for (const f of flights) {
    if (f === rider && !f.moving) {
      const { d } = project(f, p.x, p.z)
      if (manual || (!f.tested && d > 3.22 && d < 8.78)) {
        f.next = elapsed
        f.tested = true
      }
    }
    if (elapsed >= f.next && !f.moving) {
      // Neighbouring stairs sweep through the same space over the atrium.
      // Simultaneous turns take away headroom on the lower flight.
      if (flights[f.i - 1]?.moving || flights[f.i + 1]?.moving) continue
      let { d, u } = project(f, p.x, p.z)
      const close =
        Math.abs(u) < 1.55 && d > start - 0.72 && d < end + 0.72 && p.y >= f.y && p.y <= f.y + spacing
      if (close && (!rider || d < start + 0.4 || d > end - 0.4)) continue
      f.moving = true
      f.timer = 0
      f.from = f.angle
      f.target = f.origin + (f.angle === f.origin ? PI / 2 : 0)
    }
    if (!f.moving) continue
    f.timer += dt
    const t = Math.min(1, f.timer / 4.7),
      a = f.from + (f.target - f.from) * (0.5 - 0.5 * Math.cos(t * PI))
    if (rider === f) {
      const { d, u } = project(f, p.x, p.z)
      p.x = f.x + u * Math.cos(a) - d * Math.sin(a)
      p.z = f.z - u * Math.sin(a) - d * Math.cos(a)
      p.yaw += a - f.angle
    }
    f.angle = f.root.rotation.y = a
    if (t === 1) {
      f.moving = false
      f.angle = f.root.rotation.y = f.target
      f.next = elapsed + 11 + (f.i % 3)
    }
  }
}
export function step(p, dx, dz, walk) {
  const f = onStair(p)
  if (f?.moving) {
    let { d, u } = project(f, p.x + dx, p.z + dz)
    d = T.MathUtils.clamp(d, start + 0.22, end - 0.22)
    u = T.MathUtils.clamp(u, -1.1, 1.1)
    p.x = f.x + u * Math.cos(f.angle) - d * Math.sin(f.angle)
    p.z = f.z - u * Math.sin(f.angle) - d * Math.cos(f.angle)
    p.y = f.y + ((d - start) * spacing) / span
    return
  }
  let h = walk(p.x + dx, p.z, p.y)
  if (h != null) {
    p.x += dx
    p.y = h
  }
  h = walk(p.x, p.z + dz, p.y)
  if (h != null) {
    p.z += dz
    p.y = h
  }
}
const images = files.map((src) => {
  let image = new Image()
  image.src = src
  return image
})
export const portraitsReady = Promise.all(images.map((i) => i.decode()))
let sheets = [], selectPortrait
const bronze = 0xa16a36,
  brass = 0xd6a251
function frame(x, y, z, w, h, rot, id, animated = false, target = '') {
  id ??= selectPortrait(x, y, z)
  const c = Math.cos(rot),
    s = Math.sin(rot)
  const at = (u, v, d) => [x + u * c + d * s, y + v, z - u * s + d * c]
  box(dark, ...at(0, 0, 0.042), w + 0.23, h + 0.23, 0.12, rot)
  for (let side of sides) {
    for (let [offset, r, m, D] of [
      [0.08, 0.115, bronze, 0.125],
      [0.145, 0.042, brass, 0.16],
      [0.008, 0.037, 0xf1c37a, 0.168],
      [0.055, 0.025, 0x5f3820, 0.19],
    ]) {
      box(m, ...at(side * (w / 2 + offset), 0, D), r, h + offset * 2 + r, 0.082, rot)
      box(m, ...at(0, side * (h / 2 + offset), D), w + offset * 2, r, 0.082, rot)
    }
    for (let j of sides)
      box(
        gold,
        ...at(side * (w / 2 + 0.079), j * (h / 2 + 0.079), 0.216),
        0.139,
        0.139,
        0.061,
        rot,
        1,
        0,
        PI / 4,
      )
  }
  if (!animated) {
    panel(sheets[id], ...at(0, 0, 0.14), w, h, rot)
    return
  }
  const map = canvas(288, 366, (ctx) => ctx.drawImage(images[id], 0, 0, 288, 366))
  const m = art(map)
  panel(m, ...at(0, 0, 0.14), w, h, rot)
  pictures.push({ x, y, z, rot, id, target, map, phase: pictures.length * 4.3, wait: 0 })
}
export function portraits(t, p) {
  for (let pic of pictures) {
    const { map, x, y, z, id, phase } = pic
    if ((x - p.x) ** 2 + (z - p.z) ** 2 + (p.y - y) ** 2 > 385) continue
    const slice = (t + phase) / 18,
      i = Math.floor(slice),
      v = slice - i
    if (pic.last === i && v < 0.77) continue
    let c = map.image.getContext('2d')
    // A sitter visits the other side of its own frame, then steps back in.
    // Keeping that identity stable also covers off-screen and paused frames.
    c.fillStyle = '#312019'
    c.fillRect(0, 0, 288, 366)
    if (v < 0.77) {
      c.drawImage(images[id], 0, 0, 288, 366)
      pic.last = i
    } else {
      const k = (v - 0.77) / 0.23
      const q = Math.min(1, k * 2.48),
        arrival = Math.max(0, (k - 0.58) / 0.42)
      const night = c.createLinearGradient(0, 0, 0, 366)
      night.addColorStop(0, '#191929')
      night.addColorStop(1, '#65432a')
      c.fillStyle = night
      c.fillRect(0, 0, 288, 366)
      c.globalAlpha = 1 - q
      c.drawImage(images[id], -q * 66, 0, 288, 366)
      c.globalAlpha = arrival
      c.drawImage(images[id], (1 - arrival) * 66, 0, 288, 366)
      c.globalAlpha = 1
      c.fillStyle = '#ffc270'
      for (let j = 0; j < 16; j++)
        c.fillRect((j * 75 + t * 17) % 288, 366 - ((t * 55 + j * 49) % 366), 1.8, 1.8)
    }
    map.needsUpdate = true
  }
}
function baluster(x, y, z, scale = 1) {
  turned(trim, x, y, z, 0.92 * scale, 0.127 * scale)
}
function post(x, y, z) {
  turned(walnut, x, y, z, 1.04, 0.215)
  for (let a of [0.1, 0.84, 1.06]) cyl(a === 0.84 ? wood : trim, x, y + a, z, 0.228, 0.088, 0.218, 16)
  ball(brass, x, y + 1.22, z, 0.145)
}
function flight(i) {
  group('moving')
  let first = batches.length
  const sign = i % 2 === 0 ? 1 : -1,
    x = CX + radius * sign,
    z = CZ + radius * sign,
    y = (i - 1) * spacing
  const count = 21
  const H = (d) => ((d - start) / span) * spacing
  for (let j = 0; j < count; j++) {
    const d = start + ((j + 0.5) * span) / count,
      h = ((j + 1) * spacing) / count
    box(trim, 0, h - 0.168, -d, 2.97, 0.335, span / count + 0.016)
    box(finish('velvet', 0xb44034, 1.22), 0, h - 0.082, -d, 1.71, 0.184, span / count + 0.03)
    box(walnut, 0, h - 0.023, -d + (span / count) * 0.5, 2.84, 0.055, 0.072)
    box(brass, 0, h + 0.019, -d - (span / count) * 0.41, 1.87, 0.025, 0.025)
    for (let a of sides) {
      box(brass, a * 0.755, h + 0.014, -d, 0.048, 0.018, span / count)
      if (j % 2 === 1) baluster(a * 1.385, h, -d)
    }
  }
  beam(wood, [0, -0.22, -start], [0, spacing - 0.22, -end], 2.97, 0.32)
  for (let a of sides) {
    let X = a * 1.39
    for (let h of [-0.18, 0.064, 0.94, 1.028])
      beam(
        h < 0 ? wood : h < 0.2 ? trim : h < 1 ? bronze : wood,
        [X, h, -start],
        [X, spacing + h, -end],
        h < 0 ? 0.29 : 0.21,
        h < 0 ? 0.43 : 0.103,
      )
    tube(
      walnut,
      [
        [X, 0.966, -start + 0.18],
        [X, 1.045, -start],
        [X, spacing + 1.058, -end],
        [X, spacing + 1.053, -end - 0.18],
      ],
      0.106,
      23,
    )
    for (let d of [start, end]) post(X, H(d), -d)
  }
  group('grand')
  const root = new T.Group()
  for (let m of batches.slice(first)) {
    m.castShadow = false
    root.add(m)
  }
  const origin = sign === 1 ? 0 : PI,
    angle = origin + ([0, 1, 0, 0, 1, 0, 1, 1][i] * PI) / 2
  root.position.set(x, y, z)
  root.rotation.y = angle
  scene.add(root)
  flights.push({ x, y, z, root, origin, angle, i, moving: false, next: [8, 5, 9, 1, 6, 3, 12, 4][i] })
}
function galleryWall(side, k) {
  const rot = (side * PI) / 2,
    cs = Math.cos(rot),
    sn = Math.sin(rot),
    Y = (k - 1) * spacing
  const at = (u, h, d = 0) => [CX + u * cs + (d - 11.66) * sn, Y + h, CZ - u * sn + (d - 11.66) * cs]
  for (let j = -4; j <= 4; j++) {
    const u = j * 2.52,
      isDoor = side === 2 && j === -3 && (k === 0 || k === 2)
    if ((k === 8 && side === 0 && j === 0) || ((k === 5 || k === 6) && side === 1 && j === 0)) continue
    if (isDoor || (side === 2 && j === -4 && (k === 0 || k === 2))) continue
    if (side === 0 && j === 0) {
      frame(...at(0, 1.7), 1.79, 2.39, rot, null, true, destinations[k])
      plaque(destinations[k], ...at(0, 0.29, 0.24), rot, 2.04)
      for (let a of sides) lamp(...at(1.27 * a, 1.08, 0.38), 0.76)
    } else if ((side === 0 && Math.abs(j) === 1) || (side === 2 && j === 0)) {
      windowAt(...at(u, 1.71, 0.065), 1.51, 2.83, rot, 3)
      arch(...at(u, 0.23, 0.12), 1.66, 1.78, 1.17, rot, 0.113, 0.156)
    } else {
      let n = side * 11 + k * 13 + j + 7
      if (n % 5 === 0) {
        for (let off of [-0.71, 0.71])
          frame(...at(u, 1.72 + off), 0.99, 1.06, rot)
      } else
        frame(
          ...at(u, 1.71),
          n % 2 ? 1.68 : 1.43,
          n % 2 ? 2.31 : 1.84,
          rot,
          null,
          Math.abs(j) === 3,
        )
    }
  }
  for (let j of [-3, -1, 1, 3]) {
    if (side === 2 && j === -3 && (k === 0 || k === 2)) continue
    const u = j * 2.52 + 1.24
    box(wood, ...at(u, 1.7, 0.125), 0.155, 3.39, 0.28, rot)
    box(wood, ...at(u, 1.24, 0.42), 0.21, 0.18, 0.72, rot)
    lamp(...at(u, 1.36, 0.65), 0.68)
    pool(...at(u, 0, 1.13), 3.8)
  }
  box(wood, ...at(0, 3.19, 0.15), 23.48, 0.35, 0.4, rot)
  box(bronze, ...at(0, 3.02, 0.22), 23.46, 0.065, 0.46, rot)
}
function gallery(k) {
  const y = (k - 1) * spacing
  for (let n = 0; n < 4; n++) galleryWall(n, k)
  for (let s of sides) {
    box(floor, CX, y - 0.19, CZ + s * 10.4, 24, 0.38, 3.2)
    box(floor, CX + s * 10.4, y - 0.19, CZ, 3.2, 0.38, 17.6)
    for (let a of sides) {
      grandTrim(CX + a * 8.58, y, CZ + s * 8.58)
      box(floor, CX + a * 6.6, y - 0.19, CZ + s * 6.6, 4.4, 0.38, 4.4)
      box(wood, CX + a * 6, y - 0.35, CZ + s * 4.47, 3.25, 0.16, 0.19)
      box(wood, CX + a * 4.47, y - 0.35, CZ + s * 6, 0.19, 0.16, 3.25)
      for (let r of [0, PI / 2]) {
        let X = CX + (r ? s * 8.93 : a * 4.24),
          Z = CZ + (r ? a * 4.24 : s * 8.93)
        post(X, y, Z)
        if (a === 1) {
          lamp(X, y + 1.29, Z, 0.65)
          glow(X, y + 1.65, Z, 3.1, 0xff9631, 0.82)
        }
      }
    }
    for (let r of [0, PI / 2]) {
      const X = CX + (r ? s * 8.93 : 0),
        Z = CZ + (r ? 0 : s * 8.93)
      box(trim, X, y - 0.24, Z, 8.82, 0.54, 0.34, r)
      box(wood, X, y + 0.9, Z, 8.5, 0.155, 0.25, r)
      box(bronze, X, y + 1.015, Z, 8.5, 0.066, 0.196, r)
      for (let i = -8; i <= 8; i++) baluster(X + (r ? 0 : i * 0.493), y, Z + (r ? i * 0.493 : 0))
      box(
        finish('velvet', 0x96261b, 1),
        CX + (r ? s * 9.7 : 0),
        y + 0.018,
        CZ + (r ? 0 : s * 9.7),
        r ? 17.87 : 20.95,
        0.026,
        1.53,
        r,
      )
      for (let a of sides)
        box(
          bronze,
          CX + (r ? s * 9.7 + a * 0.68 : 0),
          y + 0.035,
          CZ + (r ? 0 : s * 9.7 + a * 0.68),
          r ? 17.87 : 20.76,
          0.012,
          0.04,
          r,
        )
    }
  }
}
export function buildGrand() {
  group('grand')
  selectPortrait = galleryLayout()
  sheets = images.map((i) => {
    const m = art(canvas(300, 380, (c) => c.drawImage(i, 0, 0, 300, 380)))
    m.color.setScalar(0.84)
    return m
  })
  box(wall, CX + 12, 11, CZ, 0.7, 42, 24)
  for (let [X, Z, rot, b] of [
    [CX, CZ - 12, 0, 24.5],
    [CX - 12, CZ, PI / 2, 17.5],
  ]) {
    const start = rot ? 14 : b
    box(wall, X, (start - 10) / 2, Z, 24, start + 10, 0.7, rot)
    if (rot) {
      door(X, 14, Z, 24, 3.5, 2.41, rot, 0.7)
      plaque('Fourth Floor · Library', -40.18, 16.92, -26, PI / 2, 2.76)
    }
    door(X, b, Z, 24, 3.5, 2.41, rot, 0.7)
    box(wall, X, (b + 35.5) / 2, Z, 24, 28.5 - b, 0.7, rot)
  }
  box(wall, CX, 20.8, CZ + 12, 24, 27.6, 0.7)
  box(floor, CX, -7.28, CZ, 24, 0.54, 24)
  box(wood, CX, 30, CZ, 24, 0.7, 24)
  for (let k = 0; k < 9; k++) {
    gallery(k)
    if (k < 8) flight(k)
  }
  for (let j of [-1, 1]) {
    plaque('West Wing', -21, 3.5 * j + 2.98, -14.48, PI, 2.7)
    plaque('Grand Staircase', -21, 3.5 * j + 2.98, -13.5, 0, 2.9)
  }
  for (let k = 0; k < 4; k++) {
    const r = 2.8 - k * 0.45,
      h = 27.33 + k * 0.719
    ring(brass, CX, h, CZ, r, 0.064, 0, PI / 2)
    for (let j = 0; j < 16; j++) {
      const x = CX + Math.cos((j * PI) / 8) * r,
        z = CZ + Math.sin((j * PI) / 8) * r
      cyl(bright(0xffd58a), x, h + 0.24, z, 0.067, 0.47)
      if (j % 4 === 0) beam(bronze, [x, h, z], [CX, 30, CZ], 0.04)
    }
  }
  for (let j = 0; j < 9; j++) {
    const y = (j - 1) * spacing
    for (let a of sides)
      for (let b of sides) {
        const X = CX + a * 8.11,
          Z = CZ + b * 8.11
        turned(walnut, X, y, Z, 0.833, 0.167)
        cyl(brass, X, y + 0.842, Z, 0.201, 0.095, 0.258, 16)
        lamp(X, y + 0.911, Z, 0.87)
      }
    stop(
      j === 2 ? 'Grand Staircase' : 'Landing · ' + destinations[j],
      CX + 5.55,
      y,
      CZ + 5.56,
      0.365,
      0.275,
      'Staircase',
    )
    places.at(-1).landing = j
  }
  for (let y of [1.5, 8.5, 15.5, 22.5]) {
    for (let sign of [-1, 1]) {
      const X = CX + sign * 2.78,
        Z = CZ - 7.82
      cyl(bronze, X, y + 0.53, Z, 0.027, 0.98)
      lamp(X, y - 0.59, Z, 0.96)
      for (let dir of sides) beam(bronze, [X, y + 0.41, Z], [X + 0.55 * dir, y + 0.91, Z - 0.98], 0.042)
      glow(X, y - 0.06, Z + 0.21, 3.8, 0xffb253, 0.93)
    }
  }
  // Balustrades retract only at an aligned landing. The stair itself carries its railings.
  const rails = []
  for (let j = 0; j < 9; j++)
    for (const a of sides)
      for (const b of sides)
        for (let r of [0, PI / 2]) {
          const u = r ? 4.44 : 6,
            v = r ? 6 : 4.44
          const x = CX + a * u,
            z = CZ + b * v,
            y = (j - 1) * spacing
          group('moving')
          const first = batches.length
          for (let i = -3; i <= 3; i++) turned(trim, i * 0.382, 0, 0, 0.88, 0.116)
          box(wood, 0, 0.912, 0, 2.96, 0.134, 0.174)
          group('grand')
          const root = new T.Group()
          root.position.set(x, y, z)
          root.rotation.y = r
          for (let m of batches.slice(first)) root.add(m)
          scene.add(root)
          rails.push({ root, x, z, j })
        }
  frames.push(() => {
    for (const { root, x, z, j } of rails) {
      const dist = landingGap(x, z, j)
      root.scale.y = Math.max(0.001, Math.min(1, (dist - 0.19) / 1.09))
      root.visible = root.scale.y > 0.02
    }
  })
  // The walking controller already updates portraits. Flying follows a
  // separate camera path and must not leave any portrait mid-transition.
  frames.push((t, camera) => {
    if (camera.userData.aerial && !camera.userData.lake) portraits(t, camera.position)
  })
  group('portraits')
  for (let a of sides)
    for (let y of [-7, 0, 7]) {
      for (let i = 0; i < 5; i++) {
        const s = i < 2 ? 1 : -1,
          x = a * (i < 2 ? 33 + i * 14 : 16 + ((i - 1.5) * 38) / 3),
          z = s === 1 ? 2 : 8
        for (let j of sides)
          frame(
            x + j * 4.19,
            y + 2.43,
            z + s * 0.33,
            1.96,
            2.91,
            s === 1 ? 0 : PI,
            corridorPortrait(a, y / 7, i, j),
            j === a,
          )
      }
    }
  group('done')
}
