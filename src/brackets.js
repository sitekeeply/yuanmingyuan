// Horizontal gong arms have upturned shoulders. Their tenons enter the
// smaller dou above. The successive perpendicular arms advance the eave
// purlin beyond the front of the architrave.
import { PI, sin, cos, round, clamp, min, max, TAU, abs } from './math.js'
import * as S from './surfaces.js'
import {stoneCourse} from './reliefs.js'
const green=0x175855,dark=0x163c4b, blue=0x1c4d60, ochre=0xd9a050,red=0x7b251c
const ivory=0xeee1bd
function block(g,x,y,z,scale,quality) {
  g.at(x,y,z,0,()=>{
    const k=scale
    if(!quality){
      g.box(0,.119*k,0,.311*k,.212*k,.247*k,green,S.Wood)
      return
    }
    // The four flanks flare from a small foot. A slot separates the
    // two lips above the chamfer where the next arm sits.
    stoneCourse(g,[[0,.085,.07],[.029,.092,.082],[.082,.139,.112],[.109,.147,.115],[.146,.147,.115]].map(r=>r.map(v=>v*k)),green,S.Coating,.89)
    g.box(0,.103*k,0,.297*k,.014*k,.238*k,ochre,S.Bronze)
    for(const s of [-1,1]) {
      g.box(s*.103*k,.172*k,0,.083*k,.1*k,.213*k,dark,S.Coating)
      g.panel(s*.103*k,.176*k,.107*k,.081*k,.08*k,ivory,S.GoldLotus)
    }
    g.panel(0,.103*k,.121*k,.153*k,.083*k,ivory,S.GreenVine,1,.57)
  })
}
// A chamfered scroll arm. Open shoulders carry pairs of small blocks.
function gong(g,x,y,z,w,orient,high,style) {
  const col=style===1?blue:green
  const pattern=style===1?S.CloudVine:S.GreenVine
  const tongue=orient?S.BeastMask:style===1?S.CloudDragon:S.GoldLotus
  g.at(x,y,z,orient?PI*.5:0,()=>{
    const a=w/2,b=orient?.088:.075
    if(!high){
      g.box(0,.109,0,w,.187,b*2,col,S.Coating)
      if(orient)g.at(-a,.109,0,-PI/2,()=>g.panel(0,0,.002,b*2,.184,ivory,tongue))
      return
    }
    const profile=[[-a,.104],[-a+.026,.092],[-a+.044,.055],[-a+.093,.041],[-a+.124,.012],
        [-a+.163,0],[a-.163,0],[a-.124,.012],[a-.093,.041],[a-.044,.055],[a-.026,.092],[a,.104]]
    let first=g.count
    for(const s of [-1,1]){
      for(let i=0;i<profile.length;i++){
        const [dx,h]=profile[i]
        const u=(a+dx)*1.69
        g.v(dx,h,s*b,0,0,s,ivory,pattern,u,.513-2.17*h,.88)
        g.v(dx,.224,s*b,0,0,s,ivory,pattern,u,.041,1)
        if(i)g.quad(first-2,first,first+1,first-1)
        first+=2
      }
      g.face([s*a,.104,-b],[s*a,.104,b],[s*a,.224,b],[s*a,.224,-b],
        0xffeaca,tongue,1,1,1,[s,0,0])
      g.box(0,.201,b*s,w+.004,.012,.009,ochre,S.Bronze)
      if(high===2)g.pipe(profile.map(([u,h])=>[u,h+.015,s*b]),.006,ochre,5,S.GoldLeaf)
    }
    for(let i=1;i<profile.length;i++){
      const [u,h]=profile[i-1],[v,k]=profile[i]
      g.face([u,h,-b],[v,k,-b],[v,k,b],[u,h,b],col,S.Coating,v-u,.164)
    }
    g.face([-a,.224,b],[a,.224,b],[a,.224,-b],[-a,.224,-b],col,S.Coating,w,.171)
    // A gilded projecting nose, its facets and a tilted end painting.
    if(orient) {
      const face=[[-a-.088,.052],[-a,.109],[-a+.078,.101],[-a+.089,.033],[-a+.029,.02],[-a-.025,-.004]]
      const span=b+.003
      for(const s of [-1,1]){
        const p=face.map(([u,v])=>[u,v,s*span])
        g.face(p[0],p[1],p[2],p[3],ochre,S.Bronze)
        g.face(p[0],p[3],p[4],p[5],ochre,S.Bronze)
      }
      for(let i=0;i<face.length;i++){
        const [u,h]=face[i],[v,k]=face[(i+1)%face.length]
        g.face([u,h,-span],[u,h,span],[v,k,span],[v,k,-span],i===5?0xfff6de:ochre,i===5?S.GoldLotus:S.GoldLeaf)
      }
    }
  })
}
function assembly(q,high){
  block(q,0,-.022,.045,1.267,high)
  gong(q,0,.141,.091,.861,false,high,0)
  gong(q,0,.157,.121,.743,true,high,1)
  block(q,0,.318,.396,.924,high)
  gong(q,0,.446,.39,.839,false,high,0)
  gong(q,0,.483,.358,.822,true,high,0)
  block(q,0,.666,.65,.866,high)
  gong(q,0,.796,.655,.988,false,high,1)
  gong(q,0,.797,.46,.821,true,high,1)
  for(const s of [-1,1]){
    block(q,.334*s,.319,.089,.841,high)
    gong(q,.334*s,.438,.211,.663,true,high,1)
    block(q,.327*s,.64,.411,.813,high)
    gong(q,.334*s,.767,.411,.701,true,high,0)
    if(high) {
      for(const y of [.411,.707])q.box(.137*s,y,y*.68,.056,.072,.093,ochre,S.Bronze)
      q.box(.399*s,.938,.647,.151,.154,.193,green,S.Coating)
      q.panel(.399*s,.938,.746,.147,.144,ivory,S.EmeraldLotus)
    }
  }
  if(high===2) {
    gong(q,0,.757,.156,1.233,false,2,1)
    q.box(0,.879,.167,.243,.158,.077,0x955523,S.Coating)
  }
}
const fine=q=>assembly(q,2),middle=q=>assembly(q,1),distant=q=>assembly(q,0)
fine.level=d=>d<13?fine:d<34?middle:distant

export const raise=(settings,h,final=true)=>final&&(settings.ornate||settings.brackets)&&!settings.rolls?min(.856,h*.154):0

export function bracketRow(g,w,z,n,y,lift,over,paint=true,upper=false,corner=true) {
  const front=min(.729,over*.533)
  const width=w+front*2+.114
  const low=y-.367,high=y+lift-.397,opening=max(.081,high-low-.209)
  if(g.far){
    g.box(0,low+.5*lift,z,w+.739,lift+.12,.513,green)
    return
  }
  g.box(0,low+.48*lift,z-.167,w+.132,lift,.386,red,S.Coating,.72)
  g.box(0,low+opening*.516,z+.109,w+.164,opening,.166,0xece3cb,S.LotusBeam,.747)
  g.box(0,low+.011,z+.069,w+.639,.053,.491,red,S.Coating)
  g.box(0,low+.048,z+.067,w+.666,.025,.5,ochre,S.Bronze)
  g.box(0,high-.101,front+z,width,.228,.272,paint?0xf6e6cf:red,paint?S.LotusBeam:S.Wood,.911)
  g.box(0,high-.205,front+z,width+.036,.038,.307,green,S.Coating)
  g.box(0,high+.036,z+front*.5,width-.063,.116,front+.201,dark,S.Coating,.87)
  if(!g.near)return
  const num=n*max(1,round((w/n)/1.744)),spacing=w/num,depth=front/.65
  g.rod([-width*.5,high+.032,front+z+.084],[width*.5,high+.032,front+z+.084],.113,.113,0x78271b,12,S.Coating)
  for(let j=0;j<=num;j++){
    const x=w*(j/num-.5)
    const scale=min(spacing*.747,1.05)
    g.stamp(fine,x,low+.037,z,0,101,scale,opening-.018,depth)
    if(j===0&&corner){
      // The corner set turns diagonally and meets both purlins.
      g.stamp(fine,x-.078,low+.04,z+.078,-PI*.25,86,scale*.89,opening-.025,depth*1.256)
    }
  }
}
