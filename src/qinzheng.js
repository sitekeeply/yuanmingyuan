// Qinzheng Qinxian. The compact audience court measures roughly
// 40 by 30 m inside the wall. The linked rolls and climbing galleries
// follow the album view. The smaller garden courts take their order
// and planting pattern from the later plan of the compound.
import {fuchun} from './fuchun.js'
import {sundial,vessel} from './timepiece.js'
import {flowerBed} from './peonies.js'
import {PI,random} from './math.js'
import {ground as Y} from './world.js'
import {rubbleWall} from './palaceWalls.js'
import {descending,brickRamp} from './slopingGallery.js'
import {hangingGate} from './hangingGate.js'
import {GREY} from './roof.js'
import {piercedWall,fence} from './gardenWindows.js'
import {cluster,jardiniere} from './plantings.js'
import {grove,rockery} from './gardens.js'
import {Fieldstone} from './surfaces.js'

const X=706.34,Z=1099.84
const sides=[-1,1],sunny=0x793c25, green=0x296359
const small={style:'juan',w:15.381,d:6.074,bays:5,h:4.171,wood:sunny,base:.443,baseColor:Fieldstone,stepWidth:3.299,endWall:true,stepOut:1.654}
const link={w:2.284,h:3.239,railings:false}
function audience(w){
  const top=Y+1.151
  const hall={bays:5,w:22.21,d:10.002,base:0,h:5.681,rise:4.587,style:'juan',over:1.816,
   inside:'study',porch:1.527,endWall:true,brackets:true,ornate:true}
  w.flat(X,1119.43,42.351,37.339)
  w.flat(X,1097.224,37.416,22.693)
  w.flat(X,1139.826,45.079,6.376)
  w.platform(X,Z,24.394,12.004,top,Y-.132,0,Fieldstone)
  w.hall(X,Z,hall,0,top)
  for(let s of sides){
    w.platform(X,Z+s*8.373,15.684,4.742,top,Y-.121,0,Fieldstone)
    w.hall(X,Z+s*7.298,{bays:3,w:hall.w*3/5,d:4.594,h:4.679,rise:1.967,over:1.382,
      r:.189,base:0,style:'juan',open:true,joinRear:true,lanterns:s===1,
      label:s===1?'勤政親賢':'為君難',ornate:true},s===1?0:PI,top)
    const xo=u=>X+s*u
    const z=Z+7.891
    descending(w,xo(7.842),z,s,9.159,2.387,top,Y+.127,3.319)
    w.gallery(xo(17.001),z,xo(18.335),z,link,Y+.127)
    w.gallery(xo(19.692),z-1.142,xo(19.692),1136.56,link,Y+.121)
    w.gallery(xo(18.335),1135.418,xo(2.117),1135.418,link,Y+.127)
    // A cross-passage through the east garden wall leads to Feiyun.
    rubbleWall(w,xo(21),1137.596,xo(2.166),1137.596,3.476,1.046)
    if(s<0)rubbleWall(w,xo(21),1137.596,xo(21),1103.792,3.479,1.121)
    else w.doorway(xo(21),1137.596,xo(21),1103.792,19.166,false,3.488,Y,GREY)
    rubbleWall(w,xo(21),1103.792,xo(18.546),1103.792)
    rubbleWall(w,xo(14.209),1103.792,xo(11.222),1103.792)
    w.hall(xo(16.347),1103.792,{gate:true,w:4.321,d:2.153,h:3.697,over:.967,bays:1,style:'flat',
      base:.163,stepOut:1.354,wood:green})
    jardiniere(w,xo(7.856),1113.438,'flowers',Y,.872)
    jardiniere(w,xo(13.978),1111.901,'pine',Y,.931)
    jardiniere(w,xo(16.944),1132.248,'flowers',Y,.759)
    w.tree(xo(23.199),1129.619,'cypress',11.116+s*.946)
    w.tree(xo(11.169),1141.797,'elm',11.866+s*.646)
  }
  w.steps(X,Z-10.744,4.041,top,Y,2.831,PI)
  for(const i of [-1,0,1])brickRamp(w,X+i*4.778,Z+10.744,i===0?4.5:3.593,4.523,top,Y)
  hangingGate(w,X,1137.599)
  w.flat(683.396,1139.818,15.116,3.038)
  w.flat(X,1148.341,3.052,16.675)
  w.path(3.33,[X,1140.432],[X,1151.4],[X,1162.333])
  // The outer garden wall is unbroken here. The guards' route turns
  // along its inside face to reach the gate further to the east.
  w.path(3.2,[680.87,1147],[681.074,1152.719],[690.1,1159.69],[706.34,1162.333],[764.39,1161.57],[816.414,1160.286],[820.219,1147],[879,1146.237],[928.798,1145.651],[932,1153])
  w.flat(734.84,1150.354,104.873,36.119,Y,0,false)
  w.flat(706.34,1140.074,57.44,4.022)
  w.flat(766.21,1124.615,64.481,4.424)
  w.flat(732.159,1130.319,4.175,20.583)
  for(let s of sides){
    const u=X+14.55*s
    w.hall(u,1148.317,{...amber,w:s<0?16.336:22.038,bays:s<0?5:7,h:3.467,style:'flat',d:4.763,base:.246},PI)
    w.tree(u+s*3.743,1156.547,'elm',11.617)
    w.tree(u-s*5.072,1154.647,'pine',9.643)
  }
  w.tree(699.8,1158.341,'shrub',2.016)
  w.tree(714.62,1157.991,'blossom',7.37)
}

function fivePeaks(w){
  // A back garden is visible down the side of the main hall and from
  // its rear portico. The two side gates avoid dead ends at the walls.
  const A=685.34,B=727.34
  w.flat(688.671,1095.914,5.628,17.763)
  w.flat(722.687,1095.914,4.219,17.763)
  w.flat(693.194,1092.831,8.672,2.019)
  w.flat(718.764,1092.831,5.975,2.019)
  w.flat(706.318,1087.254,26.155,2.52)
  w.doorway(A,1103.8,A,1077.749,12.84)
  rubbleWall(w,A,1077.749,B,1077.749)
  piercedWall(w,[B,1077.749],[B,1103.8],{gate:9.505,seed:3})
  const rng=random(47112)
  for(let [i,x,z,h] of [[0,696,1081.892,2.291],[1,701,1080.921,3.363],[2,706.211,1082.157,4.949],
   [3,711.618,1080.273,3.916],[4,716.265,1081.791,2.666]]){
    cluster(w,x,z,h,false,i*.721)
    rockery(w,x,z,2.797,1.431,.974+rng()*.641)
  }
  grove(w,720.212,1080.845,3.471,2.089,'bamboo',11,7.58)
  w.tree(688.494,1083.538,'elm',12.559)
  w.tree(693.228,1082.969,'pine',10.211)
  w.tree(713.419,1082.346,'blossom',7.772)
  w.tree(726.02,1096.187,'cypress',11.7)
  w.flat(683.462,1090.96,11.565,2.39)
  w.hill(703.1,1057,17.29,22.72,4.176)
  w.hill(714.77,1042.159,15.668,23.154,4.486)
  w.hill(712.396,1070.161,12.829,14.463,4.861)
  grove(w,707,1055.36,15.84,16.941,'pine',10,10.985)
  grove(w,716.188,1067.238,8.997,6.113,'elm',5,11.61)
  grove(w,697.443,1065.139,7.271,9.392,'blossom',6,7.249)
}
export function diligence(w){
 w.flat(706.34,1110.665,44.572,70.643,Y,0,false)
 w.flat(757.628,1082.863,63.722,119.276,Y,0,false)
 w.flat(793.243,1037,13.983,28.66,Y,0,false)
 audience(w)
 fivePeaks(w)
 breakfast(w)
 concord(w)
 fuchun(w,M)
 eastRow(w)
}

const amber={...small,wood:0x6e3c24,paint:false,cottage:true,wall:0xe1d6c3,over:1.246}
function breakfast(w){
  const x=737.33,a=727.34,b=751.141,gap=748.073
  // The walk to Shengqiuting turns north just beyond Feiyun. A second,
  // parallel path runs past the eastern ends of the intervening halls.
  w.flat(728.341,1118.43,7.982,2.514)
  w.flat(x,1118.43,20.786,2.516)
  w.flat(x,1108.442,2.316,23.217)
  w.flat(gap,1078.271,2.158,83.965)
  w.flat(737.913,1095.857,21.194,10.935)
  w.flat(739.71,1070.313,17.951,11.072)
  w.flat(739.891,1049.083,17.951,10.624)
  fence(w,[[a,1077.749],[a,1028.701],[732.816,1028.701]])
  w.doorway(742.297,1028.701,b,1028.701,5.788)
  w.doorway(a,1124.316,b,1124.316,x-a)
  piercedWall(w,[b,1028.701],[b,1058.447],{seed:5,gate:11.312})
  piercedWall(w,[b,1058.447],[b,1098.158],{seed:1,gate:24.114,spacing:4.711})
  w.doorway(b,1098.158,b,1124.316,16.229)
  for(let [z,title,o] of [
    [1095.861,'飛雲軒',{...small,wood:green,h:4.437,d:7.178,lanterns:true}],
    [1070.299,'懷清芬',{...small,d:6.734,inside:'tea',lanterns:true,h:4.131}],
    [1049.677,'秀木佳蔭',{...amber,d:6.37,h:4.066}],
    [1029.671,'生秋庭',{...amber,w:10.082,d:5.965,h:4.078,bays:3,base:.516}]
  ]){
   w.hall(x,z,{...o,label:title})
   if(z>1040){
     w.wall(a,z,x-o.w/2+.117,z)
     w.doorway(x+o.w/2-.094,z,b,z,gap-(x+o.w/2-.094))
   }
  }
  w.flat(x,1081.736,2.223,15.762)
  w.flat(743.989,1082.561,15.039,2.466)
  w.flat(x,1059.891,2.138,16.399)
  w.flat(742.91,1059.828,10.779,2.331)
  w.flat(737.338,1039.554,2.343,14.166)
  w.flat(743.51,1040.01,13.276,2.049)
  w.flat(733.712,1040.01,7.124,2.049)
  w.flat(730.372,1087.254,8.251,2.217)
  w.path(1.907,[730.331,1119.915],[729.853,1112],[730.241,1104.847],[733.599,1101.516],[737.33,1100.626])
  w.path(1.876,[737.33,1101.983],[741.971,1103.091],[745.063,1109.273],[748.173,1114.387],[751.141,1114.387])
  w.flat(733.103,1082.288,2.059,10.198)
  w.path(1.836,[733.103,1088.351],[735.891,1087.972],[737.464,1085.646],[740.096,1083.877])
  cluster(w,733.458,1107.456,3.475,'pine',-.57)
  cluster(w,740.923,1109.721,2.796,'shrub',.889)
  w.tree(732.114,1116.381,'cypress',9.974)
  w.tree(745.77,1116.587,'elm',12.647)
  w.tree(744.181,1104.533,'blossom',6.33)
  grove(w,730.561,1101.945,2.117,2.156,'bamboo',6,5.861)
  flowerBed(w,742.393,1114.702,2.827,1.961,.32,19)
  for(let s of sides)jardiniere(w,x+s*3.344,1101.837,s===1?'pine':'flowers',Y,.839)
  w.tree(730.391,1082.248,'pine',8.791)
  w.tree(744.942,1078.795,'blossom',7.245)
  w.tree(741.931,1087.539,'elm',10.221)
  w.tree(734.783,1077.429,'shrub',2.734)
  w.tree(729.881,1089.617,'shrub',1.679)
  w.tree(746.042,1086.033,'shrub',2.183)
  cluster(w,742.967,1056.93,2.694,'bamboo',1.27)
  w.tree(741.61,1063.652,'pine',9.044)
  w.tree(733.08,1057.499,'elm',10.96)
  w.tree(730.249,1061.515,'maple',7.241)
  flowerBed(w,733.188,1061.841,2.326,1.76,.213,16,1.387)
  w.flat(743.163,1060.555,10.081,2.415)
  w.hall(729.667,1039.598,{...amber,style:'flat',open:true,cottage:false,w:6.913,bays:3,h:3.557,d:3.328,stepOut:.895,over:.951,base:.22},PI/2)
  // Asymmetric planting islands under the six broad crowns in the
  // seventh-month scroll. Each has a different outline and understorey.
  for(let [u,v,tree,h,rx,rz,n] of [
   [733.948,1036.657,'elm',12.693,1.694,1.46,9],
   [740.934,1036.249,'pine',8.441,1.71,1.452,11],
   [744.694,1037.011,'blossom',7.164,1.683,1.429,11],
   [734.103,1042.881,'pine',9.484,1.749,1.389,13],
   [741.146,1043.026,'elm',12.722,2.195,1.457,12],
   [744.831,1043.889,'elm',10.46,1.468,1.38,7]
  ]){
   flowerBed(w,u,v,rx,rz,.268,n)
   w.tree(u,v,tree,h)
   w.rock(u+.57,v-.47,.71,.54,.547,Y+.166)
   w.rock(u-.76,v+.278,.718,.691,.491,Y+.163)
   w.tree(u+.924,v+.553,'shrub',1.343)
  }
  w.tree(730.398,1032.175,'blossom',5.72)
  w.tree(744.998,1031.033,'pine',9.651)
  w.tree(730.106,1045.21,'shrub',1.971)
  grove(w,729.431,1054.214,1.116,1.556,'bamboo',5,4.65)
  grove(w,749.531,1064.761,.44,2.831,'bamboo',5,4.822)
  grove(w,743.247,1077.348,2.134,1.559,'shrub',5,1.588)
}

const M=770.449,R=1053.263
function concord(w){
 const low=.694,top=Y+low
 const front=1096.179
 const d=9.426,bay=3.833
 const left=751.141,right=789.447
 const portico=4.015
 w.hall(M,front,{label:'芳碧叢',open:true,w:16.212,wood:green,base:.396,
  d:6.369,h:4.162,bays:5,style:'juan',both:true,stepWidth:4.047,over:1.478,brackets:true})
 w.hall(M,R,{w:bay*7,d,h:5.214,bays:7,style:'juan',base:low,
   baseColor:Fieldstone,noStep:true,over:1.929,brackets:true,inside:'study',endWall:true})
 w.hall(M,R+(d+portico)*.5,{w:bay*3,d:portico,open:true,h:4.573,brackets:true,
    base:0,over:1.316,bays:3,style:'juan',joinRear:true,label:'保合太和',lanterns:true},0,top)
 const out=R+(d+2.15)*.5
 w.platform(M,out+portico/2,bay*3+2.072,portico,top,Y-.252,0,Fieldstone)
 w.steps(M,out+portico,4.492,top,Y,1.716)
 for(const s of sides){
   w.steps(M+s*10.317,out,2.684,top,Y,1.625)
   const x=M+s*3.249
   vessel(w,x,1081.986)
   jardiniere(w,x,1066.087,'pine',Y,.867)
   jardiniere(w,x,1070.169,'flowers',Y,.661)
   jardiniere(w,x,1089.231,'flowers',Y,.751)
   w.tree(M+s*11.11,1086.534,'blossom',6.63+s*.767)
   w.tree(M+s*14.663,1078.362,'elm',12.639+s*.473)
   w.tree(M+s*10.226,1066.044,'pine',9.338-s*.442)
   w.tree(M+s*17.973,1065.113,'blossom',6.396)
   cluster(w,M+s*6.922,1073.162,2.416,'shrub',s*.649)
   flowerBed(w,M+s*9.339,1073.729,2.482,1.979,.31,17)
   for(let i=0;i<3;i++)w.tree(M+s*(8.231+i*2.982),1085.33+i*.768,'shrub',1.85+i*.263)
   w.flat(M+s*3.208,1078.194,1.652,28.287)
 }
 w.flat(M,1081.183,3.847,38.153)
 w.flat(M,1063.037,6.172,8.741)
 w.flat(M,1075.637,9.746,2.25)
 w.flat(M,1053.731,30.034,15.792)
 w.flat(M,1096.173,18.449,10.673)
 w.flat(M,1111.591,3.186,25.414)
 w.flat(M,1114.387,40.083,2.35)
 w.flat(M,1081.049,19.573,1.863)
 w.path(1.873,[left,1082.561],[759.231,1080.821],[765.311,1078.741],[M,1078.592])
 w.path(1.851,[770.449,1079.373],[775.872,1079.183],[782.516,1080.556],[787.133,1074.947],[787.136,1063.662],[786.646,1053.423],[787.112,1040.015])
 w.flat(757.742,1095.263,11.492,2.167)
 w.doorway(left,1095.257,M-7.843,1095.257,5.587)
 w.wall(M+7.887,1095.257,right,1095.257)
 w.flat(756.728,1090.15,2.043,19.763)
 w.flat(756.728,1107.725,2.043,16.338)
 w.flat(754.067,1040.01,7.934,2.174)
 w.doorway(left,1053.446,M-13.275,1053.446,2.944)
 w.doorway(M+13.275,1053.446,right,1053.446,2.922)
 w.flat(754.085,1054.035,2.395,28.557)
 w.flat(786.783,1051.315,2.918,18.467)
 w.doorway(right,1044.077,right,1095.269,38.736)
 w.doorway(right,1095.269,right,1126.761,19.118)
 // The dial faces the terrestrial pole. Leave room for the morning
 // and afternoon shadows to pass between, rather than through, trees.
 sundial(w,774.092,1075.47)
 cluster(w,766.666,1075.318,1.775,false,1.208)
 w.tree(759.846,1077.887,'pine',10.313)
 w.tree(761.364,1069.741,'blossom',6.17)
 w.tree(781.44,1077.442,'elm',9.819)
 w.tree(784.117,1070.332,'shrub',2.391)
 w.tree(778.413,1085.433,'pine',9.464)
 w.tree(763.163,1087.691,'pine',8.837)
 cluster(w,758.731,1064.917,2.793,'bamboo')
 cluster(w,784.883,1074.655,1.786,false,-1.39)
 cluster(w,754.049,1107.339,3.085,'pine')
 cluster(w,781.617,1109.317,2.473,'bamboo')
 w.tree(765.139,1108.046,'blossom',6.893)
 w.tree(775.436,1108.878,'elm',13.495)
}

// The row of north-facing rooms and the narrow courts of Jixiangsuo
// complete the eastern edge. Their lengths and doors are interpolated
// from small-scale plans rather than independent surveys.
function eastRow(w){
  const service={...amber,base:.284,d:4.529,style:'flat',h:3.366,over:1.031,plain:true,stepOut:1.261}
  w.flat(804.14,1090.617,31.876,92.107,Y,0,false)
  w.flat(792.157,1097.5,2.338,98.322)
  w.flat(760.426,1136.442,58.617,2.275)
  w.flat(766.293,1127.236,64.313,2.162)
  w.flat(790.561,1082.813,4.67,2.271)
  w.flat(790.561,1114.387,4.67,2.271)
  w.flat(806.664,1127.016,20.061,2.361)
  for(let [x,z,b,bay] of [[751.547,1131.817,9,3.413],[779.897,1131.817,5,3.537]]){
    w.hall(x,z,{...service,w:b*bay,bays:b},PI)
    w.flat(x,1127.673,2.642,4.719)
  }
  w.wall(766.793,1131.817,767.601,1131.817)
  w.hall(769.202,1131.817,{...service,gate:true,base:.153,w:3.229,d:2.794,h:3.158,bays:1})
  w.flat(769.202,1131.817,2.282,10.785)
  w.flat(734.491,1134.891,2.387,12.46)
  w.flat(789.13,1136.443,6.954,2.129)
  w.wall(789.447,1126.76,789.447,1131.818)
  w.doorway(794.954,1132.827,819.443,1132.827,11.776)
  for(let [i,b] of [1048.872,1065.614,1082.439,1099.361,1115.692].entries()){
    let cx=807.115,near=819.443,far=794.954
    w.hall(cx,b,{...service,w:16.538,d:5.036,h:3.674,bays:5,wall:i===2?0xcec1ab:0xdad0bc})
    w.flat(cx,b+7.943,18.809,8.064)
    w.flat(cx,b+12.647,2.326,9.822)
    w.flat(797.926,b+8.646,11.493,2.071)
    w.wall(far,b,798.869,b)
    w.wall(815.153,b,near,b)
    w.doorway(far,b,far,b+16.87,8.646)
    if(i===0)w.tree(801.854,b+12.832,'shrub',1.593)
    else w.tree(802.264,b+12.183,i%2===0?'pine':'cypress',7.122+i*.844)
    w.tree(812.136,b+9.94,i%2===0?'cypress':'elm',12.735-i*.781)
    w.tree(811.617,b+11.926,'shrub',2.511)
    w.tree(817.262,b+7.429,'shrub',1.385)
    w.hall(817.238,b+8.199,{...service,bays:3,w:7.02,d:3.472,base:.176,h:3.091,over:.772},-PI/2)
  }
  fence(w,[[819.443,1132.827],[819.443,1048.872]])
  w.path(2.766,[792.157,1136.443],[806.73,1138.766],[808.917,1148.764],[809.792,1160.334])
  w.path(2.233,[792.157,1136.443],[791.613,1145.78],[784.716,1151],[772.811,1151.633],[759.577,1150.817],[747.714,1147.39],[734.491,1140.074])
  w.flat(806.73,1133.232,2.335,11.391)
  let rng=random(29173)
  for(let x=738;x<794;x+=5.908+rng()*3.813){
    w.tree(x,1140.228+rng()*3.723,rng()<.5?'elm':'cypress',11.772+rng()*4.33)
    w.tree(x+2.36,1155.756+rng()*2.624,rng()<.5?'pine':'elm',10.731+rng()*2.433)
    grove(w,x+.98,1155.427,3.613,1.781,'shrub',4,2.141)
  }
  w.tree(801.32,1143.784,'pine',11.134)
  w.tree(817.431,1139.427,'elm',12.994)
  w.tree(797.249,1152.531,'willow',10.856)
  w.hill(811.186,1030.415,11.753,15.031,6.612)
  grove(w,810.279,1030.249,6.09,7.619,'pine',8,10.287)
}
