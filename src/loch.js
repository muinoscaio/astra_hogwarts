import { T, scene, sky, frames, PI } from './world.js'
import { moon, night } from './night.js'
const time = { value: 0 }
const lunar = { value: moon }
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
uniform vec3 lunar;
uniform float night,time;
float texNoise(vec2 p){return texture2D(noiseTex,(p+.5)/256.).r;}
float fbm(vec2 p){
 return texNoise(p)*.49+texNoise(p*2.15+7.)*.27+texNoise(p*4.42)*.145+texNoise(p*9.87)*.069+texNoise(p*21.)*.026;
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
 return mix(result,vec3(.042,.081,.143),.67*exp(-height*8.));
}
`
let sea
const reflection = new T.WebGLRenderTarget(816, 448, { type: T.HalfFloatType })
const reflectedCamera = new T.PerspectiveCamera()
const reflectionVP = new T.Matrix4()
const hasMirror = { value: 0 }
export function firmament() {
  const uniforms = { sky: { value: sky }, noiseTex: noise, night, time, lunar }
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
      gl_FragColor=vec4(night>.5?moonlight(d)*.79:evening(d),1.);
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
        mirror: { value: reflection.texture },
        hasMirror,
        projMirror: { value: reflectionVP },
      },
      vertexShader:
        'varying vec3 p;void main(){p=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}',
      fragmentShader:
        shared +
        `
   varying vec3 p;
   uniform sampler2D mirror;
   uniform float hasMirror;
   uniform mat4 projMirror;
   void main(){
     vec3 d=normalize(p-cameraPosition);
     vec2 xz=p.xz;
     vec2 uv=vec2(dot(xz,vec2(-.45,.89)),dot(xz,vec2(.89,.45)));
     float dist=distance(p,cameraPosition);
     vec2 drift=time*vec2(.39,-.47);
     float w1=texNoise(uv*vec2(.55,3.9)+drift);
     float w2=texNoise(uv*vec2(1.8,9.)-drift*1.72);
     float wave=w1*.68+w2*.32-.5;
     vec3 dir=reflect(d,normalize(vec3(.05*wave,1.,.084*(w2-.5))));
     vec3 col=night>.5?vec3(.035,.081,.138)+.28*pow(max(0.,dot(dir,lunar)),22.):evening(dir);
     if(hasMirror>.5){
       vec4 q=projMirror*vec4(p,1.);
       vec2 st=q.xy/q.w*.5+.5;
       st+=vec2(.007*(w2-.5),.047*wave)*(.34+min(1.,42./dist));
       col=mix(col,texture2D(mirror,st).rgb,smoothstep(.0,.035,min(min(st.x,st.y),min(1.-st.x,1.-st.y))));
     }
     col=mix(vec3(.008,.026,.044),col,.31+.51*pow(1.+d.y,3.));
     float highlight=pow(max(0.,dot(dir,lunar)),660.);
     col+=vec3(.84,.95,1.)*highlight*night;
     float mist=smoothstep(4.,60.,dist)*(.45+fbm(xz*.113+drift*.16));
     gl_FragColor=vec4(mix(col,night>.5?vec3(.052,.098,.155):vec3(.265,.203,.178),mist*.51),1.);
     #include <colorspace_fragment>
   }`,
    }),
  )
  sea.rotation.x = -PI / 2
  sea.position.y = -32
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
let last = ''
export function reflections(renderer, camera, key) {
  hasMirror.value = 0
  if (camera.position.y > -15) return
  hasMirror.value = 1
  const p = camera.position,
    dir = camera.getWorldDirection(new T.Vector3())
  const state = [p.x, p.y, p.z, camera.aspect, camera.fov, dir.x, dir.y, dir.z, night.value, key].join()
  if (last === state) return
  last = state
  const m = reflectedCamera
  m.copy(camera, false)
  m.position.y = -64 - p.y
  dir.y = -dir.y
  m.up.set(0, -1, 0)
  m.lookAt(m.position.clone().add(dir))
  m.updateMatrixWorld()
  reflectionVP.multiplyMatrices(m.projectionMatrix, m.matrixWorldInverse)
  const old = renderer.getRenderTarget()
  sea.visible = false
  renderer.setRenderTarget(reflection)
  renderer.render(scene, m)
  renderer.setRenderTarget(old)
  sea.visible = true
}
