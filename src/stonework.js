import {stoneCourse} from './reliefs.js'
import {carve} from './carving.js'
import {PI,cos,sin,abs,min,max,round,mix,tint,clamp} from './math.js'
import * as S from './surfaces.js'

function sculpture(key,d1,d2,stone=S.Spout) {
  const near=g=>carve(g,key,stone)
  const mid=g=>carve(g,key+'_side',stone)
  const far=g=>carve(g,key+'_far',stone)
  near.level=d=>d<d1?near:d<d2?mid:far
  return near
}
const cap=sculpture('capital',5.75,19,S.Marble)
const dragon=sculpture('spout',4.89,23.78)
const white=0xccc8be,light=0xd3cfc5

const turn=sculpture('elbow',3.38,21.87)
export function dragonDrain(g,x,y,z,rotation,angle=false){
 if(g.far)return
 const w=angle?1.214:.916,h=angle?1.179:.913,d=angle?1.282:.978
 if(g.near)g.stamp(angle?turn:dragon,x,y,z,rotation,313,w,h,d,white)
 else g.at(x,y,z,rotation,()=>carve(g,angle?'elbow_far':'spout_far',S.Spout,white,w,h,d))
}
export function scuppers(g,x1,z1,x2,z2,rotation,drop=.562) {
  if(g.far)return
  const count=max(1,round(Math.hypot(x2-x1,z2-z1)/3.29))
  for(let i=0;i<=count;i++){
    const x=mix(x1,x2,i/count),z=mix(z1,z2,i/count)
    dragonDrain(g,x,-drop,z,rotation)
  }
}
function pedestal(g){
  const c=0xffffff
  stoneCourse(g,[[.0,.149,.149],[.099,.149,.149],[.123,.134,.134],[.144,.127,.127],
    [.163,.132,.132],[.179,.11,.11]],c,S.Marble)
  stoneCourse(g,[[.813,.102,.102],[.834,.112,.112],[.849,.12,.12],
    [.886,.118,.118],[.896,.109,.109]],c,S.Marble)
  for(let i=0;i<4;i++)g.at(0,0,0,i*PI/2,()=>{
    g.panel(0,.511,.1005,.148,.517,0xe2dfd1,S.Relief,1,1.6,.938)
    for(const s of [-1,1]){
      g.rod([s*.081,.211,.099],[s*.081,.785,.099],.009,.009,c,5,S.Marble)
      g.rod([-.082,.5+s*.279,.099],[.082,.5+s*.279,.099],.009,.009,c,5,S.Marble)
    }
    for(const y of [.215,.78])g.orb(0,y,.102,.028,.039,.014,c,S.Marble,7,5)
  })
}
function vase(g){
  g.lathe(0,0,[[.514,.018],[.523,.09],[.546,.089],[.563,.079],[.569,.038],
    [.588,.057],[.619,.061],[.648,.045],[.657,.03],[.669,.047],[.679,.041],
    [.704,.045],[.712,.096],[.735,.092]],0xffffff,S.Marble,11)
}
function plate(g) {
  for(const s of [-1,1]){
    g.at(0,0,0,s>0?0:PI,()=>{
      g.patch(14,7,(u,v)=>[u-.5,v-.5,.014*sin(u*PI)*sin(v*PI)],
        0xffffff,S.DragonStone,1,.92,(u,v)=>.803+.197*sin(v*PI))
    })
  }
}
function postOnce(g,x,y,h){
  if(!g.posts)g.posts=new Set()
  const X=round((g.x+x*g.k)*60),Z=round((g.z-x*g.s)*60)
  const key=((X*170001+Z)*8192+round((y+g.y)*70))*2+round(h)
  if(g.posts.has(key))return false
  g.posts.add(key)
  return true
}
export function railing(g,L,N,Y,scale){
  const pitch=L/N
  // A single mitred longitudinal profile follows the incline. A separate
  // rounded rail and the line of vase-shaped struts leave real openings.
  const section=(path,colour,texture=S.Stone,U=L*.367,V=.096)=>{
    for(let s of [-1,1]){
      for(let i=0;i<path.length-1;i++){
        const [a,b,k=1]=path[i],[c,d]=path[i+1]
        const u=s<0?L:0,v=L-u
        g.face([u,a*scale+Y*u/L,b*scale*s],[v,a*scale+Y*v/L,b*scale*s],
          [v,c*scale+Y*v/L,d*scale*s],[u,c*scale+Y*u/L,d*scale*s],colour,texture,U,V,k)
      }
    }
  }
  section(g.near?[[0,.154,.783],[.136,.154],[.167,.139],[.173,.103,.763],[.207,.086],[.207,0]]:
    [[0,.143],[.192,.143],[.192,0]],white)
  section([[.19,.059],[.516,.059]],white)
  if(g.near){
    section([[.208,.069,.8],[.233,.076],[.251,.076],[.266,.059]],white)
    section([[.468,.059,.813],[.487,.078],[.514,.078],[.535,.065],[.535,0]],light)
    section([[.268,.064],[.462,.064]],white,S.Relief,N*4,.645)
    // Triple reed, bevels and a broad crown on the handrail.
    section([[.724,0,.78],[.73,.063,.81],[.745,.079],[.767,.076,.772],
      [.773,.068],[.794,.08],[.824,.081],[.845,.069],[.863,.035],[.867,0]],light)
  }else {
    section([[.176,.066],[.528,.066]],white,S.Relief,N*3,.824)
    section([[.717,.078],[.854,.078],[.863,0]],light)
  }
  for(let i=0;i<=N;i++){
    const x=pitch*i,h=Y*i/N
    const color=tint(light,.974+.026*sin(i+g.x*13.45+g.z*.287))
    if(postOnce(g,x,h,scale)){
      g.box(x,h+.448*scale,0,.196*scale,.883*scale,.196*scale,color,S.Stone)
      if(g.near){
        g.stamp(pedestal,x,h,0,0,51,scale,scale,scale,color)
        g.stamp(cap,x,h+.872*scale,0,g.k<-.401?PI+.151:.176,334,scale,scale,scale,color)
      }else g.post(x,h+.871*scale,0,.117*scale,.352*scale,color,S.Stone,7,.109*scale,.94,true)
    }
    if(i===N)continue
    const n=max(2,round(pitch/(.712*scale)))
    for(let k=1;k<n;k++){
      const d=pitch*k/n,y=h+Y*k/(n*N)
      g.post(x+d,y+.507*scale,0,.035*scale,.241*scale,white,S.Marble,7)
      if(g.near)g.stamp(vase,x+d,y,0,0,56,scale,scale,scale,color)
    }
    if(g.near&&abs(Y)<.031&&pitch>.923){
      for(let k of [-1,1]){
        const u=x+pitch*.5
        const w=min(.591*scale,pitch*.531)
        g.box(u,h+.367*scale,k*scale*.068,w+.022*scale,.227*scale,.026*scale,white,S.Stone,.89)
        g.at(u,h+.367*scale,k*.081*scale,k<0?PI:0,()=>{
          g.panel(0,0,.002,w,.206*scale,light,S.DragonStone)
          g.stamp(plate,0,0,.0023,0,12,w,.206*scale,scale,light)
        })
      }
    }
  }
}

export function tread(g,width,f,b,y,h,step,col){
  const sections=max(1,round(width/2.113))
  const X=[-width/2]
  for(let k=1;k<sections;k++)X.push(width*((k+.082*sin(k*7+step*3.12+g.x))/sections-.5))
  X.push(width/2)
  // Backing in the deeply recessed mortar joints.
  if(sections>1)g.box(0,y-.5*h-.021,(b+f)*.5-.009,width-.047,h,b-f-.019,tint(col,.67),S.Stone,.51)
  for(let i=0;i<sections;i++){
    const x=X[i]+.0035,w=X[i+1]-.0035
    const color=tint(col,.936+.069*sin(i*7+g.x*12.38+step*13.971))
    const nosing=min(.017,h*.118)
    const run=(v,z,V,Z,occlusion=1,shade=color)=>{
      g.face([x,y+v,z],[w,y+v,z],[w,y+V,Z],[x,y+V,Z],shade,S.Stone,
          (w-x)/2.164,Math.hypot(v-V,z-Z)/2.164,occlusion)
    }
    run(-h,b,-.039,b,.828)
    run(-.039,b,-nosing,b+.002,.936)
    run(-nosing,b+.002,-.003,b-.006,1,col)
    run(-.003,b-.006,0,b-nosing,1,col)
    run(0,b-nosing,0,f,.962)
  }
}
