import { chromium } from 'playwright'
import assert from 'node:assert/strict'
import { pathToFileURL } from 'node:url'

const browser = await chromium.launch({
  executablePath: process.env.CHROME_PATH || '/usr/bin/google-chrome',
  args: ['--no-sandbox', '--enable-unsafe-swiftshader', '--use-angle=swiftshader'],
})
try {
  const page = await browser.newPage({ viewport: { width: 640, height: 460 }, hasTouch: true })
  page.setDefaultTimeout(120000)
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  await page.goto(pathToFileURL(process.cwd() + '/dist/index.html').href)
  await page.locator('#load').waitFor({ state: 'detached' })
  const result = await page.evaluate(() => {
    const el = (id) => document.getElementById(id)
    const key = (code) => {
      for (const type of ['keydown', 'keyup']) window.dispatchEvent(new KeyboardEvent(type, { code }))
    }
    const names = ['Gryffindor', 'Slytherin', 'Ravenclaw', 'Hufflepuff']
    const states = []
    function enter(i) {
      el('book').click()
      el('houses').children[i].click()
      el('newday').click()
      el('classes').lastElementChild.click()
      if (el('name').textContent !== 'Dormitory · ' + names[i] || el('leaveDorm').offsetWidth === 0)
        throw Error('No exit in ' + names[i])
    }
    function checkExit(i) {
      const place = el('name').textContent
      if (place !== names[i] || !el('leaveDorm').hidden) throw Error('Incorrect return to ' + place)
      states.push(place)
    }
    for (let i = 0; i < 4; i++) {
      enter(i)
      key('KeyX')
      checkExit(i)
      enter(i)
      el('leaveDorm').click()
      checkExit(i)
      enter(i)
      key('KeyE')
      if (!el('status').textContent.startsWith('1 of') || !el('portal').textContent.includes('Return'))
        throw Error('Failed after resting')
      key('KeyE')
      checkExit(i)
      key('KeyE')
      if (el('name').textContent !== 'Dormitory · ' + names[i])
        throw Error('Failed to return to the dormitory')
      key('KeyE')
      checkExit(i)
    }
    return states
  })
  assert.equal(result.length, 16)
  console.log('Dormitory exit via X, button, rest and return', result)
  for (const i of [0, 2]) {
    await page.evaluate((i) => {
      document.getElementById('book').click()
      document.getElementById('houses').children[i].click()
      document.getElementById('classes').lastElementChild.click()
    }, i)
    await page.keyboard.down('s')
    await page.waitForFunction(
      (name) => document.getElementById('name').textContent === name,
      i === 0 ? 'Gryffindor' : 'Ravenclaw',
    )
    await page.keyboard.up('s')
    console.log('Dormitory door verified', await page.locator('#name').textContent())
  }
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
}
