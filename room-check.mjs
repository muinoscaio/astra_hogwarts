import { Box3, Vector3, Triangle } from 'three'
import { flightRegion, flightShows } from './src/airspace.js'
import { batches } from './src/world.js'

// Check occupied room volumes, including spaces outside normal walking
// paths. The original interpenetration was behind a row of bookshelves.
export function inspectRooms() {
  const areas = new Set(batches.map((m) => m.userData.area))
  const outer = batches.filter(
    (m) => !m.material.transparent && !['wing1', 'wing-1', 'moving'].includes(m.userData.area),
  )
  const tri = new Triangle()
  const intrusions = []
  let rooms = 0
  for (const room of areas) {
    if (!room.startsWith('room:')) continue
    const [, x, y, z] = room.split(':').map(Number)
    if (Math.abs(x) > 54 || ![-7, 0, 7].includes(y)) continue
    rooms++
    const dx = z < 0 ? 6.5 : 5.92
    const inside = new Box3(
      new Vector3(x - dx, y + 0.12, z - 7.51),
      new Vector3(x + dx, y + 6.5, z + 7.51),
    )
    const zone = flightRegion(x, y + 0.2, z)
    for (const mesh of outer) {
      const area = mesh.userData.area
      if (area === room || !flightShows(area, zone, x, y + 0.2, z)) continue
      const g = mesh.geometry
      if (!g.boundingBox) g.computeBoundingBox()
      if (!g.boundingBox.intersectsBox(inside)) continue
      const pos = g.attributes.position,
        idx = g.index.array
      for (let j = 0; j < idx.length; j += 3) {
        tri.setFromAttributeAndIndices(pos, idx[j], idx[j + 1], idx[j + 2])
        if (inside.intersectsTriangle(tri)) {
          intrusions.push([room, area])
          break
        }
      }
    }
  }
  return { rooms, intrusions }
}
