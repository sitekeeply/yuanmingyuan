// The upper compound at Fanghu. Room fittings and the exact routes to
// the galleries are conjectural. Each floor is drawn and walked separately.
import {PI,TAU,sin,cos} from './math.js'
import {upperRoom} from './upperRoom.js'
import {GREY,JADE,BLUE,YELLOW} from './roof.js'
import {table,displayVase,cabinets,books,porcelain} from './cabinet.js'
import {painting,openBook} from './handscrolls.js'
import {tea,screen} from './studio.js'
import {plaque,lamp,pillar} from './buildings.js'
import {moulding,chair} from './throne.js'
import {seatedFigures,verySmall,aureole,niches,pagodas} from './offerings.js'
import {incense} from './bronzes.js'
import {jardiniere,terraceTree} from './plantings.js'
import * as S from './surfaces.js'

const pair=[-1,1],brass=0xd3a05b,zitan=0x5c2b18,oxblood=0x652312
const stack=g=>books(g,4,42)
function bolster(g){
  // Taper the two gathered caps and run the gilt cords over the brocade.
  g.patch(36,31,(u,v)=>{
    const a=TAU*u,t=2*v-1
    const R=.147*(1.-.038*t*t-.721*t**18)*(1+.037*cos(13*a)*t**4)
    return [R*cos(a),R*sin(a),t*.444]
  },0xf4daae,S.SilkSeat,1,2)
  for(let s of pair){
    g.rod([0,0,.309*s],[0,0,.322*s],.146,.145,brass,26,S.Bronze)
    g.orb(0,0,.431*s,.054,.054,.044,0xa36f41,S.Cloth,15,9)
  }
}
function couch(g){
  table(g,0,0,2.954,1.348,.516,true)
  const cloth=(u,v)=>{
    const a=2*u-1,b=2*v-1
    const y=.613-.086*(a**18+b**18)+.0023*cos(33*u+sin(v*14))*sin(v*9)
    return [1.412*a,y,-.621*b]
  }
  g.box(0,.534,0,2.89,.051,1.272,0xc2a991,S.Felt)
  g.patch(g.near?47:8,g.near?28:5,cloth,0xefac98,S.Felt,2,1)
  for(let j of [-1,0,1]){
    const X=1.419*j,Z=j?-.083:-.618,W=j?1.123:2.887
    g.at(X,.528,Z,-j*PI/2,()=>{
      g.box(0,.243,0,W,.447,.075,zitan,S.Zitan)
      const n=j?1:3
      for(let k=0;k<n;k++){
         const x=(k+.5-n*.5)*W/n
         moulding(g,x,.255,.053,W/n-.077,.303,S.Sandalwood,.027,zitan)
      }
      g.box(0,.474,0,W+.021,.068,.094,zitan,S.Zitan)
      g.box(0,.432,.044,W,.013,.017,brass,S.Bronze)
    })
  }
  for(let s of pair)g.stamp(bolster,1.123*s,.757,.046,.066*s,18,1)
  g.at(-.109,.609,.114,0,()=>{
     table(g,0,0,1.109,.653,.349)
     g.stamp(tea,.049,.353,.052,0,18,.82)
  })
}
export const daybed=couch
function lectern(g,kind){
  table(g,0,0,2.471,1.183,.84,true,kind?[5,.0,.0]:[3,.081,.061])
  if(kind)g.stamp(openBook,0,.843,0,0,25,1)
  else g.stamp(tea,.081,.843,.061,0,21,1)
  g.stamp(stack,-.953,.844,-.232,-.082,25,1)
  table(g,0,-1.123,1.213,.498,.473)
}
function lodge(lake,side,front){
 return ({low,high,A,B,axis,bay})=>{
   const y=-B+1.031
   const x=-A+1.191
   low(x,.067,1.349,3.018)
   low(-A+1.062,B-1.147,.817,.817)
   if(lake){
     low(-.918,y,3.875,.767)
     high(-A+.773,-.41,.87,3.482)
     high(-.46,1.361,2.472,1.2)
     high(-.46,.24,1.241,.517)
   }else{
     low(-bay,y,3.879,.828)
     if(front)low(A-.941,-B+.946,.621,.621)
     high(-A+.826,.132,.923,3.91)
     high(-1.003,-B+1.213,6.989,1.342)
     high(-1.07,.923,3.917,.964)
   }
   return {
     below(g){
       g.at(x,.029,.067,PI/2,()=>couch(g))
       painting(g,side>0?1:0,-A+.111,1.21,.058,PI/2)
       displayVase(g,-A+1.062,.013,B-1.147,.96,.98,side>0?0:1)
       g.stamp(cabinets[side>0?1:3],lake?-.918:-bay,.009,y,0,27,.94)
       if(!lake&&front)displayVase(g,A-.941,.006,-B+.946,1.04,1.,1)
       if(!lake)for(let s of pair)painting(g,s<0?0:2,A-.089,.659,s*B*.571,-PI/2)
     },
     above(g){
       if(lake){
         g.at(-.46,.012,1.361,0,()=>lectern(g,side<0))
         g.stamp(cabinets[side>0?4:0],-A+.773,.012,-.41,PI/2,24,.811)
         painting(g,side>0?2:1,A-.096,.51,.37,-PI/2)
         return
       }
       g.at(-A+.826,.023,.132,PI/2,()=>{
          table(g,0,0,3.937,.914,.893,true)
          g.stamp(pagodas[0],0,.895,0,0,24,.897)
          for(let i of pair)porcelain(g,1.323*i,.896,.0,.513,i>0?1:0)
       })
       g.at(-1.003,.013,-B+1.213,0,()=>{
          g.box(0,.343,0,6.847,.66,1.236,oxblood,S.Zitan)
          g.box(0,.653,0,6.966,.033,1.271,brass,S.Bronze)
          g.box(0,.712,0,6.992,.088,1.31,0x712d18,S.Wood)
          const count=front?5:7
          for(let j=0;j<count;j++){
            const u=(j+.5-count*.5)*6.79/count,r=front?.726:.511
            g.stamp(seatedFigures[(j+(side>0?1:0))%3],u,.758,0,0,29,r)
            g.stamp(aureole,u,.756,-.438,0,21,r)
          }
          if(front&&side>0){
           g.box(0,3.153,-.391,2.317,.223,.342,zitan,S.Zitan)
           for(let s of pair)g.box(s*.812,3.762,-.391,.135,1.439,.174,zitan,S.Zitan)
           plaque(g,'澄照',0,3.143,-.179,2.317,true)
         }
       })
       g.at(-1.07,.014,.923,0,()=>{
         table(g,0,0,3.911,.93,.935,true)
         for(let s of pair)porcelain(g,1.54*s,.937,0,.658,0)
         g.at(0,.938,0,0,()=>incense(g,.411,true))
       })
     }
   }
 }
}

// The two later halls share their five-bay frames. Each has a different
// arrangement of chests, images and incense tables.
function sanctuary(front){
 return ({low,high,A,B,h})=>{
   const v=-B+1.644,n=front?9:7
   for(let s of pair){
     low(s*5.448,v,4.023,.76)
     low(s*2.711,-3.091,.654,.654)
     high(s*5.4,-.274,4.588,.876)
     high(s*8.762,v,.992,1.283)
     low(s*7.739,3.772,.883,.883)
   }
   low(-6.23,.033,2.507,1.181)
   low(-6.23,-1.089,1.184,.53)
   low(-A+1.361,.028,1.513,3.293)
   if(!front)low(0,-4.154,4.121,2.614)
   high(0,v,16.023,2.27)
   high(0,-.071,3.871,.991)
   return {
     below(g){
       for(let s of pair){
         g.stamp(cabinets[front?s>0?0:2:s>0?1:4],5.448*s,.018,v,0,32,1)
         pillar(g,s*2.711,-3.091,4.988,.251,oxblood,true)
         displayVase(g,s*7.739,.013,3.772,1.082,1.093,front?0:1)
         painting(g,front?2:1,A-.093,s>0?.703:.596,s*B*.72,-PI/2)
       }
       if(!front)g.at(0,.016,-4.612,0,()=>{
          screen(g,4.007,3.076,5,S.Handscroll)
          g.at(0,0,1.042,0,()=>chair(g))
       })
       g.at(-6.23,.034,.033,0,()=>lectern(g,front))
       g.at(-A+1.361,.042,.028,PI*.5,()=>couch(g))
       painting(g,2,-A+.114,1.369,-.036,PI/2)
     },
     above(g){
       g.at(0,.029,v,0,()=>{
         g.box(0,.371,0,16.01,.742,2.29,oxblood,S.Zitan)
         g.box(0,.671,0,16.046,.043,2.377,brass,S.Bronze)
         g.box(0,.776,0,16.121,.131,2.441,zitan,S.Zitan)
         g.box(0,1.107,-.319,15.972,.626,1.611,oxblood,S.Zitan)
         g.box(0,1.431,-.319,16.021,.052,1.643,brass,S.Bronze)
         g.box(0,1.476,-.319,16.033,.041,1.693,0x742618,S.Felt)
         for(let j=0;j<n;j++){
           const u=(j+.5-n*.5)*15.595/n,r=front?.938:1.077
           g.stamp(seatedFigures[(j+(front?1:2))%3],u,1.498,-.247,0,32,r)
           g.stamp(aureole,u,1.512,-.987,0,29,r*1.172)
           g.box(u,2.491,-1.078,15.481/n,2.133,.179,oxblood,S.Zitan)
           g.panel(u,2.491,-.986,15.443/n,2.095,0xbe8d5a,front?S.CrimsonVine:S.GreenVine)
           g.box(u,3.531,-.619,15.601/n,.167,1.001,0xe0cc93,S.LotusBeam)
         }
         // Small freestanding images on the ledge in front of the large ones.
         const count=front?49:45
         for(let i=0;i<count;i++){
           const x=(i-(count-1)*.5)*.315
           g.stamp(verySmall[i%3],x,.843,.848,0,21,.174)
         }
         if(!front){
           for(let s of pair)g.box(1.010*s,4.438,-.681,.174,1.934,.161,zitan,S.Zitan)
           g.box(0,4.021,-.63,2.768,.213,.302,zitan,S.Zitan)
           plaque(g,'漱芳潤',0,3.995,-.441,2.932,true)
         }
         for(let s of pair) {
            g.at(s*8.772,.0,0,0,()=>{
              table(g,0,0,1.304,1.224,.761,true)
              g.stamp(pagodas[0],0,.766,0,0,32,1.427)
            })
            lamp(g,s*3.499,h-.727,2.8,.346,true)
         }
       })
       for(let s of [-1,0,1])g.at(s*5.4,.008,s?-.274:-.071,0,()=>{
          table(g,0,0,s?4.555:3.87,.921,.966,true)
          if(s){
            for(let q of pair)g.stamp(pagodas[0],q*1.337,.966,0,0,23,1.027)
            porcelain(g,0,.966,0,.891,1)
          }else{
            for(let q of pair)porcelain(g,q*1.436,.966,0,.698,0)
            g.at(0,.966,0,0,()=>incense(g,.497,true))
          }
       })
     }
   }
 }
}
export function silkTower(w,x,z,y,s){
  upperRoom(w,x,z,{
    bays:3,bay:3.062,d:8.627,h:4.079,base:.157,rise:4.226,style:'xieshan',
    pitch:3.29,col:YELLOW,trim:JADE,ornate:true,tiers:true,width:3.561,
    over:1.354,label:s>0?'錦綺樓':'翡翠樓',silk:0xd19381,decor:lodge(true,s)
  },0,y)
}
export function southernGalleries(w,X,y){
 const through=93
 for(let [z,front] of [[through,true],[49,false]]){
   upperRoom(w,X,z,{
     bays:5,bay:5.458,d:13.55,base:.829,rise:5.318,h:5.474,style:'xieshan',over:2.209,pitch:4.871,
     col:front?0x6b4d5b:YELLOW,trim:front?YELLOW:0x356d73,ornate:true,tiers:true,through:front,
     stairBay:2,width:7.24,label:front?'翽鸞殿':'瓊華樓',decor:sanctuary(front)
   },0,y)
   for(let s of pair){
     const x=X+36*s
     upperRoom(w,x,z,{
       bays:3,bay:5.322,d:11.39,base:.721,rise:4.866,h:4.499,style:'xieshan',over:1.783,pitch:4.022,
       col:front?0x408371:0x467568,trim:front?JADE:0x315e60,
       label:front?s>0?'紫霞樓':'碧雲樓':s>0?'千祥閣':'萬福閣',
       decor:lodge(false,s,front),ornate:true,tiers:true,through:front
     },0,y)
     w.gallery(X+14.478*s,z,X+27.985*s,z,{w:2.713,col:JADE,h:3.791},y+.338)
     if(!front)w.gallery(x,z+6.782,x,through-6.782,{w:2.869,col:GREY,trim:JADE,h:3.682},y+.716)
     terraceTree(w,X+(front?47.89:51.667)*s,z+(front?15.39:10.246),'pine',12.1,y)
     terraceTree(w,X+23.199*s,z+13.32,'blossom',8.3,y)
     terraceTree(w,X+(front?43.15:41.169)*s,z+(front?16.08:11.728),'blossom',6.65,y)
     jardiniere(w,X+s*5.249,z+10.773,front?'pine':'shrub',y,.883)
     jardiniere(w,X+s*30.181,z+9.21,front?'shrub':'pine',y,.832)
   }
 }
}
