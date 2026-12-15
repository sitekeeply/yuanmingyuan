// Louyue Kaiyun and the more private court behind the line of rocks.
// Gu Xi Chang Chen and the Forty Views show the buildings at different
// scales. Retain the order of the garden spaces along their shared axis.
import {PI} from './math.js'
import {ground as Y} from './world.js'
import {woodHall} from './woodHall.js'
import {piercedWall,fence} from './gardenWindows.js'
import {upperRoom} from './upperRoom.js'
import {rockery,grove} from './gardens.js'
import {jardiniere,cluster} from './plantings.js'
import {tablet} from './inscriptions.js'
import {GREY} from './roof.js'

const X=755,pair=[-1,1]
export function peonyTerrace(w){
  w.flat(X,950,62.61,56.34,Y,0,false)
  w.flat(X,906,61.14,42,Y,0,false)
  w.flat(X,892,39.11,13.17,Y,0,false)
  woodHall(w,X,935,Y)
  w.path(3.117,[X,983.94],[X,966])
  w.path(3.256,[X,966],[X,943.26])
  w.path(3.11,[X,983.94],[780.82,977.436],[790,971.086],[790,922])
  w.bridge(790,922,785,866,4.6,1.91,3)
  w.path(2.47,[X,966],[770,967.72],[781.27,965.42],[790,964.11])
  w.path(1.983,[790,922],[782.61,923.5],[775.34,926.64],[773,931.36])
  for(let s of pair){
    // Narrow secondary paths round the edge of the peony beds.
    const p=x=>X+s*x
    w.path(2.034,[p(8.81),935],[p(12.22),935],[p(15.42),934.21],[p(18.36),931.76],
      [p(20.51),928.177],[p(19.34),924.38],[p(14.731),921.34],[p(14.731),919])
    w.path(1.79,[p(14.31),935],[p(16.37),938.61],[p(17.68),944.344],
      [p(18.67),950.038],[p(20.82),955.146],[p(19.74),961.446],[p(17.87),967.53])
    w.path(2.062,[p(14.731),921.34],[p(10.068),924.22],[p(5.913),925.61],[X,925.48])
    w.tree(p(12.512),966.07,'pine',s>0?12.16:9.452)
    w.tree(p(23.519),956.361,'elm',s>0?14.22:12.313)
    w.tree(p(26.731),946.567,'blossom',8.78)
    w.tree(p(24.622),929.156,'pine',13.77)
    w.tree(p(15.249),927.912,'pine',12.88)
    w.tree(p(8.163),922.06,'pine',s>0?13.92:14.31)
    rockery(w,p(23.61),937.349,3.862,4.694,3.42)
    grove(w,p(22.661),945.28,2.162,3.321,'bamboo',12,7.63)
    grove(w,p(6.038),921.81,3.418,1.068,'shrub',5,2.642)
    cluster(w,p(11.683),942.72,s>0?3.826:3.271,'bamboo',s*.38)
    cluster(w,p(24.52),949.567,s>0?2.66:3.02,'shrub',s*1.453)
    for(let m of [4.028,10.211])w.tree(p(m),976.44-s*.6,'willow',s===1?11.962:9.461)
  }
  w.path(2.32,[X,926.22],[X,925.48])
  rockery(w,X+2.84,921.616,5.351,1.834,4.111)
  cluster(w,X-3.668,922.139,3.581,null,-.37)
  w.tree(X-.504,921.213,'pine',15.432)
  w.hill(718.132,911.32,11.736,17.12,5.763)
  w.hill(792.71,901.114,12.411,17.111,6.263)
  innerCourt(w)
}
function innerCourt(w){
  const hz=893.828,z=918.213
  const aY=Y+.636
  const west=732.203,east=777.797,wingZ=908.474
  const b=3.819,side=3.563
  // Central five bays and an attached three-bay porch. All steps land
  // on a single continuous floor.
  w.hall(X,hz,{w:5*b,d:7.724,bays:5,noStep:true,base:.636,style:'juan',h:4.73,
    inside:'study',rise:3.816,wood:0x973629,stepOut:1.476})
  w.hall(X,hz+6.453,{w:3*b,d:5.197,base:.636,open:true,bays:3,h:4.427,style:'juan',porch:0,
    label:'御蘭芬',stepOut:1.489,stepWidth:4.042,over:1.068,lanterns:true})
  w.path(3.51,[X,903],[X,912.312])
  for(let s of pair){
    const p=x=>X+s*x
    fence(w,[[p(29.581),z],[p(29.581),887.453],[p(19.137),887.453],[p(18.026),888.761],[p(10.412),888.761]])
    piercedWall(w,[X,z],[p(29.581),z],{gate:14.731,spacing:4.421,seed:s>0?2:1})
    w.path(2.416,[p(14.731),919],[p(14.731),915.618],[p(10.972),912.312],[X,912.312])
    w.path(2.236,[p(18.2),wingZ],[p(13.498),wingZ],[p(9.38),906.66],[p(4.34),906.66],[X,906.66])
    w.path(1.915,[p(12.497),912.55],[p(13.498),wingZ],[p(14.803),901.74])
    // Recessed rooms flanking the dais, slightly lower than the main hall.
    w.hall(p(14.777),hz+.103,{w:8.549,d:7.041,bays:3,h:3.678,base:.497,stepOut:1.165,style:'flat',
       stepWidth:2.746,label:s<0?'養素書屋':null,inside:s<0?'study':null,porch:.96})
    w.gallery(p(18.991),894.39,p(22.636),894.39,{w:2.237,h:3.287,railings:false})
    w.gallery(p(22.636),894.39,p(22.636),900.67,{w:2.239,h:3.287,railings:false})
    jardiniere(w,p(4.903),hz+8.51,'pine',aY,.75)
    cluster(w,p(9.274),903.457,s>0?2.718:2.712,s===1?'shrub':null,s*.457)
    w.tree(p(11.693),901.413,'blossom',8.517+s*.66)
    w.tree(p(6.237),910.088,'shrub',1.85)
    w.tree(p(8.819),915.683,s>0?'blossom':'pine',s>0?7.192:9.564)
    grove(w,p(4.484),915.589,2.716,.918,'shrub',5,2.142)
  }
  w.hall(west,wingZ,{bays:5,w:side*5,d:7.09,style:'juan',label:'虛明室',inside:'study',h:4.074,stepOut:1.37},PI/2)
  upperRoom(w,east,wingZ,{bays:5,bay:3.411,d:8.238,rise:3.987,h:3.871,label:'棲雲樓',style:'juan',
     balcony:.94,trim:GREY,base:.489,over:1.127},-PI/2)
  cluster(w,X+.031,915.323,2.791,null,.38)
  // A roof glimpsed above the back wall beyond the west gallery.
  const px=719.577,pz=890.849
  w.flat(px,pz,8.214,8.701,Y,0,false)
  w.flat(721.462,906.233,5.878,27.58,Y,.098,false)
  w.pavilion(px,pz,{n:6,h:3.738,r:3.08,lanterns:true})
  w.draw(px,Y,pz,0,g=>tablet(g,'永春亭',0,2.89,2.929,1.59))
  w.path(1.919,[725.715,922.421],[722.376,916.381],[720.078,901.94],[px,897.512],[px,pz])
  w.path(1.936,[725.715,922.421],[732.72,924.227],[735.66,924.38])
}
