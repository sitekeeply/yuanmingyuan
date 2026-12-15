import {PI} from './math.js'
import {GREY,DARK} from './roof.js'
import {grove} from './gardens.js'
import {cluster,jardiniere} from './plantings.js'
import {eastBalcony} from './eastBalcony.js'
import {fence,piercedWall} from './gardenWindows.js'
import {railingLine} from './waterGallery.js'

const Y=1.48
const west=-PI/2

function landing(w){
  w.flat(1490.436,639.4,3.79,19.141,Y,0,false)
  w.platform(1489.327,639.4,3.514,12.04,Y+.009)
  w.steps(1487.57,639.4,5.221,Y+.009,-.168,3.426,west,false,10)
  for(let s of [-1,1]){
    const z=639.4+s*5.892
    railingLine(w,1489.855,z,1487.719,z,Y,1.634,false,false)
    railingLine(w,1487.719,z,1487.719,639.4+s*2.802,Y,1.657)
    jardiniere(w,1489.296,z-s*.993,s>0?'pine':'shrub',Y,.811)
  }
  w.flat(1491.08,639.4,1.311,4.254,Y)
  w.platform(1491.083,639.4,1.035,3.578,Y+.016,Y-.449)
  w.path(1.808,[1490.44,641.308],[1490.926,644.121],[1490.784,649.834],[1491.47,651.47],[1493.745,654.733],
         [1492.89,664.238],[1496.493,671.544],[1499,683.275])
}

function northWing(w){
  const x=1506.631,z=622.817,base=.532
  w.hall(x,z,{w:13.07,d:7.117,h:4.512,bays:3,over:1.269,base,
    noStep:true,inside:'tea',lanterns:true,style:'juan',col:GREY,trim:DARK})
  const front=z+4.632
  w.platform(x,front+1.419,6.294,2.857,Y+base)
  w.hall(x,front+.956,{w:4.861,d:2.94,h:3.441,bays:1,base:0,
    open:true,over:.852,style:'juan',col:GREY,trim:DARK},0,Y+base)
  w.steps(x,front+2.847,4.102,Y+base,Y,1.197,0,false,3)
  for(const s of [-1,1]){
    const z1=front+2.646
    railingLine(w,x+3*s,front+.1,x+3*s,z1,Y+base,1.221)
    jardiniere(w,x+4.281*s,front+1.829,s>0?'pine':'shrub',Y,.796)
  }
  w.gallery(1513.25,z,1517.34,z,{h:2.977,w:2.162,railings:false})
  w.gallery(1517.34,z,1517.34,635.4,{h:2.977,w:2.162,railings:false})
  w.hall(1516.072,639.62,{w:9.311,d:4.373,h:3.413,base:.256,over:.963,bays:3,
    plain:true,style:'flat',trim:DARK,col:GREY},west)
  w.path(2.027,[1498.334,639.4],[1502.12,638.837],[1507.134,639.4])
  w.path(2.382,[1507.21,639.4],[1514.147,639.56])
  w.path(2.209,[1517.34,z],[1517.34,635.701])
  // Small study to the south, with solid brick gables and a low rolled roof.
  w.hall(1506.631,654.799,{w:12.532,d:5.506,h:3.778,bays:3,col:GREY,
    trim:DARK,style:'flat',over:.661,base:.419,plain:true,stepWidth:3.852},PI)
  w.path(2.622,[1506.631,650.778],[1506.631,630.417])
  w.path(2.229,[1502.183,642.85],[1502.183,645.27],[1503.32,646.236],
         [1506.631,646.236],[1513.48,646.236],[1514.834,648.27],[1514.94,657.941],
         [1513.743,660.299],[1507.815,663.42],[1501.511,668.948],[1499,683.275])
  w.path(2.217,[1506.47,633.396],[1499.84,632.338],[1499.776,629.131],[1497.912,628.114],
         [1495.277,626.688],[1495.144,617.301],[1497.937,609.287],[1500.562,600.413])
  cluster(w,1511.446,633.187,2.696,'bamboo')
  cluster(w,1501.878,648.698,2.411,null,1.277)
  cluster(w,1496.312,657.839,3.15,'pine')
  w.tree(1511.824,643.184,'maple',7.278)
  w.tree(1504.04,634.245,'shrub',1.498)
  w.tree(1500.641,630.851,'shrub',1.692)
  w.tree(1497.866,620.721,'elm',10.226)
  w.tree(1491.44,624.167,'pine',10.611)
  w.tree(1491.137,655.177,'blossom',7.431)
  w.tree(1488.427,648.275,'shrub',2.47)
  w.tree(1490.047,629.272,'willow',8.247)
  w.tree(1513.222,659.603,'shrub',2.496)
  w.tree(1514.625,664.231,'pine',8.539)
  w.tree(1504.381,660.637,'bamboo',5.665)
  grove(w,1500.232,661.415,2.167,1.58,'bamboo',8,5.783)
  grove(w,1518.422,650.4,1.507,3.477,'bamboo',9,6.107)
  for(let [x,z,kind] of [[1504.079,637.256,'pine'],[1511.693,648.036,'pine'],
        [1503.491,631.22,'shrub'],[1511.218,628.338,'shrub'],[1509.631,648.979,'shrub']]){
    jardiniere(w,x,z,kind,Y,.76)
  }
}

function yunJin(w){
  // Farther up the shore the villas overlook a smaller enclosure.
  w.flat(1503.981,574.306,21.899,67.03,Y,0,false)
  w.hall(1503.789,566.513,{w:15.29,d:6.643,bays:5,levels:2,h:3.601,base:.317,
     label:'雲錦墅',style:'juan',trim:DARK},west)
  w.hall(1505.777,546.212,{w:11.825,d:5.483,bays:3,base:.334,over:1.066,
     col:DARK,style:'juan',h:3.475,plain:true,label:'臨眾芳'},west)
  w.gallery(1506.299,552.949,1506.299,558.062,{w:2.396,railings:false})
  w.gallery(1502.622,574.756,1501.478,582.635,{w:2.396,railings:false})
  w.platform(1501.262,585.326,7.176,7.256,Y+.174,Y-.393)
  w.hall(1501.262,585.326,{w:5.564,d:5.548,bays:1,over:1.362,style:'zan',
    open:true,h:3.817,col:GREY,trim:DARK,lanterns:true,base:0,label:'萬景天全'},west,Y+.174)
  w.hall(1503.79,595.723,{w:8.493,d:5.946,bays:3,plain:true,h:3.461,base:.314,
    over:.751,style:'flat'},west)
  w.hall(1503.013,610.006,{w:10.069,d:5.558,bays:3,plain:true,open:true,h:3.585,
    base:.317,over:1.162,style:'juan',stepWidth:3.887},west)
  w.path(2.381,[1495.793,607.175],[1496.014,595.71],[1495.523,586.23],
         [1496.361,576.57],[1496.497,566.53],[1496.713,556.82],[1498.339,544.074],
         [1499.118,536.277],[1501.214,533.34],[1506.507,534.93],[1507.743,536.982],[1509.234,537.548],[1510,537])
  w.path(1.947,[1496.377,566.512],[1498.466,566.512])
  w.path(2.086,[1495.884,585.326],[1498.633,585.326])
  w.path(1.933,[1496.347,595.723],[1498.744,595.723])
  w.path(1.934,[1497.87,546.209],[1502.383,546.212])
  w.path(2.088,[1496.724,555.019],[1510.994,555.118],[1511.288,581.355],
         [1507.954,589.511],[1510.392,599.418],[1505.762,604.192])
  w.flat(1506.663,566.516,14.671,24.862,Y)
  piercedWall(w,[1513.1,551],[1513.1,581.164],{h:2.647,spacing:4.72,seed:2})
  fence(w,[[1513.1,581.164],[1512.471,589.047],[1507.083,591.714]],2.516)
  cluster(w,1501.856,552.711,2.656,'pine')
  cluster(w,1507.227,583.316,2.877)
  w.tree(1493.313,560.635,'willow',10.731)
  w.tree(1493.275,579.124,'elm',11.446)
  w.tree(1493.952,603.884,'pine',9.821)
  w.tree(1509.751,611.024,'blossom',5.626)
  w.tree(1491.387,586.981,'shrub',3.041)
  w.tree(1496.815,539.461,'pine',11.322)
}

export function easternShore(w){
  w.flat(1504.297,638.887,30.241,51.51,Y,0,false)
  w.flat(1506.26,638.814,13.373,23.105,Y)
  w.flat(1499.804,639.4,4.07,4.814,Y)
  w.flat(1494.956,680.715,16.811,28.75,Y,0,false)
  w.flat(1496.112,609.182,11.167,19.242,Y,0,false)
  w.hill(1521,591,11.671,39,7.16)
  w.hill(1524.619,626.449,11.712,32.25,9.079)
  w.hill(1522.184,659.719,12.517,24.412,8.537)
  w.hill(1511.497,686.132,10.61,24.742,7.324)
  w.hill(1493.475,702.775,12.815,14.91,4.44)
  landing(w)
  eastBalcony(w)
  northWing(w)
  yunJin(w)
  w.pavilion(1492.18,684.156,{n:6,r:3.473,h:3.552,lanterns:true},Y,PI/6)
  w.tree(1486.348,678.315,'pine',11.81)
  w.tree(1494.242,689.971,'elm',11.713)
  w.tree(1487.024,688.763,'shrub',1.829)
  w.tree(1508.499,679.947,'maple',9.317)
  cluster(w,1493.197,675.31,2.811)
  w.path(2.254,[1504.725,715.22],[1504.163,704.04],[1499,683.275],[1494.062,684.191])
  // Denser windbreak on the ridge that separates the villas from the canal.
  for(const [x,z,h] of [[1519.36,566.11,8.57],[1521.148,600.192,10.99],
    [1519.634,616.884,11.182],[1522.49,636.341,11.756],[1522.082,663.681,10.104],
    [1512.684,675.585,8.362],[1498.077,700.881,11.794]]){
    w.tree(x,z,'pine',h)
    w.tree(x-2.64,z+3.07,'shrub',h*.298)
  }
}
