import * as T from 'three'
import block from '../assets/medieval_blocks_03.jpg'
import blockN from '../assets/medieval_blocks_03_n.jpg'
import slate from '../assets/roof_slates_02.jpg'
import paving from '../assets/cobblestone_floor_02.jpg'
import pavingN from '../assets/cobblestone_floor_02_n.jpg'
import timber from '../assets/brown_planks_05.jpg'
import rock from '../assets/rock_face_04.jpg'
import rough from '../assets/castle_wall_slates.jpg'
import skyURL from '../assets/sky.jpg'
import lionURL from '../assets/lion.svg'
export { T }
export const scene = new T.Scene(),
  V = T.Vector3,
  PI = Math.PI
let seed = 2314
export function rand() {
  seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
  return seed / 4294967296
}
export const range = (a, b) => a + (b - a) * rand()
export const frames = [],
  blockers = [],
  places = [],
  steps = [],
  glows = []
const loader = new T.TextureLoader()
const pending = []
export function loaded() {
  return Promise.all(pending)
}
export function texture(url, normal = false) {
  let map
  pending.push(
    new Promise((resolve, reject) => {
      map = loader.load(url, resolve, undefined, reject)
    }),
  )
  map.wrapS = map.wrapT = T.RepeatWrapping
  if (!normal) map.colorSpace = T.SRGBColorSpace
  map.anisotropy = 4
  return map
}
export const sky = texture(skyURL)
export const lion = new Image()
lion.src = lionURL
export function canvas(w, h, paint) {
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  paint(c.getContext('2d'), w, h)
  const map = new T.CanvasTexture(c)
  map.colorSpace = T.SRGBColorSpace
  map.anisotropy = 4
  return map
}
const matCache = new Map()
export function solid(color, lit = true) {
  if (typeof color === 'object') return color
  const id = color + ':' + lit
  if (!matCache.has(id))
    matCache.set(
      id,
      lit
        ? new T.MeshLambertMaterial({ color, vertexColors: true, side: T.DoubleSide })
        : new T.MeshBasicMaterial({ color, vertexColors: true, side: T.DoubleSide }),
    )
  return matCache.get(id)
}
export const bright = (c) => solid(c, false)
export function surface(url, color, size, n) {
  const m = new T.MeshPhongMaterial({
    map: texture(url),
    color,
    specular: 0x151319,
    shininess: 12,
    vertexColors: true,
    side: T.DoubleSide,
  })
  if (n) {
    m.normalMap = texture(n, true)
    m.normalScale.setScalar(0.72)
  }
  m.unit = size
  return m
}
export const wall = surface(block, 0xffebce, 4.3, blockN),
  roof = surface(slate, 0x687698, 4.5),
  wood = surface(timber, 0xa0735a, 3),
  floor = surface(paving, 0xd7c9bf, 3.4, pavingN),
  stone = surface(rough, 0xc8bdac, 3.4),
  rocky = surface(rock, 0x897e79, 14)
// Blend projections on rounded boulders. Switching UV axes independently at
// each vertex caused long triangular streaks on cliffs and under the bridges.
rocky.onBeforeCompile = (shader) => {
  shader.vertexShader =
    'varying vec3 rockPoint,rockNormal;\n' +
    shader.vertexShader.replace(
      '#include <begin_vertex>',
      `
   #include <begin_vertex>
   rockPoint=position;
   rockNormal=normal;
 `,
    )
  shader.fragmentShader =
    'varying vec3 rockPoint,rockNormal;\n' +
    shader.fragmentShader.replace(
      '#include <map_fragment>',
      `
   vec3 orientation=normalize(rockNormal);
   vec3 f=orientation*orientation; f*=f; f/=max(dot(f,vec3(1.)),.0001);
   vec3 p=rockPoint*.104;
   vec3 colour=texture2D(map,p.zy).rgb*f.x+texture2D(map,p.xz).rgb*f.y+texture2D(map,p.xy).rgb*f.z;
   float fleck=texture2D(map,(p.xz+p.y*.52)*3.28).r;
   float lichen=smoothstep(.22,.89,orientation.y+.76*fleck)*smoothstep(-33.,-15.,rockPoint.y);
   diffuseColor.rgb*=mix(colour*(.96+fleck*.72),vec3(.16,.223,.11)*(.7+fleck),lichen*.756);
 `,
    )
}
export const trim = surface(block, 0xfff4dc, 2.8),
  iron = 0x372c2b,
  gold = 0xeab259,
  dark = 0x211b20
export function art(map, lit = false) {
  const m = lit ? new T.MeshLambertMaterial({ map }) : new T.MeshBasicMaterial({ map })
  m.alphaTest = 0.38
  m.side = T.DoubleSide
  m.vertexColors = true
  return m
}
let data = new Map(),
  region = 'outside'
export const batches = []
export const currentArea = () => region
export const visibleAreas = new Set()
export function group(name) {
  for (const [material, b] of data) {
    const geo = new T.BufferGeometry()
    // Keep positions and UVs at full precision. Packed normals and linear HDR
    // colours save 12 bytes per static vertex, without clipping the bright glass.
    geo.setAttribute('position', new T.Float32BufferAttribute(b.p, 3))
    geo.setAttribute('normal', new T.Int16BufferAttribute(b.n, 3, true))
    geo.setAttribute('uv', new T.Float32BufferAttribute(b.u, 2))
    geo.setAttribute('color', new T.Float16BufferAttribute(b.c, 3))
    geo.setIndex(b.i)
    const mesh = new T.Mesh(geo, material)
    mesh.castShadow = mesh.receiveShadow = !material.isMeshBasicMaterial
    mesh.matrixAutoUpdate = false
    mesh.userData.area = region
    scene.add(mesh)
    batches.push(mesh)
  }
  data.clear()
  region = name
}
const temp = new T.Object3D(),
  pos = new V(),
  norm = new V(),
  nm = new T.Matrix3(),
  tint = new T.Color()
export function add(
  g,
  m,
  x,
  y,
  z,
  w = 1,
  h = 1,
  d = 1,
  rot = 0,
  shade = 1,
  rx = 0,
  rz = 0,
  col = 0xffffff,
) {
  m = solid(m)
  if (!data.has(m)) data.set(m, { p: [], n: [], u: [], c: [], i: [] })
  const b = data.get(m),
    base = b.p.length / 3
  temp.position.set(x, y, z)
  temp.scale.set(w, h, d)
  if (typeof rot === 'number') temp.rotation.set(rx, rot, rz, 'YXZ')
  else temp.quaternion.copy(rot)
  temp.updateMatrix()
  nm.getNormalMatrix(temp.matrix)
  tint.set(col)
  const half = T.DataUtils.toHalfFloat
  const r = half(tint.r * shade),
    green = half(tint.g * shade),
    blue = half(tint.b * shade)
  const underside = g.type === 'BoxGeometry' && h > 1
  const { position: p, normal: n, uv } = g.attributes
  for (let i = 0; i < p.count; i++) {
    pos.fromBufferAttribute(p, i).applyMatrix4(temp.matrix)
    norm.fromBufferAttribute(n, i).applyNormalMatrix(nm)
    b.p.push(pos.x, pos.y, pos.z)
    b.n.push((norm.x * 32767) | 0, (norm.y * 32767) | 0, (norm.z * 32767) | 0)
    let u = uv?.getX(i) || 0,
      v = uv?.getY(i) || 0
    if (m.unit) {
      if (g.type === 'CylinderGeometry' && Math.abs(n.getY(i)) < 0.99999) {
        const { radiusTop, radiusBottom, height } = g.parameters
        u *= PI * (w + d) * Math.max(radiusBottom, radiusTop)
        v *= h * height
      } else if (g.type === 'BoxGeometry' && m === roof && Math.abs(n.getY(i)) > 0.99) {
        // Keep shingle rows horizontal and at a constant scale on pitched roofs.
        if (Math.abs(rx) > Math.abs(rz)) {
          u = p.getX(i) * w
          v = p.getZ(i) * d * Math.sign(-rx || 1)
        } else {
          u = p.getZ(i) * d
          v = p.getX(i) * w * Math.sign(rz || 1)
        }
      } else if (Math.abs(norm.y) > 0.77) {
        u = pos.x
        v = pos.z
      } else {
        u = Math.abs(norm.z) > 0.65 ? pos.x : pos.z
        v = pos.y
      }
      u /= m.unit
      v /= m.unit
    }
    b.u.push(u, v)
    if (underside && p.getY(i) < 0)
      b.c.push(half(tint.r * shade * 0.77), half(tint.g * shade * 0.77), half(tint.b * shade * 0.77))
    else b.c.push(r, green, blue)
  }
  if (g.index) for (let i = 0; i < g.index.count; i++) b.i.push(base + g.index.array[i])
  else for (let i = 0; i < p.count; i++) b.i.push(base + i)
}
const cube = new T.BoxGeometry(),
  plane = new T.PlaneGeometry(),
  sphere = new T.SphereGeometry(1, 10, 7),
  cyls = new Map()
export function box(m, x, y, z, w, h, d, r = 0, s = 1, rx = 0, rz = 0) {
  add(cube, m, x, y, z, w, h, d, r, s, rx, rz)
}
export function panel(m, x, y, z, w, h, r = 0, s = 1, rx = 0) {
  add(plane, m, x, y, z, w, h, 1, r, s, rx)
}
export function ball(m, x, y, z, r, h = r, d = r) {
  add(sphere, m, x, y, z, r, h, d)
}
export function cyl(m, x, y, z, r, h, top = r, N = 12, shade = 1) {
  let k = top / r + ',' + N
  if (!cyls.has(k)) cyls.set(k, new T.CylinderGeometry(top / r, 1, 1, N))
  add(cyls.get(k), m, x, y, z, r, h, r, 0, shade)
}
const axis = new V(0, 1, 0)
export function beam(m, a, b, r, d = r) {
  const v = new V(...b).sub(new V(...a)),
    l = v.length(),
    q = new T.Quaternion().setFromUnitVectors(axis, v.normalize())
  box(m, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2, r, l, d, q)
}
export function blockAt(x, z, w, d, y = 0, h = 3) {
  blockers.push({ x, z, w: w / 2 + 0.29, d: d / 2 + 0.29, y: y - 0.15, top: y + h })
}
export function ring(m, x, y, z, r, t, rot = 0, rx = 0) {
  add(new T.TorusGeometry(r, t, 6, 32), m, x, y, z, 1, 1, 1, rot, 1, rx)
}
export function stop(name, x, y, z, yaw = 0, pitch = 0, type = 'Ground Floor') {
  places.push({ name, x, y, z, yaw, pitch, type })
}
const halo = canvas(128, 128, (c) => {
  const g = c.createRadialGradient(64, 64, 0, 64, 64, 64)
  for (let [t, a] of [
    [0, 1],
    [0.08, 0.88],
    [0.22, 0.42],
    [0.45, 0.12],
    [1, 0],
  ])
    g.addColorStop(t, 'rgba(255,255,255,' + a + ')')
  c.fillStyle = g
  c.fillRect(0, 0, 128, 128)
})
export function glow(x, y, z, size, color = 0xff9a38, opacity = 0.7) {
  glows.push({ x, y, z, size, color, opacity, region })
}
export function finishLights() {
  const pool = []
  for (let i = 0; i < 95; i++) {
    const s = new T.Sprite(
      new T.SpriteMaterial({
        map: halo,
        blending: T.AdditiveBlending,
        depthWrite: false,
        transparent: true,
      }),
    )
    scene.add(s)
    pool.push(s)
  }
  const points = [0, 1, 2].map(() => {
    const light = new T.PointLight(0xff923e, 0, 7, 1.65)
    scene.add(light)
    return light
  })
  frames.push((t, camera) => {
    const p = camera.position
    let i = 0
    for (const g of glows) {
      g.dist = (p.x - g.x) ** 2 + (p.z - g.z) ** 2 + (p.y - g.y) ** 2
    }

    glows.sort((a, b) => a.dist - b.dist)
    for (const g of glows) {
      if (i === pool.length) break
      const dist = g.dist
      if (dist > 10000) break
      if (!visibleAreas.has(g.region)) continue
      if (g.region.startsWith('room') && (dist > 490 || Math.abs(p.y - g.y) > 5.3)) continue
      const s = pool[i++]
      s.visible = true
      s.position.set(g.x, g.y, g.z).lerp(p, Math.min(0.45, (g.size * 0.14) / Math.sqrt(dist)))
      s.scale.setScalar(g.size * (1 + 0.04 * Math.sin(t * 4.2 + g.x * 2.7 + g.z)))
      s.material.color.set(g.color)
      s.material.opacity =
        g.opacity *
        T.MathUtils.smoothstep(dist, 0.36, 3.24) *
        (camera.userData.daylight &&
        ['bridge', 'gate', 'lakeshore', 'eastern', 'western', 'castle', 'gardens', 'pitch'].includes(
          g.region,
        )
          ? 0.071
          : camera.userData.lake
            ? 0.69
            : g.region === 'lakeshore'
              ? 0.29
              : 0.48)
    }
    while (i < pool.length) pool[i++].visible = false
    let n = 0
    for (const g of glows) {
      if (n >= points.length || g.dist > 190) break
      if (!visibleAreas.has(g.region)) continue
      if (g.size < 2.5 || Math.abs(p.y - g.y) > 4.5) continue
      const l = points[n++]
      l.position.set(g.x, g.y, g.z)
      l.intensity = Math.min(1, (190 - g.dist) / 80) * (g.size > 5 ? 13 : 4.8)
    }
    while (n < points.length) points[n++].intensity = 0
  })
}
const shade = art(halo)
shade.alphaTest = 0
shade.transparent = true
shade.depthWrite = false
shade.color.set(0x110907)
shade.opacity = 0.8
export function contact(x, y, z, w, d) {
  panel(shade, x, y + 0.058, z, w * 1.83, d * 1.83, 0, 1, -PI / 2)
}
const spot = art(halo)
spot.alphaTest = 0
spot.transparent = true
spot.blending = T.AdditiveBlending
spot.depthWrite = false
spot.color.set(0xff8627)
spot.opacity = 0.158
export function pool(x, y, z, w, d = w) {
  panel(spot, x, y + 0.012, z, w, d, 0, 1, -PI / 2)
}
export function lamp(x, y, z, s = 1) {
  for (const [h, r, b, t] of [
    [0, 0.21, 0.1, 0.23],
    [0.1, 0.15, 0.18, 0.1],
    [0.23, 0.12, 0.09, 0.23],
    [0.31, 0.23, 0.06, 0.23],
    [0.85, 0.29, 0.08, 0.29],
    [0.99, 0.29, 0.23, 0.055],
    [1.14, 0.058, 0.14, 0],
  ])
    cyl(iron, x, y + h * s, z, r * s, b * s, t * s, 6)
  cyl(bright(0xffdc83), x, y + 0.574 * s, z, 0.19 * s, 0.47 * s, 0.253 * s, 6)
  for (let i = 0; i < 6; i++) {
    const a = (PI * i) / 3
    beam(
      iron,
      [x + Math.sin(a) * 0.2 * s, y + 0.33 * s, z + Math.cos(a) * 0.2 * s],
      [x + Math.sin(a) * 0.265 * s, y + 0.82 * s, z + Math.cos(a) * 0.265 * s],
      0.03 * s,
    )
  }
  for (let h of [0.29, 0.82, 1.1])
    cyl(gold, x, y + h * s, z, (h === 1.1 ? 0.085 : 0.248) * s, 0.032 * s, undefined, 6)
  glow(x, y + 0.6 * s, z, 3.8 * s)
}
