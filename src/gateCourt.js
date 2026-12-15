import {PI,random} from './math.js'
import {ground as Y} from './world.js'
import {GREY} from './roof.js'
import {Fieldstone} from './surfaces.js'
import {rubbleWall,spiritScreen} from './palaceWalls.js'
import {jardiniere} from './plantings.js'

const green=0x276551, umber=0x623825
const axis=600
const wing={wood:green,endWall:true,solidBack:true,baseColor:Fieldstone}
const office={...wing,style:'flat',h:3.823,base:.416,d:5.31,bays:5,stepWidth:3.829}
const smallGate={gate:true,style:'flat',w:4.213,d:2.87,h:3.701,bays:1,base:.212,stepOut:1.318,stepWidth:3.049,over:.984}

export function ritualGround(w){
  const pad=(x,z,width,depth)=>w.flat(x,z,width,depth,Y)
  // Separate the flat land around the courts from the much narrower
  // area of brick and stone in them. Keep the north slope to the lake.
  w.flat(600,1141.947,154.424,102.743,Y,0,false)
  w.flat(600,1247.58,154.27,115.32,Y,0,false)
  w.flat(600,1388.343,163.41,174.328,Y,0,false)
  // T-shaped imperial approach, followed by two successive paved courts.
  w.path(6.093,[600,1393],[600,1330],[600,1194])
  w.path(8,[600,1114],[600,1208])
  pad(600,1121.237,42.83,13.553)
  pad(600,1105,44.85,24.236)
  pad(600,1135.175,15.183,41.86)
  pad(600,1138.89,63.27,3.038)
  pad(600,1123.208,63.159,4.136)
  pad(600,1149.68,60.379,13.123)
  pad(600,1169.796,16.661,30.11)
  pad(600,1165.575,55.416,10.33)
  pad(600,1170.218,55.416,8.683)
  pad(600,1179.36,61.799,3.799)
  pad(600,1190.721,52.834,20.856)
  pad(600,1200.863,138.512,4.117)
  pad(600,1211.851,12.439,32.191)
  pad(600,1286.06,5.67,146.28)
  pad(600,1223.03,59.47,4.691)
  pad(600,1341.5,161.1,4.387)
  pad(600,1365.461,4.755,57.82)
  pad(600,1395.298,46.9,5.182)
  for(const s of [-1,1]){
    const x=u=>axis+s*u
    pad(x(29.99),1120.808,13.044,22.792)
    pad(x(34.312),1147.11,5.916,29.711)
    pad(x(33.446),1177.73,12.711,20.616)
    pad(x(21.047),1179.511,3.791,17.21)
    pad(x(47.684),1164.927,4.531,52.488)
    pad(x(29.691),1223.41,13.371,22.061)
    pad(x(41.274),1242.073,5.689,83.219)
    pad(x(56.837),1284.331,37.156,4.644)
  }
  spiritScreen(w,600,1397.55)
}

export function sideCourts(w){
  for(const sign of [-1,1]){
    const x=u=>axis+sign*u,angle=-sign*PI/2
    const wall=(a,b,c,d,h,base,width,red)=>rubbleWall(w,x(a),b,x(c),d,h,base,width,red)
    // Five bays in each side hall. White gables, green columns, red doors.
    w.hall(x(30.291),1120.632,{...wing,w:17.221,d:6.79,bays:5,style:'juan',h:4.734,base:.746,over:1.592,lanterns:true},angle)
    w.hall(x(20.644),1149.11,{...office,w:16.216,bays:5,stepWidth:3.376})
    wall(10.13,1149.2,12.53,1149.2,3.02,1.103)
    wall(28.851,1149.109,32.436,1149.109,3.132,1.162)
    w.hall(x(34.312),1149.109,{...smallGate,wood:green})
    wall(36.367,1149.109,45.453,1149.109,3.141,1.059)
    wall(49.92,1149.109,76,1149.109,3.141,1.059)
    // A pass through the outer bailey and short cross walls adjoining
    // both terraces. The east and west back courts have different uses.
    wall(36.123,1129.77,36.123,1149.05,2.963,1.218)
    wall(33.719,1129.77,36.162,1129.77,2.963,1.218)
    wall(34.124,1111.36,36.273,1111.36,2.973,1.137)
    wall(36.223,1111.36,36.223,1096.7,2.973,1.137)
    wall(36.223,1096.7,27.387,1096.7,2.973,1.137)
    wall(22.357,1096.7,19.49,1096.7,2.973,1.137)
    w.hall(x(24.853),1096.7,{...smallGate,w:5.13,h:3.61,d:2.857,wood:green})
    w.flat(x(24.82),1097.147,5.023,8.49,Y)
    w.flat(x(25),1107.455,3.66,17.672,Y)
    wall(76,1189.668,76,1141.81,3.711,1.731,.902)
    wall(76,1137.636,76,1088.21,3.711,1.731,.902)
    wall(76,1088.21,53.11,1088.21,3.23,1.133)
    wall(53.18,1088.21,53.18,1103.29,3.23,1.107)
    w.hall(x(64.636),1119.611,{...office,cottage:sign<0,w:37.894,d:5.811,h:3.68,bays:11,wood:umber},angle)
    w.hall(x(48.411),sign>0?1112.326:1117.317,{...office,w:15.57,bays:5,h:3.897,wood:umber,cottage:true},angle)
    w.flat(x(52.088),1139.825,49.699,2.453)
    w.flat(x(56.757),1126.936,3.182,29.31)
    w.flat(x(53.509),1119.611,15.567,3.63)
    if(sign>0){
      w.hall(x(48.719),1099.214,{...office,w:13.56,d:5.736,wood:umber,style:'juan',h:4.157})
      w.flat(x(48.514),1103.643,3.479,6.421)
    }else{
      w.hall(x(46.024),1102.01,{...office,w:12.511,bays:3,wood:green,lanterns:true})
      w.flat(x(44.11),1109.812,3.791,14.267)
    }
    // The archaeologically surveyed north-west office foundation
    // measures 17.60 by 8.90 m. The opposite side is inferred.
    w.hall(x(33.738),1177.763,{...office,style:'juan',w:15.45,d:6.75,h:4.077,base:.516,bays:5},angle)
    wall(40.938,1188.208,40.938,1154.632,3.375,1.639)
    wall(40.926,1154.632,44.282,1154.632,3.375,1.639)
    w.hall(x(55.333),1170.756,{...office,w:29.766,bays:9,stepOut:1.281,h:3.64,d:4.316,wood:umber,cottage:true},angle)
    w.hall(x(64.278),1155.898,{...office,cottage:true,w:16.94,bays:5,h:3.621,wood:umber,d:4.031,stepOut:1.166})
    w.flat(x(62.221),1161.211,19.93,2.664)
    w.flat(x(51.462),1170.282,6.091,3.626)
    // The left and right gates flank the five-bay palace gate.
    wall(9.001,1188.242,18.872,1188.242,3.694,1.159,.889,true)
    w.hall(x(21.047),1188.242,{...smallGate,w:4.291,d:2.476,h:3.931,over:1.135,base:.317})
    wall(23.167,1188.242,45.621,1188.242,3.694,1.159,.889,true)
    wall(49.793,1188.242,76.359,1188.242,3.694,1.159,.889,true)
    w.hall(x(47.684),1188.242,{...smallGate,h:3.76})
    w.hall(x(47.684),1149.109,{...smallGate,wood:green})
    w.tree(x(20.673),1134.853,'elm',sign>0?14.388:11.916)
    w.tree(x(29.321),1141.763,'pine',sign>0?10.391:12.296)
    w.tree(x(11.479),1134.921,'shrub',1.665)
    w.tree(x(24.188),1133.994,'shrub',1.975)
    w.tree(x(42.163),1135.284,'blossom',6.871)
    w.tree(x(57.258),1098.966,'cypress',12.474)
    w.tree(x(13.593),1159.169,'elm',sign>0?11.045:13.883)
    w.tree(x(25.866),1159.043,'blossom',7.224)
    w.tree(x(14.511),1183.774,'pine',11.8)
    w.tree(x(25.416),1184.464,'cypress',11.473)
    w.tree(x(38.176),1160.691,'elm',12.713)
    w.tree(x(66.778),1178.553,'pine',9.841)
    w.tree(x(61.743),1165.45,'blossom',7.198)
    for(const k of [-1,1]){
      jardiniere(w,x(25.032),1120.632+k*4.794,k===1?'pine':'flowers',Y,.863)
      jardiniere(w,x(21.047+k*2.993),1191.177,'pine',Y,.831)
    }
  }
}

// Painted timber paling around the open ground, with breaks across
// the approaches. Each short panel shares a mesh and shadow geometry.
function pales(g){
  for(let j=0;j<8;j++){
    const x=(j-3.5)*.247
    g.box(x,.877,0,.094,1.749,.094,0x823828,3)
    g.lathe(x,0,[[1.731,.065],[1.813,.054],[1.912,.013]],0x703325,3,4)
  }
}
function fence(w,x,z,length,a=0){
  const n=Math.round(length/1.976),span=length/n
  const groups=Math.ceil(n/14)
  for(let i=0;i<groups;i++){
    const start=i*14,stop=Math.min(n,start+14),len=(stop-start)*span
    const mid=(start+stop)*span/2
    const X=x+mid*Math.cos(a),Z=z-mid*Math.sin(a)
    w.block(X,Z,len,.156,Y,1.877,a)
    w.draw(X,Y,Z,a,g=>{
      if(g.far)return
      for(const b of [.349,1.421])g.box(0,b,.042,len,.113,.103,0x732d21,3)
      for(let j=start;j<stop;j++){
        const u=(j-start)*span-len*.5
        if(j%2===0)g.box(u,.965,0,.158,1.964,.158,0x7c3427,3)
        if(g.near)g.stamp(pales,u+span/2,0,0,0,153,span/1.976,1,1)
        else for(let k=0;k<4;k++)g.box(u+(k+.5)*span/4,.939,0,.168,1.832,.092,0x843825,3)
      }
    })
  }
}
export function outerCourt(w){
  for(const sign of [-1,1]){
    const x=u=>axis+sign*u,angle=-sign*PI/2
    const rng=random(sign>0?524793:37821)
    w.hall(x(29.672),1223.053,{...office,w:16.863,bays:5,d:6.551,h:4.246,over:1.551,style:'juan',base:.536},angle)
    // Each long L-shaped office is divided at the changes of roof.
    const long={...office,h:3.568,base:.303,wood:0x345c51,d:5.169,stepOut:1.304,over:1.049,wall:0xd3c9b1}
    for(let j=0;j<2;j++){
      w.hall(x(47.744),1224.371+j*39.396,{...long,w:37.412,bays:12},angle)
      w.flat(x(43.748),1224.371+j*39.396,8.711,4.397)
      w.tree(x(35.667),1243.811+j*32.166,'elm',12.165+rng()*4)
    }
    w.hall(x(65.597),1280.384,{...long,w:30.308,bays:10})
    rubbleWall(w,x(51.617),1204.336,x(51.617),1277.717,2.667,1.24)
    rubbleWall(w,x(51.617),1204.336,x(79.41),1204.336,2.667,1.24)
    rubbleWall(w,x(79.41),1204.336,x(79.41),1278.915,2.667,1.24)
    w.hall(x(65.266),1211.314,{...office,w:18.351,cottage:true,wood:umber})
    w.hall(x(65.266),1235.768,{...office,w:18.351,wood:umber,cottage:true})
    w.hall(x(65.266),1260.215,{...office,w:18.351,wood:umber,cottage:true})
    w.flat(x(55.336),1242.818,2.161,67.269)
    for(let j=0;j<3;j++){
      w.flat(x(61.129),1216.861+j*24.461,13.413,2.211)
      w.tree(x(71.003),1221.329+j*24.461,j===1?'pine':'elm',8.32+rng()*6.341)
    }
    fence(w,x(81.33),1281.839,55.412,-PI/2)
    fence(w,x(81.33),1345.711,132.844,-PI/2)
    fence(w,Math.min(x(81.33),x(4.46)),1478.555,76.87)
    for(let j=0;j<7;j++){
      const Z=1209.848+j*17.75+.477*(rng()-.5)
      w.tree(x(15.647+rng()*.594),Z,j===2||j===4?'elm':'pine',10.222+rng()*5.67)
      if(j>1)w.tree(x(30.378+rng()*1.553),Z+4.841,j%3===2?'cypress':'elm',9.163+rng()*4.813)
      if(j>2)w.tree(x(25.791+rng()*1.315),Z-.837,j%2?'blossom':'shrub',j%2?6.813:2.064)
    }
    w.tree(x(29.871),1196.055,'elm',13.961)
    w.tree(x(11.262),1207.113,'shrub',2.491)
    w.tree(x(34.441),1208.186,'cypress',11.465)
    w.tree(x(18.218),1354.561,'willow',11.511)
    w.tree(x(32.478),1391.125,'elm',14.412)
    for(let j=0;j<27;j++){
      const u=42.781+34.974*rng(),v=1293+175.31*rng()
      if(Math.abs(v-1341.5)>5)w.tree(x(u),v,['elm','pine','cypress','blossom'][j%4],7.548+6.31*rng())
    }
  }
}
