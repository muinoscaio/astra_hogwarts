import { chromium } from 'playwright'
import { build } from 'esbuild'
import fs from 'node:fs'
import assert from 'node:assert/strict'
const browser = await chromium.launch({
  executablePath: process.env.CHROME_PATH || '/usr/bin/google-chrome',
  args: ['--no-sandbox', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'],
})
try {
  const bundle = await build({
    stdin: {
      contents: `
import './src/main.js'
import {checkFlightRoutes} from './flight-routes.mjs'
import {inspectRooms} from './room-check.mjs'
import {shelfGate} from './src/secret-library.js'
import {clearPath} from './src/airspace.js'
import {inspectWaterfront} from './lakeside-check.mjs'
import {places,blockers,batches,T} from './src/world.js'
import {walk,locate} from './src/navigation.js'
import {flights,advance,grandWalk,onStair,step,project} from './src/grand.js'
import {stairNodes,quay,pierXs} from './src/lake-route.js'
import {entries,secretPass} from './src/spells.js'
window.roomAudit=inspectRooms
window.secretState=()=>({
 progress:shelfGate.progress,
 canWalk:walk(-74.415,-63.8,14)===14,
 canFly:clearPath(new T.Vector3(-72.139,14.15,-63.8),new T.Vector3(-80.12,14.15,-63.8))
})
window.airChecks=checkFlightRoutes
window.check=()=>{
 const issues=inspectWaterfront(batches,walk)
 function check(x,z,y){
  let h=walk(x,z,y)
  if(h===null)issues.push([x,z,y])
  return h??y
 }
 for(let p of places){
  check(p.x,p.z,p.y)
  if(locate(p)!==p)issues.push(p.name)
  // A destination can have a valid floor while still trapping a player between
  // props. There must be room to walk at least 90 cm in one direction.
  const escapable = Array.from({length:16},(_,i)=>i*Math.PI/8).some(angle=>{
   let y=p.y
   for(let j=1;j<=13;j++){
    y=walk(p.x+Math.cos(angle)*j*.07,p.z+Math.sin(angle)*j*.07,y)
    if(y===null)return false
   }
   return true
  })
  if(!escapable)issues.push(['trapped',p.name])
 }
 for(const gate of entries){
  if(walk(gate.x,gate.z,gate.y)!==null)issues.push("gate")
  gate.progress=1
 }
 const secret={...entries[5],open:false}
 for(const z of [-39,-39,-42,-44,-42,-40,-40,-42]){
  if(secretPass({x:-29,y:24.5,z},secret))issues.push('opened early')
 }
 if(!secretPass({x:-29,y:24.5,z:-44},secret)||!secret.open)issues.push('tapestry')
 // Check each new link in both directions at the walking step size.
 function route(points,height){
  for(let pass=0;pass<2;pass++){
   let h=height
   for(let k=1;k<points.length;k++){
    const [a,b]=points[k-1],[x,z]=points[k],n=Math.ceil(Math.hypot(a-x,b-z)/.061)
    for(let t=0;t<=n;t++)h=check(a+(x-a)*t/n,b+(z-b)*t/n,h)
   }
   height=h
   points.reverse()
  }
 }
 const lakesideRoute=[[0,19.41],[9.25,19.41],...stairNodes.map(p=>[p.x,p.z])]
 for(const px of pierXs){
    route([...lakesideRoute,[px,44.68],[px,50.24]],0)
    if(walk(px,50.24,quay)!==quay||walk(px,51.38,quay)!==null)issues.push('pier')
 }
 route([[-39,-26],[-68,-26],[-68,-69]],14)
 route([[0,-11.85],[-21,-11.85],[-21,-16]],0)
 route([[18,5],[0,5],[0,-46]],-7)
 route([[-29,-42],[-22,-42]],24.5)
 route([[47,-6],[58,-6],[58,5],[69,5],[69,-23]],0)
 // Side doors should also look open at knee, waist and eye height.
 for(const [side,region,x,span] of [[1,'room:47:0:-6',51.6,3.2],[-1,'room:-47:0:-6',-40,14.8],[-1,'room:-33:0:-6',-33,7]]){
  const surfaces=batches.filter(m=>m.userData.area===region)
  if(!surfaces.length)issues.push('missing classroom '+region)
  for(const h of [.47,1.14,1.69]){
   const ray=new T.Raycaster(new T.Vector3(x,h,-6),new T.Vector3(side,0,0),0,span)
   if(ray.intersectObjects(surfaces,false).length)issues.push(['doorway',region,h])
  }
 }
 route([[-33,-6],[-57,-6],[-57,5],[-96,5]],0)
 route([[-49,5],[-96,5]],0)
 route([[46,5],[69,5]],0)
 for(let z=-35.32;z>=-51;z-=.08)check(-29,z,24.5)
 for(let x=-39;x>=-46;x-=.05)check(x,-26,17.5)
 for(let dir of [1,-1]){
  let Y=dir>0?17.5:24.5
  for(let i=0;i<=314;i++){
   const a=Math.PI*2*(dir>0?i:314-i)/314
   Y=check(-46-2.5*Math.sin(a),-28.5+2.5*Math.cos(a),Y)
  }
  if(Math.abs(Y-(dir>0?24.5:17.5))>.11)issues.push('spiral')
 }
 for(let x=-46;x>=-54;x-=.05)check(x,-26,24.5)
 for(let z=-26;z>=-35;z-=.05)check(-54,z,24.5)
 for(let z=86;z<150;z+=.18)check(0,z,0)
 for(let x=0;x>-25;x-=.16)check(x,121,0)
 for(let x=0;x>-59;x-=.16)check(x,150,0)
 for(let z=150;z<168;z+=.19)check(-59,z,0)
 for(let x=0;x<79;x+=.17)check(x,173,0)
 for(let z=86;z>-48;z-=.12)check(0,z,0)
 for(let a of [-1,1]){
  for(let x=0;x<53;x+=.13)check(x*a,5,0)
  for(let y of [-7,0,7])for(let i=0;i<5;i++){
   let x=(i<2?33+i*14:16+(i-1.5)*38/3)*a
   for(let j=0;j<5;j+=.1)check(x,5+j*(i<2?-1:1),y)
  }
  for(const dir of [1,-1]){
   let y=0
   for(let j of [dir,-dir]){
    for(let z=2;z>=-10;z-=.1)y=check((21-j*2.36)*a,z,y)
    for(let x=18.64;x<23.36;x+=.1)y=check(x*a,-10,y)
    for(let z=-10;z<=2.1;z+=.1)y=check((21+j*2.36)*a,z,y)
   }
   if(y!==0)issues.push('stairs')
  }
 }
 for(let y of [3.5,-3.5])for(let z=-11;z>=-16.5;z-=.05)check(-21,z,y)
 for(const f of flights){
   for(let side of [0,1]){
    const a=f.origin+side*Math.PI/2
    f.angle=f.root.rotation.y=a
    let p={x:f.x,z:f.z,y:f.y,yaw:a}
    for(let j=0;j<240;j++)step(p,-.05*Math.sin(a),-.05*Math.cos(a),walk)
    if(Math.abs(p.y-f.y-3.5)>.01)issues.push(['ascent',f.i,side,p])
    for(let j=0;j<240;j++)step(p,.05*Math.sin(a),.05*Math.cos(a),walk)
    if(Math.abs(p.y-f.y)>.01)issues.push(['descent',f.i,side,p])
   }
 }
 const f=flights[2]
 let rider={x:f.x-6,z:f.z,y:f.y+1.75,yaw:f.angle}
 for(let i=0;i<96;i++)advance(.05,rider,!i)
 if(onStair(rider)!==f||Math.abs(rider.x-f.x)>.001||Math.abs(rider.z-f.z+6)>.001)issues.push(['rider',rider])
 for(const gate of entries)gate.progress=0
 return {issues:issues.slice(0,15),count:places.length,meshes:batches.length,triangles:batches.reduce((s,m)=>s+m.geometry.index.count/3,0)}
}`,
      resolveDir: process.cwd(),
    },
    plugins: [
      {
        name: 'walk-the-stacks',
        setup(b) {
          b.onLoad({ filter: /control\.js$/ }, (a) => ({
            contents: fs.readFileSync(a.path, 'utf8').replace(
              'return tick',
              `
          window.crossShelf=(n)=>{
            for(let i=0;i<Math.abs(n);i++)step(p,Math.sign(n)*.05,0,walk)
            tick(0,currentTime)
            return p.x
          }
          return tick`,
            ),
          }))
        },
      },
    ],
    bundle: true,
    minify: true,
    write: false,
    loader: {
      '.mp3': 'dataurl',

      '.webp': 'dataurl',
      '.jpg': 'dataurl',
      '.svg': 'dataurl',
    },
  })
  const src =
    fs.readFileSync('dist/index.html', 'utf8').split('<script>')[0] +
    '<script>' +
    bundle.outputFiles[0].text.replaceAll('</script', '<\\/script') +
    '</script></body></html>'
  const p = await browser.newPage({ viewport: { width: 960, height: 620 } })
  p.setDefaultTimeout(120000)
  let errors = []
  p.on('pageerror', (e) => {
    console.error(e)
    errors.push(e)
  })
  p.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text())
    console.log(m.text().slice(0, 210))
  })
  await p.setContent(src)
  await p.locator('#load').waitFor({ state: 'detached' })
  const audit = await p.evaluate(() => window.roomAudit())
  assert.deepEqual(audit, { rooms: 30, intrusions: [] })
  console.log('Room geometry', audit)
  const phases = await p.evaluate(() => {
    const modes = [document.body.dataset.light]
    for (let i = 0; i < 3; i++) {
      document.getElementById('hour').click()
      modes.push(document.body.dataset.light)
    }
    return modes
  })
  assert.deepEqual(phases, ['day', 'dusk', 'night', 'day'])
  await p.keyboard.press('i')
  await p.locator('#equipment').waitFor({ state: 'visible' })
  assert.equal(await p.locator('#equipment h1').textContent(), 'Nimbus 2000')
  await p.locator('#fold').click()
  assert.match(await p.locator('#fold').innerText(), /unfold/i)
  await p.locator('#equipment .close').click()
  const routes = await p.evaluate(() => window.airChecks())
  console.log('Free flight through the rendered castle', routes)
  assert(routes.samples >= 206)
  assert.deepEqual(routes.failed, [])
  assert.deepEqual(routes.descentProblems, [])
  assert.deepEqual(routes.spawns, [])
  const report = await p.evaluate(() => window.check())
  assert.equal(report.count, 80)
  assert.deepEqual(report.issues, [])
  console.log(JSON.stringify(report))
  await p.keyboard.press('m')
  await p.getByRole('button', { name: 'Fourth Floor', exact: true }).click()
  await p.locator('#destinations').getByTitle('Secret Library Wing', { exact: true }).click()
  await p.waitForFunction(() => document.querySelector('#portal').textContent.includes('silver book'))
  assert.deepEqual(await p.evaluate(() => window.secretState()), {
    progress: 0,
    canWalk: false,
    canFly: false,
  })
  await p.keyboard.press('e')
  await p.waitForFunction(() => window.secretState().progress === 1)
  assert.deepEqual(await p.evaluate(() => window.secretState()), {
    progress: 1,
    canWalk: true,
    canFly: true,
  })
  assert((await p.evaluate(() => window.crossShelf(-163))) < -80)
  await p.keyboard.press('e')
  await p.locator('#midnight').waitFor({ state: 'visible' })
  await p.keyboard.press('ArrowRight')
  assert.equal(await p.locator('#leaf').textContent(), 'II / III')
  await p.screenshot({ path: '/tmp/midnight.jpg', quality: 94 })
  await p.locator('#midnight .close').click()
  assert((await p.evaluate(() => window.crossShelf(226))) > -70)
  assert.equal(await p.locator('#name').textContent(), 'Restricted Section')
  console.log('Daylight, equipment, secret shelf, atlas and return verified.')
  await p.keyboard.press('j')
  await p.screenshot({ path: '/tmp/journal.jpg' })
  await p.locator('#classes button').nth(1).click()
  await p.waitForFunction(() => document.querySelector('#name').textContent === 'Charms')
  console.log('Before interaction', await p.locator('#portal').textContent())
  await p.keyboard.press('e')
  await p.keyboard.press('j')
  assert.match(await p.locator('#status').textContent(), /1 of/)
  await p.keyboard.press('j')
  await p.keyboard.press('m')
  await p.screenshot({ path: '/tmp/atlas.jpg' })
  await p.getByRole('button', { name: 'Ground Floor', exact: true }).click()
  for (let [l, s] of [
    ['Boathouse Steps', 'steps-qa'],
    ['Boathouse', 'quay-qa'],
    ['Great Hall', 'hall'],
    ['Clock Tower', 'time4'],
    ['Library', 'library'],
    ['East Wing · Ground Floor', 'wing'],
    ['Gryffindor', 'room'],
    ['Astronomy Tower', 'tower'],
  ]) {
    if (s === 'library')
      await p.locator('#atlas .tabs button').filter({ hasText: 'Fourth Floor' }).first().click()
    if (s === 'wing')
      await p.locator('#atlas .tabs button').filter({ hasText: 'Ground Floor' }).first().click()
    if (s === 'room') await p.locator('.tabs button').filter({ hasText: 'Towers' }).first().click()
    if (s === 'tower') await p.locator('.tabs button').filter({ hasText: 'Astronomy' }).first().click()
    await p.locator('#destinations').getByTitle(l, { exact: true }).click()
    await p.waitForFunction(
      (l) => document.getElementById('name').textContent === l,
      s === 'room' ? 'Seventh-Floor Corridor' : l,
    )
    await p.waitForFunction(() => document.getElementById('view').width === innerWidth)
    await p.screenshot({ path: '/tmp/' + s + '.jpg', quality: 90 })
    await p.keyboard.press('m')
  }
  await p.keyboard.press('Escape')
  await p.keyboard.press('f')
  assert.match(await p.locator('#spell').innerText(), /nox/i)
  await p.keyboard.press('h')
  assert(await p.locator('#guide').isVisible())
  await p.keyboard.press('h')
  const daily = await p.evaluate(() => {
    const book = document.getElementById('book')
    const interaction = document.getElementById('portal')
    let interactions = []
    for (let i = 0; i < 9; i++) {
      book.click()
      document.querySelectorAll('#classes button')[i].click()
      interactions.push(interaction.textContent)
      interaction.click()
    }
    return { status: document.getElementById('status').textContent, interactions }
  })
  console.log(daily)
  assert.equal(daily.status, '9 of 9 activities')
  assert.deepEqual(errors, [])
  assert.deepEqual(report.issues, [])
} finally {
  await browser.close()
}
