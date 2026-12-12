// Glazing, masonry and leadwork on the lake elevation.
import {T, PI, add, box, cyl, ball, beam, ring, panel, group, wall, roof, stone, trim, iron, gold, dark, art, canvas, glow} from './world.js'
import {arch, windowAt, rose} from './art.js'
import {paneLight} from './night.js'
import {spire} from './airspace.js'
const sides=[-1,1]
const glazing=[]
function lancet(style){
 if(glazing[style])return glazing[style]
 const hue=['#ffe0a4','#a8bdd5','#df9c57','#3c5165'][style]
 return glazing[style]=art(canvas(208,864,c=>{
   c.beginPath()
   c.moveTo(5,862);c.lineTo(5,172);c.quadraticCurveTo(5,62,104,5);c.quadraticCurveTo(203,62,203,172);c.lineTo(203,862)
   c.closePath();c.save();c.clip()
   c.fillStyle=hue
   c.fillRect(0,0,208,864)
   for(let row=0;row<49;row++){
    for(let j=0;j<8;j++){
     const u=(j+(row%2)*.5)*31,v=row*18
     c.fillStyle='rgba(60,29,8,'+(.14+.123*Math.cos(v*.2334+u*.1421))+')'
     c.strokeStyle='#221f2060';c.lineWidth=1.7
     c.beginPath();c.moveTo(u,v-18);c.lineTo(u+15.5,v);c.lineTo(u,v+18);c.lineTo(u-15.5,v);c.closePath();c.fill();c.stroke()
    }
   }
   c.fillStyle='#262329';c.fillRect(100,146,8,734)
   for(let i=0;i<6;i++)c.fillRect(0,181+i*125,210,7)
   c.lineWidth=8;c.strokeStyle='#272323'
   for(const x of [52,156]){
    c.beginPath();c.moveTo(x-47,184);c.quadraticCurveTo(x-43,127,x,105);c.quadraticCurveTo(x+43,127,x+47,184);c.stroke()
   }
   c.beginPath();c.arc(104,75,25,0,PI*2);c.stroke()
   const shade=c.createLinearGradient(0,0,0,865)
   shade.addColorStop(0,'#10091955');shade.addColorStop(.46,'#23181600');shade.addColorStop(.63,'#32141420');shade.addColorStop(1,'#070b192e')
   c.fillStyle=shade;c.fillRect(0,0,208,864);c.restore()
 }),false)
}
function tracery(x,y,z,width,h,order){
 const d=width*.78
 box(stone,x,y+h*.42,z-.11,width+.28,h*.864,.33,0,.46)
 arch(x,y,z+.075,width,h-d,d,0,.232,.488)
 arch(x,y+.112,z+.047,width-.41,h-d-.139,d-.168,0,.112,.277,stone)
 const paneWidth=(width-.64)/3,paneH=h-d+.247
 for(let i=-1;i<=1;i++){
  const X=x+i*(paneWidth+.094),k=[0,3,1,2,0,1,3,0][(order+8)%8]
  panel(lancet(k),X,y+.151+paneH/2,z+.114,paneWidth,paneH,0,(k===3?.51:k===1?.98:1.39)+i*.073)
  if(i<1)box(trim,X+.5*(paneWidth+.094),y+.175+paneH*.475,z+.181,.106,paneH*.95,.198)
 }
 for(let j=1;j<=2;j++)box(trim,x,y+j*(paneH/3),z+.217,width-.2,.127,.206)
 const r=width*.197
 rose(x,y+paneH+r+.112,z+.15,r)
 ring(trim,x,y+paneH+r+.112,z+.19,r+.04,.087)
 box(trim,x,y+.047,z+.199,width+.367,.228,.61)
 for(let s of sides){
  const X=x+s*(width*.5+.251)
  box(trim,X,y+(h-d)*.5,z+.109,.152,h-d+.28,.41)
  cyl(trim,X,y+h-d+.24,z+.101,.189,.682,.11,8)
 }
 paneLight(x,y+paneH*.5,z,width,h,0)
}
function gable(x,z,base,w,rise,extension){
 const profile=new T.Shape()
 profile.moveTo(-w/2,0);profile.lineTo(w/2,0);profile.lineTo(0,rise);profile.closePath()
 add(new T.ExtrudeGeometry(profile,{depth:extension,bevelEnabled:false}),wall,x,base,z-extension)
 for(let s of sides){
  const slope=Math.atan2(rise,w/2),len=Math.hypot(rise,w/2)
  box(roof,x+s*w*.25,base+rise*.5+.13,z-extension*.5,len+.62,.19,extension+.682,0,1,0,-s*slope)
  box(trim,x+s*w*.25,base+rise*.5,z+.301,len+.29,.234,.183,0,1,0,-s*slope)
 }
 box(iron,x,base+rise+.27,z-extension*.5,.243,.234,extension+.713)
 cyl(iron,x,base+rise+.97,z+.17,.058,2.39,.026,8)
 ball(gold,x,base+rise+.66,z+.17,.141)
}
function flankingSpire(x,z,start,height,r,cone){
 const y=start+height
 cyl(wall,x,start+height*.5,z,r,height,r,16)
 for(const k of [-4.32,-.963,-.583,-.191])cyl(trim,x,y+k,z,r+.055,.172,r+.188,16)
 for(let n=0;n<9;n++){
  const a=n*PI*2/9
  windowAt(x+r*Math.sin(a),y-2.507,z+r*Math.cos(a),r*.429,2.51,a,n%3?1:0,false)
 }
 cyl(roof,x,y+.632,z,1.23*r,1.264,r*.931,24)
 cyl(roof,x,y+cone*.5+.608,z,r*.957,cone-1.191,.032,24)
 cyl(iron,x,y+cone+.517,z,.071,1.46,.023)
 ball(gold,x,y+cone+.38,z,.14)
 spire(x,z,r,y,cone)
}
function easternHall(){
 // Seven unequal bays and a central bank of leaded lancets. The wall projects
 // over the sloping shore, leaving the eastern courtyard open behind the ridge.
 const z=25.67
 box(stone,34.685,-4.931,24.717,33.96,12.4,2.63)
 box(wall,34.685,10.106,24.721,33.96,18.84,1.903)
 for(const h of [1.388,2.052,16.437,18.716,19.46])
  box(trim,34.684,h,z+.08,34.03,.241,.572)
 for(let j=0;j<7;j++){
  const X=20.54+j*4.688
  tracery(X,4.807,z,3.059,11.47,j)
  for(let k of [-1,1]){
   windowAt(X+.475*k,3.38,z+.03,.714,1.72,0,j%2?1:0,false)
   box(trim,X+k*1.217,17.764,z+.092,.251,2.41,.31)
   arch(X+k*.653,16.616,z+.061,1.147,1.154,.824,0,.12,.227)
  }
  const h=j===3?3.282:2.37
  box(wall,X,19.1+h/2,z-1.052,2.576,h,3.06)
  gable(X,z+.49,19.1+h,2.61,2.16,3.08)
  windowAt(X,19.74+h*.39,z+.507,1.234,h*.94,0,j%3===2?1:0)
  if(j%2===0){
   box(stone,X,26.66,17.6,1.471,8.01,1.332)
   for(let s of sides)cyl(stone,X+s*.418,31.024,17.6,.319,2.141,.283,8)
   for(let k of [29.56,30.48])box(trim,X,k,17.6,1.76,.287,1.603)
  }
 }
 for(let i=0;i<=7;i++){
  const X=18.196+i*4.688
  box(wall,X,6.63,z+.283,.814,26.97,1.103)
  box(stone,X,1.45,z+.841,1.117,17.11,.632)
  for(let h of [2.03,6.15,10.18,16.396,19.84])box(trim,X,h,z+.58,1.081,.338,1.51)
  box(trim,X,12.906,z+.704,.308,7.42,.443,0,1,.128,0)
  cyl(trim,X,20.825,z+.231,.461,2.66,.442,8)
  cyl(roof,X,23.338,z+.231,.713,3.25,.012,8)
  ball(gold,X,25.081,z+.231,.099)
 }
 flankingSpire(19.45,25.53,-10,34,1.095,6.83)
 flankingSpire(49.75,24.94,-11,35,1.317,7.9)
}
function westGallery(){
 // A deep gabled oriel breaks the western range, with its own octagonal bays.
 const x=-32.617,z=27.42
 box(stone,x,-4.927,25.31,13.77,12.39,4.18)
 box(wall,x,11.41,24.55,13.63,21.81,5.67)
 gable(x,z,22.23,13.817,10.714,13.13)
 for(const h of [1.33,6.76,7.35,20.96,22.19])box(trim,x,h,z,13.97,.346,.819)
 for(let i=-1;i<=1;i++){
  const X=x+3.755*i
  windowAt(X,3.957,z+.092,1.591,4.114,0,i!==1?1:0)
  tracery(X,7.91,z+.037,2.683,12.42,i+1)
 }
 rose(x,25.518,z+.081,2.462)
 for(const r of [2.512,2.78])ring(trim,x,25.518,z+.14,r,.149)
 for(const s of sides){
  flankingSpire(x+6.328*s,z-.16,-13,s<0?42:39,1.484,s<0?12:9.4)
  const X=x+s*1.89
  box(trim,X,12.1,z+.41,.428,22.13,.54)
  cyl(roof,X,24.26,z+.41,.479,2.671,0,8)
 }
}
export function lakeElevation(){
 group('castle')
 easternHall()
 westGallery()
 // Slim dormers and tapering lead rolls round the roof of the main tower.
 const base=53,H=35,R=10.6
 for(let j=0;j<22;j++){
  const rot=j*PI/11,s=Math.sin(rot),c=Math.cos(rot)
  const point=(k,r)=>[-24+r*s,base+k*H,-15+r*c]
  for(const k of [.14,.31,.48,.65,.8]){
    const top=Math.min(.969,k+.169)
    beam(iron,point(k,R*(1-k)*.985),point(top,R*(1-top)*.985),.059)
  }
  if(j%2===0)for(let k of [.342,.551]){
   const r=R*(1-k)*.987
   const [x,y,z]=point(k,r)
   cyl(wall,x,y,z,.476,1.961,.486,12)
   cyl(roof,x,y+1.931,z,.643,2.004,.023,12)
   windowAt(x+s*.489,y+.041,z+c*.489,.481,1.126,rot,(j/2)%4===1?1:0,false)
  }
 }
 group('done')
}
