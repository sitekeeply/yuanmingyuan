import { surfaceData } from './carving.js'
import { Draft } from './mesh.js'
import { Boulder } from './surfaces.js'
import { clamp } from './math.js'

// Six independent Poly Haven meshes. All distance levels use the original
// texture coordinates. A change of resolution cannot move a mark on a rock.
export function shoreStones() {
  const source=surfaceData('shore'),data=new DataView(source)
  const rocks=[]
  let offset=8
  for(let i=0;i<data.getUint32(4,true);i++) {
    const count=data.getUint32(offset,true),length=data.getUint32(offset+4,true)
    offset+=8
    const build=(indices)=>{
      const remap=new Map(),g=new Draft()
      for(const ix of indices){
        if(!remap.has(ix)){
          remap.set(ix,g.count)
          const p=offset+ix*14
          const u=k=>data.getInt16(p+2*k,true)/32767
          const y=u(1)
          g.v(u(0),y,u(2),data.getInt8(p+6)/127,data.getInt8(p+7)/127,data.getInt8(p+8)/127,
            0xffffff,Boulder,data.getUint16(p+10,true)/65535,data.getUint16(p+12,true)/65535,
            clamp(.829+.294*y,.428,1))
        }
        g.idx.push(remap.get(ix))
      }
      return g.geometry()
    }
    const first=offset+count*14,last=first+2*length
    const reduced=data.getUint32(last,true)
    const near=build(new Uint16Array(source,first,length))
    const far=build(new Uint16Array(source,last+4,reduced))
    const m=last+4+2*reduced,middle=data.getUint32(m,true)
    const mid=build(new Uint16Array(source,m+4,middle))
    rocks.push({near,far,mid})
    offset=m+4+middle*2
  }
  return rocks
}
export const stones=`
uniform sampler2D riverstone,slate;
`
export const outcrop=`
   vec3 sampleRock=texture(riverstone,U.xy).rgb;
   vec3 detail=texture(slate,U.xy).rgb;
   float luma=dot(sampleRock,vec3(.459,.427,.114));
   vec3 stone=mix(sampleRock,vec3(luma),.492);
   float wetness=1.-smoothstep(.109,.372,P.y+.184*(grain-.452)+.136*(luma-.41));
   float moss=smoothstep(.019,.076,sampleRock.g-sampleRock.r);
   color*=stone*vec3(1.18,1.27,1.359)*(.91+.206*grain);
   color*=mix(vec3(1.),vec3(.506,.652,.42),.779*moss);
   color*=mix(vec3(1.),vec3(.645,.665,.674),wetness);
   n=mapped(n,U.xy,detail,1.034*fade);
   n=mapped(n,face*.819,maps(11.,face*.819),.289*fade);
   roughness=clamp(.632+.38*(detail.b-.342)-.436*wetness,.221,.942);
   reflectivity=.642+.249*wetness;
`

// Use two sets of physical coordinates across stones of very different
// widths. Relief remains in centimetres even on an enlarged monolith.
export const limestoneSkin=`
float rockLayer(vec3 p,vec3 w,float index,float strength,inout vec3 n) {
  vec3 rockX=maps(index,p.zy);
  vec3 rockY=maps(index,p.xz);
  vec3 rockZ=maps(index,p.xy);
  vec3 r=w.x*mapped(n,p.zy,rockX,strength)+w.y*mapped(n,p.xz,rockY,strength)+w.z*mapped(n,p.xy,rockZ,strength);
  n=normalize(r);
  return dot(w,vec3(rockX.b,rockY.b,rockZ.b));
}
`
export const rockFinish=`
   float upland=smoothstep(.179,1.581,P.y);
   vec3 weights=referenceN*referenceN;
   weights*=weights;
   weights/=weights.x+weights.y+weights.z;
   vec3 pos=P*vec3(.549,.417,.512)+vec3(.181,.212,.137);
   vec3 airNormal=referenceN;
   float gash=rockLayer(pos,weights,26.,.731*fade,airNormal);
   float patches=rockLayer(P*1.297,weights,27.,.448*fade,airNormal);
   vec2 q=vec2(P.x-.619*P.z,P.y+.213*P.z);
   float age=texture(noiseMap,q*.0037).g;
   float dust=texture(noiseMap,q*.033).b;
   float cracks=smoothstep(.033,.465,gash);
   float scatter=clamp(.76*age+.46*dust+.178*referenceN.y,.0,1.);
   float moss=smoothstep(.431,.879,scatter)*smoothstep(.274,.538,patches);
   float substrate=.545+.676*gash+.245*(patches-.19)+.098*dust;
   vec3 wash=vec3(1.048,1.027,.968)*(.788+.125*age+.148*cracks);
   vec3 lime=mix(vec3(.971,.911,.734),vec3(.547,.634,.382),smoothstep(.113,.779,age));
   if(id==61){
     // Scanned shoreline rocks carry a second, much higher-frequency
     // fracture map as they rise from the water into the drier gardens.
     vec3 base=mix(color*.973,color*.849+.212*wash,upland);
     color=base*mix(1.,substrate,.48+.519*upland);
     color=mix(color,(.52*color+.421*lime)*wash,moss);
     n=normalize(n+(airNormal-referenceN)*(.61+.719*upland));
     height=gash*.297+patches*.448+.255*height;
     bump=.0071;
   }else{
     color=(.385*color+.632*C.rgb)*substrate*wash;
     color=mix(color,color*.681+.309*lime,moss);
     n=normalize(airNormal+.232*(n-referenceN));
     height=gash*.466+patches*.345+.189*height;
     bump=.0083;
   }
`
