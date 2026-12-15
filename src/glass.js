// A small glazed opening is constructed as a deep reveal, two sashes
// and a radial fanlight. Each glass sheet has a different surface tilt.
import {registerPane,paneLight} from './courtReflection.js'
import {PI,TAU,cos,sin,round,max,tint,min,abs} from './math.js'
import {profile,white,bone,shadow,slab,curve,fillet} from './mouldings.js'
import {stoneCourse} from './reliefs.js'
import * as S from './surfaces.js'

export const glazing=`
  // Old sheet glass with a slight sag between the glazing bars. The
  // small, slowly varying deviation splits the mirrored sky into panes.
  if(id==78){
    vec2 grid=U.xy*6.;
    vec2 localUV=fract(grid);
    vec2 cell=floor(grid);
    vec2 jitter=vec2(cellHash(cell+floor(P.xz*.0221)),cellHash(cell.yx+.74));
    vec2 tangent=vec2(N.z,-N.x);
    vec2 pos=vec2(dot(P.xz,tangent),P.y);
    vec3 melt=texture(noiseMap,pos*vec2(.0126,.00347)).rgb;
    vec2 slope=(melt.gb-.5)*vec2(.043,.027)+.054*(jitter-.5)+.038*(localUV-.5);
    n=normalize(n+vec3(tangent.x*slope.x,slope.y,tangent.y*slope.x));
    float angular=abs(dot(n,view));
    vec2 edge=min(localUV,1.-localUV);
    float nearLead=min(edge.x,edge.y);
    float area=1.-smoothstep(.122,.621,length(fwidth(grid)));
    float dulled=area*(1.-smoothstep(.0,.137,nearLead));
    float dirt=.493*grain+.284*melt.x+.223*jitter.g;
    float rough=.058+.108*dirt+.121*dulled;
    vec3 reflected=reflect(view,n);
    vec2 tc=vec2(.595+(atan(reflected.z,reflected.x)-skyTurn)*.15915494,
      1.-asin(clamp(reflected.y,.0,1.))*.63661977);
    vec3 environment=mix(textureLod(skyDay,tc,rough*8.94).rgb,
      textureLod(skyLate,tc,rough*9.36).rgb,dusk);
    vec3 hazeColour=vec3(.212,.275,.241);
    vec3 field=mix(hazeColour,environment,smoothstep(.0,.159,reflected.y));
    field*=mix(vec3(1.),vec3(.102,.16,.239),night);
    vec3 captured=textureLod(roomCube,reflected,rough*6.742).rgb;
    float intensity=closeRoom(P)*.901;
    vec3 radiance=mix(field*field,captured*captured*1.18,intensity);
    ${paneLight}
    // A dark reveal and folded textile behind the glass. Project rays
    // onto its recessed plane so its edges move relative to the glazing.
    vec2 planar=vec2(dot(view.xz,tangent),view.y);
    vec2 curtain=U.xy+.39*planar/max(.12,angular);
    float pleats=sin(curtain.x*77.1+1.186*cos(2.7*curtain.y));
    float shade=smoothstep(.0,.066,min(curtain.x,1.-curtain.x));
    float folds=clamp(.28+.72*abs(2.*curtain.x-1.)+.081*sin(curtain.y*3.37),.0,1.);
    float roomLight=.413+.439*cellHash(floor(P.xz*.191))+.069*grain;
    vec3 lining=vec3(.019,.021,.018)*(.439+.782*folds+.157*pleats)*shade;
    vec3 tintGlass=vec3(.804,1.026,1.084)*(.713+.188*dirt+.31*jitter.r);
    float fresnel=.194+.57*pow(1.-clamp(angular,.0,1.),4.);
    float sunGlint=pow(max(.0,dot(reflected,sunDir)),553.)*2.811;
    vec3 lantern=vec3(.957,.393,.078)*(.171+.124*pleats+.591*shade)*roomLight;
    vec3 beyond=mix(lining*(1.-night),lantern,(night+.122*dusk)*(.58+.38*folds));
    vec3 surfaceLight=radiance*tintGlass*fresnel+sunGlint*sunRGB*.812;
    vec3 transmitted=beyond+surfaceLight+.013*vec3(.55,.77,.79)*grain*(1.-night);
    color*=sqrt(max(vec3(.0),transmitted*(1.-.511*dulled)));
    metallic=.0;
    roughness=rough;
    reflectivity=.331;
  }
`
const frames=new Map()
function windowFrame(w,h,ornate){
  const key=round(w*1000)*100000+round(h*1000)*2+(ornate?1:0)
  if(frames.has(key))return frames.get(key)
  const make=quality=>g=>{
    const r=.5*w,H=h-r
    const n=quality===2?39:quality?18:10
    const timbre=0x705039, gilt=0xb49761,lead=0x756344
    const arch=(R=r,angle=PI)=>Array.from({length:n+1},(_,i)=>{
      const a=(i/n-.5)*angle
      return [R*sin(a),H+R*cos(a)]
    })
    const path=[[-r,0],...arch(),[r,0]]
    profile(g,path,quality?[[-.021,.009,.611],[-.021,.104,.711],[-.011,.142,.864],
      [.012,.151,.912],[.019,.19,1],[.046,.199,1],[.061,.168,.893],
      [.123,.165,.799],[.154,.211,.964],[.167,.213],[.179,.197,.891],[.181,-.034,.587]]:
      [[-.02,.013,.731],[-.02,.159],[.149,.177],[.149,-.05]],white)
    const frame=[[-r+.071,.039],...arch(r-.071),[r-.071,.039]]
    profile(g,frame,[[-.069,.027,.53],[-.069,.063,.717],[-.047,.098],[-.028,.087,.963],
      [.013,.106,.892],[.06,.096,.579],[.082,.014,.512]],timbre,S.Coating)
    if(quality===2){
      filletMetal(g,arch(r-.051),.097,.0094,gilt)
      filletMetal(g,arch(r-.127),.078,.0147,gilt)
    }
    const sill=quality?[
      [-.273,r+.091,.105],[-.246,r+.117,.158],[-.223,r+.139,.171],[-.144,r+.15,.219],
      [-.118,r+.188,.223],[-.077,r+.203,.353],[-.051,r+.269,.358],
      [.024,r+.269,.362],[.051,r+.251,.34]
    ]:[[-.158,r+.219,.248],[.031,r+.219,.248]]
    stoneCourse(g,sill,white)
    // Rebated centre stile, brass catches, muntins and light bars.
    g.box(0,H/2,.087,.078,H,.092,timbre,S.Coating)
    g.box(0,H,.094,w,.103,.136,timbre,S.Coating)
    if(quality){
      g.box(0,H/2,.142,.027,H,.026,gilt,S.Bronze)
      g.box(0,H+.017,.154,w-.102,.028,.023,gilt,S.Bronze)
      g.box(0,H*.292,.162,.111,.251,.026,0x9e7f48,S.Bronze)
      for(let s of [-1,1]){
        g.box(s*.052,H/2,.092,.034,H,.038,lead,S.Bronze)
        if(quality===2){
          const p=Array.from({length:13},(_,j)=>[s*.026,H*.295+.092*cos(j*PI/12),.172+.072*sin(j*PI/12)])
          g.pipe(p,.0094,gilt,7,S.Bronze)
        }
      }
    }
    const b=quality===2?.025:.031
    for(let i=1;i<6;i++){
      if(i===3)continue
      let x=w*(i/6-.5)
      g.box(x,H*.5,.065,b,H,.048,lead,S.Bronze)
      if(quality===2)g.box(x,H*.5,.091,.012,H,.011,gilt,S.Bronze)
    }
    for(let j=1;j*w/6<H-.106;j++){
      const y=j*w/6
      g.box(0,y,.064,w-.104,b,.038,lead,S.Bronze)
      if(quality===2)g.box(0,y+.004,.087,w-.243,.013,.014,gilt,S.Bronze)
    }
    for(let j=-4;j<=4;j++){
      const a=PI*j/10
      const at=t=>[t*r*sin(a),H+t*r*cos(a),.076]
      g.rod(at(.076),at(.916),.019,.015,timbre,quality?6:4,S.Coating)
      if(quality===2){
        const p=t=>[t*r*sin(a),H+t*r*cos(a),.097]
        g.rod(p(.199),p(.897),.0073,.009,gilt,4,S.Bronze)
      }
    }
    if(quality){
      for(let R of [.302*r,.659*r])filletMetal(g,arch(R),.086,.021,lead)
      g.orb(0,H+.039,.163,.109,.109,.046,gilt,S.Bronze,12,5)
      for(let s of [-1,1]){
        g.box(s*(r+.078),H,.128,.347,.146,.333,white,S.Stone)
        g.box(s*(r+.078),H+.079,.134,.379,.056,.369,bone,S.Stone)
      }
    }
    const base=.126*min(1.47,r)
    const crown=[[-base,h-.044],[base,h-.044],[base*1.633,h+.278],[-base*1.633,h+.278]]
    slab(g,crown,.278,.343,white)
    if(quality&&ornate){
      g.box(0,h+.212,.279,3.52*base,.088,.055,white,S.Stone)
      g.orb(0,h+.087,.284,.081,.109,.058,bone,S.Stone,10,7)
      for(let s of [-1,1]){
        const c=curve([[s*base,h+.003],[s*base*1.524,h+.125],[s*base*1.136,h+.182]],5)
        fillet(g,c,.307,.029)
      }
    }
  }
  const close=make(2),side=make(1),far=make(0)
  close.level=d=>d<12?close:d<45?side:far
  frames.set(key,close)
  return close
}

function filletMetal(g,line,z,r,color) {
  g.pipe(line.map(([x,y])=>[x,y,z]),r,color,6,S.Bronze)
}

export function windowPane(g,x,y,z,w,h,ornate=true) {
  const r=w*.5,H=h-r
  if(g.far){
    g.panel(x,y+h*.5,z+.035,w,h,0x334246)
    return
  }
  registerPane(g,x,y+h*.5,z+.036,w,h)
  const n=g.near?22:12
  const front=z+.036
  // Continuous local coordinates across the straight and round sections.
  g.at(x,y,0,0,()=>{
    for(let j=0;j<=n;j++){
      const a=PI*(j/n-.5)
      const X=r*sin(a),Y=H+r*cos(a)
      const k=g.count
      for(let v of [0,Y])g.v(X,v,front,0,0,1,0xf8f3e8,S.Glazing,.5+X/w,v/w,.86)
      if(j)g.quad(k-2,k,k+1,k-1)
    }
  })
  if(g.near)g.stamp(windowFrame(w,h,ornate),x,y,z,0,183,1)
  else {
    g.box(x,y-.063,z+.114,w+.423,.173,.353,white,S.Stone)
    g.box(x,y+H/2,z+.077,.062,H,.108,0x694c33)
  }
}
