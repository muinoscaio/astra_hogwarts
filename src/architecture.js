import { tree } from './grove.js'
import {
  T,
  PI,
  scene,
  frames,
  add,
  box,
  cyl,
  ring,
  beam,
  ball,
  art,
  panel,
  bright,
  canvas,
  blockAt,
  glow,
  lamp,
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
  stop,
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
import { arch, plaque } from './art.js'
const glass = art(tex.glass)
export function nave(a, y) {
  const m = y < 0 ? stone : y > 0 ? plaster : wall
  for (let j = 0; j < 6; j++) {
    const X = a * (16 + ((j + 0.5) * 38) / 6)
    vault(X, y, 5, 38 / 6, 5.41, y < 0 ? 3.61 : 4.14, y < 0 ? 2.01 : 2.34, m, y < 0 ? stone : trim)
    if (j % 2 === 0) chandelier(X, y + 3.91, 5, 0.606, y < 0 ? 1.66 : 2.58, 6, y < 0 && a < 0)
    runner(X, y, 5, 2.45, 6.33, 'runner', y < 0 ? 0x7ab4b0 : a === 1 ? 0xb4c1ff : 0xffdaa9, PI / 2)
    for (let b of S) {
      const z = 5 + b * 2.49
      const x = a * (16 + (j * 38) / 6)
      if (j !== 0 && !(j === 1 && b === 1) && !(j === 3 && b === 1) && !(j === 5 && b === 1)) {
        column(x, y, z, y < 0 ? 3.67 : 4.23, 0.184, y < 0 ? stone : trim)
      }
    }
  }
  for (let j = 0; j < 2; j++) {
    const X = a * (26.67 + 12.67 * j)
    column(X + 2 * a, y, 7.49, 4.17, 0.195)
  }
}
export function chamber(name, kind, x, y, z, w, s, k) {
  const Z = z - s * 7.49,
    R = s === 1 ? 0 : PI
  const wet = kind === 'bath' || kind === 'plants',
    study = kind === 'library' || kind === 'office',
    brew = kind === 'brew'
  if (!wet)
    box(
      brew ? stone : study ? parquet : kind === 'hospital' ? marble : parquet,
      x,
      y + 0.012,
      z,
      w - 0.76,
      0.035,
      15.14,
    )
  if (kind !== 'plants') {
    for (let i = -1; i < 2; i++) {
      for (let a of S)
        if (!study)
          column(x + (w * 0.5 - 0.6) * a, y, z + i * 5.04 - 2.52, 3.76, 0.188, brew ? stone : trim)
      vault(
        x,
        y,
        z + 5.07 * i,
        w - 0.74,
        5.07,
        3.73,
        2.51,
        brew ? stone : plaster,
        study ? walnut : trim,
      )
    }
    if (!study && !brew && kind !== 'beds' && kind !== 'stars') chandelier(x, y + 4.31, z, 0.984, 1.97)
  }
  if (kind === 'library' || kind === 'office') {
    for (let a of S) {
      const X = x + a * (w * 0.5 - 1.32)
      box(walnut, X, y + 4.28, z, 1.86, 0.24, 14.43)
      box(brass, X - a * 0.88, y + 4.48, z, 0.072, 0.105, 14.49)
      for (let b = -2; b <= 2; b++) column(X - a * 0.75, y, z + b * 2.89, 4.2, 0.124, walnut)
      for (let b = 0; b < 48; b++)
        turned(walnut, X - a * 0.88, y + 4.38, z - 6.85 + b * 0.291, 0.62, 0.05)
      box(walnut, X - a * 0.88, y + 5.02, z, 0.12, 0.098, 14.46)
      for (let j = -1; j <= 1; j++)
        textile(
          X - a * 0.08,
          y + 5.19,
          z + 4 * j,
          3.77,
          1.32,
          (-a * PI) / 2,
          j === 0 ? 'forestArt' : 'redArt',
        )
      if (name !== 'Library') armchair(x + a * 2.02, y, z + s * 4.96, -1.5 * a, k)
    }
    if (name === 'Library') prop('clock', x + 4.34, y, z - 5.87, 2.91, -0.18, true)
  }
  if (kind === 'beds' || kind === 'hospital') {
    for (let a of S) {
      prop('case', x + a * w * 0.29, y, z + 2.44, 0.67, 0.28 * a, true)
      for (let i of [-1, 0, 1]) {
        const X = x + a * w * 0.29,
          U = z + i * 4
        for (let b of S) {
          if (kind === 'beds') {
            drape(
              X + a * 0.908,
              y + 2.12,
              U + b * 0.937,
              1.28,
              2.12,
              0,
              finish('velvet', [0xb23228, 0x23765f, 0x294975, 0xe9ac42][k], 0.8),
              a,
            )
            for (let e of S) {
              ball(brass, X + e * 1.45, y + 3.5, U + b * 0.92, 0.098, 0.19, 0.098)
              turned(walnut, X + e * 1.45, y + 0.11, U + b * 0.92, 1.15, 0.11)
            }
          }
        }
        soft(
          finish(
            'velvet',
            kind === 'hospital' ? 0xf5f2dc : [0xc73d37, 0x287466, 0x455882, 0xd79530][k],
            0.87,
          ),
          X - a * 0.43,
          y + 1.05,
          U,
          2.21,
          0.238,
          1.901,
          0.108,
        )
      }
    }
    prop('clock', x, y, Z + s * 0.68, 2.92, R, true)
  }
  if (kind === 'brew') {
    for (let i = -2; i <= 2; i++) {
      const Z = z + i * 2.81
      for (let a of S) column(x + a * (w * 0.5 - 1.18), y, Z, 4.25, 0.183, stone)
    }
    for (let a of S) {
      const X = x + a * 3.92
      panel(glass, X, y + 2.66, Z + s * 0.08, 1.66, 3.78, R)
      for (let j = 0; j < 3; j++)
        arch(
          X,
          y + 0.63,
          Z + s * (0.143 + j * 0.044),
          1.72 + j * 0.26,
          2.54,
          1.38 + j * 0.14,
          0,
          0.135,
          0.203,
        )
      prop('flame', X, y + 0.81, Z + s * 0.69, 1.96)
      glow(X, y + 2.47, Z + s * 0.69, 2.62)
    }
    for (let j of [-1, 1]) chandelier(x, y + 4.03, z + j * 3.68, 1.17, 2.29, 9, true)
    box(walnut, x, y + 0.53, Z + s * 1.56, 3.85, 1.06, 1.45)
    blockAt(x, Z + s * 1.56, 3.85, 1.45, y)
    prop('vase', x + 0.85, y + 1.07, Z + s * 1.54, 0.52)
    prop('flame', x - 1.31, y + 1.07, Z + s * 1.54, 0.813)
  }
  if (kind === 'music' || kind === 'trophy') {
    for (let a of S)
      for (let j = -1; j <= 1; j++) {
        const X = x + a * 3.64,
          U = z + j * 3.84
        if (kind === 'trophy') {
          cyl(trim, X, y + 0.67, U, 0.657, 1.34, 0.583, 12)
          cyl(brass, X, y + 1.415, U, 0.757, 0.143, undefined, 24)
          if (j === 0) prop('horse', X, y + 1.49, U, 1.14, -a * 1.58)
          else {
            lathe(
              brass,
              X,
              y + 1.49,
              U,
              [
                [0.39, 0],
                [0.36, 0.1],
                [0.121, 0.19],
                [0.087, 0.49],
                [0.33, 0.6],
                [0.41, 0.86],
                [0.46, 1.26],
                [0.43, 1.28],
                [0.37, 0.96],
              ],
              1,
              1,
              22,
            )
            for (let e of S) ring(brass, X + e * 0.45, y + 2.37, U, 0.204, 0.035)
          }
          blockAt(X, U, 1.4, 1.41, y)
          contact(X, y, U, 1.74, 1.74)
        } else armchair(X, y, U, -a * 0.82, 4)
      }
    if (kind === 'music') {
      for (let i = -13; i <= 13; i++) {
        const h = 4.49 - 1.38 * Math.abs(Math.sin(i * 0.24))
        cyl(brass, x + i * 0.295, y + h * 0.5 + 0.49, Z + s * 0.57, 0.131, h)
        cyl(iron, x + i * 0.295, y + h + 0.49, Z + s * 0.57, 0.132, 0.032)
      }
      box(walnut, x, y + 0.57, Z + s * 1.16, 4.23, 1.14, 1.78)
      for (let i = 0; i < 48; i++)
        box(
          i % 3 === 0 ? iron : 0xdec79c,
          x + (i - 24) * 0.077,
          y + 1.18,
          Z + s * 1.75,
          0.073,
          0.069,
          0.51,
        )
      blockAt(x, Z + s * 1.16, 4.23, 1.78, y)
    }
  }
  if (kind === 'class' || kind === 'stars' || kind === 'kitchen') {
    for (let b of S) {
      const X = x + b * (w * 0.5 - 1.01)
      prop('shelf', X, y, z - 4.67 * s, 2.87, (-b * PI) / 2, true)
      if (name !== 'Transfiguration' || b < 0) prop('vase', X, y, z, 1.067)
      textile(
        X + b * 0.46,
        y + 2.83,
        z + (name === 'Transfiguration' && b > 0 ? 4.42 : 2.16) * s,
        3.31,
        3.94,
        (-b * PI) / 2,
        k === 1 ? 'redArt' : 'forestArt',
      )
    }
    if (name === 'Defence Against the Dark Arts') {
      const path = []
      for (let j = -9; j <= 9; j++) {
        let Z = z + j * 0.426,
          H = y + 4.48 + 0.25 * Math.cos(j * 0.45),
          X = x + 0.34 * Math.sin(j * 0.32)
        path.push([X, H, Z])
        ball(0xe2cca0, X, H, Z, 0.174, 0.14, 0.16)
        for (let a of S) {
          const r = 0.31 + 1.04 * Math.cos(j * 0.151)
          tube(
            0xdbc495,
            [
              [X, H, Z],
              [X + a * r * 0.73, H - 0.13, Z - 0.172],
              [X + a * r, H - 0.55, Z - 0.38],
              [X + a * r * 0.55, H - 1.08, Z - 0.54],
            ],
            0.043,
            9,
          )
        }
      }
      tube(0xe2cca0, path, 0.083, 35)
    }
  }
}
export function goblet(x, y, z) {
  lathe(
    brass,
    x,
    y,
    z,
    [
      [0.086, 0],
      [0.081, 0.02],
      [0.027, 0.047],
      [0.017, 0.114],
      [0.052, 0.133],
      [0.084, 0.192],
      [0.096, 0.263],
      [0.08, 0.267],
      [0.069, 0.207],
    ],
    1,
    1,
    9,
  )
}
export function cauldron(x, y, z) {
  lathe(
    iron,
    x,
    y,
    z,
    [
      [0.18, 0.035],
      [0.31, 0.05],
      [0.42, 0.16],
      [0.513, 0.39],
      [0.47, 0.55],
      [0.37, 0.646],
      [0.451, 0.672],
      [0.45, 0.735],
      [0.389, 0.741],
      [0.367, 0.675],
    ],
    1,
    1,
    22,
  )
  for (let a of S) ring(brass, x + a * 0.47, y + 0.51, z, 0.112, 0.026)
  ring(brass, x, y + 0.72, z, 0.432, 0.025, 0, PI / 2)
  cyl(0x151616, x, y + 0.037, z, 0.375, 0.074)
}
export function staircaseTrim(a, y, j, x) {
  const X = a * (21 + (j ? -0.12 : 0.12))
  for (let b of S) {
    let path = []
    for (let i = 0; i <= 22; i++) {
      let z = j === 0 ? 2 - 0.5 * i : -9 + 0.5 * i,
        H = y + j * 3.5 + (3.5 * i) / 22
      let u = x + 2.118 * b
      path.push([u, H + 0.966, z])
      if (i % 2 === 0) turned(walnut, u, H, z, 1, 0.113)
      if (i === 0 || i === 22) ball(brass, u, H + 1.121, z, 0.144)
    }
    tube(walnut, path, 0.098, 23)
  }
}
export function grandTrim(x, y, z) {
  column(x, y + 0.04, z, 2.74, 0.195)
  for (let a of S)
    for (let b of S) {
      tube(
        trim,
        [
          [x, y + 2.25, z],
          [x + a * 0.392, y + 2.71, z + b * 0.392],
          [x + a * 1.53, y + 3.07, z + b * 1.53],
        ],
        0.079,
        7,
      )
    }
}
export function garden() {
  for (let s of S)
    for (let j of [-2.81, 13.6]) {
      let X = s * 7.48
      box(finish('grass', 0x9eba78, 3.44), X, 0.144, j, 7.46, 0.31, 7.24)
      blockAt(X, j, 7.48, 7.22)
      for (let a of S) {
        box(trim, X + a * 3.71, 0.184, j, 0.143, 0.417, 7.41)
        box(trim, X, 0.184, j + a * 3.62, 7.5, 0.417, 0.156)
      }
      for (let n = 0; n < 18; n++) {
        const a = (PI * n) / 9,
          U = X + Math.cos(a) * 2.83,
          V = j + Math.sin(a) * 2.83
        prop('fern', U, 0.29, V, range(0.51, 0.85), a)
        for (let i = 0; i < 9; i++) {
          const u = U + range(-0.42, 0.42),
            v = V + range(-0.41, 0.41),
            h = range(0.77, 1.26)
          beam(0x44672b, [u, 0.27, v], [u, h, v], 0.021)
          for (let j = 0; j < 5; j++) {
            const A = j * PI * 0.4
            add(
              new T.OctahedronGeometry(1),
              [0xbe5982, 0x9d84bc, 0xf9c75b, 0xf2e9e6][n % 4],
              u + Math.cos(A) * 0.05,
              h,
              v + Math.sin(A) * 0.05,
              0.082,
              0.037,
              0.039,
              -A,
              1,
              0,
              0.32,
            )
          }
        }
      }
      if (s === -1 && j > 0) {
        lathe(
          trim,
          X,
          0.26,
          j,
          [
            [1.66, 0],
            [1.55, 0.31],
            [1.64, 0.47],
            [1.59, 0.62],
            [1.43, 0.6],
            [1.4, 0.28],
          ],
          1,
          1,
          32,
        )
        cyl(0x4a8793, X, 0.747, j, 1.44, 0.014, undefined, 32)
        lathe(
          trim,
          X,
          0.76,
          j,
          [
            [0.48, 0],
            [0.29, 0.28],
            [0.2, 0.77],
            [0.43, 0.92],
            [0.91, 1.13],
            [1.04, 1.27],
            [1, 1.32],
            [0.24, 1.12],
            [0.16, 1.82],
          ],
          1,
          1,
          24,
        )
        for (let i = 0; i < 12; i++) {
          let a = (i * PI) / 6
          tube(
            0x8fbec6,
            [0, 0.5, 1, 1.36].map((r, k) => [
              X + Math.cos(a) * r,
              [2.56, 2.72, 2.21, 0.77][k],
              j + Math.sin(a) * r,
            ]),
            0.021,
            12,
          )
        }
        continue
      }
      tree(X, 0.27, j, range(7.5, 9.28), j < 0 ? 0 : 1)
    }
  for (let a of S)
    for (let i = 0; i < 5; i++) {
      const Z = -5.9 + i * 6.18
      column(12.9 * a, 0, Z - 3.09, 3.36, 0.322)
      vault(a * 14.43, 0, Z, 2.92, 6.18, 3.44, 2.48, wall, trim)
    }
  stop('Cloister Garden', 1.68, 0, 7.89, 2.174, 0.091, 'Garden')
}
export function chalkboard(name, x, y, z, s) {
  const subject = {
    Potions: [
      'Moonlight Infusion',
      'Asphodel  ·  Wormwood  ·  Valerian',
      'I    Grind the roots to a fine powder.',
      'II   Stir anticlockwise three times.',
      'III  Wait for violet steam.',
    ],
    'Potions Stores': [
      'Inventory',
      'School Apothecary',
      'Dried roots           24 jars',
      'Rose petals           16 jars',
      'Moondust               9 jars',
    ],
    Charms: [
      'Levitation',
      'Wingardium Leviosa',
      'I    Focus on the feather.',
      'II   Turn your wrist slowly.',
      'III  Finish with a gentle flick.',
    ],
    Transfiguration: [
      'Form and Matter',
      'From Button to Goblet',
      'Study the outline.',
      'Preserve its mass.',
      'Picture the new object.',
    ],
    'History of Magic': [
      'The Founding of Hogwarts',
      'Tenth Century',
      'The arrival of the four founders',
      'Enchanting the castle',
      'The sorting of students',
    ],
    'Defence Against the Dark Arts': [
      'Magical Creatures',
      'The Boggart',
      'Observe its shape.',
      'Picture something funny.',
      'Riddikulus!',
    ],
    'Muggle Studies': [
      'Everyday Life',
      'Communication without owls',
      'I     Letters and stamps',
      'II    The printing press',
      'III   The telephone',
    ],
  }[name] || [name, 'Field Notes', 'Observation', 'Records', 'Hypotheses']
  const m = art(
    canvas(1024, 512, (c, w, h) => {
      c.fillStyle = '#1b302b'
      c.fillRect(0, 0, w, h)
      for (let j = 0; j < 22000; j++) {
        c.fillStyle = 'rgba(242,230,205,' + rand() * 0.08 + ')'
        c.fillRect(rand() * w, rand() * h, rand() * 17, 1.33)
      }
      c.fillStyle = '#ede6cc'
      c.font = 'italic 66px Garamond,serif'
      c.fillText(subject[0], 61, 97, 907)
      c.fillStyle = '#d8bb78'
      c.font = 'italic 41px Garamond,serif'
      c.fillText(subject[1], 61, 169, 895)
      c.fillRect(59, 195, 891, 2)
      c.fillStyle = '#e8ddc4'
      c.font = 'italic 37px Garamond,serif'
      subject.slice(2).forEach((line, i) => c.fillText(line, 65, 274 + i * 79, 660))
      c.strokeStyle = '#d0c698'
      c.lineWidth = 3
      for (let j = 0; j < 8; j++) {
        c.beginPath()
        c.ellipse(849, 352, 89, 29, (PI * j) / 8, 0, 2 * PI)
        c.stroke()
      }
    }),
    true,
  )
  box(walnut, x, y + 3, z + s * 0.062, 5.46, 2.76, 0.183)
  panel(m, x, y + 3, z + s * 0.177, 5.17, 2.49, s === 1 ? 0 : PI)
  box(walnut, x, y + 1.65, z + s * 0.21, 5.6, 0.114, 0.39)
}
