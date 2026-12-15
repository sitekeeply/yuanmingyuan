import * as T from 'three'
import { TAU, exp, sqrt, cos, sin, random } from './math.js'

// A periodic bank of gravity / capillary wave slopes. Generate the two
// frequency bands once, then advect them at different phase speeds.
function inverse(re, im) {
  const N=re.length
  for(let n=1,j=0;n<N;n++){
    let k=N>>1
    for(;j&k;k>>=1)j^=k
    j^=k
    if(n<j){
      let q=re[n];re[n]=re[j];re[j]=q
      q=im[n];im[n]=im[j];im[j]=q
    }
  }
  for(let step=2;step<=N;step*=2) {
    const m=step>>1
    for(let k=0;k<m;k++) {
      const c=cos(TAU*k/step),s=sin(TAU*k/step)
      for(let a=k;a<N;a+=step){
        const b=a+m, x=c*re[b]-s*im[b],y=c*im[b]+s*re[b]
        re[b]=re[a]-x
        im[b]=im[a]-y
        re[a]+=x;im[a]+=y
      }
    }
  }
}
export function slopes() {
  const N=256, rng=random(77392)
  const data=new Uint8Array(N*N*4)
  for(let band=0;band<2;band++){
    const re=new Float32Array(N*N), im=new Float32Array(N*N)
    for(let y=0;y<N;y++)for(let x=0;x<N;x++){
      const i=x+y*N,u=x>=N/2?x-N:x,v=y>=N/2?y-N:y
      const k2=u*u+v*v
      if(k2===0)continue
      const strength=band?(v+.59*u):(v-.185*u)
      const power=band?2:4
      const orientation=.042+(.91*strength*strength/k2)**power
      const low=band?16:8.4, high=band?116:63
      const h=exp(-(low*low)/k2-k2/(high*high))*orientation
      const a=TAU*rng(), sigma=sqrt(-2*Math.log(Math.max(.000001,rng()))*h)/k2
      re[i]=sigma*cos(a);im[i]=sigma*sin(a)
    }
    for(let y=0;y<N;y++)inverse(re.subarray(N*y,N*(y+1)),im.subarray(N*y,N*(y+1)))
    const r=new Float32Array(N),p=new Float32Array(N)
    for(let x=0;x<N;x++){
      for(let y=0;y<N;y++){r[y]=re[y*N+x];p[y]=im[y*N+x]}
      inverse(r,p)
      for(let y=0;y<N;y++)re[y*N+x]=r[y]
    }
    const idx=(x,y)=>((x+N)%N)+((y+N)%N)*N
    let sum=0
    for(let y=0;y<N;y++)for(let x=0;x<N;x++){
      const v=re[idx(x,y+1)]-re[idx(x,y-1)]
      sum+=v*v
    }
    const factor=36*N/sqrt(sum)
    for(let y=0;y<N;y++)for(let x=0;x<N;x++){
      const o=4*(x+y*N)+band*2
      const byte=v=>Math.max(0,Math.min(255,Math.round(127.5+v*factor)))
      data[o]=byte(re[idx(x+1,y)]-re[idx(x-1,y)])
      data[o+1]=byte(re[idx(x,y+1)]-re[idx(x,y-1)])
    }
  }
  const t=new T.DataTexture(data,N,N)
  t.wrapS=t.wrapT=T.RepeatWrapping
  t.minFilter=T.LinearMipmapLinearFilter
  t.magFilter=T.LinearFilter
  t.generateMipmaps=true
  t.anisotropy=4
  t.needsUpdate=true
  return t
}

import {splashing} from './foam.js'
export const waveSurface=`

#ifdef POOL
uniform highp sampler2DArray impact;
uniform vec4 footprint;
varying vec3 basinUV;
#endif
uniform sampler2D reflected,land,ripples,reflectionDepth;
varying vec3 P;
varying vec4 clip;
uniform mat4 mirrorVP;
uniform vec2 clipping;
uniform float detail,wake;
uniform vec4 boatPosition,goldfishPond,innerPond;
vec2 projectReflection(vec3 R,float range){
  vec4 point=clip+mirrorVP*vec4(R*range,0.);
  return point.xy/point.w*.5+.5;
}
void main(){
  vec2 p=P.xz;
  #if !defined(TANK) && !defined(POOL)
    if(all(lessThan(abs(p-goldfishPond.xy),goldfishPond.zw)))discard;
    if(all(lessThan(abs(p-innerPond.xy),innerPond.zw)))discard;
  #endif
  vec3 v=cameraPosition-P;
  float d=length(v);v/=d;
  vec2 uv=clip.xy/clip.w*.5+.5;
  float h=clamp(v.y,.0,1.);
  float dc=1.-smoothstep(86.,522.,d);
  vec2 wind=vec2(.48,-.867);
  vec2 A=texture(ripples,p*.072+wind*clock*.042).rg-.5;
  vec2 B=texture(ripples,p*.142+vec2(.0061,-.0613)*clock+A*.012).ba-.5;
  vec2 C=texture(ripples,p*.391+vec2(-.048,.09)*clock+B*.012).rg-.5;
  vec2 D=texture(ripples,p*.027+vec2(.014,.022)*clock).ba-.5;
  float shadeField=texture(noiseMap,(p+wind*clock*.752)*.000186).r;
  float darker=texture(noiseMap,p*.00024).a;
  float shallow=1.-texture(land,(P.xz+vec2(80.))/vec2(2560.,1984.)).a;
  float breeze=(.482+.815*shadeField)*(.7+.3*dc)*(1.-.26*dusk-.12*night);
  vec2 amp=1.21*A+.871*B+.672*C+.394*D;
  amp=mat2(.885,.465,-.465,.885)*amp*breeze;
  vec2 boatDelta=p-boatPosition.xy;
  float hullShade=0.;
  if(dot(boatDelta,boatDelta)<720.){
    float trail=-dot(boatDelta,boatPosition.zw);
    float across=abs(dot(boatDelta,vec2(boatPosition.w,-boatPosition.z)));
    float bowWave=across-(1.85+.297*trail);
    float station=clamp(abs(trail-1.623)/5.805,0.,1.);
    float toSide=across-1.347+.747*station*station*station*station;
    float hull=max(toSide,abs(trail-1.623)-5.788);
    hullShade=1.-smoothstep(-.059,.616+.086*B.x,hull);
    amp+=.087*wake*exp(-abs(hull)*2.23)*sin(25.51*hull-6.113*clock); 
    float wash=sin(9.1*bowWave-clock*1.39)*exp(-1.457*abs(bowWave));
    amp+=wake*(wash+B.x*.31)*smoothstep(-5.,.1,trail)*(1.-smoothstep(1.,23.,trail));
  }
  #ifdef POOL
    ${splashing}
  #endif
  #ifdef TANK
    amp*=.49;
  #endif
  vec3 n=normalize(vec3(amp.x*.044,1.,amp.y*.049));
  float nv=clamp(dot(v,n),.0,1.);
  float F=.024+.93*pow(1.-nv,4.52);
  vec3 R=reflect(-v,n);
  vec3 undisturbed=vec3(-v.x,v.y,-v.z);
  // The depth of the virtual image controls the length of the reflected
  // path. Short paths at the foot of a stone step barely bend at all.
  #ifdef POOL
    float depth=texture(reflectionDepth,uv*footprint.xy).r;
  #else
    float depth=texture(reflectionDepth,uv).r;
  #endif
  float hit=clipping.x/max(clipping.y,1.-depth*(1.-clipping.y));
  float range=clamp((hit-clip.w)*d/max(.001,clip.w),.011,min(1682.,d*2.88+9.));
  vec2 warped=projectReflection(normalize(mix(undisturbed,R,.864)),range);
  vec2 delta=(warped-uv);
  float limit=smoothstep(.0,.026,min(min(uv.x,uv.y),min(1.-uv.x,1.-uv.y)));
  vec2 proj=uv+delta*limit;
  vec2 blur=vec2(.000613,.00153)*(.83+.84*(1.-dc));
  vec2 slope=abs(dFdy(delta))*.177;
  blur+=min(vec2(.00056,.00246),slope);
  #ifdef POOL
    blur*=footprint.xy/footprint.zw;
    proj=clamp(proj*footprint.xy,blur*2.1,footprint.xy-blur*2.1);
  #endif
  vec3 reflection=texture(reflected,proj).rgb;
  if(detail>0.){
    vec2 alt=vec2(-blur.x*.813,blur.y*1.93);
    reflection=reflection*.354+.206*(texture(reflected,proj+blur).rgb+texture(reflected,proj-blur).rgb)
       +.117*(texture(reflected,proj+alt).rgb+texture(reflected,proj-alt).rgb);
  }
  float direct=sunlight(P,vec3(0.,1.,0.));
  vec3 base=deep*mix(.58,1.,direct)*(.85+.29*darker+.064*A.y+.091*D.x);
  base=mix(base,vec3(.342,.364,.221)*(.46+.54*direct)*(1.-night*.79),shallow*.831);
  #ifdef POOL
    base=mix(vec3(.139,.348,.313),vec3(.384,.535,.476),D.x+.37)*
        (.496+.504*direct)*(1.-night*.773);
  #endif
  float alignment=clamp(dot(R,sunDir),0.,1.);
  // At grazing incidence the same area of bright sky breaks up into
  // tiny highlights. Filter the spectrum a little less for this narrow
  // lobe than for the reflected architecture.
  vec2 cap=texture(ripples,p*.518+wind*.319*clock,-1.33).ba-.5;
  vec2 micro=texture(ripples,p*.173+vec2(.044,-.071)*clock,-1.83).rg-.5;
  vec2 w=(cap*.167+micro*.153)*(.326+.877*breeze);
  vec3 rough=normalize(n+vec3(w.x,.0,w.y));
  vec3 error=reflect(-v,rough)-sunDir;
  float gap=dot(error,error);
  float glint=exp(-gap*18520.)*3.966+exp(-gap*3297.)*.492;
  float corona=pow(alignment,41.)*.034+pow(alignment,195.)*.042;
  vec3 waterColour=air(base*vec3(1.132,1.,.883),-v,d);
  waterColour*=1.-.376*hullShade;
  reflection*=mix(vec3(.952,.978,.925),vec3(1.),night);
  vec3 rgb=sqrt(mix(waterColour*waterColour,reflection*reflection,clamp(F+.031,0.,.982)));
  #ifdef POOL
    vec3 foamGlint=vec3(.847,.916,.962)*sqrt(ambientRGB+.631*sunRGB*direct);
    rgb=mix(rgb,foamGlint,froth);
  #endif
  rgb+=sunRGB*(glint+corona)*direct;
  #ifdef TANK
    float opacity=clamp(.219+F*.993+.142*B.x+smoothstep(32.,65.,d),.257,1.);
    vec2 rim=abs(p-innerPond.xy)-innerPond.zw;
    opacity=mix(opacity,1.,smoothstep(-.519,-.007,max(rim.x,rim.y))*(1.-smoothstep(.0,.141,max(rim.x,rim.y))));
    gl_FragColor=vec4(grade(rgb),opacity);
  #else
    gl_FragColor=vec4(grade(rgb),1.);
  #endif
}`
