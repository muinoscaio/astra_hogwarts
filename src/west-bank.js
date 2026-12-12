import { T, group, add } from './world.js'
import { bedrock } from './escarpment.js'
import { forestTree } from './grove.js'
const { sin, cos, max, abs, min } = Math
const ease = T.MathUtils.smoothstep

// A folded shoreline runs under the western ward. The top is shaped around
// the masonry, not around a pile of overlapping radial rocks.
function height(x, z) {
  const shore = 26.64 + 1.57 * sin(x * 0.251) + 0.65 * cos(x * 0.47) + 0.52 * sin(x * 1.103)
  const crease = 1.45 * sin(x * 0.382 + z * 0.11) + 0.72 * cos(x * 0.659 - z * 0.373)
  const western = max(0, -x - 53 + crease * 1.15)
  const front = max(0, z - shore + crease)
  const back = max(0, -z - 47 + 0.088 * x + sin(x * 0.218))
  const d = Math.hypot(front, western * 1.16, back)
  const fissure =
    0.5 * sin(x * 0.39 + d * 0.42) + 0.29 * sin(z * 0.871 - x * 0.713) + 0.156 * sin(x * 1.61 + z * 0.51)
  const ribs =
    1.18 * sin(d * 0.68 + x * 0.146) +
    0.64 * cos(x * 0.591 - d * 0.716) +
    0.27 * sin(z * 0.94 + x * 0.212)
  const skirt =
    -2.27 - 1.105 * d - 5.72 * ease(d, 2.71, 7.9) - 4.67 * ease(d, 16.27, 21.8) + ribs + fissure
  const ravine = 1 - ease(abs(z - 5), 11, 26)
  const cut = ease(-x, 55.6, 66.5) * ravine * 37.3
  const channel = ease(x, -16, -5) * 38.3 * ease(z, 18, 27)
  // Where the shelf reaches behind the foundation, the rock must stay under
  // the dungeon floor. In the open it forms a shoulder against the outer wall.
  const outside = Math.hypot(max(0, -x - 54), max(0, z - 24))
  return (
    min(skirt - cut - channel, -7.93 + 7.4 * ease(outside, 0, 2.21), -0.52) -
    39 * ease(x, 0, 7) -
    40 * ease(-z, 61, 83)
  )
}
export function westBank() {
  group('cliffs')
  const nx = 211,
    nz = 262
  const land = new T.PlaneGeometry(1, 1, nx, nz),
    p = land.attributes.position
  for (let j = 0; j <= nz; j++)
    for (let i = 0; i <= nx; i++) {
      const x = -86 + (93 * i) / nx,
        z = -84 + (146 * j) / nz
      p.setXYZ(j * (nx + 1) + i, x, height(x, z), z)
    }
  land.computeVertexNormals()
  add(land, bedrock(), 0, 0, 0)
  {
    let seed = 643
    const rand = () => (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296
    for (let j = 0; j < 197; j++) {
      const x = -59 + 43 * rand(),
        z = 29.55 + 18.72 * rand()
      const y = height(x, z)
      if (y < -28.19 || abs(height(x, z - 0.57) - height(x, z + 0.57)) > 1.98) continue
      const h = 2.81 + rand() * 4.94
      forestTree(x, y - 0.47, z, h, j + 110, j % 7 === 0 ? 1 : j % 4 === 0 ? 0 : 2)
    }
  }
  group('done')
}
