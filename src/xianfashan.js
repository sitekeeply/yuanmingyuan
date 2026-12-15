// Xianfa Shan. A three-turn ascent is graded into an eight-metre mound.
// Elevations, the clipped path mesh and walking use the same height field.
import {ceiling,terrazzo} from './pavement.js'
import {PI,TAU,abs,sin,cos,atan2,hypot,mix,random,smooth} from './math.js'
import {ground as G} from './world.js'
import {paintings} from './illusion.js'
import {mountainGates} from './triumph.js'
import * as S from './surfaces.js'
import {white,bone,profile,curve,slab} from './mouldings.js'
import {relief,stoneCourse} from './reliefs.js'
import {pillar,vessel} from './orders.js'

export const X=2100,Z=201
const lower=39.214,upper=10.274,step=(lower-upper)/3
const pair=[-1,1],aqua=0x39747d,trim=0xbd8a3e,gold=0xe4b056,ochre=0xc59761,rose=0xc28364
const datum=G+8, floor=datum+.582

function spiral(t){
  const a=t*TAU+PI,r=lower-step*t
  return [X+cos(a)*r,Z+sin(a)*r]
}
// The shoulder of each turn is slightly banked. Across the rest of the
// section the lower and upper grades meet with horizontal tangents.
function bench(x,z){
  const r=hypot(x,z)
  const f=.5+atan2(z,x)/TAU
  const s=(lower-r)/step
  const k=Math.floor(s-f)+f
  const h=t=>8*smooth(-.071,3.063,t)
  let v=mix(h(k),h(k+1),smooth(.199,.801,s-k))
  return mix(v,8,1.-smooth(7.63,10.1,r))
}
function sheaf(g,z,y,r,color,gilt=false){
  g.at(0,y,z,0,()=>{
    g.lathe(0,0,[[0,.72*r],[.046,.97*r],[.183,1.089*r],[.317,r],[.427,.747*r],[.538,.516*r],
      [.639,.694*r],[.703,.627*r],[.753,.489*r],[.867,.312*r],[1.012,.067*r]],color,gilt?S.Bronze:S.Kiln,12)
  })
}

function crest(g,Y,radius,upper=false){
  const wedge=PI/8
  const radiusAt=t=>upper?radius*(1-.771*t+.073*sin(t*PI)):
    radius*(1-.619*t-.081*sin(PI*t))
  const side=(u,t)=>{
    const k=2*u-1,r=radiusAt(t)
    const y=upper?Y+.974*t:Y+1.808*t**1.844
    return [r*k*sin(wedge),y+(upper?.061:.321)*k**4*(1.-t)**2,r*cos(wedge)]
  }
  const M=g.near?12:5
  for(let i=0;i<8;i++)g.at(0,0,0,i*PI/4,()=>{
    g.patch(M,M,side,aqua,S.Kiln,2.372,1.466)
    if(g.far)return
    const spine=(u,bias)=>Array.from({length:M+1},(_,j)=>{
      const [x,y,z]=side(u,j/M);return[x,y+bias,z]
    })
    g.pipe(spine(1,.124),upper?.083:.126,gold,9,S.Bronze)
    if(g.near)for(let j=1;j<15;j++)g.pipe(spine(j/15,.018),upper?.022:.036,aqua,6,S.Kiln)
    const eave=Array.from({length:M+1},(_,j)=>side(j/M,0))
    for(let j=0;j<2;j++)g.pipe(eave.map(([x,y,z])=>[x,y-.079*j,z]),upper?.063:.088,j?ochre:gold,9,S.Kiln)
    const [x,y,z]=side(1,0)
    g.at(x,y,z,PI/8,()=>{
      if(!upper){
        const ring=curve([[0,.047],[.241,.238],[.368,.577],[.181,.728],[.039,.532],[.164,.452]],7)
        g.pipe(ring.map(([x,y])=>[0,y,x]),.067,gold,8,S.Bronze)
      }else g.orb(0,.106,0,.088,.248,.096,gold,S.Bronze,9,5)
    })
    if(!upper){
      const b=radius*cos(wedge),A=radius*sin(wedge)
      for(let j=0;j<4;j++){
        const x=(j/3-.5)*1.24*A
        g.box(x,-.197+Y,b-.663,.129,.191,1.393,ochre,S.Stone)
        g.box(x,-.283+Y,b-.809,.198,.117,.806,cream,S.Stone)
      }
    }
  })
  if(upper)return
  const y=Y+1.77
  g.lathe(0,0,[[y-.216,2.457],[y,2.527],[y+.197,2.241],[y+.302,1.513],
    [y+.413,1.441],[y+.597,1.51],[y+.693,1.566],[y+.772,1.582]],gold,S.Kiln,8,1,PI/8)
  if(!g.far){
    for(let j=0;j<8;j++)g.at(0,0,0,j*PI/4,()=>{
      g.panel(0,y+.46,1.421,.981,.384,0xbc9b62,S.Swag)
    })
    crest(g,y+.759,1.754,true)
    sheaf(g,0,y+1.619,.437,trim,true)
    vessel(g,0,y+2.233,0,1.341,gold,true)
  }
}
const cream=0xe4c7a2,radius=5.528,H=5.493
const R=radius*cos(PI/8),A=radius*sin(PI/8)
const archPath=(r,y,n=33)=>Array.from({length:n},(_,k)=>{
  const a=(k/(n-1)-.5)*PI
  return [r*sin(a),y+r*cos(a)]
})

function vertical(g,id){
  const open=id%2===0
  const r=1.343,h=2.837
  for(let s of pair){
    g.box(s*(A+r)/2,H*.5,-.353,A-r,H,.812,rose,S.Stucco)
    if(!g.far){
      const x=s*(A-.327)
      g.at(x,0,.123,0,()=>{
        stoneCourse(g,[[0,.428,.442],[.131,.415,.436],[.186,.328,.339],[.712,.32,.343],
          [.789,.359,.373],[.856,.382,.404]],cream)
        pillar(g,0,.832,.006,3.624,.212)
        g.box(0,4.576,.016,.697,.334,.708,cream,S.Stone)
      })
    }
  }
  const path=archPath(r,h,g.near?33:13)
  slab(g,[[-r,H],...path,[r,H]],.058,.829,cream,S.Stone)
  if(!open)g.box(0,2.196,-.436,r*2+.034,4.446,.636,rose,S.Stucco)
  if(g.far)return
  const frame=[[-r,0],...path,[r,0]]
  for(const t of pair)g.at(0,0,t>0?.064:-.779,t>0?0:PI,()=>{
    profile(g,frame,[[-.041,-.031],[-.031,.033],[.018,.068],[.068,.092],[.083,.081],
      [.166,.071],[.183,.144],[.22,.153],[.261,.109],[.279,-.041]],bone)
    for(let s of pair){
      g.box(s*(r+.107),h,.069,.396,.117,.287,ochre,S.Stone)
      g.box(s*(r+.121),h+.093,.077,.443,.065,.317,bone,S.Stone)
    }
    const tile=open?S.EnamelShell:S.EnamelPeony
    g.box(0,4.322,.076,.605,.479,.216,cream,S.Stone)
    for(let s of pair){
      g.box(.281*s,4.296,.15,.042,.61,.078,gold,S.Kiln)
      g.box(0,4.296+.269*s,.15,.591,.051,.09,gold,S.Kiln)
    }
    g.panel(0,4.296,.185,.549,.551,0xf0e8cf,tile)
    g.stamp(relief(tile),0,4.296,.186,0,53,.564,.555,.087,white)
    if(!open) {
      const sheet=id===1||id===5?S.WhiteCrane:S.Mandarin
      const d=t<0?.037:-.149
      g.panel(0,1.916,d,2.412,2.636,0xddc598,sheet)
      g.stamp(relief(sheet),0,1.916,d+.001,0,23,2.406,2.641,.159,bone)
      for(let k of pair) {
        g.box(1.242*k,1.956,d,.098,2.96,.209,bone,S.Stone)
        g.box(0,1.931+k*1.389,d,2.622,.115,.191,ochre,S.Stone)
      }
      g.at(0,0,-.029,0,()=>g.box(0,.221,.024,2.82,.441,.24,bone,S.Stone))
      if(g.near)for(let j=0;j<11;j++){
        const a=(j/10-.5)*PI
        g.rod([0,3.422,d],[1.074*sin(a),3.422+.507*cos(a),d],.027,.071,ochre,8,S.Stone)
      }
    }
  })
}

function pavilion(g){
  const ring=(arr,col,mat=S.Stone)=>g.lathe(0,0,arr,col,mat,8,1,PI/8)
  ring([[-1.441,6.947],[-.439,6.947],[-.398,6.636],[-.249,6.627],[-.203,6.381],
    [-.055,6.381],[.003,6.269],[.003,0]],bone)
  for(let j=0;j<8;j++)g.at(0,0,0,PI/4*j,()=>{
    g.at(0,0,R,0,()=>vertical(g,j))
    if(!g.far){
      g.box(0,4.891,R-.243,4.406,.56,1.226,rose,S.Stucco)
      g.panel(0,4.916,R+.382,3.098,.397,0xc6a777,S.Swag,3)
      g.box(0,4.741,R-1.132,3.549,.172,.358,bone,S.Stone)
      if(g.near)g.stamp(relief(S.EnamelLeaf),0,4.974,R+.414,0,32,.51,.501,.095,bone)
      g.at(0,0,R-1.153,PI,()=>g.panel(0,4.913,.019,2.962,.329,0xceae81,S.Swag,3))
    }
  })
  ring([[5.121,5.721],[5.239,5.917],[5.279,5.953],[5.333,6.135],[5.406,6.143],
    [5.474,6.182],[5.562,6.173],[5.622,6.105],[5.669,0]],cream)
  crest(g,5.713,6.627)
  if(g.far)return
  ceiling(g)
  if(g.near)terrazzo(g)
}

function climb(w){
  w.hill(X,Z,45,45,8)
  w.flat(X,Z,91,91,G,0,false)
  w.flat(X,Z,12.44,12.44,datum)
  w.grades??=[]
  w.grades.push({x:X,z:Z,r:44,above:bench})
  const path=[]
  for(let j=0;j<=171;j++)path.push(spiral(j/57))
  w.path(3.887,...path)
  w.path(4.177,spiral(3),[X-4,Z])
  w.path(3.783,[X+44,Z],[X+37,Z],spiral(.5))
  w.draw(X,floor,Z,0,pavilion)
  w.roofs.push({x:X,z:Z,w:11.231,d:11.231,y:floor,a:0,col:aqua})
  for(let i=0;i<4;i++)w.walk(X,Z,4.798,11.573,floor,i*PI/4)
  for(let j=0;j<4;j++){
    const a=j*PI/2
    w.walk(X+4.925*sin(a),Z+4.925*cos(a),3.633,1.667,floor,a)
    w.steps(X+5.636*sin(a),Z+5.636*cos(a),3.174,floor,datum,1.818,a,false,4)
  }
  for(let j=0;j<8;j++){
    const a=j*PI/4
    if(j%2)w.block(X+(R-.447)*sin(a),Z+(R-.447)*cos(a),4.361,.787,floor,5.243,a)
    else for(let s of pair){
      const x=(A-.374)*s,z=R-.354
      w.block(X+cos(a)*x+sin(a)*z,Z+cos(a)*z-sin(a)*x,.683,1.199,floor,5.133,a)
    }
  }
  const Rng=random(33717)
  w.orchard??=[]
  // Keep a west-east vista from the pavilion. The walls of the walks
  // carry pine and juniper, with broad crowns farther down the hill.
  for(let tier=0;tier<3;tier++){
    const N=[39,26,17][tier]
    for(let i=0;i<N;i++){
      const t=tier+(i+.693*Rng())/N
      const [x,z]=spiral(t)
      const a=t*TAU+PI,d=step*.5+Rng()*1.313-.647
      const u=x-cos(a)*d,v=z-sin(a)*d
      if(abs(v-Z)<5.32 || hypot(u-X,v-Z)<10.79)continue
      const h=(tier===2?3.71:tier===1?5.471:6.371)+Rng()*2.526
      const type=Rng()<.472?'pine':Rng()<.741?'cypress':'elm'
      w.orchard.push([u,v,type,h])
      for(let j=0;j<3;j++){
        const dx=(Rng()-.5)*2.317,dz=(Rng()-.5)*2.811
        w.orchard.push([u+dx,v+dz,'shrub',.917+1.713*Rng()])
      }
    }
  }
}

export function perspective(w){
  climb(w)
  mountainGates(w,X,Z)
  paintings(w)
  w.path(5.1,[2020,191],[2023,192],[2027,196.5],[2031.5,200.5],[2038,201],[2048,201],[2061,201])
  w.path(5.178,[2139,201],[2155,201],[2169,201])
  w.flat(2165,201,7.81,39.814,G,0,false)
  for(let j=0;j<6;j++)for(let s of pair)w.tree(2164+j*32,201+s*24,'cypress',8)
  for(let s of pair){
    w.path(3.6,[2161,Z+s*20],[2332,Z+s*20],[2334.923,Z+s*18.741],[2334.923,Z+s*16.564],[2334.923,Z+s*8.174],[2335.531,Z+s*6.104])
    w.path(2.26,[2334.923,Z+s*14.947],[2338.269,Z+s*14.947],[2343.52,Z+s*14.947],[2346.63,Z+s*18.036])
    w.path(3.613,[2164.2,Z],[2164.2,Z+s*19.93])
    
  }
}
