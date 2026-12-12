import { T, PI, canvas, art, panel, add, rocky, group, wall, cyl, roof, trim, box } from './world.js'
import { windowAt } from './art.js'
import { spire } from './airspace.js'

// Fine branches at silhouette scale, drawn once and crossed over the ridge.
// Independent seed keeps changes to the forest from moving objects in the rooms.
let seed = 419
const rand = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
function fir() {
  const m = art(
    canvas(384, 768, (c) => {
      c.lineCap = 'round'
      function twig(x, y, dx, dy, thick, d) {
        const x2 = x + dx,
          y2 = y + dy
        c.strokeStyle = d === 2 ? '#2c3028' : d === 1 ? '#2a4234' : '#3c5947'
        c.lineWidth = thick
        c.beginPath()
        c.moveTo(x, y)
        c.quadraticCurveTo(x + dx * 0.53, y + dy * 0.87 + Math.abs(dx) * 0.14, x2, y2)
        c.stroke()
        if (d === 0) return
        for (let i = 0; i < 7; i++) {
          const t = i / 7,
            k = (0.15 + 0.31 * rand()) * (1.18 - t * 0.7),
            dl = Math.hypot(dx, dy) * k
          const a = rand() * 0.88 - 0.57 + (dx > 0 ? -0.67 : -2.47)
          twig(
            x + dx * t,
            y + dy * t + Math.sin(t * PI) * Math.abs(dx) * 0.079,
            Math.cos(a) * dl,
            Math.sin(a) * dl,
            thick * 0.68,
            d - 1,
          )
        }
      }
      c.fillStyle = '#211d19'
      c.beginPath()
      c.moveTo(186, 768)
      c.lineTo(192, 31)
      c.lineTo(198, 768)
      c.fill()
      for (let i = 0; i < 113; i++) {
        const t = i / 113
        const s = i % 2 ? 1 : -1
        const l =
          (6 + 127 * Math.pow(t, 0.68)) * (0.325 + 0.78 * rand()) * (0.91 + 0.11 * Math.sin(t * 46))
        twig(192, 45 + 636 * t + rand() * 5, l * s, -2 + l * (rand() * 0.48 - 0.05), 2 + 3 * t, 2)
      }
    }),
    true,
  )
  m.alphaTest = 0.34
  m.emissive.set(0x020405)
  return m
}
export function shore() {
  group('cliffs')
  const trees = [fir(), fir(), fir()]
  const rows = 32,
    cols = 164
  const land = new T.PlaneGeometry(1, 1, cols, rows)
  const pos = land.attributes.position
  const sin = Math.sin
  for (let j = 0; j <= rows; j++) {
    const v = j / rows
    for (let i = 0; i <= cols; i++) {
      const x = 53 + i * 0.38
      const bank = sin(x * 0.19) * 2.41 + sin(x * 1.07) * 0.87 + sin(x * 3) * 0.23
      const z = 17 + 36 * v + bank * (v + 0.22) + v * 1.52 * sin(x * 0.716 + v * 11)
      const y =
        -3.96 -
        31.8 * Math.pow(v, 1.37) +
        sin(x * 0.31 + v * 3) * 2.1 +
        sin(x * 0.956 + v * 6) * 0.913 +
        sin(x * 1.62 + v * 9) * 0.29 +
        rand() * 0.54
      const id = j * (cols + 1) + i
      pos.setXYZ(id, x, x < 57 && z >= 31 ? Math.min(-33.85, y) : y, z)
      if (j < 6 || j > 24 || (i + j) % 3 || rand() > 0.116 || x < 56.8) continue
      const h = 4.2 + 6.88 * rand(),
        a = rand() * PI
      for (let s = 0; s < 2; s++)
        panel(trees[i % 3], x, y + h * 0.427, z, h * 0.82, h, a + PI * s * 0.5, 0.46 + rand() * 0.36)
    }
  }
  land.computeVertexNormals()
  add(land, rocky, 0, 0, 0)
  group('castle')
  const x = 85.47,
    z = 22.79,
    r = 3.04
  spire(x, z, r, 15, 9.15)
  cyl(wall, x, -3.24, z, r, 36.48, r, 36)
  cyl(roof, x, 19.59, z, 3.67, 9.17, 0.04, 36)
  for (const y of [-1.46, 4.16, 9, 14.29, 14.72]) cyl(trim, x, y, z, r + 0.06, 0.34, r + 0.28, 36)
  for (let j = 0; j < 9; j++) {
    const a = (j * 2 * PI) / 9,
      X = x + r * Math.sin(a),
      Z = z + r * Math.cos(a)
    for (let k = 0; k < 2; k++) windowAt(X, 6.65 + 4.81 * k, Z, 0.91, 2.58, a, (j + k) % 2, false)
    box(trim, X, 14.09, Z, 0.42, 1.63, 0.431, a)
  }
  group('done')
}
