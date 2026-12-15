// Each arch occupies an independent strip of the bridge in local Z. The
// front and the intrados share their springing, skewbacks and radial beds.
import {inlay} from './crackle.js'
import {lotusRail} from './lotusRail.js'
import {ashlar} from './quay.js'
import {PI,abs,min,max,round,cos,sin,hypot,tint,random,mix,clamp} from './math.js'
import {Blocks,Stone,Floor,Marble,Soffit} from './surfaces.js'

const stone=0xbab9ae,limestone=0xd7d2c4,dressed=0xcac6b9
const road=0xc3bbab
const sides=[-1,1]

function openings(L,n,top,lotus){
  const span=L/n, result=[]
  for(let i=0;i<n;i++){
    const off=i-(n-1)/2,index=abs(off)
    // The high central passage and lower symmetric openings follow the
    // painted proportions of the 39th view. Only the total length is known.
    const z=lotus?Math.sign(off)*[0,9.063,16.372,23.194,29.571][index]:span*off
    const depth=lotus?[.489,.455,.422,.393,.356][index]:clamp(span*.036,.284,.572)
    const clearance=depth+(lotus?.449:.368)
    const head=top(z)-clearance
    const A=lotus?[3.722,2.851,2.425,2.156,1.805][index]:
      min(.424*span,.5*span-depth-.128,max(1.076,head*3.311))
    let B=lotus?min(A*1.021,head-.143):min(A*1.092,head-.217)
    let spring=max(.09,head-B)
    // Shift the whole arch down, then compress it only if it would meet
    // the pond. This preserves a smooth ellipse on steeply cambered decks.
    for(let iter=0;iter<2;iter++){
      for(let j=1;j<46;j++){
        const a=PI*j/46, h=top(z-(A+depth)*cos(a))-.286
        const excess=spring+(B+depth)*sin(a)-h
        if(excess>0) {
          const amount=min(excess,max(0,spring-.084))
          spring-=amount
          B-=max(0,excess-amount)/sin(a)
        }
      }
    }
    result.push({A,B,z,spring,depth})
  }
  return result
}

// Account for the skiff cabin and a little pitch, heave and freeboard.
// Both the height limit and the chord at that limit are measured on
// the same ellipse used for the intrados, with a margin for the arch
// stones. Coordinates are measured from the centre of the bridge.
export function archPassages(L,n,top,design) {
  const arches=[]
  for(const {z,A,B,spring} of openings(L,n,top,design==='lotus')){
    const ratio=max(0,4.389-spring)/B
    if(!(ratio>=0&&ratio<.996))continue
    const chord=A*Math.sqrt(1-ratio*ratio)-.239
    if(chord>1.881)arches.push({left:z-chord,right:z+chord})
  }
  return arches
}

// Project the masonry from continuous meter coordinates. A vertical bed
// and its neighbours stay aligned even where a wedge clips a corner off.
function facing(g,points,n,col,ice=false,axis=2,ao=1){
  if(ice&&!g.far)return inlay(g,points,n[0])
  const k=g.count
  g.face(...points,col,Blocks,1,1,ao,n)
  if(g.far)return
  for(let j=0;j<4;j++){
    const p=points[j]
    g.uv[3*(k+j)]=p[axis]/1.137
    g.uv[3*(k+j)+1]=-32+p[1]/.425
  }
}

// The triangular ends of the pier project at both faces to split the current.
function apron(g,x,z,s,width,Y) {
  const b=min(.963,width*.438),d=min(.811,b*.851)
  function tip(h,v,reach){
    return [x+s*reach,h,z+b*v]
  }
  const profile=g.near?
    [[-.642,1.03,1.02],[.129,1.03,1.02],[.194,.962,.939],[Y-.062,.962,.939],
      [Y-.03,1,1],[Y+.048,1,1],[Y+.098,.904,.902],[Y+.167,.72,.782],[Y+.3,.107,.038]]:
    [[-.642,1,1],[Y,1,1],[Y+.179,.159,.138]]
  for(let j=1;j<profile.length;j++){
    const [h,u,r]=profile[j-1],[H,U,R]=profile[j]
    for(const q of sides){
      const a=tip(h,q*u,-.066),b=tip(h,0,r*d),c=tip(H,0,R*d),e=tip(H,q*U,-.066)
      const vertices=s*q>0?[a,b,c,e]:[b,a,e,c]
      g.face(...vertices,j===1?0x8e8c7e:j<4?0xaaa695:0xc2bdaf,Stone,.484,(H-h)*.527)
    }
  }
}

function petalBand(g,s,A,B,D,N){
  // Shape the fold, the paired shoulders and the sunken inner tongue
  // along the normal of the arch, one water-lily petal per wedge.
  const point=(u,v,lift)=>{
    let c=cos(u),t=sin(u),r=1/hypot(B*c,A*t)
    return [s*lift,t*(B+D*v*A*r),-c*(A+D*v*B*r)]
  }
  for(let j=0;j<N;j++){
    const leaf=(u,v)=>{
      const a=u*2-1,w=abs(a),bulge=sin(PI*v)
      const width=.431*(.027+sin(PI*v)**.561*(1.168-.409*v))
      const roll=.5+.5*cos(PI*(w-.132)*2.61)
      const fold=sin(PI*w)*.021+(1-w)**7*.051+roll*.006+.017*Math.exp(-((w-.749)**2)*123)
      const lift=.094+.005*sin(PI*u)+bulge**.697*fold
      return point(PI*(j+.5+width*a)/N,.121+.723*v+.062*v*w,lift)
    }
    g.patch(18,11,leaf,0xd9d6c9,Marble,.887,.97,(u,v)=>
      .723+.245*sin(PI*u)*sin(PI*v)+.047*cos((abs(u-.5)-.369)*17.138),s>0)
    if(Math.abs(j-N*.5+.5)<.6){
      for(let q of sides)g.pipe(
        Array.from({length:15},(_,i)=>leaf(.5+q*.352,i/14)),.009,0xe0ddd4,6,Marble)
    }
  }
}

// Thickness is measured along the ellipse normal, so the voussoirs
// turn towards the spring line at both ends of the span.
function opening(g,span,from,to,d,top,lotus,rng){
  const {A,B,z,spring,depth:D}=span
  const N=g.far?7:g.near?min(49,2*max(6,round(PI*(A+B)*.521/.996))+1):lotus?17:13
  const yFloor=-.598
  const point=(a,k)=>{
    const c=cos(a),t=sin(a),r=1/hypot(B*c,A*t)
    return [spring+t*(B+k*A*r),z-c*(A+k*B*r)]
  }
  const arc=Array.from({length:N+1},(_,i)=>point(PI*i/N,0))
  const rim=Array.from({length:N+1},(_,i)=>point(PI*i/N,D-.012))
  const tiles=max(2,round(2*d/1.316))
  for(let i=0;i<N;i++){
    const [h,u]=arc[i],[H,U]=arc[i+1]
    const tone=tint(lotus?0xb2afa0:0xb8b3a6,.923+.137*rng())
    g.face([-d,h,u],[d,h,u],[d,H,U],[-d,H,U],tone,g.far?Blocks:Soffit,tiles,1,.885)
    if(!g.far){
      const start=g.count-4
      for(let j=0;j<4;j++){
        const k=(start+j)*3
        g.uv[k+1]=i+(j<2?0:1)
      }
    }
  }
  for(const q of sides){
    const p=z+q*A,k=z+q*(A+D-.012)
    // The spring line continues down in separate courses to below water.
    const foot=[[-d,yFloor,p],[d,yFloor,p],[d,spring,p],[-d,spring,p]]
    if(g.far)facing(g,foot,[0,0,-q],stone,false,0,.846)
    else{
      const rows=max(1,round((spring-yFloor)/.421))
      g.face(...foot,stone,Soffit,tiles,rows,.863,[0,0,-q])
      for(let j=0;j<4;j++){
        const k=(g.count-4+j)*3
        g.uv[k+1]=(q<0?0:N)+(j<2?q*rows:0)
      }
    }
    for(const s of sides){
      const x=d*s
      facing(g,[[x,yFloor,p],[x,yFloor,k],[x,spring,k],[x,spring,p]],[s,0,0],lotus?dressed:stone)
      const u=q<0?from:to,steps=g.far?1:max(1,round(abs(u-k)/1.419))
      for(let i=0;i<steps;i++){
        const b=mix(u,k,i/steps),e=mix(u,k,(i+1)/steps)
        facing(g,[[x,yFloor,b],[x,yFloor,e],[x,top(e)-.092,e],[x,top(b)-.092,b]],[s,0,0],stone,lotus)
      }
      if(!g.far){
        // Impost and chamfered rebate.
        g.box(x,spring-.041,(p+k)/2,.286,.113,abs(k-p)+.168,dressed,Stone)
        if(g.near&&spring>.37)g.box(x,spring-.126,(p+k)/2,.212,.071,abs(k-p)+.104,stone,Stone)
        if(lotus&&spring>.39){
          g.box(x,spring/2-.319,(p+k)/2,.153,spring+.453,abs(p-k)+.019,limestone,Stone)
          for(const r of sides)g.rod([x+s*.076,-.265,(p+k)/2+D*r*.364],
            [x+s*.076,spring-.081,(p+k)/2+D*r*.364],.024,.024,dressed,7,Marble)
        }
      }
    }
  }
  for(const s of sides){
    const x=d*s,normal=[s,0,0]
    const t=(p,k=0)=>[x+s*k,...p]
    if(g.near&&lotus){
      g.detail(g=>petalBand(g,s,A,B,D,N),x,spring,z,0,35,A)
    }
    for(let i=0;i<N;i++){
      const C=rim[i],E=rim[i+1]
      const crown=abs(i-(N-1)*.5)<.1
      const c=tint(lotus?0xc7c5b8:0xcac4b7,crown?1.036:.924+.138*rng())
      // Vertical infill behind the cornice.
      facing(g,[t(C),t(E),[x,top(E[1])-.092,E[1]],[x,top(C[1])-.092,C[1]]],
        normal,stone,lotus)
      const a=t(arc[i]),b=t(arc[i+1]),r=t(C),u=t(E)
      if(g.far){
        g.face(a,b,u,r,c,Stone,.162,.178,.906,normal)
        continue
      }
      const f=lotus?.097:.079
      const au=t(arc[i],f-.012),bu=t(arc[i+1],f-.012),ru=t(C,f-.012),uu=t(E,f-.012)
      g.face(...(s>0?[b,a,au,bu]:[a,b,bu,au]),c,Stone,.137,.063,.874)
      g.face(...(s>0?[r,u,uu,ru]:[u,r,ru,uu]),c,Stone,.143,.059,.916)
      if(crown&&!lotus&&g.near){
        const frame=[au,bu,uu,ru], back=frame.map(([a,b,c])=>[a+s*.044,b,c])
        g.face(...back,limestone,Stone,.211,.184,.968,normal)
        for(let j=0;j<4;j++){
          const k=(j+1)%4,pts=[frame[j],frame[k],back[k],back[j]]
          g.face(...(s<0?pts.reverse():pts),dressed,Stone,.147,.092)
        }
      }
      if(g.near){
        const edge=min(.113,.014/max(.0001,hypot(a[1]-b[1],a[2]-b[2])))
        const pull=(p,q,t)=>p.map((a,j)=>j===0?a+s*.013:mix(a,q[j],t))
        const v=pull(au,bu,edge),w=pull(bu,au,edge),y=pull(uu,ru,edge*.847),k=pull(ru,uu,edge*.847)
        g.face(...(s>0?[au,ru,k,v]:[ru,au,v,k]),tint(c,.922),Stone,.054,.13,.932)
        g.face(...(s>0?[uu,bu,w,y]:[bu,uu,y,w]),tint(c,.842),Stone,.054,.13,.904)
        g.face(v,w,y,k,c,Stone,.207,.214,1,normal)
      }else g.face(au,bu,uu,ru,c,Stone,.119,.186,.992,normal)
    }
    if(g.near){
      for(const h of [.076,lotus?.936:.855]){
        const curve=Array.from({length:N+1},(_,i)=>t(point(PI*i/N,D*h),lotus?.089:.079))
        g.pipe(curve,h<.5?.029:.022,limestone,7,Marble)
      }
    }
  }
}

// A continuous coping with a cut-water groove along the underside.
function coping(g,x,L,m,top,lotus){
  const s=Math.sign(x),shift=(h,z,k)=>[x+k*s,top(z)-h,z]
  const line=g.far?[[.0,0],[.246,0]]:g.near?
    [[0,-.012],[.0,.129],[.021,.163],[.168,.163],[.186,.131],[.206,.121],[.221,.062],[.271,.056],[.296,-.006]]:
    [[0,-.018],[0,.146],[.194,.146],[.241,-.014]]
  for(let i=0;i<m;i++){
    const a=L*(i/m-.5),b=L*((i+1)/m-.5)
    for(let j=0;j<line.length-1;j++){
      const [h,k]=line[j],[H,K]=line[j+1]
      const A=shift(h,a,k),B=shift(h,b,k),C=shift(H,b,K),D=shift(H,a,K)
      const tone=j===2?lotus?0xd5d1c4:dressed:j>4?0x9a988c:limestone
      const band=j===2&&g.near
      g.face(...(s<0?[B,A,D,C]:[A,B,C,D]),tone,band?Blocks:Stone,(b-a)/2,.092,j>4?.871:1)
      if(band){
        const cols=max(1,round(L/1.739))
        for(let k=0;k<4;k++){
          const index=(g.count-4+k)*3
          const right=(k===1||k===2)===(s>0)
          g.uv[index]=cols*(i+Number(right))/m
          g.uv[index+1]=-64-(k>=2?1:0)
        }
      }
    }
  }
}

export function vaults(g,L,W,top,n,design,rails,rail){
  const lotus=design==='lotus', rng=random(round(L*127))
  const d=W/2
  const m=g.far?max(6,2*n):max(17,round(L/(g.near?.773:1.627)))
  g.patch(1,m,(u,t)=>[(u-.5)*W,top(L*(t-.5)),L*(t-.5)],road,Floor,W/4.5,L/4.5,1,true)
  const spans=openings(L,n,top,lotus)
  let from=-L/2
  for(let j=0;j<n;j++){
    const r=spans[j],next=spans[j+1]
    const right=r.z+r.A,to=next?(right+next.z-next.A)*.5:L/2
    opening(g,r,from,to,d,top,lotus,rng)
    if(!g.far&&next){
      const width=2*(to-right)
      const h=clamp(.138+min(r.spring,next.spring)*.7,.376,1.069)
      if(lotus){
        g.at(0,0,to,0,()=>{
          ashlar(g,-.206,W+.417,.819,width+.289,0xa6a599,.874,true)
          ashlar(g,.234,W+.46,.153,width+.313,0xbfb8ab,.97,true)
          g.box(0,.321,0,W+.383,.044,width+.267,0xaea99b,Stone)
        })
      }else for(const s of sides)apron(g,s*d,to,s,width,h)
    }
    from=to
  }
  for(const s of sides){
    const x=d*s,z=s*L/2
    const h=top(z)
    facing(g,[[-d,-.594,z],[d,-.594,z],[d,h,z],[-d,h,z]],[0,0,s],stone,false,0)
    coping(g,x,L,m,top,lotus)
    if(rails&&lotus){
      lotusRail(g,x,L,top)
      continue
    }
    if(!rails||g.far)continue
    // The platform of the belvedere takes the railing around its perimeter.
    const path=design==='pavilion'?[[-L/2,-4.91],[4.91,L/2]]:[[-L/2,L/2]]
    for(const [a,b]of path){
      const N=max(2,round((b-a)/2.638))
      for(let i=0;i<N;i++){
        const first=mix(a,b,i/N),last=mix(a,b,(i+1)/N)
        rail(g,x,first,x,last,top(first),top(last),true,3.8)
      }
    }
  }
}
