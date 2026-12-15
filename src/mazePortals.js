import {PI,TAU,abs,sin,cos} from './math.js'
import * as S from './surfaces.js'
import {stoneCourse,relief} from './reliefs.js'
import {white,bone,curve,profile,slab,volute} from './mouldings.js'
import {pillar,vessel} from './orders.js'
import {ground as G} from './world.js'

const pair=[-1,1],brass=0xb18037,marble=0xd5c6b0,ochre=0xd5b473
// Projecting reveals and a shallow elliptical lintel. A complete solid
// arch is visible even from the bridge or directly underneath.
export function portal(w,x,z,a,r){
  const X=r+.559,H=3.447
  w.draw(x,G,z,a,g=>{
    for(let s of pair)g.at(X*s,0,0,0,()=>{
      if(g.far){
        g.box(0,H/2,0,1.062,H,1.161,marble,S.Stone)
        return
      }
      stoneCourse(g,[[-.08,.724,.714],[.184,.725,.714],[.214,.681,.657],[.261,.647,.647],
        [.301,.62,.615],[.799,.631,.628],[.856,.66,.659],[.938,.654,.658],
        [.983,.553,.584],[1.041,.528,.553],[3.124,.528,.546],[3.131,.54,.565],
        [3.158,.57,.601],[3.223,.58,.618],[3.266,.643,.657],[3.317,.674,.698],
        [3.396,.683,.716],[3.472,.639,.701]],marble)
      stoneCourse(g,[[H,.532,.549],[H+.068,.563,.588],[H+.141,.572,.579],[H+.166,.533,.551],
        [H+.219,.487,.511],[H+.269,.468,.501],[H+.304,.447,.451]],bone)
      vessel(g,.0,H+.293,0,1.414,0xc3ad79,true)
      for(let k of pair)g.at(0,0,.55*k,k>0?0:PI,()=>{
        g.panel(0,2.064,.018,.701,1.866,0xbdab8e,S.ScrollLeaf)
        g.stamp(relief(S.ScrollLeaf,1.98),0,2.064,.019,0,29,.701,1.866,.136,bone)
        for(let y of [1.11,3.012])g.box(0,y,.041,.753,.077,.109,bone,S.Stone)
        for(let t of pair){
          g.box(t*.365,2.067,.029,.058,1.924,.093,white,S.Stone)
          if(g.near)pillar(g,t*.451,1.023,.014,2.149,.09)
        }
        g.panel(0,.518,.088,.972,.389,0xe7ce93,S.Swag)
      })
    })
    const point=(t,dy)=>[r*t,2.607+.528*(1-t*t)+dy]
    const span=Array.from({length:g.near?41:13},(_,i)=>point(i/(g.near?20:6)-1,0))
    const arc=span.map(([x,y])=>[x,y+.478])
    slab(g,[...arc,...span.slice().reverse()],.361,.722,marble)
    if(g.far)return
    for(let s of pair)g.at(0,0,.361*s,s>0?0:PI,()=>{
      profile(g,span,[[-.016,-.031],[0,.069],[.058,.12],[.099,.069],[.127,.027],[.149,-.063]],bone)
      profile(g,arc,[[-.178,-.041],[-.14,.069],[-.1,.117],[-.066,.167],[.038,.184],[.111,-.362]],white)
      for(let i=-8;i<9;i++){
        const t=i/9
        const [x,y]=point(t,.245)
        g.orb(x,y,.021,.069,.11,.049,ochre,S.Bronze,7,5)
      }
      for(let t of pair){
        g.box(t*(r+.008),2.558,-.353,.296,.143,1.072,white,S.Stone)
        if(g.near){
          volute(g,t*(r-.336),3.471,.007,.269,t>0?.461:PI-.461,t,bone)
          const line=curve([[0,3.679],[.41,3.687],[.761,3.642],[1.238,3.556],[r-.33,3.517]],6)
          g.pipe(line.map(([x,y])=>[t*x,y,.029]),.069,marble,7,S.Stone)
        }
      }
    })
    g.box(0,3.412,0,.406,.635,.932,ochre,S.Stone)
    for(let s of pair)g.at(0,0,.474*s,s>0?0:PI,()=>{
      g.panel(0,3.463,.01,.382,.456,bone,S.Fleury)
      g.stamp(relief(S.Fleury),0,3.463,.012,0,19,.378,.455,.121,white)
    })
  })
  for(let s of pair)w.block(x+cos(a)*s*X,z-sin(a)*s*X,1.247,1.327,G,3.7,a)
  w.roofs.push({x,z,w:2*X+1.262,d:1.18,a,y:G,col:marble,lit:0})
}
