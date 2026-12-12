import { night } from './night.js'
import {
  T,
  PI,
  scene,
  rocky,
  add,
  range,
  box,
  cyl,
  wall,
  stone,
  roof,
  iron,
  trim,
  ball,
  canvas,
} from './world.js'
import { windowAt } from './art.js'
import { brass } from './craft.js'
const tau = PI * 2
// All elevations, including the canopy, use the same linear colour space and
// the same aerial perspective. Valley mist settles well below the summits.
const atmosphere = `
uniform float night;
uniform vec3 haze;
varying vec3 world;
vec3 highlandLight(vec3 base){
  vec3 path=world-cameraPosition;
  float d=length(path);
  float valley=1.-smoothstep(-28.,25.,world.y);
  float falloff=d*(.00124+d*.0000094+valley*.00126);
  float fog=.963*(1.-exp(-falloff));
  float west=smoothstep(.15,.98,-path.x/max(1.,d));
  vec3 mist=haze*mix(vec3(.74,.803,.96),vec3(1.21,1.03,.928),west*(1.-night));
  vec3 diffuse=mix(base,base*vec3(.126,.232,.412),night);
  return mix(diffuse,mist,fog);
}`

function firAtlas(random) {
  return canvas(768, 384, (c) => {
    c.lineCap = 'round'
    function stroke(x, y, u, v, w, color) {
      c.strokeStyle = color
      c.lineWidth = w
      c.beginPath()
      c.moveTo(x, y)
      c.lineTo(u, v)
      c.stroke()
    }
    for (let i = 0; i < 4; i++) {
      const x0 = i * 192 + 96,
        lean = (random() - 0.5) * 17
      stroke(x0, 382, x0 + lean, 10, 6, '#666666')
      for (let k = 0; k < 105; k++) {
        const t = 0.92 - k / 115
        const x = x0 + lean * (1 - t),
          y = t * 364 + 12
        const side = k % 2 ? -1 : 1
        const width = side * (4 + Math.pow(t, 0.67) * (67 + i * 4)) * (0.47 + 0.53 * random())
        const drop = (random() * 0.29 + 0.1) * Math.abs(width)
        stroke(x, y, x + width, y + drop, 3 + t * 4, '#626262')
        for (let b = 0; b < 11; b++) {
          const a = b / 11,
            tx = x + width * a,
            ty = y + drop * a
          const color = ['#565656', '#878787', '#a6a6a6', '#c8c8c8'][Math.floor(random() * 4)]
          stroke(tx, ty, tx + width * 0.146, ty - 2 - random() * 13, 4.7, color)
          stroke(tx, ty, tx + width * 0.114, ty + 4 + random() * 8, 3.2, '#5e5e5e')
        }
      }
    }
  })
}

export function highlands() {
  const skyHaze = { value: scene.fog.color }
  const material = new T.ShaderMaterial({
    side: T.DoubleSide,
    uniforms: { night, haze: skyHaze, stones: { value: rocky.map } },
    vertexShader: `attribute float woods; varying float cover;varying vec3 world,normalW;
   void main(){ world=position;normalW=normal;cover=woods;
     gl_Position=projectionMatrix*viewMatrix*vec4(world,1.); }`,
    fragmentShader:
      atmosphere +
      `uniform sampler2D stones;varying vec3 normalW;varying float cover;
 void main(){
   vec3 n=normalize(normalW);if(n.y<0.)n=-n;
   vec3 blend=n*n;
   vec3 st=world*.043;
   vec3 tex=blend.z*texture2D(stones,st.xy).rgb+blend.y*texture2D(stones,st.xz).rgb+blend.x*texture2D(stones,st.zy).rgb;
   float key=.39+.794*max(dot(n,normalize(vec3(-.76,.47,.29))),0.);
   vec3 slate=vec3(.038,.044,.051)+tex*vec3(.324,.301,.242);
   vec3 heath=vec3(.063,.081,.046)+tex*vec3(.152,.171,.122);
   vec3 rock=mix(slate,heath,smoothstep(.38,.866,n.y));
   vec3 canopy=vec3(.013,.027,.021)+tex*vec3(.056,.098,.074);
   rock=mix(rock,canopy,.88*smoothstep(.01,1.,cover));
   float snow=smoothstep(57.,83.,world.y+tex.r*27.)*smoothstep(.36,.892,n.y);
   vec3 land=mix(rock,vec3(.708,.71,.72),snow)*key;
   gl_FragColor=vec4(highlandLight(land),1.);
   #include <colorspace_fragment>
 }`,
  })
  const { sin, cos } = Math
  const n = 590,
    m = 28,
    stride = n + 1
  const bands = []
  for (let j = 0; j < 3; j++) {
    const geo = new T.PlaneGeometry(1, 1, n, m)
    const p = geo.attributes.position,
      woods = new Float32Array(p.count)
    for (let i = 0; i <= n; i++) {
      const a = (i / n) * tau,
        stretch = Math.max(0, cos(a))
      const R = 139 + j * 83 + stretch * 214
      const H =
        18 +
        25 * j +
        10 * sin(4 * a + j * 3.1) +
        8 * sin(a * 11 + j) +
        4 * cos(18 * a + j * 2) +
        2.3 * sin(34 * a) +
        1.16 * sin(78 * a + j)
      for (let k = 0; k <= m; k++) {
        const t = k / m
        const r = R + t * 99 + 6 * cos(9 * a + t * 2) + 2 * sin(21 * a + t * 4)
        const x = sin(a) * r,
          z = cos(a) * r
        const fold =
          sin(19 * a + 3 * t) * 3.1 + 1.84 * sin(63 * a - 6 * t) + 0.53 * sin(131 * a + 11 * t)
        // Sink the skirt and keep every crest clear of the flying volume.
        const h = -43 + (H + 43) * sin(t * PI * 0.656) + fold - 58 * T.MathUtils.smoothstep(t, 0.89, 1)
        const margin = Math.max(-122 - x, x - 148, -104 - z, z - 267, 0)
        p.setXYZ(i + k * stride, x, Math.min(h, -12 + margin * 0.98), z)
      }
    }
    geo.setAttribute('woods', new T.BufferAttribute(woods, 1))
    geo.computeVertexNormals()
    scene.add(new T.Mesh(geo, material))
    bands.push({ p, woods })
  }
  let seed = 87615
  const random = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
  const instances = []
  // Keep six world RNG samples per grove, as before. Use an independent
  // sequence only for the individual trees within each irregular stand.
  for (let j = 0; j < 320; j++) {
    const centre = ((j + range(0, 1)) * n) / 320
    const row = range(4.7, 21),
      size = range(3.2, 6.7),
      radius = range(1.6, 4.9)
    const count = Math.floor(range(9, 27)),
      aspect = range(0.364, 0.641)
    const level = j % 7 === 0 ? 1 : 0
    const { p, woods } = bands[level]
    for (let l = 0; l < count; l++) {
      const a = random() * tau,
        r = radius * Math.sqrt(random())
      const col = (centre + r * sin(a) + n) % n
      const v = Math.max(2.8, row + r * cos(a) * 0.747)
      const index = Math.floor(col) + Math.floor(v) * stride
      const u = col % 1,
        w = v % 1
      // Sample the actual triangle, not an approximate height function.
      const upper = u + w > 1
      const A = upper ? index + stride + 1 : index,
        B = index + 1,
        C = index + stride
      const wa = upper ? u + w - 1 : 1 - u - w,
        wb = upper ? 1 - w : u,
        wc = upper ? 1 - u : w
      const X = p.getX(A) * wa + p.getX(B) * wb + p.getX(C) * wc
      const Y = p.getY(A) * wa + p.getY(B) * wb + p.getY(C) * wc
      const Z = p.getZ(A) * wa + p.getZ(B) * wb + p.getZ(C) * wc
      if (Y < -30.95 || Y > 34 + random() * 9) continue
      const h = size * (0.69 + 0.57 * random())
      instances.push(X, Y - 0.17 * h, Z, h, aspect, 0.69 + 0.56 * random(), Math.floor(random() * 4))
      woods[A] = Math.min(1, woods[A] + 0.66)
      woods[B] = Math.min(1, woods[B] + 0.66)
      woods[C] = Math.min(1, woods[C] + 0.66)
    }
  }
  // One draw for the whole forest. Only the upright silhouette turns with the
  // observer. Each trunk keeps its world position as the player flies around it.
  const trees = new T.InstancedBufferGeometry().copy(new T.PlaneGeometry())
  const data = new T.InstancedInterleavedBuffer(Float32Array.from(instances), 7)
  trees.setAttribute('rootHeight', new T.InterleavedBufferAttribute(data, 4, 0))
  trees.setAttribute('form', new T.InterleavedBufferAttribute(data, 3, 4))
  trees.instanceCount = instances.length / 7
  const grove = new T.Mesh(
    trees,
    new T.ShaderMaterial({
      uniforms: { night, haze: skyHaze, needles: { value: firAtlas(random) } },
      side: T.DoubleSide,
      vertexShader: `attribute vec4 rootHeight;attribute vec3 form;
     varying vec3 world; varying vec2 coord; varying float tone;
     void main(){
       vec2 side=normalize(vec2(cameraPosition.z-rootHeight.z,rootHeight.x-cameraPosition.x)+.0001);
       world=rootHeight.xyz+rootHeight.w*vec3(side.x*position.x*form.x,uv.y,side.y*position.x*form.x);
       coord=vec2((uv.x+form.z)*.25,uv.y);tone=form.y;
       gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);
     }`,
      fragmentShader:
        atmosphere +
        `uniform sampler2D needles; varying vec2 coord; varying float tone;
     void main(){
       vec4 mask=texture2D(needles,coord);
       if(mask.a<.31)discard;
       vec3 base=mix(vec3(.012,.019,.02),vec3(.067,.112,.068),mask.r*coord.y)*tone;
       gl_FragColor=vec4(highlandLight(base),1.);
       #include <colorspace_fragment>
     }`,
    }),
  )
  grove.frustumCulled = false
  scene.add(grove)
}
export function crag() {
  const g = new T.SphereGeometry(1, 11, 8),
    p = g.attributes.position
  for (let i = 0; i < p.count; i++) {
    let x = p.getX(i),
      y = p.getY(i),
      z = p.getZ(i)
    const r = 1 + 0.082 * Math.sin(x * 6 + z * 4) + 0.048 * Math.cos(y * 9 - x * 5 + z * 11)
    p.setXYZ(i, x * r, Math.sign(y) * Math.abs(y) ** 0.73 + r * 0.18 - 0.18, z * r)
  }
  g.computeVertexNormals()
  return g
}
function ridge(x, y, z, width, length, h, rot) {
  const u = Math.cos(rot),
    v = Math.sin(rot),
    slope = Math.atan2(h, width / 2)
  for (let s of [-1, 1]) {
    box(
      roof,
      x + s * u * width * 0.25,
      y + h * 0.5,
      z - s * v * width * 0.25,
      Math.hypot(h, width / 2) + 0.28,
      0.225,
      length + 0.65,
      rot,
      1,
      0,
      -s * slope,
    )
    const shape = new T.Shape()
    shape.moveTo(-width / 2, 0)
    shape.lineTo(0, h)
    shape.lineTo(width / 2, 0)
    shape.closePath()
    add(
      new T.ShapeGeometry(shape),
      wall,
      x + v * s * length * 0.5,
      y,
      z + u * s * length * 0.5,
      1,
      1,
      1,
      rot,
    )
    box(
      trim,
      x + s * u * width * 0.5,
      y - 0.11,
      z - s * v * width * 0.5,
      0.345,
      0.305,
      length + 0.87,
      rot,
    )
    for (let n = 0; n <= 7; n++) {
      const t = (n / 7 - 0.5) * length
      box(
        iron,
        x + s * u * width * 0.25 + v * t,
        y + h * 0.5 + 0.11,
        z - s * v * width * 0.25 + u * t,
        Math.hypot(h, width / 2) + 0.35,
        0.131,
        0.127,
        rot,
        1,
        0,
        -s * slope,
      )
    }
  }
  box(iron, x, y + h + 0.12, z, 0.28, 0.25, length + 0.81, rot)
  for (let a of [-1, 1]) {
    cyl(iron, x + v * a * length * 0.5, y + h + 0.88, z + u * a * length * 0.5, 0.108, 1.76, 0.028, 10)
    ball(brass, x + v * a * length * 0.5, y + h + 0.29, z + u * a * length * 0.5, 0.165)
  }
}
export function roofscape() {
  for (let a of [-1, 1]) {
    if (a > 0) {
      box(wall, 34.65, 18.389, 15.184, 34.26, 1.824, 20.375)
      ridge(34.65, 19.263, 15.187, 21.116, 34.238, 12.76, PI / 2)
    } else ridge(a * 35, 17.77, 15.69, 15.44, 36.82, 8.34, PI / 2)
    ridge(a * 37.4, 17.79, -6.68, 13.39, 32.03, a === 1 ? 9.48 : 6.29, PI / 2)
    ridge(a * 22.84, 17.81, 3.27, 12.57, 33.17, 6.95, 0)
    ridge(a * 47.38, 17.81, 5.43, 11.45, 21.23, 7.71, 0)
    if (a < 0)
      for (let j = 0; j < 7; j++) {
        const x = a * (20.73 + 4.66 * j)
        box(wall, x, 19.75, 21.47, 1.66, 2.81, 2.26)
        box(trim, x, 18.59, 22.62, 2.03, 0.246, 0.363)
        ridge(x, 21.12, 21.445, 1.96, 2.61, 1.66, 0)
        windowAt(x, 19.95, 22.67, 0.86, 2.03, 0, j % 3 === 0 ? 0 : 1, false)
        // Individual chimneys are stepped vertically on the two roofs.
        if (j % 2 === 0) {
          const v = 24.18 + (j % 3) * 0.62
          for (let s of [-1, 1]) {
            box(wall, x + s * 0.43, v - 0.75, 13.25, 0.657, 6.34, 0.83)
            box(trim, x + s * 0.43, v + 2.42, 13.25, 0.798, 0.26, 1.05)
            box(iron, x + s * 0.43, v + 2.63, 13.25, 0.682, 0.175, 0.81)
          }
        }
      }
  }
  ridge(0, 12.24, 22.03, 7.8, 6.34, 5.35, 0)
  for (let x of [-8.6, 8.6]) ridge(x, 10.47, 21.97, 3.13, 10.62, 3.9, PI / 2)
  // Separate vertical volumes for the western dormitories, rather than empty air behind the towers.
  for (let [x, z, r, h] of [
    [-29, -53.7, 10.26, 40],
    [-54, -40, 9.51, 39],
  ]) {
    cyl(stone, x, -12, z, r * 1.07, 36, r, 28)
    cyl(wall, x, (h + 4) / 2, z, r, h - 4, r, 32)
    for (let y of [5, 16.3, 24.5, 31.5, h - 0.58]) cyl(trim, x, y, z, r + 0.17, 0.36, r + 0.41, 32)
    for (let n = 0; n < 16; n++) {
      const u = Math.cos((n * PI) / 8),
        v = Math.sin((n * PI) / 8),
        X = x + u * r,
        Z = z + v * r
      for (let y of [9.1, 19.58, 27.9, 34.73])
        windowAt(X, y, Z, 1.37, 3.8, Math.atan2(u, v), n % 3 ? 1 : 0, false)
      if (n % 2 === 0) box(trim, X, h - 1, Z, 0.66, 1.64, 0.66)
    }
  }
  box(wall, -29, 17, -37, 8.47, 33.7, 17.85)
  box(wall, -44.83, 15.17, -31.47, 21.38, 26, 12.44)
  ridge(-29, 33.83, -37, 8.82, 16.55, 4.07, 0)
  ridge(-45.2, 28.24, -30.8, 11.62, 21.48, 5.77, PI / 2)
}
