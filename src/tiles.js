import { fascia } from './fascia.js'
import { n2, abs, clamp, max, min, round, unit, sin, cos, TAU } from './math.js'
import { Tile, TileEnd, Wood, Kiln, Cover, CheckTile, CheckCover, BeamWood, RoundSeal, Rafter, Coating, CrimsonVine, GreenVine, Bronze, BeastMask } from './surfaces.js'

// Dimensions in widths of one tile. Each cover ends in a recessed roundel.
// The water leaving the pans between them runs down leaf-shaped drip tiles.
function roundel(g,x,y,z,r,t,start=0,width=1,n=14) {
  const center=g.count
  g.v(x,y,z,0,0,1,0xffffff,t,start+width*.5,.5)
  for(let j=0;j<=n;j++){
    const u=cos(TAU*j/n),v=sin(TAU*j/n)
    g.v(x+r*u,y+r*v,z,0,0,1,0xffffff,t,start+(.5+.489*u)*width,.5-v*.489)
    if(j)g.idx.push(center,center+j,center+j+1)
  }
}
function eaves(g,f,n,span,count,edge,ornate,projection,ratio,marquetry){
  // Two overlapping layers of timber. Square flying rafters slightly
  // overhang the round ones. The fan closes onto the diagonal hip beam.
  const step=span/count,flat=f(.5,0)[1],base=flat-edge
  const D=min(span*.454/ratio,projection+.063),nose=min(.515,D*.338)
  const E=step*.226,F=step*.216
  const depth=t=>D*t
  const point=(u,dist,bias=0)=>{
    const [x,h,z]=f(u,0)
    const t=dist/D,m=max(.0,1-t)
    const power=clamp(.439*span/(D*ratio),1,5)
    const dx=Math.sign(x)*abs(x*2/span)**power*dist*ratio
    const y=base-.089-m*.072+(h-flat)*m**1.319+bias
    return [x-dx,y,z-dist]
  }
  // Timber backing. Keep its grain across the boards. Thin shadow lines
  // between individual spars otherwise disappear from below the roof.
  const quality=g.near?min(76,max(n*2,18)):n
  const coat=marquetry?0x795137:ornate?0x7d2a1c:0x76261b
  g.patch(quality,1,(u,v)=>point(u,nose*(1-v),.108*step),coat,Coating,span*.65,.25,.67)
  g.patch(quality,1,(u,v)=>point(u,nose,v*.125-.123),coat,Wood,span*.5,.06,.71)
  g.patch(quality,3,(u,v)=>point(u,D-(D-nose)*v,-.086+.072*(1-v)),coat,Coating,span*.42,.783,.653)
  if(!g.near)return
  g.detail(q=>{
    for(let i=0;i<count;i++){
      const u=(i+.5)/count
      // Square flying rafter with a painted flat lower face.
      const v1=.186/count
      const head=[point(u-v1,-.01),point(u+v1,-.01)],tail=[point(u-v1,nose+.034),point(u+v1,nose+.034)]
      const offset=(p,s)=>[p[0],p[1]+s*E,p[2]]
      for(let j=0;j<2;j++){
        const a=head[j],b=tail[j]
        q.face(offset(a,-1),offset(b,-1),offset(b,1),offset(a,1),coat,Coating,.33,.079,.9,[j?1:-1,0,0])
      }
      q.face(offset(head[0],-1),offset(tail[0],-1),offset(tail[1],-1),offset(head[1],-1),
        marquetry?0x986542:ornate?0xf8e1c4:0x902a17,ornate?CrimsonVine:Coating,1.067,.25)
      const [x,y,z]=point(u,-.01)
      q.box(x,y,z,.411*step,.462*step,.078,0x6a291d,Coating)
      q.panel(x,y,z+.04,.389*step,.429*step,0xfffbed,Rafter,1,1)
      // Lower rafters lie on the projected purlin. Give the whole curved
      // shaft its own wrapping and cut the axial stripes at the shoulders.
      const a=point(u,nose-.045,-.147),b=point(u,D,-.072)
      const mid=point(u,(nose+D)*.5,-.108)
      const j=q.count
      q.pipe([a,mid,b],F,marquetry?0x855c39:ornate?0xe0d1b1:0x92281d,12,ornate?CrimsonVine:Coating)
      for(let k=j;k<q.count;k++)q.uv[3*k+1]*=2.586
      roundel(q,a[0],a[1],a[2]+.018,F*1.028,RoundSeal,0,1,17)
      q.rod([a[0],a[1],a[2]+.017],[a[0],a[1],a[2]-.062],F*1.076,F*1.077,0x70211b,14,Coating)
      if(ornate)q.rod([a[0],a[1],a[2]+.018],[a[0],a[1],a[2]+.004],F*1.062,F*1.104,0xd7ad60,15,Bronze)
    }
    for(const u of [0,1]){
      const pts=Array.from({length:7},(_,i)=>point(u,depth(i/6),-.134))
      q.pipe(pts,.138,0x1e5d55,8,Coating)
      q.pipe(pts.map(([x,y,z])=>[x,y-.116,z]),.056,0xe1d0b3,8,GreenVine)
      const [x,y,z]=pts[0]
      q.box(x,y+.031,z,.203,.279,.106,0x265753,Coating)
      q.panel(x,y+.026,z+.056,.205,.232,0xf4e2bf,BeastMask)
    }
  },0,0,0,0,35,min(19,span*.5+projection*.4))
}
// The last few millimetres of every cover slip over the next one. Both
// rings use the same displacement so the seams continue across a slope.
// On a hip keep rows vertical and cut the outside ones on the diagonal.
function cutTiles(f,H,span,count,body,trim,lip,seed,laps,marquetry) {
  const step=span/count
  const station=[0,.217,.259,.342,.5,.658,.741,.783]
  const rise=[0,.045,.163,.292,.347,.292,.163,.045]
  // Store the central section and the curved outer edge once per ring.
  const sample=(v)=>{
    const t=v*H,w=f(1,t)[0],center=f(.5,t)[1]
    const a=max(0,t-.001),b=min(H,t+.001)
    const [wa,ya,za]=f(1,a),[wb,yb,zb]=f(1,b)
    const back=f(.5,a)[1],front=f(.5,b)[1]
    const inv=1/max(.000001,za-zb)
    return {w,center,lift:f(1,t)[1]-center,z:f(.5,t)[2],dw:(wb-wa)*inv,
            gradient:(front-back)*inv,arch:(yb-ya-front+back)*inv}
  }
  const start=sample(0),end=sample(1),dz=start.z-end.z
  return g=>{
    const bars=Array.from({length:count+2},(_,k)=>{
      const h=(k+seed)*5.479
      return {offset:n2(h,7.43)-.5,sway:n2(h,12.47)-.5,width:n2(h,6.9)-.5}
    })
    const rings=(j,upper,col)=>{
      const first=j===0,last=j===laps
      const before=!first&&!upper
      const position=clamp(j+(last?0:before?-.022:.007),0,laps)
      const s=sample(position/laps)
      const limit=max(0,Math.floor((span*.5-s.w-.137)/step))
      const i0=g.count-limit*8
      const extent=first||last?0:1
      for(let k=limit;k<=count-limit;k++){
        const bar=bars[k],other=bars[k+1]
        const hash=(k+seed)*6.803
        const bow=n2(hash,position*.177)-.5
        const course=n2(hash,j*2.3+.01)-.5
        const next=n2(hash+6.803,j*2.3+.01)-.5
        const slip=extent*(.185*bar.offset+.145*course+.07*bow)
        const slipR=extent*(.185*other.offset+.145*next+.07*(n2(hash+6.803,position*.177)-.5))
        const sideways=extent*(.037*bar.sway+.037*bow+.018*course)
        const oval=1+extent*(.054*bar.width+.038*course)
        const width=1+extent*.029*course
        const drop=(before?-.0043:upper&&!first?.0059:.0)+extent*(.008*bow+.005*course+.002*bar.width)
        for(let i=0;i<(k===count-limit?1:8);i++){
          const t=station[i],bridge=i===0||i===1||i===7
          const diff=(i<=1?slip:i===7?slipR:slip+(slipR-slip)*t)*.9
          const shift=dz/laps*diff
          const w=max(.00001,s.w+s.dw*shift)
          const spread=bridge?t:(t-.5)*width+.5+sideways
          const at=(k+spread)*step-span*.5
          const x=clamp(at,-w,w),frac=x/w
          const lift=s.lift+shift*s.arch
          const dh=6*lift*frac**5/w
          const dzdy=s.gradient+s.arch*frac**6-dh*s.dw*frac
          const norm=1/Math.sqrt(dh*dh+1+dzdy*dzdy)
          const coverage=clamp((w-abs(x))/.061)
          const y=s.center+shift*s.gradient+lift*frac**6+.0145
          const height=step*rise[i]*oval+drop*(bridge?.773:1)
          // Preserve the nominal coordinate across warped barrels. This
          // aligns normals and glaze breaks with the actual rim and seam.
          const uv=(seed+k+t+(x-at)/step)*.1
          const z=s.z-shift+(first?.029:0)
          g.v(x,y+height*coverage,z,-dh*norm,norm,dzdy*norm,col,marquetry&&col===body?CheckCover:Cover,uv,-position*.125)
        }
      }
      return {base:i0,start:limit*8,stop:(count-limit)*8}
    }
    function join(a,b){
      const start=max(a.start,b.start),stop=min(a.stop,b.stop)
      for(let i=start;i<stop;i++){
        const j=a.base+i,k=b.base+i
        g.quad(j,j+1,k+1,k)
      }
      // Stitch the ends that are clipped away between adjacent rings.
      for(let i=a.start;i<start;i++)g.idx.push(a.base+i,a.base+i+1,b.base+start)
      for(let i=stop;i<a.stop;i++)g.idx.push(a.base+i,a.base+i+1,b.base+stop)
    }
    let prev=rings(0,true,lip?trim:body)
    for(let j=1;j<=laps;j++){
      const col=j<=(marquetry?2:1)&&lip?trim:body
      const under=rings(j,false,col)
      join(prev,under)
      if(j===laps)break
      prev=rings(j,true,col)
      join(under,prev)
      if(col!==body&&j===(marquetry?2:1))prev=rings(j,true,body)
    }
  }
}
export function pitch(g,f,H,span,m,n,col,trim,ornate,edge,projection=min(1.865,span*.211),ratio=1,marquetry=false){
  const pitch=g.far?0:Tile
  const count=max(5,round(span/(ornate?.291:.268))),step=span/count
  const z0=f(0,0)[2]
  const depth=z0-f(.5,H)[2]
  const seed=marquetry?30-Math.floor(count/2):round(n2(g.x+g.k*1.3,g.z+g.s*3.76+span)*183)
  const height=f(.5,H)[1]-f(.5,0)[1]
  const laps=max(1,round(Math.hypot(depth,height*.751)/.341))
  const lip=trim!==col
  const run=(a,b,c)=>{
    const first=g.count
    const knots=max(1,round(m*(b-a)/H))
    g.patch(n,knots,(u,v)=>{
       let [x,y,z]=f(u,a+(b-a)*v)
       return [x,y-(g.near?.038:.0),z]
    },c,marquetry&&c===col?CheckTile:pitch)
    for(let j=0;j<=knots;j++){
      const t=a+(b-a)*j/knots
      const [w,,z]=f(1,t)
      for(let i=0;i<=n;i++){
        const k=(first+j*(n+1)+i)*3
        g.uv[k]=((w*(i*2/n-1)+span*.5)/step+seed)*.1
        g.uv[k+1]=(z-z0)*laps/(8*max(.0001,depth))
      }
    }
  }
  const stop=min(H*.96,H/laps*(marquetry?2:1))
  if(lip){
    run(0,stop,trim)
    run(stop,H,col)
  }else run(0,H,col)
  if(g.far)return
  if (g.near && depth>.03)g.detail(cutTiles(f,H,span,count,col,trim,lip,seed,laps,marquetry),
    0,0,0,0,29,min(24,span*.5+depth*.3))
  const band=(tint,skin,y0,y1,inset,u=count/10,v=1)=>{
    g.patch(n,1,(u,v)=>{
      const [x,y,z]=f(u,0)
      return [x,y+y0+(y1-y0)*v,z+inset]
    },tint,skin,u,v)
  }
  band(trim,TileEnd,-edge,.014,-.017)
  band(trim,Kiln,-edge+.057,.031,.022,span/4,.104)
  band(marquetry?0x875b3d:0x7c251e,marquetry?BeamWood:Wood,-edge-.21,-edge+.019,-.045,span/2,.206)
  band(marquetry?0x97734d:0xa54026,marquetry?BeamWood:Wood,-edge-.028,-edge+.018,-.023,span/2,.056)
  if(g.near) {
    for(let i=0;i<count;i++){
      const u=(i+.5)/count,[x,h,z]=f(u,0)
      const slope=(f(u+.391/count,0)[1]-f(u-.391/count,0)[1])/(.782*step)
      fascia(g,x,h,z,step,trim,slope)
    }
  }
  eaves(g,f,n,span,count,edge,ornate,projection,ratio,marquetry)
}
