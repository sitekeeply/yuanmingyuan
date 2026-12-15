import {PI,cos,sin,TAU,abs,mix,max,tint} from './math.js'
import * as S from './surfaces.js'
import {carve} from './carving.js'

// Keep the whole painted register between the lips of the vessel, irrespective
// of the radius of each row. Another row can have its own number of repeats.
export function thrown(g,profile,col,material,n,repeats=1,ao=1,rotation=0){
  const first=g.count
  g.lathe(0,0,profile,col,material,n,ao,rotation)
  const low=profile[0][0],high=profile.at(-1)[0]
  if(material===S.Bronze||material===S.Stone||abs(high-low)<.0001)return
  for(let i=first;i<g.count;i++){
    const k=i*3
    g.uv[k]*=repeats
    g.uv[k+1]=(g.y+high-g.p[k+1])/(high-low)
  }
}
export function collar(g,y,r,w,col,n=36,material=S.Bronze){
  g.lathe(0,0,[[y-w,r-w*.713],[y-.754*w,r+.473*w],[y,r+w],[y+.754*w,r+.473*w],
    [y+w,r-w*.713]],col,material,n)
}

function cast(g,level,small){
  const high=level===2,carved=level!==0
  const body=small?0x9f783e:0x576356,polish=small?0xe2b361:0x9a8d62
  const fillet=small?0xc59650:0x747767
  const N=high?76:carved?44:16,step=TAU/3
  // Footing. A shaded course and a convex upper lip carry the tripod.
  const base=small?0x59291a:0xd1cec0
  g.lathe(0,0,[[.0,.796],[.027,.814],[.079,.814],[.091,.777],[.128,.739],
    [.18,.703],[.221,.724],[.248,.792],[.292,.791],[.311,.774],[.311,0]],
    base,small?S.Coating:S.Stone,N)
  if(carved){
    thrown(g,[[.113,.766],[.148,.737],[.186,.726],[.216,.735]],
      base,small?S.Sandalwood:S.Relief,N,18)
    collar(g,.09,.786,.013,small?fillet:base,N,small?S.Bronze:S.Stone)
  }
  const suffix=high?'':carved?'_side':'_far'
  for(let j=0;j<3;j++){
    g.at(0,.312,0,j*step,()=>g.at(0,0,.406,0,()=>{
      carve(g,'paw'+suffix,S.Bronze,body)
    }))
  }
  for(let s of [-1,1]){
    g.at(.804*s,1.227,0,0,()=>carve(g,'ear'+suffix,S.Bronze,body,s,1,1))
  }
  const lathe=(p,c=body,t=S.Bronze,repeats=1,ao=1)=>thrown(g,p,c,t,N,repeats,ao,PI*.5)
  lathe([[.738,0],[.741,.189],[.769,.311],[.813,.449],[.861,.523],
    [.893,.563],[.959,.614],[1.003,.635],[1.042,.651]])
  lathe([[1.036,.649],[1.101,.663],[1.174,.651],[1.231,.636],
     [1.273,.603],[1.298,.577]],small?0xf3be80:0xbfc7b2,S.Taotie,9,.981)
  lathe([[1.288,.583],[1.326,.553],[1.388,.565],[1.409,.671],[1.431,.697],
    [1.458,.694],[1.491,.662],[1.493,.603],[1.463,.571],[1.373,.521],[1.226,.587],
    [1.122,.615],[.983,.587],[.837,.415],[.832,0]])
  collar(g,1.044,.65,.016,polish,N)
  collar(g,1.298,.58,.014,polish,N)
  if(carved){
    collar(g,.927,.592,.008,fillet,N)
    collar(g,1.01,.645,.007,fillet,N)
    collar(g,1.36,.562,.012,fillet,N)
    collar(g,1.431,.696,.008,polish,N)
    lathe([[.858,0],[.891,.389],[.928,.486]],0x322719,S.Wood,1,.61)
    for(let i=0;i<42;i++){
      const a=i*TAU/42
      g.orb(.626*cos(a),.978,.626*sin(a),.016,.019,.016,polish,S.Bronze,high?7:4,high?4:3)
    }
  }
  // Pierced dome. The grille has open gaps between the spirals and ribs.
  const cap=(a,u)=>{
    const r=.606*cos(u*1.162)
    return [cos(a)*r,1.493+.429*sin(u*1.162),sin(a)*r]
  }
  if(carved){
    for(let i=0;i<24;i++) {
      const a=i*TAU/24
      const sample=high?14:5,n=high?7:4
      const path=[]
      for(let j=0;j<=sample;j++)path.push(cap(a,j/sample))
      g.pipe(path,.0151,body,n,S.Bronze)
      const m=high?31:10
      for(let k=0;k<2;k++){
        const pts=[]
        for(let j=0;j<=m;j++){
          const t=j/m
          const b=TAU*t*1.13,r=(1-t*.833)
          pts.push(cap(a+PI/24+(k?1:-1)*cos(b)*.137*r,.233+.492*k+.291*sin(b)*r))
        }
        g.pipe(pts,.0127,k?fillet:body,n,S.Bronze)
        if(high)g.orb(...pts.at(-1),.015,.015,.015,k?fillet:body,S.Bronze,7,5)
      }
    }
    for(let i=0;i<2;i++){
      const v=.47+i*.413
      collar(g,cap(0,v)[1],cap(0,v)[0],.018,fillet,N)
    }
    collar(g,1.5,.611,.017,fillet,N)
  }else lathe([[1.468,.639],[1.659,.578],[1.819,.417],[1.91,.208]])
  lathe([[1.857,.304],[1.899,.288],[1.937,.233],[1.941,.123],[1.981,.095],
      [2.021,.144],[2.067,.117],[2.096,.041],[2.152,.079],[2.211,.046],[2.241,0]],fillet)
  collar(g,1.934,.217,.013,polish,N)
  for(let i=0;i<12;i++) {
    const a=i*TAU/12
    g.at(0,1.986,0,a,()=>{
      g.rod([.119,-.055,0],[.181,.059,0],.047,.011,body,high?10:6,S.Bronze)
    })
  }
}
function design(small) {
  const fine=g=>cast(g,2,small),middle=g=>cast(g,1,small),coarse=g=>cast(g,0,small)
  fine.level=d=>d<(small?5.3:8.9)?fine:d<36?middle:coarse
  return fine
}
const ritual=design(false),indoor=design(true)
export function incense(g,scale=1,small=false){
  if(g.far)return
  if(g.near)g.stamp(small?indoor:ritual,0,0,0,0,342,scale)
  else {
    const p=[[.0,.774],[.277,.77],[.33,.472],[.789,.354],[1.115,.66],
      [1.287,.613],[1.418,.682],[1.597,.54],[1.887,.23],[2.17,0]]
    g.lathe(0,0,p.map(([y,x])=>[y*scale,x*scale]),0x586659,S.Bronze,10)
  }
}
