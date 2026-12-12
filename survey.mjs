import { chromium } from 'playwright'
import { build } from 'esbuild'
import fs from 'node:fs'
const browser = await chromium.launch({
  executablePath: process.env.CHROME_PATH || '/usr/bin/google-chrome',
  args: ['--no-sandbox', '--enable-unsafe-swiftshader', '--use-angle=swiftshader'],
})
try {
  const p = await browser.newPage({
    viewport: { width: Number(process.env.WIDTH) || 1248, height: Number(process.env.HEIGHT) || 702 },
  })
  p.on('pageerror', console.error)
  p.on('console', (m) => console.log(m.text().slice(0, 720)))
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
                'window.place=(n)=>Object.assign(p,n);window.visit = (name)=>travel(typeof name==="string"?places.find(l=>l.name===name):name);return tick',
              ),
          }))
          build.onLoad({ filter: /main\.js$/ }, (a) => ({
            contents: fs
              .readFileSync(a.path, 'utf8')
              .replace('prev && software', 'false')
              .replace('requestAnimationFrame(animate)', 'null')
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
  const cases = {
    lake: { lake: true },
    latch: 'Secret Library Wing',
    grimoire: { x: -80.59, y: 14, z: -63.8, yaw: Math.PI / 2, pitch: -0.142 },
    secretDoor: { x: -71.97, y: 14, z: -63.8, yaw: Math.PI / 2, pitch: 0.15 },
    insideWing: { x: -76.51, y: 14, z: -63.8, yaw: Math.PI / 2, pitch: 0.301 },
    dais: { x: -80.58, y: 14, z: -63.8, yaw: Math.PI / 2, pitch: -0.142 },
    studyWest: { x: -68, y: 14, z: -63.8, yaw: Math.PI / 2, pitch: 0.17 },
    stack: { x: -72.351, y: 14, z: -44.75, yaw: -0.725, pitch: 0.29 },
    moon: { lake: true, night: true },
    astro: { sky: true, x: 52, y: 58.31, z: 18, yaw: 0.33, pitch: 0.1 },
    castleWide: { sky: true, x: 18, y: 8.1, z: 148, yaw: 0.084, pitch: 0.175 },
    front: { sky: true, x: 42, y: 5, z: 101, yaw: 0.346, pitch: 0.197 },
    castleEast: { sky: true, x: 134, y: 19, z: 67, yaw: 1.009, pitch: 0.112 },
    student: { sky: true, x: -44, y: 27, z: 105, yaw: -0.376, pitch: 0.032 },
    archive: { sky: true, x: -47.48, y: -5.71, z: 19.32, yaw: 3.006, pitch: -0.249 },
    archiveFoot: { x: -47.48, y: -7, z: 19.32, yaw: 3.006, pitch: -0.105 },
    shelves: { x: -47.67, y: -7, z: 14, yaw: Math.PI, pitch: 0.081 },
    sw: { sky: true, x: -83, y: 18, z: 126, yaw: -0.536, pitch: 0.016 },
    fromSouth: { sky: true, x: -6, y: 12, z: 141, yaw: -0.04, pitch: 0.12 },
    wide: { sky: true, x: 44, y: 30, z: 124, yaw: 0.31, pitch: -0.145 },
    nadir: { sky: true, x: -3, y: 138, z: 10, yaw: 0, pitch: -1.43 },
    archway: { x: 9.25, y: 0, z: 19.6, yaw: Math.PI, pitch: 0.15 },
    planNew: { sky: true, x: 57, y: 64, z: 103, yaw: 0.53, pitch: -0.48, dusk: true },
    dusk: { lake: true, dusk: true },
    broomCase: { inspect: true, lake: true },
    sideSky: { sky: true, x: 19, y: 15, z: 110, yaw: 0.09, pitch: 0.083 },
    forestNight: { night: true, sky: true, x: 2, y: 40, z: 174, yaw: 3.136, pitch: -0.396 },
    bankNight: { sky: true, x: -9, y: 25, z: 79, yaw: -2.345, pitch: -0.345, night: true },
    vista: { sky: true },
    treeland: { sky: true, x: 2, y: 40, z: 174, yaw: 3.136, pitch: -0.396 },
    southBank: { sky: true, x: -9, y: 25, z: 79, yaw: -2.345, pitch: -0.345 },
    westShore: { sky: true, x: -32, y: 6.5, z: 60, yaw: 0.028, pitch: -0.202 },
    ridge: { sky: true, x: -77, y: 4, z: 80, yaw: -0.343, pitch: -0.03 },
    rearDay: { sky: true, x: 18, y: 73, z: -126, yaw: -2.993, pitch: -0.432 },
    abbey: { sky: true, x: 56, y: 17, z: 119, yaw: 0.332, pitch: 0.11 },
    lakeWide: { sky: true, x: 57, y: 4, z: 87, yaw: 0.514, pitch: 0.195 },
    towers: { sky: true, x: 111, y: 52, z: 71, yaw: 0.764, pitch: -0.214 },
    eastWide: { sky: true, x: 124, y: 37, z: 99, yaw: 0.76, pitch: -0.165 },
    under: { sky: true, x: 8.7, y: -19.12, z: 65.99, yaw: 1.57, pitch: 0.26 },
    oak: { sky: true, x: -77.49, y: -16.32, z: 18.1, yaw: -0.12, pitch: 0.396 },
    surface: { sky: true, x: 34.92, y: -31.85, z: 74, yaw: 0.494, pitch: 0.169 },
    highest: { sky: true, x: 46, y: 123, z: 69, yaw: 0.494, pitch: -0.936 },
    belfry: { sky: true, x: 21.56, y: 48, z: 21.9, yaw: 0.953, pitch: 0.013 },
    behind: { sky: true, x: -104, y: 18, z: -115, yaw: -2.492, pitch: 0.016 },
    quaffle: { sky: true, x: 66, y: 19.7, z: 146, yaw: -2.64, pitch: -0.295 },
    walk: { x: -23, y: 3.5, z: -35.94, yaw: -1.47, pitch: 0.04 },
    lakeStairs: { sky: true, x: 28.4, y: 16.31, z: 66.52, yaw: -0.053, pitch: -0.879 },
    ferry: { sky: true, x: 28.4, y: 16.31, z: 66.52, yaw: -0.053, pitch: -0.879, dusk: true },
    terrace: { sky: true, x: 32, y: 18, z: 84, yaw: 0.218, pitch: -0.495 },
    skyline: { sky: true, x: 58, y: 18, z: 94, yaw: 0.489, pitch: -0.016 },
    aerial: { sky: true, x: 77, y: 43, z: 106, yaw: 0.576, pitch: -0.211, dusk: true },
    ramparts: { sky: true, x: 94, y: 37, z: 82, yaw: 0.811, pitch: -0.271 },
    rear: { sky: true, x: -84, y: 47, z: -83, yaw: -2.313, pitch: -0.32 },
    cliffs: { sky: true, x: 21, y: 12, z: 79, yaw: 0.098, pitch: -0.181 },
    trestle: { sky: true, x: -76.2, y: 9.31, z: 29.4, yaw: 0.045, pitch: -0.437 },
    timbers: { sky: true, x: -76.2, y: 9.31, z: 29.4, yaw: 0.045, pitch: -0.437, dusk: true },
    dock: 'Boathouse',
    berth: { x: 37.32, y: -31.274, z: 39.95, yaw: 0.009, pitch: -0.03 },
    loft: { x: 33.019, y: -31.274, z: 40.08, yaw: -1.311, pitch: 0.037 },
    ramp: { sky: true, x: 24, y: 18.6, z: 63.6, yaw: -0.142, pitch: -0.785, dusk: true },
    hill: { sky: true, x: -82, y: 27, z: 55, yaw: -0.879, pitch: -0.194, dusk: true },
    causeway: { sky: true, x: 62, y: 15.7, z: 102, yaw: 0.515, pitch: -0.022, dusk: true },
    stairtop: 'Boathouse Steps',
    gatehouse: { x: 9.25, y: 0, z: 18.234, yaw: Math.PI, pitch: 0.218 },
    cairn: { x: 9.25, y: -3.55386363636, z: 31.85, yaw: -Math.PI / 2, pitch: -0.22 },
    mooring: { x: 49.86, y: -31.274, z: 50.13, yaw: 0.645, pitch: 0.509 },
    landing: { x: 11.65, y: (-31.274 * 114) / 176, z: 40.15, yaw: -0.9, pitch: 0.448 },
    arcade: { x: 17.5, y: 0, z: 5, yaw: -Math.PI / 2, pitch: 0.06 },
    viaduct: { x: 1.3, y: 0, z: 69, yaw: 0.028, pitch: 0.298 },
    westhall: { x: -18.21, y: 0, z: 5, yaw: Math.PI / 2, pitch: 0.083 },
    fromGarden: { x: 73, y: 0, z: 5, yaw: 1.63, pitch: 0.424 },
    fromStones: { x: -103, y: 0, z: 4.2, yaw: -Math.PI / 2, pitch: 0.29 },
    texture: { x: -69, y: 14, z: -59.84, yaw: 0.675, pitch: 0.151 },
    fromClass: { x: 51.62, y: 0, z: -6, yaw: -Math.PI / 2, pitch: 0.096 },
    portrait: { x: -27.8, y: 24.5, z: -42, yaw: -Math.PI / 2, pitch: 0.11 },
    clockview: { x: -84, y: 0, z: 5, yaw: -Math.PI / 2, pitch: 0.46 },
    crossing: { x: -57.9, y: 0, z: 5.24, yaw: Math.PI / 2, pitch: 0.04 },
    glazed: { x: 69, y: 0, z: 7.4, yaw: 0, pitch: 0.12 },
    models: { x: 2.64, y: 0, z: -4.22, yaw: Math.PI, pitch: -0.065 },
    hut: 'Hagrid’s Hut',
    insidehut: 'Inside Hagrid’s Hut',
    arena: 'Quidditch Pitch',
    stand: 'Quidditch Stands',
    grounds: 'Outer Gardens',
    owls: 'Owlery',
    towerout: { x: -8, y: 0, z: 135, yaw: 1.015, pitch: 0.41 },
    west: 'Clock Tower Courtyard',
    stone: 'Stone Circle',
    east: 'Transfiguration Courtyard',
    time: 'Clock Tower',
    hallway: 'Entrance Hall',
    steps: 'Marble Staircase',
    need: 'Room of Requirement',
    kitchens: 'Kitchens',
    books: 'Library Walkway',
    rare: 'Restricted Section',
    wood: 'Wooden Bridge',
    marble: { x: -6, y: 0, z: -11.85, yaw: Math.PI / 2, pitch: 0.38 },
    gry: 'Gryffindor',
    rav: 'Ravenclaw',
    sly: 'Slytherin',
    huf: 'Hufflepuff',
    entry: 'Seventh-Floor Corridor',
    hole: { x: -29, y: 24.5, z: -42.62, yaw: 0, pitch: 0 },
    spiral: 'Ravenclaw Staircase',
    library: 'Library',
    hall: 'Great Hall',
    corridor: 'West Wing · Ground Floor',
    stairs: 'Grand Staircase',
    potions: 'Potions',
    garden: 'Viaduct Courtyard',
    study: 'Study Hall',
    charm: 'Charms',
    beds: 'Dormitory · Gryffindor',
    green: 'Herbology Greenhouse',
    outside: 'Stone Bridge',
    barrel: { x: 67 / 3, y: -7, z: 3.6, yaw: Math.PI, pitch: 0.1 },
    secret: { x: -67 / 3, y: -7, z: 3.6, yaw: Math.PI, pitch: 0.1 },
    eagle: { x: -54, y: 24.5, z: -26, yaw: 0, pitch: 0.11 },
  }
  for (let id of process.argv.slice(2)) {
    if (!cases[id]) throw new Error('Unknown view ' + id)
    await p.evaluate((n) => {
      const phase = n.dusk ? 'dusk' : n.night ? 'night' : 'day'
      for (let i = 0; i < 3 && document.body.dataset.light !== phase; i++)
        document.getElementById('hour').click()
      if (n.lake && !document.body.classList.contains('lakeside')) {
        window.visit('Entrance Hall')
        window.dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyL' }))
      }
      if (document.getElementById('equipment').open) document.getElementById('equipment').close()
      if (n.inspect) document.getElementById('gearCase').click()
      if (n?.sky) window.dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyT' }))
      else if (!n.lake) window.visit(n)
      if (n.sky && n.x !== undefined) window.place(n)
      document.body.classList.add('moving')
      if (n.z === -42.62 || n.x === -71.97) {
        document.getElementById('portal').click()
        window.finishTurn()
      }
      if (n.x === -80.59) document.getElementById('portal').click()
      window.draw()
    }, cases[id])
    await p.screenshot({ path: '/tmp/' + id + '12.jpg', quality: 93, timeout: 120000 })
    console.log(id)
  }
} finally {
  await browser.close()
}
