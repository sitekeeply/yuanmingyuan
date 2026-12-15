import {cos,sin,PI,TAU,tint,clamp,random,round,mix} from './math.js'

// A clump of jointed culms. Short axillary branches alternate between
// nodes. Only the finest blades disappear at the middle distance.
export function bambooStand(g,close,plume){
  const r=random(59473),detail=random(37147),n=(a,b)=>mix(a,b,r()),d=(a,b)=>mix(a,b,detail())
  const count=16
  const colors=[0x828942,0x65762f,0x71953e,0x5c7a36,0x879751]
  function blade(P,a,L,shade,tone,tilt){
    const X=cos(a),Z=sin(a),turn=d(-.118,.119),width=L*d(.065,.121)
    const fall=d(.277,.867),m=detail()>.2?3:4,fold=d(-.466,.475)
    const k=g.count
    for(let j=0;j<=m;j++){
      const t=j/m,arc=sin(t*PI)
      const curl=L*turn*t*t
      const w=width*(.098+.901*arc**.732)*(1-.266*t)
      const height=L*(tilt*t-.57*fall*t*t+.153*arc)
      for(const s of [-1,1]){
        const l=s*w+curl
        const y=height+s*w*(fold+.352*t)
        const dir=tilt-fall*t+.51*cos(t*PI),h=1/Math.hypot(1,dir)
        g.v(P[0]+X*t*L-Z*l,P[1]+y,P[2]+Z*t*L+X*l,
          -dir*h*X,h,-dir*h*Z,tone,28,s*.5+.5,t,shade*(.813+.18*t))
      }
      if(j){
        const a=k+2*j
        g.quad(a-2,a-1,a+1,a)
      }
    }
  }
  function twig(A,a,L,D,tone,shade){
    const X=cos(a),Z=sin(a),b=D*d(-.186,.186)
    const pt=t=>[A[0]+L*X*t-Z*b*t*t,A[1]+D*t-.157*L*t*t+.043*L*sin(PI*t),A[2]+L*Z*t+X*b*t*t]
    const len=detail()>.41?6:5
    let old=A
    for(let j=1;j<=len;j++){
      let t=j/len,p=pt(t),sign=j%2?1:-1
      g.rod(old,p,.0063*(1-.71*(j-1)/len),.0063*(1-.71*t),tone,3,27,shade)
      if(j>1)blade(p,a+sign*d(.32,1.01),d(.197,.409),shade,tint(tone,d(.896,1.17)),d(-.08,.317))
      old=p
    }
    blade(old,a,L*.433,shade,tone,d(.02,.286))
  }
  for(let j=0;j<count;j++){
    const a=2.39996*j+n(-.331,.243),X=cos(a),Z=sin(a),radius=1.592*(.192+.818*((j*7)%count)/count)
    const length=(j%6===4?n(3.343,5.45):n(7.71,11.04))
    const nodes=round(length/.424)
    const lean=n(.112,.909),curve=n(.124,.578),cross=n(-.337,.348)
    const base=n(.028,.055)*clamp(length*.121,.693,1.09)
    const col=tint([0x657b33,0x879547,0x6d7e2e,0x7e8c44,0x506632][j%5],n(.78,1.09))
    const hue=colors[(j*3)%5]
    const centre=t=>{
      const bend=radius+lean*t+curve*t**4
      const side=sin(PI*t)*cross+.051*sin(t*6.73+j*12.24)
      return [X*bend-Z*side,-.286+t*length,Z*bend+X*side]
    }
    let prev=centre(0)
    for(let i=1;i<=nodes;i++){
      const q=i/nodes,t=q-.056*sin(PI*q*2)
      const p=centre(t),r0=base*(1-.695*t*t)
      const ao=clamp(.581+.387*t,.43,1)
      if(close){
        g.rod(prev,p,r0*1.038,r0,col,10,27,ao)
        const place=h=>[p[0],p[1]+h,p[2]]
        const ring=tint(col,1.22)
        g.rod(place(-.029),place(-.007),r0,r0*1.17,ring,10,27,ao)
        g.rod(place(-.007),place(.001),r0*1.17,r0*1.053,0x9f9c53,10,27,ao)
        g.rod(place(.001),place(.012),r0*1.053,r0*.986,0x484425,10,27,ao)
        if(i<7&&detail()<.51){
          const yaw=a+(i%2?1:-1)*d(.778,1.842)
          g.rod(p,[p[0]+r0*1.326*cos(yaw),p[1]+.037,p[2]+r0*1.326*sin(yaw)],.013,.005,0x948450,6,27,ao)
        }
      }else g.rod(prev,p,r0*1.027,r0,col,5,27,ao)
      prev=p
      const u=n(0,1)
      if((t<.306||t<.557&&u<.731)&&i<nodes)continue
      const yaw=a+(i%2?1:-1)*n(.757,2.71)
      const L=n(.371,1.241)*(1.38-.931*t),H=n(.143,.526)
      const P=[p[0]+L*cos(yaw),p[1]+H,p[2]+L*sin(yaw)]
      const tinting=n(.816,1.149),shade=tint(hue,tinting)
      g.rod(p,P,.0125,.0051,col,close?5:3,27,ao)
      // A few fuller tangles higher in the stand and individual leaves close up.
      if(u>.234||t>.817){
        const span=n(.821,1.741)
        plume(P[0],P[1],P[2],span,span*.846,yaw,n(.717,1.89),n(-.621,.617),tinting,4)
      }
      if(!close)continue
      for(let k=0;k<(i%3===1?3:2);k++){
        const T=k===0?1:d(.424,.882)
        const pt=p.map((v,axis)=>mix(v,P[axis],T))
        twig(pt,yaw+d(-.234,.163)+(k===0?0:k===1?1:-1)*d(.82,1.31),
          d(.381,.821),d(.093,.431),shade,ao)
      }
    }
  }
}
