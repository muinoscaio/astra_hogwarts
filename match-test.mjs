import assert from 'node:assert/strict'
import { Mesh, CylinderGeometry, Vector3 as V } from 'three'
import { Match, aimRing, rings, confine, crosses } from './src/match.js'
import { freeMove, propel, buildAirspace } from './src/airspace.js'

for (const side of [0, 1]) {
  for (const hoop of rings[side]) {
    const start = hoop.clone().add(new V(0, 0, side ? -4 : 4)),
      end = hoop.clone().add(new V(0, 0, side ? 4 : -4))
    assert(crosses(start, end, side))
    assert(!crosses(start.clone().addScalar(2), end.clone().addScalar(2), side))
    assert.equal(aimRing(start, end.clone().sub(start).normalize(), side), hoop)
  }
}
function run(match, p, n) {
  for (let i = 0; i < n; i++) {
    if (match.resetView) {
      p.copy(match.players[0].pos)
      match.resetView = false
    }
    match.tick(1 / 60, p)
  }
}
const p = new V(),
  g = new Match()
run(g, p, 1)
g.act(new V(0, 0, -1))
run(g, p, 89)
assert.deepEqual(g.points, [10, 0])
assert.equal(g.stats.goals, 1)
const pass = new Match(2)
run(pass, p, 1)
pass.act(new V(), true)
assert.equal(pass.passer, 0)
run(pass, p, 22)
assert.equal(pass.owner, 1)
pass.players[3].pos.copy(p)
pass.give(3)
pass.cool = 0
pass.act(new V())
assert.equal(pass.stats.steals, 1)
assert.equal(pass.owner, 0)
const end = new Match()
end.clock = 89.95
run(end, p, 5)
assert(end.liveSnitch && !end.ended)
end.tick(1 / 60, end.snitch.clone())
assert(end.ended && end.capture === 0 && end.points[0] === 150)
const timeout = new Match()
timeout.clock = 119.99
run(timeout, p, 3)
assert(timeout.ended && timeout.capture === -1)
const rival = new Match()
run(rival, p, 60 * 170)
assert(rival.ended && rival.points[1] > 0)
assert.equal(confine(new V(500, 50, 173)).x, 111)
const player = { x: 0, y: 12, z: 80, pitch: 0, yaw: 0 },
  v = new V()
const tower = new Mesh(new CylinderGeometry(4, 4, 40, 48))
tower.position.set(0, 20, 64)
buildAirspace([tower])
for (let i = 0; i < 80; i++) {
  propel(v, 0.03, player, 1, 0, 0, true, false, false)
  freeMove(player, v, 0.03)
}
assert(player.z > 68 && player.z < 70)
for (let i = 0; i < 100; i++) {
  propel(v, 0.03, player, 0, 0, 1, true, false, false)
  freeMove(player, v, 0.03)
}
assert(player.y > 96)
console.log(
  'Hoops, aiming, scoring, passes, steals, Snitch, opponents, timer and collision checks passed.',
)
