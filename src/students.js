import hairData from '../assets/students/hair.json'
import a0 from '../assets/students/style0.webp'
import a1 from '../assets/students/style1.webp'
import a2 from '../assets/students/style2.webp'
import a3 from '../assets/students/style3.webp'
import { T, V, PI, scene, texture, canvas } from './world.js'

import heads from '../assets/students/faces.json'
import a from '../assets/students/0.jpg'
import b from '../assets/students/1.jpg'
import c from '../assets/students/2.jpg'
import d from '../assets/students/3.jpg'
import e from '../assets/students/4.jpg'
import f from '../assets/students/5.jpg'
const faces = [a, b, c, d, e, f].map((url) => texture(url))
const sides = [-1, 1],
  colors = [0x942230, 0x174b40, 0x20446e, 0xbb7823],
  metal = [0xd5a54a, 0xb5c2c0, 0xaf7d47, 0x31211b]
const hairTone = [0x35261e, 0x1d1717, 0x1c1613, 0x733822, 0x18151b, 0x32211a],
  skinTone = [0xdda98d, 0xd9a788, 0x74402e, 0xe3aa8c, 0xc88e65, 0xbd855e]
const fabric = canvas(128, 128, (c, w, h) => {
  for (let x = 0; x < w; x++)
    for (let y = 0; y < h; y++) {
      let n = 160 + Math.random() * 68 + Math.sin(x * 3 + y * 0.35) * 21
      c.fillStyle = 'rgb(' + n + ',' + n + ',' + n + ')'
      c.fillRect(x, y, 1, 1)
    }
})
fabric.wrapS = fabric.wrapT = T.RepeatWrapping
fabric.repeat.set(7, 5)
const coat = new T.MeshPhongMaterial({
  map: fabric,
  color: 0x2b2a36,
  side: T.DoubleSide,
  specular: 0x15131c,
  shininess: 9,
})
const white = 0xe9e0c8,
  cache = new Map(),
  orb = new T.SphereGeometry(1, 12, 9),
  bar = new T.BoxGeometry()
const atlas = new Map(),
  hair = []
const read = (s, A) => new A(Uint8Array.from(atob(s), (v) => v.charCodeAt(0)).buffer)
function put(parent, obj, x, y, z) {
  parent.add(obj)
  obj.position.set(x, y, z)
  return obj
}
const node = (p, x, y, z) => put(p, new T.Group(), x, y, z)
function mesh(p, g, m, x, y, z) {
  if (typeof m === 'number') {
    if (!cache.has(m))
      cache.set(
        m,
        new T.MeshPhongMaterial({ color: m, side: T.DoubleSide, specular: 0x151313, shininess: 16 }),
      )
    m = cache.get(m)
  }
  return put(p, new T.Mesh(g, m), x, y, z)
}
function ell(p, m, x, y, z, w, h, d) {
  const o = mesh(p, orb, m, x, y, z)
  o.scale.set(w, h, d)
  return o
}
function rod(p, m, x, y, z, w, h, d, rz = 0, rx = 0) {
  const o = mesh(p, bar, m, x, y, z)
  o.scale.set(w, h, d)
  o.rotation.set(rx, 0, rz)
  return o
}
function drape(rows, n = 28, fold = 0) {
  const g = new T.PlaneGeometry(1, 1, n, rows.length - 1),
    v = g.attributes.position
  for (let i = 0; i < rows.length; i++) {
    const [y, w, d, offset, pleat = 1] = rows[i]
    for (let j = 0; j <= n; j++) {
      let a = (j * PI * 2) / n,
        r = 1 + fold * pleat * (0.74 * Math.cos(a * 12) + 0.3 * Math.sin(a * 7))
      v.setXYZ(
        i * (n + 1) + j,
        Math.sin(a) * w * r,
        y + fold * pleat * 0.081 * Math.sin(a * 6),
        -Math.cos(a) * d * r + offset,
      )
    }
  }
  g.computeVertexNormals()
  return g
}
const styles = [a0, a1, a2, a3].map((url) => texture(url))
function hairstyle(j) {
  if (hair[j]) return hair[j]
  const style = [0, 1, 2, 3, 0, 4][j],
    data = hairData[style]
  const g = new T.BufferGeometry()
  g.setAttribute(
    'position',
    new T.BufferAttribute(
      Float32Array.from(read(data.p, Int16Array), (x) => x / 40000),
      3,
    ),
  )
  g.setAttribute(
    'uv',
    new T.BufferAttribute(
      Float32Array.from(read(data.uv, Int16Array), (x) => x / 16000),
      2,
    ),
  )
  g.setIndex(new T.BufferAttribute(read(data.i, Uint16Array), 1))
  g.computeVertexNormals()
  const surface = new T.MeshPhongMaterial({
    map: styles[style === 4 ? 1 : style],
    color: [0xffd5ae, 0x65443a, 0x765447, 0xffc1a0, 0x87665a, 0x744835][j],
    alphaTest: 0.24,
    side: T.DoubleSide,
    specular: 0x1c1714,
    shininess: 11,
  })
  if (style === 0 || style === 2) {
    surface.color.set(j === 0 ? 0x9e7051 : j === 4 ? 0x463432 : 0x62453a)
    surface.onBeforeCompile = (shader) => {
      shader.fragmentShader = shader.fragmentShader.replace(
        '#include <map_fragment>',
        'vec4 s=texture2D(map,vMapUv); diffuseColor*=vec4(vec3(0.035+dot(s.rgb,vec3(.6,.4,.25))),s.a);',
      )
    }
  }
  if (j === 2) {
    const pos = g.attributes.position
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i),
        y = pos.getY(i),
        z = pos.getZ(i)
      const u = Math.max(0, Math.min(1, (Math.abs(x) - 0.066) / 0.043))
      pos.setXYZ(i, x * (1 - 0.37 * u), y * (1 - 0.18 * u), z * (1 - 0.23 * u))
    }
    g.computeVertexNormals()
  }
  return (hair[j] = { g, surface })
}
function brow(head, meshFace, side, k) {
  const ray = new T.Raycaster(),
    dir = new V(0, 0, -1),
    pts = []
  for (let n = 0; n < 9; n++) {
    const t = n / 8,
      x = side * (0.011 + t * 0.047),
      y = 0.016 + 0.0055 * Math.sin(t * PI) - t * 0.001
    ray.set(new V(x, y, 0.182), dir)
    const hit = ray.intersectObject(meshFace, false)[0]
    pts.push(new V(x, y, (hit?.point.z || 0.1) + 0.001))
  }
  for (let a of [-1, 0, 1]) {
    const g = new T.TubeGeometry(
      new T.CatmullRomCurve3(pts.map((v, i) => new V(v.x, v.y + 0.00114 * a * (1 - i * 0.109), v.z))),
      14,
      0.00081,
      5,
    )
    mesh(head, g, hairTone[k], 0, 0, 0)
  }
}
function face(head, j) {
  const template = atlas.get(j)
  if (template) {
    for (const child of template.children) head.add(child.clone())
    return
  }
  const skullGeometry = new T.BufferGeometry(),
    m = heads.models[j]
  skullGeometry.setAttribute(
    'position',
    new T.BufferAttribute(
      Float32Array.from(read(m.position, Int16Array), (v) => v / 100000),
      3,
    ),
  )
  skullGeometry.setAttribute('uv', new T.BufferAttribute(read(heads.uv, Uint16Array), 2, true))
  skullGeometry.setIndex(new T.BufferAttribute(read(heads.index, Uint16Array), 1))
  const v = skullGeometry.attributes.position
  for (let i = 0; i < v.count; i++) {
    let x = v.getX(i),
      y = v.getY(i),
      z = v.getZ(i)
    if (y < -0.096 && z < 0.072) {
      const blend = T.MathUtils.smoothstep(-y, 0.096, 0.137)
      v.setX(i, x * (1 - 0.34 * blend))
      v.setZ(i, z * (1 - 0.36 * blend))
    }
    const lid =
      0.00155 * Math.exp(-(((Math.abs(x) - m.eye[0]) / 0.015) ** 2 + ((y - 0.003) / 0.006) ** 2))
    if (z > 0.072)
      v.setY(
        i,
        y +
          lid +
          0.0047 * Math.exp(-(((Math.abs(x) - 0.026) / 0.012) ** 2 + ((y + 0.077) / 0.019) ** 2)),
      )
  }
  skullGeometry.computeVertexNormals()
  const skull = new T.Mesh(
    skullGeometry,
    new T.MeshPhongMaterial({ map: faces[j], specular: 0x130d09, shininess: 13 }),
  )
  head.add(skull)
  const [X, Y, Z] = heads.models[j].eye
  for (const s of sides) {
    ell(head, 0xc8ac96, X * s, Y, Z, 0.0148, 0.0148, 0.0148)
    ell(head, j === 3 ? 0x446453 : 0x38271e, X * s, Y + 0.0005, Z + 0.014, 0.0068, 0.0069, 0.002)
    ell(head, 0x100d09, X * s, Y + 0.0005, Z + 0.0155, 0.0036, 0.0037, 0.001)
    brow(head, skull, s, j)
    ell(head, 0xffebcf, X * s + 0.0019, Y + 0.0025, Z + 0.0169, 0.00086, 0.00086, 0.00052)
    ell(head, skinTone[j], s * 0.078, -0.014, 0, 0.012, 0.029, 0.016)
  }
  const { g, surface } = hairstyle(j)
  mesh(head, g, surface, 0, 0, 0)
  // Brow fitting uses rays against the face. Do it once per head shape.
  atlas.set(j, head.clone())
}
const shade = canvas(64, 64, (c) => {
  const g = c.createRadialGradient(32, 32, 1, 32, 32, 32)
  g.addColorStop(0, '#000e')
  g.addColorStop(0.52, '#0006')
  g.addColorStop(1, '#0000')
  c.fillStyle = g
  c.fillRect(0, 0, 64, 64)
})
const shadowM = new T.MeshBasicMaterial({ map: shade, transparent: true, depthWrite: false })
export function pupil(i, seated, team = null) {
  const j = (i + Math.floor(i / 4) * 3) % 6,
    k = team ?? i % 4,
    skin = skinTone[j]
  const root = node(scene, 0, 0, 0),
    shoulders = node(root, 0, seated ? 0.998 : 1.4, 0),
    head = node(shoulders, 0, 0.194, 0.025)
  face(head, j)
  const scale = 0.929 + ((i * 7) % 9) * 0.012
  root.scale.setScalar(scale)
  ell(shoulders, skin, 0, 0.086, 0, 0.061, 0.112, 0.065)
  mesh(
    shoulders,
    drape(
      [
        [0.049, 0.064, 0.064, 0.002],
        [0.021, 0.077, 0.081, 0.004],
        [0.003, 0.101, 0.095, 0.008],
      ],
      24,
    ),
    white,
    0,
    0,
    0,
  )
  const bodice = drape(
    [
      [0.047, 0.082, 0.068, 0],
      [0.01, 0.172, 0.085, -0.006],
      [-0.033, 0.213, 0.099, -0.01],
      [-0.142, 0.191, 0.127, 0.002],
      [-0.27, 0.168, 0.111, 0.003],
      [-0.39, 0.157, 0.103, 0],
      [-0.53, 0.189, 0.126, -0.005],
    ],
    32,
    0.047,
  )
  mesh(shoulders, bodice, coat, 0, 0, 0)
  ell(shoulders, 0x47424a, 0, -0.241, 0.02, 0.146, 0.251, 0.115)
  ell(shoulders, white, 0, -0.056, 0.054, 0.093, 0.099, 0.073)
  for (let s of sides) {
    const flap = rod(shoulders, white, s * 0.049, -0.031, 0.121, 0.054, 0.124, 0.017, -s * 0.62)
    flap.rotation.y = 0.17 * s
    rod(shoulders, colors[k], s * 0.099, -0.204, 0.121, 0.023, 0.438, 0.011, -s * 0.237)
    rod(shoulders, 0x191820, s * 0.126, -0.22, 0.102, 0.049, 0.46, 0.029, -s * 0.193)
  }
  rod(shoulders, colors[k], 0, -0.113, 0.137, 0.032, 0.165, 0.009)
  for (let h of [0, 0.044, 0.088])
    rod(shoulders, metal[k], 0, -0.065 - h, 0.143, 0.033, 0.009, 0.003, 0.31)
  for (let n = 0; n < 4; n++)
    ell(shoulders, 0x98724b, 0, -0.212 - n * 0.051, 0.139 - n * 0.003, 0.006, 0.006, 0.005)
  const hood = ell(shoulders, colors[k], 0, -0.086, -0.102, 0.186, 0.119, 0.072)
  hood.rotation.x = 0.27
  mesh(
    shoulders,
    drape(
      [
        [0.046, 0.113, 0.081, -0.052],
        [0.021, 0.185, 0.074, -0.079],
        [-0.05, 0.182, 0.072, -0.108],
        [-0.164, 0.135, 0.044, -0.152],
        [-0.253, 0.029, 0.021, -0.136],
      ],
      28,
      0.097,
    ),
    coat,
    0,
    0,
    0,
  )
  const crest = ell(shoulders, colors[k], -0.135, -0.126, 0.113, 0.034, 0.041, 0.009)
  crest.rotation.y = -0.42
  rod(shoulders, metal[k], -0.138, -0.122, 0.122, 0.017, 0.022, 0.006, 0.745)
  const length = seated ? 0.596 : 1.255
  const robe = mesh(
    shoulders,
    drape(
      [
        [-0.358, 0.156, 0.109, 0, 0],
        [-0.441, 0.183, 0.127, -0.01, 0.26],
        [-0.57, 0.204, 0.142, -0.018, 0.72],
        [seated ? -0.58 : -0.644, 0.207, 0.153, -0.019, 0.83],
        [-length, 0.275, seated ? 0.215 : 0.263, -0.019, 1],
      ],
      48,
      0.102,
    ),
    coat,
    0,
    0,
    0,
  )
  const limbs = []
  for (let s of sides) {
    const thigh = node(shoulders, s * 0.089, -0.52, 0)
    ell(thigh, 0x35333a, 0, -0.211, 0, 0.084, 0.256, 0.088)
    const calf = node(thigh, 0, -0.416, 0)
    ell(calf, 0x27252a, 0, -0.195, -0.011, 0.071, 0.236, 0.068)
    const shoe = node(calf, 0, -0.403, 0)
    ell(shoe, 0x1d1715, 0, 0, 0.047, 0.071, 0.063, 0.138)
    const arm = node(shoulders, 0.188 * s, -0.055, 0)
    arm.rotation.z = s * 0.119
    ell(arm, coat, 0, -0.103, 0, 0.079, 0.198, 0.084)
    const elbow = node(arm, 0, -0.263, 0)
    mesh(
      elbow,
      drape(
        [
          [0.061, 0.062, 0.064, 0],
          [-0.02, 0.073, 0.075, 0],
          [-0.19, 0.082, 0.079, 0],
          [-0.25, 0.094, 0.094, 0],
        ],
        20,
        0.05,
      ),
      coat,
      0,
      0,
      0,
    )
    ell(elbow, white, 0, -0.244, 0, 0.064, 0.028, 0.062)
    ell(elbow, skin, 0, -0.285, 0.01, 0.036, 0.068, 0.044)
    for (let f = 0; f < 4; f++)
      ell(elbow, skin, 0, -0.346 + Math.abs(f - 1.4) * 0.006, 0.031 - f * 0.016, 0.013, 0.041, 0.01)
    ell(elbow, skin, -s * 0.029, -0.294, 0.045, 0.015, 0.041, 0.018)
    limbs.push({ thigh, calf, arm, elbow, shoe, s })
  }
  const holdsBook = team == null && !seated && i % 3 !== 2
  if (holdsBook) {
    const book = node(shoulders, -0.056, -0.317, 0.19)
    book.rotation.x = -0.129
    book.rotation.z = 0.16
    rod(book, 0x57301e, 0, 0, 0, 0.231, 0.288, 0.054)
    rod(book, 0xe4ce9f, 0.006, 0, 0, 0.232, 0.273, 0.039)
    for (let y of [-0.116, 0.116]) rod(book, 0xb19152, 0, y, 0.028, 0.205, 0.006, 0.002)
    rod(book, 0xa88441, 0, 0.045, 0.028, 0.057, 0.058, 0.002, 0.72)
  }
  const contact = mesh(root, new T.PlaneGeometry(1.04, 0.82), shadowM, 0, 0.069, 0)
  contact.rotation.x = -PI / 2
  contact.visible = team == null
  // Avoid submitting individual fingers, brows, buttons and tie bands across
  // the hall. The silhouette, hair and textured face are kept at every distance.
  const details = []
  if (team == null)
    root.traverse((o) => {
      if (!o.isMesh) return
      const small = o.geometry === orb && Math.max(o.scale.x, o.scale.y, o.scale.z) < 0.045
      if (
        small ||
        o.geometry.type === 'TubeGeometry' ||
        (o.geometry === bar && Math.max(o.scale.x, o.scale.y, o.scale.z) < 0.165)
      )
        details.push(o)
    })
  let close = true
  const hem = robe.geometry.attributes.position
  const rest = hem.array.slice(-49 * 3)
  const move = (t, distance, stride = 1, glance = 0, range = 0) => {
    const near = range < 8
    if (close !== near) {
      close = near
      for (const detail of details) detail.visible = close
    }
    // The phase comes from metres travelled. A planted shoe moves backwards
    // relative to the pelvis, cancelling the character's forward motion.
    const step = 0.604
    const phase = (distance * PI) / (step * scale) + i * 1.176
    const swing = Math.cos(phase) * stride
    const breath = Math.sin(t * 1.64 + i * 2.35)
    const hip = 0.868 - 0.065 * swing * swing
    shoulders.position.y = seated ? 0.565 / scale + 0.52 + 0.004 * breath : hip + 0.52
    shoulders.rotation.y = seated ? 0.062 * Math.sin(t * 0.72 + i) : 0.048 * swing
    shoulders.rotation.z = seated ? 0.02 * breath : 0.016 * stride * Math.sin(phase)
    head.rotation.x = (seated ? 0.178 + 0.124 * Math.cos(0.94 * t + i * 4.1) : 0.02) + 0.025 * breath
    head.rotation.y = glance + (seated ? 0.405 : 0.112) * Math.sin(0.648 * t + i)
    head.rotation.z = 0.04 * Math.cos(0.69 * t + i)
    if (!seated) {
      // Flex the last row of pleats past the moving shins, keeping the waist fixed.
      for (let j = 0; j < 49; j++) {
        const u = rest[j * 3],
          tail = hem.count - 49 + j
        hem.setZ(tail, rest[j * 3 + 2] - swing * Math.tanh(u * 13) * 0.13)
      }
      hem.needsUpdate = true
    }
    for (const { s, thigh, calf, arm, elbow, shoe } of limbs) {
      if (seated) {
        thigh.rotation.x = -1.48
        calf.rotation.x = 1.555
        shoe.rotation.x = -0.075
        // Rest the hands above the table. Books on the lap used to intersect it.
        arm.rotation.x = -0.284 + 0.055 * Math.sin(1.27 * t + i + s)
        elbow.rotation.x = -1.795 + 0.079 * Math.sin(1.62 * t + i + s)
        elbow.rotation.z = -s * 0.125
        continue
      }
      const u = (((phase / PI + (s > 0 ? 1 : 0)) % 2) + 2) % 2
      const lift = u > 1 ? Math.sin((u - 1) * PI) ** 2 * stride : 0
      const z = step * stride * (0.5 - u + (u > 1 ? 2 * T.MathUtils.smoothstep(u, 1, 2) : 0))
      const drop = hip - 0.064 - 0.115 * lift
      const upper = 0.416,
        lower = 0.403
      const bend = (drop * drop + z * z - upper * upper - lower * lower) / (2 * upper * lower)
      calf.rotation.x = Math.acos(T.MathUtils.clamp(bend, -1, 1))
      thigh.rotation.x =
        -Math.atan2(z, drop) - Math.atan2(lower * Math.sin(calf.rotation.x), upper + lower * bend)
      shoe.rotation.x = -(thigh.rotation.x + calf.rotation.x) + 0.235 * lift * Math.sin(u * PI * 2)
      const reading = s < 0 && holdsBook
      arm.rotation.x = reading ? -0.28 : 0.31 * Math.cos(u * PI) * stride
      elbow.rotation.x = reading ? -1.02 : -0.205 + 0.059 * stride * Math.sin(u * PI)
      elbow.rotation.z = reading ? 0.52 : 0
    }
  }
  if (team != null) {
    shoulders.rotation.x = 0.39
    head.rotation.x = -0.36
    robe.rotation.x = -0.52
    for (const { s, thigh, calf, arm, elbow } of limbs) {
      thigh.rotation.x = -1.22
      thigh.rotation.z = s * 0.42
      calf.rotation.x = 1.61
      arm.rotation.x = -0.37
      elbow.rotation.x = -0.56
      elbow.rotation.z = -s * 0.57
    }
    const cape = mesh(
      shoulders,
      drape(
        [
          [-0.05, 0.216, 0.044, -0.158],
          [-0.18, 0.268, 0.027, -0.385],
          [-0.28, 0.351, 0.031, -0.87],
          [-0.32, 0.406, 0.042, -1.04],
        ],
        24,
        0.29,
      ),
      colors[k],
      0,
      0,
      0,
    )
    cape.rotation.x = -0.27
  }
  return { root, head, shoulders, move }
}
