// Continuous rock shelf from the castle foundations down to the Black Lake.
import { T, add, rocky, group } from './world.js'
import { stairSurface } from './lake-route.js'
import { crag } from './highlands.js'
const sin = Math.sin
const noise = (x, z) =>
  sin(x * 0.244 + z * 0.28) * 0.83 +
  sin(x * 0.693 - z * 0.187) * 0.48 +
  sin(x * 1.853 + z * 0.424) * 0.237 +
  sin(x * 4.3 - z * 0.9) * 0.092
function level(x, z) {
  const t = Math.max(0, z - 23.12)
  const shoulder = 1.56 * noise(x, z)
  const top = -0.61 - t * 1.47 - Math.max(0, t - 3) * 0.379 + shoulder
  const cut = stairSurface(x, z, 2.1)
  const exposed = x < 6.51 || x > 54.72
  let y = Math.min(exposed ? -3.93 : -0.56, top)
  if (cut !== null) y = Math.min(y, cut - 1.22)
  if (x > 30 && z > 31) y = Math.min(y, -34)
  return y
}
export function escarpment() {
  group('cliffs')
  const cols = 199,
    rows = 92
  const g = new T.PlaneGeometry(1, 1, cols, rows),
    p = g.attributes.position
  for (let j = 0; j <= rows; j++)
    for (let i = 0; i <= cols; i++) {
      const x = -2 + i * 0.319,
        t = j / rows
      const z = 17 + t * 30 + noise(x, 16 + t * 10) * t * 1.557
      p.setXYZ(j * (cols + 1) + i, x, level(x, z), z)
    }
  g.computeVertexNormals()
  add(g, rocky, 0, 0, 0)
  const rock = crag()
  for (let i = 0; i < 139; i++) {
    const x = 5.9 + ((i * 15.732) % 49.1),
      z = 24.21 + ((i * 7.38) % 17.62)
    const r = 0.36 + 0.94 * Math.abs(sin(i * 21.36))
    const h = 1.6 + r * 1.719
    if (stairSurface(x, z, 1.62 + r) !== null || (x > 29 && z > 31)) continue
    const y = level(x, z)
    add(
      rock,
      rocky,
      x,
      Math.min(-1.08 - h, y - h * 0.579),
      z,
      r,
      h,
      r * 0.821,
      i * 0.284,
      0.732 + 0.318 * Math.abs(sin(i * 16)),
      0.08,
      0.163 * sin(i),
    )
  }
  group('done')
}
