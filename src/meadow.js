import * as T from 'three'
import { Draft } from './mesh.js'
import { sin,cos,TAU,PI,min,max,abs,floor,clamp,random,n2,tint,mix } from './math.js'
import { palette, shadowCode } from './light.js'

import {verge,scatter} from './verge.js'

function bunch(seed,kind){
  const g=new Draft(),r=random(seed)
  if(kind===1){
    // Low clover leaves curve about their vein and overlap at the root.
    for(let i=0;i<4;i++){
      const a=r()*TAU,len=.018+r()*.091,h=.063+.102*r()
      const A=[len*cos(a),h,len*sin(a)]
      g.rod([0,-.021,0],A,.0026,.0014,0x829233,3)
      for(let j=0;j<3;j++){
        const d=a+j*TAU/3,c=cos(d),s=sin(d)
        g.patch(2,3,(u,v)=>{
          const x=.043*v,z=(u-.5)*.047*sin(v*2.927)
          return [A[0]+c*x-s*z,h+.026*v-.024*v*v+.336*abs(z),A[2]+s*x+c*z]
        },tint(0x678536,.883+.258*r()),0,1,1,.883)
      }
    }
  }else{
    // A discarded curled leaf with a low central vein.
    const color=tint(r()>.5?0xa6823f:0x7f652d,r()*.317+.79)
    g.patch(4,5,(u,v)=>{
      const z=(u-.5)*.046*sin(v*PI)**.761
      return [(v-.5)*.126,.009+.381*abs(z)+.066*(v-.5)**2,z+.018*v*v]
    },color,0,1,1,.759)
  }
  return g.geometry()
}
const vertexShader=`
uniform float clock;
attribute vec4 pigment;
varying vec3 P,N;
varying vec4 C;
void main(){
  vec3 world=(instanceMatrix*vec4(position,1.)).xyz;
  float wave=.32*sin(dot(world.xz,vec2(1.76,.531))+.738*clock)+
    .147*sin(dot(world.xz,vec2(2.041,-1.05))+2.19*clock);
  world.xz+=position.y*position.y*wave*vec2(.46,.263);
  P=world;
  N=normalize(mat3(instanceMatrix)*normal);
  C=vec4(instanceColor*pigment.rgb,pigment.a);
  gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);
}`
const fragmentShader=palette+shadowCode+`
varying vec3 P,N;
varying vec4 C;
void main(){
  vec3 ray=P-cameraPosition;
  float d=length(ray);
  ray/=max(.0001,d);
  float direct=dot(sunDir,N);
  float s=sunlight(P,vec3(0.,1.,0.));
  vec3 shade=.982*ambientRGB+sunRGB*s*(.33+max(.0,direct)*.568);
  float back=pow(max(.0,dot(ray,sunDir)),3.);
  shade+=vec3(.38,.393,.147)*s*back*(1.-night);
  vec3 c=C.rgb*(.423+.657*C.a)*sqrt(shade);
  gl_FragColor=vec4(grade(air(c,ray,d)),1.);
}`
export function meadow(garden,light,portable,image) {
  const terrain=garden.terrain,data=terrain.land.image.data
  const stride=terrain.land.image.width*4
  // Look up the same linearly filtered field as the soil shader. Adjacent
  // tufts must stop on the same verge even when the path bends diagonally.
  const sample=(x,z,band=0)=>{
    const u=floor(x-.5),v=floor(z-.5)
    const a=x-.5-u,b=z-.5-v
    const j=4*terrain.index(u,v)+band
    return mix(mix(data[j],data[j+4],a),mix(data[j+stride],data[j+stride+4],a),b)/255
  }
  const shader=new T.ShaderMaterial({
    uniforms:light.uniforms,vertexShader,fragmentShader,side:T.DoubleSide
  })
  function create(geometry,material,num){
    const cap=portable?Math.floor(num*.517):num
    const mesh=new T.InstancedMesh(geometry,material,cap)
    mesh.instanceColor=new T.InstancedBufferAttribute(new Float32Array(3*cap),3)
    mesh.instanceColor.setUsage(T.DynamicDrawUsage)
    mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
    mesh.userData.minute=true
    mesh.frustumCulled=false
    mesh.layers.set(2)
    mesh.count=0
    light.scene.add(mesh)
    return mesh
  }
  const bins=[create(bunch(54701,0),shader,3218),create(bunch(54630,1),shader,1346),...verge(light,image,create)]
  const side=6,near=portable?25:35,reach=portable?48:77,cache=new Map()
  const last=new T.Vector3(1e5,0,0)
  const patch=(i,j,far)=>{
    const r=random((i*73856093)^(j*19349663))
    const plants=[]
    for(let t=0;t<(far?69:portable?326:599);t++){
      const x=(i+r())*side,z=(j+r())*side
      const k=terrain.index(x,z),y=terrain.height(x,z)
      if(!(y>.039))continue
      const path=sample(x,z), light=sample(x,z,1)
      const grass=terrain.open(x,z)
      const bank=y<.921
      if(!grass&&garden.paved(x,z,.168))continue
      if(far){
        if(path>.102||y<.523||data[k*4+2]>117||light<.52||!grass&&(garden.solid(x,z,y,.39)))continue
        const dx=(terrain.height(x+.31,z)-terrain.height(x-.31,z))/.62
        const dz=(terrain.height(x,z+.31)-terrain.height(x,z-.31))/.62
        if(dx*dx+dz*dz>.112)continue
        const density=n2(x*.451,z*.451),sub=n2(x*.133,z*.133)
        const size=.578+.382*r()+.338*density+.152*sub
        const color=(.736+.513*r())*(.742+.253*light)*(.947+.144*n2(x*.72,z*.72))
        plants.push({x,y,z,kind:23,angle:r()*TAU,size,color,range:reach*(.652+.348*r()),dx,dz})
        continue
      }
      let chance=r()
      const flags=path>.087?terrain.pathSurface(x,z):0
      const terrace=path>.306+chance*.102&&sample(x,z,2)>.384
      if(flags||terrace){
        // Keep the swept centre of the forecourt clear. Windblown
        // litter is concentrated beneath branches and on shaded bends.
        const drift=n2(x*.162,z*.162)
        const amount=flags?.015*(.22+drift*1.49):.0008
        if(chance>amount*(.69+2.59*(1-light))||!flags&&light>.756)continue
        if(garden.solid(x,z,y,.188))continue
        plants.push({x,y:y+flags+.0032,z,kind:0,angle:r()*TAU,size:.464+.76*r(),color:.736+.36*r(),range:13+r()*4})
        continue
      }
      if(!grass&&!bank&&garden.solid(x,z,y,.16))continue
      const f=n2(x*.451,z*.451)
      const cluster=n2(x*.133,z*.133)
      const dense=.476+cluster*.308+f*.395
      if(chance>dense||data[k*4+2]>194)continue
      const color=(.862+.336*r())*(.734+light*.284)*(.863+.241*n2(x*.724,z*.724))
      if(!bank&&r()<.041+.319*(1-light)**2){
        plants.push({x,y,z,kind:0,angle:r()*TAU,size:.567+.643*r(),color,range:12+r()*6})
      }else if(!bank&&f>.497&&light>.436&&r()<.067){
        plants.push({x,y,z,kind:1,angle:r()*TAU,size:.527+.453*r(),color,range:9+r()*8})
      }
      scatter(plants,r,x,y,z,light,path,bank,f,cluster,color,portable)
    }
    return plants
  }
  return pos=>{
    if(last.distanceToSquared(pos)<1.31)return
    last.copy(pos)
    for(const b of bins)b.count=0
    const patches=[]
    if(pos.y<reach+18){
      for(let i=floor((pos.x-reach)/side);i<=floor((pos.x+reach)/side);i++){
        for(let j=floor((pos.z-reach)/side);j<=floor((pos.z+reach)/side);j++){
          const d=((i+.5)*side-pos.x)**2+((j+.5)*side-pos.z)**2
          if(d>(reach+side)**2)continue
          if(d<(near+side)**2)patches.push({i,j,d,far:false})
          if(d>49||pos.y>11)patches.push({i,j,d,far:true})
        }
      }
    }
    patches.sort((a,b)=>a.d-b.d)
    const used=new Set()
    for(const {i,j,far} of patches){
      const key=(i*8192+j)*2+(far?1:0)
      used.add(key)
      if(!cache.has(key))cache.set(key,patch(i,j,far))
      for(const p of cache.get(key)){
        const {x,y,z,kind,color,range,angle,size}=p
        const dist=(x-pos.x)**2+(z-pos.z)**2+(y-pos.y)**2
        if(dist>range*range||(far&&dist<146))continue
        const mesh=bins[kind]
        if(mesh.count>=mesh.instanceMatrix.count)continue
        const index=mesh.count++,idx=index*16
        const a=mesh.instanceMatrix.array
        const fade=clamp((kind>=20?2.02:3.93)*(1-dist/(range*range)),.052,1)
        const scale=size*fade*(far?clamp((dist-117)/296,.072,1):1),s=sin(angle)*scale,c=cos(angle)*scale
        a[idx]=c
        a[idx+2]=-s
        if(kind===0){
          // Ignore the paving offset when differentiating the substrate.
          const dx=(terrain.height(x+.047,z)-terrain.height(x-.047,z))*.5
          const dz=(terrain.height(x,z+.047)-terrain.height(x,z-.047))*.5
          a[idx+1]=clamp((c*dx-s*dz)/.047,-1,1)
          a[idx+9]=clamp((s*dx+c*dz)/.047,-1,1)
        }
        if(far){
          a[idx+1]=c*p.dx-s*p.dz
          a[idx+9]=s*p.dx+c*p.dz
        }
        a[idx+5]=far?scale*(.802+.23*cos(angle)):kind>=20?scale*(.794+.139*cos(angle)+.124*sin(.319*x+.265*z))*(1-.339*clamp((dist-98)/637)):scale
        a[idx+8]=s
        a[idx+10]=c
        a[idx+12]=x
        a[idx+13]=y-(kind===0?.008:.004)
        a[idx+14]=z
        a[idx+15]=1
        mesh.instanceColor.setXYZ(index,color,color,color)
      }
    }
    for(const key of cache.keys())if(!used.has(key))cache.delete(key)
    for(const b of bins){
      b.visible=b.count>0
      if(b.count){b.instanceColor.needsUpdate=true;b.instanceMatrix.needsUpdate=true}
    }
  }
}
