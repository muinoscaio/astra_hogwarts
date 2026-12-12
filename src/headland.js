import { T, PI, add, canvas, art, panel, rocky } from './world.js'
import { crag } from './highlands.js'

const { sin, cos, abs, hypot, min, max } = Math
const smooth = T.MathUtils.smoothstep
// Intersect soft coast contours in plan. The footprint continues into the
// southern mountain range, with every exposed rim below the lake bed.
function softMax(a, b, width) {
  const overlap = max(0, width - abs(a - b))
  return max(a, b) + (0.25 * overlap * overlap) / width
}
function boxDistance(x, z, rx, rz) {
  return hypot(max(0, abs(x) - rx), max(0, abs(z) - rz))
}
function openMeadow(x, z) {
  // Keep the buildings, marked approaches, gardens and oval on level ground.
  return min(
    boxDistance(x, z - 126, 23, 28),
    boxDistance(x, z - 179, 5, 30),
    boxDistance(x + 42, z - 151, 23, 9),
    boxDistance(x - 25, z - 162, 23, 15),
    boxDistance(x - 86, z - 173, 42, 2),
    hypot(x + 59, z - 171) - 15,
    hypot(x + 28, z - 121) - 9,
    (hypot((x - 79) / 43, (z - 173) / 69) - 1) * 43,
  )
}
function surface(x, z) {
  const t = smooth(abs(x), 6, 26)
  const bay = min(
    118 + 9 * sin(0.06 * x + 0.24) + 5.4 * sin(0.14 * x) - 2 * cos(0.31 * x),
    103.45 + 0.01 * (x - 79) ** 2,
  )
  // The sweep at the bridge bears the formal garden on its terrace,
  // then rounds into the eastern cove and the Owlery promontory.
  const garden = 98 + 5 * smooth(abs(x), 8, 19) + 31 * smooth(abs(x), 24, 51)
  const western = 109 + 0.043 * (x + 28) ** 2
  const front = min(garden, western, 98 + t * (bay - 98))
  // Leave the lake approach and the space underneath the final arch clear.
  // A narrow inlet beside the bridge separates broad rock shelves. The
  // deeper cove directly below the first-year landing stays open for flight.
  const tip = 71 + 4.13 * sin(0.145 * x) + 2.73 * cos(0.311 * x) + 3.1 * cos(0.073 * x)
  const cove = 88.57 - 0.035 * (x - 52.88) ** 2
  const shore = T.MathUtils.lerp(94.4, max(tip, cove), smooth(abs(x), 7.21, 26.53))
  const roll = smooth(z, 190, 312)
  const west = -119 + 10 * sin(z * 0.045) + 8 * cos(z * 0.107) + 4 * sin(z * 0.209) - roll * 42
  const east = 147 + 14 * sin(z * 0.058) + 6 * cos(z * 0.114) + 3 * sin(z * 0.29) + roll * 28
  const back = 338 + 19 * cos(x * 0.053 + 2.2) + 7 * sin(x * 0.147) - 0.0017 * x * x
  const edge = softMax(
    (west - x) / (28 + 7 * cos(0.08 * z)),
    (x - east) / (27 + 11 * sin(0.079 * z)),
    0.61,
  )
  const cross = softMax((front - z) / max(4, front - shore), (z - back) / 39, 0.85)
  const d = softMax(edge, cross, 2.29)
  const cuts =
    sin(x * 0.56 + z * 0.204) * 0.67 + cos(x * 0.274 - z * 0.16) * 0.88 + 0.35 * sin(1.46 * x + 1.11 * z)
  const away = smooth(openMeadow(x, z), 1.2, 17)
  const hills =
    4 +
    2.6 * sin(x * 0.129 + z * 0.061) +
    2.1 * cos(z * 0.115 - x * 0.04) +
    1.25 * sin(0.237 * x + 0.181 * z)
  const upland = roll * (12 + 8.8 * sin(x * 0.061 + z * 0.046) + 5.27 * cos(0.109 * z) + 1.29 * cuts)
  const crest = away * max(0.1, hills + upland + 0.48 * cuts)
  if (d <= 0) return crest
  if (d >= 1) return -40
  // Bands of jointed schist soften into slopes toward the rear of the peninsula.
  const f = d * d * (3 - 2 * d)
  const fold = sin(PI * f)
  const step = f - 0.034 * sin(f * 6 * PI + cuts * 0.48) * fold
  return crest - (crest + 40) * step + fold * cuts * t * 1.44
}

// Regular samples near paths and tighter contours at the waterline. All Y
// values, including tree roots, are interpolated on the actual two triangles.
const xs = Array.from({ length: 245 }, (_, i) => -244 + i * 2)
const zs = []
const start = 60,
  coast = 66,
  plateau = 130
for (let z = start; z <= 414; z += z >= coast && z < plateau ? 1 : 2) zs.push(z)
const nearRow = zs.indexOf(coast),
  plateauRow = zs.indexOf(plateau)
const width = xs.length,
  rows = zs.length
const field = new Float32Array(width * rows)
for (let j = 0; j < rows; j++)
  for (let i = 0; i < width; i++) field[j * width + i] = surface(xs[i], zs[j])
export function altitude(x, z) {
  const fx = (x + 244) * 0.5,
    fz =
      z <= coast
        ? (z - start) * 0.5
        : z <= plateau
          ? nearRow + z - coast
          : plateauRow + (z - plateau) * 0.5
  const i = Math.floor(fx),
    j = Math.floor(fz)
  if (i < 0 || j < 0 || i >= width - 1 || j >= rows - 1) return -40
  const u = fx - i,
    v = fz - j,
    k = j * width + i
  const a = field[k],
    b = field[k + 1],
    c = field[k + width],
    d = field[k + 1 + width]
  return u + v <= 1 ? a * (1 - u - v) + b * u + c * v : d * (u + v - 1) + b * (1 - v) + c * (1 - u)
}
function hillside(grass) {
  const geo = new T.PlaneGeometry(1, 1, width - 1, rows - 1)
  const p = geo.attributes.position
  for (let j = 0; j < rows; j++)
    for (let i = 0; i < width; i++) {
      const k = j * width + i
      p.setXYZ(k, xs[i], field[k] - 0.035, zs[j])
    }
  geo.computeVertexNormals()
  const hillside = new T.MeshLambertMaterial({ map: grass, vertexColors: true, side: T.DoubleSide })
  hillside.onBeforeCompile = (shader) => {
    shader.uniforms.scree = { value: rocky.map }
    shader.vertexShader =
      'varying vec3 hill,facet;\n' +
      shader.vertexShader.replace(
        '#include <begin_vertex>',
        `
     #include <begin_vertex>
     hill=position; facet=normal;
   `,
      )
    shader.fragmentShader =
      'varying vec3 hill,facet;uniform sampler2D scree;\n' +
      shader.fragmentShader.replace(
        '#include <map_fragment>',
        `
    vec3 n=normalize(facet);
    vec3 w=n*n;w*=w;w/=max(.001,dot(w,vec3(1.)));
    vec3 p=hill/10.56;
    vec3 rock=texture2D(scree,p.xy).rgb*w.z+texture2D(scree,p.zy).rgb*w.x+texture2D(scree,p.xz).rgb*w.y;
    vec2 m=mat2(.811,.585,-.585,.811)*hill.xz;
    float weather=texture2D(scree,m*.0056).g;
    vec3 blades=texture2D(map,p.xz*1.28).rgb;
    float tufts=texture2D(map,m*.038).r;
    float peat=smoothstep(.023,.145,weather+.57*tufts-.066);
    float meadow=smoothstep(.039,.14,tufts+.48*weather-.076);
    vec3 palette=mix(vec3(.565,.846,.571),vec3(1.19,1.325,.77),meadow);
    palette=mix(palette,vec3(.46,.914,.781),peat*.77);
    vec3 heath=blades*palette*vec3(1.19,1.46,1.55);
    float cover=smoothstep(.212,.767,n.y+weather-.048)*smoothstep(-27.,-9.,hill.y+9.*tufts);
    float waterline=mix(.38,1.,smoothstep(-32.,-29.,hill.y+rock.g*8.));
    vec3 schist=rock*vec3(.98,1.08,1.34)*waterline;
    diffuseColor.rgb*=mix(schist,heath,cover);
   `,
      )
  }
  hillside.customProgramCacheKey = () => 'heathAndScree'
  add(geo, hillside, 0, 0, 0)
}

function heather(random) {
  const mat = art(
    canvas(256, 180, (c) => {
      c.lineCap = 'round'
      for (let j = 0; j < 96; j++) {
        const x = 128 + (random() - 0.5) * 221,
          h = (43 + 100 * random()) * Math.sqrt(1 - ((x - 128) / 123) ** 2)
        c.beginPath()
        c.moveTo(128, 179)
        c.lineTo(x, 169 - h)
        c.strokeStyle = '#4a4627'
        c.lineWidth = 3
        c.stroke()
        for (let i = 0; i < 14; i++) {
          const t = 0.45 + 0.55 * random()
          c.fillStyle = i > 10 && j % 3 === 0 ? '#ab8498' : t > 0.83 ? '#82914d' : '#4c602a'
          c.beginPath()
          c.ellipse(
            128 + t * (x - 128) + random() * 9 - 5,
            172 - t * h,
            3 + random() * 2,
            6,
            random() * 3,
            0,
            2 * PI,
          )
          c.fill()
        }
      }
    }),
    true,
  )
  mat.alphaTest = 0.37
  return mat
}

export function headland(grass) {
  hillside(grass)
  let seed = 65819
  const random = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
  const outcrop = crag(),
    leaf = heather(random)
  for (let i = 0; i < 7300; i++) {
    const x = -210 + random() * 422,
      z = i < 3900 ? 73 + random() * 58 : 75 + random() * 302
    if (abs(x) < 8.62 || openMeadow(x, z) < 4) continue
    const y = altitude(x, z)
    if (y < -33 || (z < 96 && abs(x - 67) < 48)) continue
    const r = 0.32 + 1.51 * random()
    const flat =
      abs(altitude(x + 1, z) - altitude(x - 1, z)) + abs(altitude(x, z + 1) - altitude(x, z - 1))
    const patch = sin(z * 0.203 + x * 0.11) + 0.72 * sin(x * 0.321 - z * 0.05) + 0.52 * sin(z * 0.46)
    if (y < -0.27 || (flat > 1.1 && patch > 1)) {
      if (random() > (y > -25 ? 0.235 : 0.68)) continue
      add(
        outcrop,
        rocky,
        x,
        y - 0.396 * r,
        z,
        r * 1.68,
        r * (0.57 + 0.66 * random()),
        r,
        random() * PI,
        0.74 + 0.68 * random(),
        0.127,
        0.165,
      )
    } else if (flat < 1.24 && patch > 0.53 && y > -0.15) {
      const h = 0.361 + 0.65 * random(),
        angle = PI * random()
      for (let j = 0; j < 3; j++)
        panel(leaf, x, y + h * 0.35, z, h * 1.98, h, angle + (j * PI) / 3, 0.75 + 0.46 * random(), -0.24)
    }
  }
}
