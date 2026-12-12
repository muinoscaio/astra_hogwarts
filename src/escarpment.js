import { T, add, rocky, group } from './world.js'
import { tex } from './craft.js'
import { stairRuns } from './lake-route.js'
import { plantBank } from './rockwork.js'

const { min, max, sin, cos, abs } = Math
const { smoothstep, lerp, clamp } = T.MathUtils
const low = (a, b, r) => min(a, b) - max(0, r - abs(a - b)) ** 2 / (4 * r)

// Use the distance to the complete stair centreline, including the round
// landings. The grade can meet the masonry without rising through a tread.
function cutForSteps(x, z, y) {
  if (x > 36) return y
  for (const { a, b, len, dx, dz, start, end } of stairRuns) {
    const u = x - a.x,
      v = z - a.z
    const along = clamp(u * dx + v * dz, 0, len)
    const distance = Math.hypot(u - along * dx, v - along * dz)
    const grade = lerp(a.y, b.y, clamp((along - start) / (end - start), 0, 1))
    y = low(y, grade - 0.94 + max(0, distance - 2.32) * 2.46, 1.66)
  }
  return y
}

function elevation(x, z) {
  const east = smoothstep(x, 49, 68)
  const fold = 1.49 * sin(x * 0.19 + z * 0.113) + 0.85 * cos(x * 0.328 - z * 0.272)
  const ledge = z + fold + 0.28 * sin(x * 0.923 - z * 0.49)
  const rise = max(0, ledge - lerp(23.41, 18.2, east))
  const grade = rise * lerp(1.322, 0.891, east)
  // Dipping seams: broad, weathered shelves interleaved with steeper strata.
  const seam = grade + fold * 0.541 + 0.16 * x
  const strata = 0.61 * sin(seam * 0.89) + 0.225 * cos(seam * 1.621)
  const grain = 0.166 * sin(x * 1.73 + z * 0.867) + 0.079 * cos(z * 1.87 - x * 2.056)
  let y = -1.374 - grade + strata + grain - 0.62 * cos(x * 0.34)
  y = low(y, -0.65, 0.66)
  // Feather the shore to below the lake rather than terminating in an open edge.
  y -= 37 * (1 - smoothstep(x, -1.6, 9.7)) + 36 * smoothstep(x, 85, 112)
  y -= east * 21 * (1 - smoothstep(z, 10, 19)) * smoothstep(x, 82, 100)
  const setback = Math.hypot(max(0, abs(x - 43) - 12.42), max(0, 33.08 - z))
  y = low(y, -34.25 + 5.72 * setback, 3.63)
  return cutForSteps(x, z, y)
}

// Sample the rock on all three axes. A per-vertex choice of projection causes
// long triangular texture smears at every change from a bench to a cliff.
export function bedrock() {
  const mat = rocky.clone()
  mat.color.set(0xe0dcdf)
  mat.specular.set(0x111315)
  mat.onBeforeCompile = (shader) => {
    shader.uniforms.heath = { value: tex.moss }
    const varying = 'varying vec3 outcrop, bedding;\n'
    shader.vertexShader =
      varying +
      shader.vertexShader.replace(
        '#include <begin_vertex>',
        '#include <begin_vertex>\noutcrop=position; bedding=normal;',
      )
    shader.fragmentShader =
      varying +
      'uniform sampler2D heath;\n' +
      shader.fragmentShader.replace(
        '#include <map_fragment>',
        `
      vec3 blend=abs(normalize(bedding));
      blend*=blend;
      blend*=blend;
      blend/=max(.0001,blend.x+blend.y+blend.z);
      vec3 p=outcrop*vec3(.104,.194,.104);
      p.y+=.043*sin(p.x*3.19)+p.x*.132;
      vec3 grain=texture2D(map,p.zy).rgb*blend.x+
                 texture2D(map,p.xz).rgb*blend.y+
                 texture2D(map,p.xy).rgb*blend.z;
      vec3 moss=texture2D(heath,outcrop.xz*.16+outcrop.y*.024).rgb;
      float lichen=smoothstep(.405,.897,bedding.y+.71*moss.g+.095*sin(outcrop.x*.93));
      float wet=1.-smoothstep(-31.85,-29.52,outcrop.y);
      vec3 slate=grain*vec3(.93,1.076,1.27);
      diffuseColor.rgb*=mix(slate,moss*vec3(.574,.806,.481),lichen)*mix(1.,.45,wet);
      `,
      )
  }
  mat.customProgramCacheKey = () => 'weatheredBedrock'
  return mat
}

export function escarpment() {
  group('cliffs')
  // One continuous grid from the viaduct to the headland. Its western section
  // carries the steps and its eastern section wraps behind the boathouse.
  const columns = 282,
    rows = 108
  const shelf = new T.PlaneGeometry(1, 1, columns, rows)
  const p = shelf.attributes.position
  for (let j = 0; j <= rows; j++)
    for (let i = 0; i <= columns; i++) {
      const x = -2 + (i * 115) / columns
      const end = smoothstep(x, 51, 75)
      const z = lerp(17, 9, end) + (j * lerp(38, 53, end)) / rows
      p.setXYZ(j * (columns + 1) + i, x, elevation(x, z), z)
    }
  shelf.computeVertexNormals()
  const material = bedrock()
  add(shelf, material, 0, 0, 0)
  plantBank(shelf, material)
  group('done')
}
