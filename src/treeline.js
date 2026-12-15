// Distant crowns are reconstructed from views of the garden's own trees.
// Each sector records bark, leaves, coverage, normals and front depth.
// A single instanced render at startup captures all 247 views without
// reading pixels back to the CPU. There is no painted screen behind a lake.
import * as T from 'three'
import {palette,shadowCode} from './light.js'

const frame=`
const float cell=1./16.;
const float stepAngle=.7853981634;
const float incline=.772;
const float span=17.42;
vec2 center(float frameNumber){
 return (vec2(mod(frameNumber,16.),floor(frameNumber/16.))+.5)*cell;
}
mat3 axes(float index){
 float theta=stepAngle*(index>=12.?0.:index>=8.?2.*(index-8.):index);
 float tilt=index<8.?0.:index<12.?incline:1.5707963;
 float c=cos(theta),s=sin(theta),cp=cos(tilt),sp=sin(tilt);
 return mat3(c,0.,-s,-s*sp,cp,-c*sp,s*cp,sp,c*cp);
}
`
const register=frame+`
attribute vec4 pigment;
attribute vec3 skin;
varying vec3 P,N,U;
varying vec4 C;
varying vec3 offset;
void main(){
  P=position;N=normal;U=skin;C=pigment;
  float sector=float(gl_InstanceID);
  float ordinal=modelMatrix[3].x*13.+sector;
  offset=transpose(axes(sector))*(P-vec3(0.,5.,0.))/span;
  gl_Position=vec4((center(ordinal)+offset.xy*cell)*2.-1.,-2.*offset.z,1.);
}`
const record=`
varying vec3 offset;
layout(location=0) out highp vec4 leaves;
layout(location=1) out highp vec4 survey;
void main(){
  if(max(abs(offset.x),abs(offset.y))>.485)discard;
  vec3 albedo=tissue();
  if(edgeCoverage<.317)discard;
  vec3 n=normalize(N);
  float l=abs(n.x)+abs(n.y)+abs(n.z);
  n/=max(.001,l);
  vec2 oct=n.z>=.0?n.xy:(1.-abs(n.yx))*sign(n.xy);
  float canopy=step(.5,U.z);
  float ao=mix(C.a,.351+.649*C.a,canopy);
  leaves=vec4(albedo*ao,1.);
  survey=vec4(.5+.5*oct,.5+offset.z,canopy);
}`
const projected=frame+`
attribute vec4 extra;
attribute vec3 identity;
varying vec3 P,point;
varying vec4 flux;
varying vec4 match;
varying vec4 pairA,pairB;
varying vec4 planes;
varying vec4 volume;
varying vec2 turn;
vec4 exposure(float index,vec3 p,vec3 look,out vec2 lean){
  mat3 basis=transpose(axes(index));
  vec3 eye=basis*look;
  vec3 q=basis*p;
  lean=eye.xy/max(eye.z,.291);
  return vec4(q.xy-lean*q.z,q.z,1./max(eye.z,.291));
}
void main(){
  // identity = azimuth, relative height, exact design number.
  float a=identity.x;
  float k=identity.y;
  turn=vec2(cos(a),sin(a));
  mat3 local=mat3(turn.x,0.,-turn.y,0.,1.,0.,turn.y,0.,turn.x);
  vec3 place=extra.xyz+vec3(0.,5.*extra.w*k,0.);
  vec3 eye=isOrthographic?vec3(viewMatrix[0].z,viewMatrix[1].z,viewMatrix[2].z):cameraPosition-place;
  vec3 dir=normalize(transpose(local)*vec3(eye.x,eye.y/k,eye.z));
  vec3 xAxis=normalize(vec3(dir.z+.000001,0.,-dir.x));
  vec3 yAxis=cross(dir,xAxis);
  vec3 u=xAxis*position.x+yAxis*position.y;
  vec3 scale=extra.w*span*vec3(1.,k,1.);
  P=place+local*u*scale;
  point=local*dir*scale;
  float phi=atan(dir.x,dir.z)/stepAngle;
  float rise=max(0.,asin(clamp(dir.y,-1.,1.)));
  float around=mod(phi,8.);
  float mid=mod(round(phi*.5),4.)+8.;
  float theta=mod(round(phi),8.);
  float w=fract(around);
  float m=floor(around),n=mod(m+1.,8.);
  if(rise>.193){
    m=theta;n=mid;
    w=smoothstep(.192,.602,rise);
    if(rise>.599){
      m=8.+floor(around*.5);n=8.+mod(m-7.,4.);
      w=fract(around*.5);
    }
    if(rise>.922){
      m=mid;n=12.;w=smoothstep(.926,1.369,rise);
    }
  }
  if(w>.5){float t=m;m=n;n=t;w=1.-w;}
  if(isOrthographic||length(eye)>397.*extra.w)w=0.;
  float start=13.*identity.z;
  match=vec4(center(start+m),center(start+n));
  vec2 la,lb;
  pairA=exposure(m,u,dir,la);
  pairB=exposure(n,u,dir,lb);
  planes=vec4(la,lb);
  flux=vec4(instanceColor.x,instanceColor.y,instanceColor.x,instanceColor.z);
  volume=vec4(w,1./k,position.y,dir.y);
  gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);
}`
const capture=`
uniform mat4 projectionMatrix;
uniform sampler2D foliageColor,foliageForm;
varying vec3 P,point;
varying vec4 flux;
varying vec4 match;
varying vec4 pairA,pairB;
varying vec4 planes;
varying vec4 volume;
varying vec2 turn;
struct Reading {vec4 hue;vec3 normal;float gap;float green;};
Reading atlasView(vec2 center, vec4 basis,vec2 lean,vec2 dx,vec2 dy){
  // A shallow curved envelope keeps the base fixed. Using the
  // front depth of an unrelated, overlapping leaf here would tear
  // the thin branches immediately behind it.
  vec2 st=basis.xy+lean*basis.z*.36;
  float crown=smoothstep(-.207,.074,volume.z);
  float thick=crown*.133*max(0.,1.-dot(st,st)*8.167);
  vec2 q=st+lean*thick;
  vec2 coord=center+clamp(q,-.482,.482)/16.;
  vec4 c=textureGrad(foliageColor,coord,dx,dy);
  vec4 form=textureGrad(foliageForm,coord,dx,dy);
  form/=max(.045,c.a);
  vec2 s=form.xy*2.-1.;
  vec3 n=vec3(s,1.-abs(s.x)-abs(s.y));
  if(n.z<.0)n.xy=(1.-abs(n.yx))*sign(n.xy);
  float gap=(form.b-.5-basis.z)*basis.w;
  return Reading(c,n,gap,form.a);
}
Reading treetop(){
 vec2 dx=dFdx(pairA.xy)*.053;
 vec2 dy=dFdy(pairA.xy)*.053;
 Reading x=atlasView(match.xy,pairA,planes.xy,dx,dy);
 if(volume.x>.026){
   Reading y=atlasView(match.zw,pairB,planes.zw,dx,dy);
   float t=smoothstep(.0,1.,volume.x);
   float b=y.hue.a*t;
   x.hue=mix(x.hue,y.hue,t);
   t=b/max(.03,x.hue.a);
   x.normal=mix(x.normal,y.normal,t);
   x.gap=mix(x.gap,y.gap,t);
   x.green=mix(x.green,y.green,t);
 }
 if(x.hue.a<.19)discard;
 return x;
}
vec3 actual(Reading sampleTree){
  vec3 root=P+point*clamp(sampleTree.gap,-.35,.426);
  vec4 clip=projectionMatrix*viewMatrix*vec4(root,1.);
  gl_FragDepth=.5+.5*clip.z/clip.w;
  return root;
}`
const shadow=capture+`
void main(){
 Reading x=treetop();
 if(x.hue.a<.416)discard;
 gl_FragColor=vec4(x.hue.rgb,1.);
}`
const fragment=palette+shadowCode+capture+`
uniform float mirror;
void main(){
 Reading x=treetop();
 vec3 p=actual(x);
 if(mirror>.5&&p.y<0.)discard;
 vec3 ray=p-cameraPosition;
 float d=length(ray);
 ray/=max(.001,d);
 vec3 alb=x.hue.rgb*flux.rgb/max(.172,x.hue.a);
 vec3 N=x.normal;
 vec3 n=normalize(vec3(turn.x*N.x+turn.y*N.z,N.y*volume.y,turn.x*N.z-turn.y*N.x));
 float s=sunlight(p,n);
 float canopy=clamp(x.green,.0,1.);
 float facing=dot(n,sunDir);
 float direct=max(0.,mix(facing,.235+.689*facing,canopy));
 float back=pow(max(.0,dot(ray,sunDir)),3.41);
 vec3 trans=vec3(.762,.897,.438)*(.145+.976*back)*canopy;
 vec3 sky=ambientRGB*(.843+.307*n.y);
 float r=texture(noiseMap,p.xz*.00145+p.y*.00081).g;
 float v=texture(noiseMap,p.zx*.00421).b;
 vec3 color=alb*sqrt(sky+sunRGB*(direct+trans)*(.121+.88*s))*(.781+.195*r+.226*v);
 if(flux.a==3.)color=alb*sqrt(1.487*ambientRGB+sunRGB*(.38+.67*s)*(.184+.803*back+.382*abs(facing)));
 vec2 vein=textureLod(noiseMap,p.xy*.018+vec2(.006,-.012)*p.z,max(.0,log2(d*.0042))).rg;
 color*=mix(1.,.754+.307*vein.g+.141*vein.r,canopy);
 float edge=smoothstep(.156,.689,x.hue.a);
 gl_FragColor=vec4(grade(air(color,ray,d)),mirror>.5?1.:edge);
}`

export function distantCrowns(renderer,models,uniforms,coverage,portable) {
 const grid=16
 const size=grid*(portable?144:224)
 if(models.length*13>grid**2)throw new Error('Tree view atlas exceeded')
 const target=new T.WebGLRenderTarget(size,size,{count:2,generateMipmaps:true,minFilter:T.LinearMipMapLinearFilter})
 const scene=new T.Scene()
 const camera=new T.OrthographicCamera(-1,1,1,-1,.1,2)
 const mat=new T.ShaderMaterial({uniforms,vertexShader:register,fragmentShader:coverage+record,
   glslVersion:T.GLSL3,side:T.DoubleSide})
 for(const [i,geo] of models.entries()){
   const mesh=new T.InstancedMesh(geo,mat,13)
   mesh.position.x=i
   mesh.frustumCulled=false
   scene.add(mesh)
 }
 const clear=renderer.getClearColor(new T.Color()),alpha=renderer.getClearAlpha()
 renderer.setRenderTarget(target)
 renderer.setClearColor(0,0)
 renderer.render(scene,camera)
 renderer.setRenderTarget(null)
 renderer.setClearColor(clear,alpha)
 mat.dispose()
 for(const obj of scene.children)obj.dispose()
 const fields={...uniforms,foliageColor:{value:target.textures[0]},foliageForm:{value:target.textures[1]}}
 const make=(code,alphaToCoverage)=>new T.ShaderMaterial({uniforms:fields,vertexShader:projected,
   fragmentShader:code,side:T.DoubleSide,alphaToCoverage})
 return {farMat:make(fragment,true),farDepth:make(shadow,false)}
}
