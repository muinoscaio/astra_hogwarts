import { T, scene, sky, frames, PI } from './world.js'
import { day, moon, night } from './night.js'
const time = { value: 0 }
const lunar = { value: moon }
const solar = { value: new T.Vector3(-0.8, 0.61, 0.53).normalize() }
const randomMap = () => {
  let state = 68797
  const a = Uint8Array.from({ length: 256 * 256 }, () => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0
    return state >>> 24
  })
  const tex = new T.DataTexture(a, 256, 256, T.RedFormat)
  tex.wrapS = tex.wrapT = T.RepeatWrapping
  tex.magFilter = tex.minFilter = T.LinearFilter
  tex.needsUpdate = true
  return tex
}
const noise = { value: randomMap() }
const shared = `
uniform sampler2D sky,noiseTex;
uniform vec3 lunar,solar;
uniform float day,night,time;
float texNoise(vec2 p){return texture2D(noiseTex,(p+.5)/256.).r;}
float fbm(vec2 p){
 return texNoise(p)*.49+texNoise(p*2.15+7.)*.27+texNoise(p*4.42)*.145+texNoise(p*9.87)*.069+texNoise(p*21.)*.026;
}
// Re-light the equirectangular sky rather than inheriting the sunset at the
// horizon of the source image. Only its cloud structure drives the highlights.
vec3 daylight(vec3 d){
 float h=clamp(d.y,0.,1.);
 float sunDist=length(d-solar);
 float az=atan(d.x,-d.z)/6.283185;
 vec3 photo=texture2D(sky,vec2(az+.324+time*.000057,.55+asin(h)*.284)).rgb;
 float clearRed=.077+.247*exp(-h*3.1);
 float curls=smoothstep(.018,.392,photo.r-clearRed)*smoothstep(.155,.398,photo.g);
 vec3 blue=mix(vec3(.052,.201,.548),vec3(.501,.738,.963),exp(-5.35*h));
 blue+=vec3(.275,.219,.145)*exp(-sunDist*2.41);
 // A projected cloud layer moves slowly over the mountains. Sampling the
 // density again toward the sun gives cloud edges and shadowed undersides.
 vec2 field=d.xz/(h+.167)*3.43+time*vec2(.008,.0016);
 float depth=fbm(field)+.115*(photo.r-clearRed);
 float sunward=fbm(field+solar.xz*.46);
 float rim=clamp(.52+2.1*(depth-sunward),0.,1.);
 float bank=smoothstep(.551,.707,depth)*(1.-smoothstep(.28,.91,h));
 float cloud=1.-(1.-bank)*(1.-curls);
 float light=clamp(.35*rim+.41*photo.g+.28*smoothstep(.47,.71,depth),0.,1.);
 vec3 cotton=mix(vec3(.247,.335,.483),vec3(1.54,1.53,1.427),light);
 cotton+=vec3(.36,.323,.278)*exp(-sunDist*2.3);
 vec3 skyColor=mix(blue,cotton,cloud);
 skyColor+=vec3(1.,.895,.67)*(.48*exp(-sunDist*5.)+2.3*exp(-sunDist*29.)+5.*(1.-smoothstep(.012,.016,sunDist)));
 return mix(vec3(.499,.674,.816),skyColor,smoothstep(-.04,.145,h));
}
vec3 evening(vec3 d){
 float h=asin(clamp(d.y,-1.,1.));
 vec3 s=texture2D(sky,vec2(atan(d.x,-d.z)/6.283185+.712,.505+abs(h)*.235)).rgb;
 float light=pow(max(0.,dot(d,normalize(vec3(-.84,.18,-1.)))),5.);
 float cloud=smoothstep(.22,.91,s.r);
 s=mix(s*vec3(.36,.46,.67),s*vec3(1.52,.91,.68),cloud);
 s+=exp(-max(0.,h)*4.)*vec3(.42,.24,.17)+light*vec3(.36,.124,.042);
 return s+light*cloud*vec3(.54,.24,.08);
}
vec3 moonlight(vec3 d){
 float md=length(d-lunar),height=clamp(d.y,0.,1.);
 float veil=exp(-3.56*md);
 vec2 wind=vec2(.0036,-.00065)*time;
 vec2 uv=d.xz/(height+.175)*3.3+wind;
 vec3 realCloud=texture2D(sky,vec2(atan(d.x,-d.z)/6.283185+.713+time*.00003,.51+asin(height)*.32)).rgb;
 float density=fbm(uv*1.43)+.18*(realCloud.r-.44);
 float cloud=smoothstep(.397,.667,density)*smoothstep(.063,.24,md);
 float silver=exp(-abs(density-.495)*32.)*smoothstep(.043,.245,md);
 vec3 skyColor=mix(vec3(.060,.116,.161),vec3(.002,.008,.024),pow(height,.45));
 skyColor+=vec3(.076,.14,.217)*veil;
 vec2 starUV=d.xz*450./(height+.58);
 float prob=texNoise(floor(starUV)*3.);
 float star=smoothstep(.982,1.,prob)*(1.-smoothstep(.01,.231,length(fract(starUV)-.5)));
 skyColor+=vec3(.28,.39,.59)*star*smoothstep(.12,.44,height);
 float mass=fbm(uv*2.92+3.);
 vec3 shadow=(.6+mass)*vec3(.006,.016,.042)+veil*vec3(.021,.054,.101);
 vec3 result=mix(skyColor,shadow,cloud*.94);
 result+=vec3(.22,.327,.56)*(realCloud.r*.42+silver*.44+cloud*.33)*veil;
 result+=vec3(.65,.81,1.)*(.089*exp(-6.7*md)+.23*exp(-18.*md)+.34*exp(-48.*md));
 float disc=1.-smoothstep(.0285,.0308,md);
 vec2 face=vec2(dot(d,vec3(-lunar.z,0.,lunar.x)),d.y-lunar.y);
 float craters=fbm(face*128.+4.);
 result=mix(result,vec3(1.68,1.84,1.99)*(.18+craters*craters*2.26),disc);
 return mix(result,vec3(.062,.101,.16),.77*exp(-height*5.));
}
`
// Slope and height of a periodic, wind-driven surface. Integer wave vectors
// meet at the tile boundary, and the mip chain filters small waves at altitude.
// The independent seed avoids moving anything generated elsewhere in the game.
function waveField() {
  const n = 256
  let seed = 243197
  const random = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
  const phase = Float32Array.from({ length: n }, (_, i) => Math.sin((2 * PI * i) / n))
  const field = new Float32Array(n * n * 3)
  for (let i = 0; i < 48; i++) {
    const k = 3 + random() * 22
    const angle = (random() - 0.5) * (i % 5 === 0 ? 2.7 : 1.27)
    const u = Math.round(k * Math.cos(angle)),
      v = Math.round(k * Math.sin(angle))
    const origin = Math.floor(random() * n)
    const amplitude = (0.72 + 0.56 * random()) / (k * 4.9)
    for (let z = 0; z < n; z++) {
      let a = origin + z * v
      for (let x = 0; x < n; x++, a += u) {
        const index = (z * n + x) * 3
        const slope = amplitude * phase[(a + 64) & 255]
        field[index] += u * slope
        field[index + 1] += v * slope
        field[index + 2] += k * amplitude * phase[a & 255]
      }
    }
  }
  const pixels = new Uint8ClampedArray(n * n * 4)
  for (let i = 0; i < n * n; i++) {
    pixels[i * 4] = 128 + field[i * 3] * 39
    pixels[i * 4 + 1] = 128 + field[i * 3 + 1] * 66
    pixels[i * 4 + 2] = 128 + field[i * 3 + 2] * 39
    pixels[i * 4 + 3] = 255
  }
  const map = new T.DataTexture(new Uint8Array(pixels.buffer), n, n)
  map.wrapS = map.wrapT = T.RepeatWrapping
  map.generateMipmaps = true
  map.magFilter = T.LinearFilter
  map.minFilter = T.LinearMipmapLinearFilter
  map.needsUpdate = true
  return map
}
const waterLevel = -32
let sea
const reflectedCamera = new T.PerspectiveCamera()
const reflectionVP = new T.Matrix4()
const hasMirror = { value: 0 }
const fogDensity = { value: 0.004 }
const waterShader =
  shared +
  `
varying vec3 p;
uniform sampler2D waves, mirror;
uniform float hasMirror,lakeDensity;
uniform vec3 lakeHaze;
uniform mat4 projMirror;

vec3 wave(vec2 uv){return texture2D(waves,uv).rgb-vec3(128./255.);}

// Approximate the six lamps above the boat slips when no detailed reflection
// is available. Intersect the reflected ray with the height of the lanterns.
float harbour(vec2 xz,vec3 ray){
  vec2 hit=xz+ray.xz*(5.37/max(.045,ray.y));
  float lamp=clamp(floor((hit.x-31.55)/4.58+.5),0.,5.);
  vec2 delta=hit-vec2(31.55+4.58*lamp,43.37);
  return exp(-dot(delta,delta)*1.78)*smoothstep(.04,.32,ray.y)*smoothstep(42.,44.,xz.y);
}

void main(){
  vec3 eye=cameraPosition-p;
  float dist=max(length(eye),.001);
  vec3 V=eye/dist;
  vec2 wind=vec2(.62,.7846),crossWind=vec2(-wind.y,wind.x);
  mat2 toWorld=mat2(wind,crossWind);
  vec2 uv=p.xz*toWorld;
  float gust=texNoise(uv*.052-vec2(time*.012,0.));
  // Longer swells advance faster than the capillary ripples riding on them.
  // Slight crosswinds and advecting the shorter waves break up parallel trains.
  vec3 swell=wave(uv*.0307-time*vec2(.042,.004));
  vec3 chop=wave(mat2(.921,.389,-.389,.921)*uv*.097+ .039*swell.yx-time*vec2(.068,-.006));
  vec3 small=wave(mat2(.961,-.276,.276,.961)*uv*.318+ .034*chop.xy-time*vec2(.121,.009));
  vec2 slope=toWorld*((swell.xy*.121+chop.xy*.148+small.xy*.107)*vec2(1.,.637));
  slope*=.68+.65*gust;
  vec3 N=normalize(vec3(-slope.x,1.,-slope.y));
  float facing=clamp(dot(N,V),0.,1.);
  vec3 ray=reflect(-V,N);
  float fresnel=.033+.827*pow(1.-facing,4.64);
  float crest=clamp(.49+.74*swell.z+.59*chop.z+.27*small.z,0.,1.);
  vec3 source=mix(mix(normalize(vec3(-.84,.18,-1.)),lunar,night),solar,day);
  float tilt=dot(N,source);
  vec3 deep=mix(vec3(.011,.042,.056),vec3(.0034,.0112,.0202),night);
  deep=mix(deep,vec3(.016,.112,.135),day);
  vec3 diffuse=deep*(.55+.31*gust+.57*crest+1.58*(tilt-source.y));
  vec3 horizon=mix(vec3(.179,.148,.114),vec3(.025,.051,.089),night);
  vec3 skyLight=mix(vec3(.089,.161,.251),vec3(.004,.012,.029),night);
  horizon=mix(horizon,vec3(.261,.461,.594),day);
  skyLight=mix(skyLight,vec3(.074,.263,.543),day);
  vec3 reflected=mix(horizon,skyLight,smoothstep(0.,.78,ray.y));
  if(day>.5){
    // One filtered sample for soft white cloud patches in the wave crests.
    float skyHeight=clamp(ray.y,0.,1.);
    vec2 sampleUV=vec2(atan(ray.x,-ray.z)/6.283185+.324+time*.000057,.55+asin(skyHeight)*.284);
    float mass=texture2D(sky,sampleUV,2.).r;
    reflected+=vec3(.311,.296,.248)*smoothstep(.31,.818,mass);
    diffuse*=.92+.33*texNoise(uv*.019+wind*time*.006);
  }
  // Occlusion beneath the arches and next to the quay anchors the surface.
  float bridge=(1.-smoothstep(3.,12.,abs(p.x)))*smoothstep(18.,36.,p.z)*(1.-smoothstep(89.,100.,p.z));
  float quay=(1.-smoothstep(9.,17.,abs(p.x-43.)))*(1.-smoothstep(40.,51.,p.z));
  float cover=1.-.50*max(bridge,quay*smoothstep(29.,41.,p.z));
  diffuse*=cover;
  reflected*=cover;
  float blend=0.;
  if(hasMirror>.001){
    vec4 clip=projMirror*vec4(p,1.);
    vec2 st=clip.xy/max(.001,clip.w)*.5+.5;
    vec2 offset=vec2(dot(slope,V.zx*vec2(1.,-1.)),dot(slope,V.xz));
    st+=offset*vec2(.034,.185)*(.52+.48*min(1.,42./dist));
    vec2 edge=min(st,1.-st);
    blend=hasMirror*smoothstep(.001,.054,min(edge.x,edge.y))*step(.001,clip.w);
    reflected=mix(reflected,texture2D(mirror,st).rgb,blend);
  }
  // The glitter path is broad along the light's elevation but narrow across it.
  vec3 across=normalize(cross(vec3(0.,1.,0.),source));
  vec2 deviation=vec2(dot(ray,across),dot(ray,cross(source,across)));
  vec2 lobe=deviation*deviation;
  float visible=smoothstep(.64,.88,dot(ray,source));
  float halo=.069*exp(-dot(lobe,vec2(22.,5.)));
  float glint=.88*exp(-dot(lobe,vec2(695.,184.)));
  vec3 light=mix(vec3(1.,.605,.321),vec3(.567,.787,1.),night);
  light=mix(light,vec3(1.17,1.092,.938),day);
  vec3 col=diffuse*(1.-fresnel)+reflected*fresnel;
  col+=light*(halo+glint)*visible*cover*cover*(.93-.65*blend);
  col+=vec3(.294,.136,.041)*harbour(p.xz,ray)*(1.-blend)*(1.-.85*day);
  float optical=dist*lakeDensity;
  float fog=1.-exp(-optical*optical);
  gl_FragColor=vec4(mix(col,lakeHaze,fog),1.);
  #include <colorspace_fragment>
}`
export function firmament() {
  const uniforms = { sky: { value: sky }, noiseTex: noise, day, night, time, lunar, solar }
  const dome = new T.Mesh(
    new T.SphereGeometry(695, 48, 32),
    new T.ShaderMaterial({
      side: T.BackSide,
      depthWrite: false,
      uniforms,
      vertexShader:
        'varying vec3 v; void main(){v=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader:
        shared +
        `
    varying vec3 v;
    void main(){
      vec3 d=normalize(v);
      vec3 colour=day>.5?daylight(d):night>.5?moonlight(d)*.79:evening(d);
      gl_FragColor=vec4(colour,1.);
      #include <colorspace_fragment>
    }`,
    }),
  )
  dome.renderOrder = 10
  dome.frustumCulled = false
  scene.add(dome)
  scene.fog = new T.FogExp2(0x35445f, 0.0048)
  sea = new T.Mesh(
    new T.PlaneGeometry(1050, 1050),
    new T.ShaderMaterial({
      uniforms: {
        ...uniforms,
        mirror: { value: null },
        waves: { value: waveField() },
        lakeHaze: { value: scene.fog.color },
        lakeDensity: fogDensity,
        hasMirror,
        projMirror: { value: reflectionVP },
      },
      vertexShader:
        'varying vec3 p;void main(){p=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}',
      fragmentShader: waterShader,
    }),
  )
  sea.rotation.x = -PI / 2
  sea.position.y = waterLevel
  scene.add(sea)
  frames.push((t, c) => {
    dome.position.copy(c.position)
    time.value = t
  })
  // Mirror the sky about the lake, independent of the sphere's position.
  dome.onBeforeRender = (renderer, scene, camera) => {
    dome.position.copy(camera.position)
    dome.updateMatrixWorld()
  }
}
// Cache the panorama separately so returning to it never reuses a view of
// the steps. During a walk the previous image is reprojected and faded away.
// A small new capture is only permitted after the observer has stopped.
function cache(width, height) {
  return {
    width,
    height,
    position: new T.Vector3(),
    rotation: new T.Quaternion(),
    projection: new T.Matrix4(),
    target: null,
  }
}
const panorama = cache(816, 448),
  landing = cache(448, 252)
const lastEye = new T.Vector3(),
  lastLook = new T.Quaternion()
const target = new T.Vector3(),
  direction = new T.Vector3()
let stillSince = 0

function capture(renderer, camera, slot, key) {
  if (!slot.target) {
    slot.target = new T.WebGLRenderTarget(slot.width, slot.height, {
      type: renderer.extensions.has('EXT_color_buffer_float') ? T.HalfFloatType : T.UnsignedByteType,
    })
  }
  const m = reflectedCamera
  m.copy(camera, false)
  m.position.y = 2 * waterLevel - camera.position.y
  camera.getWorldDirection(direction)
  direction.y = -direction.y
  m.up.set(0, -1, 0)
  m.lookAt(target.copy(m.position).add(direction))
  m.updateMatrixWorld()
  const old = renderer.getRenderTarget()
  sea.visible = false
  try {
    renderer.setRenderTarget(slot.target)
    renderer.render(scene, m)
  } finally {
    renderer.setRenderTarget(old)
    sea.visible = true
  }
  slot.position.copy(camera.position)
  slot.rotation.copy(camera.quaternion)
  slot.projection.multiplyMatrices(m.projectionMatrix, m.matrixWorldInverse)
  slot.aspect = camera.aspect
  slot.fov = camera.fov
  slot.key = key
  slot.at = time.value
}

export function reflections(renderer, camera, key) {
  key = day.value ? 'day' : key
  fogDensity.value = scene.fog.density
  hasMirror.value = 0
  const intro = camera.userData.lake
  const height = camera.position.y - waterLevel
  const t = time.value
  if (!intro && (camera.userData.aerial || height >= 18 || height <= 0)) {
    stillSince = t
    return
  }
  const slot = intro ? panorama : landing
  const valid =
    slot.target && slot.key === key && camera.aspect === slot.aspect && camera.fov === slot.fov
  const shift = slot.position.distanceTo(camera.position)
  const angle = slot.rotation.angleTo(camera.quaternion)
  let strength = 1
  if (intro) {
    if (!valid || shift > 0.001 || angle > 0.0001) capture(renderer, camera, slot, key)
    stillSince = t
  } else {
    if (
      lastEye.distanceToSquared(camera.position) > 0.0016 ||
      lastLook.angleTo(camera.quaternion) > 0.012
    ) {
      lastEye.copy(camera.position)
      lastLook.copy(camera.quaternion)
      stillSince = t
    }
    const smooth = T.MathUtils.smoothstep
    const confidence = valid ? (1 - smooth(shift, 0.12, 1.9)) * (1 - smooth(angle, 0.12, 0.71)) : 0
    const stale = !valid || shift > 0.46 || angle > 0.23
    if (
      stale &&
      t - stillSince > 0.46 &&
      camera.getWorldDirection(direction).y < 0.55 &&
      (!slot.target || t - slot.at > 0.94)
    ) {
      // A short turn may leave most of the old reflection visible. Carry that
      // weight into the new sample instead of blinking to open water for a frame.
      slot.initialWeight = confidence
      capture(renderer, camera, slot, key)
      strength = confidence
    } else {
      if (!valid) return
      strength = confidence * T.MathUtils.lerp(slot.initialWeight, 1, smooth(t - slot.at, 0, 0.42))
    }
    strength *= 1 - smooth(height, 3.4, 18)
  }
  if (strength <= 0.001) return
  sea.material.uniforms.mirror.value = slot.target.texture
  reflectionVP.copy(slot.projection)
  hasMirror.value = strength
}
