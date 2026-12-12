import { northLibrary } from './north.js'
import { bridgeFootings, station } from './trestle.js'
import { secretWing } from './secret-library.js'
import {
  T,
  PI,
  scene,
  frames,
  range,
  rand,
  group,
  box,
  beam,
  cyl,
  add,
  ring,
  panel,
  ball,
  wall,
  trim,
  wood,
  stone,
  floor,
  roof,
  iron,
  art,
  canvas,
  glow,
  pool,
  lamp,
  stop,
  blockAt,
  dark,
  rocky,
  gold,
} from './world.js'
import {
  S,
  walnut,
  brass,
  oak,
  marble,
  parquet,
  plaster,
  finish,
  vault,
  turned,
  column,
  runner,
  tube,
  prop,
  soft,
  chandelier,
  lathe,
  armchair,
  vista,
} from './craft.js'
import { windowAt, door, arch, plaque, rose } from './art.js'
import { tree } from './grove.js'
import { crag } from './highlands.js'
import { fire } from './lounges.js'
import { hallSteps } from './plan.js'
import paintings from './paintings.js'

const portraits = paintings.slice(0, 10).map((src) => {
  let im = new Image()
  im.src = src
  return im
})
export const campusReady = Promise.all(portraits.map((im) => im.decode()))
const gallery = []
function oil(x, y, z, w, h, r, id) {
  if (!gallery[id])
    gallery[id] = art(
      canvas(384, 496, (c) => c.drawImage(portraits[id], 0, 0, 384, 496)),
      true,
    )
  panel(gallery[id], x, y, z, w, h, r)
  for (let s of S)
    for (let j of [0, 0.084]) {
      const u = (w / 2 + j) * s,
        m = j ? walnut : brass
      box(m, x + u * Math.cos(r), y, z - u * Math.sin(r), j ? 0.098 : 0.054, h + j * 2 + 0.037, 0.121, r)
      box(m, x, y + s * (h / 2 + j), z, w + j * 2 + 0.098, j ? 0.098 : 0.054, 0.121, r)
    }
}
function inlaidFloor(x, y, z, w, d) {
  box(marble, x, y + 0.012, z, w, 0.026, d)
  for (let s of S)
    for (let e of [0.34, 0.47]) {
      box(walnut, x + s * (w * 0.5 - e), y + 0.029, z, 0.073, 0.012, d - e * 2)
      box(walnut, x, y + 0.029, z + s * (d * 0.5 - e), w - 2 * e, 0.012, 0.073)
    }
}
function sconce(x, y, z, rot = 0) {
  const X = x + Math.sin(rot) * 0.366,
    Z = z + Math.cos(rot) * 0.366
  box(iron, x, y, z, 0.24, 0.64, 0.12, rot)
  beam(brass, [x, y - 0.21, z], [X, y + 0.06, Z], 0.083)
  lamp(X, y + 0.075, Z, 0.862)
}
function hearth(x, y, z) {
  box(stone, x, y + 2.94, z, 3.7, 5.88, 1.74)
  box(dark, x, y + 1.39, z + 0.92, 2.88, 2.61, 0.16)
  for (let i of S) column(x + i * 1.6, y, z + 1.06, 2.54, 0.218)
  box(trim, x, y + 2.76, z + 1.02, 4.13, 0.45, 0.71)
  for (let j = 0; j < 8; j++)
    beam(
      wood,
      [x + range(-1.15, 1.15), y + 0.2, z + 1.08],
      [x + range(-1.17, 1.17), y + 0.62, z + 1.5],
      0.21,
    )
  panel(fire, x, y + 1.15, z + 1.32, 3, 2.32)
  glow(x, y + 0.92, z + 1.58, 5.3, 0xff9032)
  pool(x, y + 0.025, z + 1.43, 6)
  blockAt(x, z + 0.43, 4.11, 2.18, y)
}
// The entry hall sits between the viaduct and the dining tables.
export function vestibule() {
  const z = hallSteps.z
  stop('Entrance Hall', 0, 0, -10.09, 0, 0.126)
  stop('Marble Staircase', -13.5, 1.75, z, PI / 2, 0.27)
  door(0, 0, -15, 21.73, 15.96, 6.28, 0, 0.63)
  arch(0, 0, -14.5, 7.16, 5.09, 4.33, 0, 0.32, 0.63)
  inlaidFloor(0, 0, -12.05, 21.28, 5.48)
  plaque('Great Hall', 0, 9.97, -14.62, 0, 5.18)
  for (let a of S) {
    column(a * 3.79, 0, -14.18, 6.16, 0.355)
    column(a * 3.79, 0, -9.97, 6.16, 0.355)
    oil(a * 8.26, 4.22, -14.62, 2.35, 3.84, 0, a === 1 ? 3 : 0)
    // Recess both leaves against the jambs, clear of the lateral stairs.
    const leaf = a * 5.19
    box(walnut, leaf, 3.26, -14.238, 3.21, 6.52, 0.22)
    for (const h of [1, 3.14, 5.74]) box(brass, leaf, h, -14.072, 3.26, 0.116, 0.087)
    for (const b of S)
      for (const h of [1.53, 4.4]) {
        box(oak, leaf + b * 0.711, h, -14.09, 1.22, 2.46, 0.132)
        box(walnut, leaf + b * 0.711, h, -14.008, 1.008, 2.18, 0.081)
      }
    ring(brass, leaf + a * 1.07, 1.6, -13.89, 0.147, 0.038)
    sconce(a * 9.46, 2.04, -14.6)
  }
  for (let i = 0; i < 4; i++) {
    const X = 10,
      Z = -10.04 - i * 1.318
    const m = [0xb01d2e, 0x186852, 0x296499, 0xe3ac40][i]
    cyl(trim, X, 0.616, Z, 0.465, 1.23, 0.426)
    for (let j of [1.29, 2.37, 3.45]) cyl(brass, X, j, Z, 0.53, 0.124)
    for (let j = 0; j < 3; j++)
      cyl(brass, X + Math.sin(j * 2.094) * 0.468, 2.35, Z + Math.cos(j * 2.094) * 0.468, 0.029, 2.12)
    for (let j of [-1, 1])
      cyl(m, X, 2.37 + j * 0.489, Z, j > 0 ? 0.06 : 0.363, 0.951, j > 0 ? 0.363 : 0.06, 24)
    glow(X - 0.4, 2.17, Z, 1.88, m, 0.61)
  }
  for (let X of [-7.12, 0, 7.12]) vault(X, 0, -12, 7.14, 5.54, 5.88, 4.46, plaster, trim)
  for (let a of S) chandelier(6.85 * a, 6.16, z, 0.86, 4.18)
  for (let s of S) {
    box(wall, -13.5, 3.54, z + s * 1.63, 5.1, 7.29, 0.34)
    beam(trim, [-11, 0.87, z + s * 1.36], [-16, 4.37, z + s * 1.36], 0.148)
    for (let i = 0; i < 10; i++)
      turned(walnut, -11.25 - i * 0.5, 0.23 + i * 0.35, z + s * 1.36, 0.83, 0.083)
  }
  box(wall, -13.5, 7.16, z, 5.66, 0.41, 3.75)
  for (let i = 0; i < 20; i++) {
    const X = -11 - (i + 0.5) * 0.25,
      Y = (i + 1) * 0.175
    box(trim, X, Y - 0.215, z, 0.265, 0.43, 3.22)
    box(marble, X, Y - 0.018, z, 0.287, 0.044, 2.65)
  }
  sconce(-13.53, 3.84, z + 1.43, PI)
  sconce(-13.53, 3.84, z - 1.43)
  plaque('Grand Staircase', -10.58, 4.42, z, PI / 2, 3.94)
}
function kitchens() {
  group('kitchens')
  stop('Kitchen Passage', 12.83, -7, 5, PI / 2, 0.035, 'Dungeons')
  stop('Kitchens', 0, -7, -15.81, 0, 0.079, 'Dungeons')
  box(floor, 6, -7.23, 5, 20, 0.46, 6)
  box(floor, 0, -7.23, -3.51, 8, 0.46, 11.2)
  box(floor, 0, -7.23, -31, 22, 0.46, 44)
  box(stone, 6, -0.46, 5, 20, 0.22, 6)
  box(stone, 0, -0.46, -3.51, 8, 0.22, 11.2)
  box(stone, 6, -3.5, 8, 20, 7, 0.53)
  box(stone, 10, -3.5, 2, 12, 7, 0.53)
  box(stone, -4, -3.5, -0.5, 0.52, 7, 17)
  box(stone, 4, -3.5, -3.5, 0.52, 7, 11)
  door(0, -7, -9, 22, 7, 4.06)
  box(stone, 0, -3.5, -53, 22, 7, 0.54)
  for (let a of S) box(stone, a * 11, -3.5, -31, 0.55, 7, 44)
  for (let i = 0; i < 3; i++) vault(12.7 - i * 6.68, -7, 5, 6.68, 5.7, 3.47, 2.44, stone, trim)
  for (let i of [0, 1]) {
    vault(0, -7, -0.81 - i * 5.42, 7.87, 5.5, 3.42, 2.5, stone, trim)
    for (let s of S) sconce(s * 3.61, -5.29, -0.81 - i * 5.42, (-s * PI) / 2)
  }
  for (let i of [0, 1, 2, 3]) {
    prop('vase', 5 + i * 2.64, -7, 7, 1.32)
    lamp(4.74 + i * 2.64, -5.41, 2.52, 0.96)
  }
  for (let j = 0; j < 6; j++) {
    const z = -12.63 - 7.32 * j
    for (let s of S) {
      vault(s * 5.42, -7, z, 10.85, 7.34, 3.84, 2.56, stone, trim)
      sconce(10.58 * s, -4.58, z, (-s * PI) / 2)
      if (j % 2 === 0) chandelier(s * 5.3, -2.81, z, 1.023, 2.2)
      if (j > 0 && j < 5) {
        column(s * 1.93, -7, z, 3.82, 0.187)
        sconce(s * 1.93, -4.87, z + 0.21)
        pool(s * 1.89, -7, z + 0.63, 4.06)
        blockAt(s * 1.93, z, 0.62, 0.62, -7)
      }
    }
  }
  for (let s of S) hearth(5.4 * s, -7, -51.48)
  for (let x of [-7.1, -3.46, 3.46, 7.1]) {
    soft(oak, x, -6.08, -31, 1.82, 0.174, 29.54, 0.057)
    blockAt(x, -31, 1.85, 29.6, -7)
    for (let j = 0; j < 14; j++) {
      let z = -17 - j * 2.15
      if (j % 3 === 0) {
        prop('flame', x + 0.47, -5.99, z - 0.72, 0.898)
        glow(x + 0.47, -5.331, z - 0.72, 1.753)
      }
      if (j % 2 === 0) {
        for (let s of S) turned(walnut, x + s * 0.639, -7, z, 0.912, 0.146)
        cyl(brass, x, -5.957, z, 0.37, 0.114, 0.47, 18)
        for (let n = 0; n < 13; n++)
          ball(
            [0xd8a149, 0x7c993e, 0xbd3925][n % 3],
            x + range(-0.286, 0.286),
            -5.77 + rand() * 0.161,
            z + range(-0.256, 0.256),
            0.135,
            0.124,
            0.124,
          )
      } else {
        lathe(
          0xbc6635,
          x,
          -5.99,
          z,
          [
            [0.22, 0],
            [0.366, 0.09],
            [0.372, 0.496],
            [0.348, 0.551],
            [0.375, 0.575],
          ],
          1,
          1,
          18,
        )
        for (let s of S) ring(brass, x + s * 0.391, -5.63, z, 0.109, 0.022)
      }
    }
  }
  for (let i = 0; i < 12; i++) {
    const z = -14 - i * 2.89
    for (let s of S) {
      box(walnut, s * 10.26, -5.48, z, 0.82, 0.128, 2.93)
      for (let j = 0; j < 4; j++)
        cyl(brass, 10.22 * s, -5.16, z - 1.18 + j * 0.68, 0.234, 0.538, 0.19, 14)
      if (i % 2 === 0) {
        beam(iron, [s * 10, -0.8, z], [s * 10, -3.22, z], 0.026)
        ring(0xc47c41, 10 * s, -3.52, z, 0.336, 0.12, PI / 2)
      }
    }
  }
}
function library(shelf, table, candle) {
  group('archive')
  const x = -68,
    y = 14
  stop('Library Walkway', -43, y, -26, PI / 2, 0.029, 'Fourth Floor')
  stop('Library', x, y, -32, 0, 0.199, 'Fourth Floor')
  stop('Restricted Section', x, y, -58.41, 0, 0.106, 'Fourth Floor')
  // Meet the foyer at x=-63.5. Carry the walls and soffit into both
  // masonry returns so the joints stay sealed from oblique angles.
  box(floor, -52.25, 13.77, -26, 22.5, 0.46, 3.35)
  for (let s of S) box(stone, -52.4, 15.53, -26 + s * 1.6, 22.98, 3.44, 0.29)
  for (let s of S)
    for (let j = 0; j < 5; j++) {
      const X = -43.6 - j * 4.48,
        Z = -26 + s * 1.426
      oil(X, 15.69, Z, 1.5, 2.08, s > 0 ? PI : 0, j + (s > 0 ? 0 : 5))
      sconce(X - 1.39, 15.53, Z, s > 0 ? PI : 0)
    }
  box(walnut, -52.42, 17.307, -26, 22.95, 0.28, 3.48)
  box(floor, x, 13.78, -27, 9, 0.44, 6)
  box(wall, -72.32, 16.32, -27, 0.43, 5.21, 6.22)
  box(wall, x, 16.3, -23.97, 9.1, 5.28, 0.41)
  box(wall, -63.59, 16.31, -28.817, 0.52, 4.82, 2.72)
  box(wall, -63.59, 16.31, -24.174, 0.52, 4.82, 0.828)
  box(trim, -63.61, 17.812, -26, 0.392, 1.356, 3.6)
  box(walnut, -63.83, 17.38, -26, 0.127, 0.194, 3.545)
  box(walnut, x, 18.66, -27, 9, 0.36, 6.17)
  arch(-63.875, 14, -26, 2.782, 1.59, 1.596, PI / 2, 0.169, 0.275)
  box(walnut, -40.855, 16.92, -26, 2.926, 0.545, 1.33, PI / 2)
  plaque('Grand Staircase', -41.53, 16.92, -26, -PI / 2, 2.52)
  chandelier(x, 17.18, -27, 0.64, 1.36, 6)
  runner(-52.79, y, -26, 2.28, 22.91, 'runner', 0xd2b28e, PI / 2)
  // A tall nave with two flanking stacks, reading bays and a transverse upper gallery.
  box(parquet, x, 13.76, -43, 18, 0.48, 26)
  box(parquet, x, 13.76, -64, 14, 0.48, 16)
  door(x, y, -30, 18, 11.6, 4.13)
  box(walnut, x, 19.15, -30, 4.32, 1.42, 0.56)
  door(x, y, -56, 18, 11.6, 3.72)
  plaque('Restricted Section', x, 19.65, -55.65, 0, 4.2)
  box(wall, x, 17.5, -72, 14, 7, 0.54)
  box(walnut, x, 25.68, -43, 18, 0.36, 26)
  box(walnut, x, 21.03, -64, 14, 0.29, 16)
  for (let s of S) {
    const X = x + s * 8.91
    box(wall, X, 19.8, -43, 0.46, 11.6, 26)
    if (s > 0) box(wall, x + s * 6.91, 17.5, -64, 0.44, 7, 16)
    for (let j = 0; j < 5; j++) {
      const Z = -32.6 - j * 5.2
      column(x + s * 5.37, 14, Z, 8.77, 0.213, walnut)
      blockAt(x + s * 5.37, Z, 0.54, 0.59, 14)
      shelf(x + s * 8.28, y, Z, (-s * PI) / 2, 4.96, 5.23)
      box(walnut, x + s * 7.19, 19.41, Z, 3.24, 0.31, 5.23)
      vista(x + s * 8.594, 22.584, Z, 3.44, 5.3, (-s * PI) / 2, 'forest', j)
      arch(x + s * 8.46, 19.92, Z, 3.59, 3.36, 2.13, PI / 2, 0.19, 0.36)
      box(walnut, x + s * 5.62, 20.64, Z, 0.157, 0.164, 5.21)
      for (let b = 0; b < 11; b++) turned(walnut, x + s * 5.62, 19.56, Z - 2.32 + b * 0.46, 1.07, 0.067)
      sconce(x + s * 5.032, 16.386, Z, (-s * PI) / 2)
      if (j === 0 || j === 4) continue
      const U = x + s * 3.235
      table(U, y, Z, 3.48, 1.64)
      for (let n = 0; n < 4; n++)
        box(
          [walnut, 0x733629, 0x32484c, 0x5b5536][n],
          U + s * 1.24,
          y + 1.066 + n * 0.098,
          Z,
          0.465,
          0.097,
          0.38,
          n * 0.12,
        )
      prop('flame', U, y + 1.01, Z, 0.78)
      glow(U, y + 1.68, Z, 1.51)
      for (let a of S) {
        soft(0x633029, U + a * 0.633, 15.041, Z, 0.69, 0.109, 0.56, 0.025)
        for (let b of S)
          soft(0xfde3b5, U + a * 0.633 + b * 0.152, 15.116, Z, 0.319, 0.04, 0.526, 0.016, 0, 0, b * 0.14)
        const chairX = U + a * 0.53
        turned(walnut, chairX, y, Z + 1.27, 0.551, 0.237)
        soft(walnut, chairX, y + 0.544, Z + 1.27, 0.583, 0.102, 0.62, 0.047)
        soft(walnut, chairX, y + 1.012, Z + 1.52, 0.556, 0.983, 0.107, 0.041)
      }
    }
    for (let j = 0; j < 4; j++) {
      if (s < 0 && (j === 1 || j === 2))
        shelf(-74.15, 14, j === 1 ? -60.94 : -66.66, PI / 2, 2.053, 4.679)
      else shelf(x + s * 6.15, 14, -58 - j * 3.87, (-s * PI) / 2, 3.68, 5.09)
      if (j > 0) shelf(x + s * 3.48, 14, -58 - j * 3.87, 0, 3.72, 4.36)
    }
    windowAt(x + 5.98 * s, 19.56, -55.71, 2.76, 8.3, 0, 2)
    prop('statue', x + 4.27 * s, 14, -54.15, 2.83, -s * 0.35, true)
    cyl(brass, x + 1.37 * s, 14.59, -57.38, 0.072, 1.18)
    ball(gold, x + 1.37 * s, 15.24, -57.38, 0.123)
  }
  // Tie the velvet cords back to the jambs, leaving the aisle open.
  for (const side of S)
    tube(
      0x782e29,
      [
        [x + side * 1.37, 15.18, -57.38],
        [x + side * 1.73, 14.82, -56.95],
        [x + side * 1.98, 15.18, -56.35],
      ],
      0.041,
    )
  rose(x, 22.17, -55.63, 2.016)
  ring(brass, x, 22.17, -55.5, 2.04, 0.094)
  for (let j = 0; j < 5; j++) {
    const Z = -32.6 - j * 5.2
    vault(x, 14, Z, 17.46, 5.21, 8.34, 3.08, plaster, walnut)
    if (j % 2 === 1) chandelier(x, 20.59, Z, 1.72, 4.85, 12)
    runner(x, y, Z, 2.27, 5.21, 'runner')
  }
  for (let j of [0, 1, 2]) {
    vault(x, 14, -58.68 - j * 5.33, 13.6, 5.34, 4.65, 2.12, stone, trim)
    chandelier(x, 17.93, -58.68 - j * 5.33, 0.782, 2.74)
  }
  windowAt(x, 17.21, -71.62, 3.45, 5.43, 0, 2)
  secretWing(shelf)
}
function needRoom(roomLife, table, shelf) {
  group('need')
  const x = -19.64,
    y = 24.5,
    z = -42
  stop('Room of Requirement', -24.96, y, z, -PI / 2, 0.07, 'Seventh Floor')
  box(parquet, x, y - 0.16, z, 14.24, 0.32, 8.24)
  for (let a of S) {
    box(wall, x, y + 3.1, z + a * 4.07, 14.24, 6.2, 0.38)
    oil(x - 2 * a, y + 2.95, z + a * 3.84, 1.86, 2.49, a > 0 ? PI : 0, a + 5)
    arch(x + 3 * a, y, z, 7.58, 3.33, 2.45, PI / 2, 0.22, 0.42)
  }
  box(wall, -12.44, y + 3.1, z, 0.4, 6.2, 8.25)
  box(wood, x, y + 6.18, z, 14.37, 0.39, 8.28)
  for (let i of [-1, 1]) {
    vault(x + 3.51 * i, y, z, 7.02, 7.83, 3.64, 2.36, plaster, trim)
    chandelier(x + 3.51 * i, y + 4.21, z, 0.83, 1.71)
  }
  runner(x, y, z, 4.46, 12.86, 'blueRug', 0xffd694, PI / 2)
  roomLife('Room of Requirement', 'stars', x, y, z, 8.2, 8, 1, 0, shelf)
  table(x + 2.51, y, z, 2.08, 2.9)
  prop('vase', x + 2.77, y + 1, z + 0.64, 0.52)
  armchair(x + 1.18, y, z + 1.51, 2.51, 2)
  rose(-12.67, y + 3.54, z, 1.97, -PI / 2)
  ring(brass, -12.72, y + 3.54, z, 2.05, 0.094, PI / 2)
}
export function campusRooms(shelf, table, candle, roomLife) {
  kitchens()
  library(shelf, table, candle)
  needRoom(roomLife, table, shelf)
  group('done')
}

const clockFace = art(
  canvas(1024, 1024, (c) => {
    c.translate(512, 512)
    let g = c.createRadialGradient(0, 0, 54, 0, 0, 508)
    g.addColorStop(0, '#f7dca1')
    g.addColorStop(0.62, '#e0ae62')
    g.addColorStop(1, '#9a602e')
    c.fillStyle = g
    c.beginPath()
    c.arc(0, 0, 508, 0, PI * 2)
    c.fill()
    c.lineWidth = 8
    c.strokeStyle = '#332218'
    c.fillStyle = '#322118'
    c.font = '76px Cinzel,serif'
    c.textAlign = 'center'
    for (let r of [55, 74, 284, 303, 424, 481, 499]) {
      c.beginPath()
      c.arc(0, 0, r, 0, PI * 2)
      c.stroke()
    }
    for (let j = 0; j < 60; j++) {
      c.rotate(PI / 30)
      c.fillRect(-4, -480, 8, j % 5 === 0 ? 52 : 25)
      if (j % 5 === 4) {
        c.fillText(
          ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII'][Math.floor(j / 5)],
          0,
          -333,
        )
        c.beginPath()
        c.moveTo(-20, -75)
        c.quadraticCurveTo(-108, -207, 0, -282)
        c.quadraticCurveTo(108, -207, 20, -75)
        c.stroke()
      }
    }
  }),
)
function clock(x, y, z, r, rot) {
  const u = Math.sin(rot),
    v = Math.cos(rot)
  panel(clockFace, x, y, z, r * 2, r * 2, rot)
  ring(brass, x, y, z, r, 0.078 * r, rot)
  ring(walnut, x, y, z, r * 0.598, 0.027 * r, rot)
  const pivot = new T.Group()
  pivot.position.set(x + 0.083 * u * r, y, z + 0.083 * v * r)
  pivot.rotation.y = rot
  scene.add(pivot)
  const hands = [0.53, 0.84].map((len, i) => {
    const o = new T.Group()
    pivot.add(o)
    const hand = new T.Mesh(
      new T.BoxGeometry(r * (i ? 0.046 : 0.072), r * len * 1.2, r * 0.026),
      new T.MeshBasicMaterial({ color: 0x251916 }),
    )
    hand.position.set(0, r * len * 0.4, 0.036 * i)
    o.add(hand)
    return o
  })
  ball(brass, x + 0.125 * r * u, y, z + 0.125 * r * v, r * 0.096)
  frames.push((t, c) => {
    pivot.visible = c.position.distanceTo(pivot.position) < 123
    hands[0].rotation.z = -1.09 - t * 0.000041
    hands[1].rotation.z = -4.11 - t * 0.000494
  })
}
export function clockGallery(x, y, z, mechanism) {
  const m = mechanism ? walnut : trim
  for (let s of S) {
    for (const bay of S) {
      const X = x + s * 5.51,
        Z = z + bay * 2.58
      column(X, y, Z, 4.26, 0.269, m)
      blockAt(X, Z, 0.69, 0.69, y)
    }
  }
  for (let j = -1; j <= 1; j++) vault(x, y, z + j * 5.16, 13.5, 5.21, 4.07, 2.34, plaster, m)
  if (x > -40) {
    for (let a of S)
      for (let i = -1; i <= 1; i++) {
        const u = x + i * 4.23,
          v = z + a * 5.67
        if (i === 0 && a > 0) continue
        arch(u, y, v, 3.74, 3.18, 2.79, 0, 0.225, 0.512)
        prop('statue', u, y + 0.51, v - a * 0.087, 2.44, a === 1 ? PI : 0, true)
        cyl(trim, u, y + 0.24, v - a * 0.087, 0.91, 0.496, undefined, 12)
        sconce(u + 1.72, y + 2.01, v - a * 0.36, a > 0 ? PI : 0)
      }
    runner(x, y, z, 2.89, 12.73, 'runner', 0xb9a789, PI / 2)
    chandelier(x, y + 4.19, z, 1.39, 2.12)
    return
  }
  clock(x, y + 4.03, -13.46, 2.33, 0)
  for (let a of S) {
    windowAt(x + a * 4.63, y + 3.14, -13.51, 2.11, 5.31, 0, 2)
    for (let j = 0; j < 3; j++)
      beam(
        walnut,
        [x + 4.74 * a, y, z - 5 + j * 0.56],
        [x + 3.61 * a, y + 5.87, z - 5 + j * 0.56],
        0.229,
      )
    prop('flame', x + a * 3.38, y, z - 2.96, 1.565)
  }
  const gears = new T.Group()
  gears.position.set(x, y, z - 4.39)
  scene.add(gears)
  const goldM = new T.MeshPhongMaterial({ color: 0xb47f3d, specular: 0xe6c36c, shininess: 17 })
  const shafts = []
  for (let j = 0; j < 3; j++) {
    const r = mechanism ? [1.45, 1.06, 1.21][j] : [0.98, 0.78, 0.97][j]
    const gear = new T.Group()
    gear.position.set(
      (j - 1) * (mechanism ? 2.53 : 1.78),
      mechanism ? [2.8, 3.55, 3.1][j] : [4.38, 4.76, 4.38][j],
      0.2 * j,
    )
    gears.add(gear)
    gear.add(new T.Mesh(new T.TorusGeometry(r, 0.077, 8, 45), goldM))
    gear.add(new T.Mesh(new T.TorusGeometry(r * 0.23, 0.086, 8, 16), goldM))
    for (let i = 0; i < 24; i++) {
      const t = (PI * i) / 12
      const tooth = new T.Mesh(new T.BoxGeometry(0.146, 0.186, 0.125), goldM)
      tooth.position.set(Math.sin(t) * (r + 0.077), Math.cos(t) * (r + 0.077), 0)
      tooth.rotation.z = -t
      gear.add(tooth)
      if (i % 4 === 0) {
        const spoke = new T.Mesh(new T.BoxGeometry(0.082, r, 0.094), goldM)
        spoke.rotation.z = -t
        spoke.position.set(Math.sin(t) * r * 0.5, Math.cos(t) * r * 0.5, 0)
        gear.add(spoke)
      }
    }
    shafts.push(gear)
  }
  const arm = new T.Group()
  arm.position.set(0, 5.96, 1.25)
  gears.add(arm)
  const rod = new T.Mesh(new T.CylinderGeometry(0.067, 0.066, 4.55, 10), goldM)
  rod.position.y = -2.26
  const disk = new T.Mesh(new T.CylinderGeometry(0.647, 0.614, 0.24, 48), goldM)
  disk.rotation.x = PI / 2
  disk.position.y = -4.55
  for (const radius of [0.31, 0.552, 0.628]) {
    const rim = new T.Mesh(
      new T.TorusGeometry(radius, 0.027, 6, 40),
      new T.MeshPhongMaterial({ color: 0x6d3918, specular: 0xedb66a }),
    )
    rim.position.set(0, -4.55, 0.129)
    arm.add(rim)
  }
  const lens = new T.Mesh(
    new T.SphereGeometry(0.29, 22, 16),
    new T.MeshPhongMaterial({ color: 0x234047, specular: 0xffecc1, shininess: 21 }),
  )
  lens.scale.z = 0.41
  lens.position.set(0, -4.55, 0.121)
  arm.add(lens)
  for (let j = 0; j < 12; j++) {
    const t = (j * PI) / 6,
      stud = new T.Mesh(new T.SphereGeometry(0.055, 8, 6), goldM)
    stud.position.set(0.442 * Math.sin(t), -4.55 + 0.442 * Math.cos(t), 0.154)
    arm.add(stud)
  }
  arm.add(rod, disk)
  arm.visible = !mechanism
  frames.push((t, c) => {
    gears.visible =
      Math.abs(c.position.x - x) < 19 &&
      Math.abs(c.position.z - z) < 22 &&
      Math.abs(c.position.y - y - 3) < 4.4
    arm.rotation.z = Math.sin(t * 1.21) * 0.482
    shafts.forEach((g, j) => (g.rotation.z = t * (j === 1 ? -0.34 : 0.28)))
  })
  blockAt(x, z - 3.88, 6.41, 2.33, y)
  runner(x, y, z + 2.51, 3.17, 9.17, 'blueRug')
}
function coveredBridge() {
  group('western')
  stop('Clock Tower Courtyard', -58.24, 0, -1.26, 1.5, 0.19, 'Clock Tower Wing')
  stop('Wooden Bridge', -62.63, 0, 5, PI / 2, 0.012, 'Clock Tower Wing')
  stop('Stone Circle', -100, 0, 5, -PI / 2, 0.13, 'Lookout')
  box(floor, -58, -0.32, -1.82, 8, 0.647, 19.64)
  bridgeFootings()
  for (let s of S) {
    box(trim, -58, 0.491, s * 9.49 - 1.82, 8.08, 0.988, 0.48)
    box(walnut, -58, 1.02, s * 9.49 - 1.82, 8.12, 0.114, 0.61)
  }
  box(stone, -61.83, 0.43, -5.03, 0.46, 1, 12.92)
  box(trim, -61.83, 1.02, -5.03, 0.61, 0.164, 12.91)
  for (let z of [-10.75, -6.75, -2.75, 1.25]) {
    column(-61.86, 0, z, 3.9, 0.183)
    if (z < 1) arch(-61.86, 0, z + 2, 4, 3.77, 2.18, PI / 2, 0.21, 0.394)
  }
  for (let i = 0; i < 91; i++) {
    const x = -61.74 - i * 0.346
    box(wood, x, -0.119, 5, 0.341, 0.228, 5.68, 0, range(0.66, 1.16))
  }
  for (let a of S) {
    for (let h of [0.18, 0.99, 3.57]) box(walnut, -77.34, h, 5 + a * 2.624, 31.69, 0.193, 0.203)
    box(roof, -77.3, 4.82, 5 + a * 1.65, 32.68, 0.214, 4.22, 0, 1, 0.67 * a)
    for (let i = 0; i < 10; i++) {
      let x = station(i),
        Z = 5 + a * 2.625
      box(walnut, x, 1.73, Z, 0.29, 4.31, 0.307)
      beam(oak, [x, 3.34, Z], [x, 6.14, 5], 0.213)
      // Curved hammer braces follow the path under the eaves.
      tube(
        walnut,
        [
          [x, 2.28, Z],
          [x, 3.23, Z - a * 0.186],
          [x, 3.96, Z - a * 0.65],
          [x, 4.58, Z - a * 1.51],
          [x, 4.89, 5],
        ],
        0.143,
        13,
        9,
      )
      tube(
        oak,
        [
          [x, 2.25, Z - a * 0.11],
          [x, 3.18, Z - a * 0.298],
          [x, 3.87, Z - a * 0.72],
          [x, 4.47, Z - a * 1.53],
          [x, 4.77, 5],
        ],
        0.041,
        13,
        7,
      )
      for (const y of [0.914, 2.25, 3.33]) {
        box(iron, x, y, Z, 0.325, 0.139, 0.35)
        for (const s of S) ball(brass, x + s * 0.166, y, Z, 0.032)
      }
      if (a === 1) {
        turned(walnut, x, 4.37, 5, 1.614, 0.14)
        ball(brass, x, 4.375, 5, 0.109, 0.16, 0.109)
        ring(oak, x, 5.404, 5, 0.479, 0.059, PI / 2)
      }
      if (i < 9) {
        for (let b of S) {
          beam(walnut, [x - 1.72 + b * 1.61, 2.19, Z], [x - 1.72 + b * 0.52, 3.62, Z], 0.198)
          beam(wood, [x - 1.72 + b * 1.65, 0.21, Z], [x - 1.72 - b * 1.65, 1.01, Z], 0.109)
        }
      }
      if (i % 3 === 0) {
        box(iron, x, 1.434, Z - a * 0.152, 0.168, 0.083, 0.438)
        beam(iron, [x, 1.202, Z], [x, 1.437, Z - a * 0.293], 0.054)
        lamp(x, 1.49, Z - a * 0.265, 0.775)
        pool(x, 0, Z - a * 0.6, 3)
      }
    }
  }
  box(walnut, -77.3, 6.16, 5, 32.82, 0.24, 0.32)
  for (const a of S) box(walnut, -77.3, 3.502, 5 + a * 3.256, 32.746, 0.216, 0.21)
  for (let i = 0; i <= 9; i++) {
    const x = station(i)
    box(iron, x, 6.145, 5, 0.194, 0.312, 0.392)
    for (const a of S) {
      const z = 5 + 2.785 * a
      box(iron, x, -0.283, z, 0.326, 0.244, 0.161)
      box(brass, x, -0.283, z, 0.108, 0.108, 0.184, 0, 1, 0, PI / 4)
    }
  }
  cyl(finish('grass', 0xb2ac81, 6), -95, -0.09, 5, 11.16, 0.148, 11.16, 64)
  for (let i = 1; i < 14; i++) {
    let a = (i * PI) / 7,
      X = -95 + 8.33 * Math.cos(a),
      Z = 5 + 8.33 * Math.sin(a)
    if (Math.abs(Z - 5) < 2.6) continue
    const h = range(1.94, 4.36)
    add(crag(), rocky, X, h * 0.417, Z, range(0.63, 1.19), h * 0.638, 0.747, a, 1, 0.061, 0.134)
    blockAt(X, Z, 1.67, 1.67)
    prop('fern', X + 0.8, 0.019, Z - 0.84, 0.67, a)
  }
}
function gardenFront() {
  // The paired entrances align with the western end of each path in the garden.
  for (const [z, label] of [
    [-6, 'Transfiguration'],
    [5, 'East Wing'],
  ]) {
    plaque(label, 54.49, 6.066, z, PI / 2, 3.78)
    for (const a of S) sconce(54.42, 2.07, z + a * 2.48, PI / 2)
  }
  for (const z of [-0.5, 10.5, 16]) windowAt(54.43, 3.3, z, 2.32, 4.82, PI / 2, 1)
  for (let i = -2; i <= 2; i++) {
    const z = 5 + 5.5 * i
    for (const a of S) windowAt(54.44, 10.51, z + a * 0.892, 1.448, 4.79, PI / 2, i === 0 ? 2 : 1)
    if (i === 0) {
      rose(54.51, 15.37, z, 1.578, PI / 2)
      ring(brass, 54.58, 15.37, z, 1.626, 0.084, PI / 2)
    } else windowAt(54.4, 15.34, z, 1.329, 2.516, PI / 2, 0)
    for (const side of i === -2 ? S : [1]) {
      const Z = z + side * 2.75
      box(trim, 54.416, 10.72, Z, 0.526, 13.914, 0.416)
      box(trim, 54.413, 6.19, Z, 0.617, 0.577, 0.592)
      cyl(roof, 54.416, 19.27, Z, 0.515, 3.53, 0.038, 8)
      ball(brass, 54.416, 21.02, Z, 0.087)
    }
  }
  for (const h of [6.92, 7.29, 13.56, 17.48]) box(trim, 54.439, h, 5, 0.427, 0.221, 27.46)
}
function courtyard() {
  group('eastern')
  gardenFront()
  stop('Transfiguration Courtyard', 57.36, 0, 5, -PI / 2, 0.083, 'East Wing')
  box(stone, 69, -16.1, 5, 30, 31.8, 32)
  box(floor, 69, -0.112, 5, 30, 0.224, 32)
  for (let s of S) {
    const X = 69 + s * 5.94
    for (let j of [-1, 1]) {
      const Z = 5 + j * 6.47
      soft(trim, X, 0.185, Z, 8.03, 0.361, 8.41, 0.17)
      box(finish('grass', 0xc4ccb2, 4.66), X, 0.362, Z, 7.64, 0.109, 7.93)
      blockAt(X, Z, 8.2, 8.56)
      if (j === s) tree(X, 0.413, Z, 8.84, j === 1 ? 1 : 0)
      else {
        prop('statue', X, 0.96, Z, 2.94, j > 0 ? PI : 0)
        cyl(trim, X, 0.674, Z, 1.338, 0.562, 1.17, 15)
      }
      for (let i = 0; i < 12; i++)
        prop(
          'fern',
          X + Math.sin((PI * i) / 6) * 3.21,
          0.417,
          Z + Math.cos((i * PI) / 6) * 3.51,
          0.69,
          i,
        )
      // Raised beds with small groups of delphiniums around the perimeter.
      for (let i = 0; i < 60; i++) {
        const a = (i * PI) / 30,
          t = 3.29 / Math.max(Math.abs(Math.cos(a)), Math.abs(Math.sin(a)))
        const X1 = X + Math.sin(a) * (t + 0.245 * Math.sin(i * 38)),
          Z1 = Z + Math.cos(a) * (t + 0.271 * Math.cos(i * 38))
        const h = 0.814 + 0.218 * Math.sin(i * 1.37)
        beam(0x455421, [X1, 0.419, Z1], [X1 + 0.078, h, Z1], 0.017)
        const c = [0xe9bb73, 0x9a79d9, 0x9e5082, 0xffedd4][Math.floor(i / 5) % 4]
        for (let k = 0; k < 4; k++)
          ball(
            c,
            X1 + 0.067 + 0.05 * Math.sin(k * 2.4),
            h - 0.051 * k,
            Z1 + 0.056 * Math.cos(k * 2.4),
            0.046 + 0.009 * k,
            0.066,
            0.057,
          )
      }
    }
  }
  for (let j = 0; j < 5; j++) {
    const X = 57 + j * 6
    arch(X, 0, 17.81, 6, 3, 2.946, 0, 0.242, 0.47)
    column(X - 3 + (j === 0 ? 0.51 : 0), 0, 17.81, 3.07, 0.32)
    vault(X, 0, 19.38, 6, 3.17, 3.07, 2.77, plaster, trim)
    box(roof, X, 6.09, 19.38, 6.08, 0.278, 3.79)
    if (j !== 2) {
      arch(X, 0, -7.89, 6, 3, 2.946, 0, 0.242, 0.47)
      column(X - 3 + (j === 0 ? 0.51 : 0), 0, -7.89, 3.07, 0.32)
      vault(X, 0, -9.42, 6, 3.17, 3.07, 2.77, plaster, trim)
      box(roof, X, 6.09, -9.42, 6.08, 0.277, 3.79)
    }
    for (let Z of [20.88, -10.89]) {
      if (Z < 0 && j === 2) continue
      box(wall, X, 0.491, Z, 6, 0.983, 0.56)
      for (let i = -3; i <= 3; i++) turned(trim, X + i * 0.82, 1, Z, 0.751, 0.107)
      box(trim, X, 1.783, Z, 6, 0.139, 0.57)
    }
  }
  box(wall, 83.94, 6, 5, 0.7, 12, 32)
  for (let j = -2; j <= 2; j++) {
    const Z = 5 + j * 6.19
    arch(80.94, 0, Z, 6.19, 3.34, 2.77, PI / 2, 0.258, 0.547)
    column(80.94, 0, Z - 3.095, 3.45, 0.263)
    windowAt(83.49, 6, Z, 3.73, 8.96, -PI / 2, 2)
    sconce(83.31, 2.24, Z - 2.43, -PI / 2)
  }
  box(roof, 83, 12, 5, 4, 0.39, 32.5)
  door(69, 0, -11, 16, 7.37, 4.08)
  plaque('Herbology Greenhouse', 69, 6.04, -10.64, 0, 4.62)
  box(stone, 69, -16.34, -19, 16, 32.1, 16.21)
  box(floor, 69, -0.154, -19, 16, 0.308, 16.09)
  box(wall, 69, 3.41, -27, 16, 6.83, 0.44)
  for (let a of S) {
    box(iron, 69 + a * 7.91, 3.55, -19, 0.166, 7.1, 16)
    box(wall, 69 + a * 7.77, 0.65, -19, 0.451, 1.31, 16)
    for (let i = 0; i <= 7; i++) {
      const Z = -11.05 - i * 2.27
      box(iron, 69 + a * 7.76, 3.19, Z, 0.153, 6.39, 0.16)
      beam(iron, [69 + a * 7.83, 5.86, Z], [69, 9.66, Z], 0.196)
    }
    box(finish('marble', 0x8db9b4, 4), 69 + a * 4, 7.79, -19, 8.96, 0.115, 16.48, 0, 1, 0, -a * 0.45)
  }
  box(iron, 69, 9.69, -19, 0.334, 0.24, 16.83)
  for (let i = 0; i < 3; i++) {
    const X = 64.34 + i * 4.66
    if (i !== 1) windowAt(X, 3.47, -11.326, 2.391, 4.49, PI, 3)
  }
}
export function additions() {
  coveredBridge()
  courtyard()
  group('done')
}
export function clockExterior() {
  const x = -54.86,
    z = 5
  box(wall, x + 2.14, 20.87, z, 10.6, 13.77, 12)
  for (let a of S) {
    for (let b of S) {
      const X = x + 2.15 + a * 5.31,
        Z = z + 5.94 * b
      column(X, 14, Z, 14.38, 0.614)
      cyl(roof, X, 30.66, Z, 1.19, 6.57, 0, 8)
      ball(brass, X, 34, Z, 0.167)
    }
  }
  clock(-58.14, 21.22, z, 3.97, -PI / 2)
  clock(x + 2.13, 21.38, z + 6.12, 3.36, 0)
  const g = new T.CylinderGeometry(0.021, 8.97, 11.27, 4)
  g.rotateY(PI / 4)
  add(g, roof, x + 2.13, 33.33, z)
  cyl(brass, x + 2.13, 40.02, z, 0.109, 3)
}
// West stacks stand on buttresses above the ravine. The bridge aligns with the fourth floor.
export function archiveExterior() {
  northLibrary()
}
