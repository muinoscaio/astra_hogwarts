import flyingMusic from '../music/Acima-das-torres.mp3'
import sportMusic from '../music/Taca-das-casas.mp3'
import castleMusic from '../music/O-relogio-de-vidro.mp3'

const el = (id) => document.getElementById(id)
const soundtrack = {
  castle: [castleMusic, 'The Glass Clock'],
  flight: [flyingMusic, 'Above the Towers'],
  match: [sportMusic, 'House Cup'],
}

export function soundtrackPlayer() {
  const personal = el('personal-track')
  const defaultTrack = personal ? JSON.parse(personal.textContent) : null
  personal?.remove()
  const upload = el('track')
  const modeButton = el('themeGuide')
  const volume = el('musicVolume')
  const gain = () => Number(volume.value) / 100
  let enabled = false,
    scene = 'castle',
    followScene = !defaultTrack,
    custom = null,
    pinned = defaultTrack,
    current,
    last,
    previous,
    fade

  function play() {
    const playing = current
    playing.play().catch((error) => {
      if (playing !== current || !enabled || error.name === 'AbortError') return
      if (!followScene && last !== soundtrack[scene]) {
        followScene = true
        change()
        el('musicState').textContent = 'This file could not play. Using the original score.'
      } else el('musicState').textContent = 'Toggle sound to try again.'
    })
  }

  function change() {
    const selection = followScene ? soundtrack[scene] : pinned
    const title = selection[1]
    el('trackTitle').textContent = title
    el('musicState').textContent = followScene ? 'Music follows the scene' : 'Repeating one track'
    modeButton.textContent = followScene
      ? custom || defaultTrack
        ? 'Use personal track'
        : 'Keep this track'
      : 'Follow the scene'
    el('themeLabel').textContent = title
    el('themeButton').title = (enabled ? 'Pause sound' : 'Play music') + ' · ' + title + ' (Y)'
    el('themeButton').setAttribute('aria-pressed', String(enabled))
    el('themeButton').classList.toggle('playing', enabled)

    // Preserve the playhead of a pinned track when entering or leaving a scene.
    if (selection === last) return
    last = selection
    cancelAnimationFrame(fade)
    previous?.pause()
    previous = current
    current = new Audio(selection[0])
    current.loop = true
    if (!enabled || !previous || previous.paused) {
      current.volume = gain()
      if (enabled) play()
      return
    }
    const start = performance.now()
    const oldGain = previous.volume
    current.volume = 0
    play()
    function blend(now) {
      const k = Math.min(1, Math.max(0, (now - start) / 940))
      current.volume = k * gain()
      previous.volume = (1 - k) * oldGain
      if (k < 1) fade = requestAnimationFrame(blend)
      else previous.pause()
    }
    fade = requestAnimationFrame(blend)
  }

  function select(track) {
    pinned = track
    followScene = !pinned
    change()
    if (!enabled) el('sound').click()
  }
  modeButton.onclick = () => select(followScene ? custom || defaultTrack || soundtrack[scene] : null)
  el('restore').onclick = () => {
    const old = custom
    custom = null
    upload.value = ''
    select(defaultTrack)
    if (old) URL.revokeObjectURL(old[0])
  }
  el('themeButton').onclick = () => el('sound').click()
  volume.oninput = () => {
    current.volume = gain()
  }
  upload.onchange = () => {
    const file = upload.files[0]
    if (!file) return
    const old = custom
    custom = [URL.createObjectURL(file), file.name]
    select(custom)
    if (old) URL.revokeObjectURL(old[0])
  }

  change()
  return {
    toggle(value) {
      enabled = value
      change()
      cancelAnimationFrame(fade)
      previous?.pause()
      current.volume = gain()
      if (enabled) play()
      else current.pause()
    },
    setScene(value) {
      if (value === scene) return
      scene = value
      if (followScene) change()
    },
  }
}
