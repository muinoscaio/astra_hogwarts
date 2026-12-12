import { equipmentCase } from './inspect.js'
import { soundtrackPlayer } from './theme.js'
import incantation from '../music/Lumos.mp3'
import { flightsController } from './flight.js'
import { groundsAction } from './grounds.js'
import { studentLife } from './life.js'
import { grand, advance, step, onStair, portraits, pictures, levelOf, destinations } from './grand.js'
import { T, V, PI, scene, places, rand } from './world.js'
import { walk } from './navigation.js'
import { setupMap } from './map.js'
const el = (s) => document.getElementById(s)
export function audio() {
  let ctx,
    main,
    noise,
    voice,
    cast,
    starting,
    sound = false
  let mutedByUser = false
  const music = soundtrackPlayer((playing) => {
    sound = playing
    if (!playing) silenceWand()
    if (ctx) main.gain.setTargetAtTime(sound ? 0.56 : 0, ctx.currentTime, 0.072)
  })
  function note(freq, level, length, delay = 0, output = main) {
    if (!sound || !ctx) return
    let t = ctx.currentTime + delay,
      o = ctx.createOscillator(),
      g = ctx.createGain()
    o.frequency.value = freq
    o.connect(g).connect(output)
    g.gain.setValueAtTime(0, t)
    g.gain.linearRampToValueAtTime(level, t + 0.08)
    g.gain.exponentialRampToValueAtTime(0.001, t + length)
    o.start(t)
    o.stop(t + length)
  }
  function chime(delay = 0, level = 0.064, output = main) {
    ;[523, 784, 1046, 1318].forEach((f, i) => note(f, level, 1.73, delay + i * 0.085, output))
  }
  function silenceWand() {
    if (!cast) return
    cast.gain.setTargetAtTime(0, ctx.currentTime, 0.006)
    cast = null
  }
  async function lightWand(lit) {
    silenceWand()
    if (!lit || mutedByUser || !ctx) return
    // The very first gesture can both unlock audio and cast the spell.
    // Nox, muting and takeoff also cancel a cast while its sample decodes.
    const channel = (cast = ctx.createGain())
    const [sample] = await Promise.all([voice, starting])
    if (cast !== channel || !sound) return
    channel.connect(main)
    if (sample) {
      const source = ctx.createBufferSource()
      source.buffer = sample
      source.connect(channel)
      source.start()
    }
    chime(sample ? 0.42 : 0, sample ? 0.034 : 0.064, channel)
  }
  function foot() {
    if (!sound || !ctx) return
    let o = ctx.createBufferSource(),
      g = ctx.createGain(),
      f = ctx.createBiquadFilter(),
      t = ctx.currentTime
    o.buffer = noise
    f.frequency.value = 380 + rand() * 300
    o.connect(f).connect(g).connect(main)
    g.gain.setValueAtTime(0.49, t)
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.185)
    o.start(t, rand(), 0.2)
  }
  function effects() {
    if (typeof AudioContext === 'undefined') return
    if (!ctx) {
      ctx = new AudioContext()
      main = ctx.createGain()
      main.connect(ctx.destination)
      const bytes = Uint8Array.from(atob(incantation.split(',')[1]), (s) => s.charCodeAt(0))
      voice = ctx.decodeAudioData(bytes.buffer).catch(() => null)
      noise = ctx.createBuffer(1, ctx.sampleRate * 3, ctx.sampleRate)
      let a = noise.getChannelData(0)
      for (let i = 0; i < a.length; i++) a[i] = Math.random() * 2 - 1
      let breeze = ctx.createBufferSource(),
        f = ctx.createBiquadFilter(),
        amp = ctx.createGain()
      breeze.buffer = noise
      breeze.loop = true
      f.frequency.value = 265
      amp.gain.value = 0.18
      breeze.connect(f).connect(amp).connect(main)
      breeze.start()
    }
    if (ctx.state === 'suspended') ctx.resume().catch(() => {})
    main.gain.setTargetAtTime(sound ? 0.56 : 0, ctx.currentTime, 0.07)
  }
  function unlock() {
    if (mutedByUser) return
    effects()
    if (!music.playing) starting = music.start()
  }
  el('sound').onclick = el('themeButton').onclick = () => {
    mutedByUser = music.playing
    if (!mutedByUser) effects()
    music.toggle()
  }
  // Try normal autoplay first. A browser that requires interaction can
  // start on the loading screen, the welcome view or any gameplay input.
  starting = music.start()
  function gesture(e) {
    if (
      e.type === 'keydown' &&
      (e.repeat || e.metaKey || e.ctrlKey || e.altKey || ['KeyB', 'KeyY'].includes(e.code))
    )
      return
    if (e.target.closest?.('#sound,#themeButton')) return
    if (!ctx || ctx.state === 'suspended') unlock()
  }
  document.addEventListener('pointerdown', gesture, true)
  document.addEventListener('keydown', gesture, true)
  return {
    chime,
    lightWand,
    foot,
    unlock,
    setScene(scene) {
      if (scene !== 'castle') silenceWand()
      music.setScene(scene)
    },
    whistle(start) {
      if (start) {
        note(988, 0.088, 0.31)
        note(1319, 0.07, 0.54, 0.14)
      } else {
        note(247, 0.1, 0.17)
        note(165, 0.085, 0.22, 0.07)
      }
    },
  }
}
export function control(camera, renderer, snd) {
  const canvas = renderer.domElement,
    atlas = el('atlas'),
    guide = el('guide'),
    journal = el('journal'),
    equipment = el('equipment'),
    midnight = el('midnight'),
    quiz = el('riddle'),
    keys = new Set()
  const p = { ...places.find((l) => l.name === 'Entrance Hall') },
    body = document.body
  const lakeView = (visible) => {
    camera.userData.lake = visible
    body.classList.toggle('lakeside', visible)
  }
  lakeView(true)
  el('enter').onclick = () => {
    lakeView(false)
    snd.unlock()
  }
  document.addEventListener(
    'click',
    (e) => {
      if (camera.userData.lake && e.target.closest('#ride')) {
        e.stopPropagation()
        lakeView(false)
        el('soar').click()
        return
      }
      if (!e.target.closest('#hour,#sound,#themeButton,#screen,#gearCase,#equipment')) lakeView(false)
    },
    true,
  )
  const magic = new T.PointLight(0xb5e8ff, 0, 20, 1.6)
  scene.add(magic)
  let lit = false,
    drag = null,
    stick = null,
    jx = 0,
    jy = 0,
    distance = 0,
    foot = 0,
    bob = 0,
    timeout,
    eye = p.y
  const modal = () =>
    flight.paused ||
    atlas.open ||
    guide.open ||
    journal.open ||
    quiz.open ||
    midnight.open ||
    equipment.open
  function notice(s) {
    el('notice').textContent = s
    el('notice').style.opacity = 1
    clearTimeout(timeout)
    timeout = setTimeout(() => (el('notice').style.opacity = 0), 5500)
  }
  function clear() {
    keys.clear()
    jx = jy = 0
    stick = drag = null
    el('stick').firstElementChild.style.transform = ''
  }
  function toggle(dialog) {
    if (dialog.open) {
      dialog.close()
      return
    }
    document.exitPointerLock?.()
    clear()
    body.classList.remove('hidden')
    if (dialog === atlas) map.open()
    dialog.showModal()
  }
  function travel(l) {
    lakeView(false)
    clear()
    clearTimeout(timeout)
    el('notice').style.opacity = 0
    flight.cancel()
    Object.assign(p, l)
    eye = l.y
    atlas.close()
    journal.close()
    body.classList.toggle('moving', !!document.pointerLockElement)
    snd.chime()
    map.update(true)
    life.update(currentTime)
  }
  const flight = flightsController(p, camera, snd, clear, notice)
  const inspect = equipmentCase(equipment, toggle)
  el('equipmentButton').onclick = () => {
    guide.close()
    el('gearCase').click()
  }
  el('takeFlight').onclick = () => {
    equipment.close()
    if (!flight.flying) el('soar').click()
  }
  el('gearCase').onclick = () => {
    el('takeFlight').textContent = flight.flying ? 'Resume flight' : 'Take flight'
    inspect()
  }
  const map = setupMap(p, travel)
  const life = studentLife(p, travel, toggle, notice, snd)
  for (let d of [atlas, guide, journal, quiz, midnight, equipment]) {
    d.querySelector('.close').onclick = () => d.close()
    d.onclick = (e) => {
      if (e.target === d) {
        let b = d.getBoundingClientRect()
        if (e.clientX < b.left || e.clientX > b.right || e.clientY < b.top || e.clientY > b.bottom)
          d.close()
      }
    }
  }
  el('portal').onclick = () => {
    life.use()
  }
  el('leaveDorm').onclick = life.leaveDorm
  el('location').onclick = () => toggle(atlas)
  el('help').onclick = () => (flight.game ? flight.pause() : toggle(guide))
  el('screen').onclick = async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen()
      else await document.documentElement.requestFullscreen()
    } catch {
      notice('Full screen is unavailable in this browser.')
    }
  }
  el('spell').onclick = () => {
    if (flight.flying || modal()) return
    lit = !lit
    el('spell').classList.toggle('active', lit)
    magic.intensity = lit ? 62 : 0
    el('spell').title = lit ? 'Extinguish wand (F)' : 'Light wand (F)'
    el('spell').querySelector('.spelltext').innerHTML = '<kbd>F</kbd> ' + (lit ? 'Nox' : 'Lumos')
    snd.lightWand(lit)
  }
  addEventListener('keydown', (e) => {
    if (e.metaKey || e.ctrlKey || e.altKey || e.repeat) return
    if (e.code === 'KeyI' && !flight.game && (equipment.open || !modal() || guide.open)) {
      guide.close()
      el('takeFlight').textContent = flight.flying ? 'Resume flight' : 'Take flight'
      inspect()
      return
    }
    if (equipment.open) return
    if (midnight.open) {
      if (e.code === 'ArrowLeft' || e.code === 'ArrowRight') {
        e.preventDefault()
        el(e.code === 'ArrowLeft' ? 'older' : 'newer').click()
      }
      return
    }
    if (quiz.open) return
    let k = e.code
    if (k === 'KeyN' && !quiz.open) {
      el('hour').click()
      return
    }
    if (k === 'KeyL' && !modal() && !flight.flying) {
      clear()
      document.exitPointerLock?.()
      body.classList.remove('hidden')
      lakeView(!camera.userData.lake)
      return
    }
    if (camera.userData.lake && !['KeyY', 'KeyB', 'Tab', 'ShiftLeft', 'ShiftRight'].includes(k)) {
      if (k === 'KeyR') k = 'KeyT'
      if (k === 'Enter') {
        e.preventDefault()
        el('enter').click()
        return
      }
      lakeView(false)
    }
    if (!guide.open && !journal.open && !atlas.open) {
      if (flight.key(k)) {
        if (k !== 'Tab') e.preventDefault()
        return
      }
      if (k === 'Space' && flight.flying) e.preventDefault()
    }
    if (k === 'KeyJ' && !atlas.open && !guide.open) {
      el('book').click()
      return
    }
    if (journal.open) return
    if (k === 'KeyM' && !guide.open) {
      toggle(atlas)
      return
    }
    if (k === 'KeyH' && !atlas.open) {
      toggle(guide)
      return
    }
    if (modal()) return
    if (['KeyW', 'KeyS', 'KeyA', 'KeyD'].includes(k)) snd.unlock()
    if (k === 'KeyE') life.use()
    if (k === 'KeyX') life.leaveDorm()
    if (k === 'KeyF') el('spell').click()
    if (k === 'KeyB') el('sound').click()
    if (k === 'KeyY') el('themeButton').click()
    if (k === 'KeyV') body.classList.toggle('hidden')
    if (k === 'Escape') body.classList.remove('moving', 'hidden')
    if (k.startsWith('Arrow')) e.preventDefault()
    keys.add(k)
  })
  addEventListener('keyup', (e) => keys.delete(e.code))
  addEventListener('blur', clear)
  document.addEventListener('pointerlockchange', () => {
    drag = null
    body.classList.toggle('moving', document.pointerLockElement === canvas)
    if (!document.pointerLockElement) {
      body.classList.remove('hidden')
      clear()
    }
  })
  const fallback = () => {
    el('explore').querySelector('span').textContent = 'Drag to look · WASD to walk'
  }
  document.addEventListener('pointerlockerror', fallback)
  function look(dx, dy, s = 0.0022) {
    p.yaw -= dx * s
    p.pitch = T.MathUtils.clamp(p.pitch - dy * s, -1.44, 1.44)
  }
  canvas.onpointerdown = (e) => {
    if (e.button !== 0) return
    lakeView(false)
    snd.unlock()
    if (flight.game && e.pointerType === 'mouse') flight.act(false)
    body.classList.add('moving')
    drag = { x: e.clientX, y: e.clientY, id: e.pointerId }
    canvas.setPointerCapture(e.pointerId)
    if (e.pointerType === 'mouse' && !document.pointerLockElement) {
      try {
        canvas.requestPointerLock()?.catch(fallback)
      } catch {
        fallback()
      }
    }
  }
  document.addEventListener('mousemove', (e) => {
    if (document.pointerLockElement === canvas) look(e.movementX, e.movementY)
  })
  canvas.onpointermove = (e) => {
    if (document.pointerLockElement || drag?.id !== e.pointerId) return
    look(e.clientX - drag.x, e.clientY - drag.y, 0.004)
    drag.x = e.clientX
    drag.y = e.clientY
  }
  canvas.onpointerup = canvas.onpointercancel = () => {
    drag = null
    if (!document.pointerLockElement) body.classList.remove('moving')
  }
  const pad = el('stick')
  pad.onpointerdown = (e) => {
    snd.unlock()
    pad.setPointerCapture(e.pointerId)
    stick = e.pointerId
    pad.onpointermove(e)
  }
  pad.onpointermove = (e) => {
    if (stick !== e.pointerId) return
    let r = pad.getBoundingClientRect(),
      x = (e.clientX - r.left) / r.width - 0.5,
      y = (e.clientY - r.top) / r.height - 0.5,
      m = Math.max(0.31, Math.hypot(x, y))
    jx = x / m
    jy = y / m
    pad.firstElementChild.style.transform = 'translate(' + jx * 82 + '%,' + jy * 82 + '%)'
  }
  pad.onpointerup = pad.onpointercancel = () => {
    jx = jy = 0
    pad.firstElementChild.style.transform = ''
    stick = null
  }
  const held = (k) => Number(keys.has(k))
  const direction = new V()
  let currentTime = 0
  function tick(dt, t) {
    currentTime = t
    if (!modal()) {
      if (p.air && !flight.game && grand(p.x, p.z)) {
        // An airborne viewer never rides a moving stair.
        advance(dt, { x: 0, y: 0, z: 0 })
      } else if (!p.air && grand(p.x, p.z)) {
        const s = onStair(p),
          moving = s?.moving
        advance(dt, p)
        if (s && s.moving !== moving) {
          snd.chime()
          notice(
            s.moving ? 'The stairs are turning.' : 'The stairs have locked into place. You can cross.',
          )
        }
      }
      if (!p.air) portraits(t, p)
      look(
        (held('ArrowRight') - held('ArrowLeft')) * dt,
        (held('ArrowDown') - held('ArrowUp')) * dt,
        1.63,
      )
      let forward = held('KeyW') - held('KeyS') - jy,
        right = held('KeyD') - held('KeyA') + jx
      let speed =
        ((held('ShiftLeft') || held('ShiftRight') ? 8.6 : 4.62) * dt) /
        Math.max(1, Math.hypot(forward, right))
      let x = (Math.cos(p.yaw) * right - Math.sin(p.yaw) * forward) * speed,
        z = (-Math.cos(p.yaw) * forward - Math.sin(p.yaw) * right) * speed
      if (flight.flying) flight.move(dt, forward, right, held)
      else if (x || z) {
        body.classList.add('moving')
        let n = Math.ceil(Math.hypot(x, z) / 0.09)
        const oldX = p.x,
          oldZ = p.z
        for (let i = 0; i < n; i++) {
          step(p, x / n, z / n, walk)
        }
        distance += Math.hypot(p.x - oldX, p.z - oldZ)
        if (distance - foot > 1.64) {
          snd.foot()
          foot = distance
        }
      }
      bob = T.MathUtils.damp(bob, x || z ? 0.045 : 0, 12, dt)
    }
    eye = p.air || camera.userData.snapEye ? p.y : T.MathUtils.damp(eye, p.y, 18, dt)
    camera.userData.snapEye = false
    const portraitStep =
      Math.abs(p.x + 29) < 1.19 && p.y === 24.5
        ? 1 - T.MathUtils.smoothstep(Math.abs(p.z + 46), 0.39, 1.51)
        : 0
    camera.position.set(p.x, eye + 1.69 + portraitStep * 0.218 + bob * Math.sin(distance * 3.8), p.z)
    camera.rotation.set(p.pitch, p.yaw, flight.bank, 'YXZ')
    flight.paint(t)
    magic.position.copy(camera.position).addScaledVector(camera.getWorldDirection(direction), 0.42)
    if (flight.flying) {
      if (!flight.game) map.update()
      return
    }
    const next =
      p.z >= 98
        ? groundsAction(p)
        : grand(p.x, p.z) && p.z > -38 && p.y <= 21 && p.z < -34 && Math.abs(p.x + 29) < 2.7
          ? places.find((l) => l.name === destinations[levelOf(p.y)])
          : p.y > 40 && p.z > -23
            ? places.find((l) => l.name === 'East Wing · Upper Floor')
            : p.y === 7 && p.x > 48 && Math.abs(p.z - 5) < 3
              ? places[0]
              : null
    life.update(t, next)
    map.update()
  }
  return tick
}
