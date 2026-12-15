// In the outer whorl the stalk of each petal flares into a broad
// translucent blade. Inward, the blades curl into a cup and obscure part
// of the stamens. Height, overlap, ruffling and opening vary by flower.
import {Petal,Green,Pollen} from './surfaces.js'
import {TAU,PI,cos,sin,mix,tint,abs,random,clamp} from './math.js'

const pigment=(a,b,f)=>{
  const tone=shift=>Math.round(mix((a>>shift)&255,(b>>shift)&255,f))<<shift
  return tone(16)+tone(8)+tone(0)
}
function ring(g,at,radius,y,palette,phase,seed){
  const [hue,base]=palette
  const bands=[[.032,.408,base],[.321,.673,hue],[.5,.7,base],
       [.712,.623,hue],[.94,.391,hue],[.741,.087,base],[.062,0,base]]
  const n=15
  const start=g.count
  for(let j=0;j<bands.length;j++){
    const [r,h,color]=bands[j]
    for(let k=0;k<=n;k++){
      const a=k*TAU/n,q=.047*sin(5*a+phase)+.052*cos(7*a+j)
      const t=r*(1+q)*radius,ny=j<2?.887:j>4?-.758:.736
      g.v(...at(t*sin(a),y*(h+q),t*cos(a)),.692*sin(a),ny,.692*cos(a),
        tint(color,.928+.079*seed()),Petal,k/n,j/6,j===4||j===2?.99:.81)
      const i=start+j*(n+1)+k
      if(k&&j)g.quad(i-n-2,i-n-1,i,i-1)
    }
  }
}

export function peony(g,rng,palette,quality) {
  const [rim,centre]=palette
  const tilt=(rng()-.44)*.995,roll=(rng()-.548)*.941
  const scale=.097+.029*rng()
  const at=(x,y,z)=>{
    const height=y+tilt*x+roll*z
    return [scale*(x-tilt*y),scale*height,scale*(z-roll*y)]
  }
  const phase=rng()*TAU,R=random(Math.floor(phase*702099)+173)
  const double=R()>.637,open=R(),half=R()<.132
  const radius=half?.596:.785+.216*open
  const elev=(half?1.389:1.02-.271*open)
  if(!quality)return ring(g,at,radius,elev,palette,phase,R)

  const fine=quality>=2,macro=quality===3
  const whorls=[
    // number, breadth, reach, height, incurve, reflex and centre stain
    [5,.687,1.052,.396,.046,.18,.048],
    [6,.643,.922,.531,.116,.102,.12],
    [6,.57,.761,.711,.196,.074,.179],
    ...(double?[[7,.432,.59,.73,.166,.039,.24]]:[]),
    ...(double?[[8,.342,.399,.779,.193,.018,.38],[10,.219,.264,.804,.102,.0,.44]]:[]),
  ]
  for(const [row,[n,width,reach,rise,bend,rollover,stain]] of whorls.entries()){
    const start=phase+row*2.4
    const q=row/(whorls.length-1)
    for(let j=0;j<n;j++) {
      const a=start+TAU*(j+.238*R())/n,c=cos(a),s=sin(a)
      const h=rise*elev*(.827+.333*R())+(double?.188:-.009)*q
      const d=radius*reach*(.909+.176*R())*(double?.939:1.087)
      const b=bend*(.961+.285*R())+.118*(1-open)+.052*q
      const w=width*(.845+.295*R())*(half?.883:1)
      const yaw=(R()-.53)*.58,twist=R()-.51,toss=R()-.5
      const shift=R()*TAU,curve=.032+R()*.086
      const hue=tint(pigment(rim,centre,stain+R()*.19),.924+.148*R())
      const crest=R(),fold=R(),veins=R()*19
      if(!fine && row>3 && j%2!==0)continue
      const nx=macro?44:fine?18:7,ny=macro?14:fine?7:3
      const first=g.count
      const shape=(u,V)=>{
        const t=2*u-1,t2=t*t
        const rim=.983-.218*t2-.185*t2*t2-.037*Math.exp(-t2*119)*crest
        const waves=.024*sin(9*t+shift)+.013*sin(18*t-shift)+.011*sin(27*t+shift)
        const notch=.026*Math.exp(-80*(t-.3*toss)**2)
        const v=V*(rim+(waves-notch)*V*V)
        const span=Math.sin(.682*PI*v)**.721
        const x=w*t*(.035+.973*span)+yaw*v*.312
        const stroke=sin(17.2*t+.84*shift)+.37*cos(23*t+shift)
        const crinkle=v*v*(.54+.46*q)*(.016*stroke+.017*cos(t*9.7+shift+v*1.8))
        const curl=t2*(.183+.052*twist)*v
        const h1=h*(v**1.208+.162*v*(1.-v))+curl+v*x*twist*.343+crinkle
        const y=h1-rollover*(1.173*open+.46)*v**4.17+.077*q*v
        const round=sin(PI*v)
        const z=.016+d*(v+.197*round)-b*v*v*(.411+q*.54)
            -t2*v*(.135+.13*(1-q))+.054*q*span+v*x*.134
            +.021*fold*stroke*v*v+curve*round
        return at(x*c+z*s,y,z*c-x*s)
      }
      g.patch(nx,ny,shape,hue,Petal,.993,.993,(u,v)=>.563+.425*v**.7+.013*cos(13*u+veins),true)
      for(let k=first;k<g.count;k++){
        const v=1-g.uv[k*3+1],u=g.uv[3*k]-.5
        const spot=clamp((1.-v*1.189-u*u*1.17))
        const depth=spot*spot*(.331+.526*q)
        const col=pigment(hue,centre,depth)
        g.c[k*4]=col>>16;g.c[k*4+1]=col>>8&255;g.c[k*4+2]=col&255
      }
    }
  }
  // Five green sepals wrap the attachment, and a ring of filaments
  // terminates in curved pollen sacs around three separate carpels.
  if(fine)for(let i=0;i<5;i++){
    const a=TAU*i/5+phase
    g.patch(6,5,(u,v)=>{
      const l=.178*(u*2-1)*sin(PI*v),r=.021+.48*v
      return at(l*cos(a)+r*sin(a),-.059+.091*v**1.7+.042*abs(2*u-1),r*cos(a)-l*sin(a))
    },0x69803a,Green)
  }
  const number=fine?double?31:88:23
  const level=double?.604:.586
  for(let i=0;i<number;i++){
    const a=2.39996*i+phase,r=.061+Math.sqrt(R())*(double?.102:.255)
    const h=(level+.058*R()-.121*r)*elev
    const end=at(r*cos(a),h,r*sin(a))
    const base=at(.067*cos(a),.072,.067*sin(a))
    const near=at(.66*r*cos(a+.14),.742*h,.66*r*sin(a+.14))
    const color=tint(0xf5b332,.86+.253*R())
    if(fine){
      g.pipe([base,near,end],.000713,tint(0xfdda78,.83+.16*R()),4,Pollen)
      g.orb(...end,.00103,.00299,.00102,color,Pollen,6,4)
    }else g.rod(base,end,.00061,.00168,color,4,Pollen)
  }
  if(fine)for(let i=0;i<3;i++){
    const a=i*TAU/3+phase
    const eye=at(.056*cos(a),level*elev,.056*sin(a))
    g.rod(at(0,.116,0),eye,.0041,.00296,0xb9ab65,7)
    g.orb(...eye,.0041,.00397,.0042,0xbb475f,Pollen,9,5)
  }
}

export function peonyBud(g,tone,quality) {
  const n=quality===3?37:quality===2?22:quality?10:6
  const radius=.034
  g.lathe(0,0,[[-.009,.004],[.002,.019],[.02,.029],[.046,.033],[.067,.026],[.084,.014],[.087,.0]],
    tone,Petal,n)
  if(!quality)return
  for(let i=0;i<9;i++){
    const a=TAU*i/9
    const green=i%2===0
    const width=green?.697:.92,height=green?.041+.026*sin(i*3):.071+.012*cos(i*2)
    g.at(0,0,0,a,()=>{
      g.patch(quality>=2?11:5,quality>=2?10:4,(u,v)=>{
        const t=u*2-1,y=height*v
        const r=radius*(.417+.649*sin(1.01*PI*(.1+v*height/.092)))+(green?.0014:0)
        const dir=t*width*sin((.03+.967*v)*PI)**.681+v*.6
        return [r*sin(dir),y+.011*v*t*t,r*cos(dir)+.0023*sin(7*v)*t]
      },green?0x6c8731:tone,green?Green:Petal,1,1,(u,v)=>.55+.423*v)
    })
  }
}
