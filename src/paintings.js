import {fixedTexture} from './resident.js'
import {maskOf} from './inscriptions.js'
import * as T from 'three'
import { signs } from './surfaces.js'

// Keep the character mask independent of the board. This allows the lacquer,
// aged gilt and edges of the raised strokes to react to the actual light.
export function lettering() {
  const w=448,h=128
  const page=document.createElement('canvas')
  page.width=w;page.height=h
  const b=page.getContext('2d',{willReadFrequently:true})
  const mask=new Uint8Array(w*h*signs.length)
  for(let k=0;k<signs.length;k++) {
    b.fillStyle='black';b.fillRect(0,0,w,h)
    b.fillStyle='white'
    maskOf(b,signs[k],w,h)
    const rgba=b.getImageData(0,0,w,h).data
    for(let i=0;i<w*h;i++)mask[k*w*h+i]=rgba[4*i]
  }
  const texture=new T.DataArrayTexture(mask,w,h,signs.length)
  texture.format=T.RedFormat
  texture.minFilter=T.LinearMipmapLinearFilter
  texture.magFilter=T.LinearFilter
  texture.generateMipmaps=true
  texture.anisotropy=4
  texture.needsUpdate=true
  return fixedTexture(texture)
}

export const pigments=`
uniform sampler2D paint;
uniform highp sampler2DArray letters;
vec3 handPaint(int id,vec2 q) {
  vec4 frame=id==10?vec4(2,2,1532,149):
    id==56?vec4(2,155,1532,137):
    id==57?vec4(2,301,1532,165):
    id==37?vec4(3,476,501,545):
    id==58?vec4(515,477,504,542):vec4(1028,478,504,541);
  vec2 span=frame.zw/vec2(1536.,1024.);
  vec2 u=frame.xy/vec2(1536.,1024.)+fract(q)*span;
  return textureGrad(paint,u,dFdx(q)*span,dFdy(q)*span).rgb;
}
float namePlate(int id,vec2 p) {
  vec2 q=vec2(p.x,p.y*32.);
  float slab=float((id-26)*32)+floor(q.y);
  return textureGrad(letters,vec3(fract(q),slab),dFdx(q),dFdy(q)).r;
}
`
