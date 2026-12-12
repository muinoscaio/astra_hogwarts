// Old slate ferry landing on the eastern shore. All measurements are in metres.
import {lakeStairs} from './lake-steps.js'
import {
  T,
  V,
  PI,
  scene,
  frames,
  group,
  add,
  box,
  beam,
  cyl,
  wood,
  roof,
  iron,
  wall,
  stone,
  trim,
  rocky,
  ball,
  lamp,
  ring,
  bright,
  glow,
} from './world.js'
import { arch, windowAt, rose } from './art.js'
import { crag } from './highlands.js'
import { brass, walnut, tube } from './craft.js'
import { night } from './night.js'
const sides = [-1, 1]
function skiff(x, z, heading, size) {
  const a = Math.cos(heading) * size,
    b = Math.sin(heading) * size
  const point = (u, y, v) => [x + a * u + b * v, -31.99 + y * size, z - b * u + a * v]
  for (const side of sides) {
    const verts = [],
      idx = [],
      rail = []
    for (let i = -9; i <= 9; i++) {
      const t = i / 9,
        w = (1 - Math.pow(Math.abs(t), 2.45)) * 0.78
      const plank = [
        point(w * side, 0.489 + t * t * 0.39, t * 2.75),
        point(w * 0.91 * side, 0.09 + t * t * 0.39, t * 2.66),
        point(0, -0.19 + t * t * 0.26, t * 2.55),
      ]
      rail.push(plank[0])
      const base = verts.length / 3
      verts.push(...plank.flat())
      if (i < 9) for (let j = base; j < base + 2; j++) idx.push(j, j + 3, j + 1, j + 3, j + 4, j + 1)
    }
    const geo = new T.BufferGeometry()
    geo.setAttribute('position', new T.Float32BufferAttribute(verts, 3))
    geo.setIndex(idx)
    geo.computeVertexNormals()
    add(geo, walnut, 0, 0, 0)
    tube(wood, rail, 0.038, 20, 6)
  }
  for (const v of [-1.35, 0.12, 1.38])
    box(wood, ...point(0, 0.37, v), size * (1.51 - 0.162 * v * v), 0.07, 0.29, heading)
  beam(wood, point(0, 0.5, 1.45), point(0, 1.95, 1.45), 0.052)
  beam(wood, point(0, 1.92, 1.45), point(0, 1.92, 1.01), 0.048)
  lamp(...point(0, 1.24, 1.04), 0.53 * size)
  beam(wood, point(-0.33, 0.51, -2.4), point(0.34, 0.53, 1.12), 0.067)
}
function jetty(x, z) {
  for (let i = 0; i < 12; i++)
    box(wood, x, -31.36, z + 0.38 * i, 1.54, 0.172, 0.365, 0, 0.85 + Math.sin(i * 15.9) * 0.135)
  for (let s of sides)
    for (let i = 0; i < 3; i++) {
      const X = x + 0.719 * s,
        Z = z + i * 2.032
      cyl(walnut, X, -32.32, Z, 0.117, 3.23, 0.137)
      for (let y of [-30.97, -30.86]) cyl(iron, X, y, Z, 0.147, 0.047)
      if (i === 2) lamp(X, -30.65, Z, 0.632)
      if (i < 2)
        tube(
          0x685547,
          [
            [X, -30.9, Z],
            [X, -31.136, Z + 1.01],
            [X, -30.9, Z + 2.032],
          ],
          0.017,
          8,
          5,
        )
    }
}
function harbourFog() {
  const mat = new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: T.DoubleSide,
    uniforms: { night, time: { value: 0 } },
    vertexShader: `varying vec3 p;void main(){p=(modelMatrix*vec4(position,1.)).xyz;
  gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
    fragmentShader: `varying vec3 p;uniform float night,time;
  float hash(vec2 v){vec3 k=fract(vec3(v.xyx)*vec3(.1031,.1187,.1351));k+=dot(k,k.yzx+33.33);return fract((k.x+k.y)*k.z);}
  float n(vec2 q){vec2 i=floor(q),f=fract(q);f=f*f*(3.-2.*f);
    return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),mix(hash(i+vec2(0.,1.)),hash(i+1.),f.x),f.y);}
  void main(){
    vec2 st=p.xz*.072+time*vec2(.009,.001);
    float layer=n(st)*.56+n(st*3.13)*.31+n(st*7.78)*.13;
    float mask=smoothstep(2.,23.,distance(p,cameraPosition))*(1.-smoothstep(66.,139.,length(p.xz-vec2(0.,62.))));
    float viewAngle=abs(normalize(p-cameraPosition).y);
    float alpha=smoothstep(.236,.811,layer)*mask*(1.-smoothstep(.062,.30,viewAngle));
    alpha*=1.-smoothstep(8.,27.,cameraPosition.y+32.);
    gl_FragColor=vec4(mix(vec3(.7,.525,.415),vec3(.131,.221,.335),night),alpha*.39);
    #include <colorspace_fragment>
  }`,
  })
  const fog = new T.Group()
  for (let j = 0; j < 4; j++) {
    const m = new T.Mesh(new T.PlaneGeometry(380, 284), mat)
    m.rotation.x = -PI / 2
    m.position.set(j, -31.76 + j * 0.531, 60 + j * 1.076)
    fog.add(m)
  }
  scene.add(fog)
  frames.push((t, c) => {
    fog.visible = c.position.y< -5 && (c.userData.lake || c.userData.aerial || (c.position.z > 20 && c.position.z < 100))
    mat.uniforms.time.value = t
  })
}
export function ferryLanding() {
  group('lakeshore')
  const X = 43,
    Z = 42.2,
    base = -32
  const boulder = crag()
  for (let i = 0; i < 50; i++) {
    const x = i * 3.56 - 84,
      z = 26.8 + Math.cos(i * 1.49) * 2.07,
      h = 7.5 + 4.93 * Math.sin(i * 2.03)
    if (Math.abs(x) < 6 || x > 4) continue
    add(boulder, rocky, x, base + h * 0.17, z, 5.368, 12.8 + h, 8.26, i, 0.71 + 0.244 * Math.cos(i * 2))
  }
  // The recesses in the lower stone storey shelter the boats.
  box(rocky, X, -27.13, Z - 8.8, 24, 11.48, 14.66)
  box(stone, X, -30.2, Z - 2.34, 23, 7.46, 3)
  box(wall, X, -23.48, Z - 4.64, 22.98, 6.56, 9)
  box(trim, X, -26.54, Z, 23.43, 0.56, 1)
  for (let j = -2; j <= 2; j++) {
    const x = X + j * 4.58
    arch(x, base - 0.59, Z, 4.58, 3.46, 2.387, 0, 0.36, 1.17, trim)
    windowAt(x, -23.61, Z, 1.91, 4.36, 0, 0)
    box(trim, x, -25.91, Z + 0.2, 2.34, 0.192, 0.83)
    for (const a of sides) box(stone, x + a * 1.17, -23.64, Z + 0.04, 0.154, 4.96, 0.32)
    if (j !== 0) for (let s of sides) box(iron, x + s * 0.28, -23.98, Z + 0.106, 0.069, 3.4, 0.121)
  }
  for (let i = -2.5; i < 3; i++) {
    const x = X + 4.58 * i
    box(stone, x, -26.74, Z + 0.02, 1.07, 13.5, 1.63)
    box(trim, x, -29.26, Z + 0.07, 1.375, 0.255, 1.86)
    lamp(x, -27.07, Z + 1.11, 0.821)
    glow(x, -26.68, Z + 1.27, 3.65, 0xffbf72, 0.73)
  }
  for (let a of sides) {
    for (let i = 0; i < 4; i++)
      windowAt(X + a * 11.57, -23.567, Z - 1.44 - i * 2, 1.02, 3.9, (a * PI) / 2, 0)
    box(roof, X, -17.81, Z - 4.68 + a * 2.547, 24.29, 0.314, 7.94, 0, 1, 0.818 * a)
    for (let i = -5; i <= 5; i++)
      beam(iron, [X + 2.27 * i, -20.51, Z - 4.68 + a * 5.19], [X + 2.27 * i, -14.99, Z - 4.68], 0.099)
    const x = X + a * 11.47
    const g = new T.Shape()
    g.moveTo(-4.6, 0)
    g.lineTo(0, 5.293)
    g.lineTo(4.6, 0)
    g.closePath()
    add(new T.ShapeGeometry(g), wall, x, -20.22, Z - 4.6, 1, 1, 1, PI / 2)
    rose(x + a * 0.084, -18.6, Z - 4.6, 1.04, (a * PI) / 2)
    for (let j of [0, 1]) {
      let xx = X + a * (6.83 + 4.47 * j)
      cyl(stone, xx, -19.74, Z - 2.45, 1.46, 8.85, 1.427, 24)
      cyl(roof, xx, -13.36, Z - 2.45, 1.917, 4.72, 0.051, 24)
      cyl(brass, xx, -10.785, Z - 2.45, 0.051, 1.23)
      for (let i = -2; i < 3; i++) {
        let dir = i * 0.817
        windowAt(
          xx + Math.sin(dir) * 1.43,
          -16.78,
          Z - 2.45 + Math.cos(dir) * 1.43,
          0.568,
          1.962,
          dir,
          0,
          false,
        )
      }
    }
  }
  // A leaded roof lantern over the centre slip.
  box(wall, X, -18.737, Z - 1.372, 3.064, 3.194, 2.778)
  const gable = new T.Shape()
  gable.moveTo(-1.53, 0)
  gable.lineTo(0, 2.07)
  gable.lineTo(1.53, 0)
  gable.closePath()
  add(new T.ExtrudeGeometry(gable, { depth: 2.68, bevelEnabled: false }), wall, X, -17.14, Z - 2.666)
  for (const side of sides) {
    box(roof, X + side * 0.831, -16.15, Z - 1.28, 2.861, 0.142, 3.49, 0, 1, 0, -side * 0.95)
    box(trim, X + side * 1.478, -18.768, Z + 0.055, 0.192, 3.35, 0.191)
  }
  rose(X, -17.975, Z + 0.084, 1.018, 0)
  ring(brass, X, -17.975, Z + 0.114, 1.069, 0.073)
  box(iron, X, -14.91, Z - 4.68, 24.5, 0.32, 0.37)
  for (let a of sides) jetty(X + a * 6.86, Z + 4.365)
  skiff(47.82, 49.48, 0.205, 1.068)
  skiff(38.72, 49.73, -0.17, 0.989)
  skiff(27, 55, 0.85, 0.877)
  skiff(33.78, 54.67, 1.4, 0.754)
  for (let i = 0; i <= 6; i++) {
    const z = 24 + i * 12
    for (let a of sides) {
      const x = a * 4.31
      box(stone, x, -23, z, 2.138, 22.66, 3.52)
      for (const y of [-30.94, -29.8, -18.45, -11.42])
        box(trim, x, y, z, 2.51, y === -11.42 ? 0.897 : 0.382, 3.99)
      if (i < 6) {
        lamp(x + a * 1.075, -7.176, z, 0.921)
        glow(x + a * 1.28, -6.42, z, 5.604, 0xffc476, 0.51)
        ring(trim, x + a * 0.798, -3.9, z, 0.78, 0.181, PI / 2)
      }
    }
  }
  lakeStairs()
  harbourFog()
  group('done')
}
