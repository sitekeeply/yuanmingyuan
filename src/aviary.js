// Yangquelong. The western approach reads as a tiled paifang. A walk
// through it reverses the view to a concave classical garden facade.
import {PI,cos,sin,round} from './math.js'
import * as S from './surfaces.js'
import {ground as G} from './world.js'
import {curve,slab,fillet,profile,volute,white,bone} from './mouldings.js'
import {pillar,vessel,gallery} from './orders.js'
import {relief,stoneCourse} from './reliefs.js'
import {roof,GOLD} from './roof.js'
import {formalTree,parterre} from './topiary.js'
import {glassFan,openGate,lattice} from './grilles.js'

const pair=[-1,1], amber=0xe2b764, rose=0xb37351,red=0x922e23,dark=0x614330, biscuit=0xe1c291
const roofCol=0x814755, trim=0xbd8846, opening=1.642, spring=4.117, cornice=7.18

const innerArch=(r,H,n=41)=>Array.from({length:n},(_,i)=>{
  const a=(i/(n-1)-.5)*PI
  return [r*sin(a),H+r*cos(a)]
})

function torus(g,r,h,wide=.293,c=bone){
  const path=[[-r,0],...innerArch(r,h,g.near?39:14),[r,0]]
  const step=g.near?[[-.006,-.105,.73],[-.003,.046],[.061,.091],[.166,.124],[.219,.107,.841],
    [.557,.094,.813],[.643,.107],[.711,.175],[.872,.217],[1,.181],[1.067,-.093,.646]]:
    [[.0,-.021],[.091,.136],[.811,.143],[1,-.027]]
  profile(g,path,step.map(([x,y,k])=>[x*wide,y,k]),c)
}
function inside(g){
  const r=opening
  for(let side of pair)g.box(side*2.192,cornice/2, -.642,
    (2.192-opening)*2,cornice+.037,5.503,biscuit,S.Stucco)
  const n=g.near?36:12
  const arc=innerArch(r,spring,n+1)
  const cap=[[-r,cornice],...arc,[r,cornice]]
  slab(g,cap,2.121,5.516,biscuit,S.Stone)
  if(g.far)return
  for(let side of pair)g.at(0,0,side>0?2.116:-3.397,side>0?0:PI,()=>{
    torus(g,r,spring,.344,white)
    glassFan(g,0,spring,.011,opening,opening)
    for(const s of pair){
      g.box(s*(r+.179),spring,.061,.517,.152,.473,bone,S.Stone)
      g.box(s*(r+.179),spring+.093,.074,.606,.053,.517,amber,S.Stone)
    }
    if(!g.near)return
    for(let j=-3;j<=3;j++){
      const u=j/8,angle=u*PI
      const stone=(v,r0)=>[r0*sin(v),spring+r0*cos(v)]
      slab(g,[stone(angle-.046,r+.064),stone(angle+.046,r+.064),
        stone(angle+.069,r+.364),stone(angle-.069,r+.364)],.217,.15,0xdec99d)
    }
    g.stamp(relief(S.EnamelShell),0,spring+r+.296,.24,0,47,.662,.64,.151,0xe4d3a3)
  })
  openGate(g,0,1.977,r*2,spring,0.065)
  for(let j=0;j<=6;j++)g.at(0,0,-3.022+j*.734,0,()=>{
    for(let s of pair)g.box(s*(opening-.006),spring*.5,.0,.104,spring,.093,bone,S.Stone)
    if(g.near)g.pipe(arc.map(([x,y])=>[x,y,.037]),.058,white,6,S.Stone)
  })
  for(let i=0;i<5;i++){
    const z=-2.698+i*.861
    g.box(0,.017,z,2*r,.061,.84,0xbcad90,S.Floor)
  }
}

function stoneBay(g,size,h,slant) {
  const base=1.028,W=size*.5
  const r=.982,y=4.669
  g.box(0,h*.5,-.269,size+.058,h,.531,biscuit,S.Stucco)
  g.box(0,.523,.0,size+.045,1.184,.516,0xc1955c,S.Stone)
  g.box(0,(h+base)*.5,.0,size-.8,h-base,.054,rose,S.Stucco)
  if(g.far)return
  g.box(0,1.075,.109,size+.151,.153,.613,amber,S.Stone)
  g.box(0,.061,.124,size+.202,.183,.751,bone,S.Stone)
  g.at(0,1.37,.134,0,()=>{
    const path=[[-r,0],...innerArch(r,y-1.37,g.near?31:16),[r,0]]
    slab(g,path,.023,.173,0x594435,S.Stone,.66)
    torus(g,r,y-1.37,.317,bone)
    if(!g.near)return
    g.box(0,.012,.029,2.862,.134,.87,biscuit,S.Stone)
    g.box(0,.063,.183,2.681,.078,.799,white,S.Stone)
    g.at(0,0,.034,0,()=>{
      g.panel(0,1.846,.024,1.85,3.416,0xc5b397,S.Banners)
      g.stamp(relief(S.Banners,2.1),0,1.846,.026,0,33,1.851,3.427,.103,0xdbcca7)
      const shell=innerArch(.911,y-1.37)
      for(let j=0;j<13;j++)g.rod([0,y-1.37,.113],[...shell[2+j*3],.079],.024,.072,amber,6,S.Stone)
    })
    vessel(g,0,.068,.341,1.526,0xaa8d58,true)
  })
  for(let k of pair){
    const x=k*(W-.402)
    g.at(x,.0,.381,0,()=>{
      stoneCourse(g,[[-.056,.716,.713],[.166,.722,.708],[.251,.609,.622],[.339,.561,.58],
        [.952,.563,.591],[1.013,.573,.617],[1.074,.662,.672],[1.218,.677,.689]],biscuit)
      pillar(g,0,1.216,0,4.974,.324)
      if(g.near)g.panel(0,.681,.611,.741,.531,0xc39b68,S.ScrollLeaf)
      g.box(0,6.39,0,1.178,.372,1.186,amber,S.Stone)
      g.box(0,6.803,0,1.017,.586,1.079,biscuit,S.Stone)
      g.panel(0,6.834,.556,.877,.464,0xd3b893,S.Swag)
    })
  }
  entablature(g,size,h,slant)
}

function entablature(g,size,h,slant) {
  g.at(0,h,.46,0,()=>{
    stoneCourse(g,[[-.191,size*.5+.063,.423],[-.134,size*.5+.086,.51],
      [-.101,size*.5+.122,.598],[-.066,size*.5+.17,.699],[.084,size*.5+.18,.723],[.133,size*.5+.146,.636]],amber)
    g.at(-size*.5,.123,.35,0,()=>gallery(g,size,slant))
    for(let s of pair) vessel(g,s*(size*.5-.267),1.206+(s>0?slant:0),.361,1.017,0xd1a255,true)
    if(!g.near)return
    for(let i=0;i<round(size/.309);i++)g.box(-size*.5+.178+i*.309,-.183,.539,.142,.154,.232,bone,S.Stone)
  })
}

function sunburst(g,y){
  g.at(0,y,0,0,()=>{
    g.orb(0,0,0,.393,.376,.235,amber,S.Bronze,16,9)
    for(let j=-9;j<=9;j++){
      const a=j*.201,length=(j%2?.887:1.146)*(.756+.244*cos(a))
      const v=(d,z)=>[d*sin(a),cos(a)*d,z]
      const strip=[v(.232,.064),v(length*.616,.107),v(length,0.)]
      g.rod(strip[0],strip[1],.046,.084,0xc89645,7,S.Bronze)
      g.rod(strip[1],strip[2],.084,.003,GOLD,7,S.Bronze)
    }
    if(g.near){
      g.stamp(relief(S.Rosette),0,0,.233,0,29,.519,.514,.093,GOLD)
      for(let s of pair)volute(g,.519*s,-.174,.157,.357,s>0?0:PI,s,biscuit)
    }
  })
}
function eastGate(g) {
  const z=2.148
  g.at(0,0,z,0,()=>{
    if(!g.far){
      for(let s of pair){
        g.at(2.481*s,0,.276,0,()=>{
          stoneCourse(g,[[0,.521,.55],[.133,.575,.579],[.302,.442,.442],
            [1.062,.429,.452],[1.158,.53,.544],[1.241,.531,.551]],biscuit)
          g.post(0,1.192,0,.354,4.862,rose,S.Coating,19,.311)
          for(let y of [1.226,1.357,5.794,5.89,5.99])
            g.lathe(0,0,[[y,.34],[y+.034,.413],[y+.071,.401],[y+.117,.367]],amber,S.Stone,16)
          g.box(0,6.381,.0,.997,.641,1.093,amber,S.Stone)
          g.box(0,6.741,.0,1.012,.299,.964,biscuit,S.Stone)
        })
        if(g.near){
          const line=curve([[0,6.634],[.639*s,6.537],[.949*s,6.347],[1.799*s,6.049],[2.207*s,5.947]],6)
          fillet(g,line,.189,.081,amber)
          volute(g,s*1.593,5.621,.134,.226,1.4,s,bone)
          g.stamp(relief(S.Swag),s*1.193,6.488,.094,0,58,1.319,.538,.082,bone)
        }
      }
      const ridge=curve([[-2.729,6.992],[-1.744,7.094],[-.746,7.512],[0,7.724],[.746,7.512],[1.744,7.094],[2.729,6.992]],5)
      slab(g,[[-2.769,6.496],...ridge,[2.769,6.496]],.168,1.847,biscuit)
      profile(g,ridge,[[-.199,-.006],[-.142,.276],[-.136,.433],[-.071,.473],[.009,.621],[.109,.641],[.118,-.2]],amber)
      g.at(-2.601,7.119,.296,0,()=>gallery(g,2.601,.733))
      g.at(.0,7.852,.296,0,()=>gallery(g,2.601,-.733))
      g.at(0,0,.469,0,()=>sunburst(g,8.59))
      g.rod([0,6.958,.105],[0,6.958,.367],.602,.534,amber,28,S.Stone)
      g.panel(0,6.957,.372,.877,.916,biscuit,S.EnamelPeony)
      g.stamp(relief(S.EnamelPeony),0,6.957,.373,0,48,.923,.912,.102,0xfff3bc)
    }
  })
  for(let s of pair){
    g.box(5.213*s,3.476,-.617,5.139,7.056,5.692,0xdaa36e,S.Stucco)
    g.at(5.068*s,0,2.813,-.264*s,()=>stoneBay(g,5.012,7.13,0))
    g.box(7.37*s,3.512,.871,.897,7.148,4.761,biscuit,S.Stone)
    if(!g.far){
      g.at(s*7.691,0,.681,PI/2*s,()=>entablature(g,5.413,7.12,0))
      g.at(s*7.76,0,2.102,PI*.5*s,()=>pillar(g,0,.091,0,6.347,.314))
      g.at(s*7.76,0,-.974,PI*.5*s,()=>pillar(g,0,.091,0,6.347,.314))
      vessel(g,7.834*s,8.185,2.11,1.167,0xc7914a,true)
    }
  }
}

function redPost(g,x,z,h,r=.217) {
  g.at(x,0,z,0,()=>{
    g.post(0,.238,0,r,h-.238,red,S.Coating,g.near?26:9,r*.942)
    g.box(0,.092,0,r*3.526,.202,r*3.438,bone,S.Stone)
    if(g.far)return
    const p=[[.166,1.7],[.221,1.693],[.244,1.488],[.27,1.389],[.338,1.24],[.42,1.424],
      [.536,1.519],[.597,1.293],[.627,1.213],[.656,1.284],[.719,1.246],[.754,1.02]]
    g.lathe(0,0,p.map(([y,q])=>[y,q*r]),white,S.Stone,g.near?20:9)
    for(let y of [.758,h-.906,h-.644,h-.193]){
      g.post(0,y,0,r*1.087,.095,0x956631,S.Bronze,14)
      g.post(0,y+.028,0,r*1.115,.037,GOLD,S.Bronze,14)
    }
    g.box(0,h-.179,0,3.12*r,.272,2.722*r,amber,S.Wood)
    if(!g.near)return
    for(let side of pair){
      const v=side*(r+.133)
      g.box(0,.724,v,.217,1.349,.231,0xc3ab8a,S.Stone)
      g.box(0,1.396,v,.286,.094,.283,bone,S.Stone)
      g.orb(0,1.563,v,.102,.139,.107,biscuit,S.Stone,12,7)
    }
  })
}
function paifang(g,x,z,W,Y,high=false,end=false){
  g.at(x,0,z,0,()=>{
    const upper=end?.632:high?.954:.751
    const cap=W*.5
    g.box(0,Y-.378,0,W+.219,.657,1.117,red,S.Coating)
    if(!g.far){
      g.box(0,Y-.476,0,W+.176,.344,1.144,0xe8b463,S.GardenBeam,1,true)
      g.box(0,Y-.718,0,W+.319,.103,1.136,0xb4814a,S.Coating)
      for(const s of pair){
        // Pierced aprons, open beneath the coloured beam.
        const P=[[cap-.021,Y-1.65],[cap-.374,Y-1.579],[cap-.716,Y-1.268],[cap-1.14,Y-1.063],
          [cap-1.503,Y-.946],[cap-1.626,Y-.741],[cap,Y-.741]]
        const w=P.map(([x,y])=>[s*x,y])
        slab(g,w,.302,.573,0x895236,S.Coating)
        if(g.near){
          for(let k of pair){
            fillet(g,curve(w.slice(0,6),5),.306*k,.049,amber)
            g.panel(s*(cap-.542),Y-.984,.31*k,.507,.32,0xcc9853,S.Fleury)
          }
          for(let j=0;j<3;j++)g.box(s*(cap-.342-.087*j),Y-.271+j*.105,0,.474+j*.223,.154,1.319+j*.191,
             j%2?0xb97d41:0xb25b26,S.Coating)
        }
      }
    }
    roof(g,W+.829,2.061+upper,Y,{style:'wudian',rise:upper,col:roofCol,trim,lift:.194,projection:.614})
    if(g.far)return
    for(let k of pair){
      vessel(g,k*(cap-.121),Y+.178,0,high?1.392:1.247,amber,true)
      if(!g.near)continue
      const C=curve([[.041,Y+.557],[.639,Y+.146],[1.121,Y+.064],[1.495,Y+.312],[1.193,Y+.541],[.931,Y+.347]],6)
      if(high)g.pipe(C.map(([x,y])=>[k*x,y+upper+.294,.061]),.062,amber,7,S.Bronze)
    }
  })
}
function westGate(g){
  // The posts of the high central gate stand ahead of the shoulders.
  const center=5.912,a=2.075,b=6.477,c=9.224
  g.at(0,0,0,PI,()=>{
    paifang(g,0,center,2*a,7.61,true)
    for(let s of pair){
      redPost(g,s*a,center,7.648,.251)
      redPost(g,s*a,center-1.333,7.487,.214)
      redPost(g,s*b,center-.491,6.429,.229)
      redPost(g,s*b,center-1.347,6.354,.196)
      redPost(g,s*c,center-1.443,4.678,.196)
      paifang(g,s*(a+b)/2,center-.375,b-a+.773,6.407)
      paifang(g,s*(b+c)/2,center-1.42,c-b+.385,4.656,false,true)
      const mid=s*4.471
      g.at(mid,0,3.463,0,()=>{
        g.box(0,2.664,-.039,3.632,5.572,.139,biscuit,S.Stucco)
        g.box(0,.298,1.063,3.644,.647,2.261,0xbc9b6b,S.Stone)
        g.box(0,.624,1.064,3.734,.085,2.326,bone,S.Stone)
        g.box(0,5.264,1.071,3.724,1.028,2.384,biscuit,S.Stone)
        g.box(0,5.724,1.093,3.826,.173,2.513,bone,S.Stone)
        for(let u of pair){
          g.box(u*1.682,2.741,1.032,.354,5.512,2.3,biscuit,S.Stone)
          g.box(u*1.633,3.586,2.211,.534,.117,.139,white,S.Stone)
        }
        if(g.far)return
        // A deep cavity. The perch and branches stand behind the mesh.
        const arc=innerArch(1.515,3.381)
        slab(g,[[-1.516,5.243],...arc,[1.516,5.243]],2.121,.178,bone)
        g.at(0,.691,2.123,0,()=>torus(g,1.516,2.683,.193,0xcfb981))
        g.panel(0,2.709,.043,3.208,4.323,0x59483b,S.Wood)
        lattice(g,0,.668,2.042,3.121,4.28,1.548)
        for(const k of pair)g.box(0,.681+k*.073,2.154,3.521,.063,.289,biscuit,S.Stone)
        if(!g.near)return
        g.pipe(curve([[-1.029,.686,.593],[-.819,1.667,1.221],[-.977,2.664,.998],[-1.263,3.486,.627]],6),.074,0x695135,8,S.Bark)
        g.pipe(curve([[-.971,1.321,1.069],[-.23,1.431,1.253],[.713,1.46,1.344],[1.232,1.528,1.501]],5),.031,0x624a35,6,S.Bark)
        g.rod([-.991,2.551,1.067],[.562,3.331,.836],.026,.012,0x6c512f,6,S.Bark)
        g.rod([1.023,4.749,.943],[1.023,1.49,.943],.011,.012,dark,5,S.Bronze)
        g.lathe(1.023,.943,[[1.298,0],[1.32,.186],[1.411,.279],[1.493,.313],[1.493,.259],[1.395,.166],[1.378,0]],white,S.Porcelain,16)
      })
    }
    g.box(0,6.513,4.113,3.716,1.185,1.457,biscuit,S.Stone)
    g.box(0,6.361,4.816,3.716,.353,.421,0xc48850,S.Coating)
    for(let s of pair)g.box(6.862*s,2.29,3.627,.887,4.658,1.514,biscuit,S.Stone)
    if(!g.far){
      g.at(-2.041,0,3.423,0,()=>redPost(g,0,0,6.142,.184))
      g.at(2.041,0,3.423,0,()=>redPost(g,0,0,6.142,.184))
      for(let s of pair)g.at(3.736*s,0,7.333,0,()=>{
        g.post(0,0,0,.731,.249,bone,S.Stone,16,.733,1,true)
        g.post(0,.211,0,.643,.191,white,S.Stone,16,.667,1,true)
        vessel(g,0,.389,0,1.955,amber,true)
      })
    }
  })
  // A flat waterproof crown connects the two different roof systems.
  g.box(0,7.096,-.997,15.043,.236,5.003,0xa99880,S.Stone)
  if(!g.far)g.box(0,7.227,-.904,14.776,.048,4.611,0x8b7458,S.Floor)
}

function wing(g){
  const w=12.853,d=7.44,y=4.491
  g.box(0,y*.5,0,w,y+.022,d,0xe2b378,S.Stucco)
  roof(g,w+1.159,d+1.218,y,{style:'wudian',rise:1.756,col:roofCol,trim,lift:.341,projection:.587})
  if(g.far)return
  stoneCourse(g,[[-.193,w*.5+.146,d*.5+.198],[.331,w*.5+.126,d*.5+.193],[.409,w*.5+.024,d*.5+.069]],0xb17652,S.Blocks)
  for(let j=0;j<4;j++)g.at(0,0,0,j*PI/2,()=>{
    const end=j%2===1,span=end?d:w,n=end?3:5,z=(end?w:d)/2
    g.box(0,3.982,z,span,.427,.252,0xc38a56,S.GardenBeam,1,true)
    for(let i=0;i<=n;i++){
      redPost(g,span*(i/n-.5),z+.061,4.139,.146)
      if(i===n)continue
      const u=span*((i+.5)/n-.5)
      g.at(u,0,z,0,()=>{
        g.panel(0,2.127,.033,1.741,2.761,0x40392d,S.Wood)
        g.box(0,.693,.059,1.871,.193,.396,bone,S.Stone)
        for(let s of pair)g.box(s*.876,2.131,.102,.167,2.865,.266,dark,S.Wood)
        g.box(0,3.449,.102,1.872,.189,.291,dark,S.Wood)
        lattice(g,0,.752,.166,1.656,2.612)
        if(g.near)g.stamp(relief(S.Fleury),0,3.574,.168,0,42,1.189,.395,.056,0xe4c896)
      })
    }
  })
}
function screen(g,L){
  g.box(0,1.999,0,L+.037,4.031,.487,0xe1bd87,S.Stucco)
  g.box(0,4.037,0,L+.138,.141,.726,biscuit,S.Stone)
  if(g.far)return
  g.box(0,.266,0,L+.124,.586,.671,0xaf6953,S.Stone)
  const n=round(L/3.21)
  for(let i=0;i<n;i++){
    const x=L*((i+.5)/n-.5),A=L/n*.374
    for(let j of pair) g.at(x,0,j*.263,j>0?0:PI,()=>{
      const path=[[-A,1.263],[-A,3.26],[.267-A,3.521],[A-.267,3.521],[A,3.26],[A,1.263],[A-.267,1.046],[.267-A,1.046],[-A,1.263]]
      slab(g,path.slice(0,-1),.024,.11,0xc58370,S.Stucco)
      profile(g,path,[[-.026,.011],[-.011,.058],[.031,.074],[.089,.024]],biscuit)
      if(g.near)g.panel(0,2.441,.049,.936,1.082,0xc29271,S.EnamelLeaf)
    })
  }
}

export function aviary(w,X,Z){
  w.draw(X,G,Z,PI*.5,g=>{inside(g);eastGate(g);westGate(g)})
  w.roofs.push({x:X-1,z:Z,w:8.321,d:15.874,a:0,col:roofCol})
  for(let s of pair) {
    w.block(X-.896,Z-s*4.743,9.281,6.372,G-.113,7.669)
    w.block(X-4.538,Z-s*9.227,.782,.631,G,4.661)
    w.block(X-7.333,Z-s*3.736,1.37,1.34,G,2.396)
    const L=s>0?25.621:15.127
    w.block(X+2.256,Z-s*(7.81+L*.5),.483,L,G,4.16)
    w.draw(X+2.256,G,Z-s*(7.815+L*.5),PI*.5,g=>screen(g,L))
  }
  w.draw(X-4.482,G,Z-16.734,PI*.5,wing)
  w.block(X-4.482,Z-16.734,7.783,13.388,G,5.167)
  w.roofs.push({x:X-4.482,z:Z-16.734,a:0,w:7.44,d:12.853,col:roofCol})
  w.flat(X-2,Z,17.22,20.562)
  w.flat(X-3,Z-16.733,12.33,15.56)
  w.flat(X+1,Z+17.351,5.52,14.177,G,0,false)
  for(let s of pair){
    for(let j=0;j<2;j++){
      const east=j===1,x=X+(east?12.641:-18.374),z=Z+s*(east?7.771:7.881)
      parterre(w,x,z,G,east?10.763:10.311,8.138)
      for(let k of pair){
        const u=x+k*3.275
        formalTree(w,u,z-(east?.431:-.716)*s,G+.104,east?3.718:4.826,2)
        w.block(u,z,.543,.537,G,4.23)
      }
    }
  }
}
