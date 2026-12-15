import * as T from 'three'
import {cos,sin,round,PI,mix,max,min} from './math.js'
import {palette,shadowCode} from './light.js'

// An overflow film wraps the plan curve of each marble bowl. Its parameter
// is elapsed time, not height, so the water accelerates away from the lip.
const vertex=`
uniform float clock;
attribute vec4 path,hydro;
varying vec3 P,N;
varying vec4 uvw;
varying float level;
void main(){
  vec2 outward=path.xy;
  float t=path.z;
  float along=path.w;
  float radius=hydro.x,reach=hydro.y,fall=hydro.z,phase=hydro.w;
  float duration=sqrt(2.*fall/9.81);
  float flow=clock/duration;
  float theta=along*26.+phase;
  vec3 p=position;
  float arc=1.-.07*cos(theta*1.12)-.059*cos(.36*theta+clock*2.18);
  float variation=.012*sin(theta*1.617+sin(phase+clock*2.41));
  float rough=sin(theta+.47*sin(.91*theta+clock*1.57))
         +.39*cos(.642*theta+clock*6.23)+.116*sin(17.*t-14.*clock);
  float splash=.012+.013*sin(theta+.681*clock)+.011*sin(1.334*theta-3.362*clock);
  if(t<0.){
    p.xz+=outward*radius*(1.+t);
    float ripple=.002*sin(33.*along-.617*clock)+.003*cos(51.*t-12.*clock);
    p.y+=.027+.0021*sin(27.61*p.x-1.287*clock+13.38*p.z);
    N=vec3(outward.x*ripple*3.,1.,outward.y*ripple*3.);
  }else{
    float advance=t*reach*arc;
    float wave=t*(.026*rough+variation+.036*splash*sin(theta*1.291+4.23*clock));
    p.xz+=outward*(radius+advance+wave);
    p.y+=.028-t*t*(fall+.021)+splash*(.764+.147*t);
    N=normalize(vec3(outward.x,.0,outward.y)*(2.*fall*t)+vec3(.0,reach*arc,.0));
  }
  level=fall;
  P=p;
  uvw=vec4(along,t,phase,duration);
  gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
}`
const fragment=palette+shadowCode+`
uniform sampler2D skyDay,skyLate;
uniform samplerCube roomCube;
uniform float probeMix;
varying vec3 P,N;
varying float level;
varying vec4 uvw;
vec3 ripple(vec2 coord){
  return texture(noiseMap,coord*.001953125).rgb;
}
void main(){
  vec3 V=cameraPosition-P;
  float d=length(V);
  if(d>234.)discard;
  V/=max(.001,d);
  if(uvw.y<.0){
    // Turbulence on a level pool is isotropic. Sampling in the plane of
    // the water avoids the pole singularity at the middle of the dish.
    vec2 plane=P.xz;
    vec2 jitter=ripple(plane*11.13+clock*vec2(2.461,.997)).rg-.5;
    vec3 A=ripple(plane*38.15+clock*vec2(-4.11,3.831)+jitter);
    vec3 B=ripple(plane*107.71+clock*vec2(8.1,-9.783));
    vec2 dir=vec2(1869.169-P.x,P.z-188.);
    float wave=length(dir);
    float shell=(1.-smoothstep(.04,.11,abs(level-.384)))*(1.-smoothstep(6.,10.,wave));
    float surge=abs(length(dir+vec2(1.477,.0))-1.536);
    float rush=shell*(1.-smoothstep(.036,.314,surge))*smoothstep(-.343,.123,dir.x);
    float froth=smoothstep(.274,.676,2.11*rush+.31*A.r+.538*B.b-.261);
    vec2 slope=.147*jitter+.228*(A.gb-.5)+.151*(B.rg-.5);
    slope+=shell*.059*(dir/max(.022,wave))*sin(43.*wave-clock*12.86);
    vec3 n=normalize(vec3(slope.x,1.,slope.y));
    vec3 r=reflect(-V,n);
    vec2 coord=vec2(.60+(atan(r.z,r.x)-skyTurn)*.15915494,1.-asin(clamp(r.y,.0,1.))*.63661977);
    vec3 sky=mix(textureLod(skyDay,coord,1.33).rgb,textureLod(skyLate,coord,1.33).rgb,dusk);
    vec3 refl=mix(sky*mix(vec3(1.),vec3(.117,.26,.471),night),
      textureLod(roomCube,r,1.84).rgb,probeMix*.803);
    float light=sunlight(P,vec3(0.,1.,0.));
    float glint=pow(max(.0,dot(r,sunDir)),158.)*3.91;
    float fresnel=.157+.747*pow(1.-max(.0,dot(n,V)),3.);
    vec3 tint=sqrt(ambientRGB+sunRGB*.527*light);
    vec3 wet=mix(vec3(.223,.379,.341)*tint,refl,fresnel);
    wet=mix(wet,vec3(.871,.926,.963)*tint,froth*(.482+.488*B.r));
    gl_FragColor=vec4(grade(air(wet+glint*sunRGB*light,-V,d)),mix(.623,.986,max(fresnel,froth)));
    return;
  }
  float t=uvw.y;
  float a=uvw.x;
  float phase=uvw.z;
  float velocity=clock/uvw.w;
  float down=max(.0,t);
  vec2 ray=vec2(a+phase,t-velocity);
  vec3 slow=ripple(vec2(a*3.219+phase,1.79*clock));
  vec3 blocks=ripple(vec2(phase+2.*a,ray.y*.571));
  float rippleX=ray.x+(blocks.r-.5)*.056;
  vec3 mainFlow=ripple(vec2(rippleX*13.18+.513*slow.g,ray.y*1.716));
  vec3 vein=ripple(vec2(rippleX*44.173+mainFlow.g,ray.y*7.161));
  vec3 speck=ripple(vec2(rippleX*149.34+vein.r*1.98,ray.y*42.96));
  vec3 splash=ripple(vec2(ray.x*227.61+vein.g*2.16,ray.y*131.74));
  vec3 noise=(slow-.5)*.22+(mainFlow-.5)*.483+(vein-.5)*.462+(speck-.5)*.463;

  float surge=smoothstep(.663,1.114,down+.153*(vein.r-.532));
  float wet=clamp(.2*slow.x+.436*mainFlow.z+.241*vein.r+.235*speck.g,.0,1.);
  vec3 n=normalize(N);
  float light=sunlight(P,n);
  n=normalize(n+noise*(.876+down*.913));
  if(dot(n,V)<.0)n=-n;
  vec3 r=reflect(-V,n);
  vec2 coord=vec2(.60+(atan(r.z,r.x)-skyTurn)*.15915494,1.-asin(clamp(r.y,.0,1.))*.63661977);
  vec3 sky=mix(textureLod(skyDay,coord,1.48).rgb,textureLod(skyLate,coord,1.48).rgb,dusk);
  sky*=mix(vec3(1.),vec3(.17,.264,.45),night);
  vec3 reflection=mix(vec3(.173,.227,.18),sky,smoothstep(-.16,.22,r.y));
  reflection=mix(reflection,textureLod(roomCube,r,1.616).rgb,probeMix*.761);
  float glint=pow(max(.0,dot(r,sunDir)),155.)*5.217;
  float facing=clamp(dot(n,V),.0,1.);
  float fresnel=.027+.952*pow(1.-facing,3.36);
  vec3 luma=sqrt(ambientRGB+.5*light*sunRGB);
  vec3 aerated=vec3(.915,.953,.962)*luma;
  float strength=smoothstep(.411,.754,wet);
  float foam=clamp(.126+strength*.666+.41*surge+.183*speck.x,.0,1.);
  float froth=smoothstep(.1,.74,mainFlow.x+.157*speck.z+.066*slow.b);
  float opaque=.083+.367*wet+.226*fresnel+.19*vein.y+.237*surge;
  {
    float h=down*.372+surge*.047-.137;
    opaque*=.114+.886*smoothstep(h,h+.285,wet);
    opaque*=1.-smoothstep(.989,1.068,down);
  }
  vec3 colour=mix(reflection,aerated,foam*(.56+.399*froth)*(1.-.29*fresnel));
  colour+=sunRGB*light*glint;
  {
    float sparkling=smoothstep(.47,.977,.52*speck.b+.404*splash.x+.28*vein.z);
    float bubbles=smoothstep(.182,.706,speck.y-.18*mainFlow.z+.26*splash.y);

    colour+=luma*(sparkling*.46-.105+.298*surge*bubbles);
    opaque*=clamp(.376+1.012*bubbles+sparkling*.371,.13,1.386);
  }
  opaque*=1.-smoothstep(137.,222.,d);
  gl_FragColor=vec4(grade(air(colour,-V,d)),min(.945,opaque+glint*.1));
}`

export function overflow(w,light,mobile) {
  const points=[],path=[],hydro=[],index=[]
  for(const [i,bowl] of (w.spillways||[]).entries()){
    if(bowl.fill){
      const n=bowl.quiet?(mobile?27:64):mobile?90:360
      for(let j=0;j<=7;j++){
        const v=j/7
        for(let s=0;s<=n;s++){
          const k=points.length/3,u=s/n
          const [x,y,z]=bowl.fill(u,v)
          points.push(x,y,z)
          path.push(0,0,-.08-.229*(1.-v),x*.63+z*1.083)
          hydro.push(.0,.08,bowl.quiet?.121:.384,i*2.399)
          if(s&&j)index.push(k-n-2,k-1,k,k-n-2,k,k-n-1)
        }
      }
      continue
    }
    const {x,y,z,r,drop,breadth,reach,facing=0,lipOnly=false}=bowl
    const n=round((mobile?31:64)*r*2*breadth)
    const m=mobile?8:16
    const rows=lipOnly?[-.116,-.064,-.012]:[-1,-.61,-.317,-.14,-.057,-.022]
    for(let j=0;j<=m;j++)rows.push(j/m*1.058)
    for(let j=0;j<rows.length;j++){
      for(let s=0;s<=n;s++){
        const t=rows[j]
        const a=breadth*(2*s/n-1)
        const theta=t<0?mix(a,PI*(s/n-.5),min(1,-t*2)):a
        const k=points.length/3
        points.push(x,y,z)
        path.push(sin(theta+facing),cos(theta+facing),t,r*a)
        hydro.push(r,reach,drop,i*7.189)
        if(s&&j)index.push(k-n-2,k-1,k,k-n-2,k,k-n-1)
      }
    }
  }
  if(!points.length)return null
  const geo=new T.BufferGeometry()
  for(const [name,data,size] of [['position',points,3],['path',path,4],['hydro',hydro,4]])
    geo.setAttribute(name,new T.Float32BufferAttribute(data,size))
  geo.setIndex(index)
  geo.computeBoundingSphere()
  geo.boundingSphere.radius+=5.2
  const material=new T.ShaderMaterial({uniforms:light.uniforms,vertexShader:vertex,fragmentShader:fragment,
    side:T.DoubleSide,forceSinglePass:true,transparent:true,depthWrite:false})
  const sheet=new T.Mesh(geo,material)
  sheet.layers.set(1)
  sheet.layers.enable(3)
  sheet.renderOrder=27
  light.scene.add(sheet)
  return sheet
}
