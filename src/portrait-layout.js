// One pass through a wing uses thirty different paintings. Offset the other
// wing by half a collection, so opposite corridors on a floor never match.
const order = [
  8, 10, 26, 20, 12, 15, 25, 11, 7, 16, 28, 4, 27, 6, 31, 17,
  3, 22, 24, 19, 5, 13, 29, 0, 2, 18, 9, 21, 14, 1, 30, 23,
]

export function corridorPortrait(wing, level, bay, edge) {
  const slot = (level + 1) * 10 + bay * 2 + (edge > 0 ? 1 : 0)
  return order[(slot + (wing > 0 ? 16 : 0)) % order.length]
}

// Each landing has more frames than original paintings. Allocate by physical
// separation, across corners and floors as well as along a single wall.
export function galleryLayout() {
  const placed = []
  for (let j = 0; j < 5; j++) {
    for (const side of [-1, 1]) {
      placed.push({ x: -43.6 - 4.48 * j, y: 15.69, z: -26 + side * 1.426, id: j + (side > 0 ? 0 : 5) })
    }
  }
  // Keep the Gryffindor door portrait and both study portraits distinct
  // from those at the seventh-floor exit.
  placed.push(
    { x: -29, y: 26.42, z: -45.3, id: 3 },
    { x: -17.64, y: 27.45, z: -45.84, id: 4 },
    { x: -21.64, y: 27.45, z: -38.16, id: 6 },
  )
  const nearest = new Float64Array(order.length)
  return (x, y, z) => {
    nearest.fill(Infinity)
    for (const p of placed) {
      const d = (x - p.x) ** 2 + (y - p.y) ** 2 + (z - p.z) ** 2
      const sameWall = (Math.abs(x - p.x) < 0.001 || Math.abs(z - p.z) < 0.001) && Math.abs(p.y - y) < 1.8
      nearest[p.id] = sameWall ? -1 : Math.min(nearest[p.id], d)
    }
    let id = order[0]
    for (const candidate of order) if (nearest[candidate] > nearest[id]) id = candidate
    placed.push({ x, y, z, id })
    return id
  }
}
