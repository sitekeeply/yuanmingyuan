import {PI} from './math.js'
import {ground as Y} from './world.js'
import {lotusGate} from './lotusGates.js'
import {rainbow} from './rainbow.js'

// The embankments carry the approaches. The stone bridge itself runs
// for 80 m. Its crest is clear of the water even from the boat cabin.
export function lotusSpan(w) {
  w.bridge(848,829,928,829,6.52,7.36,9,false,Y,true,'lotus')
  w.reserve(888,829,89,13)
  for(let s of [-1,1]){
    const x=888+s*49
    w.flat(888+s*53.34,829,23.64,22.58,Y,0,false)
    w.flat(x,829,10.807,14.947,Y,0,true)
    w.path(5.688,[888+s*40,829],[888+s*(s<0?65:62),829])
    w.platform(888+s*41.572,829,3.25,8.127,Y+.013,-.691,0,0xb4b2a1)
    lotusGate(w,x,829,Y,s>0?'玉蝀':'金鰲')
    for(let side of [-1,1]){
      w.tree(x-3.077,829+side*9.513,'pine',10.43+.82*side-.354*s)
      w.tree(x+3.124,829+side*9.614,'pine',11.63-.858*side+.48*s)
    }
  }
  rainbow(w,954.33,829,Y)
  w.flat(967,829,12.72,16.37,Y,0,false)
  w.path(3.137,[960.51,829],[967.87,829],[971.35,836.167],[970.784,848.15])
  w.tree(965.73,822.47,'willow',10.504)
  w.tree(967.15,835.77,'blossom',5.916)
  w.tree(963.114,837.23,'shrub',2.179)
}
