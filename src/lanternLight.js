// The lamp list, relative coordinates and six-sided occlusion all share
// the texture used by the broad thermal field. On a 16-unit WebGL2 device
// this keeps a sampler free for the mirror in the western windows.
import {surfaceData,discard} from './carving.js'
import {clamp,round,floor,max,abs,hypot} from './math.js'

const stride=2048
const pitch=72
const columns=28
const gridWidth=640,gridDepth=496
export function lightingAtlas(){
  const bytes=surfaceData('lanterns')
  discard('lanterns')
  const [,count,width]=new Uint32Array(bytes,0,4)
  if(width!==pitch||count>2048)throw Error('Bad lamp atlas')
  const lamps=new Float32Array(bytes,16,count*4)
  const rays=new Uint8Array(bytes,16+count*16)
  const height=992+pitch*Math.ceil(count/(columns*4))+248
  const data=new Uint8Array(4*stride*height)
  const bins=new Map()
  for(let i=0;i<count;i++){
    const panel=i>>2,s=i&3
    const x0=(panel%columns)*pitch,z0=992+floor(panel/columns)*pitch
    for(let z=0;z<pitch;z++){
      let previous=0
      for(let x=0;x<pitch;x++){
        previous+=rays[(i*pitch+z)*pitch+x]
        data[((z+z0)*stride+x0+x)*4+s]=previous
      }
    }
    const x=lamps[4*i],y=lamps[4*i+1],z=lamps[4*i+2],r=lamps[4*i+3]
    const u=floor((x+80)/4),v=floor((z+80)/4)
    for(let j=v-3;j<=v+3;j++)for(let k=u-3;k<=u+3;k++){
      if(j<0||j>=gridDepth||k<0||k>=gridWidth)continue
      const tx=x+78-4*k,tz=z+78-4*j
      if(hypot(max(0,abs(tx)-2),max(0,abs(tz)-2))>9.3)continue
      const at=j*stride+k+1280
      if(!bins.has(at))bins.set(at,[])
      bins.get(at).push({tx,tz,y,r,i})
    }
  }
  let start=0
  for(const [at,list] of bins){
    data[at*4]=start
    data[at*4+1]=start>>8
    data[at*4+2]=start>>16
    data[at*4+3]=list.length
    if(list.length>32)throw Error('Too many lanterns within reach')
    for(const {tx,tz,y,r,i} of list){
      const mark=4*(1280+start%768+stride*(496+floor(start/768)))
      const x=round(32768+tx*2048),z=round(32768+tz*2048)
      const h=clamp(round(y*208),0,8191)
      data[mark]=x
      data[mark+1]=x>>8
      data[mark+2]=z
      data[mark+3]=z>>8
      data[mark+4]=h
      data[mark+5]=round(511*r)
      data[mark+6]=i
      data[mark+7]=((i>>8)<<5)+(h>>8)
      start+=2
    }
  }
  if(start>768*496)throw Error('Lamp list overflow')
  return {stride,height,data}
}

export const lampField=`
// Packed octahedral views of the nearest blocker in metres from the bulb.
vec2 octahedron(vec3 v){
  vec2 xy=v.xz/dot(abs(v),vec3(1.));
  if(v.y<0.)xy=(1.-abs(xy.yx))*mix(vec2(-1.),vec2(1.),step(vec2(0.),xy));
  return .5*xy+.5;
}
ivec4 lampBytes(ivec2 ij){
  return ivec4(floor(texelFetch(irradiance,ij,0)*255.+.5));
}
float lampVisibility(vec3 incident,int id,float distanceToLamp,float cosine,float radius){
  int tile=id/4,channel=id&3;
  vec2 first=vec2((tile%28)*72,(tile/28)*72+992);
  vec2 uv=octahedron(-incident)*72.;
  float gap=1.-cosine;
  float margin=.064+.024*distanceToLamp+.107*distanceToLamp*gap;
  float spread=.047+distanceToLamp*.077+radius*.38;
  vec2 inv=1./vec2(textureSize(irradiance,0));
  vec2 diagonal=vec2(.598,.269)*clamp(6.47*radius/distanceToLamp,.59,1.55);
  vec2 q=first+clamp(uv+diagonal,.5,71.5);
  vec2 t=first+clamp(uv-diagonal,.5,71.5);
  vec2 blockers=vec2(textureLod(irradiance,q*inv,0.)[channel],
                     textureLod(irradiance,t*inv,0.)[channel])*10.2;
  return dot(smoothstep(-spread,spread,blockers+margin-distanceToLamp),vec2(.5));
}
vec3 receiveLanterns(vec3 pos,vec3 normal,vec3 eye,vec3 base,float roughness,
                     float metal,float reflectivity,inout vec3 diffuse){
  float glow=night+.127*max(.0,dusk-.113);
  if(glow<.001||pos.y>37.)return vec3(.0);
  ivec2 grid=ivec2(floor((pos.xz+80.)*.25));
  if(any(lessThan(grid,ivec2(0)))||any(greaterThanEqual(grid,ivec2(640,496))))return vec3(.0);
  ivec4 h=lampBytes(grid+ivec2(1280,0));
  if(h.w==0)return vec3(.0);
  int pointer=h.x+h.y*256+h.z*65536;
  vec2 local=pos.xz-(vec2(grid)*4.-78.);
  vec3 shine=vec3(.0),soft=vec3(.0);
  vec3 F0=mix(vec3(.038*reflectivity),base,metal);
  for(int j=0;j<32;j++){
    if(j==h.w)break;
    int address=pointer+j*2;
    ivec2 t=ivec2(1280+address%768,496+address/768);
    ivec4 b=lampBytes(t),c=lampBytes(t+ivec2(1,0));
    vec2 offset=(vec2(b.xz+b.yw*256)-32768.)/2048.-local;
    float dy=float(c.x+(c.w&31)*256)/208.-pos.y;
    vec3 delta=vec3(offset.x,dy,offset.y);
    float d2=dot(delta,delta);
    if(d2>86.49||d2<.00001)continue;
    int id=c.z+256*(c.w>>5);
    float radius=float(c.y)/511.;
    float dist=sqrt(d2);
    vec3 L=delta/dist;
    float NoL=dot(normal,L);
    if(NoL<-.324)continue;
    float cosine=max(.0,NoL);
    float visibility=lampVisibility(L,id,dist,cosine,radius);
    float side=.373+.627*sqrt(max(.0,1.-L.y*L.y));
    float falloff=1.-smoothstep(4.23,9.30,dist);
    float heat=radius*radius*26.8/(d2+5.4*radius*radius);
    float energy=heat*side*falloff*glow;
    vec3 silk=mix(vec3(1.,.328,.071),vec3(1.,.518,.127),fract(.731*float(id)));
    soft+=silk*(.069+.942*visibility)*energy*max(.0,.19+.81*NoL);
    if(visibility<.01||cosine<.012)continue;
    vec3 H=normalize(eye+L);
    float angular=radius/max(radius,dist);
    float narrow=min(1.,max(.026,roughness*roughness)+angular*.457);
    float a2=narrow*narrow,halfAngle=max(.0,dot(normal,H));
    float denom=1.-halfAngle*halfAngle*(1.-a2);
    float D=a2/max(.00003,denom*denom);
    float halfPower=1.-max(.0,dot(eye,H));
    float f=halfPower*halfPower;
    vec3 fresnel=mix(F0,vec3(1.),f*f*halfPower);
    float viewCos=max(.053,dot(eye,normal));
    float geom=.25/max(.29,viewCos+.267*roughness);
    shine+=silk*energy*visibility*min(vec3(.857),fresnel*(D*geom*cosine));
  }
  diffuse+=soft;
  return shine;
}
`

// From outside, paper glows most at lamp height and fades where one bay
// gives way to an unoccupied room. From the inside the backing reflects
// the room's light, but there is very little incoming light from the lake.
export const transmitted=`
  if(night>.01&&(id==60||id==11||id==12||id==19||(id>=93&&id<=95))){
    vec2 windowPos=P.xz+vec2(.321,.899)*P.y*.23;
    vec3 blotter=textureLod(noiseMap,windowPos*.000483,0.).rgb;
    float shadow=textureLod(noiseMap,(windowPos+P.yy*vec2(.37,-.75))*.000135,0.).b;
    float pool=.643*blotter.g+.357*shadow;
    float glow=smoothstep(.15,.861,pool);
    float h=level-2.897;
    float band=h<1.?h:mod(h+2.81,5.453)-2.81;
    float height=.687+.334*exp(-band*band*.473);
    float covered=.17+.893*glow;
    vec3 point=P-vec3(600.,2.895,1104.47);
    vec3 edge=abs(point-vec3(.0,3.,.0))-vec3(16.64,3.22,6.36);
    float hall=1.-smoothstep(.0,.17,max(max(edge.x,edge.y),edge.z));
    float inside=hall*smoothstep(-.127,.131,dot(point.xz,view.xz));
    if(studio.w>.0){
      vec3 a=P-studio.xyz;
      vec4 span=studioSpan;
      if(nodes.z>.1&&a.y>nodes.z-.098){a.y-=nodes.z;span.y=nodes.w;}
      vec2 q=mat2(nodes.x,nodes.y,-nodes.y,nodes.x)*a.xz;
      vec2 sides=abs(q)-span.xz;
      float visible=1.-smoothstep(.12,.279,max(max(sides.x,sides.y),abs(a.y-.5*span.y)-.5*span.y));
      inside=max(inside,studio.w*visible*smoothstep(-.159,.212,dot(a.xz,view.xz)));
    }
    float side=1.-.969*inside;
    lit*=mix(1.,height*covered*side,night);
    if(inside>0.)color*=1.-.17*inside*night;
  }`
