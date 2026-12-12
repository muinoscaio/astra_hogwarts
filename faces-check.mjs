import { chromium } from 'playwright'
import { build } from 'esbuild'
let js = await build({
  stdin: {
    resolveDir: process.cwd(),
    contents: `
import {pupil} from './src/students.js'
import {T,scene,loaded} from './src/world.js'
const c=new T.OrthographicCamera(-.177,.177,.175,-.262,.001,12)
c.position.z=3
const r=new T.WebGLRenderer({antialias:true});r.setSize(1128,920)
document.body.style.margin='0';document.body.appendChild(r.domElement)
scene.background=new T.Color('#1d2531')
const light=new T.DirectionalLight(0xffe1c6,1.98);light.position.set(-2,2,3)
scene.add(light,new T.HemisphereLight(0xe6f2ff,0xcdb9aa,1.62))
loaded().then(()=>{
r.setScissorTest(true);for(let i=0;i<6;i++){
 let h=pupil([0,1,2,3,7,14][i],false)
 h.root.scale.setScalar(1);h.root.position.set(0,-1.594,0)
 h.head.rotation.y=(i%3-1)*-.27;h.head.rotation.x=-.057
 r.setViewport(i%3*376,i<3?460:0,375,459);r.setScissor(i%3*376,i<3?460:0,375,459);r.render(scene,c);h.root.visible=false
}
document.title='ready'})
`,
  },
  bundle: true,
  write: false,
  minify: true,
  loader: { '.webp': 'dataurl', '.jpg': 'dataurl', '.svg': 'dataurl' },
})
let b = await chromium.launch({
  executablePath: process.env.CHROME_PATH || '/usr/bin/google-chrome',
  args: ['--no-sandbox', '--enable-unsafe-swiftshader', '--use-angle=swiftshader'],
})
let p = await b.newPage({ viewport: { width: 1128, height: 920 } })
p.on('pageerror', console.error)
await p.setContent('<body><script>' + js.outputFiles[0].text + '</script>')
await p.waitForFunction(() => document.title === 'ready')
await p.screenshot({ path: '/tmp/headcheck.jpg', quality: 93 })
await b.close()
