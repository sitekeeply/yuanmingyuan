// Yinlian Changhong. The lower eaves sit on a square of columns.
// A ring of short window bays carries the round upper roof.
import {PI,TAU,sin,cos,max,round} from './math.js'
import {GREY,roof} from './roof.js'
import {seal} from './fascia.js'
import {bracketRow} from './brackets.js'
import {support} from './braces.js'
import {overhead} from './joinery.js'
import {pillar,plaque} from './buildings.js'
import {railingLine} from './waterGallery.js'
import * as S from './surfaces.js'

const rim=0x616a6b,rust=0x8d3525,blue=0x214959,lacquer=0x692317,gilt=0xb8873a
const pearl=0xf3e8d3,paint=0x285d54
const sides=[-1,1]
const R=4.563,H=8.079,A=3.964
const count=108,ride=t=>2.418*t*(.342+.658*t)
const angle=TAU/count

// A pan narrows from the eave to the finial. Course spacing expands a
// little toward its head where the pitch of the roof is steepest.
function run(g){
  for(let k=0;k<13;k++){
    const start=k/13,end=(k+1)/13-.002
    const vertex=(u,v)=>{
      const t=start+(end-start)*v,a=(u-.5)*PI
      const w=.078*(1-t*.79),r=R*(1-t)
      return [w*sin(a),ride(t)+w*(cos(a)-.067)+.014-.016*v,r]
    }
    g.patch(7,2,vertex,GREY,S.Kiln,.068,.173,(u,v)=>.824+.157*sin(PI*u)-.029*v)
    if(k>0){
      g.patch(7,1,(u,v)=>{
        const [x,y,z]=vertex(u,0)
        return [x,y-.024*(1-v),z+.021*(1-v)]
      },rim,S.Kiln,.099,.013)
    }
  }
  g.rod([0,-.329,R-.05],[0,-.354,R-1.282],.057,.072,rust,8,S.Coating)
  g.box(0,-.317,R-.133,.103,.104,.364,lacquer,S.Coating)
  g.panel(0,-.317,R+.051,.101,.099,pearl,S.Rafter)
  g.rod([0,-.463,R-.453],[0,-.431,R-1.362],.062,.074,rust,8,S.Coating)
  g.orb(0,-.463,R-.446,.062,.062,.012,0xe0d4b7,S.RoundSeal,8,5)
}

function button(g){
  g.lathe(0,0,[[-.131,.286],[-.061,.384],[.032,.372],[.069,.282],[.106,.245],
    [.139,.251],[.203,.207],[.231,.298],[.272,.313],[.321,.236],[.342,.123]],
    rim,S.Kiln,41)
  g.lathe(0,0,[[.318,.159],[.363,.186],[.449,.264],[.567,.289],[.669,.249],
    [.774,.163],[.823,.071],[.84,.083],[.884,.042],[.907,0]],0x927042,S.Bronze,51)
  g.lathe(0,0,[[.296,.176],[.343,.195],[.357,.153]],gilt,S.Bronze,32)
  for(let i=0;i<24;i++){
    const a=TAU*i/24
    g.at(0,0,0,a,()=>{
      g.orb(0,.055,.286,.034,.096,.049,rim,S.Kiln,8,6)
      g.pipe([[0,.358,.179],[0,.449,.261],[0,.566,.287],[0,.667,.247],
             [0,.772,.162],[0,.811,.089]],.007,0xb08b4e,6,S.Bronze)
    })
  }
}

function circle(g){
  const n=g.far?48:g.near?216:108,m=g.far?4:g.near?16:10
  const first=g.count
  g.patch(n,m,(u,v)=>{
    const a=u*TAU,r=R*(1-v)
    return [r*sin(a),ride(v)-(g.near?.026:0),r*cos(a)]
  },GREY,g.far?S.Plain:S.Tile,count/10,R*.393)
  for(let j=first;j<g.count;j++)g.uv[3*j+1]-=R*.393
  if(g.far){
    g.post(0,2.363,0,.266,.721,rim,S.Kiln,9,.093)
    return
  }
  g.lathe(0,0,[[-.397,R-.684],[-.388,R-.059],[-.182,R-.059],[-.142,R-.033]],lacquer,S.Coating,n,.826)
  g.lathe(0,0,[[-.179,R-.038],[-.141,R+.014],[-.116,R+.022],[-.081,R-.017],[.019,R-.008]],rim,S.Kiln,n)
  g.lathe(0,0,[[-.591,2.916],[-.507,R-.595],[-.476,R-.578]],rust,S.Coating,n,.704)
  if(g.near) {
    g.stamp(button,0,ride(1),0,0,211)
    for(let i=0;i<count;i++){
      const a=i*angle
      g.stamp(run,0,0,0,a,54)
      g.stamp(seal,R*sin(a),0,R*cos(a),a,73,R*angle,R*angle,R*angle,rim)
    }
  }else g.post(0,2.372,0,.309,.849,0x8d754f,S.Bronze,11,.129)
}
function paintedWindow(g,width){
  // A pale oil-paper screen behind rectangular wooden frets.
  const w=width-.185,h=.787
  g.box(0,0,0,width+.042,1.64,.163,lacquer,S.Wood)
  g.box(0,.129,.079,w,h,.059,0xe7d2a4,S.Silk)
  for(let s of sides){
    g.box(0,.13+s*.417,.128,w+.143,.099,.113,paint,S.Coating)
    g.box(w*.495*s,.13,.137,.074,.837,.107,paint,S.Coating)
    if(!g.near)continue
    g.box(0,.129+s*.376,.184,w-.081,.019,.018,gilt,S.Bronze)
    g.box(w*.464*s,.129,.182,.016,.764,.017,gilt,S.Bronze)
    g.box(w*.403*s,.129,.149,.036,.762,.04,lacquer,S.Coating)
    g.box(0,.129+.263*s,.154,w*.91,.034,.046,lacquer,S.Coating)
    for(let b of sides){
      g.box(w*.276*s,.129+.231*b,.155,.031,.286,.052,rust,S.Coating)
      g.box(w*.34*s,.129+.091*b,.156,.207,.029,.054,rust,S.Coating)
    }
  }
}
function lantern(g){
  const bays=12,r=3.106,offset=r*cos(PI/bays),width=r*2*sin(PI/bays)
  for(let i=0;i<bays;i++)g.at(0,0,0,TAU*i/bays,()=>{
    if(g.far){
      g.box(0,6.646,offset,width,2.66,.149,darkWood,S.Wood)
      return
    }
    g.at(0,6.602,offset,0,()=>paintedWindow(g,width))
    g.post(-width*.5,5.336,offset,.126,2.183,rust,S.Column,g.near?19:8)
    g.box(0,7.281,offset+.031,width+.091,.249,.279,pearl,S.LotusBeam)
    g.box(0,6.141,offset+.052,width+.069,.142,.243,paint,S.Coating)
    g.box(0,6.079,offset+.06,width+.136,.051,.262,gilt,S.Bronze)
    bracketRow(g,width,offset,1,7.731,.378,1.07,true,false,false)
  })
  g.at(0,H,0,0,()=>circle(g))
}
const darkWood=0x755037
function pavilion(g){
  const h=4.115,over=1.61,L=A*2
  for(let i=0;i<4;i++)g.at(0,0,0,i*PI/2,()=>{
    if(!g.far){
      g.box(0,h-.581,A,L+.239,.431,.384,pearl,S.GardenBeam)
      g.box(0,h-.838,A,L+.401,.121,.254,lacquer,S.Coating)
      g.box(0,h-.799,A,L+.174,.036,.39,gilt,S.Bronze)
      for(let j=0;j<3;j++)for(let s of sides){
        const low=[-A,-1.508,1.508,A]
        support(g,s>0?low[j]:low[j+1],h-.923,A,s,low[j+1]-low[j],.179,true)
      }
    }
    for(let x of [-A,-1.508,1.508])pillar(g,x,A,h-.42,.18,rust,true)
    bracketRow(g,L,A,3,h,.683,over)
    if(i===0)plaque(g,'飲練長虹',0,h-.723,A+.268,2.784,true)
  })
  overhead(g,L,L,h,7,true)
  roof(g,L+over*2,L+over*2,h+.683,
     {style:'zan',col:GREY,trim:rim,rise:3.211,stop:.631,lift:.884,projection:over})
  lantern(g)
}

export function rainbow(w,x,z,ground){
  const y=ground+.723,span=10.214
  w.flat(x,z,18.64,19.761,ground,0,false)
  w.flat(x,z,13.871,13.926,ground)
  w.platform(x,z,span,span,y,ground-.821)
  w.roofs.push({x,z,w:11.148,d:11.148,a:0,col:GREY,y,lit:.147})
  const pieces=w.localParts(x,z,0,y-.061,3.6)
  for(let s of sides){
    w.steps(x+s*span*.5,z,3.25,y,ground,1.764,s*PI/2,false,5)
    for(let t of [-A,-1.508,1.508,A])pieces(t,A*s,.36,.36,0,true)
    for(let t of sides)pieces(A*s,1.508*t,.36,.36,0,true)
    const L=2*A-.329
    railingLine(w,x-s*L*.5,z+s*A,x+s*L*.5,z+s*A,y,2.579,true)
    for(let t of sides){
      const zz=z+t*(A+1.508)*.5
      const half=(A-1.508)*.5-.133
      railingLine(w,x+s*A,zz+s*half,x+s*A,zz-s*half,y,2.361,true,false,false)
    }
  }
  w.draw(x,y,z,PI/2,pavilion)
}
