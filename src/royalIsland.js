// Jiuzhou Qingyan before the nineteenth-century realignment. The front
// lake is south (increasing z). The plan is scaled from the central
// sequence. The two outer shorelines are fitted to the navigable lakes.
import {PI} from './math.js'
import {ground as Y} from './world.js'
import {grandRooms} from './grandRooms.js'
import {privateHall} from './privateHall.js'
import {imperialWest} from './imperialWest.js'
import {springApartments} from './springApartments.js'
import {rockery,grove} from './gardens.js'
import {jardiniere,cluster} from './plantings.js'
import {piercedWall,fence} from './gardenWindows.js'
const pair=[-1,1],X=600
const pathHeight=Y+.099
function corridor(w,s){
 const p=x=>X+s*x
 const hall=(x,a,b,width=2.789)=>w.gallery(p(x),a,p(x),b,{w:width,h:3.347,railings:false},pathHeight)
 // The two courts differ in width. Small flights link the walk along
 // the outside wall to the raised veranda of each main hall.
 hall(15.023,959.092,992.551)
 hall(19.011,919.137,954.166,2.619)
 w.steps(p(12.521),991,2.717,Y+.704,pathHeight,1.904,s*PI/2)
 w.steps(p(15.023),959.005,2.519,Y+.904,pathHeight,2.071)
 w.steps(p(16.601),952,2.632,Y+.904,pathHeight,2.089,s*PI/2)
 w.steps(p(16.331),923.7,2.732,Y+.884,pathHeight,2.221,s*PI/2)
 w.path(2.64,[p(13.611),990.12],[p(15.024),994.64],[p(15.123),1003.227])
 w.path(2.562,[p(18.46),953.121],[p(17.447),961.37],[p(15.168),963.089])
 // Lateral access from the cross walk into both the western and eastern courts.
 for(let z of [965.406,977.609]){
   w.hall(p(21.799),z,{w:8.867,d:5.221,bays:3,deep:1,style:'juan',h:3.477,
     base:.348,stepWidth:2.482,stepOut:1.462,solidBack:true,plain:z<970},-s*PI/2)
   w.path(2.118,[p(12.27),z],[p(20.853),z])
 }
 pierce(w,s,26.573,958.38,987.58,971.449)
 pierce(w,s,23.368,916.27,958.38,939.336)
 fence(w,[[p(11.817),994.118],[p(26.573),994.118],[p(26.573),987.58]])
 fence(w,[[p(23.368),958.38],[p(26.573),958.38],[p(26.573),944.52]])
 w.hall(p(27.018),927.71,{w:12.314,d:5.354,h:3.891,bays:3,stepOut:1.331,style:'juan',
    base:.29,solidBack:true},-s*PI/2)
 w.path(2.496,[p(23.215),940.337],[p(21.812),935.441],[p(21.987),924.153])
 w.path(2.412,[p(19.159),930.831],[p(18.544),913.369],[p(13.386),906.41],[p(5.227),905.76])
 w.path(2.382,[p(12.126),971.488],[p(12.06),961.387])
 w.path(2.314,[p(12.126),971.488],[p(12.426),983.318],[p(6.67),984.019],[X,983.627])
 w.gallery(p(16.42),989.171,p(26.561),989.171,{w:2.571,h:3.094,railings:false},pathHeight)
 w.tree(p(22.452),985.88,'pine',s>0?11.61:13.782)
 w.tree(p(20.663),998.881,'blossom',s>0?7.93:9.642)
 cluster(w,p(17.722),999.023,s>0?2.841:3.428,null,s*.942)
}
function pierce(w,s,x,z,b,door){
 const X=600+s*x
 piercedWall(w,[X,z],[X,b],{gate:door-z,spacing:4.56,seed:s===1?3:4,h:3.082})
}
function plant(w,s){
 const p=x=>X+s*x
 // Four planted stone islands and a cruciform walk from the early plan.
 // The front lake can still be seen from the threshold in the middle.
 w.tree(p(8.139),977.463,s===1?'pine':'elm',s===1?12.831:14.193)
 w.tree(p(7.852),966.201,'blossom',s>0?8.202:7.588)
 cluster(w,p(6.654),979.318,s>0?2.911:3.297,null,s*.246)
 cluster(w,p(8.953),967.861,s>0?2.739:2.127,null,1.896*s)
 rockery(w,p(8.717),976.155,1.911,2.304,1.631)
 grove(w,p(6.994),965.332,1.139,1.726,'shrub',6,1.481)
 w.tree(p(12.236),936.299,s>0?'pine':'elm',s>0?14.525:13.737)
 w.tree(p(11.028),941.617,'blossom',s>0?6.351:5.766)
 w.tree(p(15.874),915.673,'pine',13.669)
 cluster(w,p(10.853),935.914,s>0?2.711:3.365,null,1.415*s)
 grove(w,p(16.876),940.483,1.273,2.817,'bamboo',9,6.972)
 w.tree(p(21.739),913.18,'elm',16.373)
 w.tree(p(26.897),905.971,'willow',13.62)
 w.tree(p(10.616),905.18,'blossom',s===1?7.978:6.144)
 rockery(w,p(7.957),902.876,3.632,2.971,2.654)
 w.tree(p(28.97),1007.39,'willow',10.48)
 w.hill(p(43),1005,23,14,4.99)
 // Frame the rocky front of the gate hall with older trunks in the back.
 rockery(w,p(12.571),1003.179,1.813,3.748,2.361)
 w.tree(p(13.476),1001.633,'pine',s===1?11.001:13.293)
 grove(w,p(10.883),1004.182,1.314,2.616,'shrub',7,1.572)
 jardiniere(w,p(4.795),930.864,'flowers',Y,.864)
}
export function royalIsland(w){
 w.flat(X,956,199.1,93.8,Y,0,false)
 w.flat(X,905.924,58.186,17.288,Y,0,false)
 grandRooms(w)
 privateHall(w)
 for(let [z,a,b] of [[991,26.346,14.819],[952,34.709,15.286],[923.7,34.122,13.716]])w.flat(X,z,a,b)
 w.path(5.181,[X,894],[X,916])
 w.path(4.396,[X,928.142],[X,945.877])
 w.path(5.011,[X,958.147],[X,985.893])
 w.path(3.364,[568.714,971.49],[627.505,971.49])
 w.path(2.846,[571.957,939.336],[629.143,939.336])
 w.path(6.327,[X,996.811],[X,1013.61])
 for(const s of pair){
    corridor(w,s)
    plant(w,s)
 }
 imperialWest(w)
 springApartments(w)
}
