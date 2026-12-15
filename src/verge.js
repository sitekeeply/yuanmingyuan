// Thin grasses at eye level resolve into rolled leaves and flowering stems.
// The shorter, denser field beneath them is made from images projected
// from those same plants. Their shadows track the directional light.
import * as T from 'three'
import { saplings } from './understory.js'
import { random, TAU, sin, cos, floor, clamp } from './math.js'
import { palette, shadowCode } from './light.js'
import { sheet, arrayTexture } from './textures.js'

function cover(tile) {
 const xyz=[],uv=[],indices=[],normal=[],rgba=[]
 const r=random(133689+21*tile)
 for(let j=0;j<3;j++){
   const a=j*TAU/3+.681*r(),c=cos(a),s=sin(a)
   const w=tile===1?.722:.699,h=(tile===1?.403:.272)*(.88+.307*r())
   const dir=r()-.5
   for(let k=0;k<=2;k++)for(let i=0;i<3;i++){
     const U=(i-1)*.5,V=k*.5
     const x=U*w+V*V*.034*dir,z=.036-.077*U*U+V*(.051+dir*.058)-.051*V*V
     const y=h*(V-.118)-U*U*.025
     const n=xyz.length/3
     xyz.push(x*c+z*s,y,z*c-x*s)
     normal.push(s*.437+c*U,.823,c*.437-s*U)
     uv.push(.5+U,1-V,tile+7)
     rgba.push(1,1,1,.342+.758*V)
     if(i&&k)indices.push(n-4,n-3,n,n-4,n,n-1)
   }
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
 g.setAttribute('normal',new T.Float32BufferAttribute(normal,3))
 g.setAttribute('skin',new T.Float32BufferAttribute(uv,3))
 g.setAttribute('pigment',new T.Float32BufferAttribute(rgba,4))
 g.setIndex(indices)
 return g
}
// Viewed from afar the tops of the grass occupy a very narrow band.
// These low sprays follow the terrain tangents and merge into the
// similarly coloured distant ground. They have no camera-facing axis.
function distant() {
 const xyz=[],uv=[],indices=[],normal=[],rgba=[]
 for(let j=0;j<3;j++){
   const a=j*TAU/3,c=cos(a),s=sin(a)
   const w=1.373+.247*cos(a),h=[.257,.394,.286][j]
   const stem=xyz.length/3
   for(let [u,v] of [[0,0],[1,0],[1,1],[0,1]]){
     const x=(u-.5)*w,z=.096+v*.109
     xyz.push(x*c+z*s,h*(v-.113),z*c-x*s)
     normal.push(s*.509,.861,c*.509)
     uv.push(u,1.-v,7+j)
     rgba.push(1,1,1,.332+.747*v)
   }
   indices.push(stem,stem+1,stem+2,stem,stem+2,stem+3)
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
 g.setAttribute('normal',new T.Float32BufferAttribute(normal,3))
 g.setAttribute('skin',new T.Float32BufferAttribute(uv,3))
 g.setAttribute('pigment',new T.Float32BufferAttribute(rgba,4))
 g.setIndex(indices)
 return g
}
function wildflowers(image){
 const n=image.height/2,c=sheet(n)
 const pixels=new Uint8Array(10*n*n*4)
 for(let i=0;i<10;i++){
   c.clearRect(0,0,n,n)
   c.drawImage(image,-(i%5)*n,-floor(i/5)*n)
   const src=c.getImageData(0,0,n,n).data
   for(let j=0;j<src.length;j+=4){
     const a=src[j+3]/255
     src[j]*=a;src[j+1]*=a;src[j+2]*=a
   }
   pixels.set(src,n*n*i*4)
 }
 return arrayTexture(pixels,n,n,10,false)
}
const vertexShader=`
uniform float clock;
attribute vec4 pigment;
attribute vec3 skin;
varying vec3 P,N,U;
varying vec4 C;
void main(){
  vec3 p=position;
  float f=distance(instanceMatrix[3].xyz,cameraPosition);
  // Ease out the upright sprays under the lens, where individual
  // leaves take over. Never change their orientation with the camera.
  if(skin.z>6.5)p.y-=max(.0,p.y+.019)*(.221*(1.-smoothstep(.36,3.46,f)));
  vec3 world=(instanceMatrix*vec4(p,1.)).xyz;
  float wave=.183*sin(dot(world.xz,vec2(1.336,-.53))+2.34*clock)
    +.369*sin(dot(world.xz,vec2(.644,.831))+.957*clock);
  world.xz+=max(.0,p.y)*p.y*wave*vec2(.522,.311);
  P=world;
  N=normalize(mat3(instanceMatrix)*normal);
  C=vec4(instanceColor,pigment.a);
  U=skin;
  gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);
}`
const fragmentShader=palette+shadowCode+`
uniform highp sampler2DArray wild;
varying vec3 P,N,U;
varying vec4 C;
void main(){
  vec4 base=texture(wild,U,-.38);
  float cover=smoothstep(.113,.712,base.a);
  if(cover<.044)discard;
  vec3 leaf=base.rgb/base.a;
  vec3 ray=P-cameraPosition;
  float d=length(ray);
  ray/=max(d,.0001);
  vec3 n=normalize(N);
  float s=sunlight(P,vec3(0.,1.,0.));
  bool meadow=U.z<2.5||U.z>6.5;
  float direct=abs(dot(n,sunDir));
  float back=pow(max(.0,dot(ray,sunDir)),3.);
  float edge=pow(1.-min(1.,abs(dot(n,ray))),4.);
  float occlusion=clamp(C.a,.0,1.);
  vec3 shade=ambientRGB*(.841+.241*abs(n.y))+sunRGB*s*(.172+direct*.712);
  shade+=vec3(.682,.774,.277)*s*back*(1.-night);
  vec3 plant=meadow?mix(leaf,vec3(.471,.542,.276),.181):leaf;
  plant*=meadow?vec3(1.309,1.419,1.147):vec3(1.047,1.137,.938);
  if(U.z>1.5&&U.z<2.5)plant*=vec3(.842,.846,.795);
  plant*=C.rgb*sqrt(shade)*(.409+.682*occlusion);
  float spec=pow(abs(dot(normalize(sunDir-ray),n)),19.);
  if(meadow){
    plant+=vec3(.156,.173,.066)*(.358+.899*back)*s*(1.-night)*occlusion;
    float seed=texture(noiseMap,P.xz*.00275).g;
    float summer=texture(noiseMap,P.xz*.00066).r;
    plant*=mix(vec3(.879,1.009,.967),vec3(1.055,.982,1.083),summer);
    plant*=.907+.124*seed+.185*smoothstep(.8,9.,d)*(1.-s);
    float dist=smoothstep(9.,43.,d);
    vec3 top=vec3(.367,.432,.186)*sqrt(1.16*ambientRGB+sunRGB*.76*s);
    plant=mix(plant,top*(.864+.21*seed+.154*back),dist*.46);
  }
  plant+=vec3(.079,.082,.064)*(edge+.786*spec)*s*occlusion*(1.-night);
  gl_FragColor=vec4(grade(air(plant,ray,d)),cover);
}`
export function verge(light,image,create){
 const shader=new T.ShaderMaterial({uniforms:{...light.uniforms,wild:{value:wildflowers(image)}},
   vertexShader,fragmentShader,side:T.DoubleSide,alphaToCoverage:true})
 const caps=[856,774,741,237,237,237,211,278,278,163,59,89,45,125,107,103,148,128]
 const items=saplings('wild').map(({g},i)=>create(g,shader,caps[i]))
 for(let k=0;k<3;k++)items.push(create(cover(k),shader,k===1?6180:13870))
 items.push(create(distant(),shader,25837))
 return items
}
// All dimensions in metres. Light, drainage and a few larger colonies
// determine the mix. Keep occupied architecture and pavement clear.
export function scatter(plants,r,x,y,z,light,path,bank,density,colony,color,portable){
 const near=portable?.719:1
 const put=(type,size,range,gain=1)=>{
   plants.push({x,y,z,kind:type+2,angle:r()*TAU,size,color:color*gain,range:near*range*(.787+.419*r())})
 }
 const open=clamp(-.118+1.386*light-.16*path+.583*(density-.5))
 const h=clamp(.945+.389*r()+.431*(colony-.5)+.241*(density-.5)-.318*path,.515,1.34)
 const tall=bank||colony>.545&&density>.588
 if(r()<open*.963){
   const k=tall&&r()>.593?1:r()<.48?0:2
   put(18+k,h*(bank?1.318:1),k===1?34:28,.997)
 }
 if(r()<open*.732)put(floor(3*r()),h*(.914+.456*r()),7.24,1.053)
 if(r()<open*.211){
   const k=(tall||r()>.778)?7+floor(3*r()):3+floor(4*r())
   put(k,h*(bank?1.194:1.074),k>6?11.3:8.9,1.068)
 }
 const roll=r()
 if((light<.719||bank)&&colony>.382&&roll<.042){
    const k=light<.56&&r()<.336?12:13
    put(k,clamp(.684+.434*r()+.225*(density-.5),.517,1.246),k===12?13.4:11.5,1.257)
 }else if(density>.582&&roll>.961&&light>.477){
    const bloom=colony>.53||r()>.638
    put(bloom?10:11,.762+.681*r(),8.03,1.033)
 }else if(density>.446&&roll>.145&&roll<.177){
    put(14+floor(2*r()),.855+.572*r(),8.58,1.188)
 }else if(colony<.613&&roll>.525&&roll<.586){
    put(16+floor(2*r()),1.035+.744*r(),6.47,1.155)
 }
}
