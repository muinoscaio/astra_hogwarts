import { flyingBooks } from './folios.js'
import { westBank } from './west-bank.js'
import { eastRange } from './east-range.js'
import { bellCourt } from './bells.js'
import { flightRegion, flightShows } from './airspace.js'
import { westFront } from './west-front.js'
import { lakeElevation } from './stonework.js'
import { escarpment } from './escarpment.js'
import { shore } from './shore.js'
import { ferryLanding } from './landing.js'
import {
  day,
  night,
  sunlight,
  lightPhase,
  illumination,
  lightVolume,
  moon,
  timeControl,
} from './night.js'
import { reflections } from './loch.js'
import { buildClearance } from './clearance.js'
import { campusReady } from './campus.js'
import { grounds } from './grounds.js'
import { optics } from './optics.js'
import { tower } from './towers.js'
import { lightRooms } from './lounges.js'
import { wand, gates, guardReady } from './spells.js'
import { inhabitants } from './people.js'
import { buildGrand, grand, portraitsReady } from './grand.js'
import {
  visibleAreas,
  T,
  V,
  scene,
  frames,
  group,
  finishLights,
  lion,
  loaded,
  places,
  batches,
} from './world.js'
import { exterior } from './exterior.js'
import { interior } from './interior.js'
import { audio, control } from './control.js'
import { roost } from './roost.js'
const canvas = document.querySelector('#view')
async function run() {
  const renderer = new T.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' })
  const sound = audio()
  async function stage(value, caption) {
    document.getElementById('journey').value = value
    document.getElementById('stage').textContent = caption
    // Yield between the CPU-heavy geometry passes so the loading screen and
    // the audio controls remain responsive on slower devices.
    await new Promise((resolve) =>
      document.hidden ? setTimeout(resolve, 0) : requestAnimationFrame(() => setTimeout(resolve, 0)),
    )
  }
  const gl = renderer.getContext(),
    info = gl.getExtension('WEBGL_debug_renderer_info')
  const software = info && /swiftshader|llvmpipe/i.test(gl.getParameter(info.UNMASKED_RENDERER_WEBGL))
  const camera = new T.PerspectiveCamera(64, 1, 0.085, 1100)
  function resize(moving = false) {
    let w = innerWidth,
      h = innerHeight
    renderer.setPixelRatio(
      Math.min(
        devicePixelRatio,
        1.65,
        Math.sqrt((moving === true && software ? 210000 : software ? 1100000 : 2300000) / w / h),
      ),
    )
    renderer.setSize(w, h, false)
    camera.aspect = w / h
    camera.fov = w / h < 1 ? 79 : 64
    camera.updateProjectionMatrix()
  }
  resize()
  addEventListener('resize', resize)
  const sun = new T.DirectionalLight(0xffc592, 2.24)
  sun.position.set(-95, 56, 32)
  scene.add(sun)
  sun.castShadow = true
  Object.assign(sun.shadow.camera, { left: -92, right: 92, top: 92, bottom: -92, near: 1, far: 270 })
  sun.shadow.mapSize.setScalar(software ? 1024 : 2048)
  sun.shadow.normalBias = 0.057
  sun.shadow.bias = -0.00018
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = software ? T.BasicShadowMap : T.PCFShadowMap
  sun.shadow.radius = 1.46
  renderer.shadowMap.autoUpdate = false
  renderer.shadowMap.needsUpdate = false
  const ambient = new T.HemisphereLight(0xc6d7ff, 0xbda598, 1.39)
  scene.add(ambient)
  const warm = new T.PointLight(0xffaa65, 0, 16, 1.6)
  scene.add(warm)
  await Promise.all([
    campusReady,
    guardReady,
    portraitsReady,
    lion.decode(),
    document.fonts.load('24px Cinzel'),
    loaded(),
  ])
  await stage(22, 'Raising the towers')
  exterior()
  await stage(42, 'Opening the Great Hall')
  interior()
  buildGrand()
  await stage(64, 'Preparing the grounds')
  grounds()
  ferryLanding()
  shore()
  roost()
  flyingBooks()
  escarpment()
  westFront()
  lakeElevation()
  eastRange()
  westBank()
  bellCourt()
  await stage(77, 'Connecting the staircases')
  buildClearance(batches)
  finishLights()
  lightRooms()
  inhabitants()
  gates()
  wand(camera)
  await stage(89, 'Lighting the lanterns')
  lightVolume()
  timeControl()
  const tick = control(camera, renderer, sound),
    drawScene = optics(renderer, scene, camera, software)
  await stage(98, 'Arriving at Black Lake')
  let startTime = performance.now(),
    then = startTime,
    prev = '',
    low = false,
    lastMove = 0
  function animate(time) {
    const t = (time - startTime) * 0.001,
      dt = Math.min(camera.userData.aerial ? 0.18 : 0.07, (time - then) * 0.001)
    then = time
    tick(dt, t)
    const p = camera.position
    const distance = p.length()
    const near = distance < 345 ? 0.085 : Math.min(0.119, 0.085 + (distance - 345) * 0.0001)
    const far = Math.max(1100, Math.ceil((distance + 590) / 200) * 200)
    if (near !== camera.near || far !== camera.far) {
      camera.near = near
      camera.far = far
      camera.updateProjectionMatrix()
    }
    camera.userData.daylight = Boolean(day.value)
    const lake = camera.userData.lake
    if (lake) {
      const mobile = camera.aspect < 1
      p.set(54.5, -27.6, 87.14)
      camera.rotation.set(mobile ? 0.325 : 0.321, mobile ? 0.588 : 0.51, 0, 'YXZ')
    }
    const view = [
      p.x,
      p.y,
      p.z,
      camera.rotation.x,
      camera.rotation.y,
      canvas.width,
      canvas.height,
      lightPhase(),
      document.querySelector('#spell').className,
    ].join()
    const freeFlight = camera.userData.aerial && !lake && !document.body.classList.contains('match')
    const zone = freeFlight ? flightRegion(p.x, p.y - 1.69, p.z) : null
    const air = (camera.userData.aerial && (!freeFlight || zone === 'outside')) || lake,
      cellar = !air && p.y < -0.04 && p.z < 23,
      annex = !air && Math.abs(p.x) > 53.29 && p.z < 24 && p.y < 6.5 && p.y >= 0,
      crossing = !air && p.z > -13.42 && p.z < -9.9 && p.x < -9.4 && p.x > -26 && p.y >= 1,
      archive = !air && p.x < -40 && p.z < -18 && p.y >= 14 && p.y < 17.46,
      need = !air && p.z < -38 && p.z > -46.4 && p.x >= -27.68 && p.x < -12 && p.y > 24 && p.y < 31,
      inside = !air && (grand(p.x, p.z) || need)
    if (prev === view && document.querySelector('dialog[open]')) {
      requestAnimationFrame(animate)
      return
    }
    if (prev === view) {
      // The water panorama has no movement controls. Redraw it at a lower rate
      // on a software renderer rather than continuously flooding the render queue.
      if (lake && software && !low && time - (animate.lastDraw || 0) < 1800) {
        requestAnimationFrame(animate)
        return
      }
      if (low && time - lastMove > 160) {
        low = false
        resize()
      } else if (time - (animate.lastDraw || 0) < (software ? 320 : 33)) {
        requestAnimationFrame(animate)
        return
      }
    } else if (prev && software && !lake) {
      lastMove = time
      if (!low) {
        low = true
        resize(true)
      }
    }
    prev = [
      p.x,
      p.y,
      p.z,
      camera.rotation.x,
      camera.rotation.y,
      canvas.width,
      canvas.height,
      lightPhase(),
      document.querySelector('#spell').className,
    ].join()
    animate.lastDraw = time
    warm.position.copy(p)
    warm.position.y += 1
    warm.intensity =
      ((p.z < 22 && Math.abs(p.x) > 15) || p.z < -9) && p.y < 32 ? (inside ? 12 : 26) : 2.4
    const inWing = !air && !annex && Math.abs(p.x) > 16 && p.y < 17 && p.z < 24
    const indoors = cellar || crossing || (inWing && (p.z < 1.8 || p.z > 8.2 || p.y > 7))
    if (annex || (p.z > 22 && p.y < 1)) warm.intensity = 1.14
    if (cellar || archive || need) warm.intensity = cellar && Math.abs(p.x) < 12 ? 33 : 20
    const inDiningHall = !air && !cellar && p.z < -15.82 && Math.abs(p.x) < 11 && p.y < 14
    const inMatch = document.body.classList.contains('match')
    for (const mesh of batches) {
      if (freeFlight) {
        mesh.visible = flightShows(mesh.userData.area, zone, p.x, p.y - 1.69, p.z)
        continue
      }
      if (inDiningHall) {
        mesh.visible = mesh.userData.area === 'hall' || (mesh.userData.area === 'gate' && p.z > -30)
        continue
      }
      const a = mesh.userData.area
      if (a === 'lakeshore') {
        mesh.visible = lake || air || (!inside && !cellar && !inWing && p.z > 9 && p.z < 104)
        continue
      }
      if (lake) {
        mesh.visible = [
          'cliffs',
          'gate',
          'castle',
          'bridge',
          'clockShell',
          'eastern',
          'western',
          'wing-1',
          'wing1',
        ].includes(a)
        continue
      }
      if (a === 'archive') {
        mesh.visible = archive || (inside && p.x < -32 && p.y >= 14 && p.y < 17.5)
        continue
      }
      if (a === 'need') {
        mesh.visible = need || (inside && p.z < -37 && p.y > 24 && p.y < 31)
        continue
      }
      if (a === 'kitchens') {
        mesh.visible = cellar
        continue
      }
      if (a === 'clockShell') {
        mesh.visible = (!indoors && !inside) || air
        continue
      }
      if (a === 'eastern' || a === 'western') {
        const alongCorridor = Math.abs(p.z - 5) < 3.35 && p.y < 6.9
        const edge = alongCorridor ? 14 : 32
        const near = a === 'eastern' ? p.x > edge : p.x < -edge
        mesh.visible = air || (!inside && !cellar && (near || (!indoors && !inWing)))
        continue
      }
      if (air) {
        mesh.visible =
          !a.startsWith('room') && !['portraits', 'grand', 'towerWing', 'moving'].includes(a)
        if (inMatch && !['pitch', 'landscape', 'castle', 'clockShell', 'cliffs'].includes(a))
          mesh.visible = false
        continue
      }
      if (['gardens', 'hut', 'pitch', 'landscape', 'owls'].includes(a)) {
        mesh.visible = !inside && !inWing && (p.z > 18 || p.y > 40)
        if (p.z > 97 && a === 'pitch' && p.x < -30) mesh.visible = false
        if (p.z > 97 && a === 'hut' && p.x > 40) mesh.visible = false
        continue
      }
      if (
        p.z > 97 &&
        (a.startsWith('room') || ['portraits', 'grand', 'moving', 'towerWing'].includes(a))
      ) {
        mesh.visible = false
        continue
      }
      if (a === 'room:69:0:-19') {
        mesh.visible = !air && p.x > 51 && p.z < 18 && p.y < 6.9
        continue
      }
      if (a === 'towerWing') {
        mesh.visible = inside && !archive && p.y > 13
        continue
      }
      if (a.startsWith('room') && inside) {
        const [, x, y, z] = a.split(':')
        mesh.visible =
          tower(+x, +z) &&
          Math.abs(p.x - x) < 15 &&
          Math.abs(p.z - z) < 20 &&
          p.y > y * 1 - 1 &&
          p.y < y * 1 + 7
        continue
      }
      if (a === 'grand' || a === 'moving') {
        mesh.visible =
          (archive && p.x > -48) ||
          (inside && !tower(p.x, p.z)) ||
          (inside && p.x > -44 && p.z > -43) ||
          (p.x < -16 && p.x > -26 && p.z < 1)
        continue
      }
      if (inside) {
        mesh.visible = a === 'wing-1'
        continue
      }
      mesh.visible = true
      if (a === 'cliffs' || a === 'outside' || a === 'castle') mesh.visible = !indoors
      if (a === 'bridge') mesh.visible = !inWing
      if (a === 'gate') mesh.visible = !indoors
      if (a === 'hall') mesh.visible = !indoors || crossing || cellar
      if (a === 'castle' && !annex && Math.abs(p.x) > 47 && p.y > 0 && p.y < 7) mesh.visible = false
      if (a === 'cliffs' && p.z < -8 && Math.abs(p.x) < 12 && p.y < 14) mesh.visible = false
      if (a.startsWith('wing') && inWing && p.x * Number(a.slice(4)) < 0) mesh.visible = !indoors
      if (a.startsWith('room')) {
        let [, x, y, z] = a.split(':')
        mesh.visible =
          Math.abs(p.x - x) < 17 && Math.abs(p.z - z) < 17 && p.y > y * 1 - 1 && p.y < y * 1 + 8
      }
    }
    sun.intensity = inside || indoors ? 0 : 2.24
    ambient.intensity = inside || indoors ? 1.08 : 1.39
    if (inside) scene.fog.density = 0.012
    else scene.fog.density = p.z > 97 ? 0.00384 : 0.0048
    illumination(sun, ambient, warm, inside, indoors, cellar)
    if (day.value) scene.fog.density = inside || indoors ? 0.0063 : lake ? 0.00192 : 0.00227
    if (night.value) scene.fog.density = inside || indoors ? 0.011 : lake ? 0.0044 : 0.00397
    if (lake) {
      warm.intensity = 0
      if (day.value) sun.position.copy(sunlight).multiplyScalar(200)
      else sun.position.set(-82, 110, 39)
      sun.target.position.set(0, 0, 0)
      sun.target.updateMatrixWorld()
      renderer.shadowMap.hasCastle = false
      if (night.value) ambient.intensity = 0.657
    }
    // Props and lanterns follow the visibility of the rooms that own them.
    visibleAreas.clear()
    for (const m of batches) if (m.visible) visibleAreas.add(m.userData.area)
    for (const fn of frames) fn(t, camera)
    const outsideZone = p.z > 112
    if (
      !lake &&
      !inside &&
      !inWing &&
      (!renderer.shadowMap.hasCastle ||
        renderer.shadowMap.zone !== outsideZone ||
        renderer.shadowMap.phase !== lightPhase())
    ) {
      renderer.shadowMap.zone = outsideZone
      const z = outsideZone ? 162 : 0
      sun.target.position.set(0, 0, z)
      sun.target.updateMatrixWorld()
      renderer.shadowMap.phase = lightPhase()
      if (day.value) sun.position.copy(sunlight).multiplyScalar(201).add(sun.target.position)
      else if (night.value) sun.position.copy(moon).multiplyScalar(206).add(sun.target.position)
      else sun.position.set(-140, 94, z + 49)
      const w = outsideZone ? 146 : 108
      Object.assign(sun.shadow.camera, { left: -w, right: w, top: w, bottom: -w, far: 395 })
      sun.shadow.camera.updateProjectionMatrix()
      renderer.shadowMap.needsUpdate = true
      renderer.shadowMap.hasCastle = true
    }
    if (lake) renderer.shadowMap.needsUpdate = false
    reflections(renderer, camera, night.value)
    drawScene()
    requestAnimationFrame(animate)
  }
  animate(then)
  document.querySelector('#load').remove()
}
run().catch((e) => {
  document.querySelector('#load').textContent =
    'The castle could not load. Check that WebGL 2 is enabled and reload.'
  console.error(e)
})
