import { chromium } from 'playwright'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import assert from 'node:assert/strict'

const local = process.argv.includes('--local')
const url = new URL(local ? './Hogwarts.html' : './dist/index.html', import.meta.url)
const browser = await chromium.launch({
  executablePath: process.env.CHROME_PATH || '/usr/bin/google-chrome',
  args: ['--no-sandbox', '--enable-unsafe-swiftshader', '--use-angle=swiftshader'],
})
try {
  for (const mobile of process.env.MOBILE_ONLY
    ? [true]
    : process.env.DESKTOP_ONLY
      ? [false]
      : [false, true]) {
    const p = await browser.newPage({
      viewport: mobile ? { width: 390, height: 844 } : { width: 1440, height: 900 },
      isMobile: mobile,
      hasTouch: mobile,
    })
    await p.addInitScript(() => {
      window.Audio = class extends Audio {
        constructor(...args) {
          super(...args)
          window.musicTest = this
        }
      }
    })
    const errors = []
    p.setDefaultTimeout(120000)
    p.on('console', (m) => console.log(m.text().slice(0, 240)))
    p.on('pageerror', (error) => errors.push(error.message))
    await p.goto(url.href)
    await p.locator('#load').waitFor({ state: 'detached' })
    await p.screenshot({
      path: join(tmpdir(), mobile ? 'mobile.jpg' : 'shot.jpg'),
      quality: 95,
    })
    if (mobile) {
      await p.locator('#enter').tap()
      await p.locator('#ride').tap()
      await p.waitForFunction(() => document.body.classList.contains('flying'))
      await p.screenshot({ path: join(tmpdir(), 'broom-phone.jpg') })
      await p.locator('#ride').tap()
      await p.locator('#play').tap()
      await p.locator('#lineup button').nth(2).tap()
      await p.locator('#qstart').tap()
      await p.waitForFunction(() => document.body.classList.contains('match'))
      assert.match(await p.locator('#home').innerText(), /Ravenclaw/i)
      await p.screenshot({ path: join(tmpdir(), 'quidditch-phone.jpg') })
      await p.locator('#throw').tap()
      await p.locator('#pauseMatch').tap()
      await p.locator('#qexit').tap()
      await p.locator('#location').tap()
      await p
        .getByRole('button', { name: /ground floor/i })
        .first()
        .tap()
      await p
        .locator('#destinations button')
        .filter({ hasText: /Great Hall/i })
        .first()
        .tap()
      assert.match(await p.locator('#name').textContent(), /Great Hall/i)
      await p.locator('#spell').tap()
      assert.match(await p.locator('#spell').innerText(), /Nox/i)
    } else {
      await p.locator('#view').click()
      await p.keyboard.down('w')
      await p.waitForTimeout(250)
      await p.keyboard.up('w')
      await p.waitForFunction(() => window.musicTest.currentTime > 0)
      const soundtrack = await p.evaluate(() => ({
        playing: !window.musicTest.paused,
        looping: window.musicTest.loop,
        label: document.getElementById('trackTitle').textContent,
      }))
      assert(soundtrack.playing && soundtrack.looping)
      assert.equal(soundtrack.label, await p.locator('#themeLabel').textContent())
      await p.keyboard.press('b')
      assert(await p.evaluate(() => window.musicTest.paused))
      console.log('Verified music playback and pause in Chrome.')
      console.log('Pointer locked', await p.evaluate(() => !!document.pointerLockElement))
      await p.evaluate(() => document.exitPointerLock())
    }
    assert.deepEqual(errors, [])
    await p.close()
  }
} finally {
  await browser.close()
}
