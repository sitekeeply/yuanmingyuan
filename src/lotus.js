import {padShape} from './spread.js'
import {leafSurface,shadeLeaf} from './lamina.js'
import { Draft } from './mesh.js'
import { PI,TAU,cos,sin,random,clamp,mix,tint } from './math.js'
import { Pad, LotusPetal,Pollen,Dew,Petiole } from './surfaces.js'

export function pads(seed,detail) {
  const g=new Draft(),rand=random(seed*7835+52),r=(a,b)=>a+(b-a)*rand()
  const raised=seed%3!==0
  const [y,R,tilt,cup]=padShape[seed],phase=r(0,TAU),lean=r(.014,.092)
  const stem=t=>[(1-t)*lean*(1-1.61*t),-.476+t*(y+.477),.065*(1-t)]
  const rings=detail?7:2,macro=detail===2
  const stalk=Array.from({length:rings+1},(_,i)=>stem(i/rings))
  if(raised){
    g.pipe(stalk,.00667,0x728235,macro?13:detail?8:4,Petiole,.94)
    if(macro){
      for(let i=0;i<95;i++){
        const a=2.4*i,[x,Y,z]=stem(.42+i*.0059)
        g.rod([x+.0052*cos(a),Y,z+.0052*sin(a)],[x+.00774*cos(a),Y-.00147,z+.00774*sin(a)],
            .00086,.000131,0x665b26,4)
      }
    }
  }
  const point=leafSurface(seed,detail,R,phase,y,tilt,cup)
  // Extra support rings follow the convex lip and the nearly vertical
  // petiole. Keep the actual silhouette independent of the zoom level.
  const n=macro?208:detail?79:39,m=macro?26:detail?10:4
  const col=[0,0x4c793b,0x608b37,0x357456,0x559143,0x3c7747,0x387047][seed]
  const base=g.count,radial=v=>.5+.5*cos(PI*v)
  const radii=Array.from({length:m+1},(_,i)=>radial(i/m))
  g.patch(n,m,(u,v)=>point(u,radial(v)),col,Pad,1,1,
    (u,v)=>.986-.021*cos(19*u*TAU)-.119*v*v,true)
  shadeLeaf(g,base,n,m,radii,seed,phase,point)
  if(detail===2&&seed%3!==1){
    const R=random(seed*317+59)
    function pearl(u,v,size) {
      const [x,y,z]=point(u,1-v)
      g.orb(x,y+.451*size,z,size,size*.743,size,0x9ec478,Dew,11,7)
    }
    for(let j=0;j<13;j++){
      const u=R(),v=.095+.855*R()
      pearl(u,v,.00068+.00331*R()**2)
    }
    pearl(.78,.995,.0092)
    pearl(.62,.961,.00373)
  }
  return g.geometry()
}
export function lotusBud(seed,quality) {
  const detail=!!quality,macro=quality===2
  const g=new Draft(),rand=random(5921+seed*7386),r=(a,b)=>a+(b-a)*rand()
  const bud=seed===0,seedpod=seed===4,light=seed===3
  const y=bud?.928:seedpod?.83:.882
  const m=detail?11:3
  const stem=t=>[.074*(1-t)+.025*sin(TAU*t),-.12+t*(.126+y),-.079*(1-t)+.024*sin(PI*t)]
  g.pipe(Array.from({length:m+1},(_,i)=>stem(i/m)),.0065,0x677b35,macro?16:detail?9:5,Petiole,.956)
  if(macro) {
    for(let i=0;i<141;i++){
      const a=i*2.4,[x,b,z]=stem(.167+i*.00581)
      g.rod([x+.0051*cos(a),b,z+.0051*sin(a)],
        [x+.0076*cos(a),b-.0016,z+.0076*sin(a)],.00083,.00012,0x6f682b,5)
    }
  }
  const open=[0,1,.572,.825,0,.87,.345][seed]
  // A short flaring green neck and four protective outer sepals wrap
  // the base of the corolla. The yellow receptacle sits inside the cup.
  g.lathe(0,0,[[y-.039,.0064],[y-.018,.0066],[y-.008,.0088],[y-.003,.0131],[y+.001,.0169],[y+.005,0]],
    0x94a34a,Petiole,detail?23:8)
  if(!seedpod){
    for(let j=0;j<4;j++){
      const a=j*PI*.5+.34
      g.at(0,y-.006,0,a,()=>{
        const tx=g.count
        g.patch(macro?13:6,macro?14:5,(u,v)=>{
          const t=u*2-1,h=sin(PI*v)
          const x=.021*t*(.21*(1.-v)+.92*h**.78)
          const z=.006+.014*h+(bud?.026:.047*open+.011)*v-.009*t*t*h
          return [x,.011*v*v+(1.-open)*.071*v+.011*t*t*h+.002*h**.86,z]
        },0xffffff,LotusPetal,.743,.951,(u,v)=>.762+.233*v,true)
        for(let k=tx;k<g.count;k++){
          const v=g.uv[3*k+1],s=clamp((v-.24)*1.57)
          g.c[k*4]=mix(219,137,s)
          g.c[k*4+1]=mix(219,172,s)
          g.c[k*4+2]=mix(182,39,s)
        }
      })
    }
  }
  if(!bud){
    // The cup encloses the filament bases, and overlaps the tips of
    // the sepals. Viewed from above there is no gap around the stalk.
    g.orb(0,y+.003,0,.029,.011,.028,0xe2b652,Pollen,macro?33:13,macro?14:6,.91)
    if(detail){
      for(let j=0;j<13;j++){
        const a=TAU*j/13,h=.017+.0053*sin(j*1.538)
        g.at(0,y,0,a,()=>{
          g.orb(0,h*.391,.022,.009,h*.471,.014,0xf8cf63,Pollen,9,5,.796)
        })
      }
    }
    const H=seedpod?.052:.061,R=seedpod?.042:.0197
    g.lathe(0,0,[[y+.002,.006],[y+.01,.012],[y+H-.036,R*.552],[y+H-.016,R*.837],
      [y+H-.01,R*.982],[y+H-.003,R],[y+H,R*.957],[y+H+.0022,.0]].sort((a,b)=>a[0]-b[0]),
      seedpod?0x8a9838:0xeab82a,seedpod?0:Pollen,detail?34:11)
    if(detail){
      for(let i=0;i<21;i++){
        const a=i*2.3996,d=.823*R*Math.sqrt(i/21),x=d*cos(a),z=d*sin(a)
        g.orb(x,y+H+.0003,z,R*.173,.00149,R*.172,seedpod?0x485d1c:0xc7840f,0,8,4)
        g.orb(x,y+H+.00196,z,R*.103,R*.073,R*.111,seedpod?0x849c3e:0xc9ab27,0,9,6)
        g.orb(x,y+H+.0019+R*.066,z,R*.041,R*.026,R*.045,0x714320,0,6,4)
      }
    }
  }
  if(seedpod)return g.geometry()
  // The blade bows away from the centre, then tapers to a single tip.
  // Neighboring whorls start in the gap left by the outer set.
  const tilt=r(-.129,.159)
  const whorls=bud?[[4,.036,.094,.042],[5,.022,.136,.039]]:
    [[4,.136,.052,.051],[5,.139,.086,.051],[5,.112,.095,.041],[4,.076,.082,.032]]
  for(let [index,[count,reach,rise,width]] of whorls.entries()){
    const phase=r(0,TAU)
    for(let i=0;i<count;i++){
      const a=(i+r(-.063,.063))/count*TAU+phase
      const height=rise*r(.87,1.105)+(1-open)*reach*(bud?.027:.815)
      const size=reach*open*r(.901,1.121)
      const turn=r(-.011,.011),k=rand(),twist=r(-1,1)
      const n=macro?21:detail?9:3,m=macro?36:detail?14:5,b=g.count
      g.at(0,y,0,a,()=>{
        g.patch(n,m,(u,raw)=>{
          const v=raw+raw**3*(1-raw)*.779
          const t=u*2-1
          const span=Math.max(0,sin(PI*(v*.978+.022*v*v)))**(bud?.723:.641)
          const wx=width*t*(.108*(1.-v)+.92*span)+turn*v*v
          const side=t*t*span*(1.-.841*v*v)
          const radius=bud?.006+.003*v+reach*span*(1.-.516*t*t):
             .004+size*v+(.012+.018*k)*span-side*(.019+.011*(1-open))
          const lip=index===0?.012:.004
          const fringe=(.00098*sin(v*24+phase+t*4)+.00049*sin(v*39+9*t+phase))*span
          const vein=.00244*Math.exp(-58*t*t)*span
          const pleat=(sin(7*t+1.33*v+phase)*.0024+.0018*cos(12*t-v*3.754))*span
          const tip=sin(9*v+phase)*.0042*(1-t*t)*v
          const flutter=.00164*cos(5*v+.86*phase)*span
          const h=height*(bud?v:v**(1.+.34*open))+.012*side+.0063*v**5+
             tilt*(wx*cos(a)+radius*sin(a))-lip*v**6+
             .00265*sin(t*3+phase)*span*v+wx*twist*v*.451
          return [wx+fringe*t+flutter,h+pleat+tip+vein,radius+.77*vein-.69*pleat+.41*fringe]
        },0xffdcd3,LotusPetal,.976,.981,(u,v)=>.663+.331*v**.712,true)
      })
      for(let j=0;j<=m;j++)for(let h=0;h<=n;h++){
        const t=h/n*2-1,v=j/m
        const blend=clamp(.041+k*.127+v**2.34*.921+t*t*.084)
        const green=bud&&index===0?1-clamp(v*1.791):0
        const o=(b+j*(n+1)+h)*4
        const stain=blend*(light?.089:seed===5?.53:.901)
        g.c[o]=mix(255-23*stain,107,green)
        g.c[o+1]=mix(242-128*stain,142,green)
        g.c[o+2]=mix(221+v*22-48*stain,58,green)
      }
    }
  }
  if(!bud)for(let k=0;k<(macro?218:detail?69:17);k++){
    const a=k*2.4+r(-.105,.105),fraction=r(0,1)
    const l=.022+.024*fraction,h=y+.061-fraction*.012+.0046*sin(3*a)+r(-.0069,.0048)
    const tip=(d,z=0)=>[d*cos(a)-z*sin(a),d*sin(a)+z*cos(a)]
    const [x,z]=tip(l,r(-.004,.004))
    const [u,v]=tip(l*.531,r(-.002,.002))
    const start=[u,y+.006,v],end=[x,h,z]
    if(!macro){
      g.rod(start,end,.00169,.00103,0xf9bd3f,4,Pollen)
      if(detail)g.orb(x,h,z,.00199,.00568,.00197,tint(0xf6bd23,r(.86,1.164)),Pollen,6,4)
      continue
    }
    const [j,t]=tip(l*.726,r(-.004,.004))
    const [dx,dz]=tip(.002+.003*fraction,r(-.003,.003))
    const below=[x-dx,h-.0068,z-dz],tipEnd=[x+dx*.19,h+.0012,z+dz*.19]
    const p=[j,h-.016,t]
    const r0=r(.00053,.000936)
    g.pipe([start,[(j+u)*.5,y+.016,(t+v)*.5],p,below],r0,tint(0xffd45c,r(.859,1.05)),6,Pollen)
    const c=tint(0xffb620,r(.831,1.104))
    g.rod(below,end,.00164,.00118,c,8,Pollen,.827)
    g.rod(end,tipEnd,.00112,.000931,c,7,Pollen)
    g.orb(x-dx,h-.0068,z-dz,.00155,.00168,.00157,tint(c,.894),Pollen,8,5,.772)
    g.orb(...tipEnd,.00137,r(.00128,.00206),.00134,0xffedb7,Pollen,8,5)
  }
  return g.geometry()
}
export const backlit=`
  if(id==177) {
    vec2 fibre=texture(noiseMap,U.xy*vec2(.041,.248)).rg;
    float rib=.5+.5*sin(75.3982*U.x+.191*sin(6.283*U.y));
    color*=vec3(1.074,1.081,1.141)*(.791+.117*rib+.278*fibre.r);
    height=.63*fibre.g+.37*rib;
    roughness=.52;reflectivity=.731;
    bump=.000337;
  }
  if(id==48||id==49||id==50||id==109){
    bool front=dot(view,n)<.0;
    if(!front)n=-n;
    if(id==48){
      vec2 p=U.xy-vec2(.498047,.511719);
      float r=length(p);
      float net=tile(48.,U.xy).a;
      vec3 dust=texture(noiseMap,U.xy*.578+vec2(.37,.182)).rgb;
      float mottled=dot(tex,vec3(.316,.593,.091));
      float ribs=clamp(5.93*(tex.r-tex.g*.588)-.141+net*.748,.0,1.);
      float age=smoothstep(.454,.49,r+.019*(dust.g-.496));
      float mid=smoothstep(.006,.029,r);
      vec3 pigment=mix(tex,vec3(mottled),.532)*vec3(2.842,2.103,2.949);
      // A water-repellent, light blue-green upper surface. The veins
      // catch light on the lower surface and indent the upper one.
      color*=mix(vec3(.97),pigment,.858)*(.868+.129*grain+.122*dust.b);
      color+=vec3(.112,.091,.058)*(ribs*(front?.194:.697)+net*.394);
      color=mix(vec3(.816,.838,.372),color,.454+.546*mid);
      color=mix(color,vec3(.526,.455,.165),.14*age);
      color*=1.-.276*smoothstep(.854,.996,dust.b)*(.46+.54*age);
      if(!front)color=color*vec3(1.042,.986,.916)+vec3(.061,.047,.083);
      float cell=smoothstep(.56,.763,dust.b)*.134;
      bump=.00068;
      height=tex.r*.561+cell+(front?-1.:1.)*(ribs*.63+net*.492);
      roughness=front?.561+.144*(dust.g-.5):.694;
      reflectivity=front?.913:.559;
    }
    if(id==49||id==109) {
      vec3 fibre=tile(float(id),U.xy*.97+.015).rgb;
      vec2 uv=vec2((U.x-.5)*(1.22-.67*U.y)+.5,U.y);
      float rib=texture(noiseMap,uv*vec2(.312,.0027)).r;
      float wax=1.-abs(dot(n,view));
      vec3 tone=id==49?vec3(.963,1.0,.967):vec3(.979,1.,1.);
      float luma=dot(fibre,vec3(.418,.471,.111));
      color*=tone*(1.09+.083*rib)*mix(vec3(luma),fibre,id==49?.41:.72);
      color+=vec3(.059,.038,.041)*wax*wax;
      if(id==109){
        float vein=sin(113.*uv.x+.52*sin(uv.y*4.41)+3.1*uv.y);
        float variation=tile(42.,U.xy*vec2(2.631,1.744)).g;
        float pale=smoothstep(.51,.799,.55*variation+.33*rib+.11*vein);
        color*=.966+.017*vein+.071*variation;
        color+=vec3(.023,.05,.037)*pale;
      }
      bump=.000361;height=fibre.g+.107*rib;
      roughness=.612;reflectivity=.386;
    }
    if(id==50){
      float spine=exp(-67.*abs(U.x-.5));
      float rib=cos(59.*(U.y-.68*abs(U.x-.5)));
      vec3 cuticle=tile(50.,U.xy*.985+.007).rgb;
      color*=vec3(.819,.956,1.036)*(.356+cuticle.g*1.84+.116*spine+.092*grain+.019*rib);
      height=cuticle.g;bump=.000293;
      roughness=.518;reflectivity=.771;
    }
  }
`
