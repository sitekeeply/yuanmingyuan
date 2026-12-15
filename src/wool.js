// Two Open Access references from The Metropolitan Museum of Art.
// Wallach gift, 1991.198 and Kang Rug, 08.248.1. The photographs give
// the knot patterns, not the original locations or sizes in the garden.
import {PI,random,round,min,n2,sin,clamp,tint} from './math.js'
import {Ningxia,Kang,Warp} from './surfaces.js'
export function fabrics(b,img,data,at){
 if(at!==42)throw Error('Unexpected carpet layer')
 for(let i=0;i<8;i++){
   b.drawImage(img,512*(i%2),512*(i>>1),512,512,0,0,512,512)
   data.set(b.getImageData(0,0,512,512).data,(at+i)*512*512*4)
 }
}
const colour=0x695145
export function carpet(g,x,z,y,width,depth,style=Ningxia,turn=false,thickness=.026){
 const w=turn?depth:width,d=turn?width:depth
 g.at(x,y,z,turn?-PI/2:0,()=>{
   const point=(u,v)=>{
      let a=(u-.5)*w,b=(.5-v)*d
      const hem=1-clamp(min(u*w,(1-u)*w,v*d,(1-v)*d)/.067)
      const x=a+.0062*sin(b*4.16+a*.7)+.0024*sin(b*19.3)
      const z=b+.0054*sin(a*5.331+b*.3)+.0026*sin(a*15.79)
      const ripple=.0029*(n2(7.829*x,6.28*z)-.5)
      return [x,ripple+hem*(.0049*sin(z*18+x*6)-.0041),z]
   }
   if(!g.near){
     g.patch(1,1,point,0xeddccf,style)
     return
   }
   // Dimensions allow a sub-centimetre contact term between individual
   // feet and the pile. C.b marks rugs without a writing table.
   const size=turn?(round(width*50)<<16)+(round(depth*50)<<8):0xffffff
   g.patch(36,42,point,size,style)
   for(let s of [-1,1]){
     const across=t=>point(s>0?t:1-t,s>0?0:1)
     const along=t=>point(s>0?1:0,s>0?t:1-t)
     for(let side of [across,along]) {
       const p=[]
       for(let j=0;j<=54;j++)p.push(side(j/54))
       g.pipe(p,.0049,colour,7,Warp)
       g.patch(54,1,(u,v)=>{
         const [a,b,c]=side(u)
         return [a,b*v-thickness*(1-v),c]
       },0x644633,Warp,1,1,(u,v)=>.46+.37*v)
     }
     // Ends of the warp curl over at the hem. With distance the stitches
     // merge into a narrow strip with a shadow beneath it.
     g.detail(q=>{
       const count=round(w/.0096),r=random(s>0?17343:4599)
       const knots=[]
       for(let i=0;i<count;i++){
         const u=(i+.5)/count,[a,b,c]=across(u)
         const len=(.043+.019*sin(a*11.45)+.033*r())*(style===Ningxia?.76:1)
         const off=(r()-.5)*.0083+.006*sin(a*31)
         const tone=tint(0xc0a375,.771+.323*r())
         const stem=[a,b-.007,c]
         const node=[a+off*.21,-thickness+.007,c+s*.022]
         q.rod(stem,node,.0033,.0031,tone,5,Warp)
         q.rod(node,[a+off,-thickness+.004,c+s*len],.0035,.0017,tone,5,Warp)
         if(i%2)knots.push([a+off*.18,-thickness+.008,c+s*.017])
       }
       q.pipe(knots,.0036,0x806041,5,Warp)
     },0,0,0,0,5.396,Math.hypot(w,d)*.5)
   }
 })
}
export const knotted=`
 if(id>=195&&id<=197){
    if(id!=197){
       vec2 repeatCount=id==195?vec2(2.,3.):vec2(1.,2.);
       if(C.b<.1){
          vec2 size=C.rg*5.1;
          vec2 p=vec2(.5-U.y,U.x-.5)*size;
          float span=(size.x-(id==195?1.913:1.616))*.5;
          vec2 leg=abs(p)-vec2(span-.093,.480);
          vec2 chair=abs(p+vec2(0.,1.014))-vec2(.253,.22);
          float r2=min(dot(leg,leg),dot(chair,chair)*2.562);
          float contact=.614*exp(-r2*208.)+.361*exp(-r2*74.);
          float seat=length(max(vec2(.0),abs(p+vec2(.0,1.014))-vec2(.256,.261)));
          float shade=length(max(vec2(.0),abs(p)-vec2(span-.152,.417)));
          occ*=1.-contact;
          occ*=(1.-.256*exp(-seat*seat*13.))*(1.-.223*exp(-shade*shade*6.73));
          color=vec3(1.);
       }
       vec2 whole=clamp(U.xy,.00001,.99999)*repeatCount;
       vec2 cell=floor(whole);
       vec2 st=(3.+506.*fract(whole))/512.;
       float layer=(id==195?42.:48.)+cell.x+cell.y*repeatCount.x;
       vec3 dye=textureGrad(facets,vec3(st,layer),dFdx(whole)*.988,dFdy(whole)*.988).rgb;
       float dark=1.-smoothstep(.079,.398,dye.g);
       vec3 indigo=dye*.933+vec3(.022,.025,.034);
       color*=mix(dye*vec3(1.133,1.072,1.071),indigo,.83*dark);
    }
    vec2 coords=P.xz*vec2(194.,204.);
    float pitch=max(fwidth(coords.x),fwidth(coords.y));
    float atten=1.-smoothstep(.177,1.38,pitch);
    vec2 uv=coords+texture(noiseMap,face*vec2(.039,.115)).rg;
    float loop=sin(uv.x*6.28318)*cos(uv.y*6.28318);
    float pile=texture(noiseMap,face*.541).g;
    float root=texture(noiseMap,face*vec2(.389,.112)).r;
    float broken=smoothstep(.369,.751,pile*.698+root*.36);
    float nap=clamp(1.-abs(dot(view,n)),.0,1.);
    float dust=.079*nap*nap*(.83+grain);
    color=color*(.818+.159*grain+.154*pile+.068*broken+.089*loop*atten)+vec3(.96,.856,.761)*dust;
    roughness=.904;
    reflectivity=.153;
    height=.579*pile+.217*root+.13*loop*atten;
    bump=.00231;
 }else
`
