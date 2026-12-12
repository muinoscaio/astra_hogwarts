import fruitURL from '../assets/art/816624.jpg'
import { residences } from './towers.js'
import { tex } from './craft.js'
import { T, V, PI, scene, canvas, frames, wall } from './world.js'
import art from './paintings.js'
export const entries = []
const colors = [0x90202b, 0x183e37, 0x132d59, 0x95612e]
const element = (id) => document.getElementById(id)
function part(parent, geo, mat, x, y, z) {
  const m = new T.Mesh(geo, mat)
  parent.add(m)
  m.position.set(x, y, z)
  return m
}
const surface = (color) => new T.MeshLambertMaterial({ color })
const image = new Image()
image.src = art[3]
const fruit = new Image()
fruit.src = fruitURL
export const guardReady = Promise.all([image.decode(), fruit.decode()])
export function gates() {
  for (const [i, h] of [
    ...residences,
    { name: 'Kitchens', x: 16.46, y: -7, z: 5, s: 1, side: 1 },
    { name: 'Room of Requirement', x: -27.04, y: 24.5, z: -42, s: 1, side: -1 },
  ].entries()) {
    const { x, y, z, s } = h,
      hinge = new T.Group()
    scene.add(hinge)
    if (h.side) hinge.position.set(x, y, z + h.side * 1.56)
    else hinge.position.set(x - s * 1.56, y, z + s * (i === 0 ? 0.732 : 0.11))
    const door = new T.Group()
    hinge.add(door)
    door.position.x = s * 1.56
    door.rotation.y = s === 1 ? 0 : PI
    const brass = new T.MeshPhongMaterial({ color: 0xd4a252, specular: 0xc8974a })
    const timber = new T.MeshPhongMaterial({ map: tex.woodgrain, color: 0xb8865a })
    const rect = (mat, X, Y, Z, w, H, D) => part(door, new T.BoxGeometry(w, H, D), mat, X, Y, Z)
    if (i === 0 || i === 4) {
      const skin = canvas(500, 650, (c) => {
        c.fillStyle = '#342217'
        c.fillRect(0, 0, 500, 650)
        if (i === 0) c.drawImage(image, 0, 0, 500, 650)
        else {
          c.drawImage(fruit, 0, 103, 500, 444)
          c.strokeStyle = '#ceac67'
          c.lineWidth = 7
          c.strokeRect(3, 103, 494, 444)
        }
      })
      rect(timber, 0, 2.12, 0, 3.21, 4.36, 0.24)
      part(door, new T.PlaneGeometry(2.8, 3.9), new T.MeshBasicMaterial({ map: skin }), 0, 2.12, 0.131)
      for (let a of [-1, 1])
        for (let n = 0; n < 4; n++) {
          const r = 1.408 + n * 0.07
          rect(n === 2 ? timber : brass, a * r, 2.12, 0.143, 0.061, 3.96 + n * 0.13, 0.12)
          rect(n === 2 ? timber : brass, 0, 2.12 + a * (r + 0.536), 0.143, 2 * r, 0.068, 0.12)
        }
      for (let j = 0; j < 36; j++)
        for (let a of [-1, 1])
          part(door, new T.SphereGeometry(0.031, 7, 5), brass, 1.488 * a, 0.19 + j * 0.109, 0.224)
    } else if (i === 1 || i === 5) {
      const m = new T.MeshPhongMaterial({ map: wall.map.clone(), color: 0xffebce })
      m.map.repeat.set(-3.39 / 4.3, 4.82 / 4.3)
      m.map.offset.set((x + 1.695) / 4.3, y / 4.3)
      m.map.needsUpdate = true
      rect(m, 0, 2.41, 0, i === 5 ? 3.1 : 3.39, 4.82, 0.24)
    } else if (i === 2) {
      for (let j = -7; j <= 7; j++) rect(timber, j * 0.217, 2.26, 0, 0.211, 4.51, 0.18)
      for (let a of [-1, 1])
        for (let j of [0, 1, 2]) rect(brass, a * 0.984, 0.48 + j * 1.63, 0.12, 1.104, 0.083, 0.051)
      const head = part(door, new T.SphereGeometry(0.141, 20, 16), brass, 0, 1.974, 0.23)
      head.scale.y = 1.3
      part(door, new T.ConeGeometry(0.08, 0.17, 8), brass, 0, 1.93, 0.4).rotation.x = 1.94
      for (let a of [-1, 1])
        for (let n = 0; n < 9; n++) {
          const wing = part(
            door,
            new T.SphereGeometry(1, 10, 8),
            brass,
            a * (0.15 + n * 0.062),
            1.9 + 0.052 * n,
            0.191,
          )
          wing.scale.set(0.071, 0.34 - 0.019 * n, 0.066)
          wing.rotation.z = -a * (0.32 + n * 0.084)
        }
      part(door, new T.TorusGeometry(0.21, 0.036, 10, 36), brass, 0, 1.561, 0.27)
    } else {
      rect(timber, 0, 2.23, 0, 3.24, 4.46, 0.24)
      for (let row = 0; row < 4; row++)
        for (let j = -1; j <= 1; j++) {
          const X = j * 1.039,
            Y = 0.533 + row * 1.034
          part(door, new T.CylinderGeometry(0.495, 0.49, 0.74, 24), timber, X, Y, 0.444).rotation.x =
            PI / 2
          for (let r of [0.379, 0.466])
            part(door, new T.TorusGeometry(r, 0.028, 7, 26), r < 0.4 ? timber : brass, X, Y, 0.816)
          for (let a of [-1, 1]) rect(timber, X, Y + a * 0.17, 0.822, 0.823, 0.031, 0.033)
          part(
            door,
            new T.CylinderGeometry(0.055, 0.055, 0.11, 10),
            brass,
            X,
            Y + 0.25,
            0.842,
          ).rotation.x = PI / 2
        }
    }
    if (i === 0) {
      door.scale.y = 0.87
      door.position.y = 0.102
      for (const a of [-1, 1]) {
        for (const b of [-1, 1]) {
          const rose = part(
            door,
            new T.TorusGeometry(0.112, 0.031, 7, 18),
            brass,
            1.466 * a,
            2.12 + b * 2.003,
            0.24,
          )
          for (let n = 0; n < 8; n++)
            part(
              door,
              new T.SphereGeometry(0.035, 8, 6),
              brass,
              rose.position.x + 0.109 * Math.cos((n * PI) / 4),
              rose.position.y + 0.111 * Math.sin((n * PI) / 4),
              0.265,
            )
        }
        for (let n = 0; n < 20; n++)
          rect(brass, (n - 9.5) * 0.136, 2.12 + a * 2.04, 0.206, 0.067, 0.084, 0.049).rotation.z = PI / 4
      }
    }
    entries.push({ ...h, i, hinge, open: false, progress: 0 })
  }
}
// Count a pass only after crossing to the opposite side of the tapestry.
export function secretPass(p, door) {
  if (door.open) return false
  if (p.y !== door.y || p.x < -31 || p.x > door.x || Math.abs(p.z - door.z) > 4.7) {
    door.end = 0
    door.passes = 0
    return false
  }
  const dz = p.z - door.z
  if (Math.abs(dz) < 1.42) return false
  const end = Math.sign(dz)
  if (!door.end) door.passes = 0
  else if (end !== door.end) door.passes += 1
  door.end = end
  if (door.passes !== 3) return false
  door.open = true
  return true
}
export function gateAction(p, toggle, notice, snd) {
  const secret = entries[5]
  if (secretPass(p, secret)) {
    snd.chime()
    notice('On your third pass, a door appears opposite the tapestry.')
  }
  const g = entries.find(
    (e) =>
      Math.abs(p.y - e.y) < 0.2 &&
      Math.abs(e.side ? p.z - e.z : p.x - e.x) < (e.i === 5 ? 1.37 : 2.04) &&
      (e.side
        ? Math.abs(p.x - e.x) < (e.i === 5 ? 1.36 : 3.88)
        : Math.abs(p.z - e.z) < (e.s * (p.z - e.z) < 0 ? 1.29 : 4.39)) &&
      !e.open,
  )
  if (!g) return null
  const open = () => {
    g.open = true
    snd.chime()
    notice(g.i === 0 ? '“Correct password. Step through the portrait.”' : 'The passage is open.')
  }
  return [
    [
      'Give the portrait the password',
      'Whisper the password',
      'Answer the riddle',
      'Tap the house rhythm',
      'Tickle the pear',
      'Reveal the Room of Requirement',
    ][g.i],
    () => {
      if (g.i === 2) {
        const quiz = element('riddle')
        quiz.querySelectorAll('button[data-choice]').forEach(
          (b) =>
            (b.onclick = () => {
              if (b.dataset.choice === 'echo') {
                quiz.close()
                open()
              } else
                element('clue').textContent = 'Think of what happens when you call out in the mountains.'
            }),
        )
        toggle(quiz)
      } else open()
    },
  ]
}
export function wand(camera) {
  scene.add(camera)
  const grip = new T.Group()
  camera.add(grip)
  const wood = surface(0x4a2417),
    brass = surface(0xaa783b)
  const stem = part(grip, new T.CylinderGeometry(0.004, 0.016, 0.44, 14), wood, 0, 0.22, 0)
  for (let h of [0.025, 0.046, 0.073, 0.18, 0.196, 0.31])
    part(grip, new T.CylinderGeometry(0.018 - h * 0.03, 0.0185 - h * 0.03, 0.005, 12), brass, 0, h, 0)
  const orb = part(
    grip,
    new T.SphereGeometry(0.009, 12, 8),
    new T.MeshBasicMaterial({ color: 0xf3ffff }),
    0,
    0.441,
    0,
  )
  const map = canvas(128, 128, (c) => {
    const g = c.createRadialGradient(64, 64, 0, 64, 64, 64)
    for (let [s, col] of [
      [0, '#fff'],
      [0.12, '#cffaffee'],
      [0.4, '#80d4ff59'],
      [1, '#83cbff00'],
    ])
      g.addColorStop(s, col)
    c.fillStyle = g
    c.fillRect(0, 0, 128, 128)
  })
  const glow = new T.Sprite(
    new T.SpriteMaterial({ map, transparent: true, blending: T.AdditiveBlending, depthWrite: false }),
  )
  orb.add(glow)
  const sparks = new T.BufferGeometry(),
    P = new Float32Array(72)
  sparks.setAttribute('position', new T.BufferAttribute(P, 3))
  orb.add(
    new T.Points(
      sparks,
      new T.PointsMaterial({
        color: 0xceefff,
        map,
        size: 0.012,
        transparent: true,
        depthWrite: false,
        blending: T.AdditiveBlending,
      }),
    ),
  )
  let last = 0
  frames.push((t, c) => {
    const dt = Math.max(0, Math.min(0.2, t - last))
    last = t
    grip.visible = element('spell').classList.contains('active')
    grip.position.set(0.283 * Math.min(1, c.aspect), -0.254 + 0.003 * Math.sin(t * 2), -0.23)
    grip.quaternion.setFromUnitVectors(
      new V(0, 1, 0),
      new V(-0.245 * Math.min(1, c.aspect), 0.34 + Math.cos(t * 2) * 0.009, -0.94).normalize(),
    )
    glow.scale.setScalar(0.164 + 0.014 * Math.sin(4 * t))
    for (let j = 0; j < 24; j++) {
      const q = (t * 0.61 + 0.771 * j) % 1
      P[j * 3] = Math.sin(j * 5.26 + t) * q * 0.052
      P[j * 3 + 1] = q * 0.027
      P[j * 3 + 2] = q * 0.119
    }
    sparks.attributes.position.needsUpdate = true
    for (let g of entries) {
      if (g.open) g.progress = Math.min(1, g.progress + dt * (g.i === 0 ? 0.62 : 1.05))
      const k = g.progress * g.progress * (3 - 2 * g.progress)
      g.hinge.rotation.y = ((g.side || 0) * PI) / 2 + (g.i === 0 ? -0.515 : 0.5) * PI * k
      if (g.i === 5) {
        g.hinge.rotation.y = -PI / 2
        g.hinge.position.y = g.y - 5 * k
      }
      g.hinge.visible =
        Math.abs(c.position.y - 1.69 - g.y) < 3.6 &&
        Math.abs(c.position.x - g.x) < 34 &&
        Math.abs(c.position.z - g.z) < 22
    }
  })
}
