import { racingBroom } from './racing-broom.js'
export { racingBroom }
import { T, scene, PI } from './world.js'
import { tex } from './craft.js'
import { pupil } from './students.js'
import { rings, tints } from './match.js'
const metallic = new T.MeshPhongMaterial({ color: 0xd8a752, shininess: 42, specular: 0xffecad })
const lacquer = new T.MeshPhongMaterial({ color: 0x261217, specular: 0x642a27 })
function part(parent, g, m, x = 0, y = 0, z = 0) {
  const o = new T.Mesh(g, m)
  o.position.set(x, y, z)
  parent.add(o)
  return o
}
function quaffle() {
  const root = new T.Group()
  const leather = new T.MeshPhongMaterial({
    color: 0xc73319,
    map: tex.hide,
    specular: 0x6a4032,
    shininess: 26,
  })
  part(root, new T.SphereGeometry(0.256, 32, 22), leather)
  for (let i = 0; i < 3; i++) {
    const m = part(root, new T.TorusGeometry(0.255, 0.0065, 6, 32), metallic)
    m.rotation.set(i === 0 ? PI / 2 : 0, i === 1 ? PI / 2 : 0, 0)
  }
  for (let i of [-1, 1]) {
    const inset = part(root, new T.SphereGeometry(0.094, 19, 14), lacquer, 0, 0, i * 0.239)
    inset.scale.z = 0.21
    part(root, new T.TorusGeometry(0.094, 0.008, 6, 22), leather, 0, 0, i * 0.24)
  }
  return root
}
export function gear(camera) {
  const broom = racingBroom('view'),
    held = quaffle()
  camera.add(broom, held)
  held.scale.setScalar(0.306)
  broom.scale.setScalar(0.415)
  broom.rotation.y = PI + 0.037
  broom.visible = held.visible = false
  const sport = new T.Group()
  scene.add(sport)
  const ball = quaffle()
  sport.add(ball)
  const snitch = part(
    sport,
    new T.SphereGeometry(0.217, 20, 14),
    new T.MeshBasicMaterial({ color: 0xffd15f }),
  )
  const wings = [-1, 1].map((s) => {
    const wing = new T.Group()
    snitch.add(wing)
    for (let i = 0; i < 6; i++) {
      const m = part(
        wing,
        new T.SphereGeometry(1, 12, 6),
        new T.MeshBasicMaterial({ color: 0xfff4cd }),
        s * (0.6 - i * 0.044),
        0.11 - i * 0.057,
        0,
      )
      m.scale.set(0.481 - i * 0.034, 0.054, 0.017)
      m.rotation.z = s * (0.32 - i * 0.108)
    }
    return wing
  })
  const bludgers = [-1, 1].map(() => {
    const b = part(
      sport,
      new T.SphereGeometry(0.351, 18, 14),
      new T.MeshPhongMaterial({ color: 0x2a2227, shininess: 24 }),
    )
    for (let j = 0; j < 2; j++)
      part(
        b,
        new T.TorusGeometry(0.348, 0.022, 6, 24),
        new T.MeshBasicMaterial({ color: 0xd86438 }),
      ).rotation.x = (j * PI) / 2
    return b
  })
  const bots = []
  const circles = rings[0].map((v) => {
    const m = part(
      sport,
      new T.TorusGeometry(1.795, 0.045, 6, 52),
      new T.MeshBasicMaterial({ color: 0xffda88 }),
    )
    m.position.copy(v)
    return m
  })
  function populate(game) {
    for (const bot of bots) sport.remove(bot)
    bots.length = 0
    for (let i = 1; i < 6; i++) {
      const team = game.teams[game.players[i].team],
        rider = pupil(i + 4, true, team)
      const o = new T.Group()
      sport.add(o)
      o.add(rider.root)
      rider.root.position.y = -0.88
      const stick = racingBroom('rider')
      stick.position.set(0, -0.378, 0.11)
      o.add(stick)
      const tab = part(
        o,
        new T.OctahedronGeometry(0.216, 0),
        new T.MeshBasicMaterial({ color: tints[team] }),
        0,
        1.02,
        0,
      )
      tab.scale.y = 1.56
      bots.push(o)
    }
  }
  function update(game, mounted, t, v, bank) {
    broom.visible = mounted
    const side = Math.min(1, camera.aspect / 0.884)
    broom.position.set(
      (0.147 * side + bank * 0.041) * 0.415,
      (-0.364 + 0.007 * Math.sin(t * 2.2)) * 0.415,
      0.126 * 0.415,
    )
    broom.rotation.x = 0.007 * Math.sin(t * 2.4) + Math.min(v.length(), 44) * 0.00062
    broom.rotation.z = bank
    held.visible = !!game && game.owner === 0 && game.rest <= 0
    held.scale.setScalar(camera.aspect < 0.8 ? 0.224 : 0.306)
    held.position.set(-0.231 * Math.min(camera.aspect, 1), -0.164 + 0.007 * Math.cos(t * 2.1), -0.52)
    held.rotation.y = 0.43 + 0.049 * Math.sin(t)
    held.rotation.x = 0.6
    sport.visible = !!game
    if (!game) return
    for (let i = 1; i < 6; i++) {
      const agent = game.players[i],
        o = bots[i - 1]
      o.position.copy(agent.pos)
      o.position.y += 0.082 * Math.sin(3 * t + i)
      o.rotation.y = agent.heading
    }
    ball.visible = game.owner !== 0
    ball.position.copy(game.ball)
    if (game.owner > 0) ball.position.x += 0.43
    ball.rotation.y = t * 5
    snitch.visible = game.liveSnitch
    snitch.position.copy(game.snitch)
    wings.forEach((w, i) => (w.rotation.z = (i ? 1 : -1) * Math.sin(34 * t) * 0.8))
    bludgers.forEach((b, i) => {
      b.position.copy(game.bludgers[i])
      b.rotation.set(t * 4, t * 6, 0)
    })
    circles.forEach((o) => {
      o.visible = game.owner === 0
      o.scale.setScalar(1 + 0.035 * Math.sin(t * 4))
    })
  }
  return { update, populate }
}
