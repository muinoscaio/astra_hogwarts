import {
  currentArea,
  visibleAreas,
  T,
  V,
  scene,
  frames,
  PI,
  texture,
  canvas,
  art,
  add,
  box,
  ball,
  cyl,
  beam,
  ring,
  panel,
  glow,
  blockAt,
  contact,
  stone,
  wall,
  trim,
  wood,
  dark,
  gold,
  iron,
  bright,
  range,
} from './world.js'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import objects from '../assets/decor/objects.json'
import urls from './textures.js'
export const S = [-1, 1],
  tex = Object.fromEntries(Object.entries(urls).map(([k, s]) => [k, texture(s)]))
const materials = new Map()
export function finish(name, col = 0xffffff, scale = 0, shine = 0x141211) {
  const key = [name, col, scale, shine].join()
  if (!materials.has(key)) {
    const m = new T.MeshPhongMaterial({
      map: tex[name],
      color: col,
      side: T.DoubleSide,
      vertexColors: true,
      specular: shine,
      shininess: 23,
    })
    m.unit = scale
    materials.set(key, m)
  }
  return materials.get(key)
}
export const walnut = finish('woodgrain', 0xbd8756, 1.8),
  oak = finish('woodgrain', 0xffdc90, 2.5),
  plaster = finish('lime', 0xffe6c0, 3),
  parquet = finish('parquet', 0xffe2bd, 4),
  marble = finish('marble', 0xe4ebff, 3.9),
  brass = new T.MeshPhongMaterial({
    color: 0xb68140,
    specular: 0xffdf93,
    shininess: 28,
    vertexColors: true,
    side: T.DoubleSide,
  })
const parsed = {},
  furnishings = []
const unpack = (src, A) => new A(Uint8Array.from(atob(src), (c) => c.charCodeAt(0)).buffer)
export function prop(id, x, y, z, height, a = 0, collision = false) {
  if (!parsed[id]) {
    const { size, parts } = objects[id],
      root = new T.Group()
    for (const { p, n, u, i, tag } of parts) {
      const g = new T.BufferGeometry()
      const pos = Float32Array.from(
        unpack(p, Uint16Array),
        (v, k) => (v / 65535 - (k % 3 === 1 ? 0 : 0.5)) * size[k % 3],
      )
      g.setAttribute('position', new T.BufferAttribute(pos, 3))
      g.setAttribute('normal', new T.BufferAttribute(unpack(n, Int8Array), 3, true))
      g.setAttribute(
        'uv',
        new T.BufferAttribute(
          Float32Array.from(unpack(u, Int32Array), (v) => v / 32768),
          2,
        ),
      )
      g.setIndex(new T.BufferAttribute(unpack(i, Uint16Array), 1))
      tex[tag].flipY = false
      let m = new T.MeshPhongMaterial({
        map: tex[tag],
        side: T.DoubleSide,
        alphaTest: id === 'fern' ? 0.5 : 0,
        specular: 0x332a22,
        shininess: 21,
      })
      if (tag.endsWith('_flame')) m = new T.MeshBasicMaterial({ color: 0xffd37f })
      const mesh = new T.Mesh(g, m)
      mesh.receiveShadow = true
      root.add(mesh)
    }
    parsed[id] = root
  }
  const root = parsed[id].clone()
  root.rotation.y = a
  root.position.set(x, y, z)
  const [W, H, D] = objects[id].size,
    r = height / H
  root.scale.setScalar(r)
  if (collision)
    blockAt(
      x,
      z,
      r * (Math.abs(Math.cos(a)) * W + Math.abs(Math.sin(a)) * D),
      r * (Math.abs(Math.sin(a)) * W + Math.abs(Math.cos(a)) * D),
      y,
      height,
    )
  if (id !== 'fern') contact(x, y, z, W * r * 1.25, D * r * 1.22)
  scene.add(root)
  root.userData.region = currentArea()
  furnishings.push(root)
  return root
}
frames.push((t, c) => {
  const p = c.position
  for (const m of furnishings)
    m.visible =
      visibleAreas.has(m.userData.region) &&
      Math.abs(m.position.y - p.y) < 6.25 &&
      m.position.distanceToSquared(p) < (m.position.z > -9 && Math.abs(m.position.x) < 16 ? 2200 : 460)
})
const rounded = new Map()
export function soft(m, x, y, z, w, h, d, r, a = 0, rx = 0, rz = 0) {
  const key = [w, h, d, r].join()
  if (!rounded.has(key)) rounded.set(key, new RoundedBoxGeometry(w, h, d, 2, r))
  add(rounded.get(key), m, x, y, z, 1, 1, 1, a, 1, rx, rz)
}
export function lathe(m, x, y, z, profile, r = 1, h = 1, n = 16) {
  let g = new T.LatheGeometry(
    profile.map(([a, b]) => new T.Vector2(a * r, b * h)),
    n,
  )
  add(g, m, x, y, z)
}
export function tube(m, points, r, n = 12, sides = 6) {
  const path = new T.CatmullRomCurve3(points.map((p) => new V(...p)))
  add(new T.TubeGeometry(path, n, r, sides), m, 0, 0, 0)
}
export function column(x, y, z, h, r, m = trim) {
  const f = Math.min(0.42, h * 0.18)
  lathe(
    m,
    x,
    y,
    z,
    [
      [1.68, 0],
      [1.68, 0.11],
      [1.48, 0.15],
      [1.38, 0.27],
      [1.1, 0.37],
      [1, 0.42],
      [1, h - f],
      [1.19, h - f + 0.05],
      [1.22, h - f + 0.1],
      [1.1, h - f + 0.13],
      [1.58, h - 0.1],
      [1.7, h - 0.08],
      [1.7, h],
    ],
    r,
    1,
    12,
  )
  for (let i = 0; i < 6; i++)
    cyl(
      m,
      x + Math.sin((i * PI) / 3) * r,
      y + h * 0.5,
      z + Math.cos((i * PI) / 3) * r,
      0.23 * r,
      h - 2 * f,
      undefined,
      7,
    )
  for (let b of [0.31, h - 0.28]) cyl(brass, x, y + b, z, 1.38 * r, 0.044, undefined, 12)
}
export function turned(m, x, y, z, h = 0.85, r = 0.1) {
  lathe(
    m,
    x,
    y,
    z,
    [
      [1, 0],
      [1, 0.1],
      [0.66, 0.12],
      [0.62, 0.17],
      [0.86, 0.22],
      [0.77, 0.3],
      [0.38, 0.5],
      [0.37, 0.6],
      [0.62, 0.67],
      [0.71, 0.74],
      [0.48, 0.8],
      [0.52, 0.85],
      [0.9, 0.9],
      [0.9, 1],
    ],
    r,
    h,
    9,
  )
}
export function vault(x, y, z, w, d, base, arch, m = plaster, border = trim) {
  const N = 14,
    g = new T.PlaneGeometry(1, 1, N, N),
    p = g.attributes.position
  const pt = (a, b) => [
    x + a * w * 0.5,
    y + base + arch * Math.sqrt(Math.max(0, 1 - Math.min(a * a, b * b))),
    z + b * d * 0.5,
  ]
  for (let i = 0; i < p.count; i++) {
    const a = Math.sin(p.getX(i) * PI),
      b = Math.sin(p.getY(i) * PI)
    p.setXYZ(i, ...pt(a, b))
  }
  g.computeVertexNormals()
  add(g, m, 0, 0, 0)
  for (let s of S) {
    const diag = [],
      end = []
    for (let i = 0; i <= 16; i++) {
      const t = Math.sin(PI * (i / 16 - 0.5))
      diag.push(pt(t, s * t))
      end.push(pt(s, t))
    }
    tube(border, diag, 0.094, 22)
    tube(border, end, 0.132, 22)
  }
  cyl(border, x, y + base + arch - 0.082, z, 0.323, 0.16, 0.39, 10)
  ball(brass, x, y + base + arch - 0.174, z, 0.145, 0.124, 0.145)
}
export function runner(x, y, z, w, d, id = 'carpet', tint = 0xffffff, a = 0) {
  const m = finish(id, tint)
  const g = new T.PlaneGeometry(w, d)
  const uv = g.attributes.uv
  for (let j = 0; j < 4; j++) uv.setXY(j, 0.048 + uv.getX(j) * 0.904, 0.046 + uv.getY(j) * 0.908)
  add(g, m, x, y + 0.069, z, 1, 1, 1, a, 1, -PI / 2)
}
export function textile(x, y, z, w, h, a, id = 'unicorn', color = 0xffffff) {
  const g = new T.PlaneGeometry(w, h, 40, 10),
    p = g.attributes.position
  for (let i = 0; i < p.count; i++) {
    const u = p.getX(i) / w,
      v = p.getY(i) / h
    p.setZ(i, 0.058 * Math.cos(41 * u + v) + 0.036 * Math.sin(21 * u - 2 * v))
    p.setY(i, p.getY(i) - 0.044 * Math.cos(u * PI))
  }
  g.computeVertexNormals()
  add(g, finish(id, color), x, y, z, 1, 1, 1, a)
  box(brass, x, y + h / 2 + 0.04, z, w + 0.23, 0.072, 0.094, a)
  for (let s of S)
    box(brass, x + s * w * 0.5 * Math.cos(a), y, z - s * w * 0.5 * Math.sin(a), 0.045, h, 0.12, a)
}
export function drape(x, y, z, w, h, a, m, side = 1) {
  const g = new T.PlaneGeometry(w, h, 30, 15),
    p = g.attributes.position
  for (let i = 0; i < p.count; i++) {
    const t = 0.5 - p.getY(i) / h,
      u = p.getX(i) / w,
      k = Math.exp(-((t - 0.62) ** 2) * 14)
    p.setXYZ(
      i,
      p.getX(i) * (1 - 0.65 * k) + side * w * 0.24 * k,
      p.getY(i) - 0.06 * Math.cos(PI * u),
      0.087 * Math.sin(35 * u + 0.8 * t) + 0.074 * Math.cos(16 * u + 3 * t),
    )
  }
  g.computeVertexNormals()
  add(g, m, x, y, z, 1, 1, 1, a)
  const X = x + side * w * 0.24 * Math.cos(a),
    Z = z - side * w * 0.24 * Math.sin(a)
  box(brass, X, y - h * 0.12, Z, 0.4 * w, 0.075, 0.3, a)
}
export function armchair(x, y, z, a, k = 0, tall = false) {
  const m = finish('hide', [0xb34031, 0x1c5247, 0x284876, 0xbc7624, 0x653820][k], 0.92, 0x5f4937),
    c = Math.cos(a),
    s = Math.sin(a)
  const at = (u, v, t) => [x + c * u + s * t, y + v, z - s * u + c * t]
  const H = tall ? 1.77 : 1.38
  for (let side of S) {
    for (let i of S) turned(walnut, ...at(side * 0.472, 0.03, i * 0.386), 0.286, 0.092)
    soft(m, ...at(0.546 * side, 0.64, 0.015), 0.248, 0.651, 1.055, 0.096, a)
    soft(m, ...at(side * 0.54, 0.922, 0.047), 0.335, 0.236, 1.177, 0.115, a)
    soft(m, ...at(side * 0.503, H - 0.244, -0.37), 0.213, 0.77, 0.435, 0.103, a, -0.108, 0.085 * side)
    for (let j = 0; j < 7; j++) ball(brass, ...at(side * 0.544, 0.366 + j * 0.078, 0.555), 0.017)
  }
  soft(walnut, ...at(0, 0.273, 0), 1.23, 0.189, 1.005, 0.081, a)
  soft(m, ...at(0, 0.469, 0.06), 1.035, 0.295, 1.022, 0.14, a)
  soft(m, ...at(0, 0.51 + H * 0.39, -0.402), 1.19, H - 0.196, 0.347, 0.17, a, -0.145)
  for (let j = 0; j < (tall ? 5 : 4); j++)
    for (let i = -2; i <= 2; i++)
      ball(brass, ...at(i * 0.173, 0.781 + j * 0.172, -0.19 - j * 0.025), 0.024)
  soft(
    finish('velvet', [0xeea66a, 0x8eae76, 0xd3b772, 0xffe194, 0xb75125][k], 0.62),
    ...at(0.13, 0.83, -0.057),
    0.54,
    0.49,
    0.195,
    0.093,
    a,
    -0.33,
    0.17,
  )
  contact(x, y + 0.018, z, 1.53, 1.3)
  blockAt(x, z, 1.19, 1.07, y)
}
export function chandelier(x, y, z, r, drop, n = 9, green = false) {
  const metal = green ? 0x718277 : brass
  for (let a of [0, 0.146, 0.205]) ring(metal, x, y + a, z, r, 0.031, 0, PI / 2)
  cyl(metal, x, y + drop - 0.08, z, 0.29, 0.18, 0.18)
  for (let i = 0; i < n; i++) {
    const a = (i * 2 * PI) / n,
      X = x + Math.sin(a) * r,
      Z = z + Math.cos(a) * r
    cyl(metal, X, y + 0.146, Z, 0.046, 0.35)
    cyl(metal, X, y + 0.29, Z, 0.159, 0.165, 0.095)
    ball(bright(green ? 0xbaffcb : 0xffdb8c), X, y + 0.51, Z, 0.106, 0.235, 0.106)
    glow(X, y + 0.51, Z, 1.47, green ? 0x86ebb8 : 0xffad4a)
    if (i % 3 === 0) {
      beam(metal, [X, y + 0.1, Z], [x, y + drop, z], 0.036)
      beam(metal, [X, y + 0.1, Z], [x, y + 0.1, z], 0.041)
    }
  }
}
const views = {}
export function vista(x, y, z, w, h, a, style = 'forest', offset = 0, round = false) {
  const key = style + offset + round
  if (!views[key])
    views[key] = art(
      canvas(480, 640, (c, W, H) => {
        c.save()
        c.beginPath()
        if (round) c.ellipse(240, 320, 240, 320, 0, 0, PI * 2)
        else {
          c.moveTo(0, 640)
          c.lineTo(0, 248)
          c.quadraticCurveTo(0, 92, 240, 0)
          c.quadraticCurveTo(480, 92, 480, 248)
          c.lineTo(480, 640)
        }
        c.closePath()
        c.clip()
        if (style === 'sea') {
          let g = c.createLinearGradient(0, 0, 90, H)
          g.addColorStop(0, '#9efce3')
          g.addColorStop(0.29, '#328d88')
          g.addColorStop(1, '#04191c')
          c.fillStyle = g
          c.fillRect(0, 0, W, H)
          for (let i = 0; i < 42; i++) {
            c.fillStyle = '#cafeea10'
            c.beginPath()
            c.moveTo(i * 26, -30)
            c.lineTo(i * 26 - 340, 600)
            c.lineTo(i * 26 + range(-20, 48), 0)
            c.fill()
          }
          for (let i = 0; i < 18; i++) {
            c.strokeStyle = '#052527'
            c.lineWidth = range(2, 9)
            let u = range(0, W)
            c.beginPath()
            c.moveTo(u, H)
            c.bezierCurveTo(u - 40, 540, u + 60, 470, u, range(345, 600))
            c.stroke()
          }
        } else {
          c.drawImage(tex[style].image, (offset * 697 + 310) % 3300, 85, 680, 680, 0, 0, W, H)
          c.fillStyle = style === 'forest' ? '#bfd5eb30' : '#fff3b439'
          c.fillRect(0, 0, W, H)
        }
        c.strokeStyle = '#18192188'
        c.lineWidth = 2.8
        for (let s of S)
          for (let j = -14; j < 17; j++) {
            c.beginPath()
            c.moveTo(0, j * 53)
            c.lineTo(W, j * 53 + s * 620)
            c.stroke()
          }
        c.restore()
      }),
    )
  panel(views[key], x, y, z, w, h, a)
  if (round) {
    ring(oak, x, y, z, w * 0.51, 0.134, a)
    ring(brass, x, y, z, w * 0.468, 0.033, a)
  }
  for (let i of [-1, 0, 1]) {
    const l = i * w * 0.233
    box(
      round ? oak : iron,
      x + l * Math.cos(a),
      y - (round ? 0 : h * 0.077),
      z - l * Math.sin(a),
      0.052,
      h * (round ? (i ? 0.87 : 1) : i ? 0.78 : 0.94),
      0.097,
      a,
    )
  }
  box(round ? oak : iron, x, y, z, w, 0.051, 0.106, a)
}
