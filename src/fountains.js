import * as T from 'three'
import {random,TAU,cos,sin,max,min,hypot,round} from './math.js'
import {poolY} from './basins.js'
import {palette,shadowCode} from './light.js'
import {overflow} from './spillway.js'
import {waveOrigins} from './foam.js'

// A section is always normal to the ballistic tangent. Conservation of
// discharge narrows the stream as it accelerates downward. In the denser,
// aerated region the stream opens again into separate, drifting beads.
const streamVertex=`
attribute vec3 origin,delta;
attribute vec4 flow;
attribute vec2 filament;
varying vec3 P,normalTube;
varying vec4 along;
varying float broken;
uniform float clock;
void main(){
  float t=position.z;
  float a=flow.x;
  float r=flow.y;
  float phase=flow.z;
  float age=t-clock/flow.w;
  vec3 tangent=delta+vec3(0.,a*(1.-2.*t),0.);
  vec3 axis=normalize(tangent);
  vec3 B=normalize(vec3(delta.z,.00001,-delta.x));
  vec3 C=normalize(cross(axis,B));
  float initial=length(delta+vec3(0.,a,0.));
  float volume=sqrt(initial/max(.54*initial,length(tangent)));
  vec3 o=origin+t*delta+vec3(.0,a*t*(1.-t),.0);
  float twist=phase*7.+age*21.75;
  float thread=.043+.398*t*t;
  vec2 movement=vec2(sin(twist)+.56*cos(twist*2.762),cos(twist*1.38)+.481*sin(twist*4.52));
  o+=r*t*thread*(movement.x*B+movement.y*C);
  vec3 normalAxis=B*position.x+C*position.y;
  float rough=dot(position.xy,movement);
  float radius=(.704*volume+.631*t*t+.201*t)*(.947+thread*rough*.366);
  float spray=smoothstep(.131,.976,t);
  broken=step(.001,filament.x);
  if(broken>.5){
    float yaw=filament.x+sin(age*11.+filament.x)*.331;
    vec3 pull=B*cos(yaw)+C*sin(yaw);
    float breadth=.378+.293*sin(age*123.6+filament.x*1.466);
    float amplitude=.539+.741*spray+filament.y*(.227+1.12*t*t);
    o+=r*amplitude*(pull+.37*spray*(B*movement.y-C*movement.x));
    o.y-=1.12*r*filament.y*t*t;
    radius*=max(.046,breadth)*(.51+.316*spray);
  }
  radius*=1.-.284*spray;

  P=o+r*radius*normalAxis;
  normalTube=normalAxis+.014*rough*axis;
  along=vec4(t,phase,(age+.1*phase)*initial,max(.001,r));
  gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);
}`

const streamFragment=palette+shadowCode+`
varying vec3 P,normalTube;
varying vec4 along;
varying float broken;
uniform sampler2D skyDay,skyLate;
uniform samplerCube roomCube;
uniform float probeMix;
void main() {
  vec3 V=cameraPosition-P;
  float dist=length(V);
  if(dist>292.)discard;
  V/=max(.001,dist);
  vec3 oldN=normalize(normalTube);
  if(dot(V,oldN)<-.04)discard;
  float t=along.x;
  float size=along.w;
  float angular=atan(oldN.y+.367*oldN.z,oldN.x+.19*oldN.z);
  vec2 uv=vec2(along.z,angular)*vec2(.0174,.0112);
  vec3 block=texture(noiseMap,uv+vec2(along.y,.076)).rgb;
  vec3 grain=texture(noiseMap,uv*3.773+vec2(.0043,.0037)*block.gb).rgb;
  vec3 b=texture(noiseMap,uv*vec2(1.41,7.912)).rgb;
  float bubbles=.326*grain.b+.394*block.y+.28*b.y;
  float density=1.-smoothstep(.105,.426,t*t*.432+.139*grain.g-.562*bubbles);
  vec3 change=(b-.5)*.418+(block-.5)*.483+(grain-.5)*.757;
  vec3 n=normalize(oldN+change*(.58+1.293*t));
  float direct=sunlight(P,n);
  float NV=clamp(dot(n,V),.0,1.);
  float fresnel=.044+.878*pow(1.-NV,3.246);
  vec3 R=reflect(-V,n);
  vec2 skyUV=vec2(.60+(atan(R.z,R.x)-skyTurn)*.15915494,1.-asin(clamp(R.y,.0,1.))*.63661977);
  vec3 sky=mix(textureLod(skyDay,skyUV,1.63).rgb,textureLod(skyLate,skyUV,1.63).rgb,dusk);
  sky*=mix(vec3(1.),vec3(.19,.29,.48),night);
  vec3 col=mix(vec3(.129,.162,.131),sky,smoothstep(-.019,.18,R.y));
  col=mix(col,textureLod(roomCube,R,1.615).rgb,probeMix*.67);
  float facing=clamp(dot(R,sunDir),0.,1.);
  float lit=pow(facing,96.)*2.1+pow(facing,8.)*.16;
  vec3 transmission=vec3(.661,.783,.817)*sqrt(ambientRGB+.474*sunRGB*direct);
  float froth=smoothstep(.083,.981,t*.53+bubbles*.97-.134);
  vec3 c=mix(col,transmission*1.289,froth*.877+.071)+direct*sunRGB*lit;
  float passage=.42*grain.g+.33*block.b+.25*b.b;
  float opacity=.143+.379*fresnel+.19*bubbles+.291*lit+.202*froth;
  float loss=smoothstep(.271,.988,t);
  opacity+=.12*(1.-smoothstep(.04,.25,t));
  opacity*=1.-.876*loss*smoothstep(.226,.593,passage);
  if(broken>.5){
    opacity*=smoothstep(.029,.621,t)*(.596+.687*block.r)*smoothstep(.125,.466,passage);
    c=mix(c,transmission*1.419,.557*grain.r);
  }
  opacity*=density*(1.-smoothstep(161.,286.,dist));
  gl_FragColor=vec4(grade(air(c,-V,dist)),clamp(opacity,.0,.844));
}`

const sprayVertex=`
attribute vec3 delta;
attribute vec4 arc,drift;
varying vec4 shape;
uniform float clock,pixels;
void main() {
  float t=fract(arc.x+clock/arc.w);
  float radius=arc.y;
  vec3 p=position+delta*t;
  p.y+=arc.z*t*(1.-t);
  vec3 velocity=(delta+vec3(0.,arc.z*(1.-2.*t),0.))/arc.w;
  float level=smoothstep(.018,.263,t);
  if(drift.w>.001){
    float strength=.411+drift.y*.547;
    p=position+delta+vec3(drift.x*t,t*(1.-t)*(2.96+1.38*drift.y),drift.z*t)*radius*8.19;
    velocity=vec3(drift.x*.8,1.917*(1.-2.*t),drift.z*.8);
    radius*=.866;
    level=1.-smoothstep(.57,1.,t);
  }else{
    vec3 offset=drift.xyz*radius*(.366+3.17*t*t+4.61*t*t*t);
    p+=offset;
    p.y-=.346*t*t*abs(offset.x);
  }
  vec4 q=viewMatrix*vec4(p,1.);
  vec3 tangent=mat3(viewMatrix)*velocity;
  vec2 motion=tangent.xy-q.xy*(tangent.z/min(q.z,-.1));
  float speed=length(motion);
  vec2 dir=motion/max(.001,speed);
  float width=.0019+radius*(.054+.312*arc.x*arc.x);
  float shutter=.0072*speed;
  float size=width+shutter;
  float d=max(1.,-q.z);
  float scale=size*pixels/d;
  gl_PointSize=clamp(scale,1.151,32.);
  float visibility=level*(1.-smoothstep(57.,143.,d));
  shape=vec4(dir,clamp(width/size+1./max(1.,scale),.087,1.),
    (.131+arc.x*.554)*min(1.,scale*1.132)*visibility);
  gl_Position=projectionMatrix*q;
}`

const sprayFragment=palette+`
varying vec4 shape;
void main(){
  vec2 p=gl_PointCoord-vec2(.5);
  p.y=-p.y;
  float h=dot(p,shape.xy);
  float w=dot(p,vec2(shape.y,-shape.x))/shape.z;
  float r=length(vec2(h,w));
  if(r>.5 || shape.w<.008)discard;
  float glint=smoothstep(.031,.281,-w)*(1.-smoothstep(.117,.5,h));
  vec3 c=vec3(.91,.979,1.)*sqrt(ambientRGB+sunRGB*(.652+.771*glint));
  gl_FragColor=vec4(grade(c),shape.w*(1.-smoothstep(.049,.5,r)));
}`

export function fountains(w,light,mobile){
  waveOrigins(w,poolY,light,mobile)
  const rng=random(3452)
  const uniforms={...light.uniforms,pixels:{value:600}}
  const parts=[overflow(w,light,mobile)].filter(Boolean)
  const groups=new Map()
  for(const j of w.jets){
    // A western courtyard need not submit any of its neighbours' water.
    const k=Math.floor((j.from[0]+6)/31)*100+Math.floor((j.from[2]+10)/29)
    if(!groups.has(k))groups.set(k,[])
    groups.get(k).push(j)
  }
  const options={uniforms,transparent:true,depthWrite:false}
  const film=new T.ShaderMaterial({...options,vertexShader:streamVertex,fragmentShader:streamFragment,side:T.DoubleSide,forceSinglePass:true})
  const spray=new T.ShaderMaterial({...options,vertexShader:sprayVertex,fragmentShader:sprayFragment})
  for(const jets of groups.values()){
    const origins=[],delta=[],flow=[],strands=[],spatter=[],rays=[],arcs=[],drift=[],visible=[]
    for(const {from,to,r,rise,mist} of jets){
      const velocity=to.map((q,i)=>q-from[i])
      const length=hypot(...velocity)+rise*1.416
      const seconds=max(.193,Math.sqrt(8*rise/9.81))
      const streams=mist?0:mobile?2:r>=.034?4:r>=.027&&r<.028?2:3
      for(let j=0;j<streams;j++){
        origins.push(...from);delta.push(...velocity);flow.push(4*rise,r,rng(),seconds)
        strands.push(j?TAU*(j+.301*rng())/(streams-1):0,rng())
      }
      visible.push(new T.Vector3(...from),new T.Vector3(...to),new T.Vector3(...from).add(new T.Vector3(0,rise,0)))
      const count=round((mobile?36:119)*(mist?1.38:1)*(from[1]>11?.48:r<.031?.747:1)*(length*.81+1.273)*min(1.412,.523+11*r))
      for(let j=0;j<count;j++){
        const a=rng()*TAU
        const splash=j<count*(mist?.58:.319)
        const radius=splash?rng()**.87*2.11:rng()**1.863*1.064+.089
        if(mist){
          const normal=1/max(.023,hypot(velocity[0],velocity[2]))
          const azimuth=(rng()-.5)*(.227+.071*rng())
          spatter.push(from[0]+azimuth*normal*velocity[2],from[1]+.056*(rng()-.566),
            from[2]-azimuth*normal*velocity[0])
        }else spatter.push(...from)
        rays.push(...velocity)
        arcs.push(rng(),r,4*rise,splash?.231+.453*rng():seconds)
        drift.push(cos(a)*radius,(rng()-.469)*radius,sin(a)*radius,splash?1:0)
      }
    }
    const shape=new T.InstancedBufferGeometry()
    const N=mobile?7:10,L=mobile?31:66
    const path=[],index=[]
    for(let i=0;i<=L;i++)for(let j=0;j<N;j++){
      const t=TAU*j/N
      path.push(cos(t),sin(t),i/L)
      if(i>0){
        const a=i*N+j,b=i*N+(j+1)%N
        index.push(a-N,b-N,b,b,a,a-N)
      }
    }
    shape.setIndex(index)
    shape.setAttribute('position',new T.Float32BufferAttribute(path,3))
    for(let [key,data,count] of [['origin',origins,3],['delta',delta,3],['flow',flow,4],['filament',strands,2]])
      shape.setAttribute(key,new T.InstancedBufferAttribute(new Float32Array(data),count))
    shape.instanceCount=delta.length/3
    const drops=new T.BufferGeometry()
    for(let [key,data,count] of [['position',spatter,3],['delta',rays,3],['arc',arcs,4],['drift',drift,4]])
      drops.setAttribute(key,new T.Float32BufferAttribute(data,count))
    const bounds=new T.Sphere().setFromPoints(visible)
    bounds.radius+=5
    shape.boundingSphere=drops.boundingSphere=bounds
    const streams=new T.Mesh(shape,film),beads=new T.Points(drops,spray)
    for(let mesh of [streams,beads]){
      mesh.layers.set(1)
      mesh.layers.enable(3)
      mesh.renderOrder=mesh===streams?28:29
      light.scene.add(mesh)
      parts.push(mesh)
    }
  }
  return (camera,height)=>{
    for(let m of parts)m.visible=m.geometry.boundingSphere.distanceToPoint(camera.position)<(m.isPoints?147:283)
    uniforms.pixels.value=height*camera.projectionMatrix.elements[5]*.5
  }
}
