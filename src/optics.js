import { T } from './world.js'
// Half-float linear lighting buffer. Estimate occlusion in view space from the depth texture.
export function optics(renderer, scene, camera, software) {
  if (!renderer.extensions.has('EXT_color_buffer_float')) return () => renderer.render(scene, camera)
  const rt = new T.WebGLRenderTarget(1, 1, {
    type: T.HalfFloatType,
    minFilter: T.LinearMipmapLinearFilter,
    magFilter: T.LinearFilter,
    generateMipmaps: true,
    depthTexture: new T.DepthTexture(1, 1),
    samples: software ? 0 : 2,
  })
  const pass = new T.Scene(),
    ortho = new T.OrthographicCamera(-1, 1, 1, -1, 0, 2)
  const size = new T.Vector2(),
    proj = new T.Vector2()
  const material = new T.ShaderMaterial({
    uniforms: {
      hdr: { value: rt.texture },
      depthMap: { value: rt.depthTexture },
      size: { value: size },
      proj: { value: proj },
      clipPlanes: { value: new T.Vector2(camera.near, camera.far) },
    },
    depthWrite: false,
    depthTest: false,
    vertexShader: 'varying vec2 coord;void main(){coord=uv;gl_Position=vec4(position.xy,0.,1.);}',
    fragmentShader: `
 uniform sampler2D hdr,depthMap;uniform vec2 size,proj,clipPlanes;varying vec2 coord;
 vec3 at(vec2 uv){float d=texture2D(depthMap,uv).r;float z=(clipPlanes.x*clipPlanes.y)/(clipPlanes.y-d*(clipPlanes.y-clipPlanes.x));return vec3((uv*2.-1.)*proj*z,-z);}
 float ao(vec2 uv,vec3 p,float noise){
  if(p.z< -34.||p.z>-.38)return 1.;
  vec2 dx=vec2(1./size.x,0.),dy=vec2(0.,1./size.y);
  vec3 x1=at(uv+dx)-p,x2=p-at(uv-dx),y1=at(uv+dy)-p,y2=p-at(uv-dy);
  vec3 N=normalize(cross(abs(x1.z)<abs(x2.z)?x1:x2,abs(y1.z)<abs(y2.z)?y1:y2));
  float radius=clamp(0.48*size.y/(-p.z*proj.y),4.,120.);
  float total=0.;vec2 dir=vec2(cos(noise*6.28),sin(noise*6.28));
  for(int i=0;i<12;i++){
   dir=mat2(-.737,.675,-.675,-.737)*dir;
   float r=(float(i)+.8)/12.;
   vec3 delta=at(uv+dir*(2.+r*r*radius)/size)-p;
   float l=length(delta);
   total+=max(0.,dot(delta,N)/(.0001+l)-.082)*(1.-smoothstep(.09,1.17,l));
  }
  return clamp(1.-total*.168,.4,1.);
 }
 void main(){
 vec2 uv=coord;vec3 p=at(uv);float noise=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))));
 vec3 c=textureLod(hdr,uv,0.).rgb;
 vec3 soft=textureLod(hdr,uv,1.15).rgb;
 float edge=length(c-soft);
 c=mix(c,soft,.12*smoothstep(.13,.81,edge));
 vec3 glow=textureLod(hdr,uv,3.5).rgb*.13+textureLod(hdr,uv,5.45).rgb*.095;
 c=c*ao(uv,p,noise)+max(glow-.067,vec3(0.));
 c=max(c,vec3(0.));c=c*(1.46*c+.22)/(c*(1.37*c+.24)+.165);
 c=mix(c,vec3(dot(c,vec3(.22,.71,.07))),.045);
 c+=vec3(.0035,.006,.01)*(1.-smoothstep(0.,.12,c.g));
 gl_FragColor=vec4(c,1.);
 #include <colorspace_fragment>
 gl_FragColor.rgb+=(noise-.5)*.013;
 }`,
  })
  pass.add(new T.Mesh(new T.PlaneGeometry(2, 2), material))
  return () => {
    material.uniforms.clipPlanes.value.set(camera.near, camera.far)
    renderer.getDrawingBufferSize(size)
    rt.setSize(size.x, size.y)
    proj.set(1 / camera.projectionMatrix.elements[0], 1 / camera.projectionMatrix.elements[5])
    renderer.setRenderTarget(rt)
    renderer.render(scene, camera)
    renderer.setRenderTarget(null)
    renderer.render(pass, ortho)
  }
}
