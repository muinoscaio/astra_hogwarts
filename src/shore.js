import { PI, group, wall, cyl, roof, trim, box } from './world.js'
import { windowAt } from './art.js'

// The ground beneath this turret now belongs to the continuous lakeside shelf.
export function shore() {
  group('castle')
  const x = 85.47,
    z = 22.79,
    r = 3.04
  cyl(wall, x, -3.24, z, r, 36.48, r, 36)
  cyl(roof, x, 19.59, z, 3.67, 9.17, 0.04, 36)
  for (const y of [-1.46, 4.16, 9, 14.29, 14.72]) cyl(trim, x, y, z, r + 0.06, 0.34, r + 0.28, 36)
  for (let j = 0; j < 9; j++) {
    const a = (j * 2 * PI) / 9,
      X = x + r * Math.sin(a),
      Z = z + r * Math.cos(a)
    for (let k = 0; k < 2; k++) windowAt(X, 6.65 + 4.81 * k, Z, 0.91, 2.58, a, (j + k) % 2, false)
    box(trim, X, 14.09, Z, 0.42, 1.63, 0.431, a)
  }
  group('done')
}
