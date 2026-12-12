// Coordinates are in metres. The north hoops are the player's target.
import { Vector3 as V, MathUtils } from 'three'
const clamp = MathUtils.clamp
export const cx = 79,
  cz = 173
export const rings = [0, 1].map((side) =>
  [11.99, 15.49, 9.74].map((h, i) => new V(cx + (i - 1) * 6, h, cz + (side ? 43 : -43))),
)
export const houses = ['Gryffindor', 'Slytherin', 'Ravenclaw', 'Hufflepuff']
export const tints = ['#db4b45', '#36bb88', '#629de8', '#f5bd43']
export const length = 120
const vec = (x, y, z) => new V(x, y, z)
const follow = (pos, target, d) =>
  pos.addScaledVector(target.clone().sub(pos), Math.min(1, d / Math.max(0.001, target.distanceTo(pos))))
export function confine(pos) {
  const r = Math.hypot((pos.x - cx) / 32, (pos.z - cz) / 53)
  if (r > 1) {
    pos.x = cx + (pos.x - cx) / r
    pos.z = cz + (pos.z - cz) / r
  }
  pos.y = clamp(pos.y, 2.1, 26)
  return pos
}
export function aimRing(origin, dir, side = 0) {
  let best = null,
    limit = 0.986
  for (const ring of rings[side]) {
    const diff = ring.clone().sub(origin)
    if (diff.length() > 58 || Math.abs(diff.z) < 0.4) continue
    const dot = diff.normalize().dot(dir)
    if (dot > limit) {
      limit = dot
      best = ring
    }
  }
  return best
}
export function crosses(a, b, team) {
  for (const ring of rings[team]) {
    if ((a.z - ring.z) * (b.z - ring.z) > 0 || b.z === a.z) continue
    const at = a.clone().lerp(b, (ring.z - a.z) / (b.z - a.z))
    if (at.distanceTo(ring) <= 1.42) return true
  }
  return false
}
export class Match {
  constructor(home = 0, event = () => {}) {
    this.teams = [home, (home + 1) % 4]
    this.event = event
    this.clock = 0
    this.points = [0, 0]
    this.ball = new V()
    this.velocity = new V()
    this.snitch = new V()
    this.liveSnitch = false
    this.bludgers = [new V(), new V()]
    this.stun = 0
    this.cool = 0
    this.ended = false
    this.stats = { goals: 0, steals: 0, passes: 0, shots: 0 }
    this.players = [0, 0, 0, 1, 1, 1].map((team, i) => ({
      team,
      pos: new V(),
      heading: team ? 0 : Math.PI,
      keeper: i % 3 === 2,
    }))
    this.reset(0)
    this.rest = 0
    this.round = 0
  }
  reset(side) {
    const coords = [
      [0, 15.49, 9],
      [-6, 14, 0],
      [0, 14, 39],
      [6, 14, -6],
      [-11, 10, -16],
      [0, 14, -39],
    ]
    this.players.forEach(({ pos }, i) => pos.set(cx + coords[i][0], coords[i][1], cz + coords[i][2]))
    this.give(side ? 3 : 0)
    this.resetView = true
    this.rest = 1.7
    this.stun = 0
  }
  give(id) {
    this.owner = id
    this.held = 0
    this.ball.copy(this.players[id].pos)
    this.velocity.set(0, 0, 0)
    this.free = 0
    this.passer = -1
  }
  end(capture = -1) {
    if (this.ended) return
    if (capture !== -1) this.points[capture] += 150
    this.ended = true
    this.capture = capture
    this.event('end')
  }
  throwAt(target, speed, pass = false) {
    const id = this.owner
    this.ball.copy(this.players[id].pos)
    this.velocity.subVectors(target, this.ball).normalize().multiplyScalar(speed)
    const duration = target.distanceTo(this.ball) / speed
    this.velocity.y += duration * 1.6
    this.owner = -1
    this.free = 0
    this.passer = id
    this.pass = pass
  }
  act(direction, pass = false) {
    if (this.ended || this.rest > 0 || this.cool > 0 || this.stun > 0) return
    const me = this.players[0].pos
    if (this.owner === 0) {
      this.cool = 0.36
      if (pass) {
        this.stats.passes++
        this.throwAt(this.players[1].pos, 48, true)
        this.event('Pass to your Chaser')
      } else {
        this.stats.shots++
        const selected = aimRing(me, direction)
        this.throwAt(selected || me.clone().addScaledVector(direction, 32), 41)
        this.event('shot')
      }
    } else if (this.owner < 0 || this.players[this.owner].team === 1) {
      if (this.ball.distanceTo(me) < 5.4) {
        this.give(0)
        this.cool = 0.42
        this.stats.steals++
        this.event('You won the Quaffle!')
      } else this.event('Get within 5 m of the Quaffle')
    } else if (this.owner === 1 || this.owner === 2) {
      this.throwAt(me, 54, true)
      this.event('Pass incoming')
    }
  }
  tick(dt, pos) {
    if (this.ended) return
    if (this.rest > 0) {
      this.rest = Math.max(0, this.rest - dt)
      return
    }
    this.clock += dt
    this.held += dt
    this.cool = Math.max(0, this.cool - dt)
    this.stun = Math.max(0, this.stun - dt)
    if (this.clock >= length) {
      this.end()
      return
    }
    const t = this.clock,
      P = this.players,
      me = P[0].pos
    me.copy(confine(pos))
    if (t >= 90) {
      if (!this.liveSnitch) {
        this.liveSnitch = true
        this.event('The Golden Snitch has appeared!')
      }
      const u = t - 90
      this.snitch.set(
        cx + 17 * Math.sin(u * 0.57 + 1.16),
        12 + 5 * Math.cos(u * 0.73),
        cz + 24 * Math.sin(u * 0.358 - 1.21),
      )
      if (me.distanceTo(this.snitch) < 3.05) {
        this.end(0)
        return
      }
      if (u > 9 && P[4].pos.distanceTo(this.snitch) < 1.85) {
        this.end(1)
        return
      }
    }
    for (let j = 0; j < 2; j++) {
      const b = this.bludgers[j]
      b.set(
        cx + 22 * Math.cos(t * 0.84 + j * 3.1),
        12 + 7 * Math.sin(t * 0.71 + 2 * j),
        cz + 29 * Math.sin(t * 0.68 + j * 3.5),
      )
      if (b.distanceTo(me) < 1.75 && this.stun === 0) {
        this.stun = 1.1
        this.event('Bludger hit! You slow down')
        if (this.owner === 0) this.throwAt(me.clone().add(vec(3, 2, 4)), 8)
      }
    }
    if (this.owner >= 0) this.ball.copy(P[this.owner].pos)
    const team = this.owner >= 0 ? P[this.owner].team : -1
    for (let i = 1; i < P.length; i++) {
      const player = P[i],
        p = player.pos,
        s = player.team ? -1 : 1
      let destination,
        speed = 10.5
      if (player.keeper) {
        destination = vec(
          cx + 6.25 * Math.sin(t * 1.37 + s),
          12.3 + 3.14 * Math.cos(t * 1.48 + s),
          cz + 39.3 * s,
        )
        speed = 9.1
      } else if (this.liveSnitch && t > 97 && i === 4 && this.owner !== 4) {
        destination = this.snitch
        speed = 9.4
      } else if (this.owner === i) {
        destination = vec(cx + 6 * Math.sin(t * 0.54 + i), 13 + 2.15 * Math.sin(t * 0.8), cz - s * 35)
        speed = 13.4
      } else if (team === -1 || team !== player.team) {
        destination = this.ball.clone()
        if (i === 4 && team === 0) destination.add(vec(4, 1, -7))
        speed = team < 0 ? 12.4 : 9.15
      } else
        destination = vec(
          cx + (i === 4 ? 13 : -13),
          12 + 3 * Math.cos(t * 0.7 + i),
          clamp(this.ball.z - 13 * s, cz - 32, cz + 32),
        )
      if (destination.distanceToSquared(p) > 0.2)
        player.heading = Math.atan2(destination.x - p.x, destination.z - p.z)
      follow(p, destination, speed * dt)
      confine(p)
    }
    if (this.owner >= 0) {
      const carrier = this.owner
      this.ball.copy(P[carrier].pos)
      if (this.held > (carrier === 0 ? 3.15 : 1.5)) {
        for (let i = 1; i < P.length; i++) {
          if (P[i].team !== team && P[i].pos.distanceTo(this.ball) < 1.72) {
            this.give(i)
            this.event(team === 0 ? 'Opponent stole the Quaffle' : 'Your team won the Quaffle')
            return
          }
        }
      }
      if (P[carrier].keeper && this.held > 0.72) {
        this.throwAt(P[team ? 3 : 0].pos, 49, true)
      } else if (
        carrier !== 0 &&
        !P[carrier].keeper &&
        Math.abs(this.ball.z - rings[team][0].z) < 19 &&
        this.held > 1.15
      ) {
        const choice = rings[team][Math.floor(t * 2.47) % 3].clone()
        if (Math.sin(t * 4.22) < -0.4) choice.x += 2.7
        this.throwAt(choice, 32)
      }
      return
    }
    const last = this.ball.clone()
    this.free += dt
    this.ball.addScaledVector(this.velocity, dt)
    this.velocity.y -= 3.2 * dt
    const side = P[this.passer].team
    if (!this.pass && crosses(last, this.ball, side)) {
      this.points[side] += 10
      if (this.passer === 0) this.stats.goals++
      this.event(side === 0 ? 'Your team scores!  +10' : 'Opponent scores  +10')
      this.round++
      if (this.liveSnitch) this.give(side === 0 ? 5 : 2)
      else this.reset(1 - side)
      return
    }
    for (let i = 0; i < P.length; i++) {
      const r = P[i].keeper ? 2.32 : i === 0 ? 2.87 : this.pass ? 2.12 : 1.16
      if (i === this.passer && this.free < 0.52) continue
      if (P[i].pos.distanceTo(this.ball) < r) {
        this.give(i)
        if (i === 0) this.event('You have the Quaffle!')
        else if (P[i].keeper) this.event('Keeper saves!')
        else if (P[i].team !== side) this.event('Quaffle intercepted')
        return
      }
    }
    if (
      this.ball.y < 1.5 ||
      this.ball.y > 29 ||
      Math.hypot((this.ball.x - cx) / 33, (this.ball.z - cz) / 50) > 1 ||
      this.free > 3
    ) {
      this.give(side === 0 ? 5 : 2)
      this.event('Keeper restart')
    }
  }
}
