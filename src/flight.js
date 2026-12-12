import { T, V, batches, scene } from './world.js'
import { Match, aimRing, rings, houses, tints, length, confine, cx, cz } from './match.js'
import { gear } from './brooms.js'
import { buildAirspace, safeDescent, flightRegion, freeMove, propel } from './airspace.js'
import { walk } from './navigation.js'
import { stairSurface, quay } from './lake-route.js'
import { entries } from './spells.js'
import { flights, project } from './grand.js'
import { currentHouse } from './life.js'
const el = (id) => document.getElementById(id)
const clamp = T.MathUtils.clamp
export function flightsController(p, camera, sound, clear, notice) {
  const props = scene.children
    .filter((o) => o.userData.region || o.userData.terrain)
    .map((o) => [o, o.userData.region || 'terrain'])
  buildAirspace(batches, [...props, ...entries.map((e) => [e.hinge, 'door'])])
  const body = document.body,
    kit = gear(camera),
    v = new V(),
    dir = new V(),
    dialog = el('quidditch')
  let flying = false,
    game = null,
    bank = 0,
    prior = null,
    landing = null
  let messageTime = 0,
    boost = 100,
    house = 0
  const buttons = new Set()
  document.addEventListener('pointerlockchange', () => {
    if (!document.pointerLockElement && game && !dialog.open && !game.ended) menu()
  })
  const here = () => ({ x: p.x, y: p.y, z: p.z, pitch: p.pitch, yaw: p.yaw })
  function mode(active) {
    flying = active
    p.air = camera.userData.aerial = active
    camera.userData.snapEye = true
    body.classList.toggle('flying', active)
    body.classList.toggle('match', !!game)
    body.classList.toggle('airborne', active)
    if (active) body.classList.remove('hidden')
    el('rideLabel').textContent = active ? 'Land' : 'Fly'
    el('ride').title = active ? 'Land (R)' : 'Mount broom (R)'
    sound.setScene(game ? 'match' : active ? 'flight' : 'castle')
    v.set(0, 0, 0)
    bank = 0
    landing = null
    boost = 100
    buttons.clear()
  }
  function mount() {
    if (game) return
    if (flying) {
      if (landing !== null) {
        landing = null
        v.set(0, 0, 0)
        return
      }
      const level = touchdown()
      if (level == null) {
        notice('No clear landing below. Move over a walkable surface.')
        return
      }
      if (Math.abs(level - p.y) < 1.22) {
        p.y = level
        mode(false)
        sound.whistle(false)
      } else {
        landing = level
        v.set(0, 0, 0)
      }
      return
    }
    sound.unlock()
    mode(true)
    v.y = flightRegion(p.x, p.y, p.z) === 'outside' ? 5.34 : 2.64
    sound.chime()
  }
  function scenic() {
    if (game) return
    clear()
    sound.unlock()
    mode(true)
    Object.assign(p, { x: 42, y: 32, z: 86, yaw: 0.446, pitch: -0.054 })
    body.classList.add('moving')
    sound.chime()
  }
  function touchdown() {
    // Navigation supplies valid walking surfaces. Test the entire descent
    // against the 3D scene so landing cannot send a rider through a roof.
    const { x, y, z } = p
    const levels = [44.1, 31.5, 24.5, 21, 18, 17.5, 14, 10.5, 9, 7, 3.5, 0, -3.5, -7, quay]
    const quayStep = stairSurface(x, z)
    if (quayStep != null) levels.push(quayStep)
    if (x < -9.78 && x >= -16.78 && Math.abs(z + 11.85) < 1.16)
      levels.push(clamp((-11 - x) * 0.7, 0, 3.5))
    if (z <= 2 && z >= -9 && Math.abs(x) > 16 && Math.abs(x) < 26) {
      const a = ((2 - z) * 3.5) / 11
      levels.push(...(Math.abs(x) < 21 ? [a, a - 7] : [-a, 7 - a]))
    }
    const a = Math.atan2(-x - 46, z + 28.5)
    if (Math.hypot(x + 46, z + 28.5) < 3.5)
      levels.push(17.5 + ((a < 0 ? a + 2 * Math.PI : a) * 7) / (2 * Math.PI))
    for (const f of flights) {
      const { d, u } = project(f, x, z)
      if (!f.moving && d > 1.6 && d < 10.4 && Math.abs(u) < 1.09)
        levels.push(f.y + ((d - 1.6) * 3.5) / 8.8)
    }
    const floors = new Set()
    for (const h of levels) {
      if (h > y + 0.29) continue
      const floor = walk(x, z, h)
      if (floor != null && floor <= y + 0.29) floors.add(floor)
    }
    for (const floor of [...floors].sort((a, b) => b - a)) {
      if (safeDescent(x, z, y, floor)) return floor
    }
    return null
  }
  function cancel() {
    prior = null
    game = null
    mode(false)
    dialog.close()
    el('callout').textContent = ''
  }
  function event(label) {
    if (label === 'end') {
      menu()
      return
    }
    if (label === 'shot') {
      sound.whistle(false)
      return
    }
    if (label.includes('+10') || label.includes('Snitch')) sound.chime()
    el('callout').textContent = label
    messageTime = 2
  }
  function menu() {
    if (dialog.open) return
    clear()
    buttons.clear()
    body.classList.remove('hidden')
    const done = game?.ended
    if (!game) house = currentHouse()
    el('qtitle').textContent = done
      ? game.points[0] === game.points[1]
        ? 'Draw'
        : game.points[0] > game.points[1]
          ? 'Victory!'
          : 'Match over'
      : game
        ? 'Match paused'
        : 'Quidditch'
    el('lineup').hidden = !!game
    el('qresult').hidden = !done
    el('qrules').hidden = done
    if (done) {
      const [a, b] = game.points
      el('qresult').innerHTML =
        '<strong>' +
        houses[house] +
        ' ' +
        a +
        ' × ' +
        b +
        ' ' +
        houses[game.teams[1]] +
        '</strong><p>' +
        (game.capture >= 0
          ? houses[game.teams[game.capture]] + ' caught the Golden Snitch.'
          : 'Time is up.') +
        '</p><p>Your goals · ' +
        game.stats.goals +
        ' &nbsp; Passes · ' +
        game.stats.passes +
        ' &nbsp; Steals · ' +
        game.stats.steals +
        '</p>'
    }
    el('qstart').textContent = done ? 'Play again' : game ? 'Resume' : 'Start match'
    el('qexit').textContent = game ? 'Return to exploration' : 'Cancel'
    el('restart').hidden = !game || done
    updateHouses()
    dialog.showModal()
    document.exitPointerLock?.()
  }
  function updateHouses() {
    el('lineup')
      .querySelectorAll('button')
      .forEach((b, i) => {
        b.classList.toggle('current', i === house)
        b.setAttribute('aria-pressed', i === house)
      })
  }
  houses.forEach((name, i) => {
    const btn = document.createElement('button')
    btn.textContent = name
    btn.onclick = () => {
      house = i
      updateHouses()
    }
    el('lineup').append(btn)
  })
  function start(fresh) {
    if (!game) prior = { ...here(), flying, boost }
    if (fresh) {
      game = new Match(house, event)
      kit.populate(game)
      mode(true)
      placeAtStart()
      el('callout').textContent = ''
      messageTime = 0
      for (let i of [0, 1]) {
        const team = game.teams[i],
          label = el(i ? 'visitors' : 'home')
        label.textContent = houses[team]
        label.parentNode.style.setProperty('--team', tints[team])
      }
    }
    dialog.close()
    clear()
    body.classList.add('moving')
    sound.unlock()
    sound.whistle(true)
    if (matchMedia('(pointer:fine)').matches)
      try {
        el('view')
          .requestPointerLock()
          ?.catch(() => {})
      } catch {}
  }
  function placeAtStart() {
    const a = game.players[0].pos
    Object.assign(p, { x: a.x, y: a.y - 1.69, z: a.z, yaw: 0, pitch: 0 })
    v.set(0, 0, 0)
    game.resetView = false
  }
  function leave() {
    dialog.close()
    if (!game) return
    const s = prior
    game = null
    prior = null
    clear()
    Object.assign(p, { x: s.x, y: s.y, z: s.z, pitch: s.pitch, yaw: s.yaw })
    mode(s.flying)
    boost = s.boost
    camera.userData.snapEye = true
    body.classList.remove('moving')
  }
  el('qstart').onclick = () => start(!game || game.ended)
  el('restart').onclick = () => start(true)
  el('qexit').onclick = leave
  dialog.oncancel = (e) => {
    e.preventDefault()
    if (game && !game.ended) start(false)
    else leave()
  }
  el('ride').onclick = mount
  el('soar').onclick = scenic
  el('play').onclick = el('pauseMatch').onclick = menu
  el('throw').onclick = () => act(false)
  el('pass').onclick = () => act(true)
  for (const id of ['up', 'down', 'dash', 'follow']) {
    const b = el(id)
    b.onpointerdown = (e) => {
      b.setPointerCapture(e.pointerId)
      buttons.add(id)
    }
    b.onpointercancel = b.onpointerup = b.onlostpointercapture = () => buttons.delete(id)
  }
  window.addEventListener('blur', () => {
    buttons.clear()
    if (game && !dialog.open) menu()
  })
  function act(pass) {
    if (game && !dialog.open) game.act(camera.getWorldDirection(dir), pass)
  }
  function key(k) {
    if (dialog.open) {
      if (k === 'KeyQ') {
        if (game && !game.ended) start(false)
        else if (game) leave()
        else dialog.close()
      }
      return true
    }
    if (k === 'KeyQ') {
      menu()
      return true
    }
    if (game) {
      if (k === 'KeyE') act(false)
      if (k === 'KeyG') act(true)
      if (k === 'Escape' || k === 'KeyP') menu()
      return ![
        'KeyW',
        'KeyA',
        'KeyS',
        'KeyD',
        'ArrowUp',
        'ArrowDown',
        'ArrowRight',
        'ArrowLeft',
        'Space',
        'KeyC',
        'KeyZ',
        'ShiftLeft',
        'ShiftRight',
        'KeyB',
        'KeyY',
      ].includes(k)
    }
    if (k === 'KeyR') {
      mount()
      return true
    }
    if (k === 'KeyT') {
      scenic()
      return true
    }
    if (flying && (k === 'KeyE' || k === 'KeyF')) return true
    return false
  }
  function move(dt, forward, right, held) {
    const up =
      Number(!!(held('Space') || buttons.has('up'))) - Number(!!(held('KeyC') || buttons.has('down')))
    const turbo = !!(held('ShiftLeft') || held('ShiftRight') || buttons.has('dash')) && boost > 0
    if (turbo) boost = Math.max(0, boost - 23 * dt)
    else if (!held('ShiftLeft') && !held('ShiftRight') && !buttons.has('dash'))
      boost = Math.min(100, boost + 14 * dt)
    bank = T.MathUtils.damp(bank, -right * 0.103, 6, dt)
    if (landing !== null && (up || forward || right)) {
      landing = null
      v.set(0, 0, 0)
    }
    if (landing !== null) {
      const y = landing
      const descent = clamp((p.y - y) * 3.3, 1.35, 31)
      const dest = Math.max(y, p.y - dt * descent)
      if (!safeDescent(p.x, p.z, p.y, dest)) {
        v.set(0, 0, 0)
        landing = null
        return
      }
      p.y = dest
      v.y = p.y > y ? -descent : 0
      if (p.y === y) {
        mode(false)
        sound.whistle(false)
      }
      return
    }
    if (game && (held('KeyZ') || buttons.has('follow'))) {
      const target = game.liveSnitch ? game.snitch : game.owner === 0 ? rings[0][1] : game.ball
      const x = target.x - p.x,
        z = target.z - p.z
      if (Math.hypot(x, z) > 0.55) {
        const delta = Math.atan2(-x, -z) - p.yaw
        p.yaw += Math.atan2(Math.sin(delta), Math.cos(delta)) * (1 - Math.exp(-7 * dt))
        p.pitch = T.MathUtils.damp(p.pitch, Math.atan2(target.y - p.y - 1.69, Math.hypot(x, z)), 7, dt)
      }
    }
    propel(v, dt, p, forward, right, up, turbo, !!game, game?.stun)
    if (game) {
      const steps = Math.max(1, Math.ceil(dt * 60)),
        d = dt / steps
      for (let i = 0; i < steps && !game.ended; i++) {
        const a = new V(p.x, p.y + 1.69, p.z)
        if (game.rest <= 0) a.addScaledVector(v, d)
        confine(a)
        p.x = a.x
        p.y = a.y - 1.69
        p.z = a.z
        game.tick(d, a)
        if (game.resetView) placeAtStart()
      }
      if (messageTime > 0 && (messageTime -= dt) <= 0) el('callout').textContent = ''
    } else {
      const zone = flightRegion(p.x, p.y, p.z)
      if (zone !== 'outside') {
        const max = turbo ? 13 : 8.25
        v.clampLength(0, max)
      }
      freeMove(p, v, dt)
    }
  }
  function marker(id, point, label) {
    const ui = el(id)
    ui.hidden = !point
    if (!point) return
    const proj = point.clone().project(camera),
      d = point.distanceTo(camera.position)
    const behind = proj.z > 1 || proj.z < -1
    let x = proj.x,
      y = proj.y
    if (behind) {
      x = -x
      y = -y
      if (Math.abs(x) < 0.01 && Math.abs(y) < 0.01) x = 1
    }
    const f = Math.max(Math.abs(x) / 0.78, Math.abs(y) / 0.62, 1)
    if (behind) {
      const n = Math.max(Math.abs(x) / 0.78, Math.abs(y) / 0.62, 0.0001)
      x /= n
      y /= n
    } else {
      x /= f
      y /= f
    }
    ui.style.left = 50 + x * 50 + '%'
    ui.style.top = 50 - y * 50 + '%'
    ui.classList.toggle('away', behind || f > 1)
    ui.firstElementChild.style.transform =
      'rotate(' + Math.atan2(-y * innerHeight, x * innerWidth) + 'rad)'
    ui.lastElementChild.textContent = label + ' · ' + Math.ceil(d) + ' m'
  }
  function paint(t) {
    kit.update(game, flying, t, v, bank)
    if (!flying) return
    el('alt').textContent = Math.round(p.y + 1.69) + ' m'
    el('speed').textContent = Math.round(v.length() * 3.6) + ' km/h'
    el('reserve').style.width = boost + '%'
    el('flightHint').textContent = game
      ? 'Space ↑   C ↓   Z track'
      : landing !== null
        ? 'Landing…'
        : 'Space ↑   C ↓   Shift boost'
    if (!game) return
    camera.updateMatrixWorld()
    const secs = Math.max(0, Math.ceil(length - game.clock))
    el('time').textContent = Math.floor(secs / 60) + ':' + String(secs % 60).padStart(2, '0')
    el('scoreA').textContent = game.points[0]
    el('scoreB').textContent = game.points[1]
    const has = game.owner === 0,
      mate = game.owner === 1 || game.owner === 2
    const goal = has && aimRing(game.players[0].pos, camera.getWorldDirection(dir))
    const status =
      game.rest > 0
        ? 'Restart'
        : has
          ? 'You have the Quaffle'
          : mate
            ? 'Your team has possession'
            : game.owner === -1
              ? 'Loose Quaffle'
              : 'Recover the Quaffle'
    el('possession').textContent = status
    el('throw').lastElementChild.textContent = has ? 'Shoot' : mate ? 'Call for pass' : 'Steal'
    el('pass').disabled = !has
    body.classList.toggle('locked', !!goal)
    for (let i = 0; i < 3; i++) {
      marker('ring' + i, has ? rings[0][i] : null, goal === rings[0][i] ? 'On target' : 'Hoop')
      el('ring' + i).classList.toggle('targeted', goal === rings[0][i])
    }
    marker('locator', has ? null : game.ball, 'Quaffle')
    marker('golden', game.liveSnitch ? game.snitch : null, 'Snitch')
    const danger = game.bludgers.find((b) => b.distanceTo(game.players[0].pos) < 8)
    marker('danger', danger, 'Bludger')
    const radar = el('radar').getContext('2d')
    radar.clearRect(0, 0, 216, 300)
    function dot(pos, color, r) {
      radar.beginPath()
      radar.arc(108 + (pos.x - cx) * 2.32, 150 + (pos.z - cz) * 2.32, r, 0, 2 * Math.PI)
      radar.fillStyle = color
      radar.fill()
      radar.lineWidth = 1.5
      radar.strokeStyle = '#0a1622'
      radar.stroke()
    }
    for (let side of [0, 1]) for (let hoop of rings[side]) dot(hoop, side ? '#978e80' : '#ffd977', 4.8)
    game.players.forEach((b, i) => {
      if (i) dot(b.pos, tints[game.teams[b.team]], 7.6)
    })
    if (!has) dot(game.ball, '#ff9165', 6.6)
    if (game.liveSnitch) dot(game.snitch, '#ffe100', 8)
    radar.save()
    const pos = game.players[0].pos
    radar.translate(108 + (pos.x - cx) * 2.32, 150 + (pos.z - cz) * 2.32)
    radar.rotate(-p.yaw)
    radar.fillStyle = 'white'
    radar.beginPath()
    radar.moveTo(0, -13)
    radar.lineTo(8.7, 10)
    radar.lineTo(0, 6)
    radar.lineTo(-8.7, 10)
    radar.fill()
    radar.restore()
  }
  return {
    move,
    paint,
    act,
    key,
    cancel,
    get bank() {
      return bank
    },
    get flying() {
      return flying
    },
    get game() {
      return game
    },
    get paused() {
      return dialog.open
    },
    pause: menu,
  }
}
