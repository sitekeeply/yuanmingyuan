import * as T from 'three'

// A small deferred stage shared by all materials. Using the opaque depth
// attachment keeps foliage, handrails, eaves and rocks in a single query.
const cameraSpace = `
uniform sampler2D tDepth;
uniform float sampleOffset;
uniform vec2 planes, inverseFocal, pixel;
varying vec2 v;
// Positive axial view distance, measured in model metres.
float depthAt(vec2 uv){
  return planes.x/max(planes.y,1.-texture(tDepth,uv).r*(1.-planes.y));
}
vec3 positionAt(vec2 uv) {
  return vec3((uv*2.-1.)*inverseFocal,-1.)*depthAt(uv);
}
float hash(vec2 p) {return fract(52.982*fract(.06711056*p.x+.00583715*p.y));}
`
const contactFragment = cameraSpace + `
vec3 tangent(vec3 center,vec2 st,vec2 stepUV) {
  vec3 l=center-positionAt(st-stepUV);
  vec3 r=positionAt(st+stepUV)-center;
  return abs(l.z)<abs(r.z)?l:r;
}
void main() {
  vec2 st=(floor(v/pixel)+.5)*pixel;
  vec3 center=positionAt(st);
  float z=-center.z;
  if(z>1230.){gl_FragColor=vec4(0.,1.,1.,1.);return;}
  vec3 n=normalize(cross(tangent(center,st,vec2(pixel.x,0.)),tangent(center,st,vec2(0.,pixel.y))));
  float r=min(13.6,.675+.053*z);
  float rScreen=clamp(r/(2.*pixel.y*inverseFocal.y*z),6.,126.);
  float theta=6.2831853*hash(gl_FragCoord.xy)+sampleOffset;
  vec2 offset=vec2(cos(theta),sin(theta));
  float jitter=hash(gl_FragCoord.yx+17.);
  float sky=0.;
  // Horizon search along a rotated ring of directions, with a bias
  // toward contact detail and an attenuation for disconnected objects.
  for(int i=0;i<RAYS;i++){
    float horizon=.0,occlusion=.0;
    for(int j=0;j<3;j++){
      float dPixels=1.46+(.75+.52*jitter)*rScreen*(j==0?.068:j==1?.324:.871);
      vec2 uv=st+floor(offset*dPixels+.5)*pixel;
      vec3 d=positionAt(uv)-center;
      float d2=dot(d,d);
      float weight=1./(1.+2.1*d2/(r*r));
      float h=clamp((dot(d,n)-.0011-.00012*z)*inversesqrt(d2+.000001)-.063,0.,1.);
      occlusion+=max(0.,h-horizon)*weight;
      horizon=max(horizon,h*weight);
    }
    sky+=min(1.,occlusion);
    offset=mat2(ROT_C,ROT_S,-ROT_S,ROT_C)*offset;
  }
  float occ=(sky/float(RAYS))*(1.-smoothstep(244.,1184.,z));
  // Log distance in two bytes for the bilateral reconstruction.
  float key=clamp(log2(1.+z)/13.,0.,1.)*255.;
  gl_FragColor=vec4(occ,floor(key)/255.,fract(key),1.);
}`

// The glow source is gathered separately to avoid blurring wall details.
const scatter = `
uniform sampler2D source;
uniform vec2 pixel;
varying vec2 v;
void main(){
  vec3 light=vec3(.0);
  for(int i=0;i<4;i++){
    vec2 dir=vec2(i<2?-1.:1.,i%2==0?-1.:1.);
    vec3 c=texture(source,v+dir*pixel*1.381).rgb;
    light+=c*c*smoothstep(.52,.988,dot(c,vec3(.338,.546,.116)));
  }
  gl_FragColor=vec4(light*.25,1.);
}`
const diffuse = `
uniform sampler2D source;
uniform vec2 axis;
varying vec2 v;
void main(){
  vec3 glow=texture(source,v).xyz*.20416;
  vec2 d=axis*1.40733;
  glow+=.304*(texture(source,v+d).xyz+texture(source,v-d).xyz);
  d=axis*3.29;
  glow+=.09392*(texture(source,v+d).xyz+texture(source,v-d).xyz);
  gl_FragColor=vec4(glow,1.);
}`

const print = cameraSpace+`
uniform sampler2D negative, shadowing, glow,history;
uniform float historyWeight;
uniform vec2 aoStep;
uniform float dusk,night;
float cavity(float z){
  float sum=.0, k=.00001;
  float target=log2(1.+z);
  vec2 center=floor(v/aoStep)+.5;
  vec2 subpixel=v/aoStep-center;
  for (int j=-1;j<=1;j++) for (int i=-1;i<=1;i++){
    vec2 off=vec2(i,j);
    vec3 t=texture(shadowing,(center+off)*aoStep).rgb;
    float dz=13.*(t.g+t.b/255.)-target;
    float falloff=1./(1.+dz*dz*1750.);
    vec2 d=off-subpixel;
    float w=falloff*max(.04,1.-.396*dot(d,d));
    k+=w;sum+=t.r*w;
  }
  return sum/k;
}
const vec3 LUMA=vec3(.233,.689,.078);
void main(){
  float z=depthAt(v);
  vec3 c=texture(negative,v).rgb;
  float ao=z<1184.?cavity(z):0.;
  // Ambient occlusion affects bounced light much more than a direct sunbeam.
  float y=dot(c,LUMA);
  float weight=mix(1.242,.672,smoothstep(.3,.85,y));
  c*=exp(-ao*weight*vec3(1.041,1.011,.952));
  vec3 shine=texture(glow,v).rgb;
  c=sqrt(c*c+shine*(.013+.078*night+.019*dusk));
  // Accumulate only at rest. Bound the previous sample by the current
  // local radiance, reject large changes in depth to avoid motion trails.
  float invZ=min(.999,.5/z);
  if(historyWeight>.0 && z<1463. && texture(negative,v).a>.998){
    vec4 previous=texture(history,v);
    vec3 center=texture(negative,v).rgb;
    vec3 lo=center,hi=center;
    for(int j=0;j<4;j++){
      vec2 offset=j<2?vec2(j==0?-1.:1.,0.):vec2(0.,j==2?-1.:1.);
      vec3 tap=texture(negative,v+offset*pixel).rgb;
      lo=min(lo,tap);hi=max(hi,tap);
    }
    vec3 bounds=(hi-lo)*.087+.002;
    vec3 old=clamp(previous.rgb,lo+(c-center)-bounds,hi+(c-center)+bounds);
    float change=abs(dot(previous.rgb-c,LUMA));
    float s=1.-.288*smoothstep(.118,.421,change);
    float depthJump=abs(invZ-previous.a);
    s*=1.-.612*smoothstep(.027,.194,depthJump);
    c=mix(c,old,historyWeight*s);
  }
  gl_FragColor=vec4(c,invZ);
}`

// Focus is metered on the GPU immediately after a camera change. Work with
// reciprocal metres (dioptres) so the focus plane can extend to infinity.
const meter=cameraSpace+`
uniform sampler2D negative;
uniform vec3 sunImage;
float mid(float a,float b,float c){return max(min(a,b),min(c,max(a,b)));}
void main(){
  vec3 z=vec3(.0);
  for(int j=0;j<3;j++){
    vec2 u=vec2(.5,.5+.047*float(j-1));
    z[j]=mid(.5/depthAt(u),.5/depthAt(u+vec2(.048,0.)),.5/depthAt(u-vec2(.048,0.)));
  }
  float focus=mid(z.x,z.y,z.z);

  // A centre-weighted logarithmic meter. A few sunlit marble steps or
  // leaves never set the exposure for a whole interior.
  vec2 dir=vec2(.7828,.6223);
  float logSum=.0,weight=.0;
  for(int i=0;i<177;i++){
    float r=sqrt((float(i)+.491)/177.);
    vec2 uv=.5+dir*r*.523;
    vec3 scene=textureLod(negative,uv,.0).rgb;
    float intensity=dot(scene,vec3(.224,.692,.084));
    float w=1.-.616*r*r;
    logSum+=w*log2(.041+intensity);
    weight+=w;
    dir=mat2(-.7373689,.6754903,-.6754903,-.7373689)*dir;
  }
  float average=exp2(logSum/weight)-.041;
  float unobstructed=.0;
  if(sunImage.z>.0&&all(lessThan(abs(sunImage.xy-.5),vec2(.544)))){
    for(int i=0;i<41;i++){
      vec2 uv=sunImage.xy+dir*sqrt((float(i)+.405)/41.)*.002367/(inverseFocal*max(.33,sunImage.z));
      if(all(lessThan(abs(uv-.5),vec2(.5)))){
        float depth=textureLod(tDepth,uv,.0).r;
        unobstructed+=step(.99999985,depth)/41.;
      }
      dir=mat2(-.7373689,.6754903,-.6754903,-.7373689)*dir;
    }
  }
  gl_FragColor=vec4(min(focus,.997),average,unobstructed,1.);
}`

// Approximate a 24 mm image height and f/7.6 aperture. A near sample only
// covers a distant one if its own blur disc reaches the pixel being shaded.
const lens=cameraSpace+`
uniform sampler2D history,focus;
uniform vec3 sunImage;
uniform float dusk,night;
const vec3 LUMA=vec3(.233,.689,.078);
void main(){
  vec4 base=texture(history,v);
  vec3 c=base.rgb;
  vec3 exposure=texture(focus,vec2(.5)).rgb;
  float f=exposure.r;
  float focal=.012/inverseFocal.y;
  float aperture=clamp(focal/7.6,.0019,.0066);
  float size=aperture*.5/(pixel.y*inverseFocal.y);
  float limit=clamp(.0042/pixel.y,2.,6.45);
  float radius=clamp(size*abs(base.a-f),0.,limit);
  float reach=radius;
  for(int i=0;i<4;i++){
    vec2 offset=vec2(i<2?1.:-1.,i%2==0?1.:-1.);
    float closer=texture(history,v+offset*pixel*.966).a;
    reach=max(reach,min(limit,(closer-f)*size));
  }
  if(reach>.379){
    float w=1.;
    vec3 color=base.rgb*base.rgb;
    vec2 dir=vec2(.461,.887);
    for(int i=0;i<TAPS;i++){
      float d=reach*sqrt((float(i)+.33)/float(TAPS));
      vec4 point=texture(history,v+pixel*dir*d);
      float disc=min(limit,size*abs(f-point.a));
      float front=smoothstep(-.009,.01,point.a-base.a);
      float accept=mix(disc,max(disc,radius),front);
      float k=smoothstep(d-.523,d+.316,accept);
      k*=min(1.,(1.+radius*radius)/(1.+disc*disc));
      w+=k;
      color+=point.rgb*point.rgb*k;
      dir=mat2(-.737369,.67549,-.67549,-.737369)*dir;
    }
    c=mix(c,sqrt(color/w),smoothstep(.357,.981,reach));
  }

  float source=exposure.z*(1.-smoothstep(.23,.94,night));
  float mean=mix(.436,.204,night);
  float offset=clamp(.614*(mean-exposure.g),-.137,.149);
  float blend=smoothstep(.0,.155,.5-max(abs(sunImage.x-.5),abs(sunImage.y-.5)));
  float backlight=source*(.178+.064*dusk)*blend;
  float gain=offset*(1.-source*blend)-backlight;
  float value=dot(c,LUMA);
  float shoulder=pow(smoothstep(.699,1.,value),3.);
  vec3 tint=vec3(.662,1.033,1.167);
  c*=1.+mix(vec3(gain),vec3(offset*(1.-source*blend))-backlight*tint,dusk)
      *mix(1.,.048,(gain<.0?shoulder:smoothstep(.47,.969,value)));
  c-=backlight*vec3(.073,.049,.017)*(1.-smoothstep(.356,.831,value));
  if(source>.0){
    // Airborne scatter and the small sunstar formed by the seven stops
    // of the diaphragm disappear if the solar disc is behind a roof.
    vec2 ray=(v-sunImage.xy)*inverseFocal*2.*sunImage.z;
    float u=length(ray);
    float radius=max(.0,u-.00462);
    float sun=1.-smoothstep(.0042,.0057,u);
    float veil=.021/(.31+4.7*u)+.232*exp(-radius*61.);
    float streak=0.;
    if(u<.131){
      float a=abs(sin(7.*(atan(ray.y,ray.x)+.163)));
      streak=.144*exp(-1047.*u*a-36.*u);
    }
    vec3 beam=mix(vec3(1.,1.,.981),vec3(1.,.782,.462),dusk*.882);
    c+=source*((veil+streak)*beam+sun*vec3(.961,.895,.763));
  }
  vec2 lens=v*(1.-v)*4.;
  c*=.904+.096*pow(max(lens.x*lens.y,.0),.49);
  float luma=dot(c,LUMA);
  float daylight=1.-night;
  // Soft toe, a steeper mid section and a continuous shoulder. Mixing a
  // little luminance back into the highlights keeps them from going neon.
  float l=clamp(luma,0.,1.);
  float clear=daylight*(1.-dusk*.777);
  vec3 neutral=mix(c,vec3(luma),daylight*(.116+.253*smoothstep(.621,.984,l))+.009);
  // Neutral grey balance in shadow, green foliage reflecting the sky.
  float green=smoothstep(.011,.17,c.g-max(c.r,c.b));
  neutral=mix(neutral,mix(neutral,vec3(l),.113)*vec3(.989,.976,1.017),green*daylight);
  float toe=1.-smoothstep(.0,.476,l);
  vec3 dye=vec3(.992,.998,1.018);
  neutral*=mix(vec3(1.),dye,clear*toe);
  vec3 s=clamp(neutral,0.,1.);
  vec3 curve=s*s*(3.-2.*s);
  c=mix(s,curve,daylight*.314);
  c+=vec3(.007,.011,.016)*toe*daylight;
  c*=mix(vec3(1.),vec3(.997,1.006,1.016),clear);
  // A tiny stable grain from independent pixel coordinates. Reusing
  // the screen-door jitter here would put a pattern in a clear sky.
  vec3 q=fract(gl_FragCoord.xyx*vec3(.1031,.103,.0973));
  q+=dot(q,q.yzx+33.33);
  float grain=fract((q.x+q.y)*q.z)-.5;
  c+=grain*(.009+.003*l);
  gl_FragColor=vec4(c,1.);
}`
const vertexShader=`
varying vec2 v;
void main(){
  v=position.xy*.5+.5;
  gl_Position=vec4(position,1.);
}`

export function optics(renderer,lightweight,lighting) {
  const samples=Math.min(4,renderer.capabilities.maxSamples)
  const sceneTarget=new T.WebGLRenderTarget(8,8,{
    depthTexture:new T.DepthTexture(8,8,T.UnsignedIntType),
    samples,
  })
  const ao=new T.WebGLRenderTarget(8,8,{depthBuffer:false,minFilter:T.NearestFilter,magFilter:T.NearestFilter})
  const a=new T.WebGLRenderTarget(8,8,{depthBuffer:false})
  const b=a.clone()
  const focus=a.clone()
  const frames=[a.clone(),a.clone()]
  focus.setSize(1,1)
  const offsets=[
    [ .0625,-.1875],[-.0625,.1875],[.3125,.0625],[-.3125,-.0625],
    [.1875,.4375],[-.1875,-.4375],[.4375,-.3125],[-.4375,.3125]
  ]
  let count=0,current=0
  const plane=new T.BufferGeometry()
  plane.setAttribute('position',new T.Float32BufferAttribute([-1,-1,0,3,-1,0,-1,3,0],3))
  const screen=new T.Mesh(plane)
  screen.frustumCulled=false
  const camera=new T.Camera()
  const value=v=>({value:v})
  const uniforms={
    sunImage:value(new T.Vector3()),
    pixel:value(new T.Vector2()),planes:value(new T.Vector2()),inverseFocal:value(new T.Vector2()),
    negative:value(sceneTarget.texture),shadowing:value(ao.texture),glow:value(a.texture),
    aoStep:value(new T.Vector2()),tDepth:value(sceneTarget.depthTexture),
    sampleOffset:value(0),historyWeight:value(0),focus:value(focus.texture),history:value(null),
    source:value(sceneTarget.texture),axis:value(new T.Vector2()),dusk:lighting.dusk,night:lighting.night
  }
  const pass=(fragmentShader,defines={})=>new T.ShaderMaterial({
    uniforms,defines,vertexShader,fragmentShader,depthTest:false,depthWrite:false,
    blending:T.NoBlending
  })
  const rays=lightweight?4:6
  const contact=pass(contactFragment,{RAYS:rays,ROT_C:Math.cos(Math.PI*2/rays).toFixed(7),
    ROT_S:Math.sin(Math.PI*2/rays).toFixed(7)})
  const output=pass(print),blur=pass(diffuse),gather=pass(scatter)
  const expose=pass(lens,{TAPS:lightweight?9:19}),metering=pass(meter)
  const renderPass=(target,material,source=null,x=0,y=0)=>{
    screen.material=material
    if(source)uniforms.source.value=source.texture
    uniforms.axis.value.set(x,y)
    renderer.setRenderTarget(target)
    renderer.render(screen,camera)
  }
  function resize(width,height) {
    const aoScale=lightweight?.485:.68
    sceneTarget.setSize(width,height)
    count=0
    for(const frame of frames)frame.setSize(width,height)
    uniforms.tDepth.value=sceneTarget.depthTexture
    ao.setSize(Math.ceil(width*aoScale),Math.ceil(height*aoScale))
    a.setSize(Math.ceil(width/6),Math.ceil(height/6))
    b.setSize(a.width,a.height)
    uniforms.pixel.value.set(1/width,1/height)
    uniforms.aoStep.value.set(1/ao.width,1/ao.height)
  }
  function render(scene,view,moving) {
    const p=view.projectionMatrix.elements
    uniforms.planes.value.set(view.near,view.near/view.far)
    uniforms.inverseFocal.value.set(1/p[0],1/p[5])
    renderer.setRenderTarget(sceneTarget)
    if(moving)count=0
    const [jx,jy]=count?offsets[(count-1)%8]:[0,0]
    const left=p[8],up=p[9]
    p[8]+=jx*2*uniforms.pixel.value.x
    p[9]+=jy*2*uniforms.pixel.value.y
    uniforms.sampleOffset.value=count%8*2.39996
    uniforms.historyWeight.value=Math.min(.847,count/(count+1))
    lighting.penumbraTurn.value=lightweight||moving?-1:count%8*.77962
    renderer.render(scene,view)
    lighting.penumbraTurn.value=-1
    p[8]=left;p[9]=up
    if(!count){
      const pos=uniforms.sunImage.value
      pos.copy(lighting.sunDir.value).transformDirection(view.matrixWorldInverse)
      const f=-pos.z
      if(f>.0)pos.set(.5+.5*(pos.x*p[0]/f-left),.5+.5*(pos.y*p[5]/f-up),f)
      else pos.set(-1,-1,-1)
      renderPass(focus,metering)
    }
    count++
    renderPass(ao,contact)
    renderPass(a,gather,sceneTarget)
    renderPass(b,blur,a,1/a.width,0)
    renderPass(a,blur,b,0,1/a.height)
    uniforms.history.value=frames[current].texture
    current=1-current
    renderPass(frames[current],output)
    uniforms.history.value=frames[current].texture
    renderPass(null,expose)
  }
  return {render,resize}
}
