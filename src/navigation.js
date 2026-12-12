import { lakeWalk, alongLake } from './lake-route.js'
import { obstructed } from './clearance.js'
import { crossing, customName, venue } from './plan.js'
import { groundsWalk, groundsName } from './grounds.js'
import { tower, towerLocation, towerWalk } from './towers.js'
import { entries } from './spells.js'
import { grand, grandWalk, levelOf } from './grand.js'
import { blockers, places } from './world.js'
export function walk(x, z, Y) {
  const floor = surfaceAt(x, z, Y)
  if (floor === null || floor !== Y || yOnSteps(x, z, Y)) return floor
  return obstructed(x, z, Y) ? null : floor
}
function yOnSteps(x, z, y) {
  return (
    (Math.abs(x) > 16.15 && Math.abs(x) < 25.99 && z < 2 && z > -14) ||
    (x > -16.76 && x < -10 && Math.abs(z + 11.85) < 1.23) ||
    (Math.hypot(x + 46, z + 28.5) < 3.44 && y >= 17.5)
  )
}
export function surfaceAt(x, z, Y) {
  const lake = lakeWalk(x, z, Y)
  if (lake !== undefined) return lake
  if (z > 97.11) return groundsWalk(x, z, Y)
  if (
    entries.some(
      (g) =>
        Math.abs(g.side ? x - g.x : z - g.z) < 0.31 &&
        Math.abs(Y - g.y) < 0.22 &&
        Math.abs(g.side ? z - g.z : x - g.x) < 1.8 &&
        g.progress < 0.84,
    )
  )
    return null
  const link = crossing(x, z, Y)
  if (link !== undefined) return link
  if (
    tower(x, z) ||
    (Y === 24.5 && z < -37.15 && Math.abs(x + 29) < 1.05) ||
    (Y === 17.5 && x < -40.07 && Math.abs(z + 26) < 0.94)
  )
    return towerWalk(x, z, Y)
  if (grand(x, z)) return grandWalk(x, z, Y)
  if (x < -16 && z <= -13.22 && z >= -14 && Math.abs(x + 21) < 0.86 && Math.abs(Y) === 3.5) return Y
  const a = Math.abs(x),
    y = Math.round(Y / 7) * 7
  if (Y > 30) {
    if (Math.hypot(x - 37, z + 26) >= 6.83) return null
    return blockers.some((b) => b.y > 30 && Math.abs(x - b.x) < b.w && Math.abs(z - b.z) < b.d)
      ? null
      : 44.1
  }
  if (a < 16) {
    if (y !== 0) return null
    if (a > 15.28 && Math.abs(z - 5) > 1.55) return null
    if (z > 97.22 || z < -52.18) return null
    if (a > 12.9 && z > 20.6) return null
    if (z > 21.16 && a > (z < 22.95 ? 2.55 : 3.73)) return null
    if (Math.abs(z + 15) < 0.7 && a > 2.7) return null
    if (z < -8.1 && a > (z > -9.86 ? 2.36 : 9.92)) return null
  } else {
    if (a > 53.22 || z < -13.22 || z > 23.22) return null
    if (a < 16.72 && (Math.abs(z - 5) > 1.55 || y !== 0)) return null
    if (z < 2 && a < 26) {
      if (a > 25.37) return null
      if (z <= -9) {
        if (Math.abs(Y) < 2 || Math.abs(Y) > 5) return null
        return Math.sign(Y) * 3.5
      }
      if (Math.abs(a - 21) < 0.34) return null
      if ((a < 21 && Y > 6.8 && z > 1.61) || (a > 21 && Y < -6.8 && z > 1.61)) return null
      const base = a < 21 ? (Y < -1 ? -7 : 0) : Y > 1 ? 7 : 0
      const h = base + ((a < 21 ? 1 : -1) * (2 - z) * 3.5) / 11
      return Math.abs(h - Y) < 0.41 ? h : null
    }
    if (z < 2.59 && a >= 26) {
      if (Math.min(Math.abs(a - 26), Math.abs(a - 40)) < 0.64) return null
      if (z > 1.4 && Math.min(Math.abs(a - 33), Math.abs(a - 47)) > 1.23) return null
    }
    if (z > 7.41) {
      const sector = (a - 16) % (38 / 3)
      if (sector < 0.64 || sector > 38 / 3 - 0.64) return null
      if (z < 8.61 && Math.abs(sector - 19 / 3) > 1.23) return null
    }
  }
  if (Math.abs(y - Y) > 0.41) return null
  for (const b of blockers)
    if (Y >= b.y && Y < b.top && Math.abs(x - b.x) < b.w && Math.abs(z - b.z) < b.d) return null
  return y
}
export function locate(p) {
  if (p.z >= 98) return groundsName(p)
  const lake = alongLake(p.x, p.z, p.y)
  if (lake) return venue(lake)
  const special = customName(p)
  if (special) return venue(special)
  if (tower(p.x, p.z)) return towerLocation(p)
  if (grand(p.x, p.z)) return places.find((l) => l.landing === levelOf(p.y))
  const a = Math.abs(p.x)
  if (p.y > 30) return places[0]
  if (a > 1.11 && a < 12.8 && p.z > -8 && p.z < 21 && p.y === 0)
    return places.find((l) => l.name === 'Cloister Garden')
  if (a < 16)
    return places.find(
      (l) => l.name === (p.z > 22 ? 'Stone Bridge' : p.z < -9 ? 'Great Hall' : 'Viaduct Courtyard'),
    )
  const candidates = places.filter(
    (l) =>
      l.landing == null &&
      l.z < 24 &&
      Math.abs(l.x) >= 16 &&
      Math.abs(l.x) < 54 &&
      !tower(l.x, l.z) &&
      Math.abs(l.y - p.y) <= 3.51 &&
      l.x * p.x > 0,
  )
  if ((p.z >= 2 && p.z <= 8) || (p.z < 2 && a < 26))
    return candidates.find((l) => l.type === 'Galleries')
  return candidates
    .filter((l) => (p.z - 5) * (l.z - 5) > 0)
    .sort((u, v) => Math.abs(u.x - p.x) - Math.abs(v.x - p.x))[0]
}
