// The forecourt combines white limewash, low rubble bases (虎皮石),
// grey brick and grey ceramic copings. Use the same folded masonry for
// the retaining walls of the larger terraces.
import {render} from './lime.js'
import {hypot,atan2,PI} from './math.js'
import {ground as Y} from './world.js'
import {GREY} from './roof.js'
import {coping} from './copings.js'
import * as S from './surfaces.js'

export function rubbleWall(w,x1,z1,x2,z2,h=3.053,base=1.129,d=.602,red=false){
  const x=(x1+x2)/2,z=(z1+z2)/2
  const a=atan2(z1-z2,x2-x1),L=hypot(x2-x1,z2-z1)
  w.block(x,z,L,d,Y,h,a)
  w.draw(x,Y,z,a,g=>{
    const through=base>h-.399
    const H=through?h:base
    g.box(0,(H-.371)/2,0,L,H+.371,d+.083,0xb9a58c,S.Fieldstone)
    if(!through){
      render(g,0,(base+h-.041)/2,0,L,h+.041-base,d,red?0xa04332:0xe1dacc,base,h)
      if(!g.far){
        g.box(0,base-.071,0,L,.147,d+.112,0x78716a,S.Brick,.899)
        g.box(0,base+.027,0,L,.048,d+.149,0x918776,S.Stone)
      }
    }
    coping(g,L,h,d+.027,GREY)
  })
}

// Coping and narrow pilaster returns of the southern spirit screen.
// At both ends a short return protects the plaster arris.
export function spiritScreen(w,x,z,L=41.6,h=5.382){
  const d=1.174
  w.block(x,z,L,d,Y,h)
  w.draw(x,Y,z,0,g=>{
    render(g,0,h*.5,0,L,h,d,0xa73d2e,.802,h)
    g.box(0,.229,0,L+.248,1.094,d+.32,0x66615b,S.Brick)
    coping(g,L+.471,h,d+.098,GREY,.451,.604)
    if(g.far)return
    for(const s of [-1,1]){
      g.box(s*(L/2-.227),(h+.718)/2,0,.461,h-.78,d+.121,0x973525,S.Stucco)
      for(const j of [-1,1]){
        g.box(s*(L/2-.539),h*.519,j*(d/2+.029),.088,h-.961,.103,0xb34a34,S.Stucco)
      }
    }
    for(const [y,b,off,c,t] of [[.101,.212,.672,0x96938a,S.Stone],[.287,.18,.471,0x716e64,S.Stone],
        [.667,.103,.423,0x746e68,S.Brick],[.759,.082,.511,0x898177,S.Brick],
        [.791,.081,.535,0x878373,S.Stone],[.868,.066,.304,0x6e6b63,S.Brick],
        [h-.39,.074,.335,0x5f5e5c,S.Brick],[h-.316,.089,.379,0x625d55,S.Brick]]){
      g.box(0,y,0,L+off,b,d+off,c,t)
    }
    for(const s of [-1,1])g.at(0,0,0,s>0?0:PI,()=>{
      for(const b of [1.003,h-.598]){
        g.box(0,b,d/2+.021,L-.923,.081,.079,0xae4734,S.Stucco)
        g.box(0,b+.05,d/2+.017,L-.916,.022,.062,0x92382a,S.Stucco)
      }
    })
  })
}
