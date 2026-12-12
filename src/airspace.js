import { Box3, Line3, Matrix4, Vector3 as V } from 'three'
import { MeshBVH, ExtendedTriangle } from 'three-mesh-bvh'

// Only the water surface has a fixed elevation. Every other limit comes from
// a triangle on an actual building, stair, tree, fixture or piece of land.
export const WATER = -32
const R = 0.215,
  low = 0.5,
  high = 1.69
const shapes = [],
  cache = new WeakMap(),
  candidates = []
const broad = new Box3(),
  local = new Box3(),
  flightBox = new Box3()
const segment = new Line3(),
  surfacePoint = new V(),
  bodyPoint = new V()
const face = new ExtendedTriangle(),
  normal = new V(),
  delta = new V()

// Rooms occupy space inside their distant facade models. Pick one representation
// for both the renderer and collision queries, including halfway through a frame.
export function flightRegion(x, y, z) {
  const eye = y + 1.69
  if (x < -74.32 && x > -90.18 && z > -71.81 && z < -55.81 && eye > 13.85 && eye < 22.881)
    return 'library'
  if (eye > 38.6 || eye < -7.1 || z > 24.08 || z < -72.3) return 'outside'
  if (
    x < -40.63 &&
    eye > 13.88 &&
    z < -22.85 &&
    ((x < -59.0 && z < -29.62 && x > -77.04 && eye < (z < -56 ? 21.15 : 25.69)) ||
      (x >= -72.33 && z >= -30 && eye < (x < -63.5 ? 18.65 : 17.53) && Math.abs(z + 26) < 4.07))
  )
    return 'library'
  if (x < -16.85 && x > -41.1 && z < -13.93 && z >= -38.1 && eye < 30.08) return 'stairs'
  if (x < -12.16 && x > -27.35 && z < -38.08 && z > -46.11 && eye > 24.3 && eye < 30.8) return 'secret'
  if (
    eye > 17.29 &&
    ((x > -60.4 && x < -40.54 && z < -22 && z > -48.14) ||
      (x > -35.36 && x < -22.63 && z < -37.44 && z > -62.15 && eye > 24.15))
  )
    return 'tower'
  if (Math.abs(x) < 11.2 && z < -8.88 && z > -53.2 && eye < 16.27) return eye < 0 ? 'cellar' : 'hall'
  if (eye < 0 && Math.abs(x) < 16.1 && z > -9.6 && z < 8.26) return 'cellar'
  if (eye < 14.14 && Math.abs(x) >= 15.83 && Math.abs(x) < 54.14 && z >= -14.09)
    return eye < 0 ? 'cellar' : 'wing'
  return 'outside'
}
export function flightShows(area, zone, x, y, z) {
  switch (area) {
    case 'castle':
    case 'clockShell':
      return zone === 'outside'
    case 'lakeshore':
      return zone === 'outside'
    case 'cliffs':
      return zone === 'outside' || (zone === 'hall' && y >= 0)
    case 'wing1':
    case 'wing-1':
      return zone !== 'library' && zone !== 'secret' && zone !== 'tower'
    case 'archive':
      return zone === 'library' || (zone === 'stairs' && y > 11 && y < 17.52)
    case 'need':
      return zone === 'secret' || ((zone === 'stairs' || zone === 'tower') && y > 21.8)
    case 'kitchens':
      return zone === 'cellar'
    case 'grand':
    case 'moving':
      // Both passages look straight into the stairwell. Keep it in view
      // through the open arches until a turn or an upper floor hides it.
      return (
        zone === 'stairs' ||
        (zone === 'library' && z > -31) ||
        zone === 'secret' ||
        (zone === 'tower' && y < 30.4 && (x > -41 || z > -32)) ||
        (x > -26 && x < -15 && z < 1 && z > -16 && y < 12)
      )
    case 'towerWing':
      return zone === 'tower' || zone === 'secret' || (zone === 'stairs' && y > 12)
    case 'portraits':
      return zone === 'wing' || zone === 'cellar' || zone === 'stairs'
    case 'hall':
      return zone !== 'tower' && zone !== 'library' && zone !== 'secret'
    case 'gardens':
    case 'landscape':
    case 'pitch':
    case 'hut':
    case 'owls':
      return zone === 'outside'
  }
  if (area?.startsWith('room:')) {
    const [, X, Y, Z] = area.split(':')
    return Math.abs(x - X) < 20.5 && Math.abs(z - Z) < 21.5 && y > Number(Y) - 2 && y < Number(Y) + 7.2
  }
  return true
}
const active = (shape) => !shape.owner || shape.owner.visible || shape.owner.userData.passage
export function buildAirspace(batches, extras = []) {
  shapes.length = 0
  const register = (mesh, area, owner = null) => {
    const g = mesh.geometry,
      m = mesh.material
    if (!g?.attributes.position || !m || m.transparent || m.alphaTest > 0 || mesh.userData.noCollision)
      return
    if (!g.boundingBox) g.computeBoundingBox()
    if (g.boundingBox.isEmpty()) return
    mesh.updateWorldMatrix(true, false, true)
    const moving = !!owner || area === 'moving'
    const transformed = moving || !mesh.matrixWorld.equals(identity)
    shapes.push({
      mesh,
      area,
      owner,
      moving,
      transformed,
      box: g.boundingBox.clone().applyMatrix4(mesh.matrixWorld),
      inverse: new Matrix4().copy(mesh.matrixWorld).invert(),
    })
  }
  for (const m of batches) register(m, m.userData.area)
  for (const [root, area] of extras)
    root.traverse((o) => {
      if (o.isMesh) register(o, area, root)
    })
}
const identity = new Matrix4()
function nearby(start, end) {
  flightBox
    .makeEmpty()
    .expandByPoint(start)
    .expandByPoint(end)
    .expandByScalar(R + 0.16)
  flightBox.min.y += low
  flightBox.max.y += high
  candidates.length = 0
  for (const s of shapes) {
    if (!active(s)) continue
    if (s.moving) {
      s.mesh.updateWorldMatrix(true, false, true)
      const matrix = s.mesh.matrixWorld
      if (Math.abs(matrix.determinant()) < 0.00001) continue
      s.box.copy(s.mesh.geometry.boundingBox).applyMatrix4(matrix)
      if (!flightBox.intersectsBox(s.box)) continue
      s.inverse.copy(matrix).invert()
    } else if (!flightBox.intersectsBox(s.box)) continue
    candidates.push(s)
  }
}
let currentShape, depth
const contactNormal = new V()
const query = {
  intersectsBounds: (box) => local.intersectsBox(box),
  intersectsTriangle(triangle) {
    let hit = triangle
    if (currentShape.transformed) {
      const mat = currentShape.mesh.matrixWorld
      face.a.copy(triangle.a).applyMatrix4(mat)
      face.b.copy(triangle.b).applyMatrix4(mat)
      face.c.copy(triangle.c).applyMatrix4(mat)
      face.needsUpdate = true
      hit = face
    }
    const d = hit.closestPointToSegment(segment, surfacePoint, bodyPoint)
    if (!(d < R - depth)) return false
    if (d > 1e-7) normal.subVectors(bodyPoint, surfacePoint).multiplyScalar(1 / d)
    else {
      hit.getNormal(normal)
      if (normal.dot(delta) > 0) normal.negate()
    }
    if (normal.lengthSq() < 0.5) return false
    depth = R - d
    contactNormal.copy(normal)
    return false
  },
}
function overlap(p) {
  depth = 0
  segment.start.set(p.x, p.y + low, p.z)
  segment.end.set(p.x, p.y + high, p.z)
  broad.makeEmpty().expandByPoint(segment.start).expandByPoint(segment.end).expandByScalar(R)
  const zone = flightRegion(p.x, p.y, p.z)
  for (const s of candidates) {
    if (!broad.intersectsBox(s.box) || !flightShows(s.area, zone, p.x, p.y, p.z)) continue
    local.copy(broad)
    if (s.transformed) local.applyMatrix4(s.inverse)
    const g = s.mesh.geometry
    let tree = cache.get(g)
    if (!tree) {
      // Lazy immutable BVHs. Keep index order for material and collision data.
      tree = new MeshBVH(g, { indirect: true })
      cache.set(g, tree)
    }
    currentShape = s
    tree.shapecast(query)
  }
  return depth
}
const start = new V(),
  end = new V(),
  next = new V(),
  old = new V()
export function clearPath(a, b) {
  start.copy(a)
  end.copy(b)
  if (Math.min(start.y, end.y) < WATER) return false
  nearby(start, end)
  delta.subVectors(end, start)
  const n = Math.max(1, Math.ceil(delta.length() / 0.139))
  for (let i = 1; i <= n; i++) {
    next.lerpVectors(start, end, i / n)
    if (overlap(next) > 0.001) return false
  }
  return true
}
export function safeDescent(x, z, y, ground) {
  if (ground == null || !Number.isFinite(ground) || ground > y + 0.29) return false
  return clearPath({ x, y, z }, { x, y: ground, z })
}
export function freeMove(p, v, dt) {
  // Travel less than a capsule radius per sample, even at full boost and low FPS.
  // Remove only the inward velocity so the rider can slide along a wall or roof.
  const n = Math.max(1, Math.ceil((v.length() * dt) / 0.135))
  const d = dt / n
  start.copy(p)
  end.copy(p).addScaledVector(v, dt)
  nearby(start, end)
  for (let i = 0; i < n; i++) {
    old.copy(p)
    next.copy(p).addScaledVector(v, d)
    delta.subVectors(next, old)
    for (let pass = 0; pass < 5; pass++) {
      if (next.y < WATER) {
        next.y = WATER
        v.y = Math.max(0, v.y)
      }
      const penetration = overlap(next)
      if (penetration < 0.00003) break
      next.addScaledVector(contactNormal, penetration + 0.0002)
      const inward = v.dot(contactNormal)
      if (inward < -0.99998 * v.length()) v.set(0, 0, 0)
      else if (inward < 0) v.addScaledVector(contactNormal, -inward)
      if (pass === 4 && overlap(next) > 0.002) {
        next.copy(old)
        v.set(0, 0, 0)
      }
    }
    p.x = next.x
    p.y = Math.max(WATER, next.y)
    p.z = next.z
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
