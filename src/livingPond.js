// Water from Houhu enters from the north. The walls and the bed are
// actual surfaces visible below the water from the rail above the pond.
import {PI} from './math.js'
import {ground as Y} from './world.js'
import * as S from './surfaces.js'
import {railingLine} from './waterGallery.js'
import {rockery,grove} from './gardens.js'
import {cluster} from './plantings.js'

export function livingPond(w){
 const X=564,Z=933,y=Y+.092
 const pool=w.innerPond={x:X,z:Z,w:12,d:6,groups:[[-.307,.147,3.962,1.339,13],[2.361,.41,1.661,1.281,6]]}
 w.rectPools.push(pool)
 w.inlet(X,915.811,2.122,17.212)
 w.inlet(X-.698,901.383,4.239,9.267,.037)
 w.reserve(X,Z,15.14,9.118)
 w.path(2.12,[553.78,925.21],[559.26,925.21],[570.17,925.21],[574.818,925.21])
 w.bridge(559.143,925.212,568.921,925.212,2.675,.845,1,false)
 // Along the southern edge there is space to pause and look down
 // into the tank, between the writing room and the stone coping.
 w.platform(X,Z+3.963,15.824,2.017,y,-2.097,0,S.Fieldstone)
 railingLine(w,X+5.911,Z+3.187,X-5.911,Z+3.187,y,1.981,true)
 w.path(1.994,[555.573,937.658],[X,937.658],[572.387,937.658])
 for(const s of [-1,1]){
   const p=x=>X+s*x
   w.platform(p(7.039),Z,2.117,6.113,y-.029,-2.097,0,S.Fieldstone)
   w.platform(p(4.831),Z-3.861,6.468,1.787,y-.074,-2.097,0,S.Fieldstone)
   railingLine(w,p(6.113),Z-2.611,p(6.113),Z+3.028,y-.029,1.903,false)
   railingLine(w,p(2.018),Z-3.21,p(6.003),Z-3.21,y-.074,1.893,false)
   cluster(w,p(4.874),928.112,s===1?2.864:3.513,null,.264*s)
   rockery(w,p(2.798),919.431,2.744,4.384,2.548)
   grove(w,p(5.694),915.747,1.982,6.357,'bamboo',13,6.117)
   w.tree(p(8.122),928.873,s===1?'pine':'elm',s===1?11.217:13.622)
   w.tree(p(7.047),919.765,'willow',11.598)
   w.tree(p(8.827),907.119,'elm',15.924)
   w.tree(p(8.266),913.311,'blossom',8.972)
   w.path(2.215,[p(10.771),922.149],[p(9.882),911.434],[p(11.974),903.364])
   for(let k of [1.24,2.368])w.rock(p(5.739),Z-k,.681,.824,.71,.39)
 }
 w.draw(X,0,Z,0,g=>{
    g.face([-6,-1.133,3],[6,-1.133,3],[6,-1.133,-3],[-6,-1.133,-3],0x547766,S.Floor,4,2)
    for(const s of [-1,1]){
       g.at(s*5.991,0,0,-s*PI/2,()=>g.box(0,-.421,0,6.099,1.689,.189,0x97a090,S.Fieldstone))
       g.box(s*3.822,-.42,-3.007,4.383,1.788,.141,0x8c9987,S.Fieldstone)
    }
    g.box(0,-.449,2.991,12.11,1.847,.147,0x829587,S.Fieldstone)
 })
}
