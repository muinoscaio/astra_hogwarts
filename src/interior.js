import { campusRooms, vestibule, clockGallery } from './campus.js'
import { chalkboard, nave, chamber, cauldron, staircaseTrim, goblet } from './architecture.js'
import { soft, runner, finish, prop, brass, turned, column, tex, lathe, walnut } from './craft.js'
import { lounge } from './lounges.js'
import { towerShell } from './towers.js'
import { roomLife, hallLife, corridor } from './life.js'
import {
  T,
  V,
  PI,
  frames,
  rand,
  range,
  scene,
  group,
  box,
  cyl,
  ball,
  ring,
  beam,
  add,
  panel,
  wall,
  trim,
  stone,
  floor,
  wood,
  iron,
  gold,
  bright,
  dark,
  blockAt,
  lamp,
  glow,
  pool,
  stop,
  contact,
  steps,
  canvas,
  art,
} from './world.js'
import { windowAt, arch, banner, plaque, rose, door } from './art.js'
const sides = [-1, 1]
const houses = [0x8b1725, 0x135849, 0x233b74, 0xc87e1b]
const cream = 0xe6c194
function candle(x, y, z, big = false) {
  const h = range(0.22, 0.55)
  cyl(cream, x, y + h / 2, z, 0.047, h, 0.046, 7)
  ball(bright(0xffe796), x, y + h + 0.068, z, 0.043, 0.114, 0.043)
  if (big) glow(x, y + h + 0.09, z, 1.3, 0xffaf56, 0.91)
}
function carpet(x, y, z, w, d, c, r = 0) {
  runner(x, y, z, w, d, d > w * 2.5 ? 'runner' : 'blueRug', 0xeed7b8, r)
  for (let dir of sides)
    for (let e of [0.09, 0.18]) {
      box(
        gold,
        x + Math.cos(r) * (w / 2 - e) * dir,
        y + 0.044,
        z - Math.sin(r) * (w / 2 - e) * dir,
        e * 0.42,
        0.009,
        d - 0.14,
        r,
      )
      box(
        gold,
        x + Math.sin(r) * (d / 2 - e) * dir,
        y + 0.044,
        z + Math.cos(r) * (d / 2 - e) * dir,
        w - 2 * e,
        0.009,
        e * 0.42,
        r,
      )
    }
}
const hallGlass = art(tex.glass)
function hall() {
  hallLife()
  stop('Great Hall', 0, 0, -15.82, 0, 0.214)
  vestibule()
  box(floor, 0, -0.2, -31, 22, 0.4, 44)
  door(0, 0, -9, 22, 16, 5.6, 0, 0.85)
  rose(0, 11.9, -8.55, 3.04)
  rose(0, 11.9, -9.46, 3.04)
  ring(trim, 0, 11.9, -8.44, 3.04, 0.21)
  plaque('Great Hall', 0, 8.25, -8.54, 0, 4.1)
  box(wall, 0, 8, -53, 22, 16, 0.8)
  box(wood, 0, 16.35, -31, 22, 0.44, 44)
  carpet(0, 0, -30.2, 3, 38, 0x691b26)
  for (let s of sides) {
    if (s < 0) {
      door(-11, 0, -11.85, 5.7, 16, 2.88, PI / 2, 0.76)
      box(wall, -11, 8, -33.85, 0.76, 16, 38.3)
    } else box(wall, 11, 8, -31, 0.76, 16, 44)
    box(wood, s * 10.54, 1.14, -34, 0.25, 2.26, 38)
    for (let i = 1; i < 8; i++) {
      const z = -11.96 - 5.42 * i
      panel(hallGlass, s * 10.56, 8.4, z, 3.86, 10.36, (-s * PI) / 2)
      for (let b of [-1, 1]) column(s * 10.28, 2.22, z + b * 2.31, 8.62, 0.174, trim)
      for (let j = 0; j < 4; j++)
        beam(
          wood,
          [s * 10.12, 11.1 + j * 0.38, z - 2.71],
          [s * (6.28 - j * 0.39), 15.92, z - 2.71],
          0.161,
          0.151,
        )
      arch(s * 10.45, 3.2, z, 4.08, 6.64, 3.89, PI / 2, 0.27, 0.52)
      box(trim, s * 10.31, 5.6, z - 2.71, 0.94, 11.2, 0.76)
      beam(wood, [s * 10.3, 10.7, z - 2.71], [s * 5.1, 15.95, z - 2.71], 0.56, 0.65)
      beam(wood, [s * 10.3, 12.72, z - 2.71], [s * 6.4, 12.72, z - 2.71], 0.52, 0.59)
      beam(wood, [s * 6.65, 12.4, z - 2.71], [s * 6.65, 16, z - 2.71], 0.46, 0.48)
      if (s > 0) box(wood, 0, 15.7, z - 2.71, 22, 0.51, 0.68)
      lamp(s * 9.79, 2.48, z - 2.71, 1.2)
      pool(s * 9, 0, z, 6)
    }
    for (let x of [5.2, 8.3]) windowAt(s * x, 8.3, -52.54, 2.8, 10.6, 0, 2)
    windowAt(s * 7.2, 6.4, -8.54, 2.85, 10.52, 0, 2)
    for (let z of [-18, -31, -47])
      banner(
        s * 9.2,
        8.46,
        z,
        2.55,
        6.64,
        (-s * PI) / 3.4,
        z === -31 ? (s === 1 ? 1 : 2) : s === 1 ? 3 : 0,
      )
  }
  for (let x of [-9, -6, -3, 0, 3, 6, 9]) {
    box(walnut, x, 2.26, -52.3, 2.91, 4.5, 0.24)
    for (let j of [-1, 1]) column(x + 1.38 * j, 0, -52.12, 4.51, 0.107, walnut)
    arch(x, 1.71, -52.01, 2.5, 1.29, 1.36, 0, 0.123, 0.173, walnut)
    if (x !== 0) prop('flame', x, 1.02, -49.82, 0.71)
  }
  for (let x of [-9.63, 9.63]) prop('statue', x, 0, -48.42, 2.78, 0.52 * -Math.sign(x), true)
  rose(0, 11.86, -52.55, 3.5)
  ring(trim, 0, 11.86, -52.5, 3.59, 0.16)
  for (let j = 0; j < 4; j++) {
    let x = [-7.1, -3.46, 3.46, 7.1][j]
    banner(x, 6.25, -51.85, 2.03, 5.35, 0, j)
    soft(walnut, x, 0.86, -31, 1.39, 0.16, 30, 0.047)
    for (let s of sides) box(wood, x + s * 1.04, 0.45, -31, 0.39, 0.12, 30)
    blockAt(x, -31, 2.46, 30)
    contact(x, 0, -31, 3.55, 30)
    for (let i = 0; i < 17; i++) {
      const z = -17 - i * 1.75
      if (i % 2 === 0) {
        box(wood, x, 0.43, z, 0.95, 0.83, 0.18)
        for (let s of sides) box(wood, x + 1.03 * s, 0.2, z, 0.23, 0.48, 0.25)
      }
      for (let s of sides) {
        cyl(gold, x + s * 0.41, 0.965, z, 0.231, 0.04, 0.25, 12)
        cyl(cream, x + s * 0.41, 0.987, z, 0.2, 0.016, 0.196, 12)
        goblet(x + s * 0.34, 0.949, z + 0.41)
      }
      if (i % 3 === 0) {
        candle(x, 0.96, z, true)
        pool(x, 0.94, z, 2.4)
      } else ball(i % 2 ? 0xab4220 : 0xd08129, x, 1.032, z, 0.16, 0.11, 0.22)
    }
  }
  box(wood, 0, 0.86, -49.8, 15, 0.2, 1.35)
  blockAt(0, -50.45, 15, 2.81)
  for (let i = -4; i <= 4; i++) {
    let x = i * 1.7
    box(wood, x, 1.05, -51.1, 1.18, 2.1, 0.23)
    cyl(gold, x, 1.26, -49.8, 0.08, 0.38, 0.16)
    candle(x + 0.54, 1, -49.8)
    box(wood, x, 0.44, -49.8, 0.28, 0.88, 0.79)
  }
  for (let i = 0; i < 137; i++) candle(range(-8.6, 8.6), range(4.6, 11.8), range(-51, -16), i % 3 === 0)
  for (let z of [-18, -29, -40]) {
    ring(gold, 0, 8, z, 2.16, 0.066, 0, PI / 2)
    for (let j = 0; j < 12; j++) {
      let a = (PI * j) / 6,
        x = 2.16 * Math.sin(a),
        Z = z + 2.16 * Math.cos(a)
      if (j % 3 === 0) beam(iron, [x, 8, Z], [0, 14, z], 0.047)
      candle(x, 8, Z)
    }
    cyl(iron, 0, 15, z, 0.08, 2)
  }
}
const books = [0x6b1e1a, 0x363842, 0xab6b33, 0x4b5540, 0x33221b, 0x7c3e25]
// Each volume uses a slightly curved spine with a strip of hand-tooled leather.
// All variants share a single atlas to keep the stacks in one draw call per room.
const bindings = art(
  canvas(1536, 448, (c) => {
    const hues = [
      '#651f19',
      '#283747',
      '#814921',
      '#374833',
      '#492d1d',
      '#873628',
      '#342035',
      '#233838',
      '#57251b',
      '#6b4626',
      '#253443',
      '#473021',
    ]
    for (let k = 0; k < hues.length; k++) {
      c.save()
      c.translate(128 * k, 0)
      c.fillStyle = hues[k]
      c.fillRect(0, 0, 128, 448)
      c.fillStyle = '#1f110f99'
      c.fillRect(5, 88, 118, 98)
      const edge = c.createLinearGradient(0, 0, 128, 0)
      for (const [pos, color] of [
        [0, '#120a06dc'],
        [0.1, '#0002'],
        [0.23, '#ffda962c'],
        [0.43, '#ffe3c80a'],
        [0.81, '#1b0e021f'],
        [1, '#0d0502d6'],
      ])
        edge.addColorStop(pos, color)
      c.fillStyle = edge
      c.fillRect(0, 0, 128, 448)
      for (let p = 0; p < 3900; p++) {
        c.fillStyle = p % 3 ? '#2011051f' : '#fae0ae19'
        c.fillRect((p * 89) % 127, Math.floor(224 + 223 * Math.sin(p * 23.187)), 2, 1.7)
      }
      for (let y of [16, 77, 188, 379, 422]) {
        c.fillStyle = '#1a0f0e98'
        c.fillRect(4, y + 4, 120, 9)
        c.fillStyle = '#af7c41'
        c.fillRect(5, y, 118, 5)
        c.fillStyle = '#ebc781'
        c.fillRect(9, y, 110, 2)
        if (k % 3) c.fillRect(9, y + 10, 110, 1.5)
      }
      c.fillStyle = '#e5c484'
      c.strokeStyle = '#b58446'
      c.textAlign = 'center'
      c.font = 'bold 18px Georgia'
      c.fillText(['LVMEN', 'LVNA', 'SOL', 'AVRVM', 'VITA', 'NOX'][k % 6], 64, 127)
      c.font = '14px Georgia'
      c.fillText(['I', 'II', 'III', 'IV', 'V', 'VI'][k % 6], 64, 160)
      c.lineWidth = 2
      c.strokeRect(14, 95, 100, 79)
      c.translate(64, 282)
      c.scale(0.77, 1.09)
      for (let i = 0; i < (k % 2 ? 8 : 5); i++) {
        c.beginPath()
        c.ellipse(0, 16, 8, 22, 0, 0, 2 * PI)
        c.stroke()
        c.rotate((2 * PI) / (k % 2 ? 8 : 5))
      }
      c.restore()
    }
  }),
  true,
)
const boundVolumes = Array.from({ length: 12 }, (_, k) => {
  const g = new T.PlaneGeometry(1, 1, 5, 1)
  const { position, uv } = g.attributes
  for (let i = 0; i < position.count; i++) {
    const u = position.getX(i)
    position.setZ(i, 0.143 * (1 - 4 * u * u))
    uv.setX(i, (k + 0.016 + 0.968 * uv.getX(i)) / 12)
  }
  g.computeVertexNormals()
  return g
})
function shelf(x, y, z, rot = 0, w = 3.5, h = 4) {
  const put = (m, u, v, t, W, H, D) =>
    box(
      m,
      x + u * Math.cos(rot) + t * Math.sin(rot),
      y + v,
      z - u * Math.sin(rot) + t * Math.cos(rot),
      W,
      H,
      D,
      rot,
    )
  put(dark, 0, h / 2, -0.21, w, h, 0.18)
  for (let s of sides) put(wood, (s * w) / 2, h / 2, 0, 0.15, h, 0.7)
  for (let i = 0; i < h - 0.1; i += 0.67) {
    put(wood, 0, i + 0.1, 0, w, 0.115, 0.74)
    for (let l = -w / 2 + 0.09; l < w / 2 - 0.17;) {
      const W = Math.min(range(0.071, 0.203), w / 2 - l - 0.088),
        u = l + W * 0.5
      const H = range(0.368, 0.538),
        v = 0.163 + i + H / 2
      const k = Math.floor(rand() * 12),
        offset = range(0.014, 0.099)
      put(books[k % 6], u, v, offset, W, H, 0.438)
      add(
        boundVolumes[k],
        bindings,
        x + u * Math.cos(rot) + (offset + 0.221) * Math.sin(rot),
        y + v,
        z - u * Math.sin(rot) + (offset + 0.221) * Math.cos(rot),
        W,
        H,
        W,
        rot,
      )
      l += W + 0.007
    }
  }
  put(wood, 0, h + 0.08, 0, w + 0.25, 0.19, 0.8)
  put(gold, 0, h - 0.03, 0.34, w + 0.22, 0.045, 0.05)
  for (let u of [-1, 1]) {
    put(wood, (u * w) / 2, h / 2, 0.35, 0.23, h, 0.23)
    for (let v of [0.13, h - 0.13]) put(gold, (u * w) / 2, v, 0.35, 0.28, 0.088, 0.28)
  }
  blockAt(x, z, rot ? 0.81 : w, rot ? w : 0.81, y)
}
function table(x, y, z, w, d) {
  contact(x, y, z, w, d)
  soft(walnut, x, y + 0.92, z, w, 0.15, d, 0.044)
  box(wood, x, y + 0.79, z, w - 0.2, 0.16, d - 0.23)
  for (let s of sides)
    for (let a of sides) turned(walnut, x + (w / 2 - 0.16) * s, y, z + (d / 2 - 0.16) * a, 0.86, 0.105)
  blockAt(x, z, w, d, y)
}
function pot(x, y, z) {
  lathe(
    finish('lime', 0xd68c5e, 1.18),
    x,
    y,
    z,
    [
      [0.27, 0],
      [0.324, 0.015],
      [0.346, 0.044],
      [0.346, 0.096],
      [0.331, 0.114],
      [0.414, 0.179],
      [0.486, 0.284],
      [0.51, 0.403],
      [0.485, 0.512],
      [0.442, 0.605],
      [0.44, 0.634],
      [0.486, 0.649],
      [0.491, 0.684],
      [0.482, 0.718],
      [0.447, 0.739],
      [0.407, 0.737],
      [0.414, 0.67],
    ],
    1,
    1,
    30,
  )
  cyl(dark, x, y + 0.692, z, 0.416, 0.027, 0.416, 28)
  for (let h of [0.319, 0.433, 0.474])
    cyl(
      h === 0.433 ? 0x3c585a : brass,
      x,
      y + h,
      z,
      h === 0.474 ? 0.504 : 0.514,
      h === 0.433 ? 0.069 : 0.014,
      undefined,
      28,
    )
  prop('fern', x, y + 0.681, z, range(0.83, 1.36), rand() * 6.2)
}
function brew(x, y, z) {
  cauldron(x, y, z)
  cyl(bright(0x71e6ab), x, y + 0.754, z, 0.42, 0.012)
  glow(x, y + 0.84, z, 1.46, 0x53ffae, 0.54)
  for (let k = 0; k < 6; k++)
    ball(
      bright(0x9cfbd9),
      x + range(-0.25, 0.25),
      y + range(0.8, 1.53),
      z + range(-0.25, 0.25),
      range(0.02, 0.05),
    )
}
function orrery(x, y, z) {
  cyl(wood, x, y + 0.58, z, 0.5, 1.16, 0.31)
  cyl(gold, x, y + 1.2, z, 1.32, 0.1)
  ball(bright(0xffc56a), x, y + 2.29, z, 0.46)
  glow(x, y + 2.29, z, 3.3)
  for (let k = 0; k < 5; k++) {
    ring(gold, x, y + 2.29, z, 1.1 + k * 0.168, 0.025, k * 0.8, k * 0.55)
    ball(
      [0x397790, 0x894938, 0xc3945c][k % 3],
      x + Math.cos(k * 0.8) * (1.1 + k * 0.168),
      y + 2.29,
      z - Math.sin(k * 0.8) * (1.1 + k * 0.168),
      0.15,
    )
  }
  blockAt(x, z, 3, 3, y)
}
function room(name, kind, x, y, z, w, d, s, k) {
  group(['room', x, y, z].join(':'))
  stop(
    name,
    x,
    y,
    z + s * (d / 2 - 1.48),
    s === 1 ? 0 : PI,
    0.045,
    y < 0 ? 'Dungeons' : y > 0 ? 'Upper Floor' : 'Ground Floor',
  )
  if (kind === 'clock' || kind === 'armour' || kind === 'gears') {
    clockGallery(x, y, z, kind === 'gears')
    return
  }
  if (kind === 'common') {
    lounge(x, y, z, k, s, shelf)
    return
  }
  chamber(name, kind, x, y, z, w, s, k)
  if (kind === 'cellar') {
    for (let a of sides)
      for (let j = 0; j < 5; j++) {
        const X = x + a * 3.74,
          Z = z - 4.88 + 2.5 * j
        for (let l = 0; l < 2; l++) {
          const H = y + 0.05 + l * 1.98
          lathe(
            walnut,
            X,
            H,
            Z,
            [
              [0.71, 0],
              [0.88, 0.46],
              [0.93, 1.02],
              [0.86, 1.58],
              [0.716, 1.92],
            ],
            1,
            1,
            22,
          )
          for (let h of [0.11, 0.63, 1.36, 1.8])
            cyl(iron, X, H + h, Z, h < 0.2 || h > 1.7 ? 0.78 : 0.942, 0.099, undefined, 24)
          cyl(wood, X, H + 1.921, Z, 0.714, 0.031, undefined, 22)
        }
        blockAt(X, Z, 1.96, 1.96, y)
      }
    return
  }
  if (kind === 'music' || kind === 'trophy') return
  roomLife(name, kind, x, y, z, w, s, k, pot, shelf)
  const Z = z - s * (d / 2 - 0.48),
    clr = houses[k % 4]
  if (kind === 'plants')
    for (let j of [-1, 0, 1]) {
      box(wood, x, y + 6.48, z + j * 4.8, w, 0.36, 0.32)
      for (let a of sides)
        beam(
          wood,
          [x + a * (w * 0.5 - 0.33), y + 4.52, z + j * 4.8],
          [x + a * (w * 0.5 - 2.4), y + 6.51, z + j * 4.8],
          0.24,
        )
    }
  if (kind !== 'plants') {
    for (let j of [-1, 1]) {
      const sideDoor = name === 'Transfiguration' && j === 1
      const X = x + j * (w / 2 - 0.36)
      const span = sideDoor ? (d - 0.55 - 4.14) / 2 : d - 0.55
      for (const edge of sideDoor ? sides : [0]) {
        const Z = z + (edge * (span + 4.14)) / 2
        box(wood, X, y + 0.64, Z, 0.14, 1.28, span)
        box(wood, X, y + 1.34, Z, 0.28, 0.13, span)
      }
    }
  }
  if (kind === 'library') {
    rose(x, y + 3.85, Z + s * 0.06, 2.18, s === 1 ? 0 : PI)
    ring(gold, x, y + 3.85, Z + s * 0.09, 2.26, 0.082)
    for (let j of [-1, 1]) {
      if (name !== 'Study Hall') lamp(x + j * 1.85, y + 2.7, z - s * 1.85, 1.06)
      if (name !== 'Study Hall') box(wood, x + j * 1.85, y + 2.6, z - s * 1.85, 0.56, 0.17, 0.54)
    }
  }
  if (kind === 'library' || kind === 'office') {
    ring(gold, x, y + 4.45, z, 1.42, 0.05, 0, PI / 2)
    for (let j = 0; j < 10; j++) {
      const a = (PI * j) / 5,
        X = x + Math.cos(a) * 1.42,
        U = z + Math.sin(a) * 1.42
      candle(X, y + 4.45, U, true)
      if (j % 2 === 0) beam(iron, [X, y + 4.45, U], [x, y + 6.44, z], 0.037)
    }
  }
  for (let a of sides) {
    if (y >= 0)
      windowAt(x + w * 0.28 * a, y + 3.45, Z, 2.47, 5, s === 1 ? 0 : PI, kind === 'plants' ? 3 : 2)
    else {
      arch(x + w * 0.3 * a, y, Z, 2.4, 2.97, 1.66, 0, 0.29, 0.4, stone)
      lamp(x + w * 0.3 * a, y + 1.8, Z + s * 0.45)
    }
    const wallLightZ = name === 'Transfiguration' && a > 0 ? z - 2.38 : z
    lamp(x + a * (w / 2 - 0.77), y + 2.4, wallLightZ)
    pool(x + a * (w / 2 - 1), y, z, 5)
  }
  if (!['plants', 'bath', 'brew', 'kitchen'].includes(kind)) carpet(x, y, z, w * 0.56, d * 0.78, clr)
  if (kind === 'library' || kind === 'office') {
    for (let a of sides)
      for (let i = -1; i <= 1; i++) shelf(x + a * (w / 2 - 0.72), y, z + i * 3.73, (-a * PI) / 2)
    if (kind === 'library' && name !== 'Study Hall')
      for (let a of sides) for (let i of [-1, 1]) shelf(x + a * w * 0.24, y, z + i * 2.36, 0, w * 0.28)
    if (name === 'Study Hall') {
      for (let a of sides)
        for (let b of [-1, 0, 1]) {
          const X = x + a * 3,
            U = z + b * 3.26
          table(X, y, U, 2.83, 1.48)
          prop('flame', X + a * 0.92, y + 1, U, 0.571)
          glow(X + a * 0.92, y + 1.49, U, 1.42)
          for (let j of [-1, 1]) {
            soft(cream, X + j * 0.195, y + 1.065, U, 0.39, 0.105, 0.562, 0.033, 0, 0, j * 0.12)
            turned(walnut, X + j * 0.654, y, U - 1.09, 0.62, 0.251)
          }
          for (let j = 0; j < 4; j++)
            box(books[j], X - a * 0.99, y + 1.05 + j * 0.106, U, 0.479, 0.101, 0.32, j * 0.11)
        }
      prop('clock', x, y, Z + s * 0.63, 3, s === 1 ? PI : 0, true)
    } else if (kind === 'office') {
      orrery(x, y, z - s * 3.7)
      table(x, y, z + s, 4, 1.58)
      lamp(x + 1.38, y + 1, z + s)
    } else {
      table(x, y, z, 2.15, 1.4)
      candle(x - 0.71, y + 1, z, true)
      box(cream, x, y + 1.08, z, 0.77, 0.15, 0.55, 0.3)
    }
  } else if (kind === 'beds' || kind === 'hospital') {
    for (let a of sides)
      for (let i = -1; i <= 1; i++) {
        const X = x + a * w * 0.29,
          U = z + i * 4
        box(wood, X, y + 0.39, U, 3, 0.65, 1.87)
        soft(cream, X, y + 0.81, U, 2.94, 0.27, 1.8, 0.116)
        box(kind === 'beds' ? clr : 0xcedeeb, X - a * 0.4, y + 0.98, U, 2.19, 0.14, 1.81)
        ball(0xffe7d2, X + a * 1.03, y + 1, U, 0.45, 0.18, 0.71)
        if (kind === 'beds') {
          for (let e of sides)
            for (let j of sides) cyl(wood, X + 1.45 * e, y + 1.62, U + 0.92 * j, 0.067, 3.24)
          soft(finish('velvet', clr, 1), X, y + 3.24, U, 3.24, 0.33, 2.1, 0.076)
          box(clr, X + a * 1.48, y + 1.9, U, 0.12, 2.26, 1.83)
        }
        blockAt(X, U, 3, 1.91, y)
        contact(X, y, U, 3.2, 2.3)
      }
  } else if (kind === 'bath') {
    box(0x297987, x, y + 0.38, z, 6, 0.76, 7)
    blockAt(x, z, 6.6, 7.6, y)
    for (let a of sides) {
      box(trim, x + a * 3.15, y + 0.44, z, 0.32, 0.88, 7.55)
      box(trim, x, y + 0.44, z + 3.6 * a, 6.5, 0.88, 0.3)
      pot(x + 4 * a, y, Z + s)
    }
  } else if (kind === 'stars') {
    orrery(x, y, z)
    for (let a of sides) orrery(x + a * 4, y, Z + s * 2)
  } else {
    for (let a of sides)
      for (let i = -1; i <= 1; i++) {
        const X = x + a * w * 0.235,
          U = z + i * 3.28
        if (name === 'Transfiguration' && i === 0 && a === 1) continue
        table(X, y, U, 3.26, 1.41)
        if (kind === 'plants') {
          pot(X - 0.81, y + 1, U)
          pot(X + 0.81, y + 1, U)
        } else if (kind === 'kitchen') {
          for (let q of [-1, 0, 1]) {
            cyl(brass, X + q, y + 1.035, U, 0.418, 0.09, 0.44, 20)
            for (let i = 0; i < 7; i++)
              ball(
                q === 0 ? 0xc78939 : i % 2 ? 0xa6361e : 0x789641,
                X + q + range(-0.239, 0.239),
                y + 1.195 + rand() * 0.11,
                U + range(-0.229, 0.229),
                0.156,
                0.132,
                q === 0 ? 0.261 : 0.148,
              )
          }
        } else if (kind === 'brew') {
          brew(X, y + 1, U)
          const journal = art(
            canvas(256, 192, (c) => {
              c.fillStyle = '#e6cea1'
              c.fillRect(0, 0, 256, 192)
              c.fillStyle = '#68461f'
              c.font = 'italic 20px Garamond'
              c.fillText('Notes', 16, 30)
              for (let n = 0; n < 8; n++)
                for (let w = 0; w < 11; w++)
                  c.fillRect(15 + w * 19, 47 + n * 16 + rand() * 3, range(6, 18), 2)
            }),
            true,
          )
          panel(journal, X - 0.971, y + 1.018, U, 0.796, 0.542, 0.185, 1, -PI / 2)
          cyl(brass, X - 0.971, y + 1.064, U - 0.346, 0.06, 0.128)
          beam(cream, [X - 0.971, y + 1.103, U - 0.346], [X - 1.23, y + 1.573, U - 0.39], 0.028)
          for (let j = 0; j < 4; j++) {
            let m = [0x4e9191, 0x742943, 0xab7634, 0x487343][j],
              b = X + 0.87 + rand() * 0.53,
              c = U + range(-0.53, 0.53)
            ball(m, b, y + 1.16, c, 0.128, 0.18, 0.128)
            cyl(m, b, y + 1.38, c, 0.062, 0.18)
            cyl(brass, b, y + 1.425, c, 0.072, 0.029)
            cyl(wood, b, y + 1.481, c, 0.046, 0.059)
            box(0xe6c394, b, y + 1.161, c + s * 0.122, 0.121, 0.107, 0.012)
          }
        } else {
          for (let j of sides) {
            soft(0x623225, X + j * 0.69, y + 1.048, U, 0.724, 0.093, 0.538, 0.031, 0.13)
            for (let side of [-1, 1])
              soft(
                cream,
                X + j * 0.69 + side * 0.159,
                y + 1.129,
                U,
                0.332,
                0.058,
                0.514,
                0.023,
                0.13,
                0,
                side * 0.11,
              )
            cyl(iron, X + j * 0.94, y + 1.126, U + 0.41, 0.063, 0.227, 0.081)
            beam(cream, [X + j * 0.94, y + 1.181, U + 0.41], [X + j * 1.16, y + 1.569, U + 0.41], 0.029)
            cyl(wood, X + j * 0.69, y + 0.31, U + s * 0.94, 0.24, 0.62, 0.34)
          }
          candle(X, y + 1, U, true)
        }
      }
    if (kind === 'plants') for (let i = -2; i <= 2; i++) pot(x + 2 * i, y, Z + s)
    else if (kind === 'kitchen') {
      for (let l = 0; l < 3; l++) {
        box(walnut, x, y + 1.4 + l * 0.9, Z + s * 0.24, 6.6, 0.114, 0.57)
        for (let i = -4; i <= 4; i++)
          cyl(brass, x + 0.68 * i, y + 1.63 + l * 0.9, Z + s * 0.49, 0.24, 0.32, 0.21, 16)
      }
    } else chalkboard(name, x, y, Z, s)
  }
}
const plans = [
  [
    [
      ['Potions', 'brew'],
      ['Potions Stores', 'brew'],
      ['Slytherin', 'common', 1],
      ['Dormitory · Slytherin', 'beds', 1],
      ['Underground Archive', 'library'],
    ],
    [
      ['Kitchen Pantry', 'kitchen'],
      ['Storeroom', 'kitchen'],
      ['Hufflepuff', 'common', 3],
      ['Dormitory · Hufflepuff', 'beds', 3],
      ['Wine Cellar', 'cellar'],
    ],
  ],
  [
    [
      ['Armour Gallery', 'armour'],
      ['Clock Tower', 'clock'],
      ['Founders’ Archive', 'office'],
      ['Charms', 'class'],
      ['Staffroom', 'office'],
    ],
    [
      ['Arithmancy', 'stars'],
      ['Transfiguration', 'class'],
      ['Defence Against the Dark Arts', 'class'],
      ['History of Magic', 'class'],
      ['Muggle Studies', 'class'],
    ],
  ],
  [
    [
      ['Headmaster’s Office', 'office'],
      ['Clock Mechanism', 'gears'],
      ['Study Hall', 'library', 0],
      ['Trophy Room', 'trophy', 0],
      ['Hospital Wing', 'hospital'],
    ],
    [
      ['Divination', 'stars'],
      ['Ancient Runes', 'class'],
      ['Music Room', 'music', 2],
      ['Reading Room', 'library', 2],
      ['Prefects’ Bathroom', 'bath'],
    ],
  ],
]
function staircase(a) {
  for (let level of [-1, 0]) {
    const y = level * 7
    box(floor, a * 21, y + 3.34, -11.5, 10, 0.32, 5)
    for (let j of [0, 1]) {
      const x = a * (j === 0 ? 18.64 : 23.36),
        dir = j === 0 ? 1 : -1
      steps.push({ x, y: y + 3.5 * j, dir })
      staircaseTrim(a, y, j, x)
      for (let i = 0; i < 22; i++) {
        const z = j === 0 ? 1.75 - 0.5 * i : -8.75 + 0.5 * i,
          H = y + j * 3.5 + (3.5 * (i + 1)) / 22
        box(trim, x, H - 0.17, z, 4.65, 0.34, 0.51)
        box(finish('velvet', 0xa1382c, 1.4), x, H - 0.054, z, 2.52, 0.139, 0.529)
        box(walnut, x, H - 0.026, z + 0.24 * dir, 4.42, 0.054, 0.064)
        if (i % 2 === 0) box(wood, x + (j === 0 ? 1 : -1) * a * 2.22, H + 0.43, z, 0.12, 0.91, 0.12)
      }
      const X = a * (21 - dir * 0.12)
      beam(wood, [X, y + 0.98 + 7 * j, 2], [X, y + 4.48, -9], 0.16)
    }
    if (a === 1) windowAt(a * 21, y + 6.3, -13.58, 3.24, 5.4, 0, 2)
    for (let side of sides) {
      lamp(a * 21 + side * 3.68, y + 4.98, -13.24)
      pool(a * 21 + side * 3.5, y + 3.5, -12, 5)
    }
  }
}
function wing(a) {
  group('wing' + a)
  // Perimeter and foundations
  for (let x of [16, 54]) {
    if (x === 16) {
      door(a * 16, 0, 5, 6, 7, 4, PI / 2)
      if (a < 0) {
        box(wall, -16, 1.75, -6, 0.7, 3.5, 16)
        door(-16, 3.5, -11.85, 4.3, 3.5, 2.44, PI / 2, 0.7)
        box(wall, -16, 5.25, -3.85, 0.7, 3.5, 11.7)
      } else box(wall, 16, 3.5, -6, 0.7, 7, 16)
      box(wall, 16 * a, 3.5, 16, 0.7, 7, 16)
      box(wall, 16 * a, 10.5, 5, 0.7, 7, 38)
      if (a < 0) box(wall, -16, -3.5, 5, 0.7, 7, 38)
      else {
        box(wall, 16, -3.5, -6, 0.7, 7, 16)
        box(wall, 16, -3.5, 16, 0.7, 7, 16)
        door(16, -7, 5, 6, 7, 3.36, PI / 2, 0.7)
      }
    } else {
      for (let y of [-3.5, 10.5]) box(wall, x * a, y, 5, 0.7, 7, 38)
      door(x * a, 0, 5, 6, 7, 3.92, PI / 2, 0.7)
      door(x * a, 0, -6, 16, 7, 3.65, PI / 2, 0.7)
      box(wall, x * a, 3.5, 16, 0.7, 7, 16)
      plaque(
        a > 0 ? 'Transfiguration Courtyard' : 'Wooden Bridge',
        53.57 * a,
        6.02,
        5,
        (-a * PI) / 2,
        4.57,
      )
    }
  }
  for (let z of [-14, 24]) {
    if (a === 1 || z === 24) box(wall, a * 35, 3.5, z, 38.1, 21, 0.7)
    else {
      box(wall, -40, 3.5, z, 28, 21, 0.7)
      for (let i = 0; i < 6; i++) {
        const h = -7 + i * 3.5
        if (i === 1 || i === 3) door(-21, h, z, 10, 3.5, 2.35, 0, 0.7)
        else box(wall, -21, h + 1.75, z, 10, 3.5, 0.7)
      }
    }
  }
  box(wall, a * 26, 3.5, -6, 0.56, 21, 16)
  if (a === -1) {
    door(-40, 0, -6, 16, 7, 3.98, PI / 2, 0.56)
    for (let y of [-3.5, 10.5]) box(wall, -40, y, -6, 0.56, 7, 16)
  } else box(wall, 40, 3.5, -6, 0.56, 21, 16)
  for (let x of [28 + 2 / 3, 41 + 1 / 3]) box(wall, x * a, 3.5, 16, 0.56, 21, 16)
  box(stone, a * 35, -10.4, 5, 38, 6.8, 38)
  staircase(a)
  for (let j of [0, 1]) {
    plaque(j === 0 ? 'Upper Floor' : 'Dungeons', a * (18.64 + j * 4.72), 4.9, 1.75, 0, 3.52)
    box(wood, a * (18.64 + j * 4.72), 4.9, 1.68, 3.65, 0.69, 0.11)
    for (let dir of sides) box(iron, a * (18.64 + j * 4.72) + dir * 1.43, 5.92, 1.68, 0.04, 1.75, 0.04)
  }
  for (let y of [-7, 0, 7, 14]) {
    if (y === 14 || y === -7) box(floor, a * 35, y - 0.17, 5, 38, 0.34, 38)
    else {
      box(floor, a * 35, y - 0.17, 13, 38, 0.34, 22)
      box(floor, a * 40, y - 0.17, -6, 28, 0.34, 16)
    }
    if (y === 14) continue
    if (y === 7) box(floor, a * 18.6, y - 0.17, -3.5, 5, 0.34, 11)
    if (y === -7) box(stone, a * 23.42, y + 1.4, -3.5, 4.83, 2.8, 11)
    corridor(a, y)
    const deck = plans[1 + y / 7][a === 1 ? 1 : 0]
    stop(
      (a === 1 ? 'East Wing' : 'West Wing') +
        ' · ' +
        (y < 0 ? 'Dungeons' : y > 0 ? 'Upper Floor' : 'Ground Floor'),
      a * 18.6,
      y,
      5,
      (-a * PI) / 2,
      0,
      'Galleries',
    )
    for (let i = 0; i < 5; i++) {
      const s = i < 2 ? 1 : -1,
        w = i < 2 ? 14 : 38 / 3,
        x = a * (i < 2 ? 33 + i * 14 : 16 + (i - 1.5) * w),
        z = s === 1 ? 2 : 8,
        [name, kind, k] = deck[i]
      if (kind === 'common') {
        for (let a of sides) box(wall, x + (a * (w + 3.39)) / 4, y + 3.5, z, (w - 3.39) / 2, 7, 0.56)
        box(wall, x, y + 5.81, z, 3.4, 2.38, 0.56)
      } else door(x, y, z, w, 7, 3.35)
      if (kind !== 'common' && name !== 'Kitchens')
        plaque(name, x, y + 5.1, z + s * 0.37, s === 1 ? 0 : PI, 4.36)
      for (let e of sides) {
        lamp(x + e * 2.48, y + 1.78, z + s * 0.65, 0.9)
        pool(x + e * 2.48, y, z + s, 4)
      }
      room(name, kind, x, y, z - 8 * s, w, 16, s, k ?? (i + 1) % 4)
      group('wing' + a)
    }
    nave(a, y)
    if (y !== 0) windowAt(a * 53.6, y + 3.56, 5, 2.94, 5.22, (-a * PI) / 2, 2)
    banner(a * 16.48, y + 3.37, -5, 2, 4.42, PI / 2)
    if (y === 7 && a === 1) {
      plaque('Astronomy Tower', 53.48, 11.84, 5, -PI / 2, 3.85)
      for (let z of [3.07, 6.93]) lamp(53.11, 8.48, z)
    }
    if (y === 0) plaque(a === 1 ? 'East Wing' : 'West Wing', a * 15.6, 5.98, 5, (-a * PI) / 2, 3.32)
  }
}
export function interior() {
  hall()
  wing(-1)
  wing(1)
  towerShell(room)
  campusRooms(shelf, table, candle, roomLife)
  room('Herbology Greenhouse', 'plants', 69, 0, -19, 16, 16, 1, 3)
}
