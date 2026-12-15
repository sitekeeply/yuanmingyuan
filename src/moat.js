// Narrow watercourses on the south, east and west of the maze.
import {X,W,N,S,Z} from './labyrinth.js'
import {PI,abs,round,mix,hypot,atan2,cos,sin} from './math.js'
import * as mat from './surfaces.js'
import {ground as G} from './world.js'
import {gallery,vessel} from './orders.js'
import {white,bone} from './mouldings.js'
function edge(w,x,z,u,v) {
  const L=hypot(u-x,v-z)
  const count=Math.ceil(L/23)
  for(let i=0;i<count;i++){
    const t=(i+.5)/count,l=L/count
    w.draw(mix(x,u,t),G,mix(z,v,t),atan2(z-v,u-x),g=>{
      g.box(0,-1.047,0,l+.02,2.037,1.172,0xb9ad95,mat.Blocks)
      g.box(0,-.086,0,l+.031,.195,1.391,0xb2a88e,mat.Stone)
      if(g.near){
        let M=round(l/1.293)
        for(let j=0;j<M;j++){
          const k=(j+.5)/M
          g.box((k-.5)*l,.024,0,l/M-.012,.093,1.407,j%2?0xb4aa98:0xada593,mat.Stone)
        }
      }
    })
  }
}
export function mazeIslet(w){
  w.path(4.593,[X,S+11.653],[X,132],[X,138.29])
  w.flat(X,120,6.091,3.474)
  w.flat(X,132,14.78,6.36)
  w.platform(X,119.744,5.83,2.7,G+.023,-.277)
  w.platform(X,130.411,6.174,3.21,G+.024,-.161)
  w.rectPools.push({x:X,z:125,w:74,d:8})
  w.bridge(X,119.916,X,130.116,4.857,.496,1)
  for(let s of [-1,1]){
    w.tree(X+42.74*s,96.74,'cypress',8)
    w.tree(X+41.24*s,61.33,'cypress',8)
    w.tree(X+41.24*s,40.27,'elm',11.237)
    w.rectPools.push({x:X+34*s,z:75,w:6,d:92})
    w.flat(X+s*39.57,78.117,4.043,108.291,G,0,false)
    w.flat(X+s*30.032,78.117,1.84,107.129,G,0,false)
    w.flat(X+s*40.637,Z,6.759,5.273)
    w.flat(X+s*30.128,Z,2.921,5.022)
    w.bridge(X+s*30.117,Z,X+s*38.119,Z,3.813,.395,1,true)
    w.platform(X+s*29.784,Z,2.255,4.326,G+.022,-.141)
    w.platform(X+s*38.621,Z,3.311,4.319,G+.023,-.168)
    // The last half-metre of bank lies inside a coarse terrain triangle.
    // Extend the solid granite edge all the way to the threshold.
    w.walk(X+s*30.073,(S+N)/2,2.022,S-N,G)
    w.walk(X+s*38.309,(S+N)/2,2.177,S-N,G)
    edge(w,X+s*37.938,29.011,X+s*37.938,129.055)

    w.path(3.367,[X+s*38.43,28],[X+s*39.211,68],[X+s*39.211,103],[X+s*40,126.079])
    edge(w,X+s*30.984,28.978,X+s*30.984,120.968)
    edge(w,X+s*36.979,29.011,X+s*36.979,129.055)
    edge(w,X+s*31.183,29.001,X+s*37.114,29.001)
    edge(w,X+s*30.964,121.01,X+s*2.35,121.01)
    edge(w,X+s*36.89,129.062,X+s*2.326,129.062)
  }
}
