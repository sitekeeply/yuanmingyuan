// The angled supports, long finials and three canopies over each bay
// follow the outline in the painting. Details of the woodwork are inferred.
import {PI,min,round,max} from './math.js'
import {pillar,plaque} from './buildings.js'
import {bracketRow} from './brackets.js'
import {support} from './braces.js'
import {stoneCourse,relief} from './reliefs.js'
import {roof} from './roof.js'
import * as S from './surfaces.js'

const red=0x993422,gilt=0xc18b42,pearl=0xfff0cd,dark=0x642115
const pine=0x235d53,blue=0x204658,glaze=0x387868,trim=0x488576
const white=0xc8c5bb
const sides=[-1,1]
const inside=2.83,outside=6.518

function clasp(g){
  stoneCourse(g,[[.017,.399,.536],[.122,.399,.536],[.165,.348,.474],[.196,.314,.437],
    [.283,.321,.443],[.316,.295,.394]],0xffffff,S.Marble)
  for(const s of sides){
    // Paired stone shoes clasp the timbers, leaving a strip of lacquer.
    g.at(0,0,.251*s,s<0?PI:0,()=>{
      stoneCourse(g,[[.307,.298,.12],[.353,.275,.12],[.374,.257,.115],[1.264,.239,.109],
        [1.285,.224,.099],[1.305,.237,.109],[1.336,.241,.114],[1.366,.217,.1],
        [1.397,.204,.087],[1.441,.162,.071],[1.463,.127,.067]],0xffffff,S.Marble)
      g.panel(0,.861,.116,.411,.766,0xdddcd0,S.Relief,.83,1.73)
      for(let v of sides){
        g.orb(v*.207,1.166,.107,.023,.027,.019,0x866236,S.Bronze,9,6)
        g.orb(v*.207,.47,.111,.023,.027,.018,0x826335,S.Bronze,9,6)
      }
    })
  }
}

function crowning(g){
  // A shallow glazed lotus and a fluted bronze button.
  g.lathe(0,0,[[-.013,.206],[.021,.223],[.056,.199],[.083,.216],[.139,.178],
    [.169,.134],[.192,.147],[.212,.092],[.244,.083],[.27,.048]],glaze,S.Kiln,32)
  g.lathe(0,0,[[.193,.131],[.236,.133],[.253,.096],[.267,.071],[.329,.096],
    [.391,.041],[.413,.047],[.435,0]],gilt,S.Bronze,22)
  for(let i=0;i<12;i++)g.at(0,0,0,PI*i/6,()=>{
    g.orb(0,.131,.178,.041,.077,.029,trim,S.Kiln,9,6)
  })
}
function post(g,x,h){
  const r=.221
  pillar(g,x,0,h,r,red,false)
  if(g.far)return
  if(g.near){
    g.stamp(clasp,x,0,0,0,177,1,1,1,white)
    g.stamp(crowning,x,h,0,0,212)
  }else {
    g.box(x,.727,0,.57,1.39,.75,white,S.Stone)
    g.post(x,h,0,.205,.331,gilt,S.Bronze,5,.044)
  }
  for(const s of sides){
    const z=2.843*s
    g.box(x,.082,z,.584,.171,.667,white,S.Stone)
    g.box(x,.204,z,.491,.14,.553,0xaaa698,S.Stone)
    const point=t=>[x,.241+3.372*t,s*(2.843-2.784*t)]
    g.rod(point(0),point(1),.136,.103,red,g.near?21:8,S.Coating)
    if(!g.near)continue
    g.rod(point(.0),point(.058),.154,.146,0x654936,18,S.Bronze)
    for(let t of [.051,.072,.901,.917]){
      const radius=.153-.033*t
      g.rod(point(t),point(t+.009),radius,radius,gilt,21,S.Bronze)
    }
    g.orb(x,.342,z,.057,.06,.043,0x966d38,S.Bronze,9,7)
    g.rod([x-.242,3.58,s*.054],[x+.242,3.58,s*.054],.046,.046,0x855c2d,9,S.Bronze)
    for(let y of [1.523,3.227,h-1.198,h-.217]){
      g.post(x,y,0,.231,.139,pine,S.Coating,21)
      for(let Y of [y,y+.116])g.post(x,Y,0,.235,.022,gilt,S.GoldLeaf,24)
    }
  }
}
function architrave(g,w,h,surface){
  g.box(0,h,0,w+.145,.337,.346,pearl,surface)
  if(g.far)return
  for(let s of sides){
    g.box(0,h+.184*s,0,w+.18,.038,.369,red,S.Coating)
    if(g.near)g.box(0,h+.151*s,0,w+.169,.025,.357,gilt,S.GoldLeaf)
  }
}
function fret(g,w,h){
  const count=max(5,round(w/.361)),l=w/count
  g.box(0,h,0,w,.402,.186,blue,S.Coating)
  if(g.far)return
  for(let i=0;i<count;i++){
    const x=(i+.5)*l-w/2
    g.box(x,h,0,l-.019,.391,.213,pearl,i===(count>>1)?S.GoldLotus:i%2?S.CloudDragon:S.EmeraldLotus,.936,true)
    if(!g.near)continue
    g.box(x-l/2,h,0,.034,.417,.249,dark,S.Coating)
    for(let s of sides){
      g.box(x-l/2,h,.125*s,.013,.388,.013,gilt,S.GoldLeaf)
      for(let q of sides)g.orb(x+s*l*.427,h+q*.166,.114,.015,.015,.011,gilt,S.Bronze,6,4)
    }
  }
}
function canopy(g,x,h,W,D,H,upper,overhang=.452){
  const width=W-overhang*2
  g.at(x,h,0,0,()=>{
    const room=upper?.626:.487
    const projection=min(.591,D/2-.239)
    g.box(0,-.478,0,width,.731,.328,pine,S.Coating)
    for(let s of sides)g.at(0,0,0,s<0?PI:0,()=>{
      bracketRow(g,upper?width:width-.41,.027,upper?max(1,round(width/1.32)):1,-room,room,projection,true,false,upper)
    })
    // The hips and ridge meet even on the very short subsidiary roofs.
    roof(g,W,D,0,{col:glaze,trim,style:'wudian',projection,rise:H,
      lift:min(.304,H*.417),edge:.137})
  })
}
function sideDragon(g,x,y,w,h){
  if(g.far)return
  for(let q of sides)g.at(x,y,0,q<0?PI:0,()=>{
    g.box(0,0,.121,w+.128,h+.138,.064,dark,S.Coating)
    g.panel(0,0,.159,w,h,0xf1c068,S.GiltDragon,1,1,.943)
    for(let s of sides){
      g.box(0,h*.522*s,.166,w+.096,.035,.053,gilt,S.GoldLeaf)
      g.box(w*.511*s,0,.166,.038,h+.034,.053,gilt,S.GoldLeaf)
    }
    if(g.near) g.stamp(relief(S.GiltDragon),0,0,.163,0,22,w,h,.026,0xecd28b)
  })
}

function bay(g,width,height,label){
  const main=Boolean(label)
  architrave(g,width,height,main?S.Beam:S.LotusBeam)
  fret(g,width-.146,height+.39)
  architrave(g,width,height+.753,main?S.GardenBeam:S.Beam)
  if(!g.far)for(const sign of sides){
    support(g,sign*width*.5,height-.214,0,-sign,width,.217,true)
  }
  const face=main?2.562:1.139,hh=height+1.392
  g.box(0,hh,0,face+.169,.941,.249,red,S.Coating)
  if(main){
    for(let s of sides)g.at(0,0,0,s<0?PI:0,()=>{
      plaque(g,label,0,hh,.239,2.142,true)
    })
  }else sideDragon(g,0,hh,face-.079,.769)
  architrave(g,face+.071,hh+.61,S.LotusBeam)
  const w=(width-face)*.5
  for(let s of sides){
    const x=((face+w)*.5+.043)*s
    const W=main?2.189:1.773
    g.box(x,hh-.232,0,w,.537,.22,pearl,S.LotusBeam)
    if(!g.far){
      g.box((face*.5+.046)*s,hh,.0,.173,1.42,.469,pine,S.Coating)
      for(const q of sides)g.box((face*.5+.045)*s,hh,.243*q,.087,1.393,.041,pearl,S.GoldLotus)
    }
    canopy(g,x,height+1.963,W,main?1.627:1.427,main?.487:.409,false,.365)
  }
  canopy(g,0,height+3.077,main?4.211:2.881,main?2.493:2.019,main?.862:.727,true,.618)
}

export function lotusGate(w,x,z,y,label){
  const a=PI/2
  for(let s of sides)for(let u of [inside,outside]){
    w.block(x,z+s*u,.692,1.004,y,6.16,a)
    for(let v of sides) {
      w.block(x+v*2.826,z+s*u,.56,.617,y,.701,a)
      // The inclined poles partly overhang the paving. Leave headroom
      // between them while keeping the outer passages unobstructed.
      w.localParts(x,z,a,y,2.382)(s*u,v*1.98,.246,1.71)
    }
  }
  w.draw(x,y,z,a,g=>{
    for(let s of sides){
      post(g,inside*s,7.392)
      post(g,outside*s,6.739)
      g.at(s*(inside+outside)/2,0,0,0,()=>bay(g,outside-inside,3.819,''))
    }
    bay(g,inside*2,4.618,label)
  })
}

// Single-bay glass-tiled gates in front of Yichun Hall. The small stone
// footings sit on the raised bridge, with the central axis kept clear.
export function bridgeGate(w,x,z,y){
 const A=2.806
 for(let s of sides)w.localParts(x,z,0,y-.282,5.281)(s*A,0,.658,.795)
 w.draw(x,y,z,0,g=>{
    for(let s of sides){
      const X=A*s
      pillar(g,X,0,4.731,.178,red,true)
      if(!g.far){
        g.stamp(clasp,X,-.081,0,0,65,.799,.772,.863)
        g.box(X,3.724,0,.42,.174,.429,pine,S.Wood)
        support(g,X,3.201,0,-s,4.632,.176,true)
        for(let t of sides){
          g.box(X,3.419+t*.026,.163*t,.221,.71,.222,pine,S.Coating)
          g.box(X,3.656,.234*t,.254,.082,.118,gilt,S.Bronze)
        }
      }
    }
    architrave(g,6.151,3.406,S.Beam)
    fret(g,A*2-.272,3.799)
    for(const s of sides)g.at(0,0,0,s>0?0:PI,()=>{
      const name=z>160?(s>0?'芝田日永':'鳳鳴珠樹'):(s>0?'閬苑春深':'麐舞靈臺')
      g.box(0,3.794,.178,1.876,.348,.121,pine,S.Wood)
      plaque(g,name,0,3.789,.253,1.971,true)
    })
    architrave(g,6.186,4.18,S.LotusBeam)
    for(let s of sides)g.at(0,0,0,s>0?0:PI,()=>bracketRow(g,5.624,.019,4,4.413,.594,.931,true,true))
    g.box(0,4.614,0,6.101,.562,.431,pine,S.Wood)
    roof(g,7.372,2.466,5.002,{col:glaze,trim:0xc69338,ornate:true,projection:.985,rise:.91,lift:.276})
 })
}
