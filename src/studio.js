import {project,shadowed} from './contact.js'
import {PI,TAU,cos,sin,abs,round,mix,random,min,max,tint} from './math.js'
import * as S from './surfaces.js'
import {table,books,cabinets,porcelain,brass,zitan,dark,foot} from './cabinet.js'
import {moulding} from './throne.js'
import {collar,thrown,incense} from './bronzes.js'

const pair=[-1,1],rim=0x28436c,white=0xe9eef1
const wood=0x8b4a31
function teaBowl(g,mode){
  const n=64
  const band=(profile,count=2,c=white)=>thrown(g,profile,c,S.Neck,n,count)
  // Blue-painted saucer with a ridge for the foot.
  band([[.0003,.029],[.0031,.032],[.005,.032],[.006,.044],[.009,.054],
      [.014,.066],[.016,.072],[.017,.074]],5)
  band([[.017,.074],[.018,.074],[.018,.071],[.014,.059],[.01,.047],[.01,.034],
    [.012,.031],[.011,.028],[.009,.026],[.009,0]],6)
  g.lathe(0,0,[[.009,.02],[.018,.019],[.02,.018]],white,S.WhiteGlaze,n)
  band([[.018,.018],[.021,.026],[.026,.032],[.033,.037],[.043,.042],[.056,.046],
     [.066,.048],[.072,.051],[.073,.052]],3)
  collar(g,.073,.051,.0013,rim,n,S.Coating)
  g.lathe(0,0,[[.073,.051],[.071,.048],[.06,.044],[.049,.041],[.037,.036],[.03,.031],[.023,.026],
    [.022,.019],[.022,0]],0xe6ece7,S.WhiteGlaze,n,.886)
  if(mode===0){
    // A very shallow concave meniscus at the porcelain rim.
    const begin=g.count
    const liquid=[[.05491,.04361],[.05417,.043073],[.05342,.042612],[.053159,.042179],
       [.053042,.04121],[.053,.04032],[.053,.035],[.053,.024],[.053,.011],[.053,0]]
    g.lathe(0,0,liquid,0xb16d28,S.Tea,n,.927)
    for(let i=begin;i<g.count;i++)g.uv[i*3+1]=liquid[Math.floor((i-begin)/(n+1))][1]/.04361
    return
  }
  band([[.064,.045],[.066,.046],[.068,.042],[.077,.032],[.079,.026],[.082,.016],[.082,0]],4)
  band([[.081,.009],[.086,.008],[.093,.011],[.097,.016],[.099,.016]],1)
  g.lathe(0,0,[[.099,.016],[.1,.013],[.094,.009],[.09,0]],white,S.WhiteGlaze,40)
}
export function teapot(g){
  const ochre=0x863c21,umber=0x5f2812
  const shape=p=>{
    const rings=[]
    for(let i=0;i<p.length-1;i++){
       const a=p[Math.max(0,i-1)],b=p[i],c=p[i+1],d=p[Math.min(p.length-1,i+2)]
       for(let j=0;j<3;j++){
         const t=j/3
         rings.push([0,1].map(k=>b[k]+.5*t*((c[k]-a[k])+t*((2*a[k]-5*b[k]+4*c[k]-d[k])+t*(3*(b[k]-c[k])+d[k]-a[k])))))
       }
    }
    g.lathe(0,0,[...rings,p.at(-1)],ochre,S.Yixing,72)
  }
  shape([[0,.044],[.008,.046],[.01,.043],[.012,.048],[.017,.064],[.023,.071],[.03,.076],
    [.039,.079],[.049,.08],[.059,.078],[.069,.074],[.078,.066],[.086,.053],[.089,.045],
    [.091,.043],[.095,.042],[.098,.042],[.099,.037]])
  shape([[.099,.039],[.101,.045],[.1036,.0453],[.105,.044],[.11,.036],[.114,.026],[.116,.014],
    [.117,.009],[.1194,.0064],[.121,.006],[.124,.008],[.127,.0105],[.13,.011],[.133,.0102],[.135,.0086],[.137,.0059],[.138,0]])
  collar(g,.098,.041,.0014,umber,36,S.Yixing)
  collar(g,.007,.045,.0012,umber,36,S.Yixing)
  // Swept, tapered hollow spout; the dark inside extends right to the mouth.
  const axis=t=>[.057+.07*t+.012*sin(TAU*t),.043+.053*t-.006*sin(TAU*t)]
  for(const s of [1,-1])g.patch(30,27,(u,t)=>{
    const [x,y]=axis(t),[X,Y]=axis(t+.001)
    const a=Math.atan2(Y-y,X-x),k=u*TAU
    const r=.0087+.015*(1-t)**2+.0021*t**9-(s<0?.0021:0)
    return [x-r*sin(a)*cos(k),y+r*cos(a)*cos(k),r*sin(k)]
  },s>0?ochre:0x311609,S.Yixing,1,1,s>0?.946:.491,s<0)
  g.patch(30,4,(u,v)=>{
    const a=u*TAU,r=.00867+.00211*v
    return [.127+.0007*sin(v*PI)-.0823*r*cos(a),.096+.9966*r*cos(a),r*sin(a)]
  },ochre,S.Yixing)
  const points=[]
  for(let i=0;i<29;i++){
    const t=i/28,a=PI*t
    points.push([-.061-.061*sin(a)**.739,.055+.035*cos(a)+.012*sin(a*2),0])
  }
  g.pipe(points,.0083,ochre,14,S.Yixing)
  g.orb(-.062,.084,0,.017,.009,.014,ochre,S.Yixing,16,8)
  g.orb(-.063,.024,0,.01,.008,.011,ochre,S.Yixing,16,8)
  // A smoothed clay lug joins the handle to the shoulder.
  g.orb(-.063,.085,0,.016,.0104,.011,ochre,S.Yixing,24,11)
  g.orb(-.057,.08,0,.014,.013,.017,ochre,S.Yixing,24,11)
  g.orb(0,.138,0,.0024,.001,.0024,0x2a140c,S.Yixing,12,6)
}
function service(g){
  g.box(0,.012,0,.867,.024,.427,dark,S.Zitan)
  for(const s of pair){
    g.box(0,.028,s*.211,.872,.026,.012,zitan,S.Zitan)
    g.box(s*.431,.028,0,.012,.026,.427,zitan,S.Zitan)
    g.box(0,.043,s*.211,.869,.004,.011,brass,S.Bronze)
    g.box(s*.431,.043,0,.011,.004,.427,brass,S.Bronze)
  }
  for(let j=0;j<44;j++){
    g.box(.0189*(j-21.5),.025,0,.0154,.006,.38,wood,S.Zitan)
    project(g,7,g.count-8,g.count-4)
  }
  for(let j=0;j<3;j++)g.at(.029+.148*j,.028,.073-.033*j,.23*j,()=>teaBowl(g,j))
  g.at(-.151,.028,-.061,.34,()=>teapot(g))
  g.at(-.315,.028,.099,0,()=>teaBowl(g,1))
  g.at(.196,.028,-.109,0,()=>{
    thrown(g,[[0,.041],[.009,.047],[.018,.051],[.047,.052],[.103,.052],[.124,.041],
      [.139,.037]],white,S.Porcelain,40,2)
    thrown(g,[[.139,.039],[.166,.039],[.171,.036],[.174,0]],white,S.Neck,40,3)
    collar(g,.141,.04,.002,brass,40)
  })
}
export const tea=shadowed('tea',service,.15,[[3],[7]],true)
function brush(g,x,y,z,a,l,thick){
  let p=[x,y,z]
  for(const [t,r,c] of [[.026,1.1,0x312419],[.212,1,0xbb7b39],[.221,1.22,0x3d2113],
      [.246,1.13,0x493418],[.251,1.17,brass],[.258,1.1,0x351b15],[.267,1.12,0xa78b5d],
      [.276,1.23,0x785742],[.288,.86,0x443838],[.303,.026,0x171719]]){
    const q=[x+cos(a)*t*l,y,z+sin(a)*t*l]
    g.rod(p,q,thick,r*thick,c,12,c===brass?S.Bronze:S.Wood)
    p=q
    thick=Math.min(.0087,r*thick)
  }
}
function desk(g){
  // A paper handscroll with turned rosewood ends, a section of a Wang Hui
  // landscape, silk-wrapped stitched books and a carved inkstone.
  g.box(0,.005,0,1.326,.009,.789,0x354237,S.Cloth)
  project(g,8,g.count-8,g.count-4)
  g.box(.017,.013,0,1.024,.008,.611,0xeeddb9,S.Plain)
  project(g,9,g.count-8,g.count-4,.017)
  g.face([-.348,.018,.156],[.324,.018,.156],[.324,.018,-.155],[-.348,.018,-.155],
    0xfff9f4,S.Handscroll)
  for(const s of pair){
    const R=s<0?.046:.034,x=s*.471
    g.rod([x,R+.01,-.341],[x,R+.01,.341],.015,.015,zitan,20,S.Zitan)
    g.rod([x,R+.01,-.311],[x,R+.01,.311],R,R,0xe1cfa0,30,S.Plain)
    for(const j of pair){
      g.orb(x,R+.01,j*.312,R,.999*R,.001,0xe3cda6,S.Plain,24,13)
      g.rod([x,R+.01,j*.318],[x,R+.01,j*.356],.017,.017,brass,20,S.Bronze)
      g.orb(x,R+.01,j*.359,.016,.017,.004,dark,S.Zitan,15,9)
    }
  }
  g.at(-.829,0,-.043,-.093,()=>books(g,6))
  g.at(.819,0,-.049,.196,()=>{
    const stone=0x343337
    g.box(0,.017,0,.219,.034,.311,dark,S.Zitan)
    g.box(0,.036,0,.214,.006,.305,brass,S.Bronze)
    g.box(0,.056,0,.207,.037,.299,stone,S.Stone)
    for(let j=0;j<2;j++){
      const path=[]
      for(let i=0;i<=48;i++){
        const a=TAU*i/48,u=cos(a),v=sin(a)
        path.push([(.087-.012*j)*Math.sign(u)*abs(u)**.42,.077,(.137-.012*j)*Math.sign(v)*abs(v)**.42])
      }
      g.pipe(path,.006,stone,7,S.Coating)
    }
    g.orb(.003,.075,.064,.059,.002,.046,0x100f13,S.Coating,34,14)
    g.box(.019,.088,-.06,.038,.024,.121,0x191b21,S.Coating)
    for(let i=0;i<2;i++)g.box(.019,.101,-.11+i*.1,.031,.001,.003,brass,S.Bronze)
  })
  g.at(-.718,0,.297,0,()=>{
    g.box(0,.03,0,.071,.06,.068,0xa94e23,S.Stone)
    g.box(0,.043,0,.072,.003,.069,brass,S.Bronze)
    g.orb(0,.07,0,.022,.024,.016,0xc06633,S.Yixing,13,9)
  })
  brush(g,.328,.02,.347,3.088,1.391,.0065)
  brush(g,.297,.021,.364,3.247,1.126,.005)
}
export const calligraphy=shadowed('brushes',desk,.178,[[4],[8],[9,.017]],true)
export function armchair(g){
  table(g,0,0,.618,.541,.444)
  g.box(0,.455,0,.547,.039,.495,0xd8b06f,S.SilkSeat)
  const arc=[]
  for(let i=0;i<=42;i++){
    const a=(i/42-.5)*PI*1.171
    arc.push([.337*sin(a),.776+.291*cos(a),-.278*cos(a)+.05])
  }
  g.pipe(arc,.026,zitan,13,S.Zitan)
  for(const s of pair){
    g.pipe([[s*.242,.435,.188],[s*.294,.597,.171],[s*.323,.716,.118]],.018,zitan,11,S.Zitan)
    const path=[[.307*s,.714,.097],[.304*s,.672,.203],[.343*s,.714,.265],[.346*s,.751,.266]]
    g.pipe(path,.024,zitan,10,S.Zitan)
    g.orb(.346*s,.751,.267,.028,.029,.029,wood,S.Zitan,12,9)
    g.rod([s*.251,.439,-.201],[s*.263,.981,-.145],.024,.019,zitan,12,S.Zitan)
  }
  g.at(0,.737,-.212,0,()=>{
    g.box(0,0,0,.172,.614,.039,zitan,S.Zitan)
    g.panel(0,.119,.022,.144,.176,0xc7976b,S.CarvedWood+1)
    for(const s of pair)g.box(0,.014*s,.025,.166,.008,.012,brass,S.Bronze)
  })
}

export function screen(g,w,h,n,design){
  let X=[0],Z=[0],a=0
  const ww=w/n
  for(let i=1;i<=n;i++){
    const k=(i-(n+1)/2)*-.095
    X.push(X.at(-1)+cos(k)*ww)
    Z.push(Z.at(-1)-sin(k)*ww)
  }
  for(let i=0;i<n;i++){
    const x=.5*(X[i]+X[i+1]-X.at(-1))
    const z=(Z[i]+Z[i+1])*.5
    g.at(x,.0,z,(i-(n-1)/2)*-.095,()=>{
      g.box(0,h*.535,0,ww-.006,h*.929,.1,dark,S.Zitan)
      const b=g.count
      const H=h*.724,W=ww-.084
      moulding(g,0,h*.604,.069,W,H,design,.03,zitan)
      for(let j=b;j<g.count;j++)if(g.uv[j*3+2]===design){
        g.uv[j*3]=(g.uv[j*3]+i)/n
      }
      g.panel(0,h*.158,.052,W,h*.13,0xb88157,S.CarvedWood+1)
      for(const s of pair){
        g.box(s*(ww*.5-.051),.086,0,.079,.173,.227,dark,S.Zitan)
        g.box(s*(ww*.5-.051),.03,0,.092,.04,.321,zitan,S.Zitan)
        g.box(0,h*(s<0?.236:.978),.058,ww-.048,.012,.029,brass,S.Bronze)
      }
    })
  }
}

export function interior(g,w,d,h,isTea){
  const tableW=min(2.471,w*.197)
  const r=Math.round(7193*(g.x+g.z))
  const variety=random(r)
  if(g.near){
    g.at(0,.002,-1.014,0,()=>armchair(g))
    const use=min(1,tableW/(isTea?1.58:2.203))
    g.stamp(isTea?tea:calligraphy,0,.848,.032,isTea?.162:-.015,37,use)
    if(isTea&&tableW>1.687){
      porcelain(g,-tableW*.327,.848,-.127,.429,1)
      g.at(tableW*.328,.849,-.063,0,()=>incense(g,.163,true))
    }
    if(d>5.81){
      const H=min(h-.97,2.914)
      const width=min(5.15,w*.52)
      const design=variety()<.37||isTea?S.Crane:S.Landscape
      const size=design===S.Crane?min(width,H*1.227):width
      g.at(0,-.019,-d*.295,0,()=>screen(g,size,H,design===S.Crane?4:6,design))
    }
    if(w>14.371&&d>5.071){
      for(const s of pair){
        const scale=min(1.063,h*.205,w/20)
        const key=round(variety()*5)
        g.stamp(cabinets[key],s*w*.296,-.023,-d*.421+.47,0,52,scale)
      }
    }
  }
}
