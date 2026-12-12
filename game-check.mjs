import { chromium } from 'playwright'
import { build } from 'esbuild'
import fs from 'node:fs'
import assert from 'node:assert/strict'
const browser = await chromium.launch({
  executablePath: process.env.CHROME_PATH || '/usr/bin/google-chrome',
  args: ['--no-sandbox', '--enable-unsafe-swiftshader', '--use-angle=swiftshader'],
})
try {
  const p = await browser.newPage({ viewport: { width: 960, height: 600 } })
  p.on('pageerror', console.error)
  p.on('console', (m) => console.log(m.text().slice(0, 260)))
  let out = await build({
    entryPoints: ['src/main.js'],
    bundle: true,
    minify: true,
    write: false,
    loader: {
      '.mp3': 'dataurl',

      '.jpg': 'dataurl',
      '.webp': 'dataurl',
      '.svg': 'dataurl',
    },
    plugins: [
      {
        name: 'check',
        setup(build) {
          build.onLoad({ filter: /control\.js$/ }, (a) => ({
            contents: fs
              .readFileSync(a.path, 'utf8')
              .replace(
                'return tick',
                'window.advance=(n)=>{for(let i=0;i<n;i++)tick(1/60,currentTime+1/60)};window.state=()=>({p:{...p},flying:flight.flying,score:flight.game?.points,clock:flight.game?.clock});window.visit = (name)=>travel(typeof name==="string"?places.find(l=>l.name===name):name);return tick',
              ),
          }))
          build.onLoad({ filter: /main\.js$/ }, (a) => ({
            contents: fs
              .readFileSync(a.path, 'utf8')
              .replace('prev && software', 'false')
              .replaceAll('requestAnimationFrame(animate)', 'null')
              .replace('if (prev === view)', 'if (false)')
              .replace(
                '  animate(then)',
                '  window.draw=()=>animate(performance.now());window.finishTurn=()=>{for(let j=0;j<15;j++)for(let f of frames)f(performance.now()*.001+j*.19,camera)};document.body.classList.add("moving")',
              ),
          }))
        },
      },
    ],
  })
  p.setDefaultTimeout(120000)
  await p.setContent(
    fs.readFileSync('dist/index.html', 'utf8').split('<script>')[0] +
      '<script>' +
      out.outputFiles[0].text.replaceAll('</script', '<\\/script') +
      '</script></body></html>',
  )
  await p.waitForFunction(() => window.visit !== undefined && !!window.draw, null, { timeout: 90000 })
  const step = async (n = 1) => p.evaluate((n) => window.advance(n), n)
  const state = async () => p.evaluate(() => window.state())
  const capture = async (name) => {
    await p.evaluate(() => window.draw())
    await p.screenshot({ path: '/tmp/' + name + '.jpg', quality: 94, timeout: 120000 })
    console.log(name, await state())
  }
  await p.evaluate(() => document.getElementById('enter').click())
  await p.keyboard.press('r')
  await step(30)
  assert((await state()).flying)
  await p.keyboard.press('r')
  assert(!(await state()).flying)
  await p.keyboard.press('t')
  await capture('skyride')
  await p.keyboard.down('Space')
  await step(45)
  await p.keyboard.up('Space')
  assert((await state()).p.y > 36)
  await p.keyboard.press('q')
  await p.screenshot({ path: '/tmp/ready.jpg' })
  await p.evaluate(() => document.querySelector('#qstart').click())
  await step(2)
  await capture('kickoff')
  await p.keyboard.press('e')
  await step(86)
  console.log('shot result', await state())
  assert.equal((await state()).score[0], 10)
  await p.keyboard.press('q')
  const clock = (await state()).clock
  await step(90)
  assert.equal((await state()).clock, clock)
  await p.evaluate(() => document.querySelector('#qstart').click())
  await step(60 * 16)
  await capture('pursuit')
  while ((await state()).clock < 91 && !(await p.locator('#qresult').isVisible())) await step(60)
  await capture('snitch')
  await step(60 * 50)
  assert(await p.locator('#qresult').isVisible())
  await p.screenshot({ path: '/tmp/result.jpg' })
  console.log('final score', await state())
  await p.evaluate(() => document.querySelector('#qexit').click())
  assert((await state()).p.y > 36)
  await p.evaluate(() => window.visit('Stone Bridge'))
  await p.keyboard.press('r')
  await step(50)
  await p.keyboard.press('r')
  await step(80)
  assert(!(await state()).flying)
  console.log('landing passed')
} finally {
  await browser.close()
}
