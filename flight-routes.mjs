import { Vector3 as V } from 'three'
import { clearPath, freeMove, flightRegion, safeDescent } from './src/airspace.js'
import { rings } from './src/match.js'
import { places, scene } from './src/world.js'
import { entries } from './src/spells.js'

// Use the actual in-game meshes in the test browser. Enable props and doors in
// all rooms while probing so the initial view does not affect the measurements.
export function checkFlightRoutes() {
  const fixtures = scene.children.filter((o) => o.userData.region)
  fixtures.push(...entries.map((e) => e.hinge))
  const visibility = fixtures.map((o) => o.visible)
  fixtures.forEach((o) => (o.visible = true))
  try {
    const q = (v) => v.toArray().map((a) => +a.toFixed(3))
    const results = [],
      descentProblems = []
    function travel(label, a, b, speed = 16, fps = 10, rule = 'open') {
      const p = new V(...a),
        to = new V(...b),
        delta = to.clone().sub(p),
        d = delta.length(),
        n = Math.max(1, Math.ceil((d / speed) * fps)),
        vel = delta.clone().normalize().multiplyScalar(speed)
      const hit = clearPath(p, to)
      const region = [flightRegion(p.x, p.y, p.z)]
      let first
      for (let i = 1; i <= n; i++) {
        freeMove(p, vel, d / speed / n)
        const r = flightRegion(p.x, p.y, p.z)
        if (r !== region.at(-1)) region.push(r)
        const expected = new V(...a).addScaledVector(delta, i / n)
        if (!first && p.distanceTo(expected) > 0.007) first = q(p)
      }
      const err = p.distanceTo(to),
        ok = rule === 'open' ? err <= 0.009 && hit : rule === 'solid' ? err > 0.009 && !hit : true
      const row = {
        label,
        ok,
        rule,
        hit,
        to: q(p),
        first,
        region: region.join('>'),
        err: +err.toFixed(3),
      }
      results.push(row)

      return row
    }
    function routes(speed, fps) {
      const go = (label, a, b, mode) => travel(label, a, b, speed, fps, mode)
      go('viaduct', [-15, -18, 66], [15, -18, 66])
      for (const z of [30, 42, 54, 66, 78, 90]) {
        // The first two spans rise from the natural shelf. Their deep sections
        // physically contain boulders. Test the actual opening instead.
        const lower = z === 30 ? -8 : z === 42 ? -12 : -27
        const upper = z < 54 ? -6 : -18
        go('arch under ' + z, [-6.48, upper, z], [6.48, upper, z])
        go('arch reverse ' + z, [6.48, lower, z], [-6.48, lower, z])
      }
      go('viaduct-pier', [-15, -18, 60], [15, -18, 60], 'solid')
      for (const x of [-67.12, -77.42]) {
        go('wood-upper' + x, [x, -3, 17], [x, -3, -5], 'solid')
        go('wood-mid' + x, [x, -4.4, 17], [x, -4.4, -5])
        go('wood-lower' + x, [x, -12, 17], [x, -12, -5])
      }
      go('wood-floor', [-73, 1.4, 5], [-73, -7, 5], 'solid')
      go('sky', [0, 70, 78], [0, 160, 78])
      go('sky-lateral', [-98, 103, -16], [80, 103, -16])
      go('lake', [-59, -31, 67], [53, -31, 67])
      go('lake-east', [51, -31, 88], [54, -31, 59])
      go('water', [37, 2, 71], [37, -48, 71], 'solid')
      go('stone arch', [0, 0.45, 72], [0, 0.45, 4])
      go('east wing', [0, 0.45, 5], [56, 0.45, 5])
      go('west wing', [0, 0.45, 5], [-58, 0.45, 5])
      go('west bridge', [-58, 0.45, 5], [-90, 0.45, 5])
      for (const y of [0.31, 0.71, 1.29]) {
        go('through-castle-' + y, [0, y, 72], [0, y, -47])
        go('entry-' + y, [0, y, 5], [0, y, -18])
        go('back-' + y, [0, y, -47], [0, y, 72])
      }
      go('north exit reverse', [0, 0.51, 122], [0, 0.51, -47])
      go('hall-rise', [0, 0, -18], [0, 6, -18])
      go('hall-ceiling', [0, 0, -18], [0, 30, -18], 'solid')
      go('hall-floor', [0, 5, -18], [0, -10, -18], 'solid')
      go('wing-floor', [31, 2.5, 5], [31, -10, 5], 'solid')
      go('wing-rise', [31, 0, 5], [31, 2.35, 5])
      go('wing-sconce', [31, 0, 5], [31, 3.6, 5], 'solid')
      go('wing-ceiling', [31, 0.31, 5], [31, 30, 5], 'solid')
      go('wing2', [38, 2, 5], [38, 3, 5])
      go('library-crossing', [-39, 14.22, -26], [-68, 14.22, -26])
      go('marble1', [-6, 0.35, -11.85], [-11, 0.35, -11.85])
      go('marble2', [-11, 0.35, -11.85], [-16, 3.85, -11.85])
      go('marble3', [-16, 3.85, -11.85], [-21, 3.85, -11.85])
      go('stairway', [-21, 3.85, -11.85], [-21, 3.85, -16.5])
      go('south exit', [0, 0.5, -47], [0, 0.5, 126])
      go('upper Gryffindor approach', [-29, 24.7, -35.6], [-29, 24.7, -44])
      go('Gryffindor door', [-29, 24.7, -41], [-29, 24.7, -49], 'solid')
      go('potions classroom', [-33, -6.65, 5], [-33, -6.65, -10])
      go('transfiguration', [47, 0.65, -6], [58, 0.65, -6])
      go('greenhouse', [69, 0.65, 7], [69, 0.65, -23])
      go('boat slip', [43, -30.98, 50], [43, -30.98, 35.6])
      go('descending by quay', [43, -12, 48], [43, -31, 48])
      go('ball pitch cross', [22, 0.7, 173], [126, 0.7, 173])
      go('tower interior', [-54, 24.95, -26], [-54, 24.95, -31])
      go('tower outgoing', [-46.4, 24.92, -26], [-54, 24.92, -26])
      go('tower incoming', [-39, 17.88, -26], [-46, 17.88, -26])
      go('stair side left', [-23, 3.7, -20], [-23, 3.7, -15.4])
      go('hall upper', [0, 10, -17], [0, 10, -47], 'solid')
      go('fly in corridor', [0, 0.45, 5], [54, 0.45, 5])
      go('south terrace', [47, 0.34, 5], [58, 0.34, 5])
      go('tower top', [36, 70, -26], [36, 37, -26], 'solid')
      go('sky far', [-168, 143, -107], [186, 143, -107])
      go('covered wooden bridge', [-56, 0.35, 5], [-90, 0.35, 5])
      go('slytherin gate', [-67 / 3, -6.78, 4], [-67 / 3, -6.78, 10], 'solid')
      go('library upper door', [-39, 14.71, -26], [-68, 14.71, -26])
      go('library restricted landing', [-68, 14, -58.35], [-68, 14.34, -58.35])
      go('south-wing', [23, 0.3, 4], [23, 0.3, 18])
      go('broom-lake-west', [-73, -30, 50], [-73, -30, 83])
      go('wax shelf door', [-16.8, -6.41, 5], [-52, -6.41, 5])
      go('east cellar', [17, -6.41, 5], [52, -6.41, 5])
      go('boathouse ceiling', [43, -30.91, 40.04], [43, -19.206, 40.04], 'solid')
      go('pier 1', [36.14, -27.46, 48], [36.14, -34.31, 48], 'solid')
      go('pier 2', [49.86, -27.46, 48], [49.86, -34.31, 48], 'solid')
      go('library aisle', [-68, 14.38, -30], [-68, 14.38, -55])
      go('library-rise', [-68, 14.3, -40], [-68, 18, -40])
      go('grand-rise', [-29, 0, -26], [-29, 23, -26])
      for (let i = 0; i < 2; i++)
        for (let j = 0; j < 3; j++) {
          const { x, y, z } = rings[i][j]
          go('hoop-' + i + '-' + j, [x, y - 1.07, z + 6], [x, y - 1.07, z - 6])
          go('hoop-eye-' + i + '-' + j, [x, y - 1.69, z + 6], [x, y - 1.69, z - 6])
          go('hoop-post-' + i + '-' + j, [x, 1, z + 6], [x, 1, z - 6], 'solid')
        }
      for (const [x, y, z, ground] of [
        [0, 3, 5, 0],
        [0, 4, -18, 0],
        [0, 1, 66, 0],
        [0, 41, 66, 0],
        [32, 24, 14, 0],
        [79, 5, 180, 0],
        [-68, 19, -40, 14],
        [30, 6, 5, 0],
        [31, 3, 5, 0],
        [43, -26, 44.68, -31.274],
      ]) {
        const result = safeDescent(x, z, y, ground)
        const expected = ![30, 31, 32].includes(x)
        if (result !== expected) descentProblems.push({ x, y, z, ground, result, expected })
      }
    }
    routes(18, 10)
    routes(46, 5)
    const spawns = []
    for (const p of places) {
      const a = new V(p.x, p.y, p.z),
        b = a.clone()
      b.y += 0.34
      if (!clearPath(a, b)) spawns.push(p.name)
    }

    return { samples: results.length, failed: results.filter((r) => !r.ok), descentProblems, spawns }
  } finally {
    fixtures.forEach((o, i) => (o.visible = visibility[i]))
  }
}
