import { T, PI, add, cyl, canvas, art } from './world.js'
import { stairSurface } from './lake-route.js'

const { cos, sin, abs } = Math
const tau = PI * 2

// Low rounded outcrops aligned to the strata, with no pointed peaks.
function outcrop(phase) {
  const shape = new T.SphereGeometry(1, 14, 8)
  const p = shape.attributes.position
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i),
      y = p.getY(i),
      z = p.getZ(i)
    const r = 1 + 0.083 * sin(4 * x + 3 * z + phase) + 0.062 * cos(6 * y - z * 3)
    p.setXYZ(i, r * x + 0.08 * y, y * (1.14 - 0.22 * y * y) + x * 0.116, z * r)
  }
  shape.computeVertexNormals()
  return shape
}

// Each card is just one sweeping bough. They radiate and droop at different
// heights, retaining their volume when seen from the broom or from the lake.
function branchTexture(random, shrub) {
  const leaves = art(
    canvas(256, 384, (c) => {
      c.lineCap = 'round'
      const line = (x, y, u, v, w, color) => {
        c.strokeStyle = color
        c.lineWidth = w
        c.beginPath()
        c.moveTo(x, y)
        c.lineTo(u, v)
        c.stroke()
      }
      line(128, 383, 128, 27, 6, '#322e22')
      for (let j = 0; j < 56; j++) {
        const t = j / 56,
          side = j % 2 ? 1 : -1
        const x = 128 + side * (34 + 81 * sin(t * PI)) * (0.39 + 0.61 * random())
        const y = 377 - 315 * t
        const v = y - 29 - 42 * random()
        line(128, y, x, v, 2.7, '#3a3928')
        for (let k = 0; k < 28; k++) {
          const q = 0.09 + 0.91 * random()
          const xx = 128 + (x - 128) * q,
            yy = y + (v - y) * q
          const light = (t + q) * 0.5 + random() * 0.56
          const u = xx + side * (random() - 0.27) * 30,
            dy = yy - random() * 34
          const color = shrub
            ? light > 0.98
              ? '#b3a866'
              : light > 0.67
                ? '#7a8c41'
                : '#425329'
            : light > 0.98
              ? '#688260'
              : light > 0.67
                ? '#465c42'
                : '#243c2f'
          line(xx, yy, u, dy, shrub ? 5.5 : 2.65, color)
          if (shrub) {
            c.fillStyle = color
            c.beginPath()
            c.ellipse(u, dy, 4.8, 8.9, side * 0.71, 0, tau)
            c.fill()
          }
        }
      }
    }),
    true,
  )
  leaves.alphaTest = 0.31
  leaves.emissive.set(shrub ? 0x040603 : 0x020405)
  return leaves
}
function bough(shrub) {
  const g = new T.PlaneGeometry(1, 1, 2, 2)
  const p = g.attributes.position
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i),
      t = p.getY(i) + 0.5
    const arch = shrub ? t * (1 - 0.5 * t) : t * (1.45 * t - 1.31)
    p.setXYZ(i, x, arch - abs(x) * 0.37, t)
  }
  g.computeVertexNormals()
  return g
}

export function plantBank(shelf, material) {
  let state = 324585
  const random = () => (state = (Math.imul(state, 1664525) + 1013904223) >>> 0) / 4294967296
  const rocks = [outcrop(0), outcrop(2.14), outcrop(4.35)]
  const fir = bough(false),
    heath = bough(true)
  const needles = branchTexture(random, false),
    leaves = branchTexture(random, true)
  const p = shelf.attributes.position,
    n = shelf.attributes.normal
  const forest = []
  // Use actual mesh vertices as roots. There is no second height function
  // that can drift from the geometry or leave the trunk hanging over air.
  for (let j = 0; j < 4600; j++) {
    const k = Math.floor(random() * p.count)
    const x = p.getX(k),
      y = p.getY(k),
      z = p.getZ(k)
    if (x < 7 || z < 24 || y < -31.7 || n.getY(k) < 0.26 || x > 108) continue
    if (x > 29.35 && x < 57.2 && z > 30) continue
    if (stairSurface(x, z, 3.13) !== null) continue
    const grove = sin(0.3 * x + z * 0.4) + cos(x * 0.67 - z * 0.27)
    if (j < 470 && y < -2.7) {
      const span = 0.34 + random() * 1.24
      add(
        rocks[j % 3],
        material,
        x,
        y - 0.162 * span,
        z,
        1.34 * span,
        0.66 * span,
        0.824 * span,
        0.34 * random(),
        0.674 + 0.432 * random(),
        -0.179,
        0.19 * sin(x),
      )
      continue
    }
    if (y < -28.5 || z < 26.96 || n.getY(k) < 0.34) continue
    if (j < 1450 && x > 58.31 && grove > -0.432 && z > 27.6 && forest.length < 86) {
      const h = 2.04 + random() * 3.95 + grove * 0.41
      if (forest.some((f) => (f.x - x) ** 2 + (f.z - z) ** 2 < ((f.h + h) * 0.226) ** 2)) continue
      forest.push({ x, z, h })
      cyl(0x49382b, x, y + h * 0.417, z, h * 0.022, h * 1.09, 0.013, 7)
      const turn = random() * tau
      for (let i = 0; i < 36; i++) {
        const t = i / 36
        const r = h * (0.307 - 0.223 * t) * (0.72 + 0.52 * random())
        add(
          fir,
          needles,
          x,
          y + h * (0.198 + t * 0.786),
          z,
          r * 1.08,
          r,
          r,
          turn + 2.398 * i,
          0.76 + random() * 0.47,
          -t * 0.395,
          random() * 0.291 - 0.146,
        )
      }
    } else if (j > 1450 && grove > 0.34 && random() < 0.297) {
      const r = 0.282 + random() * 0.673
      const a = random() * tau
      for (let i = 0; i < 5; i++) {
        add(
          heath,
          leaves,
          x,
          y - 0.076,
          z,
          r * 1.17,
          r,
          r,
          a + i * 2.394,
          0.734 + 0.624 * random(),
          -0.42 * random(),
          0.16,
        )
      }
    }
  }
}
