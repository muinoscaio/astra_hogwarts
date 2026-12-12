import { T, canvas, art, add, PI, V, panel, range, rand } from './world.js'
import { finish } from './craft.js'
const tau = PI * 2
const greens = ['#37462c', '#556739', '#849151', '#9fa258', '#b3b96e']
const rust = ['#753923', '#a75221', '#ce6921', '#ed992c', '#ffc658']
const dark = ['#263b30', '#304e36', '#476344', '#546f41', '#738558']
function leaves(c, x, y, r, pal, n) {
  for (let i = 0; i < n; i++) {
    const a = rand() * tau,
      d = r * Math.sqrt(rand()),
      dx = Math.cos(a) * d,
      dy = Math.sin(a) * d
    const w = range(0.108, 0.256) * r
    c.fillStyle = pal[Math.max(0, Math.min(4, Math.floor(2.52 - dy / r + range(-2.12, 1.72))))]
    c.beginPath()
    c.ellipse(x + dx, y + dy, w, w * 0.53, a + range(-0.84, 0.84), 0, tau)
    c.fill()
  }
}
function bark(c, x, y, l, a, w) {
  const X = x + Math.sin(a) * l,
    Y = y - Math.cos(a) * l
  c.beginPath()
  c.moveTo(x, y)
  c.quadraticCurveTo(x + Math.sin(a + 0.14) * l * 0.43, y - Math.cos(a + 0.14) * l * 0.44, X, Y)
  c.lineWidth = w
  c.lineCap = 'round'
  c.strokeStyle = '#3d3025'
  c.stroke()
  return [X, Y]
}
function card(pal, whole) {
  const mat = art(
    canvas(whole ? 768 : 384, whole ? 896 : 384, (c) => {
      function branch(x, y, a, len, w, depth) {
        const [X, Y] = bark(c, x, y, len, a, w)
        if (depth === 0) {
          leaves(c, X, Y, whole ? 42 : 25, pal, 68)
          return
        }
        for (let i = -1; i <= 1; i++) {
          const rot = a * 0.78 + i * range(0.39, 0.96) + range(-0.22, 0.22)
          branch(X, Y, rot, len * range(0.55, 0.8), w * 0.576, depth - 1)
        }
      }
      if (whole) {
        const x = range(347, 419)
        bark(c, 384, 895, 266, Math.atan((x - 384) / 266), 24)
        for (let j = 0; j < 9; j++)
          branch(x, 646 + range(-22, 55), (j - 4) * 0.281, range(124, 161), range(8, 16), 3)
      } else {
        for (let i = -1; i <= 1; i++) branch(192, 285, i * 0.94, 65, 3.1, 3)
        leaves(c, 192, 209, 63, pal, 156)
      }
    }),
    true,
  )
  mat.emissiveMap = mat.map
  mat.emissive.set(whole ? 0x0a0e14 : 0x14202d)
  mat.alphaTest = 0.49
  mat.color.set(whole ? 0x546778 : 0xadbaad)
  return mat
}
const leafCards = [card(greens, false), card(rust, false), card(dark, false)]
const far = [card(greens, true), card(dark, true), card(rust, true), card(dark, true)]
const trunk = finish('woodgrain', 0x604333, 1.27)
function limb(a, b, r, f) {
  const direction = b.clone().sub(a),
    mid = a.clone().lerp(b, 0.5)
  const orientation = new T.Quaternion().setFromUnitVectors(
    new V(0, 1, 0),
    direction.clone().normalize(),
  )
  add(
    new T.CylinderGeometry(r * f, r, direction.length() + r * 0.38, 7),
    trunk,
    mid.x,
    mid.y,
    mid.z,
    1,
    1,
    1,
    orientation,
  )
}
export function tree(x, y, z, h, kind = 0, detailed = true) {
  const base = new V(x, y - 0.16, z),
    tilt = range(-0.04, 0.04)
  const root = base.clone().add(new V(h * tilt, h * 0.312, h * tilt * 0.5))
  limb(base, root, h * 0.047, 0.71)
  if (detailed)
    for (let j = 0; j < 6; j++)
      limb(
        base.clone().add(new V(Math.sin(j * 1.04) * h * 0.109, 0, Math.cos(j * 1.04) * h * 0.109)),
        base.clone().add(new V(0, h * 0.135, 0)),
        h * 0.014,
        2.04,
      )
  for (let i = 0; i < (detailed ? 11 : 7); i++) {
    const a = i * 2.399 + tilt * 7,
      r = h * range(0.16, 0.33),
      k = i % 3 === 0
    const end = new V(
      x + Math.cos(a) * r * (k ? 0.48 : 1),
      y + h * range(k ? 0.81 : 0.51, k ? 0.93 : 0.78),
      z + Math.sin(a) * r * (k ? 0.48 : 1),
    )
    const joint = root.clone().lerp(end, 0.46)
    joint.x += h * 0.048 * Math.cos(a + 1)
    joint.y -= h * 0.05
    limb(root, joint, h * 0.023, 0.73)
    limb(joint, end, h * 0.016, 0.31)
    for (let j = 0; j < (detailed ? 6 : 3); j++) {
      const b = a + j * 2.39,
        extent = h * range(0.062, 0.151)
      const tip = end
        .clone()
        .add(new V(Math.sin(b) * extent, range(-0.04, 0.14) * h, Math.cos(b) * extent))
      limb(end, tip, h * 0.006, 0.16)
      for (let n = 0; n < (detailed ? 4 : 3); n++) {
        const u = range(0.27, 0.47) * h
        panel(
          leafCards[kind],
          tip.x,
          tip.y,
          tip.z,
          u,
          u,
          b + 1.39 * n,
          range(0.78, 1.24),
          range(-1.47, 1.47),
        )
      }
    }
  }
}
export function distant(x, y, z, h, i) {
  const mat = far[i % 4],
    width = h * range(0.73, 1.16)
  for (let n = 0; n < 2; n++) panel(mat, x, y + h * 0.48, z, width, h, i + PI * 0.5 * n, range(0.62, 1))
  // The third layer keeps the crown visible when flying overhead.
  panel(
    leafCards[i % 4 === 2 ? 1 : 2],
    x,
    y + h * 0.692,
    z,
    width * 0.81,
    width * 0.81,
    i,
    0.96,
    -PI / 2,
  )
}
