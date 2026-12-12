import { chromium } from 'playwright'
import { build } from 'esbuild'
import fs from 'node:fs'
const browser = await chromium.launch({
  executablePath: process.env.CHROME_PATH || '/usr/bin/google-chrome',
  args: ['--no-sandbox', '--enable-unsafe-swiftshader', '--use-angle=swiftshader'],
})
try {
  const p = await browser.newPage({ viewport: { width: Number(process.env.WIDTH)||1248, height: Number(process.env.HEIGHT)||702 } })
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
  await p.waitForFunction(() => window.visit !== undefined, null, { timeout: 90000 })
  const cases = {
    lake: { lake: true },
    dusk: { lake: true, dusk: true },
    vista: { sky: true },
    lakeStairs:{sky:true,x:28.4,y:16.31,z:66.52,yaw:-.053,pitch:-.879},
    ferry:{sky:true,x:28.4,y:16.31,z:66.52,yaw:-.053,pitch:-.879,dusk:true},
    terrace:{sky:true,x:32,y:18,z:84,yaw:.218,pitch:-.495},
    skyline:{sky:true,x:58,y:18,z:94,yaw:.489,pitch:-.016},
    aerial:{sky:true,x:77,y:43,z:106,yaw:.576,pitch:-.211,dusk:true},
    ramparts:{sky:true,x:94,y:37,z:82,yaw:.811,pitch:-.271},
    rear:{sky:true,x:-84,y:47,z:-83,yaw:-2.313,pitch:-.32},
    cliffs:{sky:true,x:21,y:12,z:79,yaw:.098,pitch:-.181},
    trestle:{sky:true,x:-76.2,y:9.31,z:29.4,yaw:.045,pitch:-.437},
    timbers:{sky:true,x:-76.2,y:9.31,z:29.4,yaw:.045,pitch:-.437,dusk:true},
    dock:'Boathouse',
    stairtop:'Boathouse Steps',
    gatehouse:{x:9.25,y:0,z:18.234,yaw:Math.PI,pitch:.218},
    cairn:{x:9.25,y:-3.55386363636,z:31.85,yaw:-Math.PI/2,pitch:-.22},
    mooring:{x:49.86,y:-31.274,z:50.13,yaw:.645,pitch:.509},
    landing:{x:11.65,y:-31.274*114/176,z:40.15,yaw:-.9,pitch:.448},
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
      if (n.dusk || document.body.classList.contains('moonlight') === false)
        document.getElementById('hour').click()
      if (n?.sky) window.dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyT' }))
      else if (!n.lake) window.visit(n)
      if (n.sky&&n.x!==undefined)window.place(n)
      document.body.classList.add('moving')
      if (n.z === -42.62) {
        document.getElementById('portal').click()
        window.finishTurn()
      }
      window.draw()
    }, cases[id])
    await p.screenshot({ path: '/tmp/' + id + '8.jpg', quality: 93, timeout: 120000 })
    console.log(id)
  }
} finally {
  await browser.close()
}
