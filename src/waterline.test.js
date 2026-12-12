import { test } from 'node:test'
import assert from 'node:assert/strict'
import { BoxGeometry } from 'three'
import { waterline } from './waterline.js'

const pier = (x, y) => ({
  geometry: new BoxGeometry(2, 6, 2).translate(x, y, 2),
  material: {},
  userData: { area: 'bridge' },
})

test('waterline traces piers and leaves clear water under the span', () => {
  const map = waterline([pier(-5, -32), pier(5, -32), pier(0, -28)], -32, 64, 16, 2)
  const at = (x) => map[32 * 64 + 32 + x * 4]
  assert.equal(at(-4), 0)
  assert.equal(at(4), 0)
  assert.equal(at(0), 80)
  assert.equal(at(3), 20)
})

test('open water and meshes outside the lake remain deep', () => {
  const block = pier(0, -32)
  block.userData.area = 'archive'
  assert.ok(waterline([block, pier(3, -38)], -32, 64, 16, 2).every((d) => d === 255))
})
