// House standards: original embroidered devices on shaped, pleated cloth.
// One cached textile per house. All folds are real geometry, including the hem.
import { T, canvas, PI, add, beam, ring, ball, box } from './world.js'
import { brass } from './craft.js'

const colours = [
  ['Gryffindor', '#961d24', '#500f19', '#f4cc71', '#b68031'],
  ['Slytherin', '#0c5145', '#072f32', '#e8edf2', '#95acb2'],
  ['Ravenclaw', '#193c77', '#0c2047', '#f3c080', '#bb7742'],
  ['Hufflepuff', '#e7ae32', '#b67917', '#352217', '#5b391c'],
]
const TAU = 2 * PI
function rosette(c, x, y, r, col, points = 4) {
  c.beginPath()
  for (let i = 0; i < 2 * points; i++) {
    const angle = (i * PI) / points,
      d = i % 2 ? r * 0.32 : r
    c.lineTo(x + Math.sin(angle) * d, y - Math.cos(angle) * d)
  }
  c.closePath()
  c.fillStyle = col
  c.fill()
}
function device(c, k, light, medium, ink) {
  function patch(col, start, ...points) {
    c.beginPath()
    c.moveTo(...start)
    for (const p of points) {
      if (p.length === 2) c.lineTo(...p)
      else if (p.length === 4) c.quadraticCurveTo(...p)
      else c.bezierCurveTo(...p)
    }
    c.closePath()
    c.fillStyle = col
    c.fill()
  }
  function oval(x, y, w, h, col, a = 0) {
    c.beginPath()
    c.ellipse(x, y, w, h, a, 0, TAU)
    c.fillStyle = col
    c.fill()
  }
  function both(draw) {
    for (const s of [-1, 1]) {
      c.save()
      c.scale(s, 1)
      draw()
      c.restore()
    }
  }
  if (k === 0) {
    // Sword-shaped locks in a lion's mane.
    both(() => {
      patch(
        medium,
        [-1, -155],
        [46, -159, 86, -128],
        [133, -123, 145, -59],
        [169, -17, 135, 54],
        [159, 47],
        [129, 102, 82, 120],
        [95, 96],
        [59, 147, 0, 175],
        [0, -155],
      )
      patch(
        light,
        [-1, -149],
        [34, -139, 58, -106],
        [44, -133],
        [91, -118, 104, -68],
        [130, -63, 150, -22],
        [111, -40],
        [123, -12, 160, 5],
        [148, 29, 123, 37],
        [133, 24],
        [113, 26, 108, 90],
        [88, 113],
        [95, 78],
        [62, 100, 0, 171],
        [16, 103],
        [-1, 111],
      )
      patch(ink, [82, -53], [145, 13, 101, 67], [117, 33], [71, 80], [72, 112], [31, 123], [56, 77])
      oval(78, -69, 34, 37, light, -0.51)
      oval(79, -64, 22, 27, ink, -0.52)
    })
    patch(light, [0, 139], [-67, 66], [-91, -30], [-67, -91], [0, -133], [67, -91], [91, -30], [67, 66])
    both(() => {
      patch(ink, [11, -27], [92, -61], [78, 14], [50, 38], [46, 8], [19, 1])
      patch(light, [28, -17], [65, -31], [53, -8, 28, -17])
      patch(medium, [26, -86], [62, -64], [15, -50], [50, -66])
      patch(ink, [82, 7], [71, 68], [39, 102], [0, 108], [0, 78], [54, 62])
      oval(26, 55, 30, 25, light, -0.13)
      for (let n = 0; n < 3; n++) oval(23 + n * 9, 53 + (n % 2) * 8, 2.5, 2.5, ink)
    })
    patch(ink, [-30, 29], [0, 20, 30, 29], [0, 58])
    patch(ink, [-40, 76], [0, 93, 40, 76], [0, 56])
  } else if (k === 1) {
    // The serpent's coils share a single path, with a fine scaled spine.
    function coil(w, col) {
      c.beginPath()
      c.moveTo(75, -107)
      c.bezierCurveTo(-60, -188, -167, -56, -60, -13)
      c.bezierCurveTo(39, 23, 147, -11, 109, 91)
      c.bezierCurveTo(76, 159, -125, 121, -124, 59)
      c.bezierCurveTo(-124, 14, -41, 19, -21, 61)
      c.lineWidth = w
      c.strokeStyle = col
      c.stroke()
    }
    c.lineCap = 'round'
    coil(55, ink)
    coil(44, medium)
    coil(30, light)
    c.lineCap = 'butt'
    c.setLineDash([2, 12])
    coil(22, '#768e8a')
    c.setLineDash([])
    patch(medium, [-37, 56], [15, 87, 17, 152, -75, 165], [-19, 126, -20, 79, -37, 56])
    patch(light, [-44, 42], [3, 52, 20, 130, -75, 165], [8, 107, -43, 101, -44, 42])
    patch(ink, [37, -105], [83, -141, 140, -91, 145, -53], [126, -35], [74, -62], [41, -68])
    patch(light, [43, -105], [87, -145, 131, -81, 141, -55], [126, -43], [76, -67], [39, -72])
    patch(ink, [78, -97], [112, -78], [91, -71], [80, -81])
    oval(91, -83, 3, 5, light)
    patch(light, [110, -53], [106, -36], [101, -58])
    patch(light, [133, -45], [154, -22], [151, -3], [146, -19], [129, -14], [141, -25], [121, -51])
  } else if (k === 2) {
    both(() => {
      // Primary feathers with distinct slots and a second row of coverts.
      for (let j = 0; j < 9; j++) {
        const x = 149 - j * 4,
          y = -143 + j * 29
        patch(
          j % 2 ? medium : light,
          [0, -31 + j * 6],
          [102, -62 + j * 11, x, y],
          [x + 2, y + 22, 53, 63 - j, 17, 56],
        )
        patch(
          ink,
          [45, -5 + j * 4],
          [102, -16 + j * 9, x, y],
          [x + 2, y + 6, 70, 37 + j * 2, 45, -5 + j * 4],
        )
      }
      patch(light, [12, -30], [46, -74, 82, -70], [117, -70, 130, -115], [121, -47, 21, 43])
      patch(ink, [17, -8], [54, -46, 92, -46], [72, -18, 22, 19])
      patch(medium, [0, 41], [27, 87, 80, 122], [36, 143], [17, 96], [15, 156], [-1, 158])
      patch(light, [16, 32], [47, 49, 48, 60], [67, 55], [52, 71], [63, 82], [33, 74], [18, 53])
    })
    oval(0, 6, 36, 81, light)
    for (let i = 0; i < 4; i++)
      patch(medium, [-20, -18 + i * 19], [0, -1 + i * 19], [20, -18 + i * 19], [0, 6 + i * 19])
    patch(
      light,
      [-41, -45],
      [-14, -117, 24, -115, 46, -91],
      [70, -85, 70, -63],
      [50, -72],
      [27, -69],
      [17, -33],
    )
    patch(ink, [0, -93], [34, -90], [22, -78])
    patch(medium, [24, -71], [48, -73], [29, -62])
  } else {
    const cream = '#fff1b2'
    both(() => {
      oval(99, -72, 44, 48, light, 0.64)
      oval(99, -72, 34, 34, cream)
      oval(99, -72, 25, 27, medium)
    })
    patch(
      light,
      [0, -139],
      [85, -147, 143, -49, 144, 13],
      [127, 4],
      [124, 46, 103, 66],
      [110, 40],
      [38, 143],
      [0, 162],
      [-38, 143],
      [-110, 40],
      [-103, 66],
      [-124, 46, -127, 4],
      [-144, 13],
      [-143, -49, -85, -147, 0, -139],
    )
    both(() => {
      patch(
        cream,
        [-1, -130],
        [48, -131, 61, -95],
        [25, -84, 7, 29, 35, 92],
        [54, 119, 18, 144],
        [-1, 149],
      )
      patch(
        cream,
        [97, -63],
        [131, -8, 102, 57],
        [80, 88, 49, 100],
        [79, 75, 72, 37],
        [101, 19, 93, -11],
      )
      patch(medium, [46, -64], [62, -3, 19, 34], [42, 16, 35, 89], [67, 29, 70, -6])
      oval(59, 7, 18, 12, cream, -0.63)
      oval(57, 7, 13, 11, light, -0.63)
      oval(52, 6, 4, 4, cream)
      for (let j = 0; j < 4; j++) patch(cream, [27, 99 + j * 5], [105, 76 + j * 14], [42, 100 + j * 5])
    })
    oval(0, 116, 36, 20, light)
    oval(0, 108, 23, 5, medium)
  }
}
const standards = []
function cloth(k) {
  if (standards[k]) return standards[k]
  const [name, colour, ink, gilt, shadow] = colours[k]
  const map = canvas(640, 896, (c) => {
    c.fillStyle = colour
    c.fillRect(0, 0, 640, 896)
    c.lineWidth = 1.8
    c.strokeStyle = ink
    for (let y = -50; y < 960; y += 86)
      for (let x = 62; x < 636; x += 86) {
        c.beginPath()
        c.moveTo(x, y - 43)
        c.lineTo(x + 43, y)
        c.lineTo(x, y + 43)
        c.lineTo(x - 43, y)
        c.closePath()
        c.stroke()
        rosette(c, x, y, 9, ink)
      }
    for (const pad of [15, 27, 55]) {
      c.strokeStyle = gilt
      c.lineWidth = pad === 27 ? 7 : 3
      c.strokeRect(pad, pad, 640 - pad * 2, 896 - pad * 2)
    }
    for (let y = 60; y < 860; y += 29) for (let x of [41, 599]) rosette(c, x, y, 7, gilt)
    c.save()
    c.translate(320, 386)
    c.fillStyle = k === 3 ? '#f8c357' : ink
    c.beginPath()
    c.arc(0, 0, 216, 0, TAU)
    c.fill()
    for (let r of [195, 202, 215, 229]) {
      c.strokeStyle = r === 215 ? gilt : shadow
      c.lineWidth = r === 215 ? 6 : 3
      c.beginPath()
      c.arc(0, 0, r, 0, TAU)
      c.stroke()
    }
    for (let j = 0; j < 60; j++) {
      c.rotate(TAU / 60)
      rosette(c, 0, 221, j % 5 ? 3 : 9, gilt)
    }
    device(c, k, gilt, shadow, k === 3 ? '#efb544' : ink)
    c.restore()
    for (let x of [106, 534]) for (let y of [142, 637]) rosette(c, x, y, 31, gilt, 8)
    rosette(c, 320, 111, 32, gilt)
    rosette(c, 320, 804, 24, gilt)
    c.textAlign = 'center'
    c.fillStyle = gilt
    c.font = '54px Cinzel,serif'
    c.fillText(name.toUpperCase(), 320, 729, 486)
    c.strokeStyle = '#fff4cc1c'
    c.lineWidth = 1
    c.beginPath()
    for (let i = 1; i < 640; i += 3) {
      c.moveTo(i, 0)
      c.lineTo(i, 896)
    }
    for (let i = 1; i < 896; i += 4) {
      c.moveTo(0, i)
      c.lineTo(640, i)
    }
    c.stroke()
  })
  standards[k] = new T.MeshPhongMaterial({
    name: name + ' standard',
    map,
    emissiveMap: map,
    emissive: 0x989998,
    specular: 0x251e14,
    shininess: 17,
    vertexColors: true,
    side: T.DoubleSide,
  })
  return standards[k]
}
const mounts = [0xb78245, 0xbbc5c1, brass, 0x7a502a]
// top is the height of the crossbar. The leaf-shaped hem always clears the floor.
export function standard(k, x, top, z, w, h, rot, anchor) {
  const c = Math.cos(rot),
    s = Math.sin(rot),
    metal = mounts[k]
  const place = (u, y, v) => [x + u * c + v * s, top + y, z - u * s + v * c]
  const g = new T.PlaneGeometry(1, 1, 38, 22)
  const p = g.attributes.position
  for (let j = 0; j < p.count; j++) {
    const u = p.getX(j),
      t = 0.5 - p.getY(j)
    const crease = 0.043 * Math.cos(u * 42 + t) + 0.023 * Math.sin(21 * u - 2 * t)
    p.setXYZ(
      j,
      w * u,
      -0.094 -
        h * t +
        0.18 * h * Math.pow(2 * Math.abs(u), 1.1) * Math.pow(t, 6) -
        0.025 * Math.cos(2 * PI * u),
      crease * (0.42 + 0.83 * t),
    )
  }
  g.computeVertexNormals()
  add(g, cloth(k), x, top, z, 1, 1, 1, rot)
  beam(metal, place(-w * 0.5 - 0.126, 0, 0), place(w * 0.5 + 0.126, 0, 0), 0.053)
  for (const a of [-1, 1]) {
    ball(metal, ...place(a * (w * 0.5 + 0.118), 0, 0), 0.082)
    if (anchor > 0) beam(metal, place(a * w * 0.41, 0, 0), place(a * w * 0.41, anchor, 0), 0.026)
    else beam(metal, place(a * w * 0.41, 0, 0), place(a * w * 0.41, 0, anchor), 0.046)
    for (let i = 0; i < 3; i++) {
      const u = a * w * (0.438 - i * 0.169)
      ring(metal, ...place(u, -0.053, 0), 0.071, 0.014, rot + PI / 2)
      box(k === 3 ? 0x513316 : metal, ...place(u, -0.131, 0), 0.09, 0.149, 0.05, rot)
    }
  }
}
