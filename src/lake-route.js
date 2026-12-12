// One centreline drives the masonry, movement, map and terrain cuts.
export const quay = -31.274
export const stairNodes = [
  [9.25, 22.36, 0],
  [9.25, 31.85, 20],
  [27.42, 31.85, 67],
  [27.42, 38.57, 75],
  [11.65, 40.15, 114],
  [11.65, 48.88, 129],
  [29.12, 44.68, 176],
].map(([x, z, n]) => ({ x, z, n, y: (n * quay) / 176 }))
export const pierXs = [36.14, 49.86]
export const stairRuns = stairNodes.slice(1).map((b, i) => {
  const a = stairNodes[i],
    dx = b.x - a.x,
    dz = b.z - a.z,
    len = Math.hypot(dx, dz)
  const start = i === 0 ? 1.61 : 2.335,
    end = len - 2.335
  return { a, b, dx: dx / len, dz: dz / len, len, start, end, steps: b.n - a.n }
})
export function station(run, t, lateral = 0) {
  const { a, b, dx, dz, start, end } = run
  return {
    x: a.x + t * dx - lateral * dz,
    z: a.z + t * dz + lateral * dx,
    y: a.y + (b.y - a.y) * Math.max(0, Math.min(1, (t - start) / (end - start))),
  }
}
export function stairSurface(x, z, margin = 0) {
  for (const r of stairRuns) {
    const u = x - r.a.x,
      v = z - r.a.z,
      t = u * r.dx + v * r.dz
    if (t >= 0 && t <= r.len && Math.abs(u * r.dz - v * r.dx) <= 1.25 + margin) return station(r, t).y
  }
  for (const p of stairNodes.slice(1)) if (Math.hypot(p.x - x, p.z - z) < 1.91 + margin) return p.y
  return null
}
export function onLakeside(x, z, y) {
  return (
    x > 6.7 && x < 55.6 && z > 20.9 && z < 51.9 && y <= 0.01 && (z > 24 || Math.abs(x - 9.25) < 1.25)
  )
}
export function lakeWalk(x, z, y) {
  if (!onLakeside(x, z, y)) return
  if (z < 22.37 && Math.abs(x - 9.25) < 1.25) return Math.abs(y) < 0.1 ? 0 : null
  let h = stairSurface(x, z)
  if (x >= 29 && x < 54.55 && z > 43.56 && z < 45.87) h = quay
  if (z >= 45.65 && z < 50.45 && pierXs.some((px) => Math.abs(x - px) < 0.46)) h = quay
  // Central aisle, service walk and all five slip arches.
  if (x > 32.41 && x < 53.55 && z > 38.114 && z <= 41.06) h = quay
  if (
    z >= 41 &&
    z < 43.8 &&
    Math.abs(x - 43) < 10.37 &&
    Math.abs(x - 43 - Math.round((x - 43) / 4.58) * 4.58) < 1.27
  )
    h = quay
  if (z > 35.11 && z < 38.74 && Math.abs(x - 43) < 1.341) h = quay
  if (h === null) return
  return Math.abs(y - h) < 0.119 ? h : null
}
export function alongLake(x, z, y) {
  if (!onLakeside(x, z, y)) return null
  return x > 29.42 ? 'Boathouse' : 'Boathouse Steps'
}
