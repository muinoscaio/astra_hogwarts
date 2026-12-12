import flyingMusic from '../music/Acima-das-torres.mp3'
import sportMusic from '../music/Taca-das-casas.mp3'
import castleMusic from '../music/O-relogio-de-vidro.mp3'

const el = (id) => document.getElementById(id)
const score = {
  castle: [castleMusic, 'The Glass Clock'],
  flight: [flyingMusic, 'Above the Towers'],
  match: [sportMusic, 'House Cup'],
}

export function soundtrackPlayer(onSound) {
  const bundled = el('game-theme')
  const theme = bundled ? JSON.parse(bundled.textContent) : score.castle
  bundled?.remove()

  let scene = 'castle',
    adaptive = false,
    current,
    previous,
    selected,
    fade,
    attempt = 0,
    enabled = false
  const slider = el('musicVolume')
  const mode = el('themeGuide')
  const state = el('musicState')
  const volume = () => slider.valueAsNumber / 100
  const display = () => {
    el('trackTitle').textContent = el('themeLabel').textContent = selected[1]
    mode.textContent = adaptive ? 'Play ' + theme[1] : 'Follow the scene'
    mode.setAttribute('aria-pressed', String(adaptive))
    state.textContent = adaptive ? 'Music changes with your surroundings' : 'Continuous soundtrack'
    el('themeButton').title = (enabled ? 'Pause' : 'Play') + ' · ' + selected[1] + ' (Y)'
    el('themeButton').setAttribute('aria-pressed', String(enabled))
    el('themeButton').classList.toggle('playing', enabled)
    el('sound')
      .querySelector('use')
      .setAttribute('href', enabled ? '#audio' : '#off')
    el('sound').setAttribute('aria-label', enabled ? 'Mute sound' : 'Enable sound')
    el('sound').setAttribute('aria-pressed', String(enabled))
    el('sound').title = el('sound').getAttribute('aria-label') + ' (B)'
    onSound(enabled)
  }
  function stopFade() {
    cancelAnimationFrame(fade)
    previous?.pause()
    previous = null
  }
  async function start() {
    const token = ++attempt
    const track = current
    try {
      await track.play()
      if (token !== attempt || track !== current) return
      enabled = true
      display()
      if (!previous) return
      const old = previous,
        oldVolume = old.volume
      const origin = performance.now()
      function crossfade(t) {
        const amount = Math.min(1, Math.max(0, (t - origin) / 1150))
        track.volume = Math.sin((amount * Math.PI) / 2) * volume()
        old.volume = Math.cos((amount * Math.PI) / 2) * oldVolume
        if (amount < 1) fade = requestAnimationFrame(crossfade)
        else {
          old.pause()
          previous = null
        }
      }
      fade = requestAnimationFrame(crossfade)
    } catch (error) {
      if (token !== attempt || error.name === 'AbortError') return
      if (error.name === 'NotSupportedError' && selected !== score[scene]) {
        adaptive = true
        change()
        if (!enabled) start()
        return
      }
      // Some browsers require a gesture before playing audible media. Keep
      // the chosen song and retry on the first interaction with the game.
      stopFade()
      current.volume = volume()
      enabled = false
      display()
      if (error.name !== 'NotAllowedError') state.textContent = 'Press B to retry playback.'
    }
  }
  function change() {
    const next = adaptive ? score[scene] : theme
    if (selected === next) {
      display()
      return
    }
    ++attempt
    stopFade()
    previous = enabled && current && !current.paused ? current : null
    if (!previous) current?.pause()
    selected = next
    current = new Audio(next[0])
    current.loop = true
    current.volume = previous ? 0 : volume()
    display()
    if (enabled) start()
  }
  function toggle() {
    if (!enabled && current.paused) {
      start()
      return
    }
    ++attempt
    stopFade()
    enabled = false
    current.pause()
    current.volume = volume()
    display()
  }
  mode.onclick = () => {
    adaptive = !adaptive
    change()
    if (!enabled) start()
  }
  slider.oninput = () => {
    current.volume = volume()
    el('musicPercent').textContent = slider.value + '%'
  }
  change()
  return {
    start,
    toggle,
    get playing() {
      return enabled
    },
    setScene(value) {
      if (value === scene) return
      scene = value
      if (adaptive) change()
    },
  }
}
