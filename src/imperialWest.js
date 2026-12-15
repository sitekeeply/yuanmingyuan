// West of the residential axis. Nine pines in the rockery stand for
// the earlier garden, before the 1763 fire. The connected pool lies
// behind Yiqing Shushi, in the second, narrower string of courts.
import {PI} from './math.js'
import {ground as Y} from './world.js'
import {fence,piercedWall} from './gardenWindows.js'
import {rockery,grove} from './gardens.js'
import {cluster} from './plantings.js'
import {railingLine} from './waterGallery.js'
import {daybed} from './rearCourts.js'
import {carpet} from './wool.js'
import {cabinets,table,porcelain} from './cabinet.js'
import {calligraphy,armchair,screen} from './studio.js'
import {livingPond} from './livingPond.js'
import * as S from './surfaces.js'

const pair=[-1,1],Q=535.613,B=564
function passingRoom(g,w,d,h){
  for(const s of pair)g.stamp(cabinets[s===1?0:3],s*7.687,.072,-d*.5+.675,0,42,.871)
  g.at(-4.823,.085,0,PI/2,()=>{
     carpet(g,0,0,.006,4.384,4.133,S.Kang,true)
     table(g,0,0,2.473,1.129,.847,true,[4,0,.032,-.015,1])
     g.stamp(calligraphy,0,.848,.032,-.015,43,1)
     g.at(0,.006,-1.014,0,()=>armchair(g))
  })
  g.at(5.191,.076,0,-PI/2,()=>{
     daybed(g)
     g.at(0,0,-1.51,0,()=>screen(g,4.097,h-.871,5,S.Handscroll))
  })
  for(let s of pair){
     table(g,s*(w*.5-.691),0,.813,2.923,.852)
     porcelain(g,s*(w*.5-.691),.859,.427,1.197,s>0?0:1)
  }
}
function pines(w){
 const parts=w.localParts(Q,954.42,0,Y+.497,2.86)
 for(let s of pair){
   parts(s*7.687,-2.482,3.524,.852)
   parts(s*10.376,0,.852,2.943)
 }
 parts(-4.823,0,1.211,2.487)
 parts(-5.837,0,.556,.631)
 parts(5.191,0,1.36,2.966)
 parts(6.652,0,.279,4.118)
 w.hall(Q,954.42,{w:25.09,d:9.339,h:4.271,base:.664,bays:7,style:'juan',label:'清暉閣',
    both:true,inside:'library',through:true,customRoom:true,arrange:passingRoom,lanterns:true,
    stepWidth:5.161,baseColor:S.Fieldstone})
 w.hall(Q,976.741,{w:32.11,d:5.744,bays:9,base:.223,h:3.723,style:'juan',open:true,both:true,
    endWall:true,stepOut:1.299})
 w.hall(Q,936.386,{w:18.741,d:6.756,bays:5,h:3.791,style:'juan',solidBack:true})
 w.hall(Q,918.763,{w:19.872,d:6.073,bays:5,base:.243,h:3.482,open:true,style:'juan',both:true,label:'鳶飛魚躍'},PI)
 for(const s of pair){
   const p=x=>Q+s*x
   for(let z of [921.797,915.731])railingLine(w,p(2.014),z,p(9.928),z,Y+.243,1.988,true)
   w.gallery(p(15.661),949.549,p(15.661),932.13,{railings:false,w:2.397,h:3.071})
   w.path(2.318,[p(16.361),985.144],[p(17.167),975.743],[p(16.479),963.776],
    [p(15.711),954.378],[p(15.669),935.429],[p(14.133),925.491],[p(12.312),917.303],[p(11.014),910.546])
   for(let z of [945.153,967.5,984.033])w.path(2.128,[p(20.764),z],[p(16.392),z],[p(11.716),z])
 }
 w.path(3.284,[Q,944.996],[Q,948.65])
 w.path(2.585,[518.518,945.164],[553.64,945.164])
 w.path(2.816,[Q,959.418],[Q,965.818],[Q-.347,971.293],[Q,975.064])
 w.path(3.161,[Q,979.241],[Q,993.181],[536,1002])
 w.path(2.416,[515.06,983.867],[Q,983.867],[554.546,984.526])
 w.path(2.49,[Q,925.036],[Q,922.329])
 w.path(2.83,[518.718,925.188],[Q,925.036],[554.152,925.036])
 w.path(2.97,[Q,915.276],[Q,906.476])
 for(const [x,z,h] of [[-11.779,967.347,12.974],[-9.097,964.471,14.93],[-6.797,969.622,12.427],
   [-3.866,966.523,15.046],[3.631,968.721,13.443],[5.092,964.76,12.681],[8.461,968.212,15.636],
   [10.992,964.003,11.816],[12.537,970.314,10.994]]){
    w.tree(Q+x,z,'pine',h)
 }
 for(let s of pair){
    rockery(w,Q+7.944*s,966.864,4.4,3.939,s<0?2.926:3.614)
    rockery(w,Q+11.014*s,968.176,3.721,2.703,2.016)
    cluster(w,Q+s*4.347,968.889,s===1?3.372:2.848,null,.677*s)
    grove(w,Q+s*7.117,970.487,3.592,1.132,'shrub',8,1.731)
    w.tree(Q+6.874*s,946.774,'blossom',s>0?7.731:8.016)
    w.tree(Q+12.691*s,941.176,'elm',12.831)
    w.tree(Q+7.388*s,911.182,'willow',11.127)
    cluster(w,Q+7.343*s,942.776,2.697,null,-s*.491)
    w.inlet(Q+s*5.536,929.041,6.843,1.867,s*.078)
 }
}
function studios(w){
  w.hall(B,944.781,{w:16.185,d:6.905,h:3.669,bays:5,style:'juan',inside:'study',label:'怡情書史',
    base:.463,porch:1.028,lanterns:true})
  w.hall(B,957.876,{w:15.087,d:6.817,bays:5,h:3.652,style:'juan',label:'樂安和',
    base:.406,porch:1.161,stepOut:1.459})
  w.pavilion(B,970.671,{r:3.569,n:4,h:3.533,label:'玉照亭'})
  w.hall(B,984.183,{w:18.268,d:5.916,stepOut:1.427,bays:5,h:3.567,gate:true,both:true,
    style:'flat',base:.131,stepWidth:4.39})
  for(let s of pair){
     const x=B+10.943*s
     w.path(2.587,[x,991.172],[x,968.184],[x,939.36],[x,925.225],[x,908.457])
     w.tree(B+s*7.047,966.112,'blossom',7.748)
     w.tree(B+s*6.327,976.664,s===1?'pine':'elm',10.017)
     w.tree(B+s*6.478,950.987,'shrub',2.441)
     w.tree(B+s*5.744,990.111,'elm',12.161)
     cluster(w,B+s*7.237,973.893,2.861,null,.319*s)
  }
  w.path(2.243,[B,961.409],[B,966.371],[B,978.344],[B,980.99])
  w.path(2.119,[553.417,971.287],[B,970.827],[576.98,971.491])
  w.path(2.294,[552.487,951.317],[B,951.317],[576.166,951.317])
  w.path(2.712,[B,985.813],[B,995.833],[557.784,1002.391])
  w.path(2.093,[571.764,939.286],[575.027,939.286],[579.333,939.286])
  piercedWall(w,[550.287,924.696],[550.287,945.724],{gate:13.665,h:2.709,seed:5})
  w.path(2.136,[547.731,938.367],[557.035,938.367])
  livingPond(w)
}
export function imperialWest(w){
  w.flat(539,909.761,48.307,10.667,Y,0,false)
  pines(w)
  studios(w)
  // Narrow service yards and low rooms along the edge of the island.
  for(let z of [923.941,941.547,979.861]){
     w.hall(509.617,z,{w:z>950?13.984:12.411,bays:z>950?5:3,d:5.179,
       h:3.073,base:.135,plain:true,style:'flat',stepOut:1.037},PI/2)
  }
  w.hall(510.784,957.481,{w:10.49,bays:3,d:5.349,h:3.21,
    base:.153,style:'juan',stepOut:1.138})
  w.path(2.783,[514.698,989.717],[515.829,970.481],[516.927,955.917],[515.017,934.245],[515.251,917.411])
  w.path(2.906,[500,963],[512.979,963.632],[518.955,963.632])
  w.path(2.619,[514.902,965.781],[519.138,966.268])
  piercedWall(w,[518.306,990.618],[554.331,990.618],{gate:Q-518.306,h:2.731,spacing:4.074})
  fence(w,[[504.284,915.086],[504.284,945.863],[505.62,956.026]])
  fence(w,[[504.284,969.507],[504.284,987.788],[518.306,990.618]])
  w.tree(510.381,966.28,'pine',12.304)
  w.tree(511.113,993.652,'willow',10.618)
  grove(w,503.634,934.517,2.556,5.578,'bamboo',8)
  rockery(w,546.081,995.607,8.333,3.022,3.343)
  w.tree(546.477,995.011,'elm',11.284)
}
