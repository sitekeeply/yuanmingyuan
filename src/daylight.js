import * as T from 'three'

// The small map follows the observer. The other covers the buildings on
// the far side of a lake, even when most of the foreground is open water.
export const shadowCode = `
uniform highp sampler2DShadow shadow, horizonShadow;
uniform mat4 lightVP, horizonVP;
uniform vec3 nearGrid, farGrid;
uniform float penumbraTurn;
float coverageOf(vec3 p) {
  vec3 limit=abs(p*2.-1.);
  return 1.-smoothstep(.835,.995,max(max(limit.x,limit.y),limit.z));
}
float irradiated(highp sampler2DShadow depthGrid,vec3 uvz,vec3 grid,vec2 slope,bool closeUp) {
  // Offset each comparison along the receiving plane. Sampling a fixed
  // depth around a sloping slab makes a visible hatching as the view moves.
  uvz.z-=grid.z*(.115+.11*length(slope));
  vec2 da=vec2(.878,.361);
  vec2 db=vec2(da.y,-da.x);
  vec3 a=vec3(da*grid.x,dot(da,slope)*grid.z);
  vec3 b=vec3(db*grid.x,dot(db,slope)*grid.z);
  float center=texture(depthGrid,uvz);
  float s=.25*center+.1875*(texture(depthGrid,uvz+a)+texture(depthGrid,uvz-a)
          +texture(depthGrid,uvz+b)+texture(depthGrid,uvz-b));
#ifdef RECEIVER
  if(closeUp && penumbraTurn>=0. && grid.y<.091){
    // Coarse depth tests estimate the distance to the blocker while
    // retaining bilinear hardware shadow comparisons. Look in four nearby
    // directions so a sunlit receiver can find an adjacent cast shadow.
    float area=.00874+.0028*dusk;
    float limit=clamp(area*17./grid.y,1.71,7.13);
    vec3 da=a*limit*.537,db=b*limit*.537;
    float nearby=.25*(texture(depthGrid,uvz+da)+texture(depthGrid,uvz-da)
                +texture(depthGrid,uvz+db)+texture(depthGrid,uvz-db));
    float opacity=1.-.5*(s+nearby);
    if(opacity<.002||opacity>.998)return s;
    vec3 d0=uvz-vec3(.0,.0,grid.z/grid.y*2.65);
    vec3 d1=uvz-vec3(.0,.0,grid.z/grid.y*7.26);
    vec3 d2=uvz-vec3(.0,.0,grid.z/grid.y*13.85);
    float layers=0.;
    for(int k=0;k<4;k++){
      vec3 v=k<2?(k==0?a:da):(k==2?b:db);
      if(k==0||k==3)v=-v;
      layers+=1.-texture(depthGrid,d0+v);
      layers+=1.27*(1.-texture(depthGrid,d1+v));
      layers+=1.67*(1.-texture(depthGrid,d2+v));
    }
    float gap=layers/(opacity*4.+.117)*4.356;
    float radius=clamp(sqrt(.861+pow(gap*area/grid.y,2.)),.91,limit);
    // Blue-noise-like screen rotation is stratified over eight resting
    // exposures. On the move a single exposure still covers the disc.
    float turn=6.283185*jitter(gl_FragCoord.xy)+penumbraTurn;
    vec2 axis=vec2(cos(turn),sin(turn));
    float sum=s*.318;
    for(int k=0;k<14;k++){
      vec3 off=axis.x*a+axis.y*b;
      float r=radius*sqrt((float(k)+.5)/14.);
      sum+=texture(depthGrid,uvz+off*r);
      axis=mat2(-.7373689,.6754903,-.6754903,-.7373689)*axis;
    }
    return sum/14.318;
  }
#endif
  if(closeUp && s>.015 && s<.985){
    vec3 c=(a+b)*1.24;
    vec3 d=(a-b)*1.24;
    s=.70*s+.075*(texture(depthGrid,uvz+c)+texture(depthGrid,uvz-c)
                  +texture(depthGrid,uvz+d)+texture(depthGrid,uvz-d));
  }
  return s;
}
float sunlight(vec3 world,vec3 N){
  float cosine=dot(N,sunDir);
  float sn=sqrt(clamp(1.-cosine*cosine,.0,1.));
  vec3 X=normalize(vec3(sunDir.z,0.,-sunDir.x));
  vec3 Y=cross(sunDir,X);
  float orient=cosine<0.?-1.:1.;
  vec2 slope=vec2(dot(N,X),dot(N,Y))*orient/max(.283,abs(cosine));
  vec3 off=N*orient*(.073+sn*.765);
  vec3 p=(lightVP*vec4(world+nearGrid.y*off,1.)).xyz*.5+.5;
  float w=coverageOf(p),s=1.;
  if(w>0.)s=irradiated(shadow,p,nearGrid,slope,true);
  #ifdef PLEASURE_CRAFT
  vec3 q=(horizonVP*vec4(world+farGrid.y*off,1.)).xyz*.5+.5;
  float f=coverageOf(q);
  if(f>0.)s*=mix(1.,irradiated(horizonShadow,q,farGrid,slope,true),f);
  #else
  if(w<1.){
    vec3 q=(horizonVP*vec4(world+farGrid.y*off,1.)).xyz*.5+.5;
    float f=coverageOf(q);
    float distant=.77;
    if(f>0.)distant=mix(distant,irradiated(horizonShadow,q,farGrid,slope,false),f);
    s=mix(distant,s,w);
  }
  #endif
  // A broad varying skylight footprint, in world coordinates, shared
  // by roofs, foliage, lake and reflections.
  vec2 location=(world.xz-sunDir.xz*(world.y/max(.13,sunDir.y)));
  float cloud=textureLod(noiseMap,location*.000025,0.).b*.657+
              textureLod(noiseMap,location*.000057,0.).r*.343;
  s*=1.-(1.-night)*(.013+.181*smoothstep(.471,.797,cloud));
  return s;
}`

function cascade(size,scale) {
  const camera=new T.OrthographicCamera()
  const depth = new T.DepthTexture(size,size,T.UnsignedIntType)
  depth.compareFunction=T.LessEqualCompare
  depth.minFilter=depth.magFilter=T.LinearFilter
  const target=new T.WebGLRenderTarget(size,size,{depthTexture:depth,format:T.RedFormat})
  const vp=new T.Matrix4(), grid=new T.Vector3(1/size,0,0)
  const focus=new T.Vector3(),anchor=new T.Vector3(1e6,1e6,1e6), local=new T.Vector3()
  let width=0
  function adjust(eye,dir,sun,dirty){
    let h=eye.y
    const inner=h<10?64:h<29?98:h<56?161:h<102?242:h<183?334:h<370?568:h<775?946:1450
    const side=scale===1?inner:Math.min(3976,Math.max(352,inner*4.3))
    focus.copy(eye).addScaledVector(dir, side*(scale===1?.217:.196))
    focus.y=h>66?6:Math.max(2.9,Math.min(24,h*.602))
    if(h>410){focus.x=T.MathUtils.lerp(focus.x,1190,.59);focus.z=T.MathUtils.lerp(focus.z,913,.54)}
    if(!dirty && side===width && anchor.distanceToSquared(focus)<(.115*side)**2)return false
    anchor.copy(focus)
    width=side
    const half=side*.5, range=Math.max(138,side*1.45)
    const pitch=side/size
    grid.y=pitch
    grid.z=pitch/(range*2)
    Object.assign(camera,{left:-half,right:half,top:half,bottom:-half,near:1,far:range*2+1})
    // Lock the projection to the light's texel lattice. Camera rotation
    // cannot make fine balustrade shadows shimmer from frame to frame.
    camera.position.copy(sun).multiplyScalar(range+1)
    camera.lookAt(0,0,0)
    camera.updateMatrixWorld()
    local.copy(focus).applyMatrix4(camera.matrixWorldInverse)
    local.x=Math.round(local.x/pitch)*pitch
    local.y=Math.round(local.y/pitch)*pitch
    local.applyMatrix4(camera.matrixWorld)
    camera.position.add(local)
    camera.updateMatrixWorld()
    camera.updateProjectionMatrix()
    vp.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse)
    return true
  }
  return {camera,target,depth,vp,grid,adjust}
}
export function sunlightMaps(renderer, lightweight){
  const near=cascade(lightweight?1280:3072,1), far=cascade(lightweight?1536:3072,2)
  const uniforms={
    penumbraTurn:{value:-1},shadow:{value:near.depth},lightVP:{value:near.vp},nearGrid:{value:near.grid},
    horizonShadow:{value:far.depth},horizonVP:{value:far.vp},farGrid:{value:far.grid}
  }
  const depthOnly=new T.MeshBasicMaterial({side:T.DoubleSide,colorWrite:false})
  const saved=new Map()
  let needNear=false,needFar=false,nearTime=-1,farTime=-1
  function render(scene,eye,dir,sun,dirty,force,moving,now) {
    // Shadow texels cover a much larger footprint than most close-up
    // trims. Merge their changes while travelling and always resolve the
    // final position immediately. A jump or change of daylight is urgent.
    needNear=needNear||dirty
    needFar=needFar||dirty
    const a=near.adjust(eye,dir,sun,force||needNear&&(!moving||now-nearTime>151))
    const b=far.adjust(eye,dir,sun,force||needFar&&(!moving||now-farTime>538))
    if(a){nearTime=now;needNear=false}
    if(b){farTime=now;needFar=false}
    if(!a&&!b)return false
    scene.traverseVisible(o=>{
      if(!o.isMesh || !o.layers.isEnabled(0))return
      saved.set(o,o.material)
      o.material=o.userData.depth||depthOnly
    })
    try {
      if(a){
        renderer.setRenderTarget(near.target)
        renderer.render(scene,near.camera)
      }
      if(b){
        renderer.setRenderTarget(far.target)
        renderer.render(scene,far.camera)
      }
    } finally {
      saved.forEach((m,o)=>o.material=m);saved.clear()
    }
    return true
  }
  return {render,uniforms}
}
