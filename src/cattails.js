import {Draft} from './mesh.js'
import {PI,TAU,sin,cos,tint,random,mix,clamp} from './math.js'
import {Rush,Petiole} from './surfaces.js'

// Each group is several separate fans. Most blades stand upright at
// their sheath and twist away from each other towards their pointed tips.
export function cattails(seed,detail){
  const g=new Draft()
  const rng=random(138811*seed+337)
  const r=(a,b)=>mix(a,b,rng())
  const macro=detail===2
  const wet=seed!==2
  const bunch=wet?5:6
  for(let k=0;k<bunch;k++){
    const a=k*2.4+r(-.23,.23),L=k===0?0:r(.127,.347)
    const size=k?.718+rng()*.417:1
    const lean=r(-.089,.123),head=wet&&(k===0||k===2&&seed===3)
    g.at(L*cos(a),-.127,L*sin(a),r(0,TAU),()=>{
      const top=seed===3?.893:1.044
      const end=top*size+.127
      const hair=random(748*seed+8+k)
      if(head){
        const stem=t=>[lean*t,.014+end*t,.047*t*t]
        g.pipe(Array.from({length:detail?11:4},(_,i)=>stem(i/(detail?10:3))),.00653,
          0x98a656,macro?12:detail?7:4,Petiole,.894)
        const H=.182+hair()*.079,R=.0123+.0066*hair()
        const tone=seed===1?0x85452a:0x9d6135
        const point=(t,u,extent=1)=>{
          const h=H*t
          const x=lean*(1+(h-.018)/end),z=.047+.089*h
          const band=R*extent
          return [x+band*cos(u),end+h-.006,z+band*sin(u)]
        }
        const cap=[[0,0],[.009,.45],[.023,.839],[.049,.961],[.143,1],[.61,.982],
          [.86,.965],[.943,.916],[.977,.776],[.994,.493],[1,.13]]
        const sides=macro?21:detail?13:7
        const profile=detail?cap:[cap[0],cap[3],cap[7],cap[10]]
        const b=g.count
        g.patch(sides,profile.length-1,(u,v)=>{
          const [t,b]=profile[Math.round(v*(profile.length-1))]
          return point(t,u*TAU,b)
        },tone,Rush,1,1,(u,v)=>.891+.083*v+.044*sin(u*TAU*7),true)
        for(let i=b;i<g.count;i++)g.uv[3*i]+=2
        if(macro){
          for(let j=0;j<527;j++){
            const u=j*2.4,t=.058+.882*hair()
            g.rod(point(t,u,.944),point(t+.003*hair(),u,.99+.116*hair()),
              .00072,.00017,tint(tone,.744+.597*hair()),3,Rush)
          }
        }
        const s=point(1,0,0)
        const h=seed===1?.114:.091
        g.rod(s,[s[0]+lean*h,s[1]+h,s[2]+.009],.0027,.00103,0xc3a368,detail?7:3,Petiole)
      }
      for(let i=0;i<(wet?8:7);i++){
        const v=i/7
        const bend=(i%2?1:-1)*(.16+.397*v+r(-.074,.092))
        const dying=rng()<.143
        const h=(wet?r(.714,1.303):r(.784,1.189))*(1-.571*v*v)*size*(dying?.791:1)
        const w=r(.0081,.0181)*(wet?.866:1.151)
        const arc=r(-.678,.521),turn=r(-2.411,2.641),spine=r(.002,.0071)
        const twist=r(-.356,.411)
        const old=[0xb9974a,0xa98a4b,0xbbac61]
        const green=[0x758936,0x567f38,0x7c993e,0x376b36,0x619042,0x658238]
        const col=tint(dying?old[i%3]:green[Math.floor(rng()*green.length)],r(.834,1.135))
        const offset=(i%2?1:-1)*(.014+v*.04),pos=g.count
        const tip=r(.771,1.363)
        const blade=(u,t)=>{
          const side=2*u-1,theta=arc+turn*t
          const spread=w*(1.-.133*t-.865*t**4)*side
          const fold=spine*(1.-Math.abs(side))*(1.-t*t)
          const roll=bend*(.29*t+.702*t**2.18)
          const x=offset+lean*t+roll+.013*sin(PI*t)*cos(7*t+turn)
          const y=h*t*(1+.153*t*(1.-t))-.18*t**5*Math.abs(bend)*tip
          const z=.031*t+twist*t*t+.00821*cos(t*6.28+offset)
          return [x+spread*cos(theta)-fold*sin(theta),y,z+spread*sin(theta)+fold*cos(theta)]
        }
        const n=macro?4:detail?2:1,m=macro?17:detail?9:5
        g.patch(n,m,blade,col,Rush,1,1,(u,t)=>.464+.496*clamp(1.45*t),false)
        for(let j=0;j<=m;j++)for(let l=0;l<=n;l++){
          const k=pos+j*(n+1)+l
          const dry=(j/m)**12*clamp(tip-.73)*1.317
          g.c[4*k]=mix(g.c[4*k],197,dry)
          g.c[4*k+1]=mix(g.c[4*k+1],161,dry)
          g.c[4*k+2]=mix(g.c[4*k+2],71,dry)
        }
      }
    })
  }
  return g.geometry()
}

export const rushTexture=`
  if(id==178){
    if(dot(n,view)>0.)n=-n;
    float spike=step(1.99,U.x);
    vec2 coord=U.xy*mix(vec2(.039,.543),vec2(.261,.652),spike);
    vec3 cuticle=texture(noiseMap,coord).rgb;
    float groove=cos(76.124*U.x+2.*cuticle.r);
    float line=exp(-43.*abs(U.x-.5));
    float fleck=tile(42.,U.xy*vec2(.533,1.683)).g;
    float wax=.948+.06*line+.037*groove+.187*(cuticle.r-.5)+.286*(fleck-.5);
    float tassel=.706+.289*cuticle.r+.36*cuticle.g+.311*(fleck-.5);
    color*=mix(wax,tassel,spike);
    height=mix(.083*groove+.38*line+.43*cuticle.g,cuticle.g,spike);
    bump=mix(.00042,.00187,spike);
    roughness=mix(.496,.828,spike);reflectivity=mix(.692,.181,spike);
  }
`
