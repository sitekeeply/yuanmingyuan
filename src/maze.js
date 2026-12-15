// Huanghuazhen's inclined fret bricks are bounded by two courses of brick,
// a vine frieze and slabs of coping. A stone edging runs along both toes.
import {PI,sin,cos,atan2,hypot,mix,round,abs,min,max,random,unit,tint} from './math.js'
import * as S from './surfaces.js'
import {ground as G} from './world.js'
import {formalTree} from './topiary.js'
import {X,W,N,S as south,Z,layout} from './labyrinth.js'
import {mazeFountain} from './mazeFountain.js'
import {mazeIslet} from './moat.js'
import {mazePavilion,portal} from './gardenRotunda.js'

const pair=[-1,1],ash=0xb0aaa1,dark=0x77736b
// [height, half thickness, surface, base colour, horizontal repeat, shade]
const mould=[
 [.023,.684],
 [.038,.424,S.RiverPebbles,0xbaa791,.844,.849],
 [.051,.419,S.Stone,0x837967,1.619,.683],
 [.051,.331,S.Stone,0x9e907c,1.774,.743],
 [.131,.33,S.Blocks,0xb5a68e,1.262,.684],
 [.182,.325,S.Blocks,0xab9b83,1.104,.877],
 [.217,.293,S.Stone,0xa39888,1.887],
 [.259,.293,S.Stone,ash,1.787],
 [.273,.278,S.Stone,0x8b8278,1.93],
 [.273,.248,S.Stone,dark,1.13,.679],
 [.812,.248,S.FretBrick,0xb0a797,1.104],
 [.827,.269,S.Stone,dark,1.534,.914],
 [.86,.283,S.Stone,0xbab0a3,1.236],
 [.982,.283,S.Brick,0xa29a8d,2.693,.911],
 [.988,.274,S.Stone,dark,1.376,.813],
 [1.085,.274,S.VineBrick,0xb4ac9b,.361],
 [1.09,.306,S.Stone,dark,1.363,.816],
 [1.113,.314,S.Stone,0xb3a995,1.213],
 [1.191,.314,S.Stone,ash,1.217],
 [1.209,.311,S.Stone,ash,1.217],
 [1.213,.239,S.Stone,ash,1.217]
]
const shoots=[1633,4947,7799,1237].map(seed=>g=>{
  const r=random(seed)
  for(let j=0;j<97;j++){
    const x=r()-.5,z=.42*(r()-.5),h=.023+.053*r()**2
    const a=r()*6.283,c=cos(a),s=sin(a),k=.004+r()*.004
    const col=tint(j%5===1?0xae9e53:0x717634,.68+r()*.592)
    g.face([x-c*k,-.006,z-s*k],[x+c*k,-.006,z+s*k],[x+.024*s,h,z-.024*c],null,col,S.Green,1,1,.761,[0,1,0])
  }
})
function wall(path){
  let distance=0
  const frames=[]
  for(let i=0;i<path.length;i++){
    const [x,z]=path[i],[X,Z]=path[max(0,i-1)],[u,v]=path[min(path.length-1,i+1)]
    const dl=hypot(x-X,z-Z),dr=hypot(u-x,v-z)
    const [tx,tz]=unit((dl?(x-X)/dl:0)+(dr?(u-x)/dr:0),(dl?(z-Z)/dl:0)+(dr?(v-z)/dr:0),0)
    const r=dr?min(1.431,dr/abs(tx*(u-x)+tz*(v-z))):1
    distance+=dl
    frames.push({x,z,u:-tz*r,v:tx*r,d:distance})
  }
  const A=path[0][0],B=path[0][1]
  return g=>{
    const p=(f,h,w=0)=>[f.x-A+w*f.u,h,f.z-B+w*f.v]
    const out=g.far?[[.01,.271],[1.189,.271,S.Brick,dark,1.62]]:mould
    for(let i=1;i<path.length;i++){
      const f=frames[i-1],t=frames[i],L=t.d-f.d
      const panel=(a,b,c,d,col,mat,h,v,shade=1,u=0)=>{
        const k=g.count
        g.face(a,b,c,d,col,mat,h,v,shade)
        if(u)for(let j=k;j<k+4;j++)g.uv[3*j]+=u
      }
      for(let s of pair){
        for(let j=1;j<out.length;j++){
          if(!g.near&&j>1&&j<8)continue
          let [y,r,m,col,h,ao]=out[j]
          const [Y,R]=out[!g.near&&j===8?1:j-1]
          let v=m===S.Brick?.088:m===S.FretBrick||m===S.VineBrick?1:max(.028,hypot(Y-y,R-r)/2.31)
          const left=s>0?f:t,right=s>0?t:f
          panel(p(left,Y,R*s),p(right,Y,R*s),p(right,y,r*s),p(left,y,r*s),col,m,L/h,v,ao,(s>0?f.d:-t.d)/h)
        }
      }
      g.face(p(f,1.214,.254),p(t,1.214,.254),p(t,1.214,-.254),p(f,1.214,-.254),ash,S.Stone,L*.46,.213)
      if(g.far)continue
      if(g.near){
        // Slender turf ribbon bedded in the stone coping.
        g.face(p(f,1.237,.222),p(t,1.237,.222),p(t,1.237,-.222),p(f,1.237,-.222),0x625e34,S.Soil,L*.61,.243,.998)
        for(let s of pair){
          const left=s>0?f:t,right=s>0?t:f
          g.face(p(left,1.201,s*.222),p(right,1.201,s*.222),p(right,1.237,s*.222),p(left,1.237,s*.222),
            0x756644,S.Soil,L,.033,.963)
        }
        const patches=max(1,round(L/1.176))
        for(let j=0;j<patches;j++){
          const alpha=(j+.5)/patches
          g.stamp(shoots[(i+j)%4],mix(f.x,t.x,alpha)-A,1.239,mix(f.z,t.z,alpha)-B,atan2(f.z-t.z,t.x-f.x),9.843,L/patches,1,1)
        }
        if(L>1.362)g.at((f.x+t.x)*.5-A,0,(f.z+t.z)*.5-B,atan2(f.z-t.z,t.x-f.x),()=>{
          const count=round(L/.934)
          for(let j=1;j<count;j++){
            const x=L*(j/count-.5)
            g.box(x,1.165,0,.006,.098,.633,0x736855,S.Stone,.794)
            g.box(x,.146,0,.006,.163,.668,0x82796c,S.Stone,.611)
          }
        })
      }
    }
    if(!g.far){
      for(let s of pair){
        const frame=s<0?frames[0]:frames.at(-1)
        g.at(frame.x-A,0,frame.z-B,atan2(s*frame.v,s*(-frame.u)),()=>{
          g.box(0,.601,.027,.548,1.177,.146,0x988d7c,S.Blocks)
          g.box(0,1.157,.033,.626,.127,.263,0xb9ae9a,S.Stone)
          g.box(0,.135,.011,.663,.193,.183,0x827764,S.Stone)
          g.panel(0,.608,.104,.436,.639,0xab9f8c,S.FretBrick,.923,1)
        })
      }
    }
  }
}
function lanternTree(w,x,z,seed){
  const r=random(seed)
  const h=1.071+r()*.371
  // The engraving shows three separately rounded heads on slender stems.
  const base=G+1.214
  w.draw(x,base,z,0,g=>{
    if(g.far)return
    g.post(0,.0,0,.024,h*.972,0x63432e,S.Bark,g.near?8:5,.014)
    g.lathe(0,0,[[.0,.171],[.036,.153],[.057,.149],[.137,.174],[.163,.195],[.191,.196],[.192,.072]],
      0x7b6449,S.Stone,8)
  })
  for(let i=0;i<3;i++){
    const k=h*(.196-.017*i)
    w.sheared.push({x,z,y:base+h*(i===0?.343:i===1?.637:.949),w:k,d:k*.973,h:k*(i===2?.971:.738),
      tint:.854+.221*r(),rot:r()*6.283,pear:i===2})
  }
}
export function maze(w){
  w.maze={x:X,z:Z,north:N-Z,south:south-Z,width:W}
  w.flat(X,(south+N)/2,2*W+3.067,south-N+3.264,G)
  w.reserve(X,76,76,112)
  w.draw(X,G,Z,0,g=>{
    const l=W+.283,T=south-Z+.563,B=N-Z-.289
    g.face([-l,.016,T],[l,.016,T],[l,.016,B],[-l,.016,B],0xb19975,S.Loess,W,T-B)
  })
  const pins=[]
  const add=(x,z)=>{
    if(pins.some(([u,v])=>(x-u)**2+(z-v)**2<1.608**2))return
    if(abs(x-X)>W-2.173&&abs(z-Z)<4.239 || abs(x-X)<5.123&&(z>south-2.496||z<N+2.115))return
    pins.push([x,z])
  }
  layout(path=>{
    const f=path[0]
    w.draw(f[0],G,f[1],0,wall(path))
    for(let i=1;i<path.length;i++){
      const [x,z]=path[i-1],[u,v]=path[i]
      const L=hypot(u-x,v-z),a=atan2(z-v,u-x)
      w.block((x+u)/2,(z+v)/2,L+.153,.591,G-.028,1.229,a)
      if(L>3.231){
        const count=max(1,round(L/6.456))
        for(let j=0;j<=count;j++){
          const t=j/count
          add(mix(x,u,t),mix(z,v,t))
        }
      }
    }
  },(x,z)=>{
    w.orchard??=[]
    w.orchard.push([x,z,'willow',6.363])
    w.draw(x,G,z,0,g=>{
      g.lathe(0,0,[[.011,1.927],[.196,1.932],[.238,1.877],[.227,1.716],[.203,1.68],[.137,1.666]],0xab9479,S.Blocks,8,1,PI/8)
      g.post(0,.018,0,1.762,.163,0x80714d,S.Soil,8,1.76,1,true)
    })
  })
  pins.forEach(([x,z],i)=>lanternTree(w,x,z,12381+i*36219))
  for(const [x,z,a] of [[X,south,0],[X,N,PI],[X+W,Z,PI/2],[X-W,Z,-PI/2]]){
    portal(w,x,z,a,z===south?2.184:z===N?2.007:1.754)
  }
  mazePavilion(w)
  mazeIslet(w)
  mazeFountain(w)
}
