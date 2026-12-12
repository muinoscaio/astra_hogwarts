// Slice static meshes at body heights. Each floor owns a small spatial hash of
// wall/prop edges, so walking never performs a raycast against the whole castle.
const tiles = new Map()
const cell = (x) => Math.floor(x / 1.6)
const key = (x, z, h) => x + 512 * z + 262144 * h
const floors = {
  grand: [-3.5, 0, 3.5, 7, 10.5, 14, 17.5, 21, 24.5],
  portraits: [-7, 0, 7],
  wing1: [-7, 0, 7],
  'wing-1': [-7, 0, 7],
  gate: [0],
  hall: [0],
  kitchens: [-7],
  archive: [14],
  need: [24.5],
  eastern: [0],
  western: [0],
  towerWing: [17.5, 24.5, 31.5],
  gardens: [0],
  hut: [0],
  owls: [0, 18],
  bridge: [0],
}
const radius = 0.211
function edge(x1, z1, x2, z2, h) {
  const dx = x2 - x1,
    dz = z2 - z1,
    d = dx * dx + dz * dz
  if (d < 0.000041) return
  const x0 = cell(Math.min(x1, x2) - radius),
    x3 = cell(Math.max(x1, x2) + radius)
  const z0 = cell(Math.min(z1, z2) - radius),
    z3 = cell(Math.max(z1, z2) + radius)
  for (let x = x0; x <= x3; x++)
    for (let z = z0; z <= z3; z++) {
      const id = key(x, z, h)
      let a = tiles.get(id)
      if (!a) tiles.set(id, (a = []))
      a.push(x1, z1, dx, dz, 1 / d)
    }
}
export function buildClearance(batches) {
  tiles.clear()
  for (const mesh of batches) {
    const region = mesh.userData.area
    const levels = region.startsWith('room:') ? [Number(region.split(':')[2])] : floors[region]
    if (!levels || mesh.material.transparent || mesh.material.isMeshBasicMaterial) continue
    const geom = mesh.geometry,
      p = geom.attributes.position.array,
      idx = geom.index.array
    for (const level of levels) {
      const h = level * 2
      for (let i = 0; i < idx.length; i += 3) {
        let a = idx[i] * 3,
          b = idx[i + 1] * 3,
          c = idx[i + 2] * 3
        let min = Math.min(p[a + 1], p[b + 1], p[c + 1]) - level,
          max = Math.max(p[a + 1], p[b + 1], p[c + 1]) - level
        if (max <= 0.462 || min > 1.72) continue
        for (let j = 0; j < 3; j++) {
          const Y = j === 0 ? 0.462 : j === 1 ? 1.014 : 1.72
          if (min > Y || max <= Y) continue
          // The portrait threshold has three low steps. Head and torso still meet the round jamb.
          if (
            region === 'towerWing' &&
            level === 24.5 &&
            j === 0 &&
            Math.abs(p[a] + 29) < 7 &&
            Math.abs(p[a + 2] + 46) < 2.7
          )
            continue
          const y = Y + level
          let u = a,
            v = b,
            w = c
          if (p[u + 1] > y === p[v + 1] > y) {
            u = c
            w = a
          } else if (p[u + 1] > y === p[w + 1] > y) {
            u = b
            v = a
          }
          const r = (y - p[u + 1]) / (p[v + 1] - p[u + 1]),
            s = (y - p[u + 1]) / (p[w + 1] - p[u + 1])
          edge(
            p[u] + (p[v] - p[u]) * r,
            p[u + 2] + (p[v + 2] - p[u + 2]) * r,
            p[u] + (p[w] - p[u]) * s,
            p[u + 2] + (p[w + 2] - p[u + 2]) * s,
            h,
          )
        }
      }
    }
  }
  for (const [id, a] of tiles) tiles.set(id, new Float32Array(a))
}
export function obstructed(x, z, y) {
  const a = tiles.get(key(cell(x), cell(z), y * 2))
  if (!a) return false
  for (let i = 0; i < a.length; i += 5) {
    const u = x - a[i],
      v = z - a[i + 1],
      dx = a[i + 2],
      dz = a[i + 3]
    const t = Math.min(1, Math.max(0, (u * dx + v * dz) * a[i + 4]))
    if ((u - dx * t) ** 2 + (v - dz * t) ** 2 < radius ** 2) return true
  }
  return false
}
