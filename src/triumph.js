// The two gates of Xianfa Shan are of different orders. The flat western
// parapet carries seven glazed ornaments. A lower, undulating cornice to
// the east leaves open the long sightline from the pavilion to the river.
import {PI,TAU,sin,cos,abs,random} from './math.js'
import * as S from './surfaces.js'
import {ground as G} from './world.js'
import {white,bone,curve,profile,slab,volute,border} from './mouldings.js'
import {stoneCourse,relief} from './reliefs.js'
import {pillar,vessel} from './orders.js'
import {formalTree} from './topiary.js'
import {castOrnament} from './carving.js'
import {roof} from './roof.js'
import {openGate} from './grilles.js'

const pair=[-1,1], brass=0xc19348, gold=0xe2b967, amber=0xe0b06b,
    cream=0xe1c594, rose=0xcf8d77, cyan=0x548481, copper=0x8c4b46, umber=0xab6b44
const garland=castOrnament('swag',S.Marble,11,39)
const profileBand=[[-.045,-.031],[-.017,.087],[.044,.09],[.068,.056],[.176,.056],
   [.225,.108],[.235,.147],[.26,.166],[.287,.151],[.319,.083],[.341,-.045]]
// Base, pierced centre, two rolled leaves and a small flower at the top.
// The thickness and curvature read against the sky from both directions.
function crest(detail){
  return g=>{
    const n=detail?7:3,c=detail?9:5
    stoneCourse(g,[[-.032,.674,.301],[.076,.719,.346],[.108,.703,.322],
      [.152,.649,.27],[.218,.641,.26],[.262,.669,.286]],cream)
    g.lathe(0,0,[[.262,.31],[.346,.279],[.38,.184],[.499,.11],[.713,.031]],brass,S.Bronze,12)
    for(let s of pair){
      const wire=(sequence,r,col,z=.014)=>{
        const P=curve(sequence.map(([x,y])=>[s*x,y,z]),n)
        g.pipe(P,r,col,c,S.Kiln)
        if(detail)for(let k of pair)g.pipe(P.map(([x,y,z])=>[x,y,z+r*.92*k]),r*.212,gold,6,S.Bronze)
      }
      wire([[.071,.312],[.338,.276],[.683,.351],[.84,.513],[.766,.678],[.615,.648],[.614,.541],[.692,.543]],.068,amber)
      wire([[.136,.341],[.324,.614],[.526,1.052],[.489,1.332],[.273,1.469],[.09,1.387],[.074,1.195],[.199,1.146],[.23,1.263]],.057,gold)
      wire([[.516,.32],[.39,.453],[.511,.719],[.593,.825],[.577,.934]],.048,cyan)
      if(detail)for(let i=0;i<4;i++){
        const t=i/3
        const a=[s*(.286+t*.178),.49+.313*t,.002]
        const b=[s*(.117+t*.136),.536+.366*t,.004]
        g.rod(a,b,.061-.016*t,.023,i%2?brass:gold,8,S.Kiln)
        g.orb(...b,.041,.072,.059,gold,S.Kiln,8,5)
      }
    }
    g.orb(0,1.368,0,.125,.21,.136,amber,S.Kiln,c+1,6)
    g.orb(0,.6,0,.207,.223,.112,cyan,S.Kiln,c+1,6)
    if(detail)for(let i=0;i<10;i++){
      const a=TAU*i/10
      g.orb(.224*cos(a),.599+.231*sin(a),0,.076,.071,.068,brass,S.Bronze,8,4)
    }
  }
}
const bud=crest(true),budLod=crest(false)
bud.level=d=>d<38?bud:budLod
function floral(g,x,y,scale){
  if(g.near)g.stamp(bud,x,y,0,0,203,scale)
  else if(!g.far)vessel(g,x,y,0,1.306*scale,amber,true)
}
function rosette(g,x,y,z,side,id=S.EnamelShell){
  const r=.648*side
  g.rod([x,y,z-.214],[x,y,z+.029],r,r*.91,cream,18,S.Stone)
  g.rod([x,y,z+.018],[x,y,z+.071],r*.901,r*.843,brass,18,S.Bronze)
  g.box(x,y,z+.035,side*1.048,side*1.048,.11,amber,S.Kiln)
  g.panel(x,y,z+.093,side,side,0xe9dbc5,id)
  g.stamp(relief(id),x,y,z+.095,0,45,side,side,.158,0xffefca)
}
function surround(g,r,h,high,square,accent){
  const n=g.near?36:14
  const q=(t,u=r)=>[u*sin(PI*(t-.5)),h+u*cos(PI*(t-.5))]
  const path=square?[[-r,h],[r,h]]:Array.from({length:n+1},(_,j)=>q(j/n))
  slab(g,[[-r,high],...path,[r,high]],.697,1.394,accent?rose:cream,S.Stone)
  if(g.far)return
  for(let k of pair)g.at(0,0,.697*k,k>0?0:PI,()=>{
    const col=accent?bone:amber
    const reveal=square?[[-r,-.037],[-r,h-.148],[-r,h],[r,h],[r,h-.148],[r,-.037]]:
      [[-r,-.037],...path,[r,-.037]]
    if(square){
      for(let s of pair){
        const X=(r+.195)*s
        g.box(X,h*.494,.092,.418,h+.179,.269,umber,S.Kiln)
        g.box(X,h*.492,.207,.217,h+.182,.091,amber,S.Stone)
        g.box(X,h*.5,.251,.123,h,.091,brass,S.Kiln)
      }
      g.box(0,h+.176,.099,r*2+.772,.353,.441,copper,S.Kiln)
      profile(g,[[-r-.504,h+.28],[r+.504,h+.28]],profileBand,col)
    } else {
      profile(g,reveal,profileBand,col)
      if(g.near){
        g.pipe(border(path,.135).map(([x,y])=>[x,y,.064]),.033,accent?rose:brass,6,S.Kiln)
        for(let j=0;j<9;j++){
          const u=(j+1)/10
          const d=j===4?.036:.012
          slab(g,[q(u-d,r-.019),q(u+d,r-.019),q(u+1.193*d,r+.38),q(u-1.193*d,r+.38)],
            .204,.227,j===4?amber:cream)
        }
      }
    }
    for(let s of pair){
      const X=s*(r+.192)
      g.box(X,h-.057,.095,.513,.153,.414,bone,S.Stone)
      g.box(X,h+.049,.091,.591,.077,.424,amber,S.Stone)
      g.box(X,.411,.047,.479,.902,.333,cream,S.Stone)
      g.box(X,.873,.072,.532,.072,.423,bone,S.Stone)
    }
    const y=h+(square?.867:r+.196)
    if(!square&&r<1.39) {
      g.box(0,y+.069,.063,r*2+.996,.387,.221,0xccaf85,S.Stone)
    }
    rosette(g,0,y,.196,square?.658:r<1.39?.422:.611,accent?S.EnamelLeaf:square?S.EnamelPeony:S.EnamelShell)
    if(g.near){
      for(let s of pair){
        const Y=y+(square?.026:-.162)
        if(r>=1.32||square){
          const a=curve([[.083,Y+.248],[.415,Y+.197],[.743,Y-.047],[1.002,Y-.119],[1.199,Y+.037],[1.16,Y+.167],[.988,Y+.162]],6)
          g.pipe(a.map(([x,y])=>[s*x,y,.153]),.064,gold,9,S.Kiln)
          volute(g,s*.63,Y-.077,.225,.194,s>0?PI*.13:PI*.87,s,brass)
        }
      }
    }
  })
}
const cornice=[[-.216,-.04],[-.201,.102],[-.149,.136],[-.113,.166],[-.062,.148],
  [.102,.173],[.148,.216],[.176,.276],[.237,.304],[.277,.481],[.379,.494],[.402,-.787]]
function westernGate(g){
  const h=7.833,r=1.937,b=4.964,c=1.027,A=7.783
  const anchors=[2.687,7.236]
  surround(g,r,4.156,h,false,false)
  for(let s of pair){
    for(let [lo,hi] of [[r,b-c],[b+c,A]]){
      g.box(s*(lo+hi)*.5,h*.5-.07,0,hi-lo,h+.14,1.394,0xd4a369,S.Stucco)
      if(!g.far){
        g.box(s*(lo+hi)*.5,.421,0,hi-lo+.057,.849,1.674,cream,S.Blocks)
        g.box(s*(lo+hi)*.5,.876,0,hi-lo+.194,.143,1.761,bone,S.Stone)
      }
    }
    g.at(s*b,0,0,0,()=>{
      surround(g,c,3.766,h,true,false)
    })
  }
  if(g.far)return
  stoneCourse(g,[[h-.119,A+.051,.782],[h+.217,A+.138,.889],[h+.384,A+.321,1.134],
    [h+.422,A+.391,1.222],[h+.571,A+.34,1.204]],bone)
  for(let k of pair)g.at(0,0,k*.697,k<0?PI:0,()=>{
    for(let X of anchors)for(let s of pair)g.at(s*X,0,.327,0,()=>{
      stoneCourse(g,[[0,.603,.602],[.217,.61,.609],[.315,.527,.533],
        [.862,.499,.488],[.977,.579,.564],[1.12,.521,.533]],cream)
      pillar(g,0,1.097,.012,5.662,.293)
      g.box(0,7.224,0,1.018,1.046,.924,amber,S.Stone)
      for(let y of [6.764,6.926,7.638,7.899,8.103])
        g.box(0,y,.011,1.266,.168,1.144,cream,S.Stone)
      rosette(g,0,7.308,.429,.454,S.EnamelLeaf)
      if(g.near)for(let i=0;i<14;i++){
        const theta=PI*(i+.5)/14
        const p=(y,r)=>[r*cos(theta),y,.012+r*sin(theta)]
        g.rod(p(1.524,.291),p(6.034,.25),.012,.009,gold,5,S.Bronze)
      }
    })
    for(let s of pair){
      const x=b*s
      g.box(x,6.944,.078,3.547,1.512,.203,0xc38650,S.Stucco)
      g.panel(x,7.281,.191,3.455,.522,0xe7bd7e,S.Swag,2)
      g.stamp(garland,x,6.697,.126,0,68,1.221,1.112,1.272,white)
      for(let y of [5.516,5.66,6.027,6.196,6.977,7.581])g.box(x,y,.111,3.824,.109,.23,cream,S.Stone)
      if(g.near) {
        for(let i=0;i<=12;i++)g.box(x+1.457*(i/6-1),5.891,.166,.121,.314,.169,cream,S.Stone)
        for(let X of [3.361,6.438])g.panel(s*X,3.281,.008,.407,3.979,0xc69559,S.ScrollLeaf,1,4)
      }
    }
    profile(g,[[-A-.096,h],[A+.096,h]],cornice,bone)
    g.panel(0,7.419,.114,4.493,.551,0xe6c28b,S.Swag,3)
    for(let y of [6.991,7.083,7.641])g.box(0,y,.093,4.685,.113,.339,cream,S.Stone)
    if(g.near)g.stamp(garland,0,7.692,.226,0,50,1.441,1.649,1.181,0xf6d491)
  })
  for(let s of pair){
    floral(g,s*4.936,8.398,1.119)
    floral(g,s*2.687,8.398,.679)
    floral(g,s*7.238,8.398,.679)
    vessel(g,s*7.922,8.36,0,.738,brass,true)
  }
  floral(g,0,8.398,1.593)
}
function eastGate(g){
  const H=4.847,r=1.948,b=4.859,c=1.072,A=8.226
  const arc=curve([[-A,H+.235],[-6.067,H+.287],[-4.882,H+.513],[-3.144,H+.199],
     [-2.057,H+.318],[-.762,H+.999],[0,H+1.142],[.762,H+.999],[2.057,H+.318],[3.144,H+.199],
     [4.882,H+.513],[6.067,H+.287],[A,H+.235]],g.near?7:3)
  const sill=4.78
  const cap=[[ -A,sill-.007],...arc,[A,sill-.007]]
  slab(g,cap,.699,1.397,rose,S.Stucco)
  // The middle arch extends into the curved cornice.
  const high=sill
  surround(g,r,2.799,high,false,true)
  for(let s of pair){
    for(let [lo,hi] of [[r,b-c],[b+c,A]]){
      g.box(s*(lo+hi)*.5,sill*.5-.028,0,hi-lo,sill+.064,1.387,rose,S.Stucco)
      if(!g.far){
        g.box(s*(lo+hi)*.5,.319,0,hi-lo+.081,.647,1.526,0xc7ab84,S.Stone)
        g.box(s*(lo+hi)*.5,.687,0,hi-lo+.119,.135,1.651,white,S.Stone)
      }
    }
    g.at(s*b,0,0,0,()=>{
      surround(g,c,2.929,sill,false,true)
      openGate(g,0,.497,2*c,2.885,.087)
    })
  }
  if(g.far)return
  for(let k of pair)g.at(0,0,k*.697,k<0?PI:0,()=>{
    profile(g,arc,cornice,0xeac5ac)
    g.pipe(border(arc,-.241).map(([x,y])=>[x,y,.112]),.044,amber,7,S.Kiln)
    for(let s of pair){
      for(let a of [2.758,6.972,7.882]){
        const x=s*a
        g.box(x,2.631,.087,.626,4.322,.273,cream,S.Stone)
        g.panel(x,2.571,.232,.473,3.059,0xe5c294,S.ScrollLeaf,1,3)
        if(a<7.11) {
          pillar(g,x,.664,.394,3.799,.229)
          g.box(x,4.638,.212,.778,.362,.832,0xe9c193,S.Stone)
        }
        for(const y of [.013,.673,4.461])g.box(x,y+.111,.239,.86,.251,.931,cream,S.Stone)
        g.box(x,.437,.382,.738,.516,.743,bone,S.Stone)
      }
      if(g.near){
        const vine=curve([[2.722,.7],[2.947,1.593],[2.569,2.721],[2.899,3.521],[2.799,4.312]],9)
        g.pipe(vine.map(([x,y],i)=>[x*s,y,.542+.135*sin(i*.677)]),.029,0x8e7f3b,6,S.Bronze)
        for(let [i,[x,y]] of vine.entries()){
          const d=i%2===0?1:-1
          g.patch(4,4,(u,v)=>[x*s+.172*v*d,y+.077*v+(u-.5)*.187*sin(v*PI),
            .583+.135*sin(i*.677)+.105*v-.128*abs(u-.5)*sin(v*PI)],i%3?0x6c8241:0x829250,S.Kiln)
        }
      }
      g.stamp(garland,s*b,4.769,.043,0,66,1.146,.883,.705,cream)
      volute(g,s*1.623,4.414,.142,.241,.693*s+(1-s)*PI/2,s,amber)
    }
  })
  for(let s of pair){
    const x=s*b
    g.at(x,5.36,0,0,()=>{
      stoneCourse(g,[[-.193,1.36,.799],[-.066,1.449,.862],[.193,1.14,.764],[.228,1.095,.713],
        [.479,.917,.614],[.542,.951,.658],[.584,.837,.657]],amber)
      for(let d of pair)g.at(0,0,.88*d,d<0?PI:0,()=>{
        for(let k of pair)volute(g,.791*k,.139,0,.278,PI*.491*k,k,cream,2.621)
        g.panel(0,.19,.004,1.343,.453,0xead6a5,S.Swag)
      })
      roof(g,2.471,1.847,.642,{style:'wudian',rise:.791,lift:.062,col:0x9d5364,trim:0xc3924d,projection:.328})
      vessel(g,0,1.706,0,.841,gold,true)
    })
    floral(g,2.713*s,5.489,.707)
    floral(g,7.069*s,5.527,.804)
  }
  floral(g,0,6.357,.669)
  for(let s of pair)volute(g,.612*s,6.396,.124,.273,PI*.451*s,s,amber,2.783)
}

function returnWall(g,L,bays){
  const h=3.796,W=L/bays
  g.box(0,h*.5-.068,0,L+.076,h+.157,.567,0xe0b978,S.Stucco)
  if(g.far)return
  g.box(0,.168,0,L+.119,.411,.817,cream,S.Blocks)
  g.box(0,.408,0,L+.116,.148,.924,bone,S.Stone)
  g.box(0,h-.034,0,L+.147,.194,.793,amber,S.Stone)
  g.box(0,h+.131,0,L+.164,.144,.92,copper,S.Kiln)
  g.box(0,h+.247,0,L+.242,.12,.974,0xb67958,S.Kiln)
  for(let i=0;i<=bays;i++){
    const x=-L/2+i*W
    g.box(x,1.929,0,.46,3.934,.696,amber,S.Stone)
    g.box(x,3.708,0,.63,.278,.827,bone,S.Stone)
    if(!g.near||i===bays)continue
    for(let s of pair)g.at(x+W/2,0,.283*s,s<0?PI:0,()=>{
      const r=(W-.836)/2
      const shape=[[-r,.941],[-r,3.061],[-r+.183,3.31],[r-.183,3.31],[r,3.061],[r,.941],
        [r-.183,.701],[-r+.183,.701]]
      slab(g,shape,.042,.043,0xe9d3b0,S.Stucco)
      profile(g,[...shape,shape[0]],[[-.037,-.021],[-.025,.095],[.066,.131],[.117,.116],[.137,-.046]],cream)
      g.panel(0,2.034,.046,r*1.453,2.146,0xd1ad89,S.ScrollLeaf)
    })
  }
}
function gateside(w,x,z,u,v,n){
  const a=Math.atan2(z-v,u-x),L=Math.hypot(u-x,v-z)
  w.block((x+u)/2,(z+v)/2,L,.746,G,3.98,a)
  w.draw((x+u)/2,G,(z+v)/2,a,g=>returnWall(g,L,n))
}
export function mountainGates(w,X,Z){
  const west=X-52.119,east=X+52.642
  const R=random(86416)
  w.flat(2039.237,Z,34.62,44.41,G,0,false)
  w.flat(east+.199,Z,14.963,43.668,G,0,false)
  for(const [x,angle,fn,b,d,B] of [[west,-PI/2,westernGate,4.964,1.027,7.783],[east,PI/2,eastGate,4.859,1.072,8.226]]){
    w.draw(x,G,Z,angle,fn)
    w.roofs.push({x,z:Z,w:B*2,d:1.851,a:angle,y:G,col:amber})
    w.flat(x,Z,3.337,2*B+1)
    for(let s of pair){
      for(let [lo,hi] of [[1.933,b-d],[b+d,B]])
        w.block(x,Z+s*(lo+hi)*.5,2.337,hi-lo,G,x<X?7.888:5.11)
      w.path(2.031,[x-6.071,Z+s*1.36],[x-4.042,Z+s*b],[x+3.89,Z+s*b],[x+6.876,Z+s*1.358])
    }
  }
  for(let s of pair){
    const back=Z+s*18.967
    gateside(w,west,Z+s*7.699,west,back,4)
    gateside(w,west,back,2020,back,10)
    for(let i=0;i<5;i++)for(let j=0;j<4;j++){
      if(i>2&&s<0&&j<2)continue
      // The side passages remain accessible from the main avenue.
      const x=west-6.794-i*3.319
      const z=Z+s*(4.442+j*3.426)
      const H=3.871+.361*R()
      formalTree(w,x,z,G,H,2)
      w.block(x,z,.392,.392,G,H)
    }
    for(let i=0;i<3;i++)for(let j=0;j<3;j++){
      const x=east+3.091+i*3.973,z=Z+s*(7.236+j*4.461)
      const H=4.286+R()*.398
      formalTree(w,x,z,G,H,3)
      w.block(x,z,.367,.367,G,H)
    }
    for(let i=0;i<4;i++){
      const x=east-2.04-i*2.94,z=Z+s*(9.34+i*.482)
      formalTree(w,x,z,G,3.772+.287*R(),2)
      w.block(x,z,.366,.366,G,3.611)
    }
  }
}
