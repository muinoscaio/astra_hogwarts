import assert from 'node:assert/strict'
import {
  BoxGeometry,
  TorusGeometry,
  CylinderGeometry,
  Vector3,
  Mesh,
  Group,
  MeshBasicMaterial,
} from 'three'
import { buildAirspace, clearPath, safeDescent, freeMove, WATER } from './src/airspace.js'
import { rings } from './src/match.js'
function block(x, y, z, w, h, d) {
  const mesh = new Mesh(new BoxGeometry(w, h, d))
  mesh.position.set(x, y, z)
  mesh.userData.area = 'bridge'
  return mesh
}
function move(start, velocity, t) {
  const p = new Vector3(...start)
  freeMove(p, new Vector3(...velocity), t)
  return p
}
const deck = block(0, 0, 65, 9, 0.5, 40)
const floor = block(0, -19.15, 65, 6, 0.3, 12)
const pillar = block(1, -16, 70, 0.25, 32, 0.35)
const roof = block(0, 16, 65, 12, 0.1, 14)
const pole = block(0, 26, 65, 0.07, 20, 0.07)
const opening = block(62, 8, 55, 16, 0.05, 16)
buildAirspace([deck, floor, pillar, roof, pole, opening])
assert(move([-12, -14, 65], [46, 0, 0], 0.55).x > 13, 'cannot cross below bridge')
assert(move([-12, -14, 70], [46, 0, 0], 0.55).x < 0.9, 'tunnelled through pier')
assert(move([-12, 7, 65], [46, 0, 0], 0.55).x > 13, 'blocked between bridge and roof')
assert(move([3, 7, 65], [0, 42, 0], 0.46).y < 14.1, 'went through ceiling')
assert(move([3, 27, 65], [0, -40, 0], 0.46).y > 15, 'fell through roof')
assert(move([3, -12, 65], [0, 38, 0], 0.46).y < -2, 'passed through bridge from below')
assert(move([0, -6, 65], [0, -46, 0], 0.75).y > -19.29)
assert(move([-5, 22, 65], [46, 0, 0], 0.24).x < -0.2, 'missed narrow vertical obstacle')
assert(move([-5, 22, 65.39], [46, 0, 0], 0.24).x > 5, 'blocked next to a pole')
assert(move([200, 130, 300], [0, 42, 0], 1).y > 170)
assert(move([145, 185, 266], [40, 0, 28], 1).z > 290)
assert(move([36, -23, 84], [0, -44, 0], 0.6).y === WATER)
assert(safeDescent(62, 55, 4, 0))
assert(!safeDescent(62, 55, 14, 0))
assert(!safeDescent(62, 55, 14, null))
assert(clearPath(new Vector3(6, -20, 66), new Vector3(6, -4, 66)))
const hoopData = []
for (const center of rings.flat()) {
  const ring = new Mesh(new TorusGeometry(1.58, 0.119, 10, 64))
  ring.position.copy(center)
  const support = new Mesh(new CylinderGeometry(0.119, 0.176, center.y - 1.49, 16))
  support.position.set(center.x, (center.y - 1.49) / 2, center.z)
  hoopData.push(ring, support)
}
buildAirspace(hoopData)
for (const hoop of rings.flat()) {
  const x = hoop.x,
    z = hoop.z,
    y = hoop.y - 1.69
  assert(move([x, y, z + 4], [0, 0, -46], 0.18).z < z)
  assert(move([x + 1.58, y, z + 4], [0, 0, -46], 0.18).z > z)
  assert(move([x, 2, z + 4], [0, 0, -46], 0.18).z > z)
}
// Motion must follow the actual transform, not the initial pose.
const parent = new Group(),
  panel = block(0, 1, 0, 5, 4, 0.125)
parent.add(panel)
parent.position.set(-24, 3.5, -30)
panel.userData.area = 'moving'
buildAirspace([panel])
assert(move([-24, 3.5, -28], [0, 0, -46], 0.11).z > -30)
parent.position.x += 8
assert(move([-24, 3.5, -28], [0, 0, -46], 0.11).z < -30)
const foliage = block(5, 4, 77, 4, 9, 0.1)
foliage.material = new MeshBasicMaterial({ alphaTest: 0.45 })
buildAirspace([foliage])
assert(move([5, 2, 80], [0, 0, -46], 0.18).z < 77)
console.log(
  '3D free flight passed for open space, bridge spans, ceilings, slender posts, water, landing, hoops and moving geometry.',
)
