// The open, elevated link is set out from the central bay at Fuchunlou.
// The two courts can still be crossed on foot underneath the platform.
import {ground as Y} from './world.js'
import {PI,round} from './math.js'
import {upperRoom} from './upperRoom.js'
import {railingLine} from './waterGallery.js'
import {pillar} from './buildings.js'
import {piercedWall,fence} from './gardenWindows.js'
import {cluster} from './plantings.js'
import {grove} from './gardens.js'
import * as S from './surfaces.js'
const sides=[-1,1],Z=1030.917,W=3.412
function link(w,x,begin,end,y){
 const L=end-begin,z=(begin+end)/2,D=W*.5,n=round(L/3.1)
 w.walk(x,z,W,L,y,0,true)
 w.walk(x,z,W+.346,L,Y+.124)
 const H=y-Y
 const part=w.localParts(x,z,0,Y-.146,H)
 for(let s of sides){
   for(let j=1;j<n;j++)part(s*D,L*(j/n-.5),.332,.332,0,true)
   railingLine(w,x+D*s,begin,x+D*s,end,y,L/n)
 }
 railingLine(w,x-D,end,x+D,end,y,1.706)
 w.draw(x,Y,z,0,g=>{
   g.box(0,H-.168,0,W+.311,.332,L,0x6d3219,S.Wood)
   g.box(0,-.046,0,W+.345,.34,L+.013,0xb3ab9a,S.Floor)
   if(!g.far){
    g.face([-D,H+.007,L/2],[D,H+.007,L/2],[D,H+.007,-L/2],[-D,H+.007,-L/2],0x8b5e4a,S.Plank,2,n*1.6)
    const a=H-.343
    g.face([-D,a,-L/2],[D,a,-L/2],[D,a,L/2],[-D,a,L/2],0xf2dec0,S.Caisson,3,n*3,.68)
   }
   for(let s of sides){
     g.box(D*s,H-.492,0,.237,.422,L+.252,0xfff3d7,S.GardenBeam)
     g.box(D*s,H-.721,0,.27,.079,L+.212,0x166053,S.Coating)
   }
   for(let j=1;j<n;j++){
    const u=L*(j/n-.5)
    for(let s of sides){
      g.at(D*s,.121,u,0,()=>pillar(g,0,0,H-.635,.163,0xa23421))
      if(g.near)g.rod([s*D,H-1.253,u],[s*(D-.739),H-.503,u],.082,.083,0x1f695b,8,S.Wood)
    }
    g.box(0,H-.496,u,W+.554,.327,.233,0xfff4e6,S.LotusBeam)
   }
 })
}
export function fuchun(w,x){
 const {front,top}=upperRoom(w,x,Z,{label:'富春樓',highLink:W})
 link(w,x,Z+front,1048.394,top)
 w.flat(x,1032.663,29.353,15.991)
 w.flat(x,1040.017,39.291,2.497)
 w.flat(x,1042.634,3.556,9.388)
 for(let s of sides){
   w.tree(x+s*11.784,1044.328,'blossom',6.943)
   cluster(w,x+s*8.312,1037.388,1.776,'shrub',s*.466)
   w.tree(x+s*6.519,1044.51,'shrub',2.341)
   w.tree(x+s*16.291,1036.117,'pine',7.394)
 }
 w.doorway(751.141,1030.913,757.448,1030.913,3.327)
 w.doorway(783.453,1030.917,789.447,1030.917,3.232)
 piercedWall(w,[789.447,1030.917],[789.447,1044.077],{gate:9.093,spacing:4.4})
 w.flat(795.719,1036.208,16.43,20.699,Y,0,false)
 w.flat(795.747,1040.01,11.468,2.143)
 w.flat(797.134,1036.328,2.275,8.705)
 fence(w,[[789.447,1044.077],[802.323,1044.077],[802.323,1030.33]])
 w.hall(796.634,1030.333,{w:10.587,d:6.13,style:'juan',bays:3,h:3.876,stepOut:1.643,base:.367,
  label:'竹林清響',paint:false,cottage:true,wood:0x71391e})
 grove(w,800.346,1039.041,1.324,3.988,'bamboo',14,6.827)
 grove(w,792.629,1036.158,1.473,2.191,'bamboo',9,5.631)
 w.tree(792.656,1042.614,'maple',7.93)
 w.tree(796.937,1042.788,'shrub',2.267)
}
