// Jiexiu Shanfang, the early west-facing terrace. The north and south
// wings enclose it on three sides. The stair position is an inference
// from the gap in the balustrade in the Forty Views.
import {stairs,SILL} from './masonry.js'
import {PI,sin,cos,tint} from './math.js'
import {pillar,plaque,lamp} from './buildings.js'
import {overhead,shutters} from './joinery.js'
import {railingLine,redGallery} from './waterGallery.js'
import {jardiniere} from './plantings.js'
import * as S from './surfaces.js'

const X=1495,Z=639.4,base=1.829,top=6.112,Y=1.48
const red=0x803325,pine=0x26534b,plaster=0xe6dfcc,oxide=0x672217
const trim=0x48372f,pearl=0xffeed1,wash=0x929187
const signs=[-1,1],spacing=3.762,A=spacing*2.5,B=3.276
const length=7.691,lip=635.839,foot=lip+length,axis=1502.183
const landing=lip-1.171
const ledge=B+.381

function lodge(g){
  const height=top-base
  g.box(0,height-.252,0,2*A+.54,.481,B*2+.48,plaster,S.Stucco)
  g.box(0,height-.172,0,2*A+.697,.133,B*2+.664,trim,S.Wood)
  g.box(0,height-.111,0,2*A+.806,.081,B*2+.776,wash,S.Stone)
  g.box(0,height-.043,0,2*A+.727,.083,B*2+.759,0xc4bcb2,S.Floor)
  g.box(0,height-.538,0,2*A+.61,.128,B*2+.643,pine,S.Coating)
  if(!g.far)overhead(g,2*A,2*B,height-.178,10,false)
  for(const s of signs){
    g.at(0,0,0,s<0?PI:0,()=>{
      // A deep verandah surrounds two enclosed bays either side of the hall.
      for(let i=-2;i<=3;i++){
        const x=(i-.5)*spacing
        pillar(g,x,B,height-.424,.153,red)
        if(i===3)continue
        const u=i*spacing
        g.box(u,height-.672,B,spacing,.203,.237,pearl,S.GardenBeam)
        g.box(u,height-.849,B,spacing,.161,.198,pine,S.Coating)
        if(g.far){
          if(i)g.box(u,1.74,B-1.165,spacing,3.46,.109,red,S.Window)
          continue
        }
        g.box(u,height-.881,B,spacing,.033,.237,0xc79c52,S.Bronze)
        for(let a of signs){
          const t=a*spacing*.5
          g.rod([u+t-a*.04,height-1.31,B],[u+t-.708*a,height-.838,B],
            .079,.063,red,8,S.Coating)
          g.box(u+t,height-1.387,B,.337,.135,.343,pine,S.Coating)
          g.box(u+t,height-1.416,B,.34,.021,.346,0xc8a356,S.Bronze)
        }
        if(i===0)continue
        const z=B-1.156
        const width=spacing-.217
        g.box(u,1.83,z,spacing,3.66,.19,plaster,S.Stucco)
        g.box(u,.477,z+.085,width,.95,.118,pine,S.Wood)
        g.box(u,.972,z+.106,width,.101,.209,red,S.Wood)
        g.box(u,3.086,z+.105,width,.253,.119,red,S.Coating)
        g.box(u,1.997,z+.135,width,2.017,.049,0xa45a40,S.Window)
        for(let sign of signs)g.box(u+sign*.5*width,1.793,z+.133,.158,3.586,.164,red,S.Coating)
        if(g.near)shutters(g,u,1.018,z+.159,width,1.92,false,true,6,true)
        g.box(u,.113,z+.057,spacing,.217,.227,wash,S.Stone)
      }
      for(let x of [spacing*.5,A]){
        g.box(x,1.858,0,.251,3.716,2*(B-1.16),plaster,S.Stucco)
        g.box(x,.278,0,.284,.556,2*(B-1.16),0x66635e,S.Brick)
        for(let t of signs)pillar(g,x,t*(B-1.16),height-.457,.149,red)
      }
      for(let t of signs){
        g.at(A,0,B*(t+1)*.5-.088,PI/2,()=>redGallery(g,B-.176,1.923,true,false,false))
        if(!g.far){
          g.box(A,height-.756,t*B*.5,.226,.312,B,pearl,S.GardenBeam)
          if(t===1)pillar(g,A,0,height-.504,.147,pine)
        }
      }
      if(s>0&&!g.far){
        plaque(g,'接秀山房',0,height-.824,B+.191,2.721,true)
        for(let t of signs)lamp(g,spacing*t,height-.998,B-.111,.303)
      }
    })
    for(let i=-1;i<=1;i++)g.box(i*spacing*.5,3.477,B*s,.12,.21,.252,oxide,S.Coating)
  }
}

// Stone stair outside the wing, with red timber rails carried over the
// landing. The original guard wall runs continuously down to the court.
const shoulder=1.316,opening=1.153,arch=.897,centre=2.987
// The small passage beneath the stair is an inferred link to the yard.
// The lower and upper walk surfaces share the same space in plan.
function vault(g,rise){
  const run=z=>rise*(1-z/length)
  const half=1.1245
  const edge=.121
  const n=g.far?10:g.near?63:21
  const cut=(t,r=0)=>[shoulder+(arch+r)*sin(t),centre-(opening+r)*cos(t)]
  const section=(s,u,v)=>{
    const first=g.count
    for(const [y,z] of [u,v,[run(v[1]),v[1]],[run(u[1]),u[1]]]){
      g.v(s*half,y,z,s,0,0,0xaea999,S.Brick,z*.245,-y*.381,.918)
    }
    if(s===1)g.quad(first,first+3,first+2,first+1)
    else g.quad(first,first+1,first+2,first+3)
  }
  const springA=centre-opening,springB=centre+opening
  for(const s of signs){
    section(s,[-.038,0],[-.038,springA])
    section(s,[-.038,springB],[-.038,length])
    for(let j=0;j<n;j++)section(s,cut(PI*j/n),cut(PI*(j+1)/n))
    const off=centre+s*opening
    g.box(0,shoulder/2,off+s*edge*.5,half*2+.104,shoulder+.031,edge,wash,S.Stone)
    g.box(0,.123,off+s*.099,half*2+.141,.278,.258,0x77746d,S.Stone)
    g.box(0,shoulder-.032,off+s*.078,half*2+.161,.09,.189,trim,S.Stone)
    g.box(0,shoulder-.114,off+s*.091,half*2+.1,.071,.201,wash,S.Stone)
  }
  for(let j=0;j<n;j++){
    const a=j*PI/n,b=(j+1)*PI/n,v=.5*(a+b)
    const A=cut(a),B=cut(b)
    const shade=.51+.168*cos(v*2)
    g.face([-half,...A],[-half,...B],[half,...B],[half,...A],
      0xbebcb4,S.Blocks,.074,.92,shade,[0,-sin(v),cos(v)])
    for(const s of signs){
      const x=s*(half+.037),back=s*half
      const m=j/(n/21)|0
      const col=tint(wash,.943+sin(m*12.11)*.063)
      const outer=edge+(m===10?.044:0)
      const C=cut(b,outer),D=cut(a,outer)
      g.face([x,...A],[x,...B],[x,...C],[x,...D],col,S.Stone,.1,.139,.95,[s,0,0])
      g.face([back,...A],[x,...A],[x,...B],[back,...B],col,S.Stone,.061,.17,.789)
      g.face([back,...C],[x,...C],[x,...D],[back,...D],col,S.Stone,.061,.17)
      if(g.near&&j%3===0){
        g.rod([x,...A],[x,...D],.003,.004,0x625952,5,S.Stone)
      }
    }
  }
}
function stair(g) {
  const rise=top-Y,n=26
  stairs(g,2.249,rise,0,length,false,n,SILL,true)
  vault(g,rise)
  const l=length/n,dy=rise/n
  for(const s of signs){
    const x=1.14*s
    const down=(t,offset=0)=>[x,rise*(1-t)+offset,t*length]
    const p=down(0,-.041),q=down(1,-.041)
    g.rod(p,q,.142,.145,wash,8,S.Stone)
    if(g.far)continue
    for(let i=0;i<=n;i++){
      const t=i/n
      const [x,y,z]=down(t,.025)
      if(i%2===0)g.box(x,y+.448,z,.116,.996,.123,i%4?red:oxide,S.Coating)
      if(i%4===0||i===n){
        g.box(x,y+.907,z,.161,.109,.161,pine,S.Coating)
        g.orb(x,y+1,z,.069,.081,.069,red,S.Coating,11,6)
      }
      if(!g.near||i===n)continue
      g.box(x,y+.015,z+.5*l,.199,.08,l+.013,0xaaa296,S.Stone)
      g.box(x,y-.5*dy,z+l-.036,.201,dy+.077,.081,0x8a8479,S.Stone)
      g.rod(down((i+.2)/n,.221),down((i+.8)/n,.523),.022,.022,pine,6,S.Coating)
      g.rod(down((i+.2)/n,.522),down((i+.8)/n,.22),.022,.022,pine,6,S.Coating)
    }
    for(const h of [.187,.594,.798])g.rod(down(0,h),down(1,h),.053,.053,red,9,S.Coating)
  }
}

export function eastBalcony(w){
  const W=2*(A+.415),D=2*(B+.576)
  w.platform(X,Z,D,W,base)
  w.draw(X,base,Z,-PI/2,lodge)
  w.roofs.push({x:X,z:Z,w:D,d:W,a:0,col:0xa19a90,y:base,lit:.159})
  const parts=w.localParts(X,Z,-PI/2,base-.13,top-base-.51)
  for(let s of signs){
    parts(s*spacing*1.5,0,2*spacing+.13,(B-1.05)*2)
    parts(A*s,0,.282,B*2)
    for(let i=-2;i<=3;i++)parts((i-.5)*spacing,s*B,.319,.319,0,true)
    w.steps(X+s*D/2,Z,3.317,base,Y,.84,PI*.5*s,false,2)
  }
  const N=Z-A-.198,S=Z+A+.198,E=X+ledge-.094,W0=X-ledge+.08
  w.walk(X,Z,2*ledge,2*A+.593,top,0,true)
  const edge=axis+1.237
  w.platform((edge+E)/2,landing,edge-E,2.341,top,Y-.316,0,0xaaa394)
  w.block((edge+E)/2,landing,edge-E,2.341,Y-.025,top-Y-.133)
  const inner=axis-1.14,outer=axis+1.14
  const a=landing-1.024
  const rail=(x,z,u,v,seat=false)=>railingLine(w,x,z,u,v,top,1.96,seat,true,false)
  rail(W0,N,E,N)
  rail(E,N,E,a)
  rail(E,a,outer,a)
  rail(outer,a,outer,lip)
  rail(inner,lip,E,lip)
  rail(E,lip,E,S)
  rail(E,S,W0,S)
  // The bench looks out over Fuhai along the west side.
  rail(W0,S,W0,N,true)
  w.walk(axis,(lip+foot)*.5,2.249,length,t=>top-(top-Y)*t,0,true)
  w.draw(axis,Y,lip,0,stair)
  // The narrow gap along the balustrade has no separate walkable strip.
  const c=lip+centre,left=c-opening,right=c+opening
  for(let s of signs){
    const sides=w.localParts(axis,0,0,Y-.2,top-Y+1.29)
    sides(1.14*s,(lip+left)*.5,.287,left-lip)
    sides(1.14*s,(foot+right)*.5,.287,foot-right-.117)
    w.localParts(axis,c,0,Y+1.534,top-Y)(1.14*s,0,.27,opening*2)
  }
  for(let s of signs){
    jardiniere(w,X+s*1.996,Z-8.154,s===1?'shrub':'pine',top,.819)
    jardiniere(w,X+s*1.91,Z+8.103,s===1?'pine':'shrub',top,.817)
  }
}
