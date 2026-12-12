import { chromium } from 'playwright'
import assert from 'node:assert/strict'
import fs from 'node:fs'

const local = process.argv.includes('--local')
const url = new URL(local ? './Hogwarts.html' : './dist/index.html', import.meta.url)
const html = fs.readFileSync(url, 'utf8')
assert.equal(html.includes('id="personal-track"'), local)
if (!local) {
  assert.equal(html.includes('data:audio/mp4;base64,'), false)
  assert.equal(html.includes('data:video/mp4;base64,'), false)
}

const browser = await chromium.launch({
  executablePath: process.env.CHROME_PATH || '/usr/bin/google-chrome',
  args: ['--no-sandbox', '--enable-unsafe-swiftshader', '--use-angle=swiftshader'],
})
try {
  const context = await browser.newContext({ viewport: { width: 820, height: 540 }, offline: true })
  const page = await context.newPage()
  const requests = [],
    errors = []
  let extraPages = 0
  context.on('page', () => extraPages++)
  page.on('request', (r) => {
    if (/^https?:/.test(r.url())) requests.push(r.url())
  })
  page.on('pageerror', (e) => errors.push(e.message))
  await page.addInitScript(() => {
    window.tracks = []
    window.Audio = class extends Audio {
      constructor(...args) {
        super(...args)
        window.tracks.push(this)
      }
    }
  })
  page.setDefaultTimeout(120000)
  await page.goto(url.href)
  await page.locator('#load').waitFor({ state: 'detached' })
  await page.locator('#enter').click()
  const title = () => page.locator('#trackTitle').textContent()
  const playing = () =>
    page.waitForFunction(() => {
      const track = window.tracks.at(-1)
      return track?.loop && track.currentTime > 0.1 && !track.paused && track.volume > 0
    })
  await playing()
  const initial = await title()
  if (!local) assert.equal(initial, 'The Glass Clock')

  const states = await page.evaluate(() => {
    const button = (id) => document.getElementById(id).click()
    const key = (code) => {
      for (const type of ['keydown', 'keyup']) window.dispatchEvent(new KeyboardEvent(type, { code }))
    }
    const label = () => document.getElementById('trackTitle').textContent
    key('KeyT')
    const flying = label()
    button('play')
    button('qstart')
    const match = label()
    button('pauseMatch')
    button('qexit')
    const returned = label()
    const active = window.tracks.at(-1)
    key('KeyY')
    const paused = active.paused
    key('KeyB')
    return { flying, match, returned, paused, resumed: !active.paused, count: window.tracks.length }
  })
  assert.deepEqual(states, {
    flying: local ? initial : 'Above the Towers',
    match: local ? initial : 'House Cup',
    returned: local ? initial : 'Above the Towers',
    paused: true,
    resumed: true,
    count: local ? 1 : 4,
  })
  await playing()

  // The public player can pin its current track. A personal build can instead
  // switch from its embedded track to the same scene music as the public build.
  await page.evaluate(() => document.getElementById('themeGuide').click())
  assert.equal(await title(), 'Above the Towers')
  await playing()
  await page.locator('#track').setInputFiles({
    name: 'My track.mp3',
    mimeType: 'audio/mpeg',
    buffer: fs.readFileSync(new URL('./music/O-relogio-de-vidro.mp3', import.meta.url)),
  })
  await playing()
  assert.equal(await title(), 'My track.mp3')
  const storageStatus = (state) =>
    page.waitForFunction(
      (value) => document.getElementById('musicState').dataset.storage === value,
      state,
    )
  if (!local) {
    await storageStatus('saved')
    // A blob URL dies with its page. The new document must restore the actual
    // file before the first interaction and keep it through a flight and match.
    await page.reload()
    await page.locator('#load').waitFor({ state: 'detached' })
    await storageStatus('saved')
    assert.equal(await title(), 'My track.mp3')
    assert(await page.evaluate(() => window.tracks.every((audio) => audio.paused)))
    await page.locator('#enter').click()
    await playing()
    await page.keyboard.press('t')
    assert.equal(await title(), 'My track.mp3')
    assert(await page.evaluate(() => window.tracks.at(-1).src.startsWith('blob:')))
  }
  const personal = await page.evaluate(() => {
    const current = window.tracks.at(-1)
    const button = (id) => document.getElementById(id).click()
    button('play')
    button('qstart')
    const sameTrack = current === window.tracks.at(-1) && !current.paused
    button('pauseMatch')
    button('qexit')
    button('restore')
    return { sameTrack, fileCount: document.getElementById('track').files.length }
  })
  assert.deepEqual(personal, { sameTrack: true, fileCount: 0 })
  await playing()
  assert.equal(await title(), states.returned)
  await page.waitForFunction(() => window.tracks.filter((track) => !track.paused).length === 1)
  if (!local) {
    await storageStatus('cleared')
    const count = await page.evaluate(
      () =>
        new Promise((resolve, reject) => {
          const open = indexedDB.open('astra-hogwarts-audio')
          open.onerror = () => reject(open.error)
          open.onsuccess = () => {
            const db = open.result
            const request = db.transaction('tracks').objectStore('tracks').count()
            request.onsuccess = () => resolve(request.result)
            request.onerror = () => reject(request.error)
            db.close()
          }
        }),
    )
    assert.equal(count, 0)
    console.log('Verified personal music persists across reloads and reset removes the saved file.')
  }
  assert.deepEqual(errors, [])
  assert.deepEqual(requests, [])
  assert.equal(extraPages, 0)
  console.log('Verified offline scene music, pause, resume, personal audio and restore with no popups.')
} finally {
  await browser.close()
}
