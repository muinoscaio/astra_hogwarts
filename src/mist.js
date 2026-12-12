import { T, PI, scene, frames, canvas, art, box, cyl, add, glow, rand, wood, contact } from './world.js'
import { brass, lathe, walnut } from './craft.js'

// The shelf and desk flasks share one material. The tint is carried by vertex
// colours, so the different glass colours are batched together in each room.
const glass = new T.ShaderMaterial({
  transparent: true,
  depthWrite: false,
  vertexColors: true,
  vertexShader: `
    varying vec3 tint,n,eye; varying float h;
    void main(){
      vec4 p=modelViewMatrix*vec4(position,1.);
      eye=-p.xyz; n=normalMatrix*normal; tint=color; h=uv.y;
      gl_Position=projectionMatrix*p;
    }`,
  fragmentShader: `
    varying vec3 tint,n,eye; varying float h;
    void main(){
      vec3 N=normalize(n), V=normalize(eye), R=reflect(-V,N);
      float edge=pow(1.-abs(dot(N,V)),2.);
      float stripe=pow(max(0.,dot(normalize(R.xz),vec2(-.6,.8))),64.)*smoothstep(-.7,-.35,R.y);
      float shine=pow(max(0.,dot(R,normalize(vec3(.32,.46,.79)))),27.);
      float fill=1.-smoothstep(.51,.529,h);
      vec3 c=tint*(.22+.33*fill+.19*edge)+vec3(.24,.39,.49)*edge;
      c+=vec3(1.,.83,.52)*(.57*stripe+1.49*shine);
      c+=vec3(.37,.26,.17)*exp(-abs(h-.521)*96.);
      gl_FragColor=vec4(c,clamp(.24+.54*fill+edge+stripe+shine,.22,.97));
      #include <colorspace_fragment>
    }`,
})
function vessel(profile, n) {
  const shape = new T.LatheGeometry(
    profile.map((v) => new T.Vector2(...v)),
    n,
  )
  for (let i = 0; i < shape.attributes.uv.count; i++)
    shape.attributes.uv.setY(i, shape.attributes.position.getY(i))
  return shape
}
const carboy = vessel(
  [
    [0.121, 0],
    [0.166, 0.12],
    [0.169, 0.62],
    [0.098, 0.75],
    [0.081, 0.91],
    [0.11, 0.93],
    [0.11, 1],
  ],
  12,
)
const vial = vessel(
  [
    [0.067, 0],
    [0.105, 0.05],
    [0.117, 0.23],
    [0.106, 0.47],
    [0.073, 0.57],
    [0.045, 0.62],
    [0.042, 0.86],
    [0.061, 0.9],
    [0.062, 0.96],
    [0.042, 0.99],
  ],
  16,
)
const stock = [0x68b8ad, 0xa34b66, 0xd5974c, 0x6d955c, 0x8789b6, 0x705537]
export function bottle(x, y, z, h, k, small = false) {
  add(small ? vial : carboy, glass, x, y, z, 1, h, 1, 0, 1, 0, 0, stock[k % stock.length])
  cyl(wood, x, y + h + 0.024, z, small ? 0.043 : 0.084, 0.065)
}
const feather = art(
  canvas(128, 384, (c) => {
    c.lineCap = 'round'
    for (const a of [-1, 1])
      for (let j = 0; j < 114; j++) {
        const t = j / 114,
          width = Math.sin(t * PI) ** 0.61 * (a === 1 ? 52 : 42)
        if ((j + 7 * a) % 32 === 0) continue
        c.strokeStyle = ['#ede4cb', '#b0a18a', '#f3efdc', '#cbbba5'][j % 4]
        c.lineWidth = 3.9
        const x = 54 + t * t * 49,
          y = 301 - 297 * t
        c.beginPath()
        c.moveTo(x, y)
        c.quadraticCurveTo(x + a * width * 0.7, y - 18, x + a * width, y - width)
        c.stroke()
      }
    c.strokeStyle = '#d9c38a'
    c.lineWidth = 5
    c.beginPath()
    c.moveTo(52, 384)
    c.quadraticCurveTo(45, 130, 103, 0)
    c.stroke()
  }),
  true,
)
const card = new T.PlaneGeometry(0.197, 0.612)
const parchment = new T.PlaneGeometry(0.81, 0.568, 18, 10)
for (let i = 0; i < parchment.attributes.position.count; i++) {
  const p = parchment.attributes.position
  p.setZ(i, 0.016 * Math.pow(p.getX(i) / 0.405, 8) + 0.006 * Math.cos(p.getY(i) * 15))
}
parchment.computeVertexNormals()
function notes() {
  return art(
    canvas(456, 320, (c, w, h) => {
      const g = c.createRadialGradient(226, 169, 34, 226, 169, 279)
      g.addColorStop(0, '#fff0c4')
      g.addColorStop(0.78, '#cfaa74')
      g.addColorStop(1, '#815639')
      c.fillStyle = g
      c.fillRect(0, 0, w, h)
      // Keep the same seeded draws as the old smoke specks and notes.
      c.fillStyle = '#79391f29'
      for (let i = 0; i < 12; i++) {
        c.beginPath()
        c.arc(rand() * w, rand() * h, 1 + (i % 4), 0, 2 * PI)
        c.fill()
      }
      c.fillStyle = '#482512'
      c.strokeStyle = '#653a24'
      c.font = 'italic 35px Garamond'
      c.fillText('Moonlight Infusion', 25, 47)
      c.lineWidth = 1.8
      c.strokeRect(11, 10, w - 22, h - 20)
      c.fillRect(23, 59, w - 46, 1)
      c.font = 'italic 21px Garamond'
      c.fillText('Asphodel    ·    Wormwood    ·    Valerian', 25, 86)
      for (let i = 0; i < 8; i++)
        for (let j = 0; j < 11; j++) {
          const x = 26 + j * 21,
            y = 116 + 22 * i + rand() * 4
          c.beginPath()
          c.moveTo(x, y)
          c.bezierCurveTo(x + 10, y - 16, x + 6, y + 6, x + 5 + rand() * 17, y - 7)
          c.stroke()
        }
      c.translate(354, 194)
      for (let i = 0; i < 7; i++) {
        c.beginPath()
        c.ellipse(0, 23, 19, 36, 0, 0, 2 * PI)
        c.stroke()
        c.rotate((2 * PI) / 7)
      }
      for (const r of [66, 73]) {
        c.beginPath()
        c.arc(0, 0, r, 0, 2 * PI)
        c.stroke()
      }
    }),
    true,
  )
}
const wax = 0xf5dfa2,
  ink = 0x26243c
export function workbench(x, y, z) {
  const paperX = x - 0.974
  box(walnut, paperX, y + 0.008, z + 0.039, 0.869, 0.024, 0.604, 0.13)
  add(parchment, notes(), paperX, y + 0.033, z + 0.041, 1, 1, 1, 0.14, 1, -PI / 2)
  lathe(
    ink,
    paperX,
    y,
    z - 0.412,
    [
      [0.093, 0],
      [0.104, 0.062],
      [0.077, 0.115],
      [0.047, 0.118],
      [0.046, 0.158],
    ],
    1,
    1,
    14,
  )
  cyl(brass, paperX, y + 0.14, z - 0.412, 0.063, 0.029)
  add(card, feather, paperX - 0.115, y + 0.407, z - 0.414, 1, 1, 1, 0, 1, 0, 0.44)
  box(walnut, x + 1.121, y + 0.012, z + 0.07, 0.83, 0.041, 0.872)
  for (let j = 0; j < 4; j++) {
    const X = x + 0.927 + 0.371 * (j % 2) + 0.039 * (rand() - 0.5)
    const Z = z + (j < 2 ? -0.137 : 0.28) + 0.043 * (rand() - 0.5)
    const h = [0.557, 0.483, 0.334, 0.412][j]
    bottle(X, y + 0.033, Z, h, j, true)
    cyl(brass, X, y + 0.033 + h * 0.806, Z, 0.048, 0.023)
    box(0xdac69a, X, y + 0.033 + h * 0.274, Z + 0.113, 0.092, 0.069, 0.012)
  }
  for (const side of [-1, 1]) {
    const X = x + side * 1.42,
      Z = z - 0.505
    const h = side < 0 ? 0.339 : 0.187
    lathe(
      brass,
      X,
      y,
      Z,
      [
        [0.105, 0],
        [0.119, 0.025],
        [0.09, 0.051],
        [0.032, 0.069],
        [0.026, 0.184],
        [0.088, 0.216],
        [0.092, 0.243],
      ],
      1,
      1,
      12,
    )
    cyl(wax, X, y + 0.241 + h / 2, Z, 0.043, h, 0.041, 12)
    cyl(wax, X + 0.037, y + 0.231 + h - 0.049, Z, 0.009, 0.112, 0.011, 6)
    cyl(ink, X, y + 0.252 + h, Z, 0.006, 0.046, 0.005, 5)
    glow(X, y + 0.332 + h, Z, 1.93, 0xffb562, 0.89)
  }
  contact(x, y - 0.051, z, 1.08, 0.88)
}
// A single small tiled texture keeps the smoke continuous even on software WebGL.
const grain = new T.DataTexture(
  Uint8Array.from({ length: 128 * 128 }, (_, i) =>
    Math.floor(127 + 127 * Math.sin(i * 731.1 + Math.sin(i * 31.83) * 134.33)),
  ),
  128,
  128,
  T.RedFormat,
)
grain.wrapS = grain.wrapT = T.RepeatWrapping
grain.minFilter = grain.magFilter = T.LinearFilter
grain.needsUpdate = true
const vapor = `
  uniform sampler2D grain;uniform float time,stir;
  varying vec2 q;varying vec3 life;
  float n(vec2 p){return texture2D(grain,p/128.).r;}
  vec3 dye(){return mix(vec3(.13,.77,.61),vec3(.692,.238,1.12),stir);}
`
export function laboratory(x, y, z, w, reaction) {
  const steam = [],
    liquid = []
  for (let s of [-1, 1])
    for (let j = -1; j <= 1; j++) {
      const X = x + s * w * 0.235,
        Z = z + j * 3.28,
        seed = 0.43 * j + 0.113 * s
      liquid.push(X, y + 1.704, Z, seed)
      for (let i = 0; i < 21; i++) steam.push(X, y + 1.729, Z, i + 0.32 + seed * 0.51)
      for (let i = 0; i < 11; i++) steam.push(X, y + 1.708, Z, 32 + i + 0.462 + seed * 0.33)
      for (let side of [-1, 1])
        steam.push(X + 1.42 * side, y + 1.318 + (side < 0 ? 0.339 : 0.187), Z - 0.505, 64.5 + seed * 0.4)
    }
  const time = { value: 0 },
    stir = { value: 0 },
    uniforms = { time, stir, grain: { value: grain } }
  const root = new T.Group()
  root.visible = false
  scene.add(root)
  function batch(shape, instances, vertexShader, fragmentShader, transparent) {
    const geo = new T.InstancedBufferGeometry().copy(shape)
    geo.setAttribute('sourceInfo', new T.InstancedBufferAttribute(Float32Array.from(instances), 4))
    geo.instanceCount = instances.length / 4
    geo.boundingSphere = new T.Sphere(new T.Vector3(x, y + 2, z), 6.47)
    const mat = new T.ShaderMaterial({
      uniforms,
      transparent,
      depthWrite: !transparent,
      vertexShader: vapor + 'attribute vec4 sourceInfo;\n' + vertexShader,
      fragmentShader: vapor + fragmentShader,
    })
    root.add(new T.Mesh(geo, mat))
  }
  batch(
    new T.CircleGeometry(0.378, 36).rotateX(-PI / 2),
    liquid,
    `
   void main(){q=2.*uv-1.;life=vec3(sourceInfo.w,0.,0.);gl_Position=projectionMatrix*modelViewMatrix*vec4(sourceInfo.xyz+position,1.);}`,
    `
   void main(){
     float r=length(q),theta=atan(q.y,q.x)+time*1.26+life.x;
     float swirl=.5+.5*sin(23.*r+theta*3.+n(q*4.+time*.4)*6.);
     vec3 fluid=dye()*(.19+.39*swirl+.33*n(q*5.-time*.2));
     gl_FragColor=vec4(fluid+vec3(.33,.57,.41)*smoothstep(.87,1.,r),1.);
     #include <colorspace_fragment>
   }`,
    false,
  )
  batch(
    new T.PlaneGeometry(),
    steam,
    `
    void main(){
      float id=sourceInfo.w;
      vec3 center=sourceInfo.xyz;
      float age=fract(id*.673+time*(.371+.073*sin(id*53.)));
      vec2 size;
      float kind=0.;
      if(id>60.){
        kind=2.;
        float flicker=sin(time*7.38+id)+.42*sin(time*9.+center.x);
        center.x+=.009*flicker;
        size=vec2(.087,.152+.022*flicker);
      }else if(id>30.){
        kind=1.;
        age=fract(age*3.);
        center.xz+=vec2(sin(id*55.),cos(id*55.))*(.301-.155*fract(id*7.6));
        center.y+=.017+.076*sin(age*3.14159);
        size=vec2((.018+.064*fract(id*3.9))*(.66+.34*age));
      }else{
        float a=age*4.7+time*.81+id*3.5;
        center.xz+=vec2(cos(a),sin(a))*(.159+.118*age);
        center.x+=age*.243*sin(time*.82+center.z);
        center.y+=age*(1.32+.624*stir);
        size=vec2(.448,.56)*(1.+age*1.52);
      }
      vec4 view=modelViewMatrix*vec4(center,1.);
      view.xy+=position.xy*size;
      q=2.*uv-1.; life=vec3(age,id,kind);
      gl_Position=projectionMatrix*view;
    }`,
    `
    void main(){
      float age=life.x,id=life.y,r=length(q);
      vec3 c;float opacity;
      if(life.z>1.5){
        float f=length(vec2((q.x-.123*sin(time*6.4+id)*q.y)*(1.14+.55*q.y),q.y));
        c=mix(vec3(3.4,2.24,.94),vec3(2.26,.526,.034),smoothstep(.22,.77,f));
        opacity=1.-smoothstep(.55,.846,f);
      }else if(life.z>.5){
        float ring=exp(-abs(r-.788)*14.);
        float highlight=1.-smoothstep(0.,.32,length(q-vec2(-.3,.38)));
        c=dye()*(.62+ring)+vec3(1.4*highlight);
        opacity=(.25+.6*ring+.72*highlight)*(1.-smoothstep(.75,.97,r))*(1.-smoothstep(.72,1.,age));
      }else{
        vec2 p=q*1.94+vec2(3.8*id,-age*3.16);
        float density=n(p)*.59+n(p*2.63)*.287+n(p*6.27)*.123;
        float haze=(1.-smoothstep(.08,.94,r))*smoothstep(.03,.19,age)*(1.-smoothstep(.29,.99,age));
        opacity=haze*smoothstep(.18,.78,density)*(.33+.103*stir);
        c=mix(dye(),vec3(.682,.781,.94),.25+.45*age)*(.61+density*.52);
      }
      if(opacity<.002)discard;
      gl_FragColor=vec4(c,opacity);
      #include <colorspace_fragment>
    }`,
    true,
  )
  frames.push((t, camera) => {
    const p = camera.position
    root.visible =
      !camera.userData.aerial &&
      Math.abs(p.x - x) < w * 0.5 + 0.5 &&
      Math.abs(p.z - z) < 13 &&
      p.y > y - 0.3 &&
      p.y < y + 6.7
    if (!root.visible) return
    const at = reaction()
    time.value = t
    stir.value = at == null ? 0 : T.MathUtils.smoothstep(t - at, 0, 0.92)
  })
}
