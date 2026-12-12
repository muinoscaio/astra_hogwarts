import { T, scene, frames, visibleAreas } from './world.js'

// Two loose groups of rooks cross the viaduct at different heights. Each
// bird follows its own curve. Its bank comes from lateral acceleration.
const groups = [
  // centre x,z, altitude, radii, angular speed, phase, number of birds
  [-3, 46, 27.5, 15.1, 11.6, 0.52, 0.44, 5],
  [-31, 46, 39.1, 19.5, 14, -0.405, -1.21, 3],
]
const birds = groups.flatMap(([x, z, h, rx, rz, rate, phase, count], k) =>
  Array.from({ length: count }, (_, i) => {
    const offset = [0, 3.4, -2.9, 1.7, -4.6][i]
    return {
      x,
      z,
      rate,
      h: h + Math.sin(i * 2.36) * 1.62,
      rx: rx + offset,
      rz: rz + offset * 0.8,
      phase: phase - Math.sign(rate) * [0, 0.26, 0.33, 0.59, 0.79][i],
      beat: 1.22 + i * 4.63 + k,
      size: 1.04 + 0.105 * Math.cos(2.56 * i + k),
    }
  }),
)

// Body cross sections from the beak back to a short, fanned tail.
const body = [
  [0.247, 0.036, 0.002, 0.002],
  [0.196, 0.047, 0.023, 0.019],
  [0.16, 0.049, 0.047, 0.045],
  [0.107, 0.033, 0.052, 0.053],
  [0.045, 0, 0.076, 0.08],
  [-0.043, -0.004, 0.068, 0.067],
  [-0.146, 0.006, 0.036, 0.027],
  [-0.255, 0.018, 0.094, 0.008],
  [-0.28, 0.018, 0.052, 0.003],
]

// Build the connected strips once. The body, shoulders and primary feathers
// share one dynamic vertex buffer, one material and a single draw call.
export function roost() {
  const faces = [],
    tint = []
  const N = 8,
    wingSize = 18,
    stride = body.length * N + wingSize * 2
  const contours = body.flatMap(([depth, offset, width, height]) =>
    Array.from({ length: N }, (_, j) => {
      const angle = (2 * Math.PI * j) / N
      return new T.Vector3(width * Math.cos(angle), offset + height * Math.sin(angle), depth)
    }),
  )
  const geometry = new T.BufferGeometry()
  const xyz = new T.BufferAttribute(new Float32Array(birds.length * stride * 3), 3)
  xyz.setUsage(T.DynamicDrawUsage)
  for (let j = 0; j < birds.length; j++) {
    const base = j * stride
    for (let i = 0; i < body.length; i++)
      for (let s = 0; s < N; s++) {
        const a = base + i * N + s,
          b = base + i * N + ((s + 1) % N)
        if (i) faces.push(a, b, b - N, b - N, a - N, a)
        const shade = s <= N / 2 ? 0.021 : 0.008
        tint.push(shade * 0.65, shade * 0.73, shade)
      }
    for (let side = 0; side < 2; side++) {
      const w = base + body.length * N + side * wingSize
      for (let i = 0; i < wingSize; i++) tint.push(0.003, 0.005, i % 3 === 1 ? 0.014 : 0.009)
      for (let i = 0; i < 6; i++)
        if (i % 3 !== 2) faces.push(w + i, w + i + 1, w + i + 3, w + i + 3, w + i + 1, w + i + 4)
      // A slightly scalloped trailing edge leaves the outer feathers distinct.
      faces.push(w + 6, w + 9, w + 7, w + 7, w + 17, w + 8)
      for (let i = 9; i < 17; i++) faces.push(w + 7, w + i, w + i + 1)
    }
  }
  geometry.setAttribute('position', xyz)
  geometry.setAttribute('color', new T.Float32BufferAttribute(tint, 3))
  geometry.setIndex(faces)
  geometry.boundingSphere = new T.Sphere(new T.Vector3(-19, 33, 50), 48)
  const flock = new T.Mesh(geometry, new T.MeshBasicMaterial({ vertexColors: true, side: T.DoubleSide }))
  scene.add(flock)

  const forward = new T.Vector3(),
    right = new T.Vector3(),
    up = new T.Vector3()
  const size = new T.Vector3(),
    pose = new T.Matrix4(),
    v = new T.Vector3()
  let cursor = 0
  function point(x, y, z) {
    v.set(x, y, z).applyMatrix4(pose)
    xyz.setXYZ(cursor++, v.x, v.y, v.z)
  }
  function wing(side, beat, power) {
    // The wrist lags the shoulder. Fold the primaries on the upstroke
    // and extend them again before starting the next downstroke.
    const shoulder = 0.17 + power * 0.69 * Math.sin(beat)
    const hand = -0.12 + power * 0.91 * Math.sin(beat - 0.7)
    const fold = power * Math.max(0, Math.cos(beat))
    const elbowX = 0.035 + 0.26 * Math.cos(shoulder)
    const elbowY = 0.022 + 0.26 * Math.sin(shoulder)
    const dx = Math.cos(hand),
      dy = Math.sin(hand)
    const wristX = elbowX + 0.12 * dx,
      wristY = elbowY + 0.12 * dy
    point(0.039 * side, 0.028, 0.083)
    point(0.042 * side, 0.045, -0.002)
    point(0.041 * side, 0.017, -0.14)
    point(elbowX * side, elbowY, 0.14 - 0.068 * fold)
    point(elbowX * side, elbowY + 0.022, 0.032 - 0.063 * fold)
    point(elbowX * side, elbowY - 0.014, -0.125 - 0.038 * fold)
    point(wristX * side, wristY, 0.102 - 0.121 * fold)
    point(wristX * side, wristY + 0.009, 0.017 - 0.118 * fold)
    point(wristX * side, wristY - 0.009, -0.121 - 0.086 * fold)
    for (let k = 0; k < 9; k++) {
      const t = k / 8
      const reach =
        (0.21 + 0.036 * Math.sin(t * Math.PI) - t * t * 0.136 - (k % 2) * 0.027) * (1 - 0.31 * fold)
      point(
        (wristX + dx * reach) * side,
        wristY + dy * reach - 0.026 * t,
        0.059 - 0.218 * t - 0.189 * fold,
      )
    }
  }
  frames.push((time, camera) => {
    const p = camera.position
    const outside =
      camera.userData.lake ||
      camera.userData.aerial ||
      p.y > 42 ||
      (p.z > 24 && p.z < 98 && !(p.x > 31 && p.x < 55 && p.z < 43 && p.y < 0)) ||
      (p.z >= 98 &&
        p.y < 15 &&
        Math.hypot(p.x + 59, p.z - 171) > 9 &&
        Math.hypot(p.x + 28, p.z - 121) > 6) ||
      (visibleAreas.has('gate') && p.z > -8 && (Math.abs(p.x) < 13 || Math.abs(p.x) > 54))
    flock.visible = outside && p.distanceToSquared(geometry.boundingSphere.center) < 36500
    if (!flock.visible) return
    cursor = 0
    for (const b of birds) {
      const a = b.phase + b.rate * time
      const c = Math.cos(a),
        s = Math.sin(a)
      const sweep = 1.27 * a + 0.37 * b.beat
      const x = b.x + b.rx * c,
        z = b.z + b.rz * s
      const y = b.h + 1.72 * Math.sin(sweep) + 0.51 * Math.cos(0.83 * time + b.phase)
      forward
        .set(
          -b.rx * s * b.rate,
          2.1844 * b.rate * Math.cos(sweep) - 0.4233 * Math.sin(0.83 * time + b.phase),
          b.rz * c * b.rate,
        )
        .normalize()
      right.set(forward.z, 0, -forward.x).normalize()
      const lateral = -b.rate * b.rate * (b.rx * c * right.x + b.rz * s * right.z)
      right.applyAxisAngle(forward, -Math.atan2(lateral, 9.81))
      up.crossVectors(forward, right)
      const power = T.MathUtils.smoothstep(Math.cos(time * 1.29 + b.beat), -0.31, 0.37)
      const beat = b.beat + time * (23.6 + 0.91 * Math.sin(b.beat))
      const range = Math.hypot(x - p.x, y - p.y, z - p.z)
      const scale = b.size * T.MathUtils.smoothstep(range, 1.55, 3)
      pose
        .makeBasis(right, up, forward)
        .scale(size.setScalar(scale))
        .setPosition(x, y - 0.022 * power * Math.sin(beat), z)
      for (const pos of contours) point(pos.x, pos.y, pos.z)
      wing(-1, beat, power)
      wing(1, beat, power)
    }
    xyz.needsUpdate = true
  })
}
