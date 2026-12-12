import { T, scene, glows } from './world.js'

export const day = { value: 1 }
export const night = { value: 0 }
export const sunlight = new T.Vector3(-0.8, 0.61, 0.53).normalize()
export const lightPhase = () => (day.value ? 'day' : night.value ? 'night' : 'dusk')
export const moon = new T.Vector3(-0.879, 0.738, -0.478).normalize()
const panes = []
export function paneLight(x, y, z, w, h, rot) {
  panes.push({ x: x + 0.53 * Math.sin(rot), y, z: z + 0.53 * Math.cos(rot), w, h })
}
export function timeControl() {
  const button = document.getElementById('hour')
  const modes = [
    ['day', 'Daylight', '#sun'],
    ['dusk', 'Dusk', '#sunset'],
    ['night', 'Moonlight', '#moon'],
  ]
  let index = 0
  function paint() {
    const [id, title, icon] = modes[index]
    day.value = Number(id === 'day')
    night.value = Number(id === 'night')
    document.body.dataset.light = id
    document.body.classList.toggle('moonlight', id === 'night')
    button.setAttribute('aria-label', title + ' · Switch to ' + modes[(index + 1) % 3][1].toLowerCase())
    button.title = button.getAttribute('aria-label') + ' (N)'
    button.querySelector('use').setAttribute('href', icon)
  }
  button.onclick = () => {
    index = (index + 1) % 3
    paint()
  }
  paint()
}

// Warm spill and diffuse light through the windows, sampled at the world position.
// The volume is static so lights stay where they belong as the camera turns.
export function lightVolume() {
  const w = 256,
    h = 128,
    d = 256,
    unit = 0.75
  const data = new Uint8Array(w * h * d * 2)
  function source(x, y, z, r, energy, c, stretch = 1) {
    const X = (x + 96) / unit - 0.5,
      Y = (y + 34) / unit - 0.5,
      Z = (z + 88) / unit - 0.5,
      R = r / unit
    for (let l = Math.max(0, Math.floor(Z - R)); l <= Math.min(d - 1, Z + R); l++) {
      const zz = (Z - l) ** 2
      for (
        let j = Math.max(0, Math.floor(Y - R * stretch));
        j <= Math.min(h - 1, Y + R * stretch);
        j++
      ) {
        const yz = zz + ((j - Y) / stretch) ** 2
        let off = (l * h + j) * w
        for (let i = Math.max(0, Math.floor(X - R)); i <= Math.min(w - 1, X + R); i++) {
          const dist = (yz + (i - X) ** 2) / (R * R)
          if (dist >= 1) continue
          const k = (off + i) * 2 + c
          data[k] = Math.min(255, data[k] + Math.round((energy * (1 - dist) ** 2) / (1 + 18 * dist)))
        }
      }
    }
  }
  for (const g of glows) {
    if (g.region === 'moving' || g.size < 0.8 || g.z > 105 || g.y < -33) continue
    const s = Math.min(6, g.size)
    source(g.x, g.y, g.z, Math.min(6.55, 0.8 + 1.14 * s), s * (g.y < -9 ? 45 : 31) * g.opacity, 0)
  }
  for (const p of panes)
    if (p.h > 2.5 && p.w > 1.15) source(p.x, p.y, p.z, Math.min(7, p.w * 2), 93, 1, 1.26)
  const lut = new T.Data3DTexture(data, w, h, d)
  lut.format = T.RGFormat
  lut.minFilter = lut.magFilter = T.LinearFilter
  lut.unpackAlignment = 1
  lut.needsUpdate = true
  const used = new Set()
  scene.traverse((o) => {
    const m = o.material
    if (!m || used.has(m) || (!m.isMeshLambertMaterial && !m.isMeshPhongMaterial) || m.transparent)
      return
    used.add(m)
    const previousHook = m.onBeforeCompile
    const originalKey = m.customProgramCacheKey()
    m.onBeforeCompile = (shader, renderer) => {
      previousHook.call(m, shader, renderer)
      shader.uniforms.localGlow = { value: lut }
      shader.uniforms.night = night
      shader.vertexShader =
        'varying vec3 litPosition;\n' +
        shader.vertexShader.replace(
          '#include <project_vertex>',
          `
     #include <project_vertex>
     litPosition=(modelMatrix*vec4(transformed,1.)).xyz;
   `,
        )
      shader.fragmentShader =
        'varying vec3 litPosition;uniform highp sampler3D localGlow; uniform float night;\n' +
        shader.fragmentShader.replace(
          '#include <lights_fragment_end>',
          `
     vec3 uvw=(litPosition+vec3(96.,34.,88.))/vec3(192.,96.,192.);
     if(all(greaterThan(uvw,vec3(0.))) && all(lessThan(uvw,vec3(1.)))){
       vec2 bounce=texture(localGlow,uvw).rg;
       vec3 amber=vec3(1.,.594,.269)*bounce.r*(.46+night*1.09);
       vec3 silver=vec3(.285,.554,.94)*bounce.g*(.32+.73*night);
       irradiance+=3.14159*(amber+silver);
     }
     #include <lights_fragment_end>
   `,
        )
    }
    m.customProgramCacheKey = () => 'litVolume:' + originalKey
  })
}
export function illumination(sun, ambient, warm, inside, indoors, cellar) {
  if (day.value) {
    const enclosed = inside || indoors
    sun.color.set(0xfff0d6)
    sun.intensity = enclosed ? 0 : 2.92
    ambient.color.set(enclosed ? 0xe1ecff : 0xd1e8ff)
    ambient.groundColor.set(enclosed ? 0xd7bea3 : 0xd9cbac)
    ambient.intensity = enclosed ? (cellar ? 1.32 : 1.52) : 1.87
    warm.color.set(0xffe0b4)
    warm.intensity *= cellar ? 0.221 : 0.102
    scene.fog.color.set(enclosed ? 0xb7b0a5 : 0xb8d6e6)
  } else if (night.value) {
    sun.color.set(0xb2d4ff)
    sun.intensity = inside || indoors ? 0 : 1.52
    ambient.color.set(0x95bcf6)
    ambient.groundColor.set(0x687899)
    ambient.intensity = inside || indoors ? (cellar ? 0.77 : 0.75) : 0.845
    // Keep just enough fill to read a book or portrait at arm's length.
    warm.color.set(0xffe0ba)
    warm.intensity = Math.min(1.36, warm.intensity * 0.066)
    scene.fog.color.set(inside || indoors ? 0x2b3a51 : 0x385477)
  } else {
    sun.color.set(0xffc592)
    ambient.color.set(0xc6d7ff)
    ambient.groundColor.set(0xbda598)
    warm.color.set(0xffbe85)
    warm.intensity *= 0.41
    scene.fog.color.set(0xb6a1a2)
  }
}
