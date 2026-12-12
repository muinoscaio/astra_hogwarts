import { T, PI, add, canvas, art, panel, rocky } from './world.js'
import { crag } from './highlands.js'

// Independent seed so changing the shore cannot move a tree on a playable path.
function pine(random) {
  const foliage = art(
    canvas(224, 480, (c) => {
      c.lineCap = 'round'
      const trunk = (t) => 109 + 8 * Math.sin(t * 2.1)
      const stroke = (x, y, u, v, color, width) => {
        c.lineWidth = width
        c.strokeStyle = color
        c.beginPath()
        c.moveTo(x, y)
        c.lineTo(u, v)
        c.stroke()
      }
      for (let i = 0; i < 90; i++) {
        const t = i / 90
        const x = trunk(t),
          y = 13 + 462 * t
        stroke(x, y, trunk(t + 0.017), y + 8, '#372e26', 2 + 6 * t)
        if (i > 77 || random() < 0.14) continue
        const length = (i % 2 === 0 ? 1 : -1) * (0.46 + 0.54 * random()) * (9 + 99 * t ** 0.67)
        const sag = (random() - 0.29) * 0.43 * Math.abs(length)
        stroke(x, y, x + length, y + sag, '#42382e', 1 + 3 * t)
        for (let k = 0; k < 21; k++) {
          const a = k / 21,
            X = x + length * a,
            Y = y + sag * a
          const tone = ['#162f2b', '#224236', '#365643', '#405d49'][Math.floor(random() * 4)]
          stroke(
            X,
            Y,
            X + length * (0.07 + 0.12 * random()),
            Y - 4 - random() * 18,
            tone,
            2 + random() * 4,
          )
          stroke(X, Y, X + length * 0.127, Y + random() * 11, tone, 2.1)
        }
      }
    }),
    true,
  )
  foliage.alphaTest = 0.42
  return foliage
}

// A folded bank wraps around the ends of the grass plateau. Each pair marks
// the fraction of the descent and the distance out toward open water.
const layers = [
  [0, 0],
  [0.018, 0.097],
  [0.052, 0.182],
  [0.096, 0.224],
  [0.202, 0.244],
  [0.23, 0.31],
  [0.249, 0.394],
  [0.302, 0.411],
  [0.448, 0.453],
  [0.48, 0.52],
  [0.499, 0.59],
  [0.62, 0.603],
  [0.677, 0.665],
  [0.718, 0.768],
  [0.828, 0.788],
  [0.89, 0.894],
  [1, 1],
]
export function headland(altitude, grass) {
  let seed = 4715
  const random = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
  const { sin, cos, abs } = Math
  const smooth = T.MathUtils.smoothstep
  const trees = [pine(random), pine(random), pine(random)]
  const rocks = crag()
  const route = []
  // Walk the east flank, the frontage and the west flank. Round both changes
  // in direction so there is no end wall visible across the inlet.
  for (let i = 95; i > 0; i--) route.push([183, 98 + (213 * i) / 95, PI / 2])
  for (let i = 10; i > 0; i--) route.push([183, 98, (i * PI) / 20])
  for (let i = 0; i <= 432; i++) route.push([183 - (338 * i) / 432, 98, 0])
  for (let i = 1; i <= 10; i++) route.push([-155, 98, (-i * PI) / 20])
  for (let i = 1; i <= 95; i++) route.push([-155, 98 + (213 * i) / 95, -PI / 2])
  const width = route.length
  const mesh = new T.PlaneGeometry(1, 1, width - 1, layers.length - 1)
  const { position, uv } = mesh.attributes
  let distance = 0
  for (let i = 0; i < width; i++) {
    const [x, z, angle] = route[i]
    if (i > 0) distance += Math.max(0.36, Math.hypot(x - route[i - 1][0], z - route[i - 1][1]))
    const along = distance
    const bridge = smooth(abs(x), 5.4, 12.8)
    // Recess the slope behind the opening viewpoint on the lake.
    const open = smooth(abs(x - 67), 12, 52)
    const depth =
      (1.38 + open * 7.1) *
      (0.79 + 0.121 * sin(along * 0.11) + 0.061 * cos(along * 0.38) + 0.028 * sin(along * 1.18))
    const top = altitude(x, z) - 0.036
    const ridge =
      bridge * (1.99 + 1.07 * sin(along * 0.136) + 0.47 * sin(along * 0.52) + 0.36 * random())
    const fault = 1.46 * sin(0.331 * along) + 0.62 * sin(along * 1.01) + 0.37 * random()
    for (let j = 0; j < layers.length; j++) {
      const [fraction, spread] = layers[j]
      const t =
        fraction + 0.051 * sin(PI * fraction) * (sin(along * 0.145 + fraction * 2.3) + 0.32 * random())
      const lip =
        depth *
        (spread + 0.039 * sin(PI * fraction) * (sin(along * 0.73 + fraction * 7) + random() - 0.5))
      const offset = j === 0 ? -0.33 : lip
      const X = x + sin(angle) * offset,
        Z = z - cos(angle) * offset
      const height = top + ridge
      const Y =
        j === 0
          ? top - 0.14
          : height - (height + 36) * t + sin(t * PI) * (fault + 0.27 * (random() - 0.5))
      const k = j * width + i
      position.setXYZ(k, X, Y, Z)
      uv.setXY(k, along / 7.42, (Y - 0.53 * offset) / 6.86)
      if (abs(x) < 10 || angle !== 0) continue

      if (
        (j === 1 || j === 6 || j === 10 || j === 13) &&
        random() < (0.16 + 0.15 * cos(0.36 * x + j)) * (j === 1 ? 2.51 : 1)
      ) {
        const h = (j === 1 ? 5.65 : 2.74) * (0.47 + 1.07 * random())
        const w = Math.min(0.59 * h, (Z - 87.12) * 1.8, (99.13 - Z) * 1.98)
        const a = random() * PI
        for (let side = 0; side < 2; side++)
          panel(trees[i % 3], X, Y + 0.389 * h, Z, w, h, a + (side * PI) / 2, 0.648 + 0.38 * random())
      }
      // Broken seams, smaller loose stones and scree at the waterline.
      if ((j === 5 || j === 9 || j === 13 || j === 15) && random() < (j === 15 ? 0.58 : 0.19)) {
        const r = (0.37 + 1.16 * random()) * (0.21 + 0.79 * open)
        const rz = Math.min(0.75 * r, (Z - 87.12) * 0.64)
        add(
          rocks,
          rocky,
          X,
          Y - (j === 15 ? 0.28 : 0.23) * r,
          Z,
          r * 1.32,
          r * (0.45 + random()),
          rz,
          0,
          0.52 + 0.51 * random(),
          0,
          0.14 * sin(along * 0.25),
        )
      }
    }
  }
  mesh.computeVertexNormals()
  const strata = rocky.clone()
  strata.onBeforeCompile = (shader) => {
    shader.uniforms.heathMap = { value: grass }
    shader.vertexShader =
      'varying vec3 coast;\n' +
      shader.vertexShader.replace(
        '#include <begin_vertex>',
        `
      #include <begin_vertex>
      coast=vec3(position.xz*.128,normal.y+.19*smoothstep(-4.,1.,position.y));
    `,
      )
    shader.fragmentShader =
      'varying vec3 coast; uniform sampler2D heathMap;\n' +
      shader.fragmentShader.replace(
        '#include <map_fragment>',
        `
      #include <map_fragment>
      vec3 heath=texture2D(heathMap,coast.xy).rgb;
      float green=smoothstep(.33,.77,coast.z+.58*heath.g);
      diffuseColor.rgb=mix(diffuseColor.rgb*vec3(.69,.77,.84),heath*vec3(.68,.77,.51),green);
    `,
      )
  }
  strata.customProgramCacheKey = () => 'highlandBank'
  add(mesh, strata, 0, 0, 0)
}
