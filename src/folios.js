import { T, PI, scene, frames, visibleAreas, canvas } from './world.js'

const { sin, cos } = Math,
  tau = 2 * PI
let binding
function illuminated() {
  if (binding) return binding
  // Two engraved pages and the leather, gilt and ribbon share one atlas.
  const map = canvas(1536, 1024, (c) => {
    let seed = 167
    const rng = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
    const pen = '#453022',
      red = '#892f25',
      gold = '#dca54c',
      blue = '#17304b'
    function circle(x, y, r, col, w = 2, fill = false) {
      c.beginPath()
      c.arc(x, y, r, 0, tau)
      if (fill) {
        c.fillStyle = col
        c.fill()
      } else {
        c.lineWidth = w
        c.strokeStyle = col
        c.stroke()
      }
    }
    function star(x, y, r, col) {
      c.beginPath()
      for (let i = 0; i < 16; i++) {
        const a = (i * PI) / 8,
          d = r * (i % 2 ? 0.217 : i % 4 ? 0.597 : 1)
        c.lineTo(x + cos(a) * d, y + sin(a) * d)
      }
      c.closePath()
      c.fillStyle = col
      c.fill()
    }
    function label(text, x, y, size, col = pen, italic = false) {
      c.font = (italic ? 'italic ' : '') + size + 'px Georgia, serif'
      c.textAlign = 'center'
      c.fillStyle = col
      c.fillText(text, x, y, 407)
    }
    for (let i = 0; i < 3; i++) {
      c.save()
      c.translate(i * 512, 0)
      const leather = i === 2
      const grad = c.createLinearGradient(0, 0, 512, 0)
      const hues = leather
        ? ['#3a1114', '#83392c', '#491318']
        : i === 1
          ? ['#9b6139', '#f7db9c', '#eed09a']
          : ['#e3bd7b', '#f8dfae', '#a6754e']
      hues.forEach((s, j) => grad.addColorStop(j === 1 ? 0.42 : j * 0.5, s))
      c.fillStyle = grad
      c.fillRect(0, 0, 512, 720)
      for (let j = 0; j < 22137; j++) {
        c.fillStyle = j % 3 === 0 ? '#37251522' : '#ffefae2c'
        c.fillRect(rng() * 512, rng() * 720, rng() * 3.6, 1.5)
      }
      for (const inset of [17, 24, 36]) {
        c.strokeStyle = leather ? gold : inset === 24 ? gold : red
        c.lineWidth = inset === 24 ? 4 : 1.5
        c.strokeRect(inset, inset, 512 - 2 * inset, 720 - 2 * inset)
      }
      for (let x of [42, 470])
        for (let y of [42, 678]) {
          circle(x, y, 19, leather ? blue : red, 2, true)
          star(x, y, 28, gold)
        }
      if (i === 0 || leather) {
        circle(256, 361, 199, leather ? gold : red, 5)
        circle(256, 361, 190, blue, 1, true)
        for (let r of [50, 104, 159, 170, 186]) circle(256, 361, r, gold, 1.4)
        for (let j = 0; j < 180; j++) {
          const t = tau * rng(),
            r = 174 * Math.sqrt(rng())
          star(256 + cos(t) * r, 361 + sin(t) * r, 1 + 7 * rng(), '#fae6b2')
        }
        for (let j = 0; j < 12; j++) {
          const a = (j * PI) / 6
          circle(256 + cos(a) * 136, 361 + sin(a) * 136, 12, gold, 1, true)
          if (j)
            circle(256 + cos(a) * 136 + 8 * cos(a), 361 + sin(a) * 136 + 8 * sin(a), 11, blue, 1, true)
        }
        star(256, 361, 122, gold)
        star(256, 361, 68, '#ffedbb')
        circle(256, 361, 16, red, 1, true)
        if (leather)
          for (let j = 0; j < 4; j++) {
            c.save()
            c.translate(j % 2 ? 454 : 58, j < 2 ? 58 : 662)
            c.scale(j % 2 ? -1 : 1, j < 2 ? 1 : -1)
            c.strokeStyle = gold
            c.lineWidth = 5
            c.beginPath()
            c.moveTo(0, 174)
            c.bezierCurveTo(81, 149, -37, 98, 52, 48)
            c.quadraticCurveTo(93, 6, 156, 18)
            c.stroke()
            star(52, 48, 29, gold)
            c.restore()
          }
        else {
          label('THE CELESTIAL ATLAS', 256, 101, 30, red)
          label('The long night of midsummer', 256, 617, 26, pen, true)
          label('XIV', 256, 664, 18, red)
        }
      } else {
        label('Of Wandering Books', 256, 112, 39, red, true)
        label('CHAPTER  VII', 256, 160, 21)
        const text = [
          'When the hour grows late,',
          'even the quietest books',
          'unfold their silent wings.',
          '',
          'Walk west between the shelves.',
          'Watch for a thread of gold.',
          'The atlas knows a doorway',
          'that no map will show.',
        ]
        text.forEach((s, j) => label(s, 256, 223 + 43 * j, 28, j === 5 ? red : pen, true))
        for (let j = -2; j <= 2; j++) star(256 + j * 47, 608, 24 - 5 * Math.abs(j), j === 0 ? red : gold)
        label('XV', 256, 664, 18, red)
      }
      c.restore()
    }
    c.fillStyle = '#cd9c57'
    c.fillRect(0, 720, 512, 304)
    for (let i = 0; i < 96; i++) {
      c.fillStyle = i % 4 ? '#fce5a6' : '#9c6a39'
      c.fillRect(0, 721 + i * 3.21, 512, 0.5 + rng() * 2.17)
    }
    c.fillStyle = '#8d1622'
    c.fillRect(512, 720, 512, 304)
    c.fillStyle = '#f7c459'
    c.fillRect(552, 720, 28, 304)
    c.fillRect(956, 720, 28, 304)
    c.fillRect(1024, 720, 512, 304)
  })
  binding = new T.MeshPhongMaterial({
    map,
    emissiveMap: map,
    emissive: 0x998870,
    side: T.DoubleSide,
    specular: 0x3e2a16,
    shininess: 20,
  })
  return binding
}

function volume(flying) {
  const positions = [],
    uv = [],
    indices = [],
    strips = []
  // The gutter stays fixed. Compute the same curved fore-edge for every
  // face of the page block so it remains closed as the covers flap.
  function patch(n, m, tile, fn, flip = false) {
    const base = positions.length / 3
    const x = (tile % 3) * 512 + 4,
      y = tile >= 3 ? 727 : 4
    for (let j = 0; j <= m; j++)
      for (let i = 0; i <= n; i++) {
        const u = i / n,
          v = j / m
        uv.push((x + 504 * (flip ? 1 - u : u)) / 1536, 1 - (y + (tile >= 3 ? 288 : 712) * v) / 1024)
        positions.push(0, 0, 0)
        if (i < n && j < m) {
          const k = base + j * (n + 1) + i
          indices.push(k, k + n + 1, k + 1, k + 1, k + n + 1, k + n + 2)
        }
      }
    strips.push({ base, n, m, fn })
  }
  let flap = 0,
    turn = 0,
    beat = 0
  const g = new T.BufferGeometry()
  let pos
  for (const s of [-1, 1]) {
    function point(i, u, v, layer) {
      const board = layer < 0
      const x = u * (board ? 0.602 : 0.568),
        z = (v - 0.5) * (board ? 0.795 : 0.75)
      const y = board
        ? layer === -1
          ? -0.075
          : -0.106
        : layer * (0.081 * sin(PI * u * 0.961) + 0.037 * u + 0.009 * cos(v * PI) * sin(u * PI)) -
          0.068 * (1 - layer)
      const a = flap + (flying ? 0.084 * sin(beat - 1.47 * u + 0.41 * v) : 0.028) * u
      pos.setXYZ(i, s * (x * cos(a) - y * sin(a)), 0.108 + y * cos(a) + x * sin(a), z)
    }
    for (const k of [-2, -1, 1])
      patch(12, 4, k === 1 ? (s === 1 ? 1 : 0) : 2, (i, u, v) => point(i, u, v, k), s < 0)
    patch(8, 2, 3, (i, u, v) => point(i, 1, u, v))
    patch(8, 1, 5, (i, u, v) => point(i, 1, u, -1 - v))
    for (const edge of [0, 1]) {
      patch(12, 2, 3, (i, u, v) => point(i, u, edge, v))
      patch(12, 1, 5, (i, u, v) => point(i, u, edge, -1 - v))
    }
    if (flying)
      patch(
        12,
        4,
        s === 1 ? 1 : 0,
        (i, u, v) => {
          point(i, u, v, 1)
          pos.setY(i, pos.getY(i) + u * (0.043 + 0.024 * sin(beat * 1.24 + u * 2.11 + s * v)))
        },
        s < 0,
      )
  }
  if (flying)
    patch(14, 5, 0, (i, u, v) => {
      const angle = PI * turn + flap * (1 - 2 * turn) + 0.14 * sin(PI * turn) * (u - 0.6 + v)
      pos.setXYZ(
        i,
        0.549 * u * cos(angle),
        0.121 + 0.549 * u * sin(angle) + 0.145 * sin(2.514 * u),
        0.722 * (v - 0.5),
      )
    })
  patch(8, 8, 2, (i, u, v) => {
    const a = u * PI
    pos.setXYZ(i, 0.064 * cos(a), 0.052 - 0.053 * sin(a), 0.8 * (v - 0.5))
  })
  for (const z of [-0.346, -0.263, 0.263, 0.346])
    patch(8, 1, 5, (i, u, v) => {
      const a = u * PI
      pos.setXYZ(i, 0.067 * cos(a), 0.053 - 0.059 * sin(a), z + 0.021 * (v - 0.5))
    })
  patch(2, 14, 4, (i, u, v) => {
    const bend = Math.max(0, (v - 0.69) / 0.31),
      flick = flying ? sin(beat - v * 5) : 0
    pos.setXYZ(
      i,
      0.014 + (u - 0.5) * 0.039 + 0.053 * bend * flick,
      0.117 - 0.154 * bend * bend + 0.028 * flick * bend,
      -0.33 + 0.97 * v - 0.124 * bend,
    )
  })
  pos = new T.Float32BufferAttribute(positions, 3)
  if (flying) pos.setUsage(T.DynamicDrawUsage)
  g.setAttribute('position', pos)
  g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  g.setIndex(indices)
  const mesh = new T.Mesh(g, illuminated())
  function flex(time) {
    beat = time * 4.1
    flap = flying ? 0.18 + 0.468 * sin(beat) : 0.021
    turn = 0.5 + 0.5 * Math.tanh(3.8 * sin(time * 1.38))
    for (const { base, n, m, fn } of strips) {
      let i = base
      for (let v = 0; v <= m; v++) for (let u = 0; u <= n; u++) fn(i++, u / n, v / m)
    }
    pos.needsUpdate = true
    g.computeVertexNormals()
  }
  flex(0)
  g.boundingSphere = new T.Sphere(new T.Vector3(), 0.918)
  return { mesh, flex }
}
export function openVolume() {
  return volume(false).mesh
}

function route(i, t) {
  if (i === 0)
    return [
      -68 + 0.94 * sin(0.657 * t),
      16.83 + 0.217 * sin(1.49 * t),
      -35.54 + 0.686 * cos(0.657 * t),
      0.274 * sin(0.674 * t),
    ]
  if (i === 1 || i === 2) {
    const s = i === 1 ? 1 : -1
    return [
      -68 + s * (2.508 + 1.014 * cos(t * 0.683)),
      17.832 + 0.711 * sin(t * 0.918),
      -43 + s * 4.634 * sin(t * 0.683),
      s * 0.83 + 0.73 * sin(t * 0.683),
    ]
  }
  if (i === 3)
    return [
      -68 + 2.634 * sin(t * 0.761),
      17.23 + 0.331 * sin(1.73 * t),
      -51.12 + 0.636 * cos(0.761 * t),
      0.944 * sin(t * 0.813),
    ]
  if (i === 4) {
    const a = (1 - cos(t * 0.643)) * 0.5
    return [
      -68 - 5.09 * T.MathUtils.smoothstep(a, 0.49, 1),
      16.325 + 0.156 * sin(2.16 * t),
      -59.278 - 4.52 * T.MathUtils.smoothstep(a, 0, 0.5),
      1.26 * a,
    ]
  }
  const a = t * 0.632 + (i === 5 ? 0 : PI)
  return [-82.5 + 2.89 * cos(a), 17.64 + 0.426 * sin(a * 2), -63.8 + 2.89 * sin(a), -a + 0.926]
}

export function flyingBooks() {
  const flock = new T.Group()
  scene.add(flock)
  const books = [0.87, 0.816, 0.724, 0.76, 0.717, 0.866, 0.746].map((scale, i) => {
    const { mesh, flex } = volume(true)
    flock.add(mesh)
    return { mesh, flex, scale, i }
  })
  const trail = new T.BufferGeometry(),
    count = 17
  const dots = new T.BufferAttribute(new Float32Array(books.length * count * 3), 3).setUsage(
    T.DynamicDrawUsage,
  )
  trail.setAttribute('position', dots)
  const sparks = canvas(64, 64, (c) => {
    const gradient = c.createRadialGradient(32, 32, 0, 32, 32, 31)
    gradient.addColorStop(0, '#fffef2')
    gradient.addColorStop(0.203, '#ffebaf')
    gradient.addColorStop(0.43, '#ffae4c6c')
    gradient.addColorStop(1, '#ff9c3a00')
    c.fillStyle = gradient
    c.fillRect(0, 0, 64, 64)
  })
  const dust = new T.Points(
    trail,
    new T.PointsMaterial({
      map: sparks,
      size: 0.063,
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
    }),
  )
  dust.frustumCulled = false
  flock.add(dust)
  frames.push((t, camera) => {
    const p = camera.position
    flock.visible = visibleAreas.has('archive') && p.x < -50 && p.z < -23 && p.y > 13 && p.y < 26
    if (!flock.visible) return
    let n = 0
    for (const { mesh, flex, scale, i } of books) {
      const [x, y, z, heading] = route(i, t)
      mesh.position.set(x, y, z)
      const d = mesh.position.distanceTo(p)
      mesh.visible = d < 24 && d > 0.685
      if (!mesh.visible) continue
      mesh.scale.setScalar(scale * T.MathUtils.smoothstep(d, 0.68, 1.289))
      mesh.rotation.set(0.56 + 0.14 * sin(t * 1.19 + i), heading, 0.245 * sin(t * 1.06 + i), 'YXZ')
      flex(t * (1 + 0.036 * i) + 2.69 * i)
      for (let j = 0; j < count; j++) {
        const a = (t * 0.858 + j * 0.618) % 1
        const [X, Y, Z] = route(i, t - a * 0.858)
        dots.setXYZ(
          n++,
          X + (0.151 + a * 0.331) * sin(j * 7.14 + t * 0.59),
          Y - 0.537 * a + 0.092 * cos(j * 44),
          Z + 0.22 * cos(j * 7.621 - t * 0.436),
        )
      }
    }
    trail.setDrawRange(0, n)
    dots.needsUpdate = true
  })
}
