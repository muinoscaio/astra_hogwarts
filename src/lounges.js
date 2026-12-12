import {
  T,
  lion,
  PI,
  V,
  scene,
  frames,
  box,
  cyl,
  ring,
  beam,
  ball,
  art,
  panel,
  add,
  bright,
  canvas,
  blockAt,
  glow,
  range,
  rand,
  wood,
  floor,
  wall,
  trim,
  stone,
  gold,
  iron,
  dark,
  contact,
  pool,
} from './world.js'
import {
  S,
  tex,
  finish,
  soft,
  lathe,
  column,
  turned,
  tube,
  vault,
  textile,
  drape,
  armchair,
  runner,
  chandelier,
  prop,
  vista,
  walnut,
  oak,
  brass,
  marble,
  parquet,
  plaster,
} from './craft.js'
import { arch, rose, windowAt } from './art.js'
import { standard } from './standards.js'
const fireUniform = { value: 0 }
export const fire = new T.ShaderMaterial({
  uniforms: { time: fireUniform },
  transparent: true,
  depthWrite: false,
  blending: T.AdditiveBlending,
  side: T.DoubleSide,
  vertexShader:
    'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader: `
uniform float time;varying vec2 v;
float hash(vec2 p){return fract(sin(dot(p,vec2(11.91,73.47)))*43758.53);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
void main(){vec2 p=v*vec2(9.,3.);p.y-=time*2.8;p.x+=1.6*n(p*.61);float a=n(p)*.6+n(p*2.5)*.25+n(p*6.)*.15;
float f=smoothstep(.14,.65,a+.27-v.y*.83-2.85*pow(abs(v.x-.5),3.));gl_FragColor=vec4(1.,.115+f*f*.55,f*f*f*.18,f*smoothstep(.0,.09,v.y));}`,
})
const lights = []
function beamLight(x, y, z, col, power, r = 12, flame = false) {
  lights.push({ x, y, z, col, power, r, flame })
}
export function lightRooms() {
  const points = [0, 1, 2, 3].map(() => {
    const l = new T.PointLight(0xffffff, 0, 12, 1.68)
    scene.add(l)
    return l
  })
  frames.push((t, c) => {
    fireUniform.value = t
    let i = 0
    for (const g of lights) {
      if (
        Math.abs(c.position.y - g.y) > 5.5 ||
        Math.abs(c.position.x - g.x) > 11 ||
        Math.abs(c.position.z - g.z) > 17
      )
        continue
      let l = points[i++]
      l.color.setHex(g.col)
      l.position.set(g.x, g.y, g.z)
      l.distance = g.r
      l.intensity = g.power * (g.flame ? 1 + 0.06 * Math.sin(t * 9) + 0.049 * Math.sin(t * 17) : 1)
      if (i === 4) break
    }
    while (i < 4) points[i++].intensity = 0
  })
}
function hearth(x, y, z, s, k) {
  const m = k === 1 ? stone : k === 3 ? plaster : trim
  box(m, x, y + 1.48, z, 4.21, 2.96, 1.61)
  const g = new T.CylinderGeometry(1.38, 2.98, 3.84, 4)
  // Align the four faces before flattening the flue. The mantel ornaments
  // need a flat back rather than a corner poking through their centre.
  g.rotateY(PI / 4)
  g.scale(1, 1, 0.381)
  add(g, m, x, y + 4.75, z)
  box(dark, x, y + 1.27, z + 0.844 * s, 3.05, 2.28, 0.16)
  box(m, x, y + 0.128, z + s, 4.63, 0.25, 1.49)
  for (let a of S) {
    column(x + a * 1.741, y, z + 0.9 * s, 2.64, 0.211, m)
    prop('flame', x + a * 1.56, y + 2.997, z + 0.817 * s, 0.641)
    glow(x + a * 1.56, y + 3.59, z + s, 1.31)
  }
  for (let i of [0, 1, 2, 3])
    box(
      i === 2 ? brass : k === 3 ? oak : m,
      x,
      y + 2.58 + i * 0.109,
      z + 0.44 * s,
      4.36 + i * 0.108,
      0.12,
      1.68 + i * 0.07,
    )
  for (let i = 0; i < 11; i++) {
    const a = i * 0.84
    beam(
      i % 2 ? 0x40201a : 0x25131a,
      [x + Math.sin(a) * 1.19, y + 0.32, z + s * (1.22 + 0.32 * Math.cos(a))],
      [x + Math.cos(a) * 0.76, y + 0.54, z + s * 1.26],
      0.161,
    )
  }
  for (let i = 0; i < 9; i++) box(iron, x + (i - 4) * 0.29, y + 0.464, z + s * 1.59, 0.042, 0.43, 0.046)
  box(iron, x, y + 0.581, z + s * 1.59, 2.39, 0.057, 0.065)
  panel(fire, x, y + 1.22, z + 1.15 * s, 2.93, 1.95)
  panel(fire, x, y + 0.941, z + 1.379 * s, 2.24, 1.26)
  glow(x, y + 0.78, z + 1.58 * s, 5.38, 0xff761c, 0.91)
  pool(x, y + 0.07, z + s * 2.34, 7)
  beamLight(x, y + 1.02, z + s * 1.81, 0xff7324, 33, 11, true)
  blockAt(x, z + s * 0.69, 4.38, 1.93, y)
}
function books(x, y, z, n = 4) {
  for (let i = 0; i < n; i++) {
    let a = rand() * 0.42 - 0.21
    box(
      [0x642523, 0x234037, 0x271f1e, 0x976233][i % 4],
      x,
      y + 0.055 + i * 0.114,
      z,
      0.53,
      0.112,
      0.343,
      a,
    )
    box(0xd6b681, x, y + 0.055 + i * 0.114, z, 0.51, 0.071, 0.352, a)
  }
}
function bench(x, y, z, k, dir = 1) {
  const m = finish('hide', [0x8e2c20, 0x153933, 0x284973, 0xc48035][k], 1.17, 0x594c40)
  soft(walnut, x, y + 0.282, z, 3.39, 0.35, 1.05, 0.112)
  soft(m, x, y + 0.881, z - dir * 0.398, 3.31, 1.15, 0.367, 0.157, 0, -dir * 0.12)
  for (let i of [-1, 0, 1]) soft(m, x + i * 0.988, y + 0.529, z + dir * 0.103, 0.978, 0.241, 0.84, 0.112)
  for (let i = -6; i <= 6; i++)
    for (let j of [0, 1])
      ball(brass, x + i * 0.219, y + 1.212 - j * 0.215, z - dir * (0.239 - j * 0.027), 0.027)
  for (let a of S) {
    soft(m, x + a * 1.57, y + 0.65, z, 0.293, 0.742, 1.13, 0.143)
    soft(
      finish('velvet', 0xe4ba75, 1),
      x + a * 1.09,
      y + 0.88,
      z,
      0.56,
      0.55,
      0.187,
      0.092,
      0,
      -dir * 0.28,
      a * 0.28,
    )
  }
  contact(x, y + 0.034, z, 4.1, 1.53)
  blockAt(x, z, 3.42, 1.08, y)
}
function studyTable(x, y, z, h = 0.74) {
  prop('gothic', x, y, z, h, 0.1, true)
  books(x - 0.33, y + h, z + 0.12, 3)
  prop('flame', x + 0.392, y + h, z - 0.21, 0.524)
  glow(x + 0.39, y + h + 0.481, z - 0.22, 1.51)
  cyl(0xddc29a, x + 0.378, y + h + 0.066, z + 0.29, 0.089, 0.137, 0.107)
  ring(brass, x + 0.48, y + h + 0.081, z + 0.29, 0.059, 0.012)
}
function timberRoof(x, y, z, h = 6.05) {
  for (let j = -2; j <= 2; j++) {
    let Z = z + j * 3
    box(walnut, x, y + h - 0.16, Z, 12.1, 0.33, 0.32)
    for (let s of S) {
      tube(
        walnut,
        [
          [x + s * 5.72, y + h - 2.29, Z],
          [x + s * 5.15, y + h - 1.23, Z],
          [x + s * 3.21, y + h - 0.32, Z],
          [x + s * 0.02, y + h - 0.09, Z],
        ],
        0.172,
      )
      column(x + s * 5.71, y, Z, h - 1.98, 0.177, walnut)
      for (let a = 0; a < 3; a++) box(walnut, x + s * (1 + 2 * a), y + h + 0.12, Z, 0.16, 0.21, 3.11)
    }
  }
  box(wood, x, y + h + 0.26, z, 12.35, 0.22, 15.45)
}
function skyDome(x, y, z) {
  const map = canvas(1536, 768, (c, w, h) => {
    let g = c.createLinearGradient(0, 0, 0, h)
    g.addColorStop(0, '#0c142c')
    g.addColorStop(0.73, '#243c6a')
    g.addColorStop(1, '#6f819e')
    c.fillStyle = g
    c.fillRect(0, 0, w, h)
    for (let j = 0; j < 1811; j++) {
      let a = rand() * w,
        b = rand() * h
      c.fillStyle = j % 3 ? '#b7d4ed' : '#e6ba73'
      c.fillRect(a, b, 1 + (j % 3), 2)
    }
    c.strokeStyle = '#d3b689'
    c.lineWidth = 2.3
    for (let i = 0; i < 12; i++) {
      c.beginPath()
      c.moveTo(i * 128, 0)
      c.lineTo(i * 128, h)
      c.stroke()
    }
    for (let i = 0; i < 7; i++) {
      c.beginPath()
      c.moveTo(0, 480 + i * 39)
      c.lineTo(w, 480 + i * 39)
      c.stroke()
    }
    c.fillStyle = '#ffe3ad'
    c.font = '42px serif'
    for (let j = 0; j < 12; j++) c.fillText(String.fromCodePoint(0x2648 + j, 0xfe0e), j * 128 + 39, 458)
  })
  add(new T.SphereGeometry(1, 64, 27, 0, PI * 2, 0, PI / 2), art(map), x, y + 4.18, z, 6.16, 2.47, 6.16)
  for (let i = 0; i < 12; i++) {
    let a = (PI * i) / 6
    const path = []
    for (let j = 0; j < 10; j++) {
      let b = (j * PI) / 18
      path.push([
        x + 6 * Math.cos(a) * Math.cos(b),
        y + 4.19 + 2.41 * Math.sin(b),
        z + 6 * Math.sin(a) * Math.cos(b),
      ])
    }
    tube(brass, path, 0.044)
  }
}
function serpentRelief(x, y, z) {
  const silver = 0xb1c5c4
  add(new T.CylinderGeometry(0.64, 0.64, 0.41, 40), 0x14352f, x, y, z + 0.211, 1, 1, 1, 0, 1, PI / 2)
  ring(silver, x, y, z, 0.64, 0.039)
  ring(silver, x, y, z, 0.574, 0.014)
  const path = [
    [-0.203, 0.253],
    [-0.046, 0.385],
    [0.298, 0.278],
    [0.257, 0.085],
    [-0.226, -0.014],
    [-0.303, -0.239],
    [0.116, -0.358],
    [0.276, -0.206],
    [0.118, -0.114],
  ]
  tube(
    silver,
    path.map(([u, v]) => [x + u, y + v, z - 0.018]),
    0.052,
    40,
    9,
  )
  ball(silver, x - 0.205, y + 0.219, z - 0.019, 0.087, 0.115, 0.068)
  ball(bright(0x42e0ab), x - 0.243, y + 0.232, z - 0.081, 0.018)
}
function starChart(x, y, z) {
  // The woven sky mirrors the twelve sectors of the dome overhead.
  const map = canvas(768, 768, (c) => {
    c.translate(384, 384)
    const arc = (r, weight, ink) => {
      c.beginPath()
      c.arc(0, 0, r, 0, 2 * PI)
      c.lineWidth = weight
      c.strokeStyle = ink
      c.stroke()
    }
    const star = (X, Y, r) => {
      c.beginPath()
      for (let n = 0; n < 16; n++) {
        const d = r * (n % 2 ? 0.22 : n % 4 ? 0.58 : 1)
        c.lineTo(X + Math.cos((n * PI) / 8) * d, Y + Math.sin((n * PI) / 8) * d)
      }
      c.closePath()
      c.fillStyle = '#edc789'
      c.fill()
    }
    arc(229, 297, '#172f57')
    for (const r of [88, 132, 176, 312, 363, 376]) arc(r, 3, '#c1915c')
    for (let i = 0; i < 12; i++) {
      c.rotate(PI / 6)
      star(0, 339, 19)
      for (let j = -2; j <= 2; j++) if (j) star(34 * j, 338 - j * j * 1.55, 6)
      c.beginPath()
      for (let j = 0; j < 6; j++) c.lineTo(-34 + j * 14, 204 + j * 16 + Math.sin(2 * i + j * 6.9) * 17)
      c.lineWidth = 1.7
      c.strokeStyle = '#94b5d5'
      c.stroke()
      for (let j = 0; j < 6; j++)
        star(-34 + j * 14, 204 + j * 16 + Math.sin(2 * i + j * 6.9) * 17, j % 3 ? 6 : 12)
      star(0, 155, 18)
    }
  })
  panel(art(map, true), x, y + 0.078, z, 5.88, 5.88, 0, 1, -PI / 2)
}
function hangingBowl(x, y, z, base) {
  // Each copper bowl has a three-point sling, a rolled lip and trailing vines.
  for (let i = 0; i < 3; i++) {
    const a = (i * 2 * PI) / 3
    const u = Math.cos(a),
      v = Math.sin(a)
    beam(brass, [x, y + base, z], [x + u * 0.42, y + 3.09, z + v * 0.42], 0.017)
    const vine = []
    for (let n = 0; n <= 6; n++) {
      const d = 0.432 + 0.068 * Math.sin(n * 0.51)
      const X = x + u * d,
        Z = z + v * d,
        Y = y + 3.128 - n * (0.089 + 0.022 * i)
      vine.push([X, Y, Z])
      if (n > 0) {
        const b = (n % 2 ? 1 : -1) * 0.026
        ball(0x66893d, X + b * v, Y, Z - b * u, 0.036, 0.069, 0.036)
      }
    }
    tube(0x486437, vine, 0.014, 8, 4)
  }
  cyl(0xa56432, x, y + 2.96, z, 0.24, 0.3, 0.451, 18)
  ring(brass, x, y + 3.098, z, 0.448, 0.027, 0, PI / 2)
  prop('fern', x, y + 3.045, z, 0.754)
}
export function lounge(x, y, z, k, s, shelf) {
  const back = z - s * 6.87,
    rot = s === 1 ? 0 : PI
  box(k === 1 ? stone : k === 2 ? marble : parquet, x, y + 0.016, z, 12.02, 0.045, 15.17)
  if (k === 0) {
    timberRoof(x, y, z)
    hearth(x, y, back, s, k)
    for (let a of S) {
      textile(
        x + a * 3.84,
        y + 3.36,
        back - 0.51,
        2.81,
        4.68,
        0,
        a === 1 ? 'unicorn' : 'redArt',
        0xffd8bb,
      )
      standard(k, x + a * 3.84, y + 5.27, back - 0.14, 2.26, 3.78, rot, -0.73)
      textile(x + a * 5.62, y + 3.33, z, 4.78, 4.21, (-a * PI) / 2, 'forestArt', 0xffb890)
      for (let j of [-1, 1]) {
        const U = z + j * 4.48
        vista(x + a * 5.68, y + 3.06, U, 2.45, 3.84, (-a * PI) / 2, 'forest', j + 2)
        for (let b of S) {
          drape(
            x + a * 5.45,
            y + 3.06,
            U + b * 1.06,
            0.83,
            4.46,
            PI / 2,
            finish('velvet', 0xbe3434, 1.47),
            b,
          )
          const tieX = x + a * 5.298,
            tieZ = U + b * 0.86
          tube(
            brass,
            [
              [tieX, y + 2.53, tieZ + 0.152],
              [tieX - a * 0.063, y + 2.408, tieZ],
              [tieX, y + 2.53, tieZ - 0.152],
            ],
            0.015,
          )
          ball(brass, tieX - a * 0.063, y + 2.368, tieZ, 0.048)
          cyl(brass, tieX - a * 0.063, y + 2.247, tieZ, 0.071, 0.183, 0.029)
        }
      }
    }
    prop('clock', x - 4.82, y, back + 2.12, 2.88, PI + 0.39, true)
    const carving = art(
      canvas(384, 432, (c) => {
        c.drawImage(lion, 0, 0, 384, 432)
        c.globalCompositeOperation = 'source-in'
        c.fillStyle = '#be9864'
        c.fillRect(0, 0, 384, 432)
      }),
      true,
    )
    add(
      new T.CylinderGeometry(0.814, 0.814, 0.43, 48),
      walnut,
      x,
      y + 4.2,
      back + 0.72,
      1,
      1,
      1,
      0,
      1,
      PI / 2,
    )
    panel(carving, x, y + 4.217, back + 0.952, 1.04, 1.17)
    ring(brass, x, y + 4.2, back + 0.941, 0.819, 0.042)
    for (let a of S) {
      const px = x + 4.49 * a,
        pz = z + 5.99
      box(wall, px, y + 3.14, pz, 4.13, 6.31, 0.26, a * PI * 0.25)
      textile(
        px - 0.143 * a,
        y + 3.49,
        pz - 0.174,
        3.51,
        4.61,
        a * PI * 0.25,
        a === 1 ? 'unicorn' : 'forestArt',
      )
      blockAt(px, pz, 2.23, 2.19, y)
    }
    prop('horse', x - 1.02, y + 3.04, back + 0.981, 0.543)
    // A carved wooden radio and brass tuning dials on the mantel.
    soft(walnut, x + 0.57, y + 3.322, back + 0.914, 0.898, 0.614, 0.351, 0.117)
    for (let j = -3; j <= 3; j++)
      box(iron, x + 0.56 + j * 0.079, y + 3.381, back + 1.099, 0.034, 0.31, 0.022)
    for (let j of S) ball(brass, x + 0.57 + j * 0.286, y + 3.13, back + 1.102, 0.056)
    prop('tea', x - 4.578, y, z + 0.84, 0.731, 0, true)
    books(x - 4.61, y + 0.748, z + 0.96, 2)
    prop('flame', x - 4.475, y + 0.743, z + 0.49, 0.46)
    prop('case', x + 4.1, y, back + 1.68, 0.82, -0.32, true)
    runner(x, y, z, 7.29, 9.92)
    armchair(x - 2.31, y, z - 0.62, 0.94, 4)
    armchair(x + 2.43, y, z - 0.42, -1.08, 0)
    armchair(x - 2.24, y, z + 2.29, 2.23, 0)
    armchair(x + 2.25, y, z + 2.53, -2.18, 4)
    studyTable(x, y, z + 0.56)
    shelf(x + 5.16, y, z + 1.16, -PI / 2, 2.45, 2.72)
    chandelier(x, y + 3.69, z, 1.37, 2.5)
    // Reading nook and a pinboard with pinned notes.
    box(walnut, x + 3.49, y + 2.17, z + 7.51, 2.36, 1.83, 0.13)
    for (let n = 0; n < 8; n++) {
      let A = x + 2.78 + (n % 4) * 0.466,
        B = y + 1.77 + Math.floor(n / 4) * 0.739
      box(0xe2c99a, A, B, z + 7.39, 0.406, 0.576, 0.018, 0, 0.87, 0, 0.161 * Math.sin(n))
      ball(brass, A, B + 0.186, z + 7.371, 0.029)
    }
    beamLight(x + 3, y + 2.52, z, 0xffb457, 17)
    beamLight(x - 4.48, y + 3, z + 3, 0xffbc7d, 21)
  } else if (k === 1) {
    hearth(x, y, back, s, k)
    for (let j = -1; j <= 1; j++)
      for (let b of S) vault(x + b * 2.93, y, z + j * 5.02, 5.86, 5.02, 3.48, 1.89, stone, trim)
    for (let j of [-1, 1]) {
      for (let a of S) {
        let A = x + a * 4.78,
          Z = z + 4.23 * j
        column(A, y, Z, 3.61, 0.278, stone)
        blockAt(A, Z, 0.8, 0.8, y)
        vista(x + a * 5.79, y + 2.22, Z, 2.72, 3.72, PI / 2, 'sea')
      }
      chandelier(x, y + 3.56, z + 3.1 * j, 1.13, 1.92, 9, true)
      beamLight(x + j * 3.83, y + 2.22, z + j * 3.29, 0x4bf9d8, 29)
    }
    for (let a of S) {
      standard(k, x + 3.51 * a, y + 4.47, back + 0.31, 2.02, 3.57, rot, -0.57)
      prop('statue', x + 4.86 * a, y, back + 0.98 * s, 2.46, PI - a * 0.32, true)
    }
    serpentRelief(x, y + 3.77, back - 0.93)
    for (let a of S) {
      const X = x + a * 5.55
      shelf(X, y, z, (-a * PI) / 2, 2.38, 2.61)
      prop('vase', X, y + 2.74, z, 0.93)
      for (let i of S) prop('flame', X, y + 2.74, z + i * 0.769, 0.57)
    }
    runner(x, y, z, 6.88, 8.26, 'blueRug', 0x84c6af)
    bench(x, y, z + 2.99, 1, -1)
    studyTable(x, y, z + 0.87)
    for (let a of S) armchair(x + 2.36 * a, y, z - 0.52, -1.24 * a, 1, true)
  } else if (k === 2) {
    skyDome(x, y, z)
    for (let j = 0; j < 16; j++) {
      const a = (j * PI) / 8,
        u = Math.sin(a),
        v = Math.cos(a)
      if (!j) continue
      const X = x + u * 5.78,
        Z = z + v * 5.78,
        R = PI + a
      box(plaster, X, y + 2.11, Z, 2.41, 4.36, 0.27, R)
      if (j === 7 || j === 9) {
        standard(k, X - u * 0.41, y + 3.91, Z - v * 0.41, 1.713, 3.01, R, -0.34)
      } else if (j > 3 && j < 13 && j !== 8) {
        vista(X - u * 0.17, y + 2.37, Z - v * 0.17, 1.94, 3.37, R, 'forest', j)
        arch(X - u * 0.19, y + 0.66, Z - v * 0.19, 2.01, 1.93, 1.47, R, 0.129, 0.22, trim)
      } else if (j !== 8) shelf(X - u * 0.41, y, Z - v * 0.41, R, 1.81, 2.79)
      const b = a + 0.19635
      column(x + Math.sin(b) * 5.47, y, z + Math.cos(b) * 5.47, 4.22, 0.153)
    }
    for (let j = 0; j < 3; j++)
      ring(j === 1 ? trim : brass, x, y + 4.13 + 0.106 * j, z, 5.5, 0.095, 0, PI / 2)
    prop('statue', x, y + 0.56, z - 4.51, 2.95, 0, true)
    cyl(trim, x, y + 0.27, z - 4.51, 1.29, 0.54, 1.16, 24)
    runner(x, y, z, 6.31, 7.12, 'blueRug', 0x7194de)
    starChart(x, y, z)
    for (let j of [1.12, 1.39, 2.94]) ring(brass, x, y + 0.082, z, j, 0.025, 0, PI / 2)
    prop('tea', x, y, z, 1.03, 0.18, true)
    for (let j = 0; j < 5; j++)
      ring(brass, x, y + 1.826, z, 0.66 + j * 0.062, 0.019, j * 0.617, j * 0.44)
    ball(bright(0xf7dda5), x, y + 1.826, z, 0.217)
    glow(x, y + 1.826, z, 2.05)
    for (let a of S) {
      armchair(x + 2.46 * a, y, z + 0.22, -a * 1.32, 2, true)
      beamLight(x + a * 3, y + 3, z - 2, 0xa1cdff, 27)
      prop('vase', x + a * 3.7, y, z + 2.46, 1.41)
    }
    chandelier(x, y + 4.51, z, 1.34, 2.07)
  } else {
    for (let j of [-1, 0, 1]) vault(x, y, z + 5 * j, 11.8, 5, 2.88, 1.53, plaster, oak)
    for (let j of [-1, 1])
      for (let a of S) {
        const X = x + a * 5.67,
          Z = z + j * 3.86
        vista(X, y + 2.11, Z, 2.42, 2.42, PI / 2, 'meadow', j + 2, true)
        for (let b of S) {
          prop('fern', X - a * 0.76, y + 0.48, Z + b * 1.35, 0.89)
          lathe(
            oak,
            X - a * 0.76,
            y,
            Z + b * 1.35,
            [
              [0.28, 0],
              [0.44, 0.5],
              [0.44, 0.56],
            ],
            1,
            1,
          )
          hangingBowl(x + a * 3.52, y, Z + b, j === b ? 4.426 : 4.128)
        }
      }
    hearth(x, y, back, s, k)
    for (let a of S) {
      standard(k, x + a * 3.55, y + 3.874, z + 1.13, 1.494, 1.69, rot, 0.46)
      vista(x + a * 3.99, y + 2.01, back - 0.38, 2.72, 2.72, 0, 'meadow', a + 2, true)
      beamLight(x + a * 3.48, y + 2.38, z + 4.51, 0xffdd83, 26)
      shelf(x + a * 5.41, y, z, (-a * PI) / 2, 2.75, 2.63)
    }
    runner(x, y, z, 7.62, 6.14, 'carpet', 0xffce89)
    bench(x, y, z + 2.27, 3, -1)
    for (let a of S) armchair(x + 2.48 * a, y, z - 0.48, -a * 1.04, 3)
    prop('tea', x, y, z + 0.28, 0.81, 0, true)
    prop('vase', x, y + 0.81, z + 0.28, 0.482)
    prop('fern', x, y + 1.17, z + 0.28, 0.34)
    chandelier(x, y + 3.21, z, 1.18, 1.24, 9)
  }
}
