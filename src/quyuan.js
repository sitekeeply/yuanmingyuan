// The five-bay hall, the upper room to its west and the bridge belong
// to the same garden. Use the painted elevations to infer the return
// walls, angled galleries and screens. Their dimensions are conjectural.
import {piercedWall,fence} from './gardenWindows.js'
import {grove} from './gardens.js'
import {cluster,jardiniere} from './plantings.js'
import {GREY} from './roof.js'
import {Fieldstone} from './surfaces.js'
import {luojia} from './luojia.js'
import {PI} from './math.js'
import {palmBridge} from './palmBridge.js'
import {ground as Y} from './world.js'

export function quyuanCourt(w){
 w.flat(883.2,661.424,87.51,43.217,Y,0,false)
 w.flat(890.317,684.431,58.52,8.782,Y,0,false)
 w.flat(851.316,685.629,22.151,4.643,Y,-.106,false)
 w.flat(841.473,685.584,8.093,5.021,Y,.114,false)
 w.flat(849.765,707.743,48.75,9.749,Y,-.047,false)
 w.flat(887.828,707.31,37.273,9.724,Y,.075,false)
 w.flat(918.293,709.473,42.55,10.524,Y,-.127,false)
 palmBridge(w)
 luojia(w)
 w.hill(954,723,15.74,51,6.77)
 w.hill(819,758,13.45,28,5.28)
 w.path(4.13,[825,829],[832,804],[831,761],[830,706],[842,706],[853,707],[866,710.42],[872.464,710.643])
 w.bridge(942,771,943.15,809,3.42,1.364,1,true)
 w.flat(942,769.373,7.883,7.129,Y,0,false)
 w.flat(943.15,808.716,7.472,6.442,Y,0,false)
 w.path(3.027,[945.46,829],[943.15,809],[942,771],[940,737],[934,712],[916,708],[897,707],[883,708.817],[872.464,710.643])
 northCourt(w)
 banks(w)
 w.tree(857.786,685.452,'willow',10.7)
 w.tree(887.13,686.432,'blossom',6.827)
 w.tree(894.73,704.93,'willow',10.723)
 w.tree(878.273,706.17,'blossom',5.376)
 w.tree(860.817,711.751,'pine',11.246)
 w.tree(851.271,702.452,'willow',10.553)
 w.tree(846.467,684.879,'elm',11.224)
 w.tree(856.679,686.638,'shrub',2.438)
 w.tree(860.734,686.093,'shrub',1.632)
 w.tree(897.155,688.219,'willow',10.483)
 w.tree(919.655,681.756,'pine',12.281)
 w.tree(923.774,685.217,'shrub',2.726)
 w.tree(867.009,688.217,'shrub',1.866)
 grove(w,850.736,686.876,2.423,1.036,'bamboo',9,6.178)
 grove(w,886.492,688.118,3.644,1.437,'shrub',6,1.321)
 grove(w,900.722,646.012,21.218,4.396,'elm',8,11.486)
 grove(w,854.222,642.221,5.03,1.733,'pine',4,10.06)
 w.tree(877.162,642.456,'willow',10.263)
 w.tree(910.131,641.323,'willow',13.18)
}

const chamber={
 w:10.791,bays:3,d:5.73,h:3.836,stepOut:1.253,style:'flat',base:.371,
 stepWidth:3.713,over:1.13,col:0x676562,solidBack:true,cottage:true,
 paint:false,wood:0x80482a,wall:0xe7e2d4
}
const gallery={w:2.684,h:3.254,railings:false,closed:true,lanterns:true}
function northCourt(w){
 const x=895.053,entrance=872.464
 const east=914.816,west=876.809
 w.hall(x,654.26,{w:18.927,d:7.422,h:4.514,bays:5,label:'曲院風荷',col:GREY,
   style:'juan',inside:'tea',wood:0x873d25,lanterns:true,base:.539,stepOut:1.712,over:1.328,
   endWall:true,baseColor:Fieldstone,brackets:true,porch:1.157})
 w.hall(west,656.302,chamber)
 w.hall(east,655.337,{...chamber,d:6.052,w:11.249,paint:true,h:3.935,wood:0x6e3523})
 w.gallery(881.923,657.047,885.414,657.047,gallery)
 w.gallery(904.793,656.746,909.411,656.746,gallery)
 piercedWall(w,[860.136,657.516],[871.669,657.516],{gate:867-860.136,seed:1})
 // The west wing follows the water rather than the axes of the gate.
 w.hall(846.167,666.632,{...chamber,w:9.127,d:4.824,wood:0x632a19,h:3.568},PI/2)
 piercedWall(w,[851.38,652.551],[845.814,656.096],{seed:2,h:3.074})
 piercedWall(w,[845.814,656.096],[845.814,662.213],{seed:5,h:3.074})
 piercedWall(w,[845.949,671.121],[850.807,677.76],{seed:1,spacing:3.027})
 w.hall(860.961,677.76,{...chamber,w:10.974,h:3.766,d:4.92,style:'juan',over:.989},PI)
 piercedWall(w,[850.733,677.76],[855.924,677.76],{seed:4,n:1})
 fence(w,[[866.271,677.76],[867.713,677.76]])
 w.hall(entrance,677.76,{
   w:9.854,d:4.151,h:3.991,bays:3,style:'flat',wood:0x822d1d,
   stepOut:1.28,over:1.13,base:.281,stepWidth:3.98,baseColor:Fieldstone,
   gate:true,col:GREY,lanterns:true,
 })
 w.gallery(882.571,676.164,877.311,677.856,{...gallery,h:3.157})
 w.hall(887.607,675.584,{...chamber,w:10.698,d:4.983,cottage:false,paint:true},PI)
 piercedWall(w,[892.738,676.947],[908.792,676.947],{seed:4,gate:6.989,h:2.992})
 w.hall(east,675.443,{...chamber,w:12.786,d:5.329,bays:5,style:'juan',lanterns:true},PI)
 // The eastern gallery overlooks a small planted court. Its posts and
 // the opening between the two projecting rooms are all passable.
 w.gallery(920.234,656.397,923.174,659.466,gallery)
 w.gallery(923.174,659.466,923.174,670.591,gallery)
 w.gallery(923.174,670.591,920.522,673.729,gallery)
 const street=666.423
 w.path(3.273,[entrance,684.018],[entrance,street])
 w.path(2.361,[846.167,street],[855.687,street],[867,street],[entrance,street],
   [west,street],[887.607,street],[x,street],[899.727,street],[east,street],[923,street])
 w.path(3.15,[x,659.112],[x,street])
 w.path(2.513,[855.687,661.17],[855.687,street])
 w.path(2.384,[860.961,street],[860.961,674])
 w.path(2.386,[west,660.351],[west,street])
 w.path(2.346,[887.607,street],[887.607,672.214])
 w.path(2.496,[east,659],[east,street],[east,672.381])
 w.path(2.248,[899.727,street],[899.727,682.864],[892.616,684.786],[881.471,684.543],[entrance,683.667])
 for(let s of [-1,1]){
    jardiniere(w,x+s*3.824,658.211,'flowers',Y+.539,1.136)
    jardiniere(w,entrance+s*2.893,680.027,'shrub',Y+.281,.791)
    jardiniere(w,855.687+s*2.861,660.444,'flowers',Y,.929)
    w.tree(x+s*7.815,661.832,s>0?'blossom':'pine',s>0?6.381:9.442)
 }
 cluster(w,850.739,660.723,2.379,'shrub')
 cluster(w,861.982,663.798,2.91,'bamboo',.906)
 cluster(w,882.636,669.731,2.481,'blossom',-1.354)
 cluster(w,904.576,673.502,2.607,'bamboo',-.567)
 cluster(w,919.863,661.919,2.637,'shrub',1.271)
 cluster(w,878.619,682.036,1.921,'shrub',-.424)
 w.tree(853.778,671.082,'blossom',6.407)
 w.tree(866.562,672.306,'elm',8.29)
 w.tree(870.437,661.823,'blossom',5.267)
 grove(w,891.913,670.264,1.729,.816,'bamboo',5,5.553)
 grove(w,910.084,662.898,1.596,.744,'bamboo',5,5.897)
 w.tree(912.173,683.696,'willow',12.323)
 w.tree(906.091,681.482,'blossom',7.091)
 w.tree(862.883,682.576,'blossom',6.497)
 grove(w,840.594,674.379,4.772,6.688,'pine',5,9.463)
}

function banks(w){
 for(const [x,z,kind,h] of [
  [838.17,713.147,'blossom',7.126],[824.517,722.614,'elm',11.721],
  [835.677,735.58,'willow',9.176],[825.174,752.92,'blossom',5.521],
  [835.259,774.963,'willow',9.879],[826.738,785.821,'pine',11.151],
  [836.748,799.214,'blossom',6.918],[837.13,804.622,'willow',11.828],
  [827.736,811.711,'blossom',7.286],[937.265,815.711,'willow',11.689],
  [946.438,767.147,'pine',9.334],[937.693,759.545,'blossom',7.129],
  [935.414,743.32,'willow',12.472],[942.312,728.77,'elm',11.88],
  [932.829,723.652,'blossom',6.177],[926.331,715.853,'willow',10.288],
  [901.356,710.877,'blossom',6.613],[910.811,705.21,'pine',11.446],
 ])w.tree(x,z,kind,h)
 w.lotus(847.257,749.084,6.618,12.436,113)
 w.lotus(861.413,716.558,8.198,3.232,91)
 w.lotus(919.187,720.235,6.291,5.289,82)
}
