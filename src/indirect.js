// A sparse, world-space irradiance field. Each occupied column stores a
// height interval, the visible portion of the sky and first-order moments
// of the light reaching that point on paths with one diffuse reflection.
import * as T from 'three'
import {surfaceData} from './carving.js'

export function courtyards(uniforms,small){
  const source=surfaceData('light')
  const [,n,w,d,h,spans,count]=new Uint32Array(source,0,8)
  const [step,vertical,base]=new Float32Array(source,32,3)
  const starts=new Uint32Array(source,48,spans)
  const data=new Uint8Array(source,48+4*spans)
  const lookup=new Uint32Array(w*d)
  // Retain the compressed layout in system memory. Unpack a column only
  // when the viewer enters its district or the sun changes direction.
  let id=0,start=0
  for(let j=0;j<starts.length;j++){
    const a=starts[j],bottom=(a>>>21)&31,len=1+(a>>>26)
    id+=a&2097151
    lookup[id]=start | (bottom<<22) | (len<<27)
    start+=len
  }
  if(count!==start||n!==20||count>=4194304)throw Error('Invalid courtyard lighting field')
  const size=small?88:144,plane=size*size,slab=4*plane*h
  const pixels=new Uint8Array(slab*3)
  const field=new T.Data3DTexture(pixels,size,size,h*3)
  field.minFilter=field.magFilter=T.LinearFilter
  const scale=new T.Vector3(1/(size*step),1/(size*step),1/(3*h*vertical))
  const anchor=new T.Vector3(0,0,(vertical*.5-base)/(3*h*vertical))
  uniforms.indirectGrid={value:field}
  uniforms.indirectScale={value:scale}
  uniforms.indirectOffset={value:anchor}
  uniforms.indirectMix={value:1}
  let previous=-1,cx=-1e5,cz=-1e5
  const row=new Uint8Array(n)
  return (pos,time)=>{
    const a=pos.x/step,b=pos.z/step
    if(previous===time&&Math.max(Math.abs(a-cx),Math.abs(b-cz))<size*.117)return
    previous=time
    cx=Math.round(a);cz=Math.round(b)
    const x0=cx-size/2,z0=cz-size/2
    anchor.x=-x0/size;anchor.y=-z0/size
    pixels.fill(0)
    const offset=4+(time===3?1:time)*3
    const useLamps=time===3,heading=useLamps?17:13
    for(let z=Math.max(0,-z0);z<Math.min(size,d-z0);z++){
      for(let x=Math.max(0,-x0);x<Math.min(size,w-x0);x++){
        const code=lookup[(z+z0)*w+x+x0]
        if(!code)continue
        const y=(code>>>22)&31,len=code>>>27,p=code&4194303
        let i=4*(x+z*size+y*plane)
        row.fill(0)
        for(let j=0;j<len;j++,i+=4*plane){
          for(let k=0;k<7;k++){
            const channel=k<4?k:k-4+heading
            row[channel]+=data[p+j+channel*count]
          }
          for(let k=offset;k<offset+3;k++)row[k]+=data[p+j+k*count]
          pixels[i]=row[0]*8
          pixels[i+1]=row[1]*7
          pixels[i+2]=row[2]*7
          pixels[i+3]=row[3]*7
          for(let k=0;k<3;k++){
            pixels[i+slab+k]=row[offset+k]*8
            pixels[i+2*slab+k]=row[k+heading]*(useLamps?9:15)
          }
          pixels[i+slab+3]=255
          if(useLamps){
            row[16]+=data[p+j+16*count]
            pixels[i+2*slab+3]=row[16]*8
          }
        }
      }
    }
    field.needsUpdate=true
  }
}

export const energyVolume=`
uniform highp sampler3D indirectGrid;
uniform vec3 indirectScale,indirectOffset;
uniform float indirectMix;
vec3 gatherIndirect(vec3 fallback,vec3 point,vec3 orient,vec3 shading,
                    vec3 view,float lit){
  vec3 face=faceforward(orient,view,orient);
  // A small shift into the receiving hemisphere avoids looking up the
  // irradiance of another room through a thin partition.
  vec3 pos=point+face*vec3(.937,.709,.937)-view*.154;
  vec3 uvw=pos.xzy*indirectScale+indirectOffset;
  vec2 edge=abs(uvw.xy-.5);
  float fade=(1.-smoothstep(.275,.497,max(edge.x,edge.y)))
              *(1.-smoothstep(.274,.329,uvw.z))*indirectMix;
  if(fade<.001||uvw.z<.0)return fallback;
  vec4 pigment=texture(indirectGrid,uvw+vec3(.0,.0,1./3.));
  if(pigment.a<.02)return fallback;
  float inv=1./pigment.a;
  vec4 sky=texture(indirectGrid,uvw)*inv;
  vec4 transfer=texture(indirectGrid,uvw+vec3(.0,.0,2./3.))*inv;
  vec3 direction=transfer.rgb;
  float opening=sky.x*(255./248.);
  vec3 Y=(sky.yzw*(255./224.)-.5)/.922;
  vec3 bounced=(direction*(255./240.)-.5)/.58;
  vec3 normal=normalize(.342*face+.658*faceforward(shading,view,orient));
  float elevation=dot(Y,normal);
  float visible=clamp(.5*opening+elevation,.0,1.);
  vec3 rock=pigment.rgb*inv*(255./248.);
  vec3 mineral=rock*rock*clamp(.5+dot(bounced,normal),.076,1.229);
  // Preserve some energy from second and later bounces, in particular
  // under overhangs. In moonlight the direct solar term has vanished.
  vec3 radiance=ambientRGB*(.158+1.011*visible)
    +mineral*mix(vec3(1.497,1.419,1.403),vec3(.144,.256,.408),night);
  float boundary=smoothstep(.05,.997,pigment.a);
  float confidence=(.757-.176*lit)*boundary*fade;
  if(night>.8){
    vec3 towards=(direction*(255./252.)-.5)*2.;
    float emission=transfer.a*transfer.a*1.354;
    float facing=clamp(.583+dot(towards,normal),.041,1.65);
    radiance=ambientRGB*(.126+.983*visible)+rock*rock*vec3(.079,.136,.213);
    radiance+=vec3(1.318,.487,.127)*emission*facing;
    confidence=.867*boundary*fade;
  }
  return mix(fallback,radiance,confidence);
}
`
