// Interpretive occupants of Yangquelong. Model at actual scale, head
// facing -Z. The cape, hackles, folded primaries and tail train overlap
// and each vane has its own coordinates. Both birds rest on the perch.
import * as T from 'three'
import {PI,TAU,cos,sin,abs,sqrt,random,min,mix,tint,clamp,smooth} from './math.js'
import {Draft} from './mesh.js'
import {curve} from './mouldings.js'
import {ground} from './world.js'
import {Cloth,Plain} from './surfaces.js'

const pair=[-1,1]
const gold=0xffbc2a, ebony=0x2d251e, scarlet=0xad2720, horn=0xd79a56
// Wide vanes and the narrower golden sickles near the rump.
const train=21
function tail(g,R,hen){
  for(let i=-6;i<=6;i++){
    const s=i/6,a=abs(s),L=(hen?.357:.657)*(1-.535*a**1.42)*(.973+R()*.045)
    const x=s*.051,z=.118,y=.189-.047*a
    const c=tint(hen?0xb79063:0xbf8b59,.799+.131*R()+.12*(1.-a))
    const r=.022+.006*R(),drop=.531+.127*a
    g.patch(8,19,(u,t)=>{
      const q=2*u-1
      const w=r*q*(.658+.387*sin(PI*t))*sqrt(1-t**16)
      const bend=L*t*(drop-.152+.164*t)
      return [x+.025*s*t+w*(1.-a*.524),y-bend-.005*q*q-w*s*.984+.003*sin(6.4*t),z+L*t]
    },c,train,1,1,(u,v)=>.713+.273*v,true)
  }
  if(hen)return
  for(let i=0;i<27;i++){
    const side=i%2?1:-1,S=R(),x=side*(.006+.039*S)
    const y=.226-.022*S,z=.106+.021*R(),L=.098+.076*R()
    g.patch(4,7,(u,v)=>{
      const d=2*u-1
      return [x+.011*d*sin(PI*v)**.588+.006*side*v,
        y-.013*v-.063*v**1.721-.002*d*d-.003*d*side,z+L*v]
    },tint(i<11?0xd0491b:gold,.788+.282*R()),Cloth,1,1,.891,true)
  }
}

function body(R,hen){
  const g=new Draft()
  const rusty=hen?0xbb8552:scarlet
  // Shoulder, keel, belly and rump merge in a single smooth ring surface.
  const spine=curve([[-.175,.198,.001,.003],[-.165,.203,.033,.048],[-.136,.208,.062,.082],
    [-.083,.195,.089,.091],[-.047,.182,.097,.095],[.012,.174,.091,.093],
    [.076,.164,.074,.079],[.148,.162,.046,.055],[.196,.167,.015,.019]],4)
  const back=(theta,i,off=0,down=0)=>{
    const f=clamp(i,0,spine.length-1),j=min(Math.floor(f),spine.length-2)
    const [z,y,a,b]=spine[j].map((v,k)=>mix(v,spine[j+1][k],f-j))
    return [(a+off)*cos(theta),y+(b+off)*sin(theta)-down,z]
  }
  g.patch(39,spine.length-1,(u,v)=>back(u*TAU,v*(spine.length-1)),rusty,Plain,1,1,(u,v)=>.712+.246*sin(PI*v))
  for(let i=0;i<768;i++){
    const a=TAU*R(),t=2+R()*23.6
    const W=.068+.069*R(),L=1.937+R()*2.119
    const c=hen?i%4===0?0x644329:i%3===0?0xd4ae72:0xa47343:
      sin(a)>.44?0x19625a:t<13?0xd42e1d:0xb21a14
    g.patch(4,4,(u,v)=>{
      const w=((u-.5)*2)*sin(PI*v)**.399
      return back(a+W*w,t+v*L,.0009+v*.0029-.0013*w*w,v*.0037)
    },tint(c,.843+.211*R()),Cloth,1,1,(u,v)=>.686+.273*v)
  }
  // Thighs emerge from the downy lower body. Long toes oppose a shorter
  // hind toe on the other side of the branch.
  for(let s of pair){
    const a=s*.021
    const toe=[a*.467,.032,-.013+s*.027]
    const heel=[s*.039,.097,.024+s*.01]
    const hip=[s*.046,.164,-.023]
    g.rod(hip,heel,.041,.016,rusty,12)
    g.orb(...heel,.016,.016,.016,tint(rusty,.804),Plain,11,7)
    g.rod(heel,toe,.0073,.0057,horn,10)
    for(let i=0;i<=9;i++){
      const t=i/10,A=heel.map((v,j)=>mix(v,toe[j],t))
      g.rod(A,[A[0],A[1]-.0038,A[2]],.0074,.0068,tint(horn,.83+.27*R()),7)
    }
    for(let i=-1;i<=1;i++){
      const dx=i*.014,z=toe[2],x=.046
      g.pipe([toe,[.018,.033,z+dx*.33],[.031,.023,z+dx],[x-.009,.009,z+dx]],.00367,horn,7)
      g.rod([x-.009,.009,z+dx],[x-.012,-.008,z+dx],.00356,.00042,ebony,6)
    }
    g.pipe([toe,[-.019,.029,toe[2]],[-.033,.012,toe[2]-.002],[-.034,-.003,toe[2]-.002]],.004,horn,7)
    // Folded wing. The primaries project well beyond the closed covert fan.
    for(let layer=0;layer<4;layer++){
      const N=layer===0?10:8
      for(let j=0;j<N;j++){
        const q=j/(N-1)
        const z=-.057+.028*R()
        const len=(.239-.049*layer)*(.915+.126*R())
        const w=.011+.006*R()
        const c=hen?(j%3===1?0x5f4736:0x9f7445):
          layer===0?(q>.536?0x966442:0x322c27):layer===1?0x244466:layer===2?0x194664:0x833a2a
        g.patch(6,11,(u,v)=>{
          const k=(u*2-1),span=k*w*sin(PI*v)**.389
          const X=.084+.022*sin(PI*v)-.046*v**1.816+.0038*layer
          const Y=.166+.081*q+.0025*layer-.071*v+.011*sin(PI*v)
          return [s*(X-.025*(q-.359)**2-.0025*k*k),Y+span,z+v*len]
        },tint(c,.813+.379*R()),Cloth,1,1,(u,v)=>.799+.198*v,s<0)
      }
    }
  }
  tail(g,R,hen)
  // Small overlapping coverts hide the roots of the blue feathers.
  for(let s of pair)for(let i=0;i<66;i++) {
    const t=R(),v=R(),l=.038+.025*R()
    const c=hen?(t<.531?0x735434:0xb78753):t>.66?0x513c31:0x604239
    g.patch(4,6,(u,q)=>{
      const d=2*u-1,r=q-.486
      return [s*(.095-.031*v*v+.008*q+.004*t-.002*d*d),
        .166+.087*v+.01*d*sin(PI*q)**.534-r*.017,-.087+.058*t+l*q]
    },tint(c,.81+.49*R()),Cloth,1,1,.926,s<0)
  }
  return g.geometry()
}

function neck(R,hen){
  const g=new Draft(),raw=hen?0x996237:0xb43020
  const pivot=(t,a,r=0)=>{
    const v=clamp(t),w=.046+.017*v-.017*smooth(.58,1,v)
    return [(w+r)*sin(a),.048-.146*v,-.031+.073*v+(.053+.012*v+r)*cos(a)]
  }
  g.patch(34,9,(u,v)=>pivot(v,TAU*u),raw,0,1,1,1,true)
  for(let i=0;i<638;i++){
    const x=R(),t=R()*.803,a=TAU*x
    const c=hen?i%3===0?0x6a4d39:0x947344:t<.37?0x833921:0xba2e21
    g.patch(3,4,(u,v)=>{
      const m=2*u-1
      return pivot(t+.235*v,a+.098*m*sin(v*PI)**.517,.0027+v*.0039-.0018*m*m)
    },tint(c,.731+.418*R()),Cloth,1,1,.911,true)
  }
  // The black borders belong to each mantle feather, rather than to
  // concentric cylinders. The lower scallops sit on the shoulders.
  if(!hen)  for(let j=0;j<9;j++){
    const t=j/8
    for(let k=0;k<17;k++){
      const theta=(k/16-.5)*(3.55+.398*t)
      const h=R()*.0014
      for(let band=0;band<2;band++){
        const col=band?0xe99124:0x201e1a
        g.patch(6,5,(u,v)=>{
          const m=2*u-1,a=theta+.202*m*(.47+.59*sin(PI*(v*.913))**.357)
          const r=.055+.034*t+h+.0145*v-.002*m*m+.00287*band
          const y=.062-.108*t-(.023-.011*band)*v+.024*t*cos(a)-.021*abs(sin(a))+.0057*m*m
          return [r*sin(a),y,-.029+.069*t+r*cos(a)*1.361]
        },tint(col,.812+.244*R()),Cloth,1,1,(u,v)=>.856+.139*v,true)
      }
    }
  }
  return g.geometry()
}

function head(R,hen){
  const g=new Draft(),honey=hen?0x996542:0xe69c39,eye=0xffe58b
  const profile=curve([[-.002,-.026,.027,.038],[.021,-.036,.041,.055],
    [.042,-.045,.043,.056],[.061,-.044,.04,.054],[.084,-.042,.035,.045],
    [.096,-.041,.023,.036],[.103,-.041,.0001,.0001]],5)
  const cheek=(a,t,lift=0)=>{
    const b=clamp(t)*30,j=min(29,Math.floor(b))
    const [y,z,w,breadth]=profile[j].map((u,i)=>mix(u,profile[j+1][i],b-j))
    return [(w+lift)*sin(a),y,z+(breadth+lift)*cos(a)]
  }
  g.patch(38,30,(u,v)=>cheek(u*TAU,v),honey,Plain,1,1,.988)
  for(let i=0;i<747;i++){
    const a=R()*TAU,t=.252+.674*R(),m=R()*.091+.041
    const c=hen?t>.41?0x885439:0x694737:t>.673?gold:t<.346?0xa66327:0xcc913e
    const col=cos(a)<-.636&&t<.532?0x854922:c
    g.patch(3,4,(u,v)=>{
      const k=2*u-1
      return cheek(a+k*m*sin(PI*v)**.347-.063*sin(a)*v,t-.163*v,.0017+.00263*v-.0011*k*k)
    },tint(col,.726+.53*R()),Cloth,1,1,.957,true)
  }
  // Projecting upper and lower mandibles, with a turned-down tip.
  const beak=curve([[-.091,.045,.013,.018],[-.098,.044,.012,.016],[-.112,.043,.014,.009],
    [-.121,.041,.01,.006],[-.126,.035,.003,.0008]],4)
  g.patch(19,16,(u,v)=>{
    const [z,y,r,w]=beak[Math.round(v*16)]
    return [w*cos(u*TAU),y+r*sin(u*TAU),z]
  },0xe0ad65,Plain,1,1,.993,true)
  for(let s of pair){
    const line=beak.map(([z,y,,w])=>[s*(w+.00034),y-.0009,z])
    g.pipe(line,.00081,0x563525,5)
    g.orb(s*.011,.054,-.102,.002,.00127,.003,0x523f31,Plain,9,5)
    g.orb(.039*s,.059,-.068,.0051,.0088,.0123,0x633615,Plain,16,11)
    g.orb(s*.041,.06,-.068,.0048,.00721,.00871,0x533620,Plain,18,10)
    g.orb(s*.043,.06,-.068,.0036,.00637,.00698,eye,Plain,20,12)
    g.orb(s*.045,.06,-.069,.0021,.0042,.00432,0x110e0a,Plain,15,10)
    g.orb(s*.047,.0628,-.0692,.00073,.00093,.00088,0xfffff5,Plain,7,5)
  }
  for(let i=0;i<124;i++){
    const t=i/123,x=.039*(t*2-1)
    const L=(hen?.078:.171)*(.857+.326*R())*(1-.22*abs(t-.5))
    const w=.0031+.0036*R(),height=.091-.024*((t-.5)*2)**2+.007*R()
    g.patch(3,9,(u,v)=>{
      const y=height+.023*sin(PI*(v**.63))-.014*(1-v)**4-.037*v**2
      return [x*(.864+.516*sin(PI*v))+(u*2-1)*w*sqrt(1.-v**2),
        y-.0023*abs(u*2-1),-.101+v*L]
    },tint(hen?0xb98d58:0xefad18,.824+.313*R()),Cloth,1,1,.984,true)
  }
  return g.geometry()
}

export const plumage=`
#ifdef PHEASANT
  if(id==21||id==22){
    float u=U.x*2.-1.;
    float rachis=1.-smoothstep(.009,.046,abs(u));
    vec2 barb=vec2(abs(u),U.y-abs(u)*.163);
    float details=1.-smoothstep(.01,.227,length(fwidth(barb)));
    vec3 dust=texture(noiseMap,U.xy*vec2(.019,.018)).rgb;
    float line=1.-smoothstep(.0,.119,1.-abs(u));
    float fine=sin(barb.y*366.+barb.x*16.21+1.63*cos(barb.y*146.)+dust.r*4.74);
    if(id==21){
      vec2 cell=vec2(4.5*abs(u),U.y*49.-1.373*abs(u));
      cell+=.871*(texture(noiseMap,cell*.00151).rg-.5);
      vec2 grid=floor(cell);
      float colour=cellHash(grid);
      float brown=1.-smoothstep(.25,.496,length((fract(cell)-.5)*vec2(.862,1.3)));
      color*=.371+.587*brown+.452*colour;
      color=mix(color,vec3(.323,.202,.104),rachis*.638);
    }else{
      color*=.831+.291*U.y+.186*details*fine+.137*rachis+.16*(dust.b-.5)-.071*line;
    }
    float light=pow(1.-clamp(abs(dot(view,n)),.0,1.),3.);
    color*=.744+.419*texture(noiseMap,P.yz*.714+P.xx*.123).g;
    color*=1.+.237*light;
    roughness=.652;
    reflectivity=.36;
  }
#endif
`

export function birds(light){
  const material=new T.ShaderMaterial({uniforms:light.uniforms,defines:{PHEASANT:1},
    side:T.DoubleSide,vertexShader:light.surface.vertexShader,fragmentShader:light.surface.fragmentShader})
  const flock=[]
  for(let i=0;i<2;i++){
    const R=random(2569+31*i)
    const trunk=new T.Mesh(body(R,i===1),material)
    const mantle=new T.Mesh(neck(R,i===1),material)
    const crown=new T.Mesh(head(R,i===1),material)
    mantle.position.set(0,.278,-.118)
    trunk.add(mantle)
    crown.position.set(0,.28,-.123)
    trunk.add(crown)
    trunk.name=i?'红腹锦鸡 · 雌':'红腹锦鸡 · 雄'
    trunk.userData.animation=crown.userData.animation=true
    light.scene.add(trunk)
    const x=i===0?.31:-.166
    const u=(x+.23)/.943
    trunk.position.set(1732-3.463-1.253-.091*u,ground+1.431+.029*u,207+(i?4.471:-4.471)+x)
    trunk.rotation.y=Math.PI+(i?Math.PI+.228:-.271)
    trunk.scale.setScalar(i?.898:1.045)
    flock.push({trunk,crown,mantle})
  }
  return (p,time)=>{
    for(const [i,{trunk,crown,mantle}] of flock.entries()){
      trunk.visible=trunk.position.distanceToSquared(p)<41*41
      if(!trunk.visible)continue
      const t=time*(i?.887:1.173)+i*9.613
      const listen=smooth(.49,.74,sin(t*.91))
      const bend=smooth(.62,.96,sin(.91*t-3.27))
      const rot=.0014*sin(t*6.769)
      mantle.rotation.set(-.141*bend,.236*crown.rotation.y,.018*listen)
      mantle.position.y=.278+rot-.009*bend
      crown.rotation.set(-.448*bend+.041*sin(t*3.),(i?1:-1)*(.167+listen*.701+.141*sin(1.921*t)+.018*sin(5.412*t)),.174*listen-.117*bend,'YXZ')
      crown.position.set(0,.277+rot-.017*bend,-.127-.01*bend)
    }
  }
}
