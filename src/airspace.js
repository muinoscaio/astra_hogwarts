import { Vector3 as V, MathUtils } from 'three'
const spires = []
export function spire(x, z, r, h, cap) {
  spires.push({ x, z, r: r * 1.14 + 0.5, h: h + 0.4, cap: cap + 1.9 })
}
// Sample the actual exterior meshes once. A 50 cm height field catches chimneys,
// staggered ridges, stadium flags and tree crowns even when layouts change.
const width = 548,
  depth = 750,
  minX = -124,
  minZ = -106
const surfaces = new Set([
  'castle',
  'gate',
  'clockShell',
  'eastern',
  'western',
  'bridge',
  'cliffs',
  'lakeshore',
  'landscape',
  'gardens',
  'hut',
  'owls',
  'pitch',
])
let heights
function plot(x, z, y) {
  if (x < 0 || z < 0 || x >= width || z >= depth) return
  const k = z * width + x
  if (heights[k] < y) heights[k] = y
}
function line(x, z, y, X, Z, Y) {
  const n = Math.ceil(Math.max(Math.abs(x - X), Math.abs(z - Z)))
  for (let j = 1; j < n; j++) {
    const t = j / n
    plot(Math.round(x + (X - x) * t), Math.round(z + (Z - z) * t), y + (Y - y) * t)
  }
}
export function buildAirspace(batches) {
  heights = new Float32Array(width * depth)
  for (const mesh of batches) {
    const region = mesh.userData.area
    if (!surfaces.has(region) || mesh.material.transparent) continue
    const pos = mesh.geometry.attributes.position.array,
      idx = mesh.geometry.index.array
    for (let i = 0; i < idx.length; i += 3) {
      const a = idx[i] * 3,
        b = idx[i + 1] * 3,
        c = idx[i + 2] * 3
      const ay = pos[a + 1],
        by = pos[b + 1],
        cy = pos[c + 1]
      if (Math.max(ay, by, cy) < 0.27) continue
      // The goal posts and hoops have open centers. Test them in 3D below.
      if (
        region === 'pitch' &&
        Math.abs(pos[a] - 79) < 10 &&
        Math.abs(Math.abs(pos[a + 2] - 173) - 43) < 0.5
      )
        continue
      const ax = (pos[a] - minX) * 2,
        az = (pos[a + 2] - minZ) * 2,
        bx = (pos[b] - minX) * 2,
        bz = (pos[b + 2] - minZ) * 2,
        cx = (pos[c] - minX) * 2,
        cz = (pos[c + 2] - minZ) * 2
      plot(Math.round(ax), Math.round(az), ay)
      plot(Math.round(bx), Math.round(bz), by)
      plot(Math.round(cx), Math.round(cz), cy)
      const x0 = Math.ceil(Math.min(ax, bx, cx)),
        x1 = Math.floor(Math.max(ax, bx, cx))
      const z0 = Math.ceil(Math.min(az, bz, cz)),
        z1 = Math.floor(Math.max(az, bz, cz))
      if (x0 >= x1 && z0 >= z1) continue
      // Also sample edges so a vertical face with zero projected area stays solid.
      line(ax, az, ay, bx, bz, by)
      line(bx, bz, by, cx, cz, cy)
      line(cx, cz, cy, ax, az, ay)
      const det = (bx - ax) * (cz - az) - (bz - az) * (cx - ax)
      if (Math.abs(det) < 0.001) continue
      for (let z = z0; z <= z1; z++)
        for (let x = x0; x <= x1; x++) {
          const u = ((x - ax) * (cz - az) - (z - az) * (cx - ax)) / det
          const v = ((z - az) * (bx - ax) - (x - ax) * (bz - az)) / det
          if (u >= 0 && v >= 0 && u + v <= 1) plot(x, z, ay + (by - ay) * u + (cy - ay) * v)
        }
    }
  }
}
export function outside(p) {
  if (p.y < 0 || p.y === 44.1 || p.y === 18 || p.y === 9) return false
  if (p.z >= 98) return true
  return p.y === 0 && (p.z >= 24 || (p.z >= -6.2 && Math.abs(p.x) < 10.7))
}
export function clearHeight(x, z) {
  const a = Math.abs(x)
  const overWater = z < 98 && !((z > 20 && a < 4) || (z >= -8 && z <= 22 && a < 12))
  let floor = overWater ? 3.5 : 0
  if (heights) {
    const ix = Math.floor((x - minX) * 2),
      iz = Math.floor((z - minZ) * 2)
    if (ix >= 0 && ix < width - 1 && iz >= 0 && iz < depth - 1) {
      const k = iz * width + ix
      const top = Math.max(heights[k], heights[k + 1], heights[k + width], heights[k + width + 1])
      if (top > 0.25) floor = Math.max(floor, top + 0.23)
    }
  }
  for (const s of spires) {
    const dx = x - s.x,
      dz = z - s.z
    if (Math.abs(dx) >= s.r || Math.abs(dz) >= s.r) continue
    const r = Math.sqrt(dx * dx + dz * dz)
    if (r < s.r) floor = Math.max(floor, s.h + Math.min(1, 1 - (r - 0.57) / s.r) * s.cap)
  }
  return floor
}
// The low route and the rooftop are separate passages. A rider never gets
// snapped up onto a ridge by crossing the edge of an arch.
function underpass(x, z) {
  if (z > 17.35 && z < 26.1 && Math.abs(x) < 2.15) return 2.9
  if (Math.abs(z - 173) < 1.85 && Math.abs(Math.abs(x - 79) - 36) < 6.8) return 2.23
  return 0
}
export function flightFloor(x, z, y) {
  const ceiling = underpass(x, z)
  return ceiling && y <= ceiling ? 0 : clearHeight(x, z)
}
function goalCollision(x, z, y, baseY = y) {
  const dz = Math.abs(Math.abs(z - 173) - 43)
  if (dz > 0.46 || Math.abs(x - 79) > 8.2) return false
  const lane = Math.round((x - 79) / 6),
    dx = x - 79 - 6 * lane
  const height = lane === -1 ? 10.5 : lane === 0 ? 14 : 8.25
  if (baseY + 0.71 < height && dx * dx + dz * dz < 0.46 ** 2) return true
  // Sweep the rider's upper body across a circular opening.
  const top = y + 1.81 - (height + 1.49)
  const bottom = baseY + 0.71 - (height + 1.49)
  const far = Math.max(Math.abs(bottom), Math.abs(top))
  const near = Math.max(0, -top, bottom)
  const gap = Math.max(0, Math.hypot(dx, near) - 1.58, 1.58 - Math.hypot(dx, far))
  return gap * gap + dz * dz < 0.39 ** 2
}
export function safeDescent(x, z, y, ground) {
  return (
    ground != null &&
    ground <= y + 0.02 &&
    flightFloor(x, z, y) <= ground + 0.02 &&
    !goalCollision(x, z, y, ground)
  )
}
// A single slow frame can cover an entire doorway. Detect the crossing at the
// same resolution as a collision instead of waiting for the end of a frame.
export function indoorEntry(x, z, y) {
  if (y > 2.08) return false
  return (
    (z < -6.36 && z > -8 && Math.abs(x) < 1.98) ||
    (Math.abs(x) > 11.21 && Math.abs(x) < 12.08 && Math.abs(z - 5) < 1.12)
  )
}
export function freeMove(p, v, dt, enter) {
  const sub = Math.max(1, Math.ceil((v.length() * dt) / 0.18)),
    step = dt / sub
  const allowed = (x, z) => p.y >= flightFloor(x, z, p.y) && !goalCollision(x, z, p.y)
  for (let j = 0; j < sub; j++) {
    const x = MathUtils.clamp(p.x + v.x * step, -122, 148),
      z = MathUtils.clamp(p.z + v.z * step, -104, 267)
    if (v.x && allowed(x, p.z)) p.x = x
    else v.x = 0
    if (v.z && allowed(p.x, z)) p.z = z
    else v.z = 0
    const ceiling = underpass(p.x, p.z)
    const below = ceiling && p.y <= ceiling
    const y = MathUtils.clamp(p.y + v.y * step, below ? 0 : clearHeight(p.x, p.z), below ? ceiling : 96)
    if (y === p.y || goalCollision(p.x, p.z, y)) v.y = 0
    else p.y = y
    if (enter && indoorEntry(p.x, p.z, p.y) && enter()) break
  }
}
export function propel(v, dt, p, forward, right, up, boost, sport, stun) {
  const pace = (sport ? (boost ? 29 : 17.4) : boost ? 46 : 22) * (stun ? 0.31 : 1)
  const c = Math.cos(p.yaw),
    s = Math.sin(p.yaw),
    tilt = Math.sin(p.pitch)
  const desired = new V(
    c * right - s * forward * Math.cos(p.pitch),
    up * 0.84 + (up ? 0 : forward * tilt),
    -s * right - c * forward * Math.cos(p.pitch),
  )
  desired.multiplyScalar(pace / Math.max(1, desired.length()))
  v.lerp(desired, 1 - Math.exp(-(desired.lengthSq() ? 4.2 : 6.4) * dt))
  if (v.lengthSq() < 0.002) v.set(0, 0, 0)
}
