import { flightRegion } from './airspace.js'
import { stairNodes, onLakeside, pierXs } from './lake-route.js'
import { arrival, tower } from './towers.js'
import { grand, CX, CZ, flights, levelOf } from './grand.js'
import { places, PI, rand } from './world.js'
import { locate } from './navigation.js'
const el = (s) => document.getElementById(s)
const area = el('area'),
  name = el('name'),
  map = el('map'),
  mini = el('mini'),
  dial = el('bearing').getContext('2d')
function indoorFlight(p) {
  if (!p.air) return null
  const region = flightRegion(p.x, p.y, p.z)
  if (region === 'outside') return null
  const y =
    region === 'cellar'
      ? -7
      : region === 'library'
        ? 14
        : region === 'secret'
          ? 24.5
          : region === 'tower'
            ? p.y >= 31.1
              ? 31.5
              : 24.5
            : region === 'wing'
              ? p.y >= 6.5
                ? 7
                : 0
              : region === 'stairs'
                ? p.y
                : 0
  return { ...p, y, air: false }
}
function getFloor(p) {
  p = indoorFlight(p) ?? p
  if (onLakeside(p.x, p.z, p.y)) return 0
  if (p.z >= 98) return 101
  if (
    p.air ||
    (p.y === 0 && p.z >= -14) ||
    (p.y === 0 && p.x > 54) ||
    (p.name === 'Marble Staircase' && p.y === 1.75)
  )
    return 0
  if (p.y === 14 && p.x < -40.1 && p.z < -18) return 14
  if (p.y === 24.5 && p.z < -38 && p.x > -28) return 88
  if (tower(p.x, p.z)) return 88
  if (grand(p.x, p.z)) return 99
  if (p.y > 30) return 44
  if (p.y > 0 && p.y < 3.51 && p.x > -16.77 && p.x < -9.79 && Math.abs(p.z + 11.85) < 1.14) return 0
  return Math.round(p.y / 7) * 7
}
const deckNames = [
    'Dungeons',
    'Ground Floor',
    'Upper Floor',
    'Fourth Floor',
    'Staircase',
    'Towers',
    'Astronomy',
    'Grounds',
  ],
  levels = [-7, 0, 7, 14, 99, 88, 44, 101]
const views = {
  '-7': [6.9, 0, -14],
  0: [3.94, -10, 14],
  7: [6.9, 0, 5],
  14: [9.22, -54, -44],
  99: [22, -29, -26],
  88: [13.9, -38, -38],
  44: [24, 37, -26],
  101: [3.04, 20, 168],
}
const labelPositions = {
  'Stone Bridge': [0, 64],
  'Viaduct Courtyard': [0, 15],
  'Great Hall': [0, -33],
  'Entrance Hall': [0, -11.1],
  'Cloister Garden': [10, 5],
  'Marble Staircase': [-13, -12],
  'Clock Tower Courtyard': [-58.5, -1],
  'Wooden Bridge': [-76, 5],
  'Herbology Greenhouse': [69, -19],
  'Transfiguration Courtyard': [69, 5],
  Kitchens: [0, -33],
  'Secret Library Wing': [-82.5, -63.8],
  'Restricted Section': [-68, -64],
  Library: [-68, -43],
  'Library Walkway': [-52, -26],
  'Room of Requirement': [-19.7, -42],
  'Stone Circle': [-95, 5],
  'Boathouse Steps': [11, 31],
  Boathouse: [43, 40],
}
let currentY = 3.5
const ink = '#513823'
function paper(size) {
  const c = document.createElement('canvas')
  c.width = c.height = size
  const ctx = c.getContext('2d'),
    g = ctx.createRadialGradient(size * 0.45, size * 0.44, 0, size * 0.5, size * 0.5, size * 0.7)
  g.addColorStop(0, '#f4da9e')
  g.addColorStop(0.65, '#d6b677')
  g.addColorStop(1, '#88522c')
  ctx.fillStyle = g
  ctx.fillRect(0, 0, size, size)
  for (let i = 0; i < size * size * 0.25; i++) {
    ctx.fillStyle = rand() < 0.5 ? '#572b181a' : '#fff4ce22'
    ctx.fillRect(rand() * size, rand() * size, 2, 2)
  }
  return c
}
const sheet = paper(860),
  disc = paper(340)
function plan(ctx, y) {
  function rect(x, z, w, d, fill = '#ecd49d') {
    ctx.fillStyle = fill
    ctx.fillRect(x, z, w, d)
    ctx.strokeRect(x, z, w, d)
  }
  ctx.lineWidth = 0.48
  ctx.strokeStyle = ink
  if (y === 101) {
    ctx.lineWidth = 1.1
    rect(-102, 98, 244, 159, '#c8b376')
    rect(-4, 60, 8, 38)
    ctx.beginPath()
    ctx.moveTo(0, 98)
    ctx.lineTo(0, 208)
    ctx.moveTo(-59, 171)
    ctx.lineTo(-59, 151)
    ctx.lineTo(0, 150)
    ctx.lineTo(44, 173)
    ctx.moveTo(-28, 121)
    ctx.lineTo(0, 121)
    ctx.stroke()
    for (let s of [-1, 1]) for (let j = 0; j < 3; j++) rect(s * 11 - 5, 109 + j * 14, 10, 10, '#88925e')
    for (let [x, z, w, h] of [
      [79, 173, 41, 64],
      [79, 173, 33, 54],
      [79, 173, 10, 10],
      [-59, 171, 8, 8],
      [-28, 121, 6, 6],
    ]) {
      ctx.beginPath()
      ctx.ellipse(x, z, w, h, 0, 0, 2 * PI)
      ctx.fillStyle = '#dac58c'
      ctx.fill()
      ctx.stroke()
    }
    for (let j = 0; j < 68; j++) {
      let x = -99 + ((j * 37) % 104),
        z = 211 + ((j * 23) % 39)
      ctx.beginPath()
      ctx.moveTo(x, z - 4)
      ctx.lineTo(x + 3, z + 3)
      ctx.lineTo(x - 3, z + 3)
      ctx.closePath()
      ctx.stroke()
    }
    return
  }
  if (y === 14) {
    rect(-41, -38, 24, 24, '#c4a36d')
    rect(-72, -27.62, 31, 3.24)
    rect(-72, -30, 8, 4.2)
    rect(-77, -56, 18, 26)
    rect(-75, -72, 14, 16, '#c8a876')
    rect(-90, -71.8, 15, 16, '#af9271')
    for (let j of [-1, 1]) rect(-89.5, -64.34 + j * 6.77, 13.87, 0.92, '#734530')
    rect(-76, -65.32, 2.68, 3.128)
    for (let a of [-1, 1]) {
      for (let i = 0; i < 6; i++) rect(-68 + a * 7.8 - 0.55, -55 + 4.1 * i, 1.1, 3.61, '#875738')
      for (let i = 0; i < 3; i++) {
        rect(-68 + a * 3.25 - 1.74, -49 + 5 * i, 3.48, 1.35, '#ae7951')
        rect(-68 + a * 3.52 - 1.83, -70 + 4 * i, 3.66, 0.74, '#875738')
      }
    }
    ctx.font = '1.77px Cinzel'
    ctx.textAlign = 'center'
    ctx.fillStyle = ink
    ctx.fillText('Staircase', -29, -26)
    return
  }
  if (y === 88) {
    rect(-41, -38, 24, 24)
    rect(-31, -46, 4, 8)
    rect(-26.8, -46, 14.36, 8.06)
    rect(-35, -62, 12, 16)
    rect(-56, -32, 4, 7)
    rect(-60, -48, 12, 16)
    rect(-55, -27, 14, 2)
    ctx.beginPath()
    ctx.arc(-46, -28.5, 3.5, 0, 2 * PI)
    ctx.stroke()
    return
  }
  if (y === 99) {
    rect(CX - 12, CZ - 12, 24, 24)
    rect(CX - 7.6, CZ - 7.6, 15.2, 15.2, '#77512f')
    for (let i of [-1, 1]) for (let j of [-1, 1]) rect(CX + i * 6 - 1.6, CZ + j * 6 - 1.6, 3.2, 3.2)
    let f = flights[Math.min(7, levelOf(currentY))]
    ctx.save()
    ctx.translate(f.x, f.z)
    ctx.rotate(-f.angle)
    for (let t = 0; t < 21; t++) rect(-1.43, -1.6 - ((t + 1) * 8.8) / 21, 2.86, 8.8 / 21)
    ctx.restore()
    return
  }
  if (y === 44) {
    ctx.beginPath()
    ctx.arc(37, -26, 8, 0, PI * 2)
    ctx.stroke()
    for (let j = 0; j < 12; j++)
      rect(37 + 7 * Math.sin((j * PI) / 6) - 0.5, -26 + 7 * Math.cos((j * PI) / 6) - 0.5, 1, 1, ink)
    return
  }
  if (y === -7) {
    rect(-4, 2, 20, 6)
    rect(-4, -9, 8, 11)
    rect(-11, -53, 22, 44)
    for (const x of [-7.1, -3.46, 3.46, 7.1]) rect(x - 0.9, -46, 1.8, 30, '#a57345')
  }
  if (y === 0) {
    ctx.save()
    ctx.lineWidth = 0.36
    ctx.strokeStyle = '#674621af'
    for (let j = 0; j < 26; j++) {
      ctx.beginPath()
      for (let i = -130; i < 130; i += 2.5)
        ctx.lineTo(i, 29 + j * 4 + Math.sin(i * 0.36 + j * 0.1) * 1.5 + Math.sin(i * 0.88 + j) * 0.35)
      ctx.stroke()
    }
    ctx.restore()
    ctx.save()
    ctx.strokeStyle = '#694526a0'
    ctx.lineWidth = 0.34
    for (let i = 0; i < 120; i++) {
      const x = (i % 2 ? 1 : -1) * (25 + Math.sin(i * 3.33) * 8 + ((i * 17) % 55)),
        z = 38 + ((i * 37) % 120)
      ctx.beginPath()
      ctx.moveTo(x, z)
      ctx.lineTo(x + 3, z + 6)
      ctx.lineTo(x - 3, z + 6)
      ctx.closePath()
      ctx.stroke()
    }
    ctx.restore()
    rect(-4.7, 22, 9.4, 76)
    rect(-3.66, 22, 7.32, 76, '#d7b578')
    for (let a of [-1, 1]) for (let i = 0; i < 7; i++) rect(a * 4.56 - 0.96, 23 + i * 12, 1.92, 2, ink)
    ctx.save()
    ctx.lineJoin = 'round'
    ctx.beginPath()
    ctx.moveTo(9.25, 21)
    for (const pt of stairNodes) ctx.lineTo(pt.x, pt.z)
    ctx.lineTo(55, 44.68)
    ctx.lineWidth = 4.1
    ctx.strokeStyle = ink
    ctx.stroke()
    ctx.lineWidth = 3.26
    ctx.strokeStyle = '#efdaae'
    ctx.stroke()
    ctx.restore()
    rect(31.36, 32.7, 23.34, 10.44)
    for (const px of pierXs) rect(px - 0.76, 46, 1.52, 4.9)
    rect(-16, -9, 32, 31)
    rect(-11, -53, 22, 38)
    rect(-11, -15, 22, 6, '#dcb97d')
    rect(-16, -13.4, 5, 3.06)
    rect(-62, -11.5, 8, 19.5)
    rect(-95, 2.35, 33, 5.3)
    ctx.beginPath()
    ctx.arc(-95, 5, 10.45, 0, 2 * PI)
    ctx.fillStyle = '#acac76'
    ctx.fill()
    ctx.stroke()
    rect(54, -11, 30, 32)
    for (let a of [-1, 1])
      for (let b of [-1, 1]) rect(69 + 6 * a - 4, 5 + 6.47 * b - 4.2, 8, 8.4, '#849656')
    rect(61, -27, 16, 16, '#b3b788')
    for (let j = 1; j <= 5; j++) rect(61, -27 + 2.6 * j, 16, 0.11, '#987753')
    for (let a of [-1, 1])
      for (let z of [-2.81, 13.6]) rect(a * 7.48 - 3.73, z - 3.62, 7.46, 7.24, '#8f985e')
    for (let x of [-7, -3.4, 3.4, 7]) rect(x - 0.67, -46, 1.34, 30, '#ad834d')
  }
  for (let a of [-1, 1]) {
    ctx.save()
    ctx.scale(a, 1)
    rect(16, -14, 38, 38)
    for (let i = 0; i < 3; i++) rect(16 + (i * 38) / 3, 8, 38 / 3, 16, '#dbc084')
    for (let i = 0; i < 2; i++) rect(26 + i * 14, -14, 14, 16, '#dbc084')
    for (let j = 0; j < 12; j++) rect(16, -10 + j, 10, 1)
    ctx.beginPath()
    ctx.moveTo(21, 2)
    ctx.lineTo(21, -10)
    ctx.stroke()
    ctx.restore()
  }
}
function arrow(ctx, p, scale) {
  ctx.save()
  ctx.translate(p.x, p.z)
  ctx.rotate(-p.yaw)
  ctx.scale(scale, scale)
  ctx.beginPath()
  ctx.moveTo(0, -1)
  ctx.lineTo(0.69, 0.84)
  ctx.lineTo(0, 0.5)
  ctx.lineTo(-0.69, 0.84)
  ctx.closePath()
  ctx.fillStyle = '#8e271c'
  ctx.fill()
  ctx.lineWidth = 0.18
  ctx.strokeStyle = '#fff2b8'
  ctx.stroke()
  ctx.restore()
}
function compass(yaw) {
  dial.clearRect(0, 0, 760, 116)
  const g = dial.createLinearGradient(0, 0, 760, 0)
  for (let [k, v] of [
    [0, 0],
    [0.2, 1],
    [0.8, 1],
    [1, 0],
  ])
    g.addColorStop(k, 'rgba(254,227,176,' + v + ')')
  dial.fillStyle = g
  dial.textAlign = 'center'
  dial.font = '26px Cinzel'
  dial.fillRect(0, 70, 760, 2)
  let deg = (-yaw * 180) / PI
  for (let i = Math.floor(deg / 5) - 13; i <= Math.floor(deg / 5) + 13; i++) {
    let x = 380 + (i * 5 - deg) * 6
    dial.fillRect(x - 1, i % 3 === 0 ? 53 : 61, 2, i % 3 === 0 ? 17 : 9)
    if (i % 9 === 0)
      dial.fillText(['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'][(((i / 9) % 8) + 8) % 8], x, 41)
  }
  dial.save()
  dial.translate(380, 73)
  dial.rotate(PI / 4)
  dial.fillRect(-8, -8, 16, 16)
  dial.fillStyle = '#643e28'
  dial.fillRect(-4, -4, 8, 8)
  dial.restore()
}
export function setupMap(p, travel) {
  let level = 0,
    markers = [],
    last = '',
    was = '',
    hover = -1
  const tabs = el('atlas').querySelector('.tabs'),
    list = el('destinations')
  function paint() {
    const c = map.getContext('2d'),
      [s, ox, oz] = views[level]
    c.drawImage(sheet, 0, 0)
    c.save()
    c.translate(410, 430)
    c.scale(s, s)
    c.translate(-ox, -oz)
    plan(c, level)
    c.restore()
    c.strokeStyle = '#866135'
    c.lineWidth = 2
    c.strokeRect(12, 12, 796, 836)
    c.textAlign = 'center'
    c.fillStyle = ink
    c.font = '27px Cinzel'
    c.fillText('N', 60, 65)
    c.fillText('✧', 60, 99)
    for (let [i, m] of markers.entries()) {
      const l = m.place
      const [x, z] = labelPositions[l.name] || [
        l.x,
        l.type === 'Galleries'
          ? 5
          : level === 0 || level === -7 || level === 7
            ? l.z < 2
              ? -6
              : 16
            : l.z,
      ]
      m.x = 410 + (x - ox) * s
      m.z = 430 + (z - oz) * s
      if (level === 101) {
        m.z = 430 + (m.place.z - oz) * s
        if (m.place.name === 'Owlery') m.z -= 45
      }
      if (level === 88 && m.place.name !== 'Room of Requirement')
        m.z = 430 + (m.place.z - oz - (m.place.y > 30 ? 9 : 0)) * s
      if (level === 99) {
        m.x = 410 + (i - 4) * 68
        m.z = 773
      }
      c.fillStyle = hover === i ? '#9a321e' : '#422b20'
      c.beginPath()
      c.arc(m.x, m.z, 19, 0, PI * 2)
      c.fill()
      c.font = '20px Manrope'
      c.fillStyle = '#ffe5b8'
      c.fillText(i + 1, m.x, m.z + 7)
    }
    if (getFloor(p) === level)
      arrow(c, { x: 410 + (p.x - ox) * s, z: 430 + (p.z - oz) * s, yaw: p.yaw }, 17)
  }
  function show(y) {
    level = y
    hover = -1
    list.replaceChildren()
    list.scrollTop = 0
    el('routeNote').textContent =
      {
        0: 'The east arch of the Viaduct Courtyard leads down to the Boathouse.',
        14: 'Look for a silver book on the west wall of the Restricted Section.',
        88: 'Walk past the seventh-floor tapestry three times to reveal the Room of Requirement.',
        99: 'The upper landings connect the fourth floor to the towers.',
        101: 'Cross the Stone Bridge to reach the gardens.',
        [-7]: 'The fruit painting leads to the kitchens beneath the Great Hall.',
      }[level] || 'Select a destination to travel there.'
    tabs.replaceChildren()
    for (let [i, l] of levels.entries()) {
      let b = document.createElement('button')
      b.textContent = deckNames[i]
      b.classList.toggle('current', y === l)
      b.onclick = () => show(l)
      tabs.append(b)
    }
    markers = places.filter((l) => getFloor(l) === level).map((place) => ({ place }))
    for (let [i, m] of markers.entries()) {
      let b = document.createElement('button')
      b.innerHTML = '<b>' + (i + 1) + '</b>' + m.place.name
      b.onclick = () => travel(arrival(m.place))
      b.onmouseenter = () => {
        hover = i
        paint()
      }
      b.onmouseleave = () => {
        hover = -1
        paint()
      }
      b.title = m.place.name
      b.classList.toggle('chosen', m.place === locate(p))
      list.append(b)
    }
    paint()
  }
  map.onclick = (e) => {
    let r = map.getBoundingClientRect(),
      x = ((e.clientX - r.left) * 820) / r.width,
      z = ((e.clientY - r.top) * 860) / r.height
    let m = markers.find((m) => Math.hypot(m.x - x, m.z - z) < 26)
    if (m) travel(arrival(m.place))
  }
  function update(force = false) {
    const key = [p.air, p.x.toFixed(2), p.y.toFixed(1), p.z.toFixed(2), p.yaw.toFixed(3)].join()
    if (!force && last === key) return
    last = key
    currentY = p.y
    compass(p.yaw)
    const interior = indoorFlight(p)
    const m = p.air
      ? {
          ...(interior
            ? { name: locate(interior)?.name || 'Hogwarts Castle' }
            : {
                name:
                  p.z >= 98
                    ? 'Grounds'
                    : p.x < -61 && p.z < 31 && p.z > -8
                      ? 'Wooden Bridge'
                      : p.y < 0 && p.z > 24 && p.z < 98 && Math.abs(p.x) < 11
                        ? 'Under the Viaduct'
                        : p.z > 27 && p.x > 7 && p.x < 59 && p.z < 80
                          ? 'Boathouse'
                          : p.z > 27
                            ? 'Viaduct'
                            : 'Hogwarts Castle',
              }),
          type: 'Free Flight',
        }
      : locate(p)
    if (m && was !== m) {
      was = m
      name.textContent = m.name
      area.textContent =
        m.type === 'Staircase'
          ? 'Grand Staircase · ' + (m.landing + 1) + '/9'
          : m.type === 'Galleries'
            ? deckNames[levels.indexOf(getFloor(p))]
            : m.type
    }
    const c = mini.getContext('2d')
    c.drawImage(disc, 0, 0)
    c.save()
    c.translate(170, 170)
    const s =
      p.air && !interior
        ? 1.16
        : onLakeside(p.x, p.z, p.y)
          ? 5.35
          : grand(p.x, p.z)
            ? 8
            : p.z > 24
              ? 1.84
              : p.y > 30
                ? 14
                : 6.15
    c.scale(s, s)
    c.translate(-p.x, -p.z)
    plan(c, getFloor(p))
    arrow(c, p, 25 / s)
    c.restore()
    c.save()
    c.translate(170, 170)
    c.fillStyle = '#4a2b24'
    for (let i = 0; i < 72; i++) {
      c.rotate(PI / 36)
      c.fillRect(-1.6, 151, 3, i % 9 === 8 ? 15 : 7)
    }
    c.restore()
  }
  return { open: () => show(getFloor(p)), update }
}
