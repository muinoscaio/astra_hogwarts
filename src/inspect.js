import { T, PI } from './world.js'
import { racingBroom } from './racing-broom.js'

// Render the whole broom only while the equipment case is open. The preview
// owns its camera so a close inspection never moves the player in the castle.
export function equipmentCase(dialog, toggle) {
  const canvas = document.getElementById('broomView')
  let viewer
  function create() {
    const renderer = new T.WebGLRenderer({ canvas, alpha: true, antialias: true })
    const scene = new T.Scene(),
      camera = new T.PerspectiveCamera(32, 1, 0.02, 20)
    scene.add(new T.HemisphereLight(0xfff1d1, 0xadc4e1, 1.82))
    for (const [x, y, z, c, i] of [
      [3, 5, 4, 0xffefce, 2.06],
      [-2, 1, -2, 0xa5d4ff, 3.4],
      [-3, -1, 3, 0xffba6a, 0.64],
    ]) {
      const light = new T.DirectionalLight(c, i)
      light.position.set(x, y, z)
      scene.add(light)
    }
    const broom = racingBroom()
    scene.add(broom)
    const foot = broom.getObjectByName('Footrests')
    const switchFoot = document.getElementById('fold')
    let yaw = 1.37,
      tilt = 0.126,
      target = 0,
      drag = null,
      raf,
      zoom = 1
    function draw() {
      if (!dialog.open) return
      const w = canvas.clientWidth,
        h = canvas.clientHeight
      if (!w || !h) return
      const aspect = w / h,
        dpi = Math.min(devicePixelRatio, 2)
      if (
        renderer.domElement.width !== Math.floor(w * dpi) ||
        renderer.domElement.height !== Math.floor(h * dpi)
      ) {
        renderer.setPixelRatio(dpi)
        renderer.setSize(w, h, false)
      }
      const dx = zoom * Math.min(0.84, aspect * 0.368)
      camera.aspect = aspect
      camera.position.set(0, 0, 1.19 / dx)
      camera.updateProjectionMatrix()
      broom.rotation.set(tilt, yaw, 0.115, 'ZXY')
      foot.rotation.x += (target - foot.rotation.x) * 0.212
      renderer.render(scene, camera)
      if (Math.abs(target - foot.rotation.x) > 0.002) {
        cancelAnimationFrame(raf)
        raf = requestAnimationFrame(draw)
      }
    }
    canvas.onpointerdown = (e) => {
      drag = { x: e.clientX, y: e.clientY }
      canvas.setPointerCapture(e.pointerId)
    }
    canvas.onpointermove = (e) => {
      if (!drag) return
      yaw += (e.clientX - drag.x) * 0.01
      tilt = T.MathUtils.clamp(tilt + (e.clientY - drag.y) * 0.01, -PI * 0.48, PI * 0.48)
      drag.x = e.clientX
      drag.y = e.clientY
      draw()
    }
    canvas.onpointercancel = canvas.onlostpointercapture = () => (drag = null)
    canvas.onwheel = (e) => {
      e.preventDefault()
      zoom = T.MathUtils.clamp(zoom - e.deltaY * 0.0016, 0.74, 1.82)
      draw()
    }
    document.getElementById('focusBroom').onclick = () => {
      yaw = 1.37
      tilt = 0.126
      zoom = 1
      draw()
    }
    switchFoot.onclick = () => {
      target = target ? 0 : -0.536
      switchFoot.textContent = target ? 'Unfold footrests' : 'Fold footrests'
      draw()
    }
    window.addEventListener('resize', draw)
    new ResizeObserver(draw).observe(canvas)
    return draw
  }
  return () => {
    toggle(dialog)
    if (!dialog.open) return
    if (!viewer) viewer = create()
    viewer()
  }
}
