import {windowReflections} from './teaLight.js'
import {windowFields,lightingHeight} from './chamberLight.js'
import {fixedTexture} from './resident.js'
import * as T from 'three'
import {surfaceData,discard} from './carving.js'

export function daylightGrid(roofs){
  const width=256,height=lightingHeight(),depth=224
  const voxels=new Uint8Array(width*height*depth*4)
  let index=0
  for(const key of ['aperture','frontHall','shrine']){
    const data=surfaceData(key)
    const [,w,h,d]=new Uint32Array(data,0,4)
    if(w!==width||h!==48||d!==(index===0?96:64))throw Error('Invalid light volume '+key)
    const count=w*h*d,raw=new Uint8Array(data,16)
    for(let c=0;c<4;c++){
      let v=0
      for(let i=0;i<count;i++){
        v+=raw[count*c+i]
        voxels[index+4*(i+Math.floor(i/(256*48))*256*(height-48))+c]=Math.min(255,4*(v&255))
      }
    }
    discard(key)
    index+=width*height*d*4
  }
  windowFields(voxels,roofs)
  const field=new T.Data3DTexture(voxels,width,height,depth)
  field.minFilter=field.magFilter=T.LinearFilter
  field.needsUpdate=true
  return fixedTexture(field)
}

// The audience hall uses preintegrated daylight in model space. The three
// fields are the angular irradiance of the door, its flanking sashes and
// the rear wall. The diffuse sky colour and local lamp radiance remain live.
export const hallLight=`
  bool palace=P.x<1035.;
  bool upper=P.y>8.816;
  vec3 size=palace?vec3(32.6,6.1,12.12):upper?vec3(23.648,6.33,7.866):vec3(25.698,5.499,9.098);
  vec3 indoor=P-(palace?vec3(600.,5.71,1104.47):vec3(1470.,upper?12.103:5.8545,137.));
  vec3 extent=abs(indoor-vec3(0.,palace?.186:.0,0.))-.5*size;
  float room=1.-smoothstep(-.184,.165,max(max(extent.x,extent.z),extent.y-.05));
  vec3 door=normalize(vec3(.0,palace?.73:upper?.222:-.616,size.z*.5+.31)-indoor);
  if(room>.0){
    vec3 normal=faceforward(n,view,n);
    vec3 coordinate=.5+(indoor+vec3(.0,palace?-.235:.0,.0)+.109*normal-.021*view)/size;
    vec2 layers=palace?vec2(.0,96.):upper?vec2(160.,64.):vec2(96.,64.);
    coordinate.y=clamp(coordinate.y*48.,.501,47.499)/float(textureSize(doorway,0).y);
    coordinate.z=(layers.x+clamp(coordinate.z*layers.y,.501,layers.y-.501))/224.;
    vec4 values=texture(doorway,coordinate);
    vec3 solid=values.rgb*values.rgb;
    vec3 access=clamp(solid/max(vec3(.01),1.-solid),vec3(0.),vec3(4.2));
    float spherical=.74+.26*values.a;
    vec3 side=normalize(vec3(-indoor.x*.18,.83-indoor.y,size.z*.5+.36-indoor.z));
    vec3 back=normalize(vec3(-indoor.x*.18,.83-indoor.y,-size.z*.5-.36-indoor.z));
    float key=pow(access.r,.756)*(.164+.836*max(.0,dot(normal,door)));
    float fill=pow(access.g,.771)*(.338+.662*max(.0,dot(normal,side)));
    float edge=pow(access.b,.884)*(.213+.787*max(.0,dot(normal,back)));
    vec3 paper=vec3(.46,.428,.416)*(.813+.3*normal.y);
    vec3 sky=vec3(.786,.717,.614)*(.67+.94*ambientRGB);
    vec3 indirect=key*sky+fill*paper+edge*vec3(.323,.367,.44);
    float ground=1.-smoothstep(-1.63,.32,indoor.y);
    float total=dot(access,vec3(.818,.629,.711));
    float ceiling=smoothstep(.887,3.117,indoor.y);
    vec3 pigment=vec3(.14,.089,.064)*(1.+.301*ceiling-.301*ground);
    vec3 scattered=pigment*(.215+.837*min(1.086,total))*(1.-.212*normal.y);
    float hit=room*(1.-sh);
    diffuse*=1.-hit*mix(.846,.271,night);
    diffuse+=(indirect+scattered)*hit*spherical*(1.-.946*night);
    occ*=1.-.34*hit*(1.-values.a);
    // The paper itself transmits light from outside.
    if(id==11||id==12||(id>=93&&id<=95)||id==60){
      float silk=id==60?.762:smoothstep(.36,.712,tex.g);
      diffuse+=vec3(.929,1.02,1.203)*room*silk*(.757+.246*ceiling)*(1.-night);
    }
    if(id==7){
      float patches=fBm(indoor.xz*1.517);
      roughness=mix(roughness,.343+.189*patches,room);
      reflectivity+=1.13*room;
      color=mix(color,vec3(.478,.481,.491)*(.781+.136*patches+.27*tex.g)+.302*(color-.364),room);
    }
    // Gate the area-light lobe too. A pedestal behind the screen
    // should not pick up a bright reflection of the doorway.
    room*=smoothstep(.0,.389,total)*(.947-.48*night);
    if(!palace){
      if(id==180){
        // The broad transmission of the paper sashes warms the
        // polished metal. Keep the open centre bay as the brightest source.
        float lateral=fill+edge*.49+.136*values.a;
        diffuse+=hit*(1.-night)*vec3(.254,.187,.109)*lateral;
        room*=.443+.243*min(1.,key);
      }else room*=.72;
    }
  }
`

// Backlight the paper, expose daylight entering through the front bay
// and dim the underside of the writing desk. Each pavilion supplies the
// actual direction and span of its walls, including the rotated studies.
export const studyLight=`
  vec3 specularWindow=vec3(0.);
  if(studio.w>.001){
    vec3 q=P-studio.xyz;
    vec4 span=studioSpan;
    vec2 cell=windowLight.xy;
    // Use the height of each fragment to choose the window tier. Both
    // floors stay illuminated when seen together from the stairwell.
    if(nodes.z>.1&&q.y>nodes.z-.098){q.y-=nodes.z;span.y=nodes.w;cell=windowLight.zw;}
    mat2 axes=mat2(nodes.x,nodes.y,-nodes.y,nodes.x);
    q.xz=axes*q.xz;
    vec3 d=abs(q-vec3(0.,span.y*.5,0.))-vec3(span.x,span.y*.5,span.z);
    float enclosed=(1.-smoothstep(-.08,.107,max(d.x,max(d.y,d.z))))*studio.w;
    if(enclosed>.0){
      vec3 normal=faceforward(n,view,n);
      normal.xz=axes*normal.xz;
      vec3 portal=vec3(-q.x,span.y*.549-q.y,span.z+.33-q.z);
      vec3 r=normalize(portal);
      float above=smoothstep(.511,span.y*.832,q.y);
      float rear=smoothstep(.5*span.z,span.z,abs(q.z));
      float activation=enclosed*(1.-.951*night);
      float energy=.1;
      vec3 key=r;
      if(cell.x>=0.){
        // Gather on the visible side of a partition. Probe spacing is
        // anisotropic, especially where a long study is very shallow.
        vec3 scale=vec3(2.*span.x,span.y,2.*span.z);
        vec3 size=vec3(84.,24.,32.);
        vec3 extent=vec3(textureSize(doorway,0));
        float rows=(extent.y-48.)/24.;
        vec3 origin=vec3(84.*mod(cell.x,3.),48.+24.*mod(floor(cell.x/3.),rows),32.*floor(cell.x/(3.*rows)));
        vec3 grid=(q+vec3(span.x,0.,span.z))*size/scale;
        vec3 v=view;
        v.xz=axes*v.xz;
        vec3 coord=clamp(grid+.731*normal-.201*v,vec3(.502),size-.502);
        vec4 light=texture(doorway,(origin+coord)/extent);
        float l=light.r*light.r/.752;
        vec3 moment=(light.gba*2.-1.)*(l+.049);
        energy=max(.141*l,l+1.891*dot(normal,moment));
        // A narrow window gives a strong direction even when little
        // light reaches the back wall. Retain the warm diffuse return.
        float strength=length(moment);
        key=normalize(moment+r*(.013+.072*l));
        float warm=1.-smoothstep(.069,.468,strength/max(.015,l));
        vec3 tint=mix(vec3(.891,.926,1.027),vec3(1.091,.832,.632),warm);
        vec3 outLight=mix(vec3(1.),vec3(1.169,.75,.494),dusk);
        vec3 irradiance=outLight*tint*(energy+(.082+.077*warm)*l);
        vec3 dim=vec3(.019,.013,.008)*(.831+.352*above);
        float carry=activation*(1.-sh);
        irradiance/=1.+.451*max(.0,energy*cell.y-.39);
        diffuse=mix(diffuse,diffuse*.193+dim+irradiance*cell.y*2.041,carry);
        if(id==3||id==7)reflectivity+=.623*enclosed;
      }
      if(id==60||id==11||id==12||(id>=93&&id<=95)){
        float silk=id==60?.93:smoothstep(.34,.711,tex.g);
        diffuse+=vec3(.691,.765,.902)*activation*silk*(.423+.487*above)*(.423+.566*rear)*(.681+.428*fBm(q.xy*1.89));
      }
      ${windowReflections}
      door=mix(door,vec3(transpose(axes)*key.xz,key.y).xzy,enclosed);
      room=max(room,enclosed*min(.948,energy*cell.y*1.847)*(1.-.84*night));
    }
  }
`
