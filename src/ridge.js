import { carve } from './carving.js'
import { Kiln, Bronze } from './surfaces.js'
import { PI, clamp, min, max, cos, sin } from './math.js'

function cast(id,limit,far=0) {
  const near = g=>carve(g,id,Kiln)
  const side = g=>carve(g,id+'_side',Kiln)
  const back = g=>carve(g,id+'_far',Kiln)
  near.level=d=>d<limit ? near : far&&d>far ? back:side
  return near
}
const ridge=cast('ridge',14,65)
// From the eaves inward. Shorter hips carry a shorter procession.
const runners=['rider','roofDragon','roofPhoenix','roofLion','wingHorse','seaHorse'].map(name=>cast(name,6.5,19))
const guardian=cast('guardian',8,23)

export function ends(g,d,r,h,tint,ornate){
  const size=(ornate?1.249:.898)*clamp(d/10,.52,1.24)
  const top=h+.346*size
  g.box(0,h+.167*size-.013,0,r*2+.097*size,.347*size,.341*size,tint,Kiln)
  if(g.far)return
  g.box(0,h+.078*size,0,2*r+.203*size,.068*size,.463*size,tint,Kiln)
  g.box(0,h+.145*size,0,2*r+.135*size,.033*size,.398*size,tint,Kiln)
  g.box(0,h+.319*size,0,2*r+.148*size,.046*size,.397*size,tint,Kiln)
  g.box(0,top,0,2*r+.173*size,.051*size,.436*size,tint,Kiln)
  const R=r-.086*size
  if (g.near&&R>0) g.rod([-R,top+.039*size,0],[R,top+.039*size,0],.121*size,.121*size,tint,10,Kiln)
  for(let s of [-1,1]){
    if(g.near)g.stamp(ridge,r*s,h+.027*size,0,0,320,size*s,size,size,tint)
    else if(ornate)g.at(r*s,h+.027*size,0,0,()=>carve(g,'ridge_far',Kiln,tint,size*s,size,size))
  }
}

export function corner(g,line,sign,col,ornate,size) {
  const [x,y,z]=line[0],L=line.length
  const tangent=Math.atan2(z-line[1][2],Math.abs(x-line[1][0]))
  const a=sign>0?-tangent:tangent-PI
  const w=ornate?.161:.118
  const a0=line.map(([u,v,d])=>[u,v+.033,d])
  const point=(t,dh=0)=>{
    const j=Math.max(0,min(L-2,Math.floor(t)))
    return a0[j].map((v,i)=>v+(a0[j+1][i]-v)*(t-j)+(i===1?dh:0))
  }
  const span=Math.max(.01,Math.hypot(x-line[L-1][0],z-line[L-1][2]))
  const samples=(L-1)/span
  g.pipe(a0,w,col,g.near?9:5,Kiln)
  if(!g.near)return
  // Parallel mouldings following the upper arris of the hip.
  const up=a0.map(([u,v,d])=>[u,v+.837*w,d])
  g.pipe(up,.536*w,col,7,Kiln)
  // Return each end under the mortar cap, including the transition to
  // the upper gable. A cylinder in Draft has open ends.
  g.orb(...up[up.length-1],w*.581,w*.653,w*.581,col,Kiln,9,5)
  for(let s of [-1,1])g.pipe(a0.map(([u,v,d])=>[u+s*sin(tangent)*w,v-.243*w,d-sign*s*cos(tangent)*w]),.236*w,col,5,Kiln)
  const front=point(0)
  g.at(...front,a,()=>{
    g.rod([-.063,0,0],[.153,0,0],w,w*.95,col,10,Kiln)
    g.orb(.15,0,0,.033,w*.972,w*.972,col,Kiln,10,6)
    g.rod([.116,-.33,0],[.059,-.039,0],.083,.109,col,8,Kiln)
  })
  const height=.19*size
  if(ornate){
    const gap=.447*size, stage=min(.84*span,3.35*size)
    const fits=Math.floor((stage-.32)/gap)+1
    const n=fits>=6?6:fits>=4?4:fits>=2?2:1
    // The bedding follows the same curved path as the figurines, with a
    // narrow line of mortar between adjacent lengths of the glazed ridge.
    const m=max(4,Math.ceil(stage/.277))
    const bed=Array.from({length:m+1},(_,i)=>point((i*stage/m-.128)*samples,.117))
    g.pipe(bed,.114,col,14,Kiln)
    g.orb(...bed[0],.116,.114,.115,col,Kiln,16,8)
    for(let i=1;i<m;i+=2){
      const t=(i*stage/m-.128)*samples
      g.rod(point(t-.008,.117),point(t+.008,.117),.118,.118,col,16,Kiln,.876)
    }
    for(let i=0;i<n;i++){
      const t=.044+i*gap
      const here=point(t*samples,.111+height*.667+.021*(1-t/stage))
      const s=size*[.901,1.002,.963,1.002,1.,.956][i]
      g.stamp(runners[i],...here,a,209,s,s,s,col)
    }
    const pos=point(min(span-.077,.169+n*gap)*samples,.201)
    g.stamp(guardian,...pos,a,217,1.133*size,1.133*size,1.133*size,col)
    // Hanging wind bell and clapper cast a broken shadow below the tip.
    g.rod([x,y-.3,z],[x,y-.676,z],.012,.012,0x987047,5,Bronze)
    g.lathe(x,z,[[y-.861,.089],[y-.875,.116],[y-.851,.11],[y-.824,.086],
      [y-.693,.051],[y-.673,.021],[y-.673,0]],0x907041,Bronze,10)
    g.rod([x,y-.875,z],[x,y-1.013,z],.007,.011,0x51432a,4,Bronze)
    g.rod([x,y-.943,z],[x,y-1.077,z],.042,.002,0x80603d,4,Bronze)
  }
}
