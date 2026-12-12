import {
  T,
  V,
  PI,
  scene,
  frames,
  batches,
  visibleAreas,
  blockers,
  group,
  box,
  beam,
  ball,
  cyl,
  ring,
  add,
  panel,
  gold,
  dark,
  iron,
  wall,
  stone,
  trim,
  roof,
  lamp,
  glow,
  pool,
  blockAt,
  stop,
  canvas,
  art,
} from './world.js'
import { parquet, brass, walnut, marble, runner, turned, lathe, column, soft, vault } from './craft.js'
import { arch, door, windowAt, rose } from './art.js'
import { openVolume } from './folios.js'
import { peak } from './spires.js'

const CX = -82.5,
  CZ = -63.8,
  Y = 14,
  sides = [-1, 1]
export const shelfGate = { requested: false, progress: 0 }
export const inHiddenWing = (x, z) => x < -74.19 && x > -90.43 && z > -72.18 && z < -55.68
export const bySilverBook = (x, z) => x < -71.59 && x >= -74.4 && Math.abs(z - CZ) < 1.25

export function hiddenFloor(x, z, y, free) {
  if (y !== Y) return
  if (x < -73.42 && x >= -75.56 && Math.abs(z - CZ) < 1.19) return shelfGate.progress >= 0.96 ? 14 : null
  if (x < -74.23 && z < -55.8) {
    if (x <= -89.43 || x >= -75.43 || z < -70.97 || z > -56.68) return null
    if (x > -78.06 && z > CZ + 1.09 && z < CZ + 2.28) return null
    return free()
  }
}
export function secretAction(p, toggle, notice, snd) {
  if (p.y !== Y) return
  if (bySilverBook(p.x, p.z) && !shelfGate.requested)
    return [
      'Pull the silver book',
      () => {
        shelfGate.requested = true
        snd.chime()
        notice('A hidden latch clicks. Follow the flying books.')
      },
    ]
  if (inHiddenWing(p.x, p.z) && Math.hypot(p.x - CX, p.z - CZ) < 2.77)
    return [
      'Read the Midnight Atlas',
      () => {
        snd.chime()
        const book = document.getElementById('midnight')
        openPage(0)
        toggle(book)
      },
    ]
}
const pages = [
  [
    'The shifting stair',
    'Wait where the crimson runner meets the middle of a flight. A quiet click means the stairs are ready to turn.',
    'Stand halfway up a moving staircase and press E. Let it lock into place before stepping off.',
  ],
  [
    'The listening wall',
    'Beyond the last landing a tapestry faces an empty wall. Ask the castle for a quiet place to study. It listens to footsteps.',
    'Pass the tapestry three times on the seventh floor. Watch the stone on the opposite side.',
  ],
  [
    'Below the viaduct',
    'On still nights the lamps cast a second bridge in the lake. The arches nearest the shore are shallow. The outer spans run deep.',
    'Press T to take off. Descend with C and aim between two stone piers well away from the cliffs.',
  ],
]
let leaf = 0
function openPage(n) {
  leaf = (n + pages.length) % pages.length
  const [name, verse, clue] = pages[leaf]
  const el = (id) => document.getElementById(id)
  el('pageName').textContent = name
  el('verse').textContent = verse
  el('secretClue').textContent = clue
  el('leaf').textContent = ['I', 'II', 'III'][leaf] + ' / III'
  el('atlasStar').style.transform = 'rotate(' + leaf * 60 + 'deg)'
  el('older').onclick = () => openPage(leaf - 1)
  el('newer').onclick = () => openPage(leaf + 1)
}
function pivotingStack(shelf) {
  // Batch a real bookcase in hinge-local coordinates. Its moving leaves are
  // tested by the flight collider, never in the baked walking clearances.
  group('archive')
  const first = batches.length,
    n = blockers.length
  shelf(1.52, 0, 0, 0, 3.04, 3.962)
  blockers.length = n
  const silver = 0xa9e1f6
  box(0x334953, 1.52, 1.798, 0.318, 0.24, 0.56, 0.178)
  for (let y of [1.565, 1.602, 1.989, 2.032]) box(silver, 1.52, y, 0.424, 0.243, 0.021, 0.018)
  ring(silver, 1.52, 1.797, 0.431, 0.074, 0.011)
  for (let s of sides) box(brass, 1.52 + s * 1.48, 2, 0.34, 0.059, 3.968, 0.045)
  group('archive')
  const hinge = new T.Group()
  hinge.position.set(-74.415, Y, CZ + 1.52)
  hinge.userData.passage = true
  hinge.userData.region = 'archive'
  scene.add(hinge)
  for (const mesh of batches.splice(first)) hinge.add(mesh)
  const jewel = new T.Mesh(new T.OctahedronGeometry(0.053), new T.MeshBasicMaterial({ color: 0xc8fbff }))
  jewel.position.set(1.52, 1.797, 0.468)
  hinge.add(jewel)
  const light = new T.PointLight(0x71cfff, 1.14, 3.16, 1.36)
  light.position.set(1.52, 1.797, 0.738)
  hinge.add(light)
  let time = 0
  function shift(t) {
    const dt = Math.max(0, t - time)
    time = t
    if (shelfGate.requested) shelfGate.progress = Math.min(1, shelfGate.progress + dt / 1.37)
    const k = shelfGate.progress
    const ease = k * k * (3 - 2 * k)
    hinge.rotation.y = PI * 0.5 + ease * PI * 0.5
    jewel.rotation.y = t * 1.3
    light.intensity = (1.32 + 0.4 * Math.sin(t * 2.31)) * (1 - 0.89 * ease)
    hinge.visible = visibleAreas.has('archive')
  }
  hinge.rotation.y = PI * 0.5
  frames.push(shift)
}
function celestialFloor() {
  const mat = art(
    canvas(1024, 1024, (c) => {
      c.translate(512, 512)
      c.fillStyle = '#122431'
      c.beginPath()
      c.arc(0, 0, 506, 0, PI * 2)
      c.fill()
      c.strokeStyle = '#bb9452'
      for (const r of [274, 295, 415, 425, 482, 497]) {
        c.lineWidth = r === 482 ? 6 : 2
        c.beginPath()
        c.arc(0, 0, r, 0, PI * 2)
        c.stroke()
      }
      for (let k = 0; k < 144; k++) {
        c.fillStyle = '#d5af68'
        c.fillRect(0, -475, 2, k % 6 === 0 ? 23 : 11)
        c.rotate(PI / 72)
      }
      for (let k = 0; k < 16; k++) {
        const v = k % 2 === 0 ? 403 : 272
        c.beginPath()
        c.moveTo(0, -v)
        c.lineTo(-51, -122)
        c.lineTo(0, -192)
        c.lineTo(51, -122)
        c.closePath()
        c.fillStyle = k % 2 ? '#39556b' : '#b3935b'
        c.fill()
        c.stroke()
        c.rotate(PI / 8)
      }
    }),
    true,
  )
  panel(mat, CX, Y + 0.048, CZ, 7.65, 7.65, 0, 1, -PI / 2)
  ring(brass, CX, Y + 0.05, CZ, 3.81, 0.046, 0, PI / 2)
}
function dais() {
  celestialFloor()
  lathe(
    marble,
    CX,
    Y + 0.064,
    CZ,
    [
      [0.973, 0],
      [0.974, 0.12],
      [0.8, 0.2],
      [0.8, 0.31],
      [0.612, 0.38],
      [0.412, 0.56],
      [0.372, 0.942],
      [0.593, 1.09],
      [0.706, 1.185],
    ],
    1,
    1,
    40,
  )
  cyl(brass, CX, Y + 0.36, CZ, 0.825, 0.06, 0.825, 40)
  for (let i = 0; i < 12; i++)
    turned(
      brass,
      CX + 0.481 * Math.sin((i * PI) / 6),
      Y + 0.496,
      CZ + 0.481 * Math.cos((i * PI) / 6),
      0.607,
      0.085,
    )
  soft(walnut, CX, 15.291, CZ, 1.052, 0.162, 1.46, 0.065)
  soft(brass, CX, 15.358, CZ, 1, 0.052, 1.405, 0.024)
  soft(walnut, CX, 15.451, CZ, 0.912, 0.094, 1.316, 0.017, 0, 0, -0.298)
  box(brass, CX + 0.449, 15.376, CZ, 0.034, 0.103, 1.315)
  blockAt(CX, CZ, 1.95, 1.97, Y)
  const book = openVolume()
  book.position.set(CX, 15.499, CZ)
  book.rotation.set(0.298, PI * 0.5, 0, 'YXZ')
  scene.add(book)
  const light = new T.PointLight(0x7ad9ff, 4, 5, 1.37)
  light.position.set(CX, 16.61, CZ)
  scene.add(light)
  const system = new T.Group()
  system.position.set(CX, 19.94, CZ)
  const metal = new T.MeshPhongMaterial({ color: 0xc9974c, specular: 0xfde1be, shininess: 42 })
  for (let j = 0; j < 4; j++) {
    const r = 1.17 + j * 0.245
    const orbit = new T.Mesh(new T.TorusGeometry(r, 0.023, 8, 84), metal)
    orbit.rotation.set(0.978 + j * 0.58, 0.347 * j, 0.118 * j)
    const planet = new T.Mesh(new T.SphereGeometry(0.097 + 0.027 * j, 20, 11), metal)
    planet.position.x = r
    orbit.add(planet)
    system.add(orbit)
  }
  const star = new T.Mesh(
    new T.SphereGeometry(0.298, 24, 14),
    new T.MeshBasicMaterial({ color: 0xd4efff }),
  )
  system.add(star)
  scene.add(system)
  glow(CX, 19.94, CZ, 3.87, 0x82d1ff, 0.992)
  glow(CX, 15.65, CZ, 1.93, 0x5fcbfe, 0.776)
  frames.push((t, camera) => {
    const visible = visibleAreas.has('archive') && camera.position.x < -67 && camera.position.z < -49
    book.visible = system.visible = light.visible = visible
    if (!visible) return
    system.rotation.y = t * 0.142
    for (let i = 0; i < 4; i++) system.children[i].rotation.z = t * (0.21 + i * 0.037)
    light.intensity = 2.65 + 0.62 * Math.sin(t * 1.6)
  })
}
export function secretWing(shelf) {
  group('archive')
  stop('Secret Library Wing', -72.139, Y, CZ, PI / 2, 0.016, 'Fourth Floor')
  door(-74.91, Y, CZ, 16, 7, 3.954, PI / 2, 0.408)
  pivotingStack(shelf)
  box(parquet, CX, 13.81, CZ, 15.36, 0.38, 16)
  box(wall, CX, 22.87, CZ, 15.67, 0.381, 16.21)
  box(wall, -90.164, 18.424, CZ, 0.473, 8.853, 16.1)
  box(wall, -74.91, 21.925, CZ, 0.437, 1.857, 16.1)
  for (const side of sides) {
    const z = CZ + side * 7.973
    box(wall, CX, 18.421, z, 15.5, 8.848, 0.48)
    for (let j = -1; j <= 1; j++) {
      const x = CX + 4.77 * j
      shelf(x, Y, z - side * 0.654, side === 1 ? Math.PI : 0, 4.28, 4.69)
      windowAt(x, 20.641, z - side * 0.293, 2.58, 3.267, side === 1 ? PI : 0, 1)
      arch(x, 19.14, z - side * 0.393, 2.852, 1.854, 1.417, 0, 0.137, 0.194)
    }
    for (let k = -1; k <= 1; k++) {
      const x = CX + k * 4.783,
        Z = CZ + side * 5.118
      column(x, Y, Z, 5.924, 0.268, trim)
      lamp(x, 16.07, Z - side * 0.43, 0.905)
      pool(x, Y + 0.078, Z, 3.38)
      blockAt(x, Z, 0.871, 0.899, Y)
    }
    windowAt(-89.851, 17.918, CZ + side * 5.12, 2.13, 6.17, PI / 2, 2)
    arch(-89.782, Y + 0.66, CZ + side * 5.12, 2.577, 4.512, 2.009, PI / 2, 0.181, 0.365)
    runner(CX, Y, CZ + side * 4.298, 1.341, 12.289, 'blueRug', 0xcecaec, PI / 2)
  }
  for (let j = -1; j <= 1; j++) vault(CX, Y, CZ + 5.14 * j, 14.965, 5.18, 5.878, 2.766, stone, trim)
  rose(-89.801, 18.746, CZ, 2.745, PI / 2)
  ring(brass, -89.76, 18.746, CZ, 2.878, 0.118, PI / 2)
  for (const side of sides) lamp(-89.508, 15.62, CZ + side * 3.162, 0.88)
  dais()
  group('clockShell')
  // A buttressed roof and masonry drum above the lake give the new wing a
  // matching exterior without intruding on the vaulted room.
  cyl(stone, CX, -11, CZ, 10.833, 50, 9.984, 24)
  box(wall, CX, 18.42, CZ, 15.69, 9.1, 16.47)
  for (let j = -1; j <= 1; j++) {
    windowAt(CX + j * 4.77, 19.347, CZ - 8.291, 2.284, 5.51, PI, 1)
    windowAt(CX + j * 4.77, 19.347, CZ + 8.291, 2.284, 5.51, 0, 1)
  }
  for (const side of sides) {
    box(roof, CX + side * 3.913, 26.44, CZ, 10.927, 0.29, 16.852, 0, 1, 0, -side * 0.745)
    for (let s of sides) {
      const X = CX + side * 7.49,
        Z = CZ + s * 7.969
      cyl(wall, X, 11.965, Z, 0.987, 23.42, 0.94, 16)
      peak(X, 23.64, Z, 1.055, 5.193)
      cyl(stone, X, -14.4, Z, 1.704, 29.627, 0.981, 18)
      const end = new T.Shape()
      end.moveTo(-7.84, 0)
      end.lineTo(0, 7.399)
      end.lineTo(7.84, 0)
      end.closePath()
      if (side === 1) add(new T.ShapeGeometry(end), wall, CX, 22.88, CZ + 8.21 * s)
    }
  }
  rose(-90.461, 18.416, CZ, 2.37, -PI / 2)
  group('done')
}
