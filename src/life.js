import { finish, tex, lathe } from './craft.js'
import { gateAction } from './spells.js'
import {
  T,
  PI,
  V,
  scene,
  frames,
  box,
  cyl,
  ring,
  beam,
  ball,
  gold,
  wood,
  iron,
  art,
  panel,
  bright,
  canvas,
  blockAt,
  glow,
  range,
  rand,
  group,
  places,
} from './world.js'
import { grand, advance, onStair, pictures, destinations, levelOf } from './grand.js'
import { ghosts } from './people.js'
import { locate } from './navigation.js'
const sides = [-1, 1],
  el = (id) => document.getElementById(id)
const tasks = [
  [
    '07:30',
    'Great Hall',
    'Have breakfast and read the letter',
    'Your owl brought a note. “The feather for your first lesson is on the desk by the door.”',
  ],
  [
    '08:30',
    'Charms',
    'Levitate the feather',
    'The feather is floating. Try again and watch the tip.',
  ],
  [
    '10:00',
    'Transfiguration',
    'Turn buttons into goblets',
    'The goblets take shape. Their reflections in the window still look like buttons.',
  ],
  [
    '11:30',
    'Herbology Greenhouse',
    'Water the flowers',
    'The buds open under the glass. One of them turns towards you.',
  ],
  ['13:30', 'Potions', 'Stir the cauldron', 'Violet mist rises from the cauldrons. Class dismissed.'],
  [
    '15:00',
    'Library',
    'Read the book of passages',
    '“The portrait between the windows takes you to the place named on its plaque.”',
  ],
  [
    '17:00',
    'Room of Requirement',
    'Ask for a place to study',
    'Shelves of books appear around you.',
  ],
  ['19:00', 'Astronomy Tower', 'Watch the sky', 'The first stars appear above the castle.'],
  ['21:00', 'Dormitory · Gryffindor', 'Rest', 'You draw the curtains. Lessons start early tomorrow.'],
]
const houses = ['Gryffindor', 'Slytherin', 'Ravenclaw', 'Hufflepuff']
let house = 0,
  done = new Set(),
  storage = 'hogwarts.caderno.2'
try {
  const data = JSON.parse(localStorage.getItem(storage))
  if (data) {
    house = data.house
    done = new Set(data.done)
  }
} catch {}
function save() {
  try {
    localStorage.setItem(storage, JSON.stringify({ house, done: [...done] }))
  } catch {}
}
const effects = [],
  spells = new Map()
let clock = 0
function fx(name, x, y, z, geo, color, run) {
  const obj = new T.Mesh(geo, new T.MeshLambertMaterial({ color, side: T.DoubleSide }))
  obj.position.set(x, y, z)
  scene.add(obj)
  effects.push({ name, obj, x, y, z, run })
  return obj
}
const skyArt = art(
  canvas(1024, 1024, (c) => {
    const g = c.createLinearGradient(100, 0, 825, 1024)
    g.addColorStop(0, '#10172f')
    g.addColorStop(0.43, '#2e4c68')
    g.addColorStop(1, '#151329')
    c.fillStyle = g
    c.fillRect(0, 0, 1024, 1024)
    for (let i = 0; i < 185; i++) {
      let x = rand() * 1024,
        y = x * 0.85 + range(-158, 158),
        r = range(10, 96)
      const h = c.createRadialGradient(x, y, 1, x, y, r)
      h.addColorStop(0, '#d3a7ec1a')
      h.addColorStop(1, '#a0acff00')
      c.fillStyle = h
      c.fillRect(x - r, y - r, 2 * r, 2 * r)
    }
    for (let i = 0; i < 2150; i++) {
      const x = rand() * 1024,
        y = rand() * 1024,
        r = 0.4 + rand() ** 5 * 1.65
      c.fillStyle = i % 3 ? '#dbe8ff' : '#ffe7c4'
      c.beginPath()
      c.arc(x, y, r, 0, 2 * PI)
      c.fill()
      if (i % 33 === 0) {
        c.fillRect(x - 0.47, y - 5, 1, 10)
        c.fillRect(x - 5, y - 0.47, 10, 1)
      }
    }
  }),
)
function skyPanel(x, y, z, w, d) {
  panel(skyArt, x, y, z, w, d, 0, 1, PI / 2)
}
export function hallLife() {
  skyPanel(0, 16.095, -31, 22, 44)
  for (let j = 0; j < 65; j++) {
    const x = range(-8, 8),
      z = range(-48, -12),
      y = range(4.9, 12.7)
    const body = fx('vela', x, y, z, new T.CylinderGeometry(0.05, 0.05, 0.43, 7), 0xffe9b1, (m, t) => {
      m.position.y = y + 0.19 * Math.sin(t * 0.72 + j)
    })
    const flame = new T.Mesh(
      new T.SphereGeometry(0.059, 8, 6),
      new T.MeshBasicMaterial({ color: 0xffdf7d }),
    )
    flame.position.y = 0.31
    flame.scale.y = 1.85
    body.add(flame)
  }
  for (let x of [-7.1, -3.46, 3.46, 7.1]) {
    for (let z of [-17.6, -24.2, -34.5, -42.8]) {
      cyl(gold, x, 1, z, 0.36, 0.11, 0.34)
      for (let i = 0; i < 8; i++)
        ball(
          [0xab3519, 0xc47a2c, 0xcba241, 0x609133][i % 4],
          x + range(-0.2, 0.2),
          1.16 + rand() * 0.08,
          z + range(-0.18, 0.18),
          0.103,
        )
    }
    for (let j = 0; j < 3; j++) {
      const z = -15.8 - j * 0.044
      box(0xede3c2, x, 1 + j * 0.026, z, 0.55, 0.026, 0.29, 0.16)
      cyl(0x991f1a, x, 1.09, z, 0.061, 0.02)
    }
  }
}
function suit(x, y, z) {
  const steel = 0x777882
  cyl(wood, x, y + 0.095, z, 0.53, 0.19, 0.53, 8)
  for (let s of sides) {
    cyl(steel, x + s * 0.154, y + 0.61, z, 0.11, 0.84, 0.145)
    ball(steel, x + s * 0.154, y + 0.69, z, 0.154)
    ball(steel, x + s * 0.154, y + 0.24, z, 0.15, 0.096, 0.218)
    ball(steel, x + s * 0.344, y + 1.47, z, 0.192, 0.15, 0.25)
    beam(steel, [x + s * 0.35, y + 1.43, z], [x + s * 0.323, y + 1.12, z + 0.224], 0.18)
    beam(steel, [x + s * 0.323, y + 1.12, z + 0.224], [x + s * 0.027, y + 1.23, z + 0.288], 0.136)
  }
  cyl(steel, x, y + 1.24, z, 0.239, 0.62, 0.364)
  cyl(gold, x, y + 1.031, z, 0.276, 0.067)
  ball(steel, x, y + 1.805, z, 0.204, 0.254, 0.216)
  cyl(iron, x, y + 1.82, z, 0.216, 0.067)
  cyl(steel, x, y + 2.19, z, 0.117, 0.31, 0)
}
export function corridor(a, y) {
  suit(a * 51.48, y, 3.09)
  suit(a * 51.48, y, 6.93)
  for (let z of [3.09, 6.93]) blockAt(a * 51.48, z, 0.83, 0.83, y)
}
function feather() {
  const g = new T.Shape()
  g.moveTo(0, 0)
  g.quadraticCurveTo(-0.26, 0.37, 0.07, 0.88)
  for (let i = 8; i >= 1; i--) {
    g.lineTo(0.08 + Math.sin(i * 0.35) * 0.074, i * 0.095)
    g.lineTo(0.036, i * 0.095 - 0.04)
  }
  return new T.ShapeGeometry(g)
}
const skylight = art(
  canvas(512, 512, (c) => {
    const g = c.createLinearGradient(0, 0, 512, 512)
    g.addColorStop(0, '#659abb')
    g.addColorStop(0.7, '#d6e9e5')
    g.addColorStop(1, '#fff5d3')
    c.fillStyle = g
    c.fillRect(0, 0, 512, 512)
    c.strokeStyle = '#465554'
    c.lineWidth = 2
    for (let j = 0; j < 12; j++) c.strokeRect(j * 43, 0, 43, 512)
  }),
)
export function roomLife(name, kind, x, y, z, w, s, k, pot, shelf) {
  if (kind === 'beds' || kind === 'hospital') {
    for (let j of [-1, 0, 1])
      for (let a of sides) {
        const X = x + a * w * 0.29,
          Z = z + j * 4
        if (kind === 'beds') {
          box(wood, X, y + 0.32, Z + 1.45, 1.38, 0.61, 0.71)
          blockAt(X, Z + 1.45, 1.44, 0.69, y)
          for (let b of sides) box(gold, X + 0.49 * b, y + 0.33, Z + 1.45, 0.085, 0.65, 0.752)
          box(iron, X, y + 0.42, Z + 1.83, 0.18, 0.16, 0.04)
        } else {
          box(0xdfdbcb, X, y + 0.8, Z + 1.49, 0.72, 1.6, 0.61)
          cyl(0x519b88, X, y + 1.81, Z + 1.49, 0.11, 0.37)
          blockAt(X, Z + 1.49, 0.7, 0.61, y)
        }
      }
  }
  if (kind === 'plants') {
    for (let i = 0; i < 6; i++) {
      const Z = z - 6 + i * 2.4
      for (let a of sides) {
        const blue = art(
          canvas(256, 512, (c) => {
            c.drawImage(tex.meadow.image, (a === 1 ? 1800 : 0) + i * 314, 94, 314, 678, 0, 0, 256, 512)
            c.strokeStyle = '#2834329c'
            c.lineWidth = 3
            for (let j = 0; j < 8; j++) {
              c.strokeRect(0, j * 64, 128, 64)
              c.strokeRect(128, j * 64, 128, 64)
            }
          }),
        )
        panel(blue, x + a * (w / 2 - 0.46), y + 3.44, Z, 2.37, 5.91, PI / 2)
        box(iron, x + a * (w / 2 - 0.51), y + 3.44, Z + 1.17, 0.081, 6, 0.08)
      }
      panel(skylight, x, y + 6.56, Z, w - 0.78, 2.37, 0, 1, PI / 2)
      box(iron, x, y + 6.5, Z + 1.17, w - 0.88, 0.12, 0.09)
    }
  }
  if (name === 'Restricted Section') {
    for (let a of sides) cyl(gold, x + a * 1.38, y + 0.58, z + 4.35, 0.066, 1.16)
    for (let j = -10; j < 10; j++)
      beam(
        0x851c24,
        [x + j * 0.138, y + 0.83 + j * j * 0.003, z + 4.35],
        [x + (j + 1) * 0.138, y + 0.83 + (j + 1) ** 2 * 0.003, z + 4.35],
        0.05,
      )
  }
  if (name === 'Room of Requirement') {
    for (let a of sides)
      for (let j of [-1, 0, 1]) {
        const X = x + j * 4.25,
          Z = z + 3.24 * a
        const obj = fx(name, X, y, Z, new T.BoxGeometry(0.69, 4.9, 3.76), 0x44291e, (m, t, u) => {
          m.scale.y = Math.max(0.005, Math.min(1, u))
          m.position.y = y + 2.45 * m.scale.y
        })
        obj.rotation.y = PI / 2
        for (let n = 0; n < 9; n++)
          for (let l = 0; l < 14; l++) {
            const b = new T.Mesh(
              new T.BoxGeometry(0.57, 0.41, 0.236),
              new T.MeshLambertMaterial({
                color: [0x343848, 0x7b2421, 0xbd8144, 0x35514a][(n + l * 7) % 4],
              }),
            )
            b.position.set(-a * 0.24, n * 0.53 - 2.09, -1.58 + l * 0.243)
            obj.add(b)
          }
      }
  }
  if (kind === 'brew' || kind === 'kitchen') {
    const labels = ['Asphodel', 'Mandrake', 'Valerian', 'Wormwood', 'Dittany', 'Mugwort'].map(
      (text, i) =>
        art(
          canvas(192, 144, (c) => {
            c.fillStyle = '#e5c88b'
            c.fillRect(0, 0, 192, 144)
            c.strokeStyle = '#382416'
            c.lineWidth = 4
            c.strokeRect(6, 6, 180, 132)
            c.fillStyle = '#3e2618'
            c.textAlign = 'center'
            c.font = 'bold 24px Garamond'
            c.fillText(text, 96, 66, 161)
            c.font = '18px Cinzel'
            c.fillText('No. 0' + (i + 1), 96, 107)
          }),
          true,
        ),
    )
    for (let a of sides)
      for (let j = 0; j < 5; j++) {
        const X = x + a * (w / 2 - 0.62),
          H = y + 0.74 + j * 0.82
        box(wood, X, H, z, 0.74, 0.13, 12.82)
        for (let l = 0; l < 20; l++) {
          const b = z - 5.8 + l * 0.61
          const h = range(0.42, 0.66)
          lathe(
            [0x457171, 0x6c3124, 0xa67445, 0x4b5c43][(l + j) % 4],
            X,
            H + 0.067,
            b,
            [
              [0.121, 0],
              [0.166, 0.12],
              [0.169, 0.62],
              [0.098, 0.75],
              [0.081, 0.91],
              [0.11, 0.93],
              [0.11, 1],
            ],
            1,
            h,
            10,
          )
          cyl(wood, X, H + h + 0.092, b, 0.084, 0.065)
          panel(labels[(l + 3 * j) % 6], X - a * 0.177, H + 0.284, b, 0.224, 0.168, (-a * PI) / 2)
        }
      }
  }
  for (let a of sides)
    for (let j = -1; j <= 1; j++) {
      const X = x + a * w * 0.235,
        Z = z + j * 3.28
      if (name === 'Charms') {
        const pen = fx(name, X, y + 1.1, Z, feather(), 0xfff2cb, (m, t, u) => {
          const q = Math.min(1, u / 1.35)
          m.position.y = y + 1.1 + q * (1.18 + 0.22 * Math.sin(t * 1.62 + j))
          m.rotation.z = a * (1.21 - 0.86 * q + 0.13 * q * Math.sin(t))
          m.rotation.y = 0.46 * q * Math.sin(t + j)
        })
        const shaft = new T.Mesh(
          new T.CylinderGeometry(0.007, 0.014, 0.83, 6),
          new T.MeshLambertMaterial({ color: 0x996832 }),
        )
        shaft.position.y = 0.34
        pen.add(shaft)
      }
      if (name === 'Transfiguration' && !(a === 1 && j === 0)) {
        fx(
          name,
          X + 0.48,
          y + 1.19,
          Z,
          new T.CylinderGeometry(0.21, 0.068, 0.39, 12),
          gold,
          (m, t, u) => {
            m.scale.y = 0.08 + 0.92 * Math.min(1, u * 2)
            m.position.y = y + 1.02 + m.scale.y * 0.196
            m.rotation.y = u * 3
          },
        )
      }
      if (name === 'Herbology Greenhouse')
        for (let n = 0; n < 7; n++) {
          const angle = (PI * 2 * n) / 7
          fx(
            name,
            X + 0.81 + 0.205 * Math.sin(angle),
            y + 3.31,
            Z + 0.205 * Math.cos(angle),
            new T.SphereGeometry(0.183, 8, 6),
            0xff865e,
            (m, t, u) => {
              m.scale.setScalar(0.04 + 0.96 * Math.min(1, u))
              m.position.y = y + 3.06 + 0.15 * Math.min(1, u)
              m.scale.y *= 0.55
            },
          )
        }
      if (name === 'Potions')
        for (let n = 0; n < 9; n++) {
          fx(name, X, y + 1.82, Z, new T.SphereGeometry(0.073, 7, 5), 0xd386fa, (m, t, u) => {
            const v = (t * 0.43 + n * 0.29) % 1
            m.visible = u > 0
            m.position.set(X + 0.27 * Math.cos(t + n), y + 1.8 + v * 1.52, Z + 0.23 * Math.sin(t + n))
            m.scale.setScalar(1 - v)
          })
        }
    }
}
export function studentLife(p, travel, toggle, notice, snd) {
  const journal = el('journal')
  const houseBar = el('houses'),
    rows = el('classes')
  let lastAction = '',
    active = null
  function fill() {
    tasks[8][1] = 'Dormitory · ' + houses[house]
    rows.replaceChildren()
    houseBar.replaceChildren()
    houses.forEach((name, i) => {
      const b = document.createElement('button')
      b.textContent = name
      b.classList.toggle('current', house === i)
      b.onclick = () => {
        house = i
        save()
        fill()
      }
      houseBar.append(b)
    })
    tasks.forEach(([time, name, label], i) => {
      const row = document.createElement('button')
      row.innerHTML =
        '<time>' +
        time +
        '</time><span>' +
        name +
        '<em>' +
        label +
        '</em></span><b>' +
        (done.has(i) ? '✓' : '→') +
        '</b>'
      row.onclick = () => {
        journal.close()
        travel(places.find((l) => l.name === name))
      }
      rows.append(row)
    })
    el('status').textContent = done.size + ' of ' + tasks.length + ' activities'
  }
  fill()
  el('newday').onclick = () => {
    done.clear()
    spells.clear()
    save()
    fill()
  }
  el('book').onclick = () => {
    fill()
    toggle(journal)
  }
  const messages = [
    'The Library is west of the staircase on the fourth floor.',
    'Look opposite the tapestry on the seventh floor for the Room of Requirement.',
    'Stay on the steps when the staircase starts moving.',
    'The arches on the first and third landings lead to the West Wing.',
    'You can reach the tower from the far end of the upper East Wing.',
  ]
  let line = 0
  function speak() {
    notice('“' + messages[line++ % messages.length] + '”')
    snd.chime()
  }
  const exitButton = el('leaveDorm')
  const dormPrefix = 'Dormitory · '
  function commonRoom(here) {
    if (!here?.name.startsWith(dormPrefix)) return null
    const name = here.name.slice(dormPrefix.length)
    return places.find((place) => place.name === name)
  }
  function leaveDorm() {
    const room = !p.air && commonRoom(locate(p))
    if (room) travel(room)
  }
  function choose(here) {
    const gate = gateAction(p, toggle, notice, snd)
    if (gate) return gate
    const stair = onStair(p)
    if (stair)
      return stair.moving
        ? ['Stairs in motion', () => notice('Wait for the stairs to reach the landing.')]
        : [
            'Rotate staircase',
            () => {
              advance(0, p, true)
              snd.chime()
            },
          ]
    const i = tasks.findIndex((t) => t[1] === here?.name)
    if (here?.name.startsWith(dormPrefix) && (i < 0 || done.has(i))) {
      return ['Return to common room', leaveDorm]
    }
    if (i >= 0)
      return [
        tasks[i][2],
        () => {
          done.add(i)
          spells.set(here.name, clock)
          save()
          fill()
          snd.chime()
          notice(tasks[i][3])
          if (i === 0) {
            p.x = -1.82
            p.z = -16.34
            p.yaw = 1.46
            p.pitch = -0.36
          }
          if (i === 7) {
            p.pitch = 0.21
            p.yaw = 2.18
          }
          if (i === 8) {
            active = choose(here)
            updatePrompt()
            p.pitch = -0.19
            p.yaw = -1.16
            document.body.animate([{ opacity: 1 }, { opacity: 0 }, { opacity: 1 }], { duration: 2400 })
          }
        },
      ]
    if (
      ghosts.some(
        (g) => g.visible && Math.hypot(g.position.x - p.x, g.position.z - p.z, g.position.y - p.y) < 3.8,
      )
    )
      return ['Listen to the ghost', speak]
    const pic = pictures.find(
      (m) => !m.target && Math.hypot(m.x - p.x, m.z - p.z) < 2.45 && Math.abs(m.y - p.y - 1.6) < 1.6,
    )
    if (pic)
      return [
        'Speak to the portrait',
        () => {
          pic.phase = 14.2 - clock
          pic.last = -1
          speak()
        },
      ]
    if (houses.includes(here?.name))
      return [
        'Go to the dormitory',
        () => travel(places.find((l) => l.name === 'Dormitory · ' + here.name)),
      ]
    return null
  }
  function updatePrompt() {
    if (active?.[0] !== lastAction) {
      lastAction = active?.[0]
      el('portal').hidden = !active
      if (active) el('portal').lastElementChild.textContent = lastAction
    }
  }
  return {
    leaveDorm,
    use: () => active?.[1](),
    update(t, portal) {
      clock = t
      const here = locate(p)
      const room = commonRoom(here)
      if (exitButton.hidden === !!room) exitButton.hidden = !room
      // The two tower bedrooms are directly above their common rooms.
      if (room && here.exitZ != null && Math.abs(p.x - here.x) < 0.95 && p.z > here.exitZ) {
        travel(room)
        return
      }
      for (const { name, obj, x, y, z, run } of effects) {
        obj.visible =
          Math.abs(p.x - x) < 21 && Math.abs(p.z - z) < 41 && (name === 'vela' || Math.abs(p.y - y) < 6)
        if (obj.visible) run(obj, t, spells.has(name) ? t - spells.get(name) : 0)
      }
      active = portal ? ['Passage · ' + portal.name, () => travel(portal)] : choose(here)
      updatePrompt()
    },
  }
}

export const currentHouse = () => house
