import { pupil } from './students.js'
import { walk } from './navigation.js'
import { T, scene, frames, PI, canvas } from './world.js'
import { grand, CX, CZ } from './grand.js'
const materialCache = new Map(),
  sphere = new T.SphereGeometry(1, 16, 12),
  cube = new T.BoxGeometry()
const cloth = [0x99232c, 0x155546, 0x254580, 0xdd9529]
const skins = [0xeab589, 0x925c3d, 0xcc8b5b, 0xecbd9e, 0x82452d]
const hairs = [0x321d18, 0x1a1418, 0x532619, 0xc19256, 0x1a1211]
const spectral = new T.ShaderMaterial({
  transparent: true,
  depthWrite: false,
  side: T.FrontSide,
  uniforms: { time: { value: 0 } },
  vertexShader: `varying vec3 n;varying vec3 eye;varying vec3 v;void main(){
 v=position;n=normalMatrix*normal;vec4 p=modelViewMatrix*vec4(position,1.0);eye=-p.xyz;gl_Position=projectionMatrix*p;}`,
  fragmentShader: `varying vec3 n;varying vec3 eye; varying vec3 v;uniform float time;
 void main(){float edge=pow(1.-abs(dot(normalize(n),normalize(eye))),1.65);
 float edgeLight=.2+edge*.65+.21*max(dot(normalize(n),normalize(vec3(.2,.65,.6))),0.);
 float fade=smoothstep(.39,2.26,length(eye));
 gl_FragColor=vec4(mix(vec3(.11,.31,.47),vec3(.71,.92,1.),edgeLight),(.115+edgeLight*.48)*fade);
 #include <colorspace_fragment>
 }`,
})
const mist = canvas(64, 64, (c) => {
  const g = c.createRadialGradient(32, 32, 0, 32, 32, 32)
  g.addColorStop(0, '#e6ffff')
  g.addColorStop(0.32, '#9adfff66')
  g.addColorStop(1, '#79dcff00')
  c.fillStyle = g
  c.fillRect(0, 0, 64, 64)
})
function group(parent, x = 0, y = 0, z = 0) {
  const g = new T.Group()
  parent.add(g)
  g.position.set(x, y, z)
  return g
}
function form(parent, geo, color, x, y, z, w, h, d, angle = 0) {
  if (typeof color === 'number') {
    if (!materialCache.has(color)) materialCache.set(color, new T.MeshLambertMaterial({ color }))
    color = materialCache.get(color)
  }
  const m = new T.Mesh(geo, color)
  m.position.set(x, y, z)
  m.scale.set(w, h, d)
  m.rotation.z = angle
  parent.add(m)
  return m
}
const ellipse = (p, m, ...args) => form(p, sphere, m, ...args)
const block = (p, m, ...args) => form(p, cube, m, ...args)
function fabric(top, hem, h, ghost) {
  const g = new T.CylinderGeometry(top, hem, h, 48, 12, true)
  const p = g.attributes.position
  for (let i = 0; i < p.count; i++) {
    const a = Math.atan2(p.getX(i), p.getZ(i)),
      k = 0.5 - p.getY(i) / h,
      fold = 1 + 0.064 * Math.sin(a * 13) * k + 0.052 * Math.cos(a * 7)
    p.setXYZ(
      i,
      p.getX(i) * fold,
      p.getY(i) + k ** 6 * Math.sin(a * 6) * (ghost ? 0.12 : 0.032),
      p.getZ(i) * 0.76 * fold - k ** 3 * (ghost ? 0.34 : 0.1),
    )
  }
  g.computeVertexNormals()
  return g
}
const luminous = spectral,
  pupils = 0x201b1b
function spirit(i) {
  const ghost = true,
    seated = false
  const root = group(scene),
    j = i % 5,
    skin = ghost ? spectral : skins[j],
    hair = ghost ? spectral : hairs[j],
    uniform = ghost ? spectral : 0x20212a,
    trim = ghost ? luminous : cloth[i % 4]
  const shoulders = group(root, 0, seated ? 1.01 : 1.34, 0)
  const head = group(shoulders, 0, 0.238, 0.023)
  ellipse(head, skin, 0, 0.014, 0, 0.145, 0.188, 0.149)
  ellipse(head, skin, 0, -0.06, 0.033, 0.115, 0.101, 0.12)
  ellipse(head, hair, 0, 0.087, -0.036, 0.163, 0.153, 0.16)
  ellipse(head, hair, 0, 0.173, 0.032, 0.14, 0.057, 0.113, 0.15)
  ellipse(head, skin, 0, -0.018, 0.148, 0.02, 0.037, 0.028)
  for (let s of [-1, 1]) {
    ellipse(head, skin, 0.142 * s, 0, -0.013, 0.023, 0.045, 0.031)
    ellipse(head, ghost ? luminous : pupils, 0.055 * s, 0.011, 0.143, 0.014, 0.012, 0.009)
    ellipse(head, hair, 0.059 * s, 0.04, 0.14, 0.04, 0.008, 0.007, -s * 0.09)
    ellipse(head, hair, s * 0.133, 0.075, -0.042, 0.035, 0.106, 0.102)
    if (j % 2 || ghost) ellipse(head, hair, s * 0.111, -0.091, -0.078, 0.057, 0.21, 0.112, 0.12 * s)
  }
  if (!ghost) ellipse(head, 0x844637, 0, -0.082, 0.147, 0.036, 0.006, 0.006)
  if (ghost) {
    for (let k = -3; k <= 3; k++)
      ellipse(
        head,
        spectral,
        k * 0.029,
        -0.155 + 0.011 * Math.abs(k),
        0.105,
        0.032,
        0.166 - 0.022 * Math.abs(k),
        0.063,
        k * 0.11,
      )
    ellipse(head, spectral, 0, 0.081, -0.101, 0.202, 0.254, 0.194)
  }
  ellipse(shoulders, uniform, 0, -0.194, 0, 0.251, 0.322, 0.163)
  ellipse(shoulders, ghost ? spectral : 0xe8d9ba, 0, -0.032, 0.015, 0.192, 0.071, 0.17)
  ellipse(shoulders, trim, 0, -0.08, 0, 0.236, 0.062, 0.204)
  block(shoulders, trim, 0.084, -0.286, 0.161, 0.107, 0.393, 0.027, 0.09)
  for (let n = 0; n < 3; n++)
    block(
      shoulders,
      ghost ? luminous : 0xe9b560,
      0.09 - 0.01 * n,
      -0.35 + n * 0.09,
      0.178,
      0.11,
      0.019,
      0.009,
      0.086,
    )
  const len = ghost ? 1.44 : seated ? 0.51 : 1.03
  const robe = form(
    shoulders,
    fabric(0.21, ghost ? 0.46 : 0.34, len, ghost),
    uniform,
    0,
    -0.31 - len / 2,
    0,
    1,
    1,
    1,
  )
  const legs = [],
    arms = []
  for (let s of [-1, 1]) {
    const a = group(shoulders, s * 0.232, -0.066, 0)
    form(a, new T.CylinderGeometry(0.092, 0.135, 0.54, 12), uniform, 0, -0.252, 0, 1, 1, 1, s * 0.113)
    ellipse(a, skin, s * 0.027, -0.561, 0, 0.058, 0.098, 0.063)
    if (ghost)
      for (let f = -1; f <= 2; f++)
        ellipse(a, skin, s * 0.027 + f * 0.023, -0.64, 0.013, 0.012, 0.073, 0.013, f * 0.08)
    a.rotation.z = s * (ghost ? 0.42 : 0.126)
    arms.push(a)
  }
  {
    const aureole = new T.Sprite(
      new T.SpriteMaterial({
        map: mist,
        color: 0x6fdcff,
        blending: T.AdditiveBlending,
        transparent: true,
        depthWrite: false,
        opacity: 0.27,
      }),
    )
    aureole.scale.set(2.94, 3.83, 1)
    aureole.position.y = 0.95
    root.add(aureole)
    const dust = new T.BufferGeometry(),
      p = new Float32Array(330)
    dust.setAttribute('position', new T.BufferAttribute(p, 3))
    const cloud = new T.Points(
      dust,
      new T.PointsMaterial({
        map: mist,
        size: 0.056,
        blending: T.AdditiveBlending,
        transparent: true,
        depthWrite: false,
        color: 0xabefff,
      }),
    )
    root.add(cloud)
    root.userData.mist = (t, visibility) => {
      aureole.material.opacity = 0.18 * visibility
      cloud.material.opacity = 0.84 * visibility
      for (let j = 0; j < 110; j++) {
        const k = (t * 0.44 + j * 0.763) % 1
        p[j * 3] = Math.sin(j * 222.34 + t * 0.81) * (0.31 + k * 0.42)
        p[j * 3 + 1] = Math.sin(j * 17.7) * 0.49 + 0.42 + 0.55 * k
        p[j * 3 + 2] = -k * 1.86
      }
      dust.attributes.position.needsUpdate = true
    }
  }
  root.scale.setScalar(ghost ? 1.15 : 0.93 + (i % 4) * 0.028)
  return { root, head, shoulders, legs, arms, robe }
}
// The two tracks of a walking pair share a clock. Both walkers turn through
// the same angle at the same time, instead of crossing at the ends of the hall.
function circuit(x0, z0, x1, z1, y, speed, phase, radius, companion = 0) {
  const length = Math.hypot(x1 - x0, z1 - z0)
  const dx = (x1 - x0) / length,
    dz = (z1 - z0) / length
  const heading = Math.atan2(dx, dz)
  const half = length + PI
  return (t) => {
    const metres = t * speed + phase + 0.34 * Math.sin(0.47 * t + phase)
    const d = metres % (2 * half)
    const back = d >= half
    const distance = back ? d - half : d
    const angle = Math.max(0, distance - length)
    const sense = back ? -1 : 1
    const radiusNow = radius + 0.047 * Math.cos(0.89 * t + phase)
    const forward =
      (back ? length : 0) + sense * (Math.min(length, distance) + radiusNow * Math.sin(angle))
    const side = sense * radiusNow * Math.cos(angle)
    const glance = companion * 0.54 * T.MathUtils.smoothstep(Math.cos(t * 0.73 + phase), -0.12, 0.81)
    return [
      x0 + forward * dx + side * dz,
      y,
      z0 + forward * dz - side * dx,
      heading - (back ? PI : 0) - angle,
      glance,
    ]
  }
}

// Keep each walk on the same floor as its route. Let approaching students
// step around the observer without pushing the player or blocking a doorway.
function place(person, x, y, z, heading, p, nearby, dt) {
  const nx = Math.cos(heading),
    nz = -Math.sin(heading)
  const u = p.x - x,
    v = p.z - z
  const distance = Math.hypot(u, v)
  const side = u * nx + v * nz
  const along = v * nx - u * nz
  const nearPlayer = Math.abs(y + 1.21 - p.y) < 1.28 && distance < 2.8
  const pass = nearPlayer && Math.abs(side) < 1.3
  if (!pass) person.yieldSide = 0
  else if (!person.yieldSide) person.yieldSide = side > 0 ? -1 : 1
  const desired =
    person.yieldSide *
    (1 - T.MathUtils.smoothstep(Math.abs(along), 0.53, 2.5)) *
    Math.max(0, 0.99 - Math.abs(side))
  const shift = T.MathUtils.damp(person.shift, desired, 11, dt)
  const pos = person.root.position
  // Try the intended track first. For a crowded track, search parallel to
  // the shoulders, staying within the corridor and avoiding other students.
  const sign = person.yieldSide || 1
  for (let j = 0; j <= 14; j++) {
    const s = j === 0 ? shift : shift + Math.ceil(j / 2) * (j % 2 ? sign : -sign) * 0.156
    if (Math.abs(s) > 1.19) continue
    const X = x + nx * s,
      Z = z + nz * s
    if (nearPlayer && (X - p.x) ** 2 + (Z - p.z) ** 2 < 0.78 ** 2) continue
    if (
      nearby.some(
        (other) => Math.abs(y - other.y) < 1.7 && (X - other.x) ** 2 + (Z - other.z) ** 2 < 0.715 ** 2,
      )
    )
      continue
    if (walk(X, Z, y) !== y) continue
    // North gallery has rails along the inner edge and lamps on the outside.
    if (grand(x, z) && x > -41 && z < -33 && (Z < CZ - 10.53 || Z > CZ - 9.46)) continue
    pos.set(X, y, Z)
    person.shift = s
    nearby.push(pos)
    return true
  }
  return false
}

export const ghosts = []
export function inhabitants() {
  const actors = []
  function person(i, route, ghost = false, seated = false) {
    const h = ghost ? spirit(i) : pupil(i, seated)
    actors.push({ ...h, i, route, ghost, seated, shift: 0, yieldSide: 0, distance: i * 0.19 })
    if (ghost) ghosts.push(h.root)
  }
  person(
    0,
    (t) => [
      CX + 1.88 - 6.65 * Math.sin(t * 0.205),
      5.31 + 0.74 * Math.sin(t * 0.94),
      CZ - 0.56 - 2.21 * Math.sin(t * 0.32),
      -0.67 + 0.42 * Math.sin(t * 0.56),
    ],
    true,
  )
  person(
    1,
    (t) => [
      CX + Math.cos(t * 0.12) * 8,
      11.36 + Math.sin(t * 0.46) * 1.83,
      CZ + 6 * Math.sin(t * 0.12),
      -t * 0.12,
    ],
    true,
  )
  person(
    2,
    (t) => [
      -35 + 19 * Math.sin(t * 0.143),
      0.49 + 0.14 * Math.sin(2 * t),
      5 + 1.03 * Math.cos(t * 0.52),
      (Math.cos(t * 0.143) * PI) / 2,
    ],
    true,
  )
  person(
    3,
    (t) => [
      8.37 * Math.sin(t * 0.14),
      3.21 + 0.38 * Math.cos(t * 0.69),
      -22 - 4 * Math.sin(t * 0.23),
      (Math.cos(t * 0.14) * PI) / 2,
    ],
    true,
  )
  person(4, (t) => [34 + 22 * Math.sin(t * 0.1), -6.42 + 0.12 * Math.cos(3 * t), 5, -PI / 2], true)
  // Class changes in the two wings. Different offsets avoid mirror symmetry.
  for (const sign of [-1, 1]) {
    const start = sign > 0 ? 8.2 : 13.4
    const hallway = (phase, width, partner = 0, floor = 0) =>
      circuit(19.63 * sign, 5, 48.84 * sign, 5, floor, 1.23, start + phase, width, partner)
    const id = sign > 0 ? 0 : 6
    person(id, hallway(0, 0.51, 1))
    person(id + 1, hallway(0.226, 1.407, -1))
    person(id + 2, hallway(13.9, 1.08))
    person(id + 3, hallway(28.2, 0.5, 1))
    person(id + 4, hallway(27.99, 1.388, -1))
    person(id + 5, hallway(43.9, 0.871, 0, 7))
  }
  // Cloister and the two approaches to the school.
  person(3, circuit(0, -5.1, 0, 17.58, 0, 1.051, 5.1, 0.66, 1))
  person(9, circuit(0, -5.1, 0, 17.58, 0, 1.051, 5.37, 1.63, -1))
  person(6, circuit(0, -5.1, 0, 17.58, 0, 1.051, 31.06, 1.121))
  person(2, circuit(0, 30, 0, 90, 0, 1.25, 25.6, 0.64, 1))
  person(8, circuit(0, 30, 0, 90, 0, 1.25, 25.94, 1.61, -1))
  person(7, circuit(0, 30, 0, 90, 0, 1.25, 81.8, 0.99))
  person(13, circuit(0, 111, 0, 146.9, 0, 1.201, 5, 0.439, 1))
  person(4, circuit(0, 111, 0, 146.9, 0, 1.201, 5.286, 1.3, -1))
  person(2, circuit(0, 111, 0, 146.9, 0, 1.201, 46.1, 0.642))
  person(6, circuit(0, 111, 0, 146.9, 0, 1.201, 60.6, 1.09))
  person(1, circuit(57.5, 5, 79.31, 5, 0, 1.134, 9.21, 0.51, 1))
  person(5, circuit(57.5, 5, 79.31, 5, 0, 1.134, 9.5, 1.362, -1))
  person(10, circuit(-65.2, 5, -86, 5, 0, 1.32, 16.28, 0.821))
  person(6, circuit(-68, -33, -68, -52.76, 14, 0.907, 9.27, 0.672))

  for (let i = 0; i < 4; i++) {
    const x = [-7.1, -3.46, 3.46, 7.1][i]
    for (let j = 0; j < 6; j++) {
      const side = j % 2 ? -1 : 1
      const row = j * 2 + (i % 2)
      person(
        i + j * 4,
        () => [
          x + side * 1.043,
          0,
          -17 - row * 1.75 - (row % 2 === 0 ? 0.289 : 0.107),
          (-side * PI) / 2,
        ],
        false,
        true,
      )
    }
  }
  for (let i = 0; i < 6; i++)
    person(
      i,
      circuit(
        CX - 7.56,
        CZ - 9.991,
        CX + 7.56,
        CZ - 9.991,
        3.5 * (i - 1),
        0.946 + i * 0.044,
        i * 6.127,
        0.318,
      ),
    )

  let previousTime = 0
  const nearby = []
  frames.push((t, camera) => {
    const p = camera.position
    const dt = T.MathUtils.clamp(t - previousTime, 0.001, 0.25)
    previousTime = t
    nearby.length = 0
    for (const actor of actors) {
      const { root, i, route, ghost, seated, move, head, arms, robe } = actor
      const [x, y, z, rotation, glance] = route(t)
      const range = Math.hypot(x - p.x, y + 1.12 - p.y, z - p.z)
      const active = root.visible && actor.started
      root.visible =
        range < (seated ? 42 : 34) &&
        Math.abs(p.y - y - 1.12) < (ghost ? 12 : 5.1) &&
        grand(x, z) === grand(p.x, p.z)
      if (!root.visible) {
        actor.shift = actor.yieldSide = 0
        continue
      }
      const prevX = root.position.x,
        prevZ = root.position.z
      if (ghost || seated) {
        root.position.set(x, y, z)
        if (range < (ghost ? 0.91 : 0.73)) {
          root.visible = false
          continue
        }
      } else if (!place(actor, x, y, z, rotation, p, nearby, dt)) {
        root.visible = false
        continue
      }
      root.rotation.y = rotation
      actor.started = true
      if (move) {
        const travel = active ? Math.hypot(root.position.x - prevX, root.position.z - prevZ) : 0
        actor.distance += Math.min(travel, dt * 1.96)
        const stride = active ? T.MathUtils.smoothstep(travel / dt, 0.05, 0.92) : 1
        move(t, actor.distance, stride, glance, range)
      } else {
        head.rotation.y = 0.32 * Math.cos(t * 0.99 + i)
        head.rotation.x = 0.1 * Math.cos(t * 1.3 + i)
        root.userData.mist(t, T.MathUtils.smoothstep(range, 0.95, 3.3))
        robe.rotation.z = 0.093 * Math.sin(t * 1.29)
        arms[0].rotation.x = -0.69 - 0.19 * Math.cos(t * 1.22)
        arms[1].rotation.x = -0.42 + 0.23 * Math.sin(t * 1.22)
      }
    }
  })
}
