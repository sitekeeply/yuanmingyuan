// Canopy supported by two cranes. Local +z points north towards the fountains.
import {chair} from './throne.js'
import {stoneCourse} from './reliefs.js'
import {castOrnament} from './carving.js'
import {chi} from './cabinet.js'
import {PI,TAU,sin,cos,mix,abs,max,tint} from './math.js'
import * as S from './surfaces.js'

const pair=[-1,1],bronze=0x806438,gold=0xbf903f,silk=0xffdb83
const crane=castOrnament('crane',S.Verdigris,9.75,42.6)
const colour=[0x42a697,0xe89527,0x8f2547,0xbbcece,0x31769b]
// Flat, polished facets give the glass drops their separate reflected glints.
function prism(g){
  const p=(n,h,r)=>[r*cos(n*TAU/6),h,r*sin(n*TAU/6)]
  for(let j=0;j<6;j++){
    const line=[[-.029,.004],[-.044,.018],[-.127,.017],[-.162,.004]]
    for(let l=1;l<line.length;l++){
      const a=line[l-1],b=line[l]
      g.face(p(j,...a),p(j+1,...a),p(j+1,...b),p(j,...b),0xffffff,S.Crystal)
    }
  }
}
function fringe(g){
  g.lathe(0,0,[[-.193,.002],[-.184,.01],[-.17,.009],[-.167,.005],
   [-.151,.009],[-.148,.009]],gold,S.Bronze,8)
  g.lathe(0,0,[[-.043,.02],[-.039,.019],[-.033,.018],[-.025,.007],
   [-.013,.011],[.004,.009],[.02,.011],[.032,.008]],bronze,S.Bronze,9)
  g.orb(0,.001,0,.013,.013,.013,gold,S.Bronze,8,6)
}
function awning(g){
  // The silk is taut at both poles but dips under its own weight in the
  // middle. A few diagonal compression wrinkles fan out from each seam.
  function cloth(u,v){
    const k=2*u-1,depth=sin(PI*v)
    const width=.873+v*.106-.033*depth
    const z=mix(-.526,.787,v)
    const pleat=.009*cos(87*u+.628*sin(7*v))+.004*sin(153*u+6*v)+
      .013*cos(abs(k)*39+11*v)*k*k
    const h=mix(2.743,2.481,v)-depth*(.124-.044*k*k)+pleat*(.22+depth)
    return [k*width,h,z]
  }
  g.patch(154,24,cloth,silk,S.SilkSeat,4,2.6,1,true)
  for(let j=0;j<=4;j++){
    const path=[]
    for(let i=0;i<=36;i++)path.push(cloth(j/4,i/36))
    g.pipe(path,j%4?.002:.008,0xb77c2b,7,S.Cloth)
  }
  for(let i=0;i<11;i++){
    const drape=(u,v)=>{
      const t=(i+u)/11
      const [x,y,z]=cloth(t,1)
      const edge=.091+.073*sin(u*PI)**.86
      const curl=.024*sin(u*PI)+.008*cos(TAU*u*3)
      return [x,y-v*edge,z+.014+.023*sin(PI*v)+v*curl]
    }
    g.patch(18,5,drape,silk,S.SilkSeat,.688,.51,1,true)
    const b=[]
    for(let j=0;j<=18;j++)b.push(drape(j/18,1))
    g.pipe(b,.006,0xa84819,7,S.Cloth)
    g.pipe(b.map(([x,y,z])=>[x,y+.009,z+.003]),.004,0xffdc81,6,S.Cloth)
  }
  for(const s of pair){
    const hem=(u,v)=>{
      const [x,y,z]=cloth((s+1)*.5,u)
      const depth=.076+.072*abs(sin(PI*u*7))
      return [x+s*(.012*sin(v*PI)+.007*v*sin(94*u)),
        y-v*depth,z]
    }
    g.patch(105,5,hem,silk,S.SilkSeat,3,.49,1,s<0)
    g.pipe(Array.from({length:99},(_,j)=>hem(j/98,1)),.007,0xa74517,6,S.Cloth)
  }
}
export function seat(g){
  if(g.far)return
  if(g.near)chair(g)
  else{
    g.box(0,.381,0,1.886,.53,.91,0x803c16,S.Zitan)
    g.box(0,1.067,-.41,1.764,.928,.14,0x98421a,S.Sandalwood)
    g.patch(6,3,(u,v)=>[1.91*(u-.5),2.743-.262*v-.139*sin(PI*v),-.526+1.313*v],silk,S.SilkSeat)
  }
  g.stamp(awning,0,0,0,0,196,1)
  const x=1.523,z=.744
  // Turned cross rail, exactly at the centre of each open beak.
  g.rod([-1.068,2.44,z],[1.068,2.44,z],.021,.021,bronze,g.near?20:7,S.Bronze)
  g.rod([-.938,2.718,-.517],[.938,2.718,-.517],.026,.026,gold,g.near?20:7,S.Bronze)
  for(const s of pair){
    g.at(s*x,0,z,0,()=>{
      g.lathe(0,0,[[0,.358],[.039,.362],[.063,.328],[.072,.318],[.094,.324],
        [.131,.283],[.178,.274],[.211,.305],[.225,.331],[.251,.326],[.252,.191]],
        0x70624a,S.Verdigris,g.near?48:12)
      g.stamp(crane,0,0,0,0,196,-s,1,1,0x796443)
      for(const b of pair){
        g.orb(-s*.271,2.454,b*.067,.012,.012,.011,0xc48e42,S.Bronze,9,6)
        g.orb(-s*.272,2.454,b*.076,.006,.006,.005,0x30241b,S.Bronze,8,4)
      }
    })
    g.orb(1.074*s,2.44,z,.029,.029,.029,gold,S.Bronze,15,7)
    g.orb(s*.946,2.718,-.516,.045,.043,.043,gold,S.Bronze,15,7)
    g.pipe([[s*.62,.069,-.422],[s*.641,1.304,-.44],[s*.666,1.722,-.467],
      [s*.745,1.964,-.483],[s*.868,2.334,-.517],[s*.869,2.718,-.517]],
      .03,gold,g.near?14:6,S.Bronze)
    g.stamp(chi,.337*s,1.653,-.481,0,34,s*.513,1.583,.71,gold)
    for(const h of [2.354,2.391,2.658,2.753]){
      g.orb(.867*s,h,-.517,.044,.024,.044,bronze,S.Bronze,12,8)
    }
    g.lathe(s*.868,-.517,[[2.734,.021],[2.794,.062],[2.848,.029],
         [2.876,.045],[2.943,0]],gold,S.Bronze,16)
  }
  if(g.near)for(let i=-16;i<=16;i++){
    const a=i*2.319,u=.058*i,y=2.358+.034*cos(i*1.02)
    const h=.978+.094*cos(u*16.21)
    g.post(u,y+.024,z+.083,.0038,2.447-y,bronze,S.Bronze,6)
    g.stamp(fringe,u,y,z+.083,a,17,1,h,1)
    g.stamp(prism,u,y,z+.083,a,39,.978,h,.978,colour[abs(i)%5])
  }
}
