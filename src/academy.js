// Four residential courts frame a single north-south lane. The transverse
// streets, study on the west and five-bay studio to the north-east come
// from the Forty Scenes album and the account in Rixia jiuwen kao.
// Dimensions and individual doors are inferred.
import {PI,random} from './math.js'
import {ground as Y} from './world.js'
import {piercedWall,fence} from './gardenWindows.js'
import {cluster,jardiniere} from './plantings.js'
import {grove,rockery} from './gardens.js'
import {rubbleWall} from './palaceWalls.js'
import {flowerBed} from './peonies.js'
import {Fieldstone} from './surfaces.js'

const sides=[-1,1]
const house={h:3.698,style:'flat',over:1.157,stepOut:1.317,base:.335,
  d:4.89,cottage:true,paint:false,wood:0x693723,wall:0xdad3c0,solidBack:true,stepWidth:3.048}
const plain={...house,plain:true,h:3.389,base:.211,over:1.057,stepOut:1.064,wall:0xc5c0ae}
const gate={w:9.791,bays:3,d:3.772,h:3.716,base:.235,gate:true,style:'flat',
    wood:0x852617,over:1.164,stepOut:1.273}
const hall={d:7.944,h:4.663,base:.607,style:'juan',over:1.366,w:18.162,bays:5,
    stepOut:1.767,wood:0x7d301d,baseColor:Fieldstone,lanterns:true,endWall:true}
const half=19.314,depth=43.259,lane=918.42,front=1093.838,back=1044.512
function quarters(w,x,z,i){
  const rng=random(26613+i*109),p=b=>z+b
  const main=i===2?{inside:'tea',cottage:false,solidBack:false,paint:true,porch:.881,d:6.282,h:4.085}:
      {h:3.982,d:5.466}
  w.flat(x,p(depth/2),2*half,depth,Y,0,false)
  w.hall(x,p(depth),gate)
  w.hall(x,p(31.797),{...house,w:16.611,bays:5,...main})
  w.hall(x,p(18.335),{...house,w:17.738,d:5.337,bays:5,h:3.92,wood:0x713422})
  w.hall(x,p(4.861),{...plain,w:31.248,d:5.622,h:3.843,bays:11,base:.338})
  w.flat(x,p(4.699),34.69,8.516)
  w.flat(x,p(10.401),31.743,4.613)
  w.flat(x,p(18.327),20.328,9.035)
  w.flat(x,p(31.455),19.58,8.344)
  w.flat(x,p(24.716),21.885,5.514)
  w.flat(x,p(38.806),22.642,4.313)
  w.flat(x,p(27.676),3.374,39.128)
  w.wall(x-half,z,x+half,z)
  for(let s of sides){
    const u=a=>x+s*a
    const path=u(10.969)
    w.flat(path,p(25.368),2.036,31.31)
    w.wall(u(half),z,u(half),p(depth))
    rubbleWall(w,u(half),p(depth),u(4.825),p(depth),2.928,.721,.558)
    w.hall(u(15.589),p(24.738),{...plain,w:20.568,d:4.641,bays:7,base:.294,h:3.628},-s*PI/2)
    w.hall(u(15.668),p(38.623),{...plain,w:6.021,bays:3,h:3.087,d:4.168,stepWidth:2.067,over:.804})
    for(let [at,A] of [[31.797,8.263],[18.335,8.835]])w.doorway(u(A),p(at),u(13.834),p(at),10.969-A)
    w.wall(u(17.536),p(18.335),u(half),p(18.335))
    w.flat(u(15.394),p(25.628),7.843,23.787)
    w.flat(u(14.87),p(40.764),7.029,5.631)
    w.tree(u(14.414),p(11.393),i%2?'cypress':'elm',8.74+rng()*4.716)
    w.tree(u(7.756),p(40.884),s>0&&i%2?'cypress':'pine',6.523+rng()*3.472)
    w.tree(u(6.412),p(41.264),'shrub',1.968)
    if(s>0)w.tree(u(8.081),p(26.429),i%2?'elm':'blossom',i%2?10.242:6.621)
    else w.tree(u(8.416),p(23.264),'shrub',1.794)
    if(i===2)jardiniere(w,u(4.38),p(36.949),s>0?'flowers':'pine',Y,.612)
    else w.tree(u(5.166),p(36.202),'shrub',1.511+rng()*.276)
  }
}
export function academy(w){
  const x1=lane-22.561,x2=lane+22.561,A=x1-half,B=x2+half
  const mid=(front+back+depth)*.5
  w.flat(901.67,1092.082,128.856,103.773,Y,0,false)
  w.flat(lane,1089.368,6.481,114.286)
  w.flat(lane,mid,B-A+13.142,5.13)
  w.flat(lane,1141.782,B-A+12.632,5.336)
  w.flat(B+4.064,1090.524,4.187,108.764)
  w.flat(A-2.415,1089.374,3.227,107.72)
  w.flat(B+5.132,1078,8.792,4.855)
  w.flat(lane,1041.695,B-A+7.071,4.381)
  w.reserve(932,1161.26,10.71,9.005)
  w.flat(932,1146.141,3.339,11.015)
  w.flat(925.198,1144.572,15.961,5.524)
  for(let j=0;j<2;j++)for(let k=0;k<2;k++)quarters(w,k?x2:x1,j?front:back,j*2+k)
  w.tree(871.144,1143.785,'willow',11.32)
  w.tree(912.138,1149.967,'elm',13.332)
  w.tree(898.836,1149.671,'pine',10.631)
  w.tree(948.651,1146.997,'elm',14.222)
  w.tree(956.138,1145.799,'shrub',3.033)
  w.tree(961.924,1096.086,'cypress',10.756)
  w.tree(875.039,1125.641,'cypress',12.356)
  w.tree(915.938,1115.121,'cypress',8.446)
  w.tree(920.672,1062.466,'elm',10.24)
  w.tree(916.196,1095.112,'cypress',9.984)
  w.flat(872.381,1090.803,9.663,3.399)
  west(w)
  studio(w)
}
const C=853.962,G=1133.713,L=838.628,R=870.466
function west(w){
  w.flat(855.316,1091.046,34.053,99.886,Y,0,false)
  w.flat(C,1098.186,2.889,96.995)
  w.flat(842.141,1087.476,1.998,64.371)
  w.flat(865.778,1102.035,2.084,52.076)
  w.flat(868.166,1054.772,2.143,27.615)
  w.hall(C,G,{...gate,label:'洞天深處',h:4.19,w:11.673,lanterns:true,d:4.359,over:1.394})
  w.hall(C,1116.607,{...hall,label:'前垂天貺',inside:'study',col:0x676257})
  w.hall(C,1083.608,{...hall,label:'中天景物',inside:'tea',style:'flat',wood:0x713f29})
  w.hall(C,1050.159,{...hall,label:'後天不老',style:'flat',paint:false,brackets:true,h:4.325,wood:0x6a3722})
  w.hall(867.833,1068.637,{label:'斯文在茲',d:4.037,w:9.413,bays:3,style:'juan',base:.42,h:3.921,over:1.039,stepOut:1.254},-PI/2)
  for(let b of [1116.607,1083.608,1050.159]){
    w.flat(C,b,21.243,12.038)
    w.flat(C,b+7.743,24.164,2.061)
    w.flat(842.144,b,2.917,16.163)
    w.flat(865.792,b,2.917,17.611)
    w.tree(848.415,b+9.949,'shrub',2.23)
    w.tree(860.281,b+(b>1100?9.869:11.758),b>1100?'pine':'blossom',b>1100?8.316:5.796)
  }
  w.flat(842.118,1107.235,2.054,27.897)
  w.flat(C,1128.155,21.427,2.261)
  w.flat(860.023,1068.637,14.014,2.19)
  w.wall(L,G,C-5.834,G)
  w.wall(C+5.834,G,R,G)
  w.doorway(R,G,R,1096.468,9.36)
  w.doorway(R,1096.468,R,1073.017,5.665)
  w.doorway(R,1064.055,R,1043.87,6.32)
  w.flat(868.669,1057.735,13.02,2.297)
  w.flat(869.346,1124.353,13.242,2.261)
  w.wall(870.464,1073.017,870.464,1064.055)
  fence(w,[[R,1043.87],[L,1043.87],[L,G]])
  piercedWall(w,[L,1105.918],[R,1105.918],{gate:C-L,seed:4,spacing:4.184})
  piercedWall(w,[L,1075.861],[R,1075.861],{gate:C-L,seed:7,spacing:4.624})
  for(let s of sides) {
    w.tree(C+s*11.167,1130.929,s===1?'elm':'cypress',12.731+s*.531)
    w.tree(C+s*6.894,1096.622,s===1?'pine':'elm',10.363+s*1.492)
    w.tree(C+s*7.661,1099.174,'shrub',1.887)
    w.tree(s<0?850.656:C+5.736,s<0?1061.145:1063.861,s===1?'blossom':'elm',9.517-s*2.31)
    jardiniere(w,C+s*4.118,1123.052,s<0?'pine':'flowers',Y,.762)
    jardiniere(w,C+s*4.026,1089.711,'flowers',Y,.783)
    cluster(w,C+s*6.063,1102.194,s===1?2.033:3.361,false)
  }
  w.tree(849.211,1130.633,'blossom',6.147)
  w.tree(867.662,1101.531,'blossom',6.662)
  w.tree(842.114,1102.481,'pine',12.464)
  w.tree(862.923,1072.799,'pine',8.917)
  flowerBed(w,849.183,1068.373,3.636,2.876,.287,21,1.18)
  cluster(w,858.883,1066.075,2.496,'shrub',.673)
  grove(w,840.737,1070.449,1.298,4.411,'bamboo',7,5.644)
  w.pavilion(846.157,1063.784,{n:6,r:3.109,h:3.343,base:.321})
  w.flat(850.217,1063.784,9.918,2.076)
  w.path(2.318,[853.962,1063.784],[849.864,1061.843],[846.157,1063.784])
  w.path(2.456,[853.962,1091.351],[858.731,1093.212],[864.217,1091.946],[870.466,1090.803])
  w.hill(897.189,1026.747,18.338,12.033,8.993)
  w.hill(881.36,1030.371,11.597,9.382,5.513)
  w.hill(846.144,1026.257,10.362,16.471,6.171)
  grove(w,850.211,1025.936,8.646,14.598,'elm',7,12.441)
  grove(w,886.772,1032.881,8.631,4.185,'pine',5,8.47)
  rockery(w,900.674,1033.818,8.627,3.197,4.193)
  grove(w,901.111,1034.433,5.371,2.591,'blossom',3,7.261)
}
function studio(w){
  const x=941.226,z=1022.143
  w.flat(939.476,1027.757,42.159,23.945,Y,0,false)
  w.flat(x,z,19.99,10.328)
  w.flat(x,1033.256,3.381,19.061)
  w.flat(x,1031.617,30.743,2.472)
  w.flat(928.617,1035.526,2.148,10.369)
  w.hall(x,z,{...hall,label:'如意館',style:'flat',h:4.625,solidBack:true,inside:'atelier',d:8.933,wood:0x653c2a,porch:1.189,paint:false})
  w.hall(955.188,1027.946,{...house,w:11.456,bays:3,h:3.366},-PI/2)
  w.hall(925.419,1027.526,{...house,w:11.786,bays:3,h:3.462},PI/2)
  fence(w,[[921.83,1038.27],[921.83,1017.792],[958.829,1017.792],[958.829,1038.27]])
  piercedWall(w,[921.83,1038.27],[958.829,1038.27],{gate:x-921.83,spacing:4.176})
  w.tree(933.281,1034.587,'elm',12.71)
  w.tree(947.263,1034.611,'pine',8.644)
  w.tree(933.712,1029.672,'blossom',6.298)
  w.tree(950.664,1030.349,'shrub',1.64)
  w.tree(950.941,1031.055,'shrub',1.821)
  grove(w,924.383,1035.493,2.097,1.149,'bamboo',6,6.141)
  grove(w,953.136,1036.583,2.313,.881,'bamboo',6,4.221)
  cluster(w,936.423,1034.942,2.917,false)
  flowerBed(w,947.63,1029.879,3.97,1.479,.242,13,.924)
  jardiniere(w,944.864,1029.081,'pine',Y,.694)
  jardiniere(w,937.731,1029.127,'flowers',Y,.729)
}
