import * as S from './surfaces.js'
import {PI,TAU,sin,cos,max,abs,round,random,tint} from './math.js'
import {collar,thrown} from './bronzes.js'
import {brass,chi,zitan,table,foot,dark} from './cabinet.js'
import {relief,stoneCourse} from './reliefs.js'

const pair=[-1,1],red=0x811f13,raised=0x913717,rim=0xdfae56
function fan(g){
  const ebony=0x311a16
  const R=random(3765)
  g.lathe(0,0,[[0,.23],[.019,.24],[.054,.233],[.073,.204],[.09,.197],[.147,.178],
      [.169,.182],[.197,.211],[.217,.209],[.223,.154],[.246,.137],[.276,.087],[.317,.067],
      [.367,.074],[.416,.044],[.441,.031],[1.891,.029]],ebony,S.Zitan,32)
  for(const [h,r] of [[.023,.239],[.086,.198],[.196,.209],[.246,.135],[.363,.074],[.445,.031],[1.737,.032]])
    collar(g,h,r,.006,brass,24)
  thrown(g,[[.092,.198],[.143,.18],[.171,.184]],0xb37937,S.Sandalwood,40,7)
  const outer=.621
  const L=2.344
  // A convex silk core stops daylight entering between densely overlapped feathers.
  g.orb(0,L,0,outer*.752,outer*.904,.042,0x303128,S.Coating,36,14)
  for(let j=0;j<4;j++){
    const radius=outer*(.92-j*.213)
    const qty=[38,29,19,8][j]
    const step=TAU/qty
    for(let l=0;l<qty;l++){
      const a=(l+j*.604)*step+R()*.034
      const size=(.295-j*.021)*(.91+.14*R()),w=.094+R()*.013
      const rho=radius-.22*size+R()*.016
      const C=cos(a),F=sin(a)
      const c=tint(0xd2dfa9,.779+R()*.249)
      g.patch(6,6,(u,v)=>{
        const f=v-.68
        const d=(u-.5)*2
        const x=w*d*(.69+.312*sin(PI*v))+.023*f
        const y=rho+f*size
        return [C*y+F*x,L+(F*y-C*x)*1.188,
          .047+j*.027+.013*d-.008*d*d+.044*f+.016*sin(PI*v)]
      },c,S.Feather,1,1,(u,v)=>.77+.23*v)
    }
  }
  g.orb(0,L,.136,.084,.099,.026,brass,S.Bronze,24,16)
  g.orb(0,L,.161,.037,.039,.023,0x294a3b,S.Coating,16,12)
  for(let i=0;i<8;i++){
    const a=i*TAU/8
    g.orb(.062*cos(a),L+.075*sin(a),.151,.014,.014,.013,rim,S.Bronze,9,6)
  }
  for(let s of pair){
    g.pipe([[.012*s,1.686,.012],[.067*s,1.818,.041],[.121*s,1.879,.077],
      [.112*s,1.942,.092],[.078*s,1.919,.102]],.014,brass,8,S.Bronze)
    g.pipe([[.012*s,1.686,.012],[.057*s,1.631,.061],[.082*s,1.593,.073],
      [.081*s,1.438,.084]],.006,0xae762b,7,S.Bronze)
    g.orb(.081*s,1.44,.085,.024,.04,.024,brass,S.Bronze,11,8)
    g.lathe(.081*s,.084,[[1.112,.03],[1.22,.031],[1.391,.014],[1.41,.014]],0x9d3615,S.Felt,14)
  }
}

fan.cutout=true

export function moulding(g,x,y,z,w,h,t,edge=.04,lacquer=red){
  g.at(x,y,z,0,()=>{
    g.box(0,0,-.033,w+.019,h+.019,.067,lacquer,S.Coating)
    g.panel(0,0,.002,w,h,0xfff6eb,t)
    const carved=t===S.GiltDragon||t===S.Sandalwood
    if(g.near&&carved)g.stamp(relief(t,.94),0,0,.003,0,12,w,h,edge*.441,0xffeede)
    for(const s of pair){
      for(let i=0;i<3;i++){
        const a=edge*[.326,.682,.983][i],b=edge*[.437,.286,.348][i]
        const D=edge*[1.23,1.624,.981][i],t=i===1?S.Bronze:S.Coating
        const C=i===1?brass:i===2?0x5a1f15:lacquer
        g.box(s*(w*.5+a),0,.005,b,h+2*a+b,D,C,t)
        g.box(0,s*(h*.5+a),.005,w+2*a-.001,b,D,C,t)
      }
      if(!g.near)continue
      g.rod([-w/2,s*h/2,.026],[w/2,s*h/2,.026],.005,.005,rim,6,S.Bronze)
      g.rod([s*w/2,h/2,.026],[s*w/2,-h/2,.026],.005,.005,rim,6,S.Bronze)
    }
  })
}

function leaf(g,w,h,j){
  const k=abs(j)
  g.box(0,h*.5+.097,0,w-.068,h-.193,.113,red,S.Coating)
  for(const s of pair){
    g.box(s*(w*.5-.054),h*.5,0,.091,h,.149,red,S.Coating)
    g.box(s*(w*.5-.023),h*.5,.071,.014,h,.013,brass,S.Bronze)
    g.box(s*(w*.5-.061),h*.5,.077,.022,h,.015,raised,S.Coating)
    g.box(s*(w*.5-.063),.063,0,.152,.126,.369,zitan,S.Zitan)
    g.box(s*(w*.5-.063),.117,0,.173,.029,.404,raised,S.Zitan)
    if(!g.near)continue
    const wing=k===0?s===1:j<0
    const x=wing?w*.45:-w*.45
    g.at(x,0,0,0,()=>{
      for(const y of [.372,h*.476,h-.292]){
        g.box(.0,y,.086,.076,.141,.016,brass,S.Bronze)
        g.orb(0,y,.101,.02,.021,.015,rim,S.Bronze,10,7)
      }
    })
  }
  for(const [height,size] of [[.196,.101],[.967,.072],[h-.046,.094]]){
    g.box(0,height,0,w-.09,size,.175,red,S.Coating)
    g.box(0,height+.021,.089,w-.087,.009,.011,brass,S.Bronze)
  }
  const width=w-.245
  moulding(g,0,.593,.074,width,.602,S.Sandalwood,.052)
  if(k){
    const bottom=1.061,top=h-.493
    // Mirror the painted animals on opposing leaves, but not the joinery.
    const start=g.count
    moulding(g,0,(top+bottom)*.5,.074,width,top-bottom,S.LacquerScreen,.051)
    if(j>0)for(let i=start;i<g.count;i++){
      if(g.uv[3*i+2]===S.LacquerScreen)g.uv[3*i]=1-g.uv[3*i]
    }
    g.panel(0,h-.292,.069,width,.266,0xf7ce8f,S.Sandalwood,2)
    g.box(0,h-.453,.069,w-.137,.056,.047,raised,S.Coating)
  }else{
    moulding(g,0,1.499,.074,width,.817,S.GiltDragon,.057)
    const size=width*.951
    moulding(g,0,h-.177-size/2,.078,size,size,S.Brocade,.054)
    for(const s of pair){
      g.rod([s*.34,h-.19,.096],[0,h+.121,.089],.006,.006,brass,6,S.Bronze)
    }
  }
  const shoulder=1-(k===2?.17:k===1?.091:0)
  g.box(0,h,0,w+.003,.042,.195,raised,S.Zitan)
  g.box(0,h-.019,.002,w+.017,.014,.203,rim,S.Bronze)
  if(!g.near)return
  for(const s of pair){
    const angle=k?0:PI
    g.stamp(chi,k===0?s*w*.47:.005,h+.013,0,angle,31,
      s*w*.732,shoulder,.892,rim)
  }
  g.lathe(0,0,[[h,.062],[h+.057,.086],[h+.102,.044],[h+.148,.061],
    [h+.181,.03],[h+.204,.02]],brass,S.Bronze,16)
  g.orb(0,h+.23,0,.055,.058,.055,0xe6b467,S.Bronze,18,12)
}

function cushion(g){
  const w=.749,d=.416
  const point=(a,r)=>{
    const v=t=>Math.sign(t)*Math.abs(t)**.287
    return [w*r*v(cos(a)),d*r*v(sin(a))]
  }
  let row=0
  for(let [y,r] of [[.005,.87],[.016,.971],[.032,1],[.072,1.004],[.1,.993],[.113,.958]]){
    for(let i=0;i<=88;i++){
      const a=TAU*i/88,[x,z]=point(a,r)
      const fix=t=>Math.sign(t)*Math.abs(t)**1.576
      const nx=fix(cos(a)),nz=fix(sin(a))
      const l=Math.hypot(nx,nz)
      g.v(x,y,z,nx/l,0,nz/l,0xf5dfa9,S.SilkSeat,i/11,1-y*7,.831+1.39*y)
      const k=g.count-1
      if(row&&i)g.quad(k-90,k-1,k,k-89)
    }
    ++row
  }
  // The surface sags a little in the centre, with a welting cord
  // that follows the rounded seam where the top and side are sewn.
  const p=[]
  for(let i=0;i<=100;i++){
    const [x,z]=point(TAU*i/100,.955)
    p.push([x,.115,z])
  }
  g.pipe(p,.0079,0xd8a456,8,S.Cloth)
  g.patch(32,16,(u,v)=>{
    const x=2*u-1,z=1-2*v
    const r=Math.max(abs(x),abs(z))
    const b=(1+Math.min(abs(x),abs(z))**6.97)**(-.145)
    return [x*b*w*.957,.115+.042*(1-r*r)+.0043*r*r*sin(x*23.3+z*22.7),z*b*d*.957]
  },0xf4e1b3,S.SilkSeat,2,1)
}

export function chair(g){
  const wood=0x74341c
  stoneCourse(g,[[.359,.836,.415],[.384,.895,.46],[.406,.912,.464],[.417,.87,.433],
    [.488,.87,.433],[.499,.886,.446],[.524,.885,.449],[.532,.94,.482],
    [.55,.941,.481],[.564,.916,.465],[.578,.938,.486],[.602,.926,.47]],wood,S.Zitan)
  g.box(0,.353,0,1.673,.017,.825,dark,S.Zitan)
  g.box(0,.565,0,1.874,.009,.965,rim,S.Bronze)
  for(const s of pair){
    g.panel(0,.452,.439,1.64,.076,0xffdfa6,S.Sandalwood,6,1)
    for(const t of pair)g.stamp(foot,s*.797,.012,t*.364,Math.atan2(s,t),68,1.09,.992,1.09,wood)
  }
  if(g.near)g.stamp(cushion,0,.597,.03,0,31,1)
  for(let i=-1;i<=1;i++){
    const a=abs(i),top=a?1.387:1.628,w=a?.49:.786
    g.at(i*.619,.598,-.411+a*.059,-i*.197,()=>{
      const h=top-.598
      g.box(0,h/2,0,w,h,.134,wood,S.Zitan)
      moulding(g,0,h*.503,.077,w-.121,h-.16,i===0?S.GiltDragon:S.Sandalwood,.043,wood)
      g.box(0,h,0,w+.016,.028,.163,rim,S.Bronze)
      if(i===0){
        for(let s of pair)g.stamp(chi,-s*.366,h+.007,0,0,27,s*.535,.676,.674,rim)
      }else g.stamp(chi,.201*i,h,0,0,27,-.663*i,.714,.826,brass)
    })
  }
  for(const s of pair){
    g.at(s*.826,0,0,-PI/2,()=>{
      g.box(.011,.761,0,.775,.323,.105,wood,S.Zitan)
      g.box(.013,.896,0,.884,.051,.142,wood,S.Coating)
      g.box(.018,.919,0,.899,.023,.128,brass,S.Bronze)
      for(let k of pair)g.at(0,0,0,k===-1?0:PI,()=>{
        moulding(g,0,.758,.062,.671,.174,S.Sandalwood,.031,wood)
      })
      g.stamp(chi,-.377,.916,0,0,28,1.293,.972,1.032,rim)
    })
    g.orb(.826*s,1.012,.479,.053,.052,.052,brass,S.Bronze,24,14)
    // Pierced scrolled apron beneath the seat.
    g.stamp(chi,s*.748,.371,.399,PI,21,s*.862,-.497,.525,wood)
  }
  g.box(0,.094,.723,1.194,.149,.365,dark,S.Zitan)
  g.box(0,.165,.723,1.211,.048,.385,wood,S.Zitan)
  g.panel(0,.093,.908,1.063,.104,0xeeb964,S.Sandalwood,5)
  g.box(0,.192,.723,1.173,.013,.354,0xdaaf7d,S.SilkSeat)
}

export function throne(g){
  leaf(g,1.617,3.524,0)
  for(const s of pair){
    let x=.809,z=0
    for(let j=1;j<=2;j++){
      const w=j===1?1.134:1.071,a=-s*j*.256
      const dx=.5*w*cos(a),dz=.5*w*abs(sin(a))
      g.at(s*(x+dx),0,z+dz,a,()=>leaf(g,w,j===1?3.273:2.987,s*j))
      x+=2*dx
      z+=2*dz
    }
    if(g.near)g.stamp(fan,s*1.983,.002,1.167,-s*.119,39,1)
  }
  g.at(0,0,1.287,0,()=>chair(g))
  table(g,0,2.897,1.734,.669,.628,true)
}
