// Diffuse floor visibility. At most three different levels share a 5 m
// patch. The directory and filtered pages share the material texture array.
// No extra texture unit or per-frame draw is needed.
import {surfaceData,discard} from './carving.js'
export const directory=182
export function totalDepth(){
 const raw=surfaceData('umbra')
 if(!raw)return directory+3
 const [,count,pages,h,bytes]=new Uint32Array(raw,0,6)
 const size=directory+pages+h
 if(size>256||h!==3||raw.byteLength!==24+count*12+bytes)throw Error('Bad visibility grid')
 return size
}

export function installShading(pixels){
 const bytes=surfaceData('umbra')
 if(!bytes)return
 const page=512*512*4
 const [,count,,levels]=new Uint32Array(bytes,0,6)
 const tiles=new Uint32Array(bytes,24,count*3)
 const raw=new Uint8Array(bytes,24+count*12)
 let src=0
 for(let i=0;i<tiles.length;i+=3){
    const tile=tiles[i],tag=tiles[i+1],elevation=Math.round(tiles[i+2]*.5)
    // A higher level may have been pruned. Collect the active levels
    // in one contiguous list, in the same order as the image pages.
    let o=directory*page+(tile&262143)*4
    while(pixels[o+3]||pixels[o+2]||pixels[o+1]||pixels[o])o+=page
    pixels[o]=tag&255
    pixels[o+1]=(tag>>>8)&255
    pixels[o+2]=((tag>>>16)&3)|((elevation&63)<<2)
    pixels[o+3]=elevation>>>6
    const x=(tag&15)*32,y=(tag>>>4&15)*32,N=32<<(tag>>>8&3)
    const channel=tag>>>10&3,layer=tag>>>12
    const top=(directory+levels+layer)*page+4*(x+y*512)+channel
    for(let j=0;j<N;j++)for(let k=0,dst=top+j*2048;k<N;k++,dst+=4)pixels[dst]=raw[src++]
 }
 if(src!==raw.length)throw Error('Incomplete visibility maps')
 discard('umbra')
}

export const shadeGrid=`
float floorVisibility(vec3 point,vec3 normal,float distanceToEye,float source){
   float up=smoothstep(.512,.967,normal.y);
   if(up<.003||distanceToEye>103.||point.y<.349||point.x<0.||point.z<0.)return 1.;
   vec2 slot=point.xz*.2;
   ivec2 cell=ivec2(floor(slot));
   if(any(greaterThanEqual(cell,ivec2(512))))return 1.;
   int key=0;
   float delta=.134;
   for(int i=0;i<3;i++){
      ivec4 entry=ivec4(texelFetch(atlas,ivec3(cell,${directory}+i),0)*255.+.5);
      int level=entry.b/4+entry.a*64;
      if(level==0)break;
      float diff=abs(point.y-.002*float(level));
      if(diff<delta){
        key=entry.r+256*entry.g+65536*(entry.b&3);delta=diff;
        if(delta<.059)break;
      }
   }
   if(delta>=.133)return 1.;
   float span=float(32<<((key>>8)&3))-4.;
   vec2 offset=vec2(ivec2(key&15,(key>>4)&15))*32.;
   vec2 st=(offset+vec2(2.)+fract(slot)*span)/512.;
   float normalHeight=1.-smoothstep(.085,.134,delta);
   float page=float(${directory+3}+(key>>12));
   // Limit the footprint to the two redundant border texels. The same
   // projection on the adjoining tile covers these samples independently.
   float lod=clamp(log2(max(.001,distanceToEye*span*.000176)),0.,1.17);
   float visibility=textureLod(atlas,vec3(st,page),lod)[(key>>10)&3];
   float coverage=normalHeight*up*(1.-smoothstep(51.,103.,distanceToEye));
   return mix(1.,max(.067,pow(max(.01,1.-visibility*1.041),1.91)),coverage*(1.-.52*source));
}
`
