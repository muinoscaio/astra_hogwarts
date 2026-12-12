import { audioStore } from './audio-store.js'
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
  // The optional personal HTML has its own soundtrack. It does not read or
  // overwrite the public player's saved file, even on a shared file origin.
  const store = defaultTrack ? null : audioStore()
  const status = el('musicState')
  let revision = 0
  let storageState = store ? 'loading' : 'private'
  let playbackError = ''
  const notices = {
    private: 'Audio you choose lasts for this visit only.',
    loading: 'Checking this browser for saved audio…',
    empty: 'Your audio is saved only in this browser. Restore defaults removes it.',
    saving: 'Saving in this browser…',
    saved: 'Saved only in this browser. Restore defaults removes the file.',
    clearing: 'Removing saved audio…',
    cleared: 'Saved audio removed from this browser.',
    unavailable: 'Browser storage unavailable. Your audio will play for this visit only.',
    failed: 'Could not save this file. It will play for this visit only.',
    blocked: 'Could not remove saved audio. Clear site data to remove it.',
    unsupported: 'This file could not be played or saved.',
  }
  let enabled = false,
    scene = 'castle',
    followScene = !defaultTrack,
    custom = null,
    pinned = defaultTrack,
    current,
    last,
    previous,
    fade

  function showStatus() {
    status.dataset.storage = storageState
    const state = followScene ? 'Music follows the scene' : 'Repeating one track'
    status.textContent = (playbackError || state) + ' · ' + notices[storageState]
  }

  async function persist(file, version) {
    if (!store || version !== revision) return
    try {
      if (file) await store.save(file)
      else await store.clear()
      if (version !== revision) return
      storageState = file ? 'saved' : 'cleared'
    } catch {
      if (version !== revision) return
      storageState = file ? 'failed' : 'blocked'
    }
    showStatus()
  }

  function play() {
    const playing = current
    playing.play().catch((error) => {
      if (playing !== current || !enabled || error.name === 'AbortError') return
      if (!followScene && last !== soundtrack[scene]) {
        followScene = true
        change()
        playbackError = 'This file could not play. Using the original score.'
      } else playbackError = 'Toggle sound to try again.'
      showStatus()
    })
  }

  function change() {
    const selection = followScene ? soundtrack[scene] : pinned
    const title = selection[1]
    el('trackTitle').textContent = title
    playbackError = ''
    showStatus()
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
    const version = ++revision
    if (store) storageState = 'clearing'
    const old = custom
    custom = null
    upload.value = ''
    select(defaultTrack)
    persist(null, version)
    if (old) URL.revokeObjectURL(old[0])
  }
  el('themeButton').onclick = () => el('sound').click()
  volume.oninput = () => {
    current.volume = gain()
  }
  upload.onchange = () => {
    const file = upload.files[0]
    if (!file) return
    const version = ++revision
    if (store) storageState = 'saving'
    const old = custom
    custom = [URL.createObjectURL(file), file.name]
    select(custom)
    if (old) URL.revokeObjectURL(old[0])
    if (!store) return
    // Do not replace a working saved track with a file the player cannot decode.
    const player = current
    const save = () => persist(file, version)
    if (player.readyState >= 1) save()
    else player.addEventListener('loadedmetadata', save, { once: true })
    player.addEventListener(
      'error',
      () => {
        if (version !== revision || storageState !== 'saving') return
        storageState = 'unsupported'
        showStatus()
      },
      { once: true },
    )
  }

  change()
  if (store) {
    store
      .load()
      .then((record) => {
        // A selection or reset during startup takes priority over the saved copy.
        if (revision !== 0) return
        if (record?.audio instanceof Blob && record.audio.size) {
          custom = [URL.createObjectURL(record.audio), record.name]
          storageState = 'saved'
          if (followScene) {
            pinned = custom
            followScene = false
          }
          // No programmatic click here. Playback still requires a user gesture.
          change()
        } else {
          storageState = 'empty'
          showStatus()
        }
      })
      .catch(() => {
        if (revision !== 0) return
        storageState = 'unavailable'
        showStatus()
      })
  }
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
