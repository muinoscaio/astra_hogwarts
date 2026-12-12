// Physical links between the old castle, the two annexes and the upper floors.
// A return value of undefined lets the adjacent zone handle a step.
import { inHiddenWing, bySilverBook, hiddenFloor } from './secret-library.js'
import { blockers, places } from './world.js'

export const hallSteps = { x1: -16, x2: -11, z: -11.85 }
export const atStairs = (x, z, y) =>
  x >= -16.77 && x <= -9.79 && Math.abs(z - hallSteps.z) < 1.135 && y >= 0 && y <= 3.5
export const inLibrary = (x, z, y) => y === 14 && x < -40.1 && z < -18
export const inSecret = (x, z, y) => y === 24.5 && x > -27.63 && z < -38.24 && z > -46.05
export const below = (x, z, y) => y === -7 && Math.abs(x) < 16.72
export const inAnnex = (x, z, y) => y === 0 && Math.abs(x) > 53.19 && z < 25
export const atClock = (x, z, y) => y === 0 && x <= -26 && x >= -54 && z < 2 && z > -14

export const venue = (name) => places.find((l) => l.name === name)
export const crossing = (x, z, y) => {
  if (atStairs(x, z, y)) {
    const level = Math.min(3.5, Math.max(0, (-11 - x) * 0.7))
    return Math.abs(level - y) < 0.12 ? level : null
  }
  if (x < -10 && x > -16.6 && y > 0 && y <= 3.5 && z < -9 && z > -14) return null
  const free = () =>
    blockers.some((b) => y >= b.y && y < b.top && Math.abs(x - b.x) < b.w && Math.abs(z - b.z) < b.d)
      ? null
      : y
  if (below(x, z, y)) {
    const junction = x > -3.4 && x <= 16.72 && Math.abs(z - 5) < (x > 15.3 ? 1.24 : 2.24)
    const pantry = Math.abs(x) < 3.38 && z >= -8.35 && z <= 6.5
    const gate = Math.abs(x) < 1.59 && Math.abs(z + 9) < 0.81
    const dining = Math.abs(x) < 10.32 && z < -9.64 && z > -52.32
    return junction || pantry || gate || dining ? free() : null
  }
  if (inLibrary(x, z, y)) {
    const secret = hiddenFloor(x, z, y, free)
    if (secret !== undefined) return secret
    if (x <= -40.1 && x > -41.75 && Math.abs(z + 26) < 0.86) return 14
    if (x <= -41.75 && x >= -72 && Math.abs(z + 26) < 1.08) return 14
    if (x > -71.52 && x < -64.48 && z <= -26 && z > -29.38) return 14
    if (Math.abs(z + 30) <= 0.71 && Math.abs(x + 68) < 1.53) return 14
    if (Math.abs(x + 68) < 8.24 && z < -30.67 && z > -55.37) return free()
    if (Math.abs(z + 56) <= 0.73 && Math.abs(x + 68) < 1.28) return 14
    if (Math.abs(x + 68) < 6.34 && z < -56.62 && z > -71.32) return free()
    return null
  }
  if (inSecret(x, z, y)) {
    if (x <= -26.08) return Math.abs(z + 42) < 1.11 ? y : null
    // The east wall faces into the room at -12.64, with a projecting brass rim.
    return x < -12.96 && z > -45.66 && z < -38.42 ? free() : null
  }
  if (inAnnex(x, z, y)) {
    if (Math.abs(x) < 54.73) return Math.abs(z - 5) < 1.52 || Math.abs(z + 6) < 1.18 ? free() : null
    if (x > 0) {
      if (x >= 83.35) return null
      if (z <= -10.26) {
        if (z >= -11.7) return Math.abs(x - 69) < 1.54 ? 0 : null
        return z > -26.36 && Math.abs(x - 69) < 7.26 ? free() : null
      }
      return z < 20.38 ? free() : null
    }
    if (Math.hypot(x + 95, z - 5) < 10.17) return free()
    if (x >= -92 && Math.abs(z - 5) < 2.29) return free()
    return x > -61.26 && z > -11.11 && z < 7.28 ? free() : null
  }
  if (atClock(x, z, y) && Math.abs(x + 40) < 0.76 && Math.abs(z + 6) < 1.5) return 0
}
export function customName({ x, z, y }) {
  if (atStairs(x, z, y)) return 'Marble Staircase'
  if (y === 14 && (inHiddenWing(x, z) || bySilverBook(x, z))) return 'Secret Library Wing'
  if (inLibrary(x, z, y)) return z < -56 ? 'Restricted Section' : z < -30 ? 'Library' : 'Library Walkway'
  if (inSecret(x, z, y) && x > -26.8) return 'Room of Requirement'
  if (below(x, z, y)) return z < -9 ? 'Kitchens' : 'Kitchen Passage'
  if (inAnnex(x, z, y))
    return x > 0
      ? z < -11
        ? 'Herbology Greenhouse'
        : 'Transfiguration Courtyard'
      : x < -85
        ? 'Stone Circle'
        : x < -61.26
          ? 'Wooden Bridge'
          : 'Clock Tower Courtyard'
  if (y === 0 && Math.abs(x) < 11 && z < -9 && z > -15) return 'Entrance Hall'
  if (y === 0 && Math.abs(x) > 16 && z < 2 && z > -14 && x < -26)
    return x < -40 ? 'Clock Tower' : 'Armour Gallery'
}
