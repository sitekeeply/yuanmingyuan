import {taperGlow} from './tapers.js'
import {porcelainLight,porcelainWrap} from './dehua.js'
import {reflectedSun,shoreDepth} from './waterlight.js'
import {shadeGrid} from './umbra.js'
import {rounding} from './bevel.js'
import {lampField,transmitted} from './lanternLight.js'
import {evening} from './firmament.js'
import {basinLens} from './basinLens.js'
import {plumage} from './pheasants.js'
import {gardenMirror,paneUniforms} from './courtReflection.js'
import {visibility,waterCoverage} from './visibility.js'
import {wovenScreen} from './muntins.js'
import {silkLamp} from './lantern.js'
import {courtyards,energyVolume} from './indirect.js'
import {rooms,volumeSelection,chooseRoom} from './adjacent.js'
import {daylightGrid,hallLight,studyLight} from './bounce.js'
import {surroundings,reflectionField} from './probe.js'
import {pigments} from './paintings.js'
import {ceramics} from './glaze.js'
import {sunlightMaps, shadowCode} from './daylight.js'
import {optics} from './optics.js'
import {waveSurface,slopes} from './ripples.js'
import {glazing} from './glass.js'
import {route} from './paving.js'
import {geology,handFinish,groundFinish} from './materials.js'
import { flight } from './egrets.js'
import { Decree } from './surfaces.js'
import { lightField, glimmer } from './irradiance.js'
import {waterBounce} from './cabinLight.js'
import * as T from 'three'
import { PI, min, max, round } from './math.js'
import { random, smooth } from './math.js'

export const times = [
  {
    name: '晨曦',
    hour: '卯时',
    sun: [0.91, .223058, 0.36],
    direct: [1.09, 0.786, 0.56],
    ambient: [0.375, 0.432, 0.494],
    haze: [.934,.835,.747],
    water: [0.16, 0.37, 0.34],
    twilight: 0.29,
    night: 0,
    mist: 1.25,
  },
  {
    name: '晴昼',
    hour: '未时',
    sun: [-0.723, .959387, .479],
    direct: [1.689,1.526,1.282],
    ambient: [.278,.355,.467],
    haze: [.763,.821,.869],
    water: [.145,.297,.242],
    twilight: 0.02,
    night: 0,
    mist: .934,
  },
  {
    name: '日暮',
    hour: '酉时',
    sun: [-0.946,.099806,-0.27],
    direct: [1.492,.834,.392],
    ambient: [.389,.363,.402],
    haze: [.961,.749,.559],
    water: [0.205, 0.32, 0.327],
    twilight: 1,
    night: 0.102,
    mist: 1.17,
  },
  {
    name: '月夜',
    hour: '戌时',
    sun: [0.47, 0.692, -0.47],
    direct: [.091,.151,.236],
    ambient: [.056,.094,.158],
    haze: [0.166, 0.26, 0.366],
    water: [0.035, 0.096, 0.128],
    twilight: 0.56,
    night: 1,
    mist: 0.99,
  },
]
const V = (arr) => new T.Vector3(...arr)
function stamps(seed) {
  const rng = random(seed),
    d = new Uint8Array(512 * 512 * 4)
  for (let j = 0; j < 512; j++)
    for (let i = 0; i < 512; i++) {
      let t = (j * 512 + i) * 4
      d[t] = rng() * 255
      d[t + 1] = rng() * 255
      d[t + 2] = rng() * 255
      d[t + 3] = rng() * 255
    }
  let noise = new T.DataTexture(d, 512, 512)
  noise.wrapS = noise.wrapT = T.RepeatWrapping
  noise.magFilter = T.LinearFilter
  noise.minFilter = T.LinearMipmapLinearFilter
  noise.generateMipmaps = true
  noise.needsUpdate = true
  return noise
}
const palette = `
uniform vec3 sunDir, sunRGB, ambientRGB, haze, deep;
uniform float dusk, night, clock, skyTurn, aerial, fogDensity;
uniform sampler2D noiseMap;

// Measured centre of the solar disc in the 8K/4K equirectangular scans.
vec2 solarMap(vec3 d){
  return vec2((atan(d.z,d.x)-skyTurn)*.159154943,1.-asin(clamp(d.y,.0,1.))*.636619772);
}
vec2 eveningMap(vec2 p,float border){
  return vec2(p.x+(sunDir.x>.64?.63733:.639109),
    .5*(clamp(p.y,border,1.-border)+(sunDir.x>.64?.0:1.)));
}
float jitter(vec2 p) {return fract(52.982*fract(.06711056*p.x+.00583715*p.y))-.5;}
vec3 grade(vec3 rgb) {
  rgb=max(rgb,vec3(.0));
  // A soft shoulder retains warm highlights on the white stone.
  vec3 hot=max(rgb-.768,0.);
  rgb=min(rgb,.768)+.225*(1.-exp(-hot*4.43));
  rgb=rgb*1.042-.014;
  return rgb+jitter(gl_FragCoord.xy)*.004;
}
vec3 air(vec3 rgb,vec3 ray,float dist) {
  // Match the haze between vertical and horizontal overview framing.
  dist*=min(1.,1460./max(1.,abs(cameraPosition.y)));
  float focus=pow(max(0.,dot(sunDir,ray)),8.);
  vec3 atm=haze+sunRGB*focus*.14;
  float falloff=exp(-dist*(.00122+.00025*focus)*fogDensity*(1.-aerial*.908));
  float farMist=smoothstep(690.,1410.,dist)*(.825-.793*aerial)+smoothstep(2550.,6490.,dist)*.614*aerial;
  float horizon=smoothstep(1340.,3660.,dist)*(1.-smoothstep(.087,.42,abs(ray.y)))*aerial;
  return mix(rgb,atm,1.-falloff*(1.-farMist)*(1.-.77*horizon));
}`

const meshVertex = `
uniform float clock;
#ifdef EGRET
  attribute float wing;
#endif
attribute vec4 pigment;
attribute vec3 skin;
#ifndef LAND_PASS
attribute vec2 edgeUV;
varying vec2 cut;
#endif
varying vec3 P,N,U;
varying vec4 C;
void main(){
  vec4 p=vec4(position,1.);vec3 n=normal;
  #ifdef USE_INSTANCING
    #ifdef GOLDFISH
      // The tail leads the change in curvature down the body. Normals
      // rotate with the bend to keep the scales and fins lit consistently.
      float tail=smoothstep(-.041,.301,p.z);
      float phase=clock*8.77+float(gl_InstanceID)*3.73-12.*p.z;
      float bend=tail*.39*cos(phase);
      p.x+=tail*.076*sin(phase);
      p.y+=.009*cos(clock*3.9+float(gl_InstanceID));
      n.xz=mat2(cos(bend),sin(bend),-sin(bend),cos(bend))*n.xz;
    #endif
    #ifdef EGRET
      ${flight}
    #endif
    p=instanceMatrix*p;
    #ifdef PADDY
      float wave=.128*sin(.571*p.x-.67*p.z-2.7*clock)+.057*sin(1.273*p.z+clock*3.17);
      p.xz+=vec2(wave,wave*.375)*position.y*position.y;
    #endif
    #ifdef GOLDFISH
      p.xz+=vec2(sin(p.z*10.+clock*1.447),cos(p.x*12.-clock*1.76))*.023*abs(p.y);
    #endif
    mat3 basis=mat3(instanceMatrix);
    // Cofactors preserve carved normals when the stone panel has a rake.
    // The determinant sign includes mirrored pairs on either bank.
    vec3 u=cross(basis[1],basis[2]);
    vec3 v=cross(basis[2],basis[0]);
    vec3 w=cross(basis[0],basis[1]);
    n=mat3(u,v,w)*n*sign(dot(u,basis[0]));
    #ifdef USE_INSTANCING_COLOR
      C=vec4(pigment.rgb*instanceColor,pigment.a);
    #else
      C=pigment;
    #endif
  #else
    C=pigment;
  #endif
  P=(modelMatrix*p).xyz;N=mat3(modelMatrix)*n;U=skin;
  #if !defined(LAND_PASS) && !defined(USE_INSTANCING)
    if(skin.z==186.){
      float t=clock*5.39+step(855.687,P.x)*3.74;
      float b=(1.-skin.y)*(1.-skin.y);
      P.x+=b*(.0052*sin(t)+.002*sin(3.518*t));
      P.z+=b*(.0019*sin(1.689*t)+.0041*cos(.485*t));
      P.y+=(1.-skin.y)*(.0036*cos(.78*t)+.0017*sin(3.77*t));
    }
  #endif
  #ifndef LAND_PASS
    cut=edgeUV;
  #endif
  gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);
}`
const meshFragment =
  palette + '\n#define RECEIVER\n'+
  shadowCode +
  `
uniform highp sampler2DArray atlas;
${shadeGrid}
${pigments}
uniform sampler2D land,irradiance;
uniform highp sampler3D doorway;
${volumeSelection}
uniform float mirror, clipY;
#ifdef PLEASURE_CRAFT
uniform mat4 hull;
#endif
varying vec3 P,N,U;
varying vec4 C;

#ifndef LAND_PASS
varying vec2 cut;
#endif
vec3 relief(vec3 n,float bump,float strength){
  vec3 dx=dFdx(P),dy=dFdy(P);
  vec3 r1=cross(dy,n),r2=cross(n,dx);
  float det=dot(dx,r1);
  vec3 grad=(r1*dFdx(bump)+r2*dFdy(bump))*sign(det);
  return normalize(n-strength*grad/max(.0000003,abs(det)));
}
vec4 tile(float t,vec2 uv){return texture(atlas,vec3(uv,t));}
${paneUniforms}
${reflectionField}
${energyVolume}
${geology}
${shoreDepth}
${lampField}
void main(){
  #ifdef MASKS
    if(mirror>.5&&P.y<clipY-.012)discard;
  #endif
  int id=int(U.z+.5);
  ${chooseRoom}
  vec3 view=P-cameraPosition;
  float d=length(view);view/=max(d,.001);
  vec3 n=normalize(N);
  #ifdef PADDY
    n=normalize(vec3(n.x*.381,.624+abs(n.y),n.z*.32));
  #endif
  vec3 color=C.rgb;float occ=C.a;
  #ifdef PADDY
    color*=vec3(.902,.921,.876)*(.87+.235*texture(noiseMap,P.xz*.0036).r);
  #endif
  vec3 tex;
  if(id>=1024){
    int slot=(id-1024)/4;
    int kind=(id-1024)&3;
    vec2 uv=clamp(U.xy,.0011,.9989);
    if(slot==3){
       float width=2.55*C.a;
       occ=1.;
       if(width>1.687&&width<2.53){
         vec2 local=(U.xy-.5)*vec2(1.44,1.04);
         vec2 q=mat2(.986906,-.161292,.161292,.986906)*local+vec2(.0,.032);
         vec2 a=q-vec2(-.327*width,-.127),b=q-vec2(.328*width,-.063);
         float vase=length(a),pot=length(b);
         float nearV=smoothstep(.044,.108,vase);
         float nearP=smoothstep(.111,.178,pot);
         occ*=(.171+.829*nearV)*(.14+.86*nearP);
         occ*=1.-.306*exp(-vase*vase*31.)-.394*exp(-pot*pot*24.);
       }
    }
    vec4 shadow=textureGrad(atlas,vec3(uv,171.+float(slot/4)),dFdx(U.xy),dFdy(U.xy));
    occ*=shadow[slot&3];
    id=kind==0?73:kind==1?22:0;
    tex=tile(float(id),U.xy*vec2(1.789,1.141)).rgb;
  }else tex=id>181?vec3(1.):tile(U.z,U.xy).rgb;
  vec3 returnLight=vec3(0.);
  float lit=0.,bump=0.,height=tex.g;
  float metallic=.0, roughness=.639, reflectivity=.397;
  vec2 site=clamp((P.xz+vec2(80.))*.5,vec2(.5),vec2(1279.5,991.5));
  vec4 local=textureLod(irradiance,site/vec2(textureSize(irradiance,0)),0.);
  float level=P.y-local.g*25.5;
  #ifdef LAND_PASS
  if(id==20) {
    ${groundFinish}
    ${route}
  }
  #else
  if(id==4){
    vec3 p=P*.286,a=abs(n);a*=a;a/=max(.01,a.x+a.y+a.z);
    color*=1.98*(a.x*tile(4.,p.zy).rgb+a.y*tile(4.,p.xz).rgb+a.z*tile(4.,p.xy).rgb);
    height=color.g;bump=.041;
    color=mix(color,color*vec3(.66,.85,.428),smoothstep(.48,.79,tex.g)*max(.0,n.y));
  }else if(id==8||id==52||id==193||id==194){
    ${ceramics}
  }else if(id==9){
    color*=tex*1.421;
  }else if(id==53||id==54){
    color*=tex*1.032;roughness=.568;bump=.002;
  }else if(id>=100&&id<=108){
    color*=tex*1.102;
    height=.284*tex.r+.506*tex.g+.209*tex.b;
    bump=id==107?.00052:id==106?.006:id<103?.0036:.0013;
  }else if(id==10||id==37||(id>=56&&id<=59)){
    tex=handPaint(id,U.xy);
    color*=tex;
    height=tex.g;
    bump=id==58||id==59?.018:id==37?.0056:.003;
  }else if(id>=26&&id<33){
    float mask=namePlate(id,U.xy);
    vec3 blue=vec3(.052,.141,.173)*(.89+.206*tile(46.,P.xy*.37+P.zz*.15).g);
    color*=mix(blue,vec3(1.,.782,.372),mask);
    height=mask;
    tex=vec3(mask);
    bump=.012;
    lit=mask*night*.19;
  ${wovenScreen}
  }else if(id==60){
    float glow=1.-smoothstep(.01,.692,U.y);
    float through=.083*texture(noiseMap,P.xz*.00083+P.yy*.00143).g;
    color*=(.96+through+.091*(1.-glow))*(.733+.446*tex);
    lit=(night+.117*dusk)*(.647+.134*sin(P.x*1.31+P.z));
    roughness=.874;
    reflectivity=.118;
  }else if(id==11||id==12||id==15||id==19||(id>=33&&id<=39)){
    color*=tex;
    if(id==11||id==12)lit=(night+.11*dusk)*smoothstep(.29,.69,tex.g)*(.806+.233*sin(P.x*1.31+P.z));
    if(id==19)lit=(night+.124*dusk)*smoothstep(.163,.315,tex.g)*(1.-smoothstep(.432,.603,tex.r))*(.523+.171*cos(P.x*.81+P.z));
    if(id>=${Decree})bump=id==38?.00048:.005;
    if(id>=${Decree}){color*=1.11;lit=.075*night*tex.r;}
  ${silkLamp}
  }else if(id==181){
    float fire=1.+.044*sin(6.788*clock+P.x)+.034*cos(13.107*clock+P.z);
    float radial=clamp((1.-2.12*abs(U.y-.5))*abs(dot(n,view)),.049,1.);
    tex=tile(46.,P.xy*4.352+P.zz*2.632).rgb;
    color*=.582+.248*tex.r;
    lit=(night+.138*dusk)*fire*(.519+1.594*radial)*(.82+.431*tex.g);
    roughness=.932;reflectivity=.128;
  }else if(id==16){
    float silk=.5+.5*sin(U.x*138.23);
    float hem=smoothstep(.04,.089,min(U.y,1.-U.y));
    float glow=1.-smoothstep(.019,.56,abs(U.y-.483));
    float rib=smoothstep(.824,.998,cos(U.x*138.23));
    float weave=texture(noiseMap,U.xy*1.933).b;
    
    float blazon=tile(71.,vec2(U.x*6.,U.y*1.733)).g;
    float opaque=.845+.192*blazon+.089*weave;
    float wrap=smoothstep(.795,.975,cos(62.*6.283185*U.y));
    lit=(.014+.849*night+.348*dusk)*(.323+.652*glow)*(.991-.316*rib)*opaque;
    color*=opaque*(.871+.087*silk+.169*weave-.068*wrap);
    height=blazon;
    bump=.000791;
    color*=.661+.339*hem;
    color=mix(color,vec3(.857,.523,.178),(.69-.37*night)*(1.-hem));
    float band=abs(fract(U.y*22.)-.5);
    if(d<9.)color*=.957+.043*smoothstep(.0,.167,band);
  }else {
    if(id!=17&&id!=21&&id!=22&&id!=23&&id<40)color*=tex*2.;

    if(id==1||id==2){bump=.026;}
    if(id==3||id==13||id==23||id==24)bump=.013;
    if(id==7||id==18){bump=.041;}
  }
  {
    #ifdef PLEASURE_CRAFT
      // Keep wood grain and verdigris attached to moving timbers.
      vec3 plank=(hull*vec4(P,1.)).xyz;
      #define P plank
    #endif
    ${handFinish}
    #ifdef PLEASURE_CRAFT
      #undef P
    #endif
    ${plumage}
    ${glazing}
    ${transmitted}
  }
  #endif
  if(P.y<1.4&&id!=48&&id!=109&&id!=110&&id!=111&&id!=177&&id!=178)color*=mix(.56,1.,smoothstep(-.21,1.29,P.y));
  if(bump>0.&&d<94.)n=relief(n,height,bump*(1.-smoothstep(31.,94.,d)));
  ${rounding}
  float NoL=dot(n,sunDir);
  float sh=sunlight(P,normalize(N));
  // Project a ray from the equatorial stone to the rod, which is only
  // one shadow texel in diameter. Use the apparent radius of sunlight
  // to resolve the penumbra without sharpening any shade from foliage.
  if(id==42 && U.y< -15.) {
    const vec2 axis=vec2(.64294796,-.76590986);
    vec2 p=U.xy+vec2(0.,16.);
    vec2 dialRay=vec2(sunDir.x,dot(sunDir.yz,vec2(-axis.y,axis.x)));
    float scope=1./max(.001,length(dialRay));
    dialRay*=scope;
    float along=-dot(p,dialRay)*scope;
    float height=.072+along*abs(dot(sunDir.yz,axis));
    float radius=.0166-.0043*smoothstep(.095,.61,height);
    float edge=abs(p.x*dialRay.y-p.y*dialRay.x)-radius;
    float blur=max(.00052,.00465*along)+.51*length(fwidth(p));
    float cover=smoothstep(0.,.009,along)*(1.-smoothstep(.611,.661,height));
    sh=min(sh,1.-cover*(1.-smoothstep(-blur,blur,edge)));
  }
  float direct=max(0.,NoL);
  
  vec3 skyIllum=ambientRGB*(.873+.361*n.y)*mix(.778,1.,sh);
  // A roof keeps out much of the diffuse skylight, too. Do not darken
  // its sunlit upper surface.
  skyIllum*=1.-local.b*.37*(1.-sh)*mix(1.,.42,smoothstep(.41,.99,n.y));
  skyIllum=gatherIndirect(skyIllum,P,normalize(N),n,view,sh);
  vec3 diffuse=skyIllum+sunRGB*direct*sh;
  // Warm reflected light under projecting eaves and in enclosed rooms.
  float source=night+.137*dusk;
  float warmth=local.r*source*(.129+.323*exp(-abs(level-2.2)*.39));
  diffuse+=vec3(1.,.443,.143)*warmth*(1.-night*.665); 
  float portico=local.a*(1.-smoothstep(10.5,19.,level));
  float court=portico*(1.-sh)*(.678+.312*max(0.,-n.y)+.203*max(.0,NoL));
  diffuse+=vec3(.159,.128,.087)*(1.-night)*court;
  diffuse+=vec3(.031,.025,.026)*local.b*(1.-night)*(1.-sh);
  #ifndef LAND_PASS
    float porch=(1.-sh)*max(.0,1.-n.y*.67)*(1.-night*.889);
    float arch=1.-smoothstep(12.,22.,level);
    bool art=id==10||id==37||(id>=56&&id<=59)||(id>=100&&id<=108)||id==53||id==54;
    bool panel=id==112||id==3||id==24||id==11||id==12||id==19;
    float roomMask=1.-.724*closeRoom(P);
    float gather=porch*arch*roomMask;
    if(art||panel){
      vec3 reflected=mix(vec3(.231,.217,.19),vec3(.257,.168,.109),dusk);
      diffuse+=gather*reflected*(art?1.034:.433);
      if(art){
        float lapis=smoothstep(.0,.205,max(color.b,color.g)-color.r);
        color*=vec3(1.052,1.09,1.132)+lapis*vec3(.027,.144,.228);
        color=mix(vec3(dot(color,vec3(.221,.711,.068))),color,1.087);
      }
      if(id==112)color*=vec3(1.078,1.131,1.123);
    }
  #endif
  float received=closeRoom(P)*local.a*(1.-sh);
  if(received>.03) {
    vec3 indirect=textureLod(roomCube,n,5.58).rgb;
    diffuse+=received*(.546*indirect*indirect-.042*ambientRGB);
  }
  // Light from the stone court reaches the shaded, north-facing stage.
  vec3 stage=abs(P-vec3(880.,12.,569.));
  float bounce=1.-smoothstep(8.,13.,max(max(stage.x,stage.z),stage.y*.83));
  diffuse+=vec3(.158,.134,.105)*bounce*(1.-night*.89)*(.74+.26*max(0.,-n.z));
  ${hallLight}
  ${studyLight}
  ${porcelainWrap}
  #ifndef LAND_PASS
  if(id==48 || id==49 || id==50||id==109){
    float wax=pow(max(0.,dot(sunDir,view)),1.61);
    bool bloom=id==49||id==109;
    vec3 internal=bloom?vec3(.496,.327,.378):vec3(.282,.377,.15);
    diffuse+=internal*(1.-night)*(.583+wax)*(.327+.673*sh);
    if(id==48){
      float through=max(0.,-NoL)*(.061+.939*sh);
      float vein=clamp(tile(48.,U.xy).a+.24,.0,1.);
      diffuse+=sunRGB*vec3(.552,.533,.237)*through*(1.111-.431*vein);
      diffuse+=vec3(.115,.132,.147)*(1.-night)*(.4+.6*sh);
      returnLight+=vec3(.007,.012,.018)*smoothstep(.1,.5,n.y);
    }
    if(bloom){
      float thin=.151+.445*abs(dot(sunDir,n));
      float scatter=(.617+.464*sh)*(.418+thin*.327);
      diffuse=mix(diffuse,ambientRGB*.91+sunRGB*scatter+internal*wax*(1.-night),id==109?.351:.519);
      diffuse+=sunRGB*(.132+.287*wax);
      occ=mix(occ,1.,.247);
    }
  }
  if(id==177||id==178){
    float transmitted=max(0.,-NoL)*sh;
    diffuse+=(1.-night)*vec3(.212,.247,.179)+sunRGB*vec3(.417,.451,.189)*transmitted;
    diffuse+=sunRGB*.121*sh;
  }
  if(id==110){
    diffuse=mix(diffuse,ambientRGB+sunRGB*.638,.521);
    occ=mix(occ,1.,.54);
  }
  if(id==111){
    float rim=pow(max(0.,1.-abs(dot(n,view))),3.);
    color=mix(color*vec3(.782,.936,.643),vec3(.923,.977,.873),.177+rim*.713);
    diffuse=ambientRGB+sunRGB*(.39+.576*abs(dot(n,sunDir)));
    reflectivity=2.; roughness=.112;
  }
  #endif
  #if !defined(PLEASURE_CRAFT) && !defined(PADDY) && !defined(GOLDFISH) && !defined(EGRET)
    occ*=floorVisibility(P,normalize(N),d,sh*max(.0,n.y));
  #endif
  ${waterBounce}
  ${reflectedSun}
  vec3 albedo=color*color;
  vec3 lacquer=receiveLanterns(P,n,-view,albedo,roughness,metallic,reflectivity,diffuse);
  vec3 surface=albedo*diffuse*occ*(1.-.724*metallic);
  surface+=returnLight*sh*(1.-night)+lacquer*occ;
  surface+=highlights(n,-view,albedo,roughness,metallic,reflectivity,sh,occ,room,door);
  surface+=specularWindow*occ;
  ${porcelainLight}
  ${taperGlow}
  if(id==78)surface=albedo*(.716+.284*sh)+.098*surface;
  if(lit>0.)surface+=(id==16?vec3(1.496,.426,.071):vec3(1.034,.401,.102))*lit*(.85+.21*tex.r);
  #ifdef GOLDFISH
    float sheen=1.19+.129*cos(P.x*17.+4.*sin(P.z*6.11+clock));
    surface=surface*sheen+color*color*(.453-.41*night);
  #else
    if(P.y<-.87&&P.x>404.&&P.x<472.&&P.z>828.&&P.z<868.){
      vec2 st=P.xz*5.+vec2(clock*.44,clock*.28);
      vec2 bent=sin(st.xy+1.684*cos(st.yx*1.28-clock*.32));
      float lightline=pow(1.-abs(.5*(bent.x+bent.y)),8.);
      surface=surface*.619+vec3(.013,.044,.043)*(1.-night*.83)
        +lightline*vec3(.015,.032,.019)*sh*sunRGB;
    }
  #endif
  vec3 c=sqrt(max(vec3(0.),surface));
  gl_FragColor=vec4(grade(air(c,view,d)),mix(1.,clamp(d/32.,.0,1.),capturing));
  #ifdef EGRET
    if(capturing<.5)gl_FragColor.a=.0;
  #endif
}`

const skyFragment =
  palette +
  `
uniform sampler2D skyDay,skyLate;
${evening}
varying vec3 dir;
void main(){
  vec3 v=normalize(dir);
  float a=max(.0,dot(v,sunDir));

  vec2 uv=solarMap(v);
  float cHeight=clamp(v.y,.0,1.);
  vec3 sky=textureLod(skyDay,uv+vec2(.595167,.0),0.).rgb;
  float g=pow(1.-cHeight,3.7);
  vec3 unlit=mix(vec3(.287,.511,.719),vec3(.857,.892,.931),g);
  vec3 day=mix(unlit,sky*vec3(.983,1.121,1.151),.89);
  float blue=max(0.,day.b-day.r);
  day+=blue*vec3(.014,.016,.0);
  day=mix(day,vec3(1.073,1.02,1.006),g*.093);
  vec3 late=textureLod(skyLate,eveningMap(uv,.0008),0.).rgb;
  float focus=pow(a,5.);
  float rise=1.-smoothstep(.033,.537,cHeight);
  float warm=clamp(rise*.538+focus*.421,.0,1.);
  vec3 c;
  if(sunDir.x>.64){
    vec3 filterRGB=mix(vec3(1.014,1.062,1.038),vec3(1.158,.993,.828),warm*.81+.142);
    c=mix(late*filterRGB,mix(vec3(.32,.451,.691),haze,rise),.093);
    c+=vec3(.076,.052,.028)*rise;
  }else if(dusk>.825){
    vec3 filterRGB=mix(vec3(1.084,1.046,.986),vec3(1.284,.861,.667),warm+.054);
    vec3 twilight=mix(vec3(.219,.347,.549),vec3(1.031,.491,.256),pow(rise,1.398));
    c=mix(late*filterRGB,twilight,.128+.124*rise+.113*focus);
    c+=vec3(.172,.021,.004)*pow(rise,3.);
  }else c=day;
  float delta=length(v-sunDir);
  float ring=exp(-17.*delta)*.073+exp(-66.*delta)*.235;
  float disc=1.-smoothstep(.00406,.00512,delta);
  c+=sunRGB*(.038*pow(a,9.)+ring);
  c=mix(c,vec3(2.236,2.043,1.825),disc);
  if(night>.2){
    float cloud=smoothstep(.464,.925,sky.r-.19*g);
    c=mix(c,skyAtNight(v,sunDir,cloud,c),night);
  }
  c=mix(haze,c,smoothstep(-.007,mix(.139,.073,dusk),v.y));
  gl_FragColor=vec4(grade(c),1.);
}`
const waterVertex = `
#ifdef POOL
attribute vec3 offsetToJet;varying vec3 basinUV;
#endif
uniform mat4 mirrorVP;
varying vec3 P;
varying vec4 clip;
void main(){
  #ifdef POOL
    basinUV=offsetToJet;
  #endif
  P=(modelMatrix*vec4(position,1.)).xyz;
  clip=mirrorVP*vec4(P,1.);
  gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);
}`
const waterFragment = palette+shadowCode+waveSurface
const uniform = (initial) => ({ value: initial })
export function atmosphere(renderer, atlas, land, lightweight, garden) {
  const scene = new T.Scene()
  visibility(scene)
  const mirrorCam = new T.PerspectiveCamera()
  const mirrorTarget = new T.WebGLRenderTarget(16, 16,{depthTexture:new T.DepthTexture(16,16)})
  const shadows=sunlightMaps(renderer,lightweight)
  const uniforms = {
    goldfishPond: uniform(new T.Vector4()),
    innerPond: uniform(new T.Vector4()),
    wake: uniform(0),
    boatPosition: uniform(new T.Vector4(-10000, -10000, 0, 0)),
    irradiance: uniform(lightField(garden,land)),
    doorway:uniform(daylightGrid(garden.roofs)),
    clock: uniform(0),
    probeMix:uniform(0),roomCube:uniform(null),eyeSample:uniform(new T.Vector3()),capturing:uniform(0),
    ...shadows.uniforms,
    mirror: uniform(0),
    clipY: uniform(0),
    mirrorVP: uniform(new T.Matrix4()),
    sunDir: uniform(V([0, 1, 0])),
    sunRGB: uniform(V([1, 1, 1])),
    ambientRGB: uniform(V([0.6, 0.6, 0.6])),
    haze: uniform(V([1, 1, 1])),
    deep: uniform(V([0.2, 0.4, 0.4])),
    fogDensity: uniform(1),
    skyTurn: uniform(0),
    dusk: uniform(0),
    night: uniform(0),
    aerial: uniform(0),
    noiseMap: uniform(stamps(739)),
    skyDay: uniform(atlas.cloud),
    skyLate: uniform(atlas.dusk),
    moon:uniform(atlas.moon),stars:uniform(atlas.stars),
    atlas: uniform(atlas.atlas),
    facets:uniform(atlas.facets),
    riverstone:uniform(atlas.riverstone),slate:uniform(atlas.slate),
    letters:uniform(atlas.letters),paint:uniform(atlas.paint),
    land: uniform(land),
    reflected: uniform(mirrorTarget.texture),
    reflectionDepth:uniform(mirrorTarget.depthTexture),
    clipping:uniform(new T.Vector2()),
    ripples:uniform(slopes()),
    detail: uniform(lightweight ? 0 : 1),
  }
  const courtyardLight=courtyards(uniforms,lightweight)
  const glazingLight=gardenMirror(renderer,scene,uniforms,garden,lightweight)
  let phase=1
  const studioLighting=rooms(garden.roofs,uniforms)
  const cameraOutput=optics(renderer,lightweight,uniforms)
  const bounceLight=surroundings(renderer,scene,uniforms,lightweight)
  let version=0
  function setTime(id) {
    phase=id
    version++
    const time = times[id]
    for (let [a, b] of [
      ['sunDir', 'sun'],
      ['sunRGB', 'direct'],
      ['ambientRGB', 'ambient'],
      ['haze', 'haze'],
      ['deep', 'water'],
    ]) {
      uniforms[a].value.copy(V(time[b]))
    }
    uniforms.sunDir.value.normalize()
    uniforms.skyTurn.value = Math.atan2(time.sun[2], time.sun[0])
    uniforms.dusk.value = time.twilight
    uniforms.night.value = time.night
    uniforms.fogDensity.value = time.mist
    force = true
  }
  const surface = new T.ShaderMaterial({
    uniforms,
    vertexShader: meshVertex,
    fragmentShader: meshFragment,
    side: T.DoubleSide,
  })
  // Keep the main opaque path free of discard. This lets a tiling GPU
  // eliminate masonry and landscape fragments behind walls at an early stage.
  const masked=new T.ShaderMaterial({
    defines:{MASKS:1}, uniforms,vertexShader:meshVertex,fragmentShader:meshFragment,side:T.DoubleSide
  })
  const ground = new T.ShaderMaterial({
    defines:{LAND_PASS:1},uniforms,vertexShader:meshVertex,fragmentShader:meshFragment,side:T.DoubleSide
  })
  const tidal = new T.ShaderMaterial({
    defines:{LAND_PASS:1,MASKS:1},uniforms,vertexShader:meshVertex,fragmentShader:meshFragment,side:T.DoubleSide
  })
  const clipped=[]
  surface.defaultAttributeValues.edgeUV=[0,0]
  masked.defaultAttributeValues.edgeUV=[0,0]
  const sky = new T.Mesh(
    new T.SphereGeometry(1, 40, 24),
    new T.ShaderMaterial({
      uniforms,
      depthWrite: false,
      side: T.BackSide,
      vertexShader:
        'varying vec3 dir;void main(){dir=position;gl_Position=projectionMatrix*viewMatrix*vec4(position*3500.+cameraPosition,1.);gl_Position.z=gl_Position.w;}',
      fragmentShader: skyFragment,
    }),
  )
  sky.frustumCulled = false
  sky.renderOrder = 20
  scene.add(sky)
  const water = new T.Mesh(
    new T.PlaneGeometry(2560, 1984),
    new T.ShaderMaterial({ uniforms, vertexShader: waterVertex, fragmentShader: waterFragment }),
  )
  water.rotation.x = -PI / 2
  water.position.set(1200, 0, 912)
  water.renderOrder = 4
  scene.add(water)
  const lakeInView=waterCoverage(renderer,water)
  const pondChecks=[]
  for(const [area,key] of [[garden.pond,'goldfishPond'],[garden.innerPond,'innerPond']]){
    if(!area)continue
    const {x,z,w,d}=area
    uniforms[key].value.set(x,z,w/2,d/2)
    const pond = new T.Mesh(
      new T.PlaneGeometry(w, d),
      new T.ShaderMaterial({
        uniforms,
        defines: { TANK: 1 },
        vertexShader: waterVertex,
        fragmentShader: waterFragment,
        transparent: true,
        depthWrite: false,
      }),
    )
    pond.rotation.x = -PI / 2
    pond.position.set(x, 0, z)
    pond.renderOrder = 5
    pond.layers.set(1)
    scene.add(pond)
    pondChecks.push(waterCoverage(renderer,pond))
  }
  const pondInView=force=>{
     let visible=false
     for(let test of pondChecks)visible=test(force)||visible
     return visible
  }
  const projectBasins=basinLens()
  let basins
  function addPools(geometry,y,impact) {
    const target = new T.WebGLRenderTarget(320,204,{depthTexture:new T.DepthTexture(320,204)})
    const local = { ...uniforms, footprint:uniform(new T.Vector4(1,1,1,1)), impact:uniform(impact), mirrorVP: uniform(new T.Matrix4()), reflected: uniform(target.texture),reflectionDepth:uniform(target.depthTexture) }
    const surface = new T.Mesh(
      geometry,
      new T.ShaderMaterial({
        uniforms: local,
        defines: { POOL: 1 },
        vertexShader: waterVertex,
        fragmentShader: waterFragment,
      }),
    )
    surface.layers.set(1)
    surface.renderOrder = 4
    scene.add(surface)
    geometry.computeBoundingBox()
    const boxes=garden.pools.map(p=>{
      const b=new T.Box3()
      for(const [x,z] of p.points)b.expandByPoint(new T.Vector3(x,y,z))
      return b
    })
    basins = { boxes,target, surface, y, local, bounds: geometry.boundingBox,inView:waterCoverage(renderer,surface) }
  }
  const dir=new T.Vector3(),look=new T.Vector3()
  let force=true,lastReflection=0,hadLake=false,hadPool=false
  const frustum = new T.Frustum(),
    viewProjection = new T.Matrix4()
  function render(camera, t, dirty, moving) {
    let h = camera.position.y
    courtyardLight(camera.position,phase)
    studioLighting(camera.position)
    // Gain depth precision at altitude. With a doorway-sized near plane,
    // a distant lake and its bed sometimes collapse to the same depth.
    const near = h > 82 ? max(0.164, (h - 82) * 0.115) : 0.164
    if (camera.near !== near) {
      camera.near = near
      camera.updateProjectionMatrix()
    }
    uniforms.clock.value = t
    uniforms.clipping.value.set(near,near/camera.far)
    uniforms.aerial.value = smooth(82, 458, h)
    camera.getWorldDirection(dir)
    water.visible=false
    sky.visible=false
    const lakeVisible=lakeInView(force),pondVisible=pondInView(force)
    const poolVisible=basins?.inView(force)
    const newView=force||dirty||moving
    const lightChanged=shadows.render(scene,camera.position,dir,uniforms.sunDir.value,dirty,force,moving,performance.now())
    if(force)lastReflection=-1
    force=false
    water.visible=true
    sky.visible=true
    const now = performance.now()
    if (basins) {
      const { x, z } = camera.position
      frustum.setFromProjectionMatrix(
        viewProjection.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse),
      )
      basins.surface.visible = x > 1330 && x < 2320 && z < 512 && frustum.intersectsBox(basins.bounds)&&basins.boxes.some(b=>frustum.intersectsBox(b))
    }
    // When an occluded pond re-enters the view, refresh its projection 
    // and texture in the same render. Keep an older texture in its own
    // coordinate system while visibility results are in flight.
    const seeLake=lakeVisible||pondVisible||lastReflection<1
    const seePool=basins?.surface.visible && (poolVisible||lastReflection<1) && h>basins.y-.01
    const revealed=(seeLake&&!hadLake)||(seePool&&!hadPool)
    hadLake=seeLake
    hadPool=seePool
    if ((seeLake||seePool)&&(revealed || lastReflection < 1 || moving || dirty || lightChanged || now - lastReflection > (lightweight ? 153 : 85))) {
      const m = mirrorCam
      m.copy(camera)
      m.userData.water=true
      m.layers.disable(1)
      m.layers.disable(2)
      m.position.y = -h
      look.copy(dir)
      look.y = -look.y
      look.add(m.position)
      m.lookAt(look)
      m.updateMatrixWorld()
      scene.traverseVisible(o=>{
        if(o.material===surface){clipped.push(o);o.material=masked}
        if(o.material===ground){clipped.push(o);o.material=tidal}
      })
      uniforms.mirror.value = 1
      water.visible = false
      if(seeLake) {
        uniforms.mirrorVP.value.multiplyMatrices(m.projectionMatrix, m.matrixWorldInverse)
        renderer.setRenderTarget(mirrorTarget)
        renderer.render(scene, m)
      }
      if (seePool) {
        const { y, target, local } = basins
        m.position.y += y * 2
        look.y += y * 2
        m.lookAt(look)
        m.updateMatrixWorld()
        if(projectBasins(m,basins)){
          local.mirrorVP.value.multiplyMatrices(m.projectionMatrix, m.matrixWorldInverse)
          uniforms.clipY.value = y
          m.layers.enable(3)
          renderer.setRenderTarget(target)
          renderer.render(scene, m)
          uniforms.clipY.value = 0
        }
      }
      water.visible = true
      for(const mesh of clipped)mesh.material=mesh.material===tidal?ground:surface
      clipped.length=0
      uniforms.mirror.value = 0
      lastReflection = now
    }
    glazingLight(camera,t,version,moving)
    bounceLight(camera,t,version)
    cameraOutput.render(scene,camera,newView)
  }
  function resize(w, h) {
    cameraOutput.resize(w,h)
    let a = min(lightweight ? 0.606 : 0.893, (lightweight ? 790 : 1680) / max(w, h))
    mirrorTarget.setSize(max(16, round(w * a)), max(16, round(h * a)))
    basins?.target.setSize(max(16, round(w * a * 0.704)), max(16, round(h * a * 0.704)))
    lastReflection = 0
  }
  setTime(1)
  return {
    scene,
    uniforms,
    surface,masked,ground,
    halos: glimmer(uniforms),
    addPools,
    render,
    setTime,
    resize,
    water,
    invalidate() {
      force = true
    },
  }
}
export { palette, shadowCode }
