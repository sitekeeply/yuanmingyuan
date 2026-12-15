// Rays measured in the lower right quadrant of the flower texture.
// Bring the central boss onto the petiole for every leaf. The minor
// veins and their cross-connections sit in its free opacity channel.
import {TAU,cos,sin,random,mix,clamp} from './math.js'

const hubX=255,hubY=262,edge=247
const rays=[5.5,25,45,63.5,81.5,98.5,117,135,153.5,172.5,192,212,231.5,246.5,268,285,304,323,344].map(d=>d*TAU/360)

export function veinNetwork(ctx,rgba,offset){
  const rng=random(247133)
  ctx.save()
  ctx.fillStyle='black'
  ctx.fillRect(0,0,512,512)
  ctx.translate(hubX,hubY)
  ctx.lineCap='round'
  const draw=(points,w,v)=>{
    ctx.strokeStyle='rgba(255,255,255,'+v+')'
    ctx.lineWidth=w
    ctx.beginPath()
    ctx.moveTo(...points[0])
    for(let i=1;i<points.length;i++)ctx.lineTo(...points[i])
    ctx.stroke()
  }
  for(let j=0;j<rays.length;j++){
    const a=rays[j],end=rays[j+1]||TAU+rays[0]
    const warp=(u,t)=>[t*cos(mix(a,end,u)),t*sin(mix(a,end,u))]
    draw([warp(0,0),warp(0,76)],1.647,.821)
    draw([warp(0,76),warp(0,166)],1.243,.656)
    const arc=(rng()-.5)*.091
    draw([warp(0,166),warp(.3*arc,191),warp(.69*arc,221),warp(arc,251)],.924,.618)
    for(let sign of [1,-1]){
      let t=34+12*rng()
      while(t<239){
        const reach=.23+.29*rng(),d=(end-a)*t*reach
        const nudge=.443+.491*rng(),s=sign===1?0:1
        const path=r=>warp(s+sign*r*reach,t+(r*nudge+.23*r*r)*d)
        draw([path(0),path(.42),path(.75),path(1)],.813,.749)
        for(let i=0;i<3;i++){
          const r=(i+.084+.58*rng())/3
          draw([path(r),warp(s+sign*(r+.077)*reach,t+(r*nudge+.23*r*r)*d+6+rng()*4)],.541,.479)
        }
        t+=5.2+.022*t+rng()*5
      }
    }
    for(let t of [137,168,194,217]){
      const f=t+17*rng(),end=245+(rng()-.5)*12
      const turn=(rng()-.5)*.119
      const UV=k=>warp(.483+k*turn,f+(end-f)*k)
      draw([warp(rng()<.5?0:1,t),UV(0),UV(.46),UV(1)],.651,.528)
    }
  }
  ctx.restore()
  const veins=ctx.getImageData(0,0,512,512).data
  for(let k=0;k<veins.length;k+=4)rgba[offset+k+3]=veins[k]
}

// Integrate a slightly turned blade around its attachment. At the outer
// margin an entire lobe rolls over instead of only moving its end point up.
export function leafSurface(seed,detail,R,phase,y,tilt,cup) {
  const raised=seed%3!==0
  const droop=[0,.93,.67,.31,.98,.77,.198][seed]
  const angle=[0,-.56,1.63,4.11,.561,-1.782,3.14][seed]
  const turn=tilt/R,ct=cos(turn),st=sin(turn)
  const depth=[0,.086,.051,.018,.124,.03,.007][seed]
  const bias=raised?1:.25
  const pos=(u,t)=>{
    const a=TAU*u,b=a+angle
    const x=cos(a),z=sin(a)
    const flutter=sin(3.*b+phase)+.47*sin(7.*b+1.9*phase)
    const valley=.51+.36*sin(b+1.31*phase)+.13*cos(3*b-phase)
    const spread=.635+.418*valley
    const base=1.+.023*sin(2*b+phase)+.017*cos(3*b-.78*phase)+.012*sin(8*b+phase)
    const pleat=19.*a+.42*sin(3*b+phase)+.66*sin(a-1.74)
    const lobe=.028*cos(5*b+phase)+.013*sin(7*b-phase)+.009*cos(11*b+phase)
    const roll=.69+.51*cos(b*2+phase)+.186*flutter
    const skew=detail?.00162*sin(36*a+2.331*phase)+.00113*cos(49*a+phase):0
    const small=.0045*sin(13*b+phase)+.0025*cos(17*b-1.33*phase)+skew
    // Rotate the downward curl in the radial section by shortening
    // its horizontal projection. Most of this is in the final 20 mm.
    const fold=Math.exp(-18.*(1.-t))*bias
    const radius=R*t*(base-.032*flutter*t*t+.0162*cos(pleat)*t**3)-
      .021*fold*roll*roll-.011*depth*t*t/R+small*t**6
    const throat=(.0118+.0056*valley)*(1.-Math.exp(-15.*t))
    const ripple=.0041*cos(pleat)*t*(.54+.986*t)
    const dip=depth*valley*t**4+.024*roll*fold
    const h=cup*(1.-(1.-t)**1.53)+throat+t*t*(.029*droop*flutter+spread*ripple)+
      droop*t**3*(spread*lobe+small)-dip
    return [radius*x*ct-h*st,y+h*ct+radius*x*st,radius*z]
  }
  return pos
}

export function shadeLeaf(g,base,n,m,radii,seed,phase,pt){
  const blemish=.6+seed*.281
  for(let j=0;j<=m;j++){
    const t=radii[j]
    for(let i=0;i<=n;i++){
      const o=base+j*(n+1)+i,k=o*4,a=TAU*i/n
      const q=.023*t*t*sin(5*a+phase)
      g.uv[3*o]=(hubX+edge*t*cos(a+q))/512
      g.uv[3*o+1]=(hubY+edge*t*sin(a+q))/512
      const fade=t**11
      const edgeWear=fade*(.6+.243*cos(5*a+phase)+.17*sin(27*a-blemish))
      const bruise=Math.max(0,sin(3*a+blemish)+.203*sin(11*a)-.573)*t**5
      const exposure=.952+.042*cos(a+phase)+.029*sin(4*a-phase)
      g.c[k]=clamp(Math.round(g.c[k]*exposure+35*edgeWear+35*bruise),0,255)
      g.c[k+1]=clamp(Math.round(g.c[k+1]*exposure+8*edgeWear-11*bruise),0,255)
      g.c[k+2]=clamp(Math.round(g.c[k+2]*exposure-19*edgeWear-28*bruise),0,255)
      if(i===0&&j!==m){
        const center=base+j*(n+1)
        const prev=pt(-1/n,t),next=pt(1/n,t)
        const P=pt(0,t+.001*(t<1)),Q=pt(0,t-.001*(t>0))
        const u=next[0]-prev[0],v=next[1]-prev[1],w=next[2]-prev[2]
        const l=Q[0]-P[0],h=Q[1]-P[1],s=Q[2]-P[2]
        const A=h*w-s*v,B=s*u-l*w,C=l*v-h*u
        const ratio=127/(Math.hypot(A,B,C)||1)
        for(let o of [center,center+n]){
          g.n[o*3]=Math.round(A*ratio)
          g.n[o*3+1]=Math.round(B*ratio)
          g.n[o*3+2]=Math.round(C*ratio)
        }
      }
      if(j===m)for(let h=0;h<3;h++)g.n[o*3+h]=g.n[(o-n-1)*3+h]
    }
  }
}
