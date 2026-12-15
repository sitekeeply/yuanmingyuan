// The underside of the pair of cantilever beams at a chuihuamen is
// exposed above the steps. The two inverted buds hang from the beams.
// The grooves run continuously from the tip to the first row of scales.
import {PI,TAU,sin,cos} from './math.js'
import {ground as Y} from './world.js'
import {roof,RED,GREY} from './roof.js'
import {support} from './braces.js'
import {pillar} from './buildings.js'
import {gateLeaf,overhead} from './joinery.js'
import * as S from './surfaces.js'

const jade=0x286e60,blue=0x25416a,gilt=0xdba152,white=0xf4e1bd
const colors=[jade,0xa25327,blue,0xa73028]
const sides=[-1,1]
function bud(g,fine=true){
 const lobes=20
 function scallops(profile,offset=0){
  const line=fine?[[0,-.004],[.083,.005],[.196,.009],[.5,.012],[.804,.009],[.917,.005],[1,-.004]]:[[0,0],[.5,.011],[1,0]]
  for(let k=0;k<lobes;k++){
   let rim=[],lip=[],i=0
   for(const [y,r,turn=0,v=0] of profile){
    const next=[]
    for(const [t,dr] of line){
      const a=TAU*(k+t+offset+turn)/lobes
      const radius=r+dr*Math.min(1,r*17)
      next.push([radius*cos(a),y-v*(1-Math.abs(2*t-1)),radius*sin(a)])
    }
    if(i)for(let j=1;j<line.length;j++){
       const border=fine&&(j===1||j===line.length-1)
       g.face(rim[j-1],next[j-1],next[j],rim[j],border?white:colors[k%4],S.Coating,.038,.11)
    }else lip=next
    i++
    rim=next
   }
   if(fine&&profile[0][0]>.05)g.pipe(lip,.0036,white,4,S.Coating)
  }
 }
 scallops([[0,.003,.793],[.011,.03,.837],[.041,.068,1.189],[.088,.103,1.212],
 [.115,.127,.992],[.148,.149,.657],[.187,.162,.394],[.226,.169,.133],[.259,.17,0],
 [.294,.164,-.108],[.311,.158,-.124]])
 scallops([[.292,.167,-.076,.014],[.312,.164,-.06],[.352,.159],[.387,.148]])
 scallops([[.369,.163,0,.012],[.397,.154],[.449,.132]])
 scallops([[.45,.131],[.474,.138],[.523,.161],[.542,.162]])
 g.lathe(0,0,[[.422,.107],[.424,.134],[.438,.154],[.463,.15],[.47,.124]],gilt,S.GoldLeaf,32)
 if(fine)for(let k=0;k<lobes;k++){
   const t=TAU*k/lobes
   g.orb(.148*cos(t),.45,.148*sin(t),.026,.029,.026,gilt,S.GoldLeaf,10,7)
 }
 g.lathe(0,0,[[.535,.154],[.542,.175],[.567,.182],[.583,.166],[.587,.153]],RED,S.Wood,32)
 g.lathe(0,0,[[.583,.149],[.596,.163],[.627,.149]],gilt,S.GoldLeaf,24)
}
const simpleBud=g=>bud(g,false)
bud.level=distance=>distance<11.9?bud:simpleBud

// A drum stone rests on a plinth ahead of each jamb. Its disc is
// vertical and a little wider than the square jamb behind it.
function drum(g) {
 const color=0xd2c9b6
 g.box(0,.086,0,.477,.172,.726,color,S.Marble)
 g.box(0,.189,0,.431,.062,.671,0xbcad97,S.Marble)
 g.box(0,.314,0,.373,.219,.62,color,S.PeonyStone)
 g.box(0,.44,0,.42,.071,.687,color,S.Marble)
 g.rod([-.169,.749,0],[.169,.749,0],.341,.341,color,36,S.Marble)
 for(let q of sides){
  g.rod([q*.162,.749,0],[q*.204,.749,0],.347,.323,0xdbd3c2,36,S.Marble)
  g.at(q*.205,0,0,q*PI/2,()=>{
   const j=g.count
   g.v(0,.749,0,0,0,1,0xe2d9c4,S.PeonyStone,.5,.5)
   for(let i=0;i<=36;i++){
    const a=i/36*TAU
    g.v(.323*cos(a),.749+.323*sin(a),0,0,0,1,color,S.PeonyStone,.5+.481*cos(a),.5-.481*sin(a))
    if(i)g.idx.push(j,j+i,j+i+1)
   }
   const arc=[]
   for(let i=0;i<=48;i++)arc.push([.299*cos(TAU*i/48),.749+.299*sin(TAU*i/48),.004])
   g.pipe(arc,.014,color,7,S.Marble)
  })
 }
}
function blossom(g){
 const silk=0x618780
 g.box(0,0,0,.465,.476,.095,blue,S.Wood)
 for(const s of sides)g.at(0,0,0,s>0?0:PI,()=>{
   for(let side of sides){
    g.box(.22*side,0,.061,.023,.463,.036,jade,S.Coating)
    g.box(0,.22*side,.061,.426,.023,.036,gilt,S.GoldLeaf)
   }
   for(let k=0;k<8;k++){
    const a=TAU*k/8,points=[]
    for(let i=0;i<=16;i++){
     const t=TAU*i/16,r=.117+.085*cos(t),b=a+.319*sin(t)
     points.push([r*cos(b),r*sin(b),.073+.006*cos(2*t)])
    }
    g.pipe(points,.009,white,6,S.Wood)
    for(let i=0;i<8;i++){
const dye=k%2?jade:silk
if(i===7)g.face(points[i],points[i+1],points[9],null,dye,S.Coating)
else g.face(points[i],points[i+1],points[15-i],i?points[16-i]:null,dye,S.Coating)
}
   }
   g.orb(0,0,.079,.062,.062,.036,RED,S.Coating,12,7)
   g.orb(0,0,.107,.034,.034,.023,gilt,S.GoldLeaf,12,7)
 })
}

function canopy(g){
  const h=4.396,b=1.343
  // One short gable projects beyond the lintel. A separate roll
  // shelters the doors where the wall returns meet the gate.
  g.at(0,0,1.017,0,()=>roof(g,4.676,2.231,h,{style:'flat',rise:1.141,lift:.129,projection:.681,col:GREY}))
  g.at(0,0,-1.241,0,()=>roof(g,4.618,2.336,h-.035,{style:'juan',rise:1.032,lift:.147,projection:.694,col:GREY}))
  g.box(0,h-.149,-.221,3.78,.31,3.821,0x583426,S.Wood)
  overhead(g,3.213,3.173,h,5,true)
  for(let s of sides){
    const x=b*s
    pillar(g,x,-1.519,h-.336,.137,jade,true)
    g.box(x,2.081,.031,.32,4.16,.321,jade,S.Wood)
    g.box(s*1.798,1.875,.027,.756,3.754,.51,0x9d3925,S.Wood)
    g.box(s*1.797,.591,.039,.804,1.17,.545,0xb6aa95,S.Marble)
    g.box(x,h-.433,.059,.269,.328,3.78,0xffeacc,S.LotusBeam)
    if(!g.far){
      g.box(s*1.806,2.453,.286,.69,2.48,.037,0xaf3826,S.Wood)
      for(const edge of sides){
        g.box(s*1.806+.247*edge,2.453,.309,.017,2.266,.017,gilt,S.GoldLeaf)
        g.box(s*1.806,2.453+1.131*edge,.309,.508,.017,.017,gilt,S.GoldLeaf)
      }
      g.box(x,3.71,1.433,.274,1.074,.286,jade,S.Wood)
      g.box(x,3.427,.719,.185,.273,1.337,0xffe5b0,S.Beam)
      g.box(x,3.579,1.436,.311,.753,.311,0x215643,S.Wood)
      if(g.near)for(let j=0;j<4;j++)g.at(x,3.579,1.436,j*PI/2,()=>{
        g.panel(0,.135,.157,.284,.475,0xf7deb8,S.EmeraldLotus,.844,1)
        g.panel(0,-.237,.157,.284,.227,0xf7deb8,S.CloudVine)
      })
      g.box(x,3.211,1.439,.334,.132,.326,jade,S.Wood)
      support(g,x,3.338,1.436,-s,2*b,.138,true)
      if(g.near){
        g.stamp(bud,x,2.534,1.436,0,93,1)
        g.stamp(drum,x,0,.604,0,68,1)
        for(const u of [-1,1])g.box(x+.143*u,3.584,1.612,.021,.823,.032,gilt,S.GoldLeaf)
        g.at(x,0,0,PI/2,()=>support(g,-1.431,3.341,0,1,1.46,.139,true))
      }else g.lathe(x,1.437,[[2.533,.018],[2.767,.19],[3.172,.14]],0x688573,S.Wood,9)
    }
    const w=1.129
    g.at(s*1.168,0,-.02,s*1.507,()=>{
      const p=-s*w/2
      g.box(p,1.603,0,w,3.041,.145,0xac3623,S.Wood)
      if(!g.far)for(let q of sides)
        g.at(p,1.603,q*.081,q===1?0:PI,()=>gateLeaf(g,w,3.041,s,q))
    })
  }
  g.box(0,.07,0,b*2,.131,.204,0x9d3925,S.Wood)
  g.box(0,3.597,0,3.21,.953,.349,0xffefd9,S.GardenBeam)
  g.box(0,3.209,.141,b*2,.238,.113,0xffe0be,S.LotusBeam)
  g.box(0,3.87,-1.526,b*2+.24,.354,.247,0xffebc4,S.Beam)
  g.box(0,3.919,1.438,b*2+.382,.191,.245,blue,S.Wood)
  g.box(0,3.692,1.45,b*2-.101,.471,.096,blue,S.Wood)
  g.box(0,3.362,1.431,b*2+.087,.176,.243,0xffefd0,S.LotusBeam)
  if(!g.near)return
  for(let i=-2;i<=2;i++)g.stamp(blossom,i*.472,3.701,1.462,0,62,1)
  for(let y of [3.274,3.468,3.938,4.044]){
   g.box(0,y,1.444,2.49,.027,.254,gilt,S.GoldLeaf)
  }
  for(let i of [-2,-1,1,2]){
    const x=i*.314
    g.box(x,3.209,.218,.192,.195,.294,0xa43826,S.Wood)
    g.panel(x,3.21,.368,.177,.177,0xffebbf,S.Rafter)
  }
}
export function hangingGate(w,x,z,a=0,y=Y){
  const base=.372,top=y+base
  w.platform(x,z,4.559,3.838,top,y-.104,a,S.Fieldstone)
  w.draw(x,top,z,a,canopy)
  const part=w.localParts(x,z,a,y,4.422)
  for(let s of sides){
    part(1.722*s,.012,1.058,.572)
    part(1.343*s,.599,.478,.705)
    part(1.343*s,-1.519,.276,.276,0,true)
    part(1.132*s,-.584,.186,1.137,s*1.507-s*PI/2)
    w.steps(x+s*sin(a)*1.919,z+s*cos(a)*1.919,2.978,top,y,1.097,a+(s===1?0:PI),false,3)
  }
  w.roofs.push({x,z,a,w:4.65,d:4.56,y:top,col:GREY,lit:.08})
}
