import { test } from 'node:test'
import assert from 'node:assert/strict'
import { corridorPortrait, galleryLayout } from './portrait-layout.js'

test('each wing has 30 unique paintings, with no repetition across a floor', () => {
  const wings = new Map([[-1, new Set()], [1, new Set()]])
  for (const level of [-1, 0, 1]) {
    const floor = new Set()
    for (const [wing, ids] of wings) {
      for (let bay = 0; bay < 5; bay++) {
        for (const edge of [-1, 1]) {
          const id = corridorPortrait(wing, level, bay, edge)
          assert(id >= 0 && id < 32)
          ids.add(id)
          floor.add(id)
        }
      }
    }
    assert.equal(floor.size, 20)
  }
  for (const ids of wings.values()) assert.equal(ids.size, 30)
})

test('gallery portraits stay distinct around corners and on adjacent landings', () => {
  const select = galleryLayout()
  const placed = []
  for (let floor = 0; floor < 9; floor++) {
    for (let side = 0; side < 4; side++) {
      const angle = (side * Math.PI) / 2
      const wall = new Set()
      for (let bay = -4; bay <= 4; bay++) {
        const x = -29 + 2.52 * bay * Math.cos(angle) - 11.66 * Math.sin(angle)
        const z = -26 - 2.52 * bay * Math.sin(angle) - 11.66 * Math.cos(angle)
        const y = 3.5 * (floor - 1) + 1.71
        const id = select(x, y, z)
        assert(!wall.has(id))
        wall.add(id)
        for (const p of placed) {
          if (p.id === id) assert(Math.hypot(x - p.x, y - p.y, z - p.z) > 9)
        }
        placed.push({ x, y, z, id })
      }
    }
  }
})
