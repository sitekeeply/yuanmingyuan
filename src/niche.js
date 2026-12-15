// The large stone screen south of Yuanyingguan. The bowed wings,
// free-standing pylons, paired shells and interrupted archivolt follow
// the surviving carving. The missing ornaments are conjectural.
import * as S from './surfaces.js'
import {PI,TAU,cos,sin,hypot,mix,unit,tint,max,min,round} from './math.js'
import {curve,profile,slab,fillet,border,volute,white,shadow,bone} from './mouldings.js'
import {relief,stoneCourse} from './reliefs.js'
import {castOrnament} from './carving.js'
import {urn} from './baroque.js'
import {ground as G} from './world.js'
import {poolY,jet} from './basins.js'

const pair=[-1,1]
const swag=castOrnament('swag',S.Marble,12,46)
const lion=castOrnament('mascaron',S.Verdigris,17,63)
const pier=[1.994,5.707]

function mouldedBand(g,path,z,width,depth,col=white){
  profile(g,path,(g.near?[
    [-1,-.156,.66],[-1,.036,.833],[-.96,.219,.953],[-.839,.244,1],[-.816,.119,.913],
    [-.643,.079,.746],[-.637,.136,.798],[-.563,.156,.879],[-.376,.158,.939],
    [.317,.458,.854],[.44,.591,.926],[.583,.637,.951],[.633,.523,.832],
    [.707,.552,.817],[.724,.807,.96],[.89,.851,.992],[.969,.812,.96],
    [1,.708,.917],[1,-.251,.831]]:[[-1,-.13,.891],[-1,.276,.931],[1,.871,.979],[1,-.249,.827]])
    .map(([x,y,a])=>[x*width,z+y*depth,a]),col)
}

function pylon(g,x){
  const tall=x<3
  const H=tall?8.019:7.746
  const r=tall?.603:.913
  const z=tall?.843:.678
  g.at(x,0,z,0,()=>{
    stoneCourse(g,[
      [3.623,r+.077,.737],[3.711,r+.079,.748],[3.748,r+.093,.756],
      [3.798,r+.093,.754],[3.838,r,.704],[H-.607,r,.681],[H-.534,r+.047,.733],
      [H-.484,r+.049,.733],[H-.478,r+.023,.71],[H-.449,r+.026,.714],
      [H-.421,r+.088,.775],[H-.319,r+.136,.83],[H-.294,r+.19,.868],
      [H-.237,r+.198,.899],[H-.179,r+.199,.913],[H-.146,r+.227,.941],
      [H-.126,r+.269,.988],[H-.017,r+.271,.993],[H,r+.235,.963]
    ],bone)
    const mid=(H+3.381)/2,h=H-4.133
    if(g.far)return
    for(const s of pair){
      const X=s*(r-.097)
      g.box(X,mid,.711,.216,h,.232,white,S.Stone)
      if(g.near){
        g.box(X,mid,.834,.099,h,.032,white,S.Stone)
        g.box(s*(r-.268),mid,.71,.063,h,.062,shadow,S.Stone)
        g.box(0,mid+s*(h*.5-.096),.721,(r-.22)*2,.077,.062,white,S.Stone)
        g.box(s*r,mid,-.36,.138,h,.251,white,S.Stone)
        g.box(s*r,mid,.355,.123,h,.208,bone,S.Stone)
      }
    }
    g.box(0,mid,.697,2*r-.687,h-.318,.052,0xcac4b4,S.Stone)
    if(g.near){
      for(let j=-4;j<=4;j++)g.box(j*r*.244,H-.373,.805,.113,.184,.129,white,S.Stone)
      g.box(0,H-.675,.702,2*r+.132,.064,.164,white,S.Stone)
      for(const s of pair)volute(g,s*(r-.107),H-.869,.825,.107,PI/2,-s)
    }
    if(!tall){
      stoneCourse(g,[[H,.871,.774],[H+.121,.825,.76],[H+.187,.664,.619],[H+.212,.671,.626],
        [H+.288,.637,.62],[H+.368,.528,.514]],white)
      if(!g.near)urn(g,0,H+.363,0,1.72,white)
    }
  })
}

function pilasterFoot(g,x){
  const tall=x<3
  const base=tall?1.447:1.138
  const half=tall?.656:.943
  const z=tall?1.512:1.382
  const outer=tall?1.114:1.371
  g.at(x,0,0,0,()=>{
    const path=curve([[-half,3.801],[-half-.079,3.115],[-outer+.252,2.498],[-outer,2.366],
       [-outer,base+.052],[-outer+.414,base+.051],[-.463,base+.358],[0,base+.564],
       [.441,base+.361],[outer-.449,base+.054],[outer,base+.081],[outer,2.352],
       [outer-.255,2.492],[half+.054,3.119],[half,3.813]],g.near?5:2)
    slab(g,path,z,1.484,bone)
    if(g.far)return
    for(const d of pair){
      const arc=curve([[half*.611,3.739],[half*.646,3.435],[half*.813,2.871],
        [outer-.428,2.409],[outer-.121,2.178],[outer+.173,2.184],
        [outer+.322,2.377],[outer+.264,2.581],[outer+.145,2.56]],g.near?7:3).map(([x,y])=>[x*d,y])
      const zHead=arc[0]
      g.box(zHead[0]-.031,zHead[1]-.04,z-.146,.369,.137,.594,bone,S.Stone)
      const outline=border(arc,d*-.126)
      slab(g,[...outline,...border(arc,d*.186).reverse()],z+.129,.551,white,S.Stone)
      if(g.near){
        fillet(g,border(arc,-d*.106),z+.147,.042,white)
        fillet(g,border(arc,d*.169),z+.147,.067,white)
        fillet(g,border(arc,d*.061),z+.128,.023,shadow)
        const peak=curve([[0,base+.53],[.331,base+.333],[.679,base+.162],[outer,base+.069]]
          .map(([a,b])=>[d*a,b]),6)
        fillet(g,peak,z+.037,.046)
        fillet(g,border(peak,d*.071),z+.063,.031)
      }
    }
    const H=(base+2.976)*.5
    g.orb(0,H-.041,z+.058,.243,.189,.124,white,S.Marble,17,9)
    if(g.near){
      for(const s of pair){
        volute(g,.307*s,H-.131,z+.141,.146,PI*.951*s,-s)
        fillet(g,curve([[.442*s,H-.066],[.481*s,H+.16],[.204*s,H+.32],[.179*s,H+.485],
           [0,H+.673]],6),z+.087,.045)
      }
    }
  })
}

// A shell turned so that the ribs radiate out from the stone foot.
export function scallop(g,x,y,z,r,a,span) {
  const rib=10
  const surface=(u,t,back)=>{
    const angle=a+(u-.5)*span
    const fold=cos(TAU*rib*u)
    const R=r*(.044+.946*t)*(.969-.033*fold)
    const relief=.331*t*(1-t)*4+.113*t+.037*t*(1-fold)
    return [x+R*cos(angle),y+R*sin(angle),z+r*(back?-.096:relief)]
  }
  const n=g.near?100:30,m=g.near?12:4
  g.patch(n,m,(u,v)=>surface(u,v,false),bone,S.Stone,r,r,(u,v)=>.571+.346*v+.077*(1-cos(TAU*rib*u)),true)
  g.patch(n,1,(u,v)=>surface(u,v,true),shadow,S.Stone,r,r)
  g.patch(n,1,(u,v)=>{
    const [x,y,p]=surface(u,1,false)
    return [x,y,mix(z-r*.096,p,v)]
  },white,S.Stone,r,r)
  for(const u of [0,1])g.patch(m,1,(v,t)=>{
    const [x,y,a]=surface(u,v,true)
    const [, ,b]=surface(u,v,false)
    return [x,y,mix(a,b,t)]
  },bone,S.Stone,r,r,.893,u===1)
  if(!g.near)return
  for(let j=0;j<=rib;j++){
    const points=[]
    for(let i=0;i<=m;i++)points.push(surface(j/rib,.056+.941*i/m,false))
    g.pipe(points,.021*r,white,7,S.Marble)
  }
  const rim=[]
  for(let j=0;j<=n;j++)rim.push(surface(j/n,1,false))
  g.pipe(rim,.038*r,white,8,S.Stone)
}

function stoneWing(g) {
  for(const x of pier){pylon(g,x);pilasterFoot(g,x)}
  const lateral=curve([[7.412,4.399],[7.922,4.362],[8.814,4.03],[9.75,3.385],
    [10.695,2.261],[11.168,1.979],[11.617,1.889]],g.near?10:3)
  const edge=border(lateral,.471)
  const lo=border(lateral,-.583)
  slab(g,[...edge,...lo.reverse()],1.138,1.144,bone)
  mouldedBand(g,border(lateral,.396),1.132,.117,.178)
  fillet(g,border(lateral,-.397),1.165,.061)
  if(g.near){
    const ribbon=border(lateral,-.098)
    const points=[]
    for(let i=0;i<ribbon.length;i++){
      const [x,y]=ribbon[i]
      const a=TAU*9*i/(ribbon.length-1)
      points.push([x+.051*sin(a),y+.112*sin(a)])
    }
    fillet(g,points,1.174,.046)
    for(let j=1;j<=9;j++){
      const [x,y]=ribbon[round((j-.593)*(ribbon.length-1)/9)]
      g.orb(x,y+.025,1.171,.066,.089,.081,white,S.Stone,7,4)
    }
  }
  volute(g,7.516,4.384,1.236,.476,PI*.489,1,white,3.496)
  volute(g,11.56,1.606,1.196,.27,PI*.486,-1,white,3.6)
  scallop(g,7.061,2.378,.753,1.363,-.217,2.796)
  scallop(g,3.652,2.206,.857,1.163,-1.494,2.818)
  if(!g.far){
    g.orb(3.681,2.136,1.246,.244,.184,.233,white,S.Stone,15,8)
    volute(g,7.11,2.71,1.247,.301,PI*.611,-1,white,2.16)
    volute(g,7.075,1.684,1.171,.25,PI*.169,-1,white,2.16)
  }
}
function attic(g){
  const top=curve([[.013,9.937],[.757,9.882],[1.354,9.757],[1.997,9.439],
    [2.402,9.063],[2.568,8.557],[2.493,8.172],[2.362,8.077]],g.near?9:3)
  const lo=curve([[.006,8.748],[.678,8.689],[.704,8.413],[.823,7.917],
    [1.084,7.533],[1.468,7.319],[2.141,7.317]],g.near?6:3)
  slab(g,[...top,...lo.slice().reverse()],1.43,1.499,bone)
  mouldedBand(g,top,1.431,.193,.473,white)
  mouldedBand(g,lo,1.469,.106,.394)
  if(!g.far){
    const arc=curve([[.387,9.563],[1.135,9.479],[1.978,9.107],[2.227,8.766],[2.297,8.428]],g.near?7:3)
    fillet(g,arc,1.466,.074)
    fillet(g,border(arc,-.131),1.471,.026)
    volute(g,2.242,8.337,1.696,.48,-1.144,-1,white,3.131)
    if(g.near){
      volute(g,1.296,8.377,1.547,.308,2.071,-1)
      volute(g,.996,9.027,1.594,.205,.12,1)
      const vines=curve([[1.344,7.648],[1.639,8.026],[1.506,8.516],
           [1.821,8.903],[1.336,9.086],[.753,9.152]],6)
      fillet(g,vines,1.498,.058)
      for(let j=0;j<11;j++){
        const [x,y]=vines[round(j/11*(vines.length-1))]
        const side=j%2?1:-1
        const stem=curve([[x,y],[x+side*.134,y+.058],[x+side*.174,y+.031],[x+side*.216,y-.068]],4)
        fillet(g,stem,1.519,.038)
      }
    }
  }
}
function facadeHalf(g){
  stoneWing(g)
  attic(g)
}
function halfDistant(g){
  g.lod=1
  facadeHalf(g)
}
facadeHalf.level=d=>d<63?facadeHalf:halfDistant

function centre(g){
  // The stepped aperture is narrow above, with a recessed panel behind the mask.
  const face=curve([[-1.541,1.012],[-1.531,7.631],[-.623,8.704],[0,8.995],
                    [.614,8.707],[1.541,7.629],[1.535,1.013]],3)
  slab(g,face,.717,1.264,0xb6aa90,S.WetStone)
  g.box(0,1.611,-.422,2.919,3.318,3.04,bone,S.WetStone)
  g.box(0,2.936,-.736,3.082,.218,3.584,white,S.Stone)
  for(const s of pair){
    if(g.near){
      g.stamp(facadeHalf,0,0,0,0,191,s,1,1)
      urn(g,pier[1]*s,7.746+.363,.678,1.72,white)
    }
    else {
      const j=g.count
      facadeHalf(g)
      if(s<0)for(let i=j;i<g.count;i++){
        g.p[i*3]=2*g.x-g.p[3*i]
        g.n[i*3]=-g.n[i*3]
      }
    }
    stoneSection(g,s)
    if(!g.near)continue
    for(let j=0;j<2;j++){
      const x=pier[j]*s
      g.stamp(swag,x,j?6.178:6.268,j?1.397:1.565,0,86,
        j?.753:.612,1.011,.901,white)
      g.stamp(swag,x,j?2.367:2.563,j?1.389:1.536,0,73,
        .659,-.771,.919,white)
    }
    g.stamp(swag,.926*s,6.587,.739,0,63,.62,1.616,.689,bone)
    g.stamp(swag,1.397*s,8.494,1.461,0,62,.676,.68,.877,white)
  }
  slab(g,[[-.622,8.559],[.622,8.559],[.654,9.341],[1.068,9.915],
    [.633,10.458],[0,10.651],[-.601,10.482],[-1.044,9.92],[-.628,9.363]],1.563,1.679,bone)
  scallop(g,0,9.337,1.616,1.272,1.571,1.793)
  if(!g.far){
    for(let s of pair){
      volute(g,.533*s,9.376,1.833,.359,s>0?PI*.541:PI*.459,-s,white,2.53)
      const line=curve([[1.079*s,9.947],[.804*s,10.475],[.54*s,10.752],
                         [.131*s,10.824],[0,10.837]],7)
      fillet(g,line,1.633,.074,white)
    }
    g.orb(0,9.84,1.918,.321,.414,.187,white,S.Stone,21,15)
    g.stamp(swag,0,9.731,2.057,0,76,.836,.893,.802,white)
    g.box(0,8.831,1.663,1.696,.139,.418,white,S.Stone)
    urn(g,0,10.726,1.454,.91)
  }
  if(g.near){
    g.stamp(lion,0,6.879,.754,0,187,1.117,1.117,1.117,0x9f784c)
  }else g.orb(0,6.879,.758,.967,1.031,.646,0x6f624e,S.Bronze)
}

function stoneSection(g,s){
  g.at(s*4.491,0,-.138,0,()=>{
    stoneCourse(g,[[-.12,3.424,1.46],[.347,3.469,1.476],[.43,3.441,1.411],[.449,3.423,1.368],
     [.47,3.317,1.339],[.914,3.311,1.327],[.982,3.347,1.343],[1.026,3.536,1.478],
     [1.14,3.552,1.493],[1.167,3.518,1.49]],bone,S.WetStone)
    for(let j=0;j<2;j++)g.at((pier[j]-4.491)*s,0,.111,0,()=>{
      g.box(0,1.367,0,j?1.974:1.402,.673,2.01,bone,S.Stone)
    })
  })
  g.at(s*8.61,0,-.067,0,()=>{
    stoneCourse(g,[[-.036,2.87,1.036],[.126,2.94,1.122],[.199,2.937,1.124],
      [.293,2.83,1.057],[.984,2.833,1.042],[1.065,2.907,1.217],[1.143,2.97,1.222]],bone,S.WetStone)
  })
}

const levels=7
const lip=i=>({
  h:5.456-.653*i,
  r:.812+.283*i,
  z:1.184+.036*i
})
function troughs(g) {
  const N=g.near?68:g.far?12:26
  for(let i=0;i<levels;i++){
    const {h,r,z}=lip(i)
    const outline=[
      [-.738,-.212,.597],[-.429,-.211,.678],[-.337,-.202,.692],[-.311,-.188,.729],[-.274,-.169,.81],
      [-.217,-.156,.827],[-.166,-.113,.938],[-.15,-.031,.966],[-.121,-.019,.891],
      [-.099,-.017,.872],[-.061,-.018,1],[-.047,0,1],[-.023,.01,.981],[0,0,.966],[0,-.102,.919],
      [-.104,-.149,.891]
    ]
    for(let row=1;row<outline.length;row++){
      const [y0,d0,a0]=outline[row-1],[y1,d1,a1]=outline[row]
      g.patch(N,1,(u,v)=>{
        const angle=PI*(u-.5)
        const R=r+mix(d0,d1,v)
        return [R*sin(angle),h+mix(y0,y1,v),z+R*cos(angle)]
      },i%2?0xb9af9c:0xccc1ac,S.WetStone,r*1.959,.364,(u,v)=>mix(a0,a1,v))
    }
    g.box(0,h-.359,z-.482,2*r-.264,.7,1.082,0xb1ab97,S.WetStone)
    g.patch(N,1,(u,v)=>[v*(r-.037)*sin(PI*(u-.5)),h-.053,z+v*(r-.038)*cos(PI*(u-.5))],
      0x63766e,S.WetStone,1,1,.796,true)
    if(!g.far)for(let s of pair){
      g.box((r-.051)*s,h-.276,z-.289,.129,.573,.621,bone,S.WetStone)
      g.box((r-.079)*s,h-.038,z-.277,.214,.153,.698,white,S.WetStone)
    }
  }
  g.lathe(0,1.401,[[.294,2.259],[.367,2.285],[.946,2.265],[.983,2.18]],
     0xada18b,S.WetStone,36)
}

export function niche(w,x,z) {
  w.block(x,z,14.763,3.64,G,10.81)
  w.block(x,z+2.11,4.981,3.748,G,5.074)
  for(let s of pair)w.block(x+9.231*s,z,4.852,2.367,G,4.49)
  w.draw(x,G,z,0,g=>{centre(g);troughs(g)})
  const pipe=[x,G+6.549,z+1.421]
  jet(w,pipe,[x,G+5.463,z+1.797],.363,.097)
  w.spillways??=[]
  for(let i=0;i<levels;i++){
    const {z:Z,r,h}=lip(i)
    const landing=i===levels-1
    const breadth=landing?1.267:1.543
    const below=landing?poolY:G+lip(i+1).h
    const reach=landing?.795:.206
    w.spillways.push({x,z:z+Z,y:G+h,r,drop:G+h-below,breadth,reach})
    const total=landing?33:14+2*i
    for(let j=0;j<total;j++){
      const a=breadth*((j+.5)/total*2-1)
      const from=[x+(r+.013)*sin(a),G+h+.014,z+Z+(r+.013)*cos(a)]
      const to=[x+(r+reach)*sin(a),below,z+Z+(r+reach)*cos(a)]
      w.jets.push({from,to,rise:(G+h-below)*.276,r:landing?.036:.014,mist:true})
    }
  }
}
