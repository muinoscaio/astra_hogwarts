import assert from 'node:assert/strict'
import { BoxGeometry, Vector3 } from 'three'
import {
  buildAirspace,
  clearHeight,
  flightFloor,
  safeDescent,
  freeMove,
  outside,
} from './src/airspace.js'
import { rings } from './src/match.js'

function box(area, x, y, z, width, height, depth) {
  return {
    userData: { area },
    material: {},
    geometry: new BoxGeometry(width, height, depth).translate(x, y, z),
  }
}

buildAirspace([
  box('castle', 14, 18, -10, 12, 2, 7),
  box('castle', 13, 26, -10, 0.48, 16, 0.48),
  box('castle', 0, 15, 22, 9, 7, 7),
  box('pitch', 43, 9, 173, 5, 6, 8),
  box('landscape', -82, 12, 161, 8, 7, 8),
  box('moving', 0, 55, 56, 6, 6, 6),
])

assert(clearHeight(14, -10) > 19)
assert(clearHeight(13, -10) > 34)
assert(clearHeight(-82, 161) > 15.5)
assert.equal(clearHeight(0, 56), 0)
assert(!outside({ x: -21, y: 3.5, z: -11 }))
assert(!outside({ x: 43, y: 9, z: 173 }))
assert(!outside({ x: -28, y: 18, z: 121 }))
assert(outside({ x: 0, y: 0, z: 86 }))

// Even at boost speed and the longest render interval, the broom reaches
// the obstacle without popping up onto the roof.
const rider = new Vector3(13, 25, -15)
freeMove(rider, new Vector3(0, 0, 46), 0.18)
assert(rider.z < -10 && rider.z > -11.5)
assert.equal(rider.y, 25)
freeMove(rider, new Vector3(0, 25, 0), 0.5)
freeMove(rider, new Vector3(0, 0, 46), 0.18)
assert(rider.z > -10)

assert.equal(flightFloor(0, 22, 1), 0)
assert(flightFloor(0, 22, 20) > 18)
assert(safeDescent(0, 22, 1, 0))
assert(!safeDescent(0, 22, 20, 0))
assert(!safeDescent(80, 130, 20, 0))
assert(safeDescent(80, 130, 4, 0))
const gate = new Vector3(0, 1, 26)
freeMove(gate, new Vector3(0, 0, -46), 0.18)
assert(gate.z < 18 && gate.y === 1)
gate.set(0, 1, 22)
freeMove(gate, new Vector3(0, 40, 0), 0.18)
assert(gate.y > 2 && gate.y < 3)
const stadium = new Vector3(39, 1, 173)
freeMove(stadium, new Vector3(46, 0, 0), 0.18)
assert(stadium.x > 47 && stadium.y === 1)

for (const hoop of rings.flat()) {
  const centre = hoop.clone().add(new Vector3(0, -1.69, 4))
  const rim = centre.clone().add(new Vector3(1.58, 0, 0))
  const pole = centre.clone().setY(2)
  for (const p of [centre, rim, pole]) freeMove(p, new Vector3(0, 0, -46), 0.18)
  assert(centre.z < hoop.z)
  assert(rim.z > hoop.z)
  assert(pole.z > hoop.z)
}

for (const [start, velocity] of [
  [
    [0, 0.7, -1],
    [0, 0, -46],
  ],
  [
    [7, 0.7, 5],
    [46, 0, 0],
  ],
  [
    [-7, 0.7, 5],
    [-46, 0, 0],
  ],
]) {
  const rider = new Vector3(...start)
  let entries = 0
  freeMove(rider, new Vector3(...velocity), 0.18, () => {
    entries++
    return true
  })
  assert.equal(entries, 1)
}
console.log(
  'Flight checks passed for rooftops, tree crowns, gate clearances, hoops and all three courtyard entrances.',
)
