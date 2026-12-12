// The longitudinal axis is +Z. The saddle sits at the origin, the centre
// of the willow binding at -0.26 m, and the rounded pommel at +1.04 m.
import { T, PI, V, canvas } from './world.js'

const tau = 2 * PI
const sides = [-1, 1]
const smooth = T.MathUtils.smoothstep
function sequence(seed) {
  return () => (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296
}
function woodGrain() {
  const r = sequence(35491)
  const map = canvas(512, 1536, (c, w, h) => {
    const g = c.createLinearGradient(0, 0, w, 0)
    for (const [k, v] of [
      [0, '#703619'],
      [0.17, '#8c3915'],
      [0.33, '#aa4e20'],
      [0.5, '#b55525'],
      [0.69, '#923714'],
      [0.826, '#a8441b'],
      [1, '#703619'],
    ])
      g.addColorStop(k, v)
    c.fillStyle = g
    c.fillRect(0, 0, w, h)
    // Lengthwise grain bends with the lathed handle.
    for (let i = 0; i < 1170; i++) {
      const x = r() * w,
        phase = x * 0.084,
        y0 = -200 + r() * h
      c.lineWidth = 0.4 + 2.41 * r()
      c.strokeStyle = i % 3 === 0 ? '#fdcb742f' : '#40130237'
      c.beginPath()
      for (let j = 0; j < 35; j++) {
        const y = y0 + j * 22
        const u =
          x +
          Math.sin(y * 0.007 + phase) * 4.23 +
          Math.sin(y * 0.001 + phase * 0.58) * 7.44 +
          0.634 * r()
        if (j === 0) c.moveTo(u, y)
        else c.lineTo(u, y)
      }
      c.stroke()
    }
  })
  map.wrapS = T.RepeatWrapping
  map.anisotropy = 8
  return map
}

function gilding() {
  const map = canvas(704, 408, (c, w, h) => {
    c.translate(w / 2, h / 2)
    c.textBaseline = 'middle'
    c.textAlign = 'center'
    const g = c.createLinearGradient(0, -131, 0, 160)
    for (const [v, s] of [
      [0, '#e5a74a'],
      [0.31, '#fff7b3'],
      [0.58, '#d49339'],
      [0.75, '#ffe5a0'],
      [1, '#e79f33'],
    ])
      g.addColorStop(v, s)
    c.fillStyle = g
    c.strokeStyle = '#552707'
    c.lineJoin = 'round'
    c.shadowColor = '#301003'
    c.shadowOffsetY = 4
    c.shadowBlur = 4
    c.lineWidth = 10
    c.font = 'bold italic 169px Georgia,serif'
    c.strokeText('Nimbus', 0, -54, 655)
    c.fillText('Nimbus', 0, -54, 655)
    c.font = 'bold 122px Georgia,serif'
    c.strokeText('2000', 0, 96, 319)
    c.fillText('2000', 0, 96, 319)
    for (const s of sides) {
      c.save()
      c.scale(s, 1)
      c.beginPath()
      c.moveTo(166, 92)
      c.quadraticCurveTo(191, 78, 210, 89)
      c.bezierCurveTo(263, 117, 274, 62, 320, 72)
      c.bezierCurveTo(270, 84, 251, 132, 211, 101)
      c.quadraticCurveTo(196, 88, 166, 96)
      c.fill()
      c.beginPath()
      c.moveTo(202, 132)
      c.lineTo(221, 127)
      c.lineTo(233, 111)
      c.lineTo(251, 127)
      c.lineTo(266, 132)
      c.lineTo(232, 144)
      c.fill()
      c.restore()
    }
  })
  map.anisotropy = 8
  return new T.MeshBasicMaterial({
    map,
    transparent: true,
    depthWrite: false,
    side: T.DoubleSide,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
  })
}

function mesh(root, g, m) {
  const o = new T.Mesh(g, m)
  root.add(o)
  return o
}
function rail(root, points, r, m) {
  return mesh(
    root,
    new T.TubeGeometry(new T.CatmullRomCurve3(points.map((p) => new V(...p))), 14, r, 7),
    m,
  )
}
// Successive cross-sections of the hand-cut shaft. The final section is
// oval and swept back at the heel to form the small engraved thumb rest.
const sections = [
  [-0.278, -0.007, 0.025, 0.026],
  [-0.199, -0.005, 0.024, 0.024],
  [0.025, 0, 0.02, 0.021],
  [0.161, 0.012, 0.019, 0.021],
  [0.258, 0.047, 0.0195, 0.022],
  [0.376, 0.099, 0.02, 0.022],
  [0.49, 0.118, 0.0205, 0.0215],
  [0.728, 0.124, 0.019, 0.019],
  [0.82, 0.131, 0.021, 0.023],
  [0.909, 0.137, 0.027, 0.038],
  [0.996, 0.137, 0.034, 0.052],
  [1.025, 0.138, 0.033, 0.053],
  [1.038, 0.139, 0.025, 0.044],
  [1.04, 0.14, 0, 0],
]
function section(z) {
  let i = 0
  while (i < sections.length - 2 && sections[i + 1][0] < z) i++
  const a = sections[i],
    b = sections[i + 1],
    l = sections[Math.max(0, i - 1)],
    r = sections[Math.min(i + 2, sections.length - 1)]
  const d = b[0] - a[0],
    t = (z - a[0]) / d
  function sample(k) {
    const m = (d * (b[k] - l[k])) / (b[0] - l[0]),
      n = (d * (r[k] - a[k])) / (r[0] - a[0])
    return a[k] + (b[k] - a[k]) * t * t * (3 - 2 * t) + t * (1 - t) * ((1 - t) * m - t * n)
  }
  return [sample(1), sample(2), sample(3)]
}
function point(z, a, view, extra = 0) {
  const [cy, rx, ry] = section(z)
  const flare = smooth(z, 0.653, 0.976)
  const shape = (t) => Math.sign(t) * Math.pow(Math.abs(t), 1 - 0.37 * flare)
  const extraWidth = view ? 1.175 + 0.68 * flare : 1
  const sx = shape(Math.sin(a)),
    sy = shape(Math.cos(a))
  return [sx * (extraWidth * rx + extra), cy + sy * (ry + extra), z + sy * ry * flare * 0.25]
}
function shaft(root, view, material, detail) {
  const n = detail ? 40 : 14,
    db = detail ? 7 : 3
  const rows = []
  for (let j = view ? 4 : 0; j < sections.length - 1; j++) {
    const a = sections[j][0],
      b = sections[j + 1][0]
    for (let k = 0; k < db; k++) rows.push(a + ((b - a) * k) / db)
  }
  rows.push(1.04)
  const g = new T.PlaneGeometry(1, 1, n, rows.length - 1),
    { position: p, uv } = g.attributes
  for (let j = 0; j < rows.length; j++) {
    const z = rows[j]
    for (let i = 0; i <= n; i++) {
      const id = j * (n + 1) + i
      p.setXYZ(id, ...point(z, (0.5 - i / n) * tau, view))
      uv.setXY(id, i / n, (z + 0.278) / 1.318)
    }
  }
  g.computeVertexNormals()
  mesh(root, g, material)
}
function inscription(root, side, mat, view) {
  const g = new T.PlaneGeometry(1, 1, 32, 18)
  const { position: p } = g.attributes
  for (let i = 0; i < p.count; i++) {
    const u = g.attributes.uv.getX(i),
      v = g.attributes.uv.getY(i)
    const z = side ? 0.921 - side * (u - 0.5) * 0.183 : 0.818 + v * 0.19
    // Undo the oval profile’s distortion over the curved top of the handle.
    const width = (0.5 - u) * 1.89
    const power = 1 / (1 - 0.37 * smooth(z, 0.653, 0.976))
    const a = side
      ? side * (PI / 2 + (0.5 - v) * 1.739)
      : Math.asin(Math.sign(width) * Math.abs(width) ** power)
    p.setXYZ(i, ...point(z, a, view, 0.00056))
  }
  g.computeVertexNormals()
  mesh(root, g, mat)
}
function band(root, z, w, r, mat, cy = -0.006) {
  const profile = [
    [r * 0.865, -0.5],
    [r * 0.968, -0.477],
    [r, -0.329],
    [r, 0.32],
    [r * 0.958, 0.47],
    [r * 0.865, 0.5],
  ]
  const shape = profile.map(([R, h]) => new T.Vector2(R, w * h))
  const g = new T.LatheGeometry(shape, 28)
  g.rotateX(PI / 2).translate(0, cy, z)
  mesh(root, g, mat)
}
function binding(root, gold, leather) {
  const sleeve = new T.CylinderGeometry(0.036, 0.058, 0.204, 32)
  sleeve.rotateX(PI / 2).translate(0, -0.006, -0.272)
  mesh(root, sleeve, leather)
  for (let i = 0; i < 3; i++) {
    const z = -0.344 + i * 0.069,
      r = 0.06 - i * 0.0076
    band(root, z, 0.04, r, gold)
    for (const s of sides) band(root, z + s * 0.026, 0.005, r * 0.989, gold)
  }
}
// Independent tapered willow strands and a darker heart. Each quill twists
// around the bundle without following a uniform fan or a straight cone.
function willow(root, fine) {
  const r = sequence(230678)
  const verts = [],
    normals = [],
    indices = [],
    colours = []
  const palette = [0x2e1410, 0x451f13, 0x512813, 0x69341e, 0x39221a, 0x813b18, 0x4f271a, 0x964f2a].map(
    (c) => new T.Color(c),
  )
  const count = fine ? 113 : 40,
    around = fine ? 6 : 4,
    n = fine ? 15 : 10
  for (let j = -1; j < count; j++) {
    const angle = j * 2.39996
    const dist = j < 0 ? 0 : 0.655 + 0.32 * Math.sqrt(r())
    const wiggle = 0.021 + r() * 0.088
    const phase = tau * r()
    const reach = j < 0 ? 0.678 : 0.649 + r() * 0.067
    const colour = j < 0 ? palette[0] : palette[Math.floor(r() * palette.length)]
    const width = (fine ? 0.0044 : 0.0093) * (1 + r() * 0.74)
    const stray = j > 0 && j % 14 === 0
    for (let k = 0; k <= n; k++) {
      const t = k / n,
        z = -0.344 - reach * t
      const wave = Math.sin(t * PI)
      const a = angle + wiggle * wave + 0.029 * Math.sin(8 * t + phase)
      const size = 0.049 * (1 - t) + 0.078 * wave ** 1.32 + 0.0005
      const scale = size * dist + (stray ? 0.014 * wave : 0.004 * wave * Math.sin(14 * t + phase))
      const radius = j < 0 ? size * 0.874 : width * (0.93 + 0.18 * wave - 0.844 * t ** 4)
      const x = scale * Math.cos(a),
        y =
          -0.006 +
          0.026 * t +
          0.007 * t * t +
          scale * Math.sin(a) +
          0.005 * wave * Math.cos(t * 5 + phase)
      const start = verts.length / 3
      for (let b = 0; b < around; b++) {
        const theta = (tau * b) / around,
          c = Math.cos(theta),
          s = Math.sin(theta)
        verts.push(x + c * radius, y + s * radius, z)
        normals.push(c, s, 0)
        colours.push(colour.r, colour.g, colour.b)
        if (k === n) continue
        const i = start + b,
          l = start + ((b + 1) % around)
        indices.push(i, i + around, l, l, i + around, l + around)
      }
    }
  }
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(verts, 3))
  g.setAttribute('normal', new T.Float32BufferAttribute(normals, 3))
  g.setAttribute('color', new T.Float32BufferAttribute(colours, 3))
  g.setIndex(indices)
  mesh(root, g, new T.MeshPhongMaterial({ vertexColors: true, shininess: 13, specular: 0x29150e }))
}
function stirrups(root, gold, bronze) {
  const hinge = new T.Group()
  hinge.position.set(0, -0.006, -0.238)
  root.add(hinge)
  hinge.name = 'Footrests'
  for (const s of sides) {
    const pivot = mesh(root, new T.CylinderGeometry(0.016, 0.016, 0.019, 16), gold)
    pivot.rotation.z = PI / 2
    pivot.position.set(s * 0.055, -0.006, -0.238)
    const tip = [s * 0.124, -0.205, 0.282]
    rail(
      hinge,
      [[s * 0.055, 0, 0], [s * 0.06, -0.095, 0.071], [s * 0.083, -0.16, 0.208], tip],
      0.0086,
      gold,
    )
    rail(
      hinge,
      [[s * 0.048, -0.019, 0.022], [s * 0.085, -0.085, 0.168], [s * 0.116, -0.103, 0.208], tip],
      0.006,
      gold,
    )
    rail(
      hinge,
      [
        tip,
        [s * 0.124, -0.225, 0.297],
        [s * 0.148, -0.236, 0.312],
        [s * 0.211, -0.234, 0.308],
        [s * 0.219, -0.217, 0.308],
      ],
      0.009,
      gold,
    )
    for (let j = 0; j < 4; j++) {
      const rivet = mesh(hinge, new T.CylinderGeometry(0.0101, 0.0101, 0.005, 9), bronze)
      rivet.position.set(s * (0.161 + j * 0.014), -0.235, 0.311)
      rivet.rotation.z = PI / 2
    }
  }
}
const templates = new Map()
let grain, inscriptionMat
function build(variant) {
  const root = new T.Group()
  root.name = 'Nimbus 2000'
  const view = variant === 'view',
    fine = variant !== 'rider'
  const gold = new T.MeshPhongMaterial({
    color: 0xd1a455,
    emissive: 0x331a04,
    specular: 0xffedb1,
    shininess: 67,
  })
  const bronze = new T.MeshPhongMaterial({ color: 0x6f3e17, specular: 0xfce082, shininess: 44 })
  const wood = new T.MeshPhongMaterial({
    map: (grain ??= woodGrain()),
    color: 0xadaca0,
    shininess: 64,
    specular: 0x936943,
    emissive: 0x1e0c04,
    side: T.DoubleSide,
  })
  const inlay = (inscriptionMat ??= gilding())
  shaft(root, view, wood, fine)
  if (view) {
    inscription(root, 0, inlay, true)
  } else {
    binding(root, gold, bronze)
    willow(root, fine)
    stirrups(root, gold, bronze)
    if (fine) for (const s of sides) inscription(root, s, inlay, false)
  }
  return root
}
// Geometry and materials are shared, but every prop has its own transforms.
export function racingBroom(variant = 'full') {
  if (!templates.has(variant)) templates.set(variant, build(variant))
  return templates.get(variant).clone()
}
