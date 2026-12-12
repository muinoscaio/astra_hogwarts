import { T, PI, scene, frames, batches, blockers, visibleAreas, group, blockAt } from './world.js'

// Build the same gilded, round-backed volumes as the library. Both banks face
// the central rug, with a low bookcase under each painting and gaps for the ribs.
export function conjuredStacks(x, y, z, shelf, castTime) {
  group('need')
  const start = batches.length
  const cases = [
    [-4.91, 2.82, 3.41],
    [-1.03, 2.95, 3.41],
    [1.68, 1.72, 1.385],
    [4.91, 2.82, 3.41],
  ]
  // Keep the spell independent of the seed used to distribute outdoor scenery.
  let seed = 1243
  const random = () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296)
  for (const side of [-1, 1]) {
    for (const [u, w, h] of cases)
      shelf(x - side * u, 0, z + side * 3.42, side > 0 ? PI : 0, w, h, { random, fixed: false })
  }
  // Replace the static shelf colliders with two banks that follow the spell.
  // The carved pillars fill the narrow gaps between cases.
  const first = blockers.length
  for (const side of [-1, 1]) blockAt(x, z + side * 3.42, 12.92, 0.96, y, 0)
  const banks = blockers.slice(first)

  group('need')
  const root = new T.Group()
  root.position.y = y
  root.userData.region = 'need'
  root.visible = false
  for (const mesh of batches.splice(start)) root.add(mesh)
  scene.add(root)

  frames.push(function studyShelves(t) {
    const cast = castTime()
    root.visible = cast != null && visibleAreas.has('need')
    if (root.visible) root.scale.y = Math.max(0.001, T.MathUtils.smoothstep(t - cast, 0, 1.1))
    for (const bank of banks) bank.top = cast == null ? bank.y : y + 3.6
  })
}
