import {clamp,floor,abs,min,max} from './math.js'
import * as S from './surfaces.js'

const patterns=new Map()
const grid=96
// Match each shaded incision in the colour scan with a slight change
// of surface height. Interpolate the low frequencies on the sculpture;
// the material supplies the finer tooling marks.
export function carvings(b,save,image,west=false){
  const tall=west==='tall'
  const rows=tall?1:3
  const cells=tall?[S.Trumpets,S.Casque,S.Banners]:west?[S.Fleury,S.ScrollLeaf,S.Swag,S.WhiteCrane,S.Phoenix,S.Fallow,S.HillView,S.Mandarin,S.Rosette]:[S.PeonyStone,S.DragonStone,S.Relief,S.GiltDragon,S.Sandalwood,S.Taotie,S.Rug,S.Shell,S.Acanthus]
  for(const [i,layer] of cells.entries()){
    const x=(i%3)*image.width/3,y=floor(i/3)*image.height/rows
    b.drawImage(image,x+3,y+3,image.width/3-6,image.height/rows-6,0,0,512,512)
    save(layer,3)
    if(layer===S.Rug)continue
    b.drawImage(image,x+3,y+3,image.width/3-6,image.height/rows-6,0,0,grid,grid)
    const pixels=b.getImageData(0,0,grid,grid).data
    const heights=new Float32Array(grid*grid)
    for(let j=0;j<heights.length;j++){
      const c=(.406*pixels[j*4]+.544*pixels[j*4+1]+.05*pixels[j*4+2])/255
      heights[j]=layer>=S.GiltDragon&&layer<=S.Taotie?clamp(c*1.26):clamp((c-.183)*1.226)
    }
    patterns.set(layer,heights)
  }
}
function read(layer,u,v) {
  const h=patterns.get(layer)
  if(!h)return .5
  const x=.5+u*(grid-2),y=.5+v*(grid-2)
  const i=floor(x),j=floor(y),a=x-i,b=y-j
  const k=j*grid+i
  return (1-b)*((1-a)*h[k]+a*h[k+1])+b*((1-a)*h[k+grid]+a*h[k+grid+1])
}
const designs=new Map()
export function relief(layer,crop=1) {
  const key=layer*1024+crop
  if(designs.has(key))return designs.get(key)
  const cut=n=>g=>{
    const m=layer>=S.Fleury?Math.round(n*crop):crop<1?n:max(10,floor(n*.49))
    g.patch(n,m,(u,v)=>{
      const rim=min(u,1-u,v,1-v)
      const amount=read(layer,u,1-v)
      return [u-.5,v-.5,(layer>=S.Fleury?amount*.643:amount)*clamp(rim*31)]
    },0xffffff,layer,1,1,(u,v)=>.761+.238*read(layer,u,1-v))
  }
  const near=cut(crop<1?77:89),side=cut(crop<1?27:38)
  near.level=d=>d<8?near:side
  if(layer>=S.Fleury){
    const fine=cut(crop>1?60:117),middle=cut(crop>1?29:66)
    fine.level=d=>d<(crop>1?8:15)?fine:d<39?middle:side
    designs.set(key,fine)
    return fine
  }
  designs.set(key,near)
  return near
}

// Continuous mitred edge profile. Each row is height, half width, half depth.
export function stoneCourse(g,profile,color,texture=S.Stone,light=1) {
  for(let i=1;i<profile.length;i++){
    const [Y,X,Z]=profile[i-1],[y,x,z]=profile[i]
    const area=Math.hypot(y-Y,x-X,z-Z)
    for(const s of [-1,1]){
      g.face([-X*s,Y,Z*s],[X*s,Y,Z*s],[x*s,y,z*s],[-x*s,y,z*s],color,texture,max(x,X),area,light)
      g.face([X*s,Y,Z*s],[X*s,Y,-Z*s],[x*s,y,-z*s],[x*s,y,z*s],color,texture,max(z,Z),area,light)
    }
  }
  const [y,x,z]=profile.at(-1)
  g.face([-x,y,z],[x,y,z],[x,y,-z],[-x,y,-z],color,texture,x,z,light)
}

// Three contiguous slices keep a 3:1 panel sharp with the rest of the
// material array. The source image also carries three square glaze studies.
let floral
export function westernOrnament(ctx,save,image) {
  for(let i=0;i<3;i++){
    ctx.drawImage(image,4+507*i,3,515,478,0,0,512,512)
    save(S.Spandrel+i)
  }
  ctx.drawImage(image,8,2,1521,478,0,0,318,130)
  floral=new Float32Array(318*130)
  let data=ctx.getImageData(0,0,318,130).data
  for(let j=0;j<floral.length;j++){
    floral[j]=clamp(((data[4*j+1]*.71+data[4*j]*.29)/255-.271)*1.507)
  }
  for(let i=0;i<3;i++){
    const id=S.EnamelPeony+i
    const X=i*512+4
    ctx.drawImage(image,X,489,503,529,0,0,512,512)
    save(id)
    ctx.drawImage(image,X,489,503,529,0,0,grid,grid)
    const h=new Float32Array(grid*grid),p=ctx.getImageData(0,0,grid,grid).data
    for(let j=0;j<h.length;j++){
      const a=p[4*j],b=p[4*j+1],c=p[4*j+2]
      h[j]=clamp((a*.608+b*.457+c*.037)/255)
    }
    patterns.set(id,h)
  }
}

const cutPanel=n=>g=>{
  const N=3*n
  const start=g.count
  const depth=(u,v)=>{
    if(!floral)return 0
    const y=.5+(1-v)*127,x=.5+u*315
    const i=floor(x),j=floor(y),a=x-i,b=y-j
    const t=j*318+i
    return ((1-a)*floral[t]+a*floral[t+1])*(1-b)+b*(floral[t+318]*(1-a)+a*floral[t+319])
  }
  g.patch(N,n,(s,t)=>{
    const u=s*(1.-t)
    const bevel=clamp(min(t*16,u*40,(1.-u-t)*13))
    return [u,t,(depth(u,t)*.954+.031)*.072*bevel]
  },0xffffff,S.Spandrel,1,1,(s,t)=>.776+.224*depth(s*(1.-t),t))
  for(let j=start;j<g.count;j++)g.uv[3*j]*=g.uv[3*j+1]
}
const panel=cutPanel(86),sidePanel=cutPanel(36),farPanel=cutPanel(14)
panel.level=d=>d<12?panel:d<35?sidePanel:farPanel
export function floralPanel(g,x,y,z,w,h,amount=.1){
  if(g.near)g.stamp(panel,x,y,z,0,136,w,h,amount/.072,0xdcd4c6)
}
