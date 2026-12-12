import { Vector3, Raycaster } from 'three'
import { stairRuns, station, quay, pierXs } from './src/lake-route.js'
import { station as bridgeStation } from './src/trestle.js'

// The player collision map alone cannot catch a stray wall, rail or a rock
// passing through the camera. Check the real triangles on every flight too.
export function inspectWaterfront(batches, walk) {
  const issues = []
  const surfaces = batches.filter(
    (m) =>
      ['cliffs', 'lakeshore', 'castle', 'bridge', 'gate', 'wing1', 'eastern'].includes(
        m.userData.area,
      ) && !m.material.transparent,
  )
  const west = batches.filter((m) => m.userData.area === 'western' && !m.material.transparent)
  function ray(a, b, mesh = surfaces) {
    const p = new Vector3(...a),
      v = new Vector3(...b).sub(p),
      far = v.length()
    return new Raycaster(p, v.normalize(), 0, far).intersectObjects(mesh, false)[0]
  }
  function clear(a, b) {
    const hit = ray(a, b)
    if (hit) issues.push(['obstruction', hit.object.userData.area, hit.point.toArray()])
  }
  for (const run of stairRuns)
    for (const offset of [-0.95, 0, 0.95]) {
      const marks = [0, run.start, run.end, run.len].map((t) => station(run, t, offset))
      for (const height of [0.58, 1.68, 2.54]) {
        const path = marks.map((p) => [p.x, p.y + height, p.z])
        for (let i = 0; i < 3; i++) clear(path[i], path[i + 1])
      }
      let y = run.a.y
      for (let t = 0; t <= run.len; t += 0.077) {
        const p = station(run, t, offset)
        y = walk(p.x, p.z, y)
        if (y == null || Math.abs(y - p.y) > 0.01) {
          issues.push(['blocked step', p])
          break
        }
      }
    }
  for (const z of [44, 44.66, 45.36])
    for (const h of [0.63, 1.69, 2.56]) clear([29.15, quay + h, z], [54, quay + h, z])
  for (const x of pierXs) clear([x, quay + 1.66, 44.68], [x, quay + 1.66, 50.45])
  // Each timber bent reaches masonry above the water, which continues down to rock.
  for (const i of [0, 3, 6]) {
    const x = bridgeStation(i)
    for (const h of [-8.27, -18, -27, -33.5]) {
      if (!ray([x - 3.18, h, 5], [x + 3.18, h, 5], west)) issues.push(['missing pier', i, h])
    }
    for (const z of [2.564, 7.436]) {
      if (!ray([x - 1.25, -3.5, z], [x + 1.25, -3.5, z], west)) issues.push(['missing post', i, z])
    }
  }
  for (const x of [33.84, 38.42, 43, 47.58, 52.16]) {
    for (const h of [0.65, 1.69, 2.75]) {
      clear([x, quay + h, 44.92], [x, quay + h, 38.48])
      clear([32.62, quay + h, 39.89], [53.39, quay + h, 39.89])
    }
    for (let z = 44.92; z > 38.44; z -= 0.08) {
      if (walk(x, z, quay) !== quay) issues.push(['boat slip', x, z])
    }
  }
  return issues
}
