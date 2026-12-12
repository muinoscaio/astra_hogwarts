import { chromium } from 'playwright'
import assert from 'node:assert/strict'
import fs from 'node:fs'
const url = new URL(
  process.argv.includes('--local') ? './Hogwarts.html' : './dist/index.html',
  import.meta.url,
)
const html = fs.readFileSync(url, 'utf8')
const embedded = html.match(/<script type="application\/json" id="game-theme">(.+?)<\/script>/)
const theme = embedded ? JSON.parse(embedded[1])[1] : 'The Glass Clock'
assert(!html.includes('type="file"'))
const blocked = process.argv.includes('--gesture')
const browser = await chromium.launch({
  executablePath: process.env.CHROME_PATH || '/usr/bin/google-chrome',
  args: [
    '--no-sandbox',
    '--enable-unsafe-swiftshader',
    '--use-angle=swiftshader',
    '--autoplay-policy=' + (blocked ? 'user-gesture-required' : 'no-user-gesture-required'),
  ],
})
try {
  const context = await browser.newContext({ offline: true, viewport: { width: 840, height: 553 } })
  const page = await context.newPage()
  const errors = [],
    requests = []
  page.on('request', (r) => {
    if (/^https?:/.test(r.url())) requests.push(r.url())
  })
  page.on('pageerror', (e) => errors.push(e.message))
  page.setDefaultTimeout(145000)
  await page.addInitScript((blocked) => {
    window.tracks = []
    window.Audio = class extends Audio {
      constructor(...args) {
        super(...args)
        window.tracks.push(this)
      }
      play() {
        if (blocked && !navigator.userActivation.hasBeenActive)
          return Promise.reject(new DOMException('Gesture required', 'NotAllowedError'))
        return super.play()
      }
    }
  }, blocked)
  await page.goto(url.href)
  const label = () => page.locator('#trackTitle').textContent()
  const playing = () =>
    page.waitForFunction(() =>
      window.tracks.some((a) => a.loop && !a.paused && a.volume > 0 && a.currentTime > 0.08),
    )
  await page.locator('#load').waitFor({ state: 'detached' })
  assert.equal(await label(), theme)
  if (blocked) assert(await page.evaluate(() => tracks[0].paused))
  else await playing()
  await page.locator('#enter').click()
  await playing()
  const states = await page.evaluate(() => {
    const a = tracks[0],
      start = a.currentTime
    const button = (id) => document.getElementById(id).click()
    const key = (code) => {
      for (const type of ['keydown', 'keyup']) window.dispatchEvent(new KeyboardEvent(type, { code }))
    }
    key('KeyT')
    button('play')
    button('qstart')
    const match = !a.paused && document.body.classList.contains('match')
    button('pauseMatch')
    button('qexit')
    const continued = tracks.length === 1 && !a.paused && a.currentTime >= start
    key('KeyY')
    const paused = a.paused
    key('KeyB')
    return { continued, paused, match, duration: a.duration }
  })
  console.log(theme, states)
  assert(states.match && states.paused && states.continued)
  if (theme === 'Hedwig’s Theme') assert(Math.abs(states.duration - 311.94) < 0.25)
  await playing()
  const switchMode = () => page.evaluate(() => document.getElementById('themeGuide').click())
  await switchMode()
  assert.equal(await label(), 'Above the Towers')
  await switchMode()
  await playing()
  assert.equal(await label(), theme)
  assert.deepEqual(errors, [])
  assert.deepEqual(requests, [])
  assert.equal(context.pages().length, 1)
  console.log('Passed playback, flight, match, mute and restore from a fresh profile.')
} finally {
  await browser.close()
}
