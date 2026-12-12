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
  art,
} from './world.js'
import { windowAt } from './art.js'
import { distant } from './grove.js'
import { brass } from './craft.js'
const tau = PI * 2
// Each strip runs from the loch to an irregular ridge with successively finer detail.
export function highlands() {
  const material = new T.ShaderMaterial({
    side: T.DoubleSide,
    uniforms: { night, stones: { value: rocky.map } },
    vertexShader: `varying vec3 world,normalW;void main(){
  world=position;normalW=normal;
  gl_Position=projectionMatrix*viewMatrix*vec4(world,1.0);}`,
    fragmentShader: `uniform float night;uniform sampler2D stones;varying vec3 world,normalW;
  void main(){
    vec3 n=normalize(normalW);if(n.y<0.)n=-n;
    float d=distance(world,cameraPosition);
    vec2 uv=vec2(dot(world.xz,vec2(.81,.56)),world.y);
    vec3 tex=texture2D(stones,uv*.031).rgb;
    float sun=.38+.89*max(dot(n,normalize(vec3(-.83,.38,.27))),0.);
    float grass=smoothstep(.18,.92,n.y);
    vec3 rockColor=vec3(.028,.037,.05)+tex*vec3(.334,.304,.255);
    vec3 land=mix(rockColor,vec3(.043,.064,.039)+tex*.17,grass)*sun;
    float snow=smoothstep(42.,74.,world.y+tex.r*26.)*smoothstep(.21,.92,n.y);
    land=mix(land,vec3(.767,.726,.694)*sun,snow);
    float haze=(1.-exp(-.0037*d))*.82;
    float valley=1.-smoothstep(-31.,17.,world.y);
    vec3 fog=mix(vec3(.352,.308,.356),vec3(.659,.47,.339),1.-smoothstep(-.96,-.6,normalize(world-cameraPosition).x));
    land=mix(land,land*vec3(.095,.178,.29),night);
    fog=mix(fog,vec3(.062,.123,.22),night);
    gl_FragColor=vec4(mix(land,fog,min(.91,(haze+valley*.104)*(1.-.35*night))),1.);
    #include <colorspace_fragment>
  }`,
  })
  const sin = Math.sin,
    cos = Math.cos
  let shoreline
  for (let j = 0; j < 3; j++) {
    const n = 590,
      m = 28,
      g = new T.PlaneGeometry(1, 1, n, m),
      p = g.attributes.position
    for (let i = 0; i <= n; i++) {
      const a = (i / n) * tau,
        R = 138 + j * 76 + Math.max(0, cos(a)) * 213
      const H =
        12 +
        22 * j +
        10 * sin(4 * a + j * 3.1) +
        9 * sin(a * 11 + j) +
        6 * cos(18 * a + j * 2) +
        3 * sin(34 * a) +
        1.49 * sin(a * 78 + j)
      for (let k = 0; k <= m; k++) {
        const t = k / m,
          r = R + t * 83 + 6 * cos(9 * a + t * 2) + 2 * sin(21 * a + t * 4)
        const h =
          -43 +
          (H + 43) * Math.sin(t * PI * 0.66) +
          Math.sin(19 * a + 3 * t) * 4 +
          2 * sin(63 * a - 6 * t) +
          0.72 * sin(131 * a + 11 * t)
        p.setXYZ(i + k * (n + 1), sin(a) * r, h, cos(a) * r)
      }
    }
    if (j === 0) shoreline = p
    g.computeVertexNormals()
    scene.add(new T.Mesh(g, material))
  }
  for (let i = 0; i < 320; i++) {
    // Root the forest on vertices of the nearest ridge, including the southern inlet.
    const col = Math.floor((i * 1.84 + range(0, 1)) % 590),
      row = Math.floor(range(5, 13))
    const v = col + row * 591
    distant(shoreline.getX(v), shoreline.getY(v) - 1.49, shoreline.getZ(v), range(8, 19), i)
  }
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
    if(a>0){
      box(wall,34.65,18.389,15.184,34.26,1.824,20.375)
      ridge(34.65,19.263,15.187,21.116,34.238,12.76,PI/2)
    }else ridge(a * 35, 17.77, 15.69, 15.44, 36.82, 8.34, PI / 2)
    ridge(a * 37.4, 17.79, -6.68, 13.39, 32.03, a === 1 ? 9.48 : 6.29, PI / 2)
    ridge(a * 22.84, 17.81, 3.27, 12.57, 33.17, 6.95, 0)
    ridge(a * 47.38, 17.81, 5.43, 11.45, 21.23, 7.71, 0)
    if(a<0) for (let j = 0; j < 7; j++) {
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
