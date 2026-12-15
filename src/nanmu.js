// Four timber reliefs. Two half-lengths share one 512-square layer,
// preserving a full 1024 samples along the direction of each lintel.
// For raking views we also need the carving to project beyond its ground.
import {CarvedWood,BeamWood} from './surfaces.js'

const relief=[]
export function carvedTimber(b,source,data,start){
 if(start!==38)throw new Error('Unexpected timber layer')
 const N=256,M=64,W=N+1,H=M+1
 const w=source.width,h=source.height/4
 for(let strip=0;strip<4;strip++){
   for(let half=0;half<2;half++){
     b.drawImage(source,half*w*.5,strip*h+5,w/2,h-10,0,half*256,512,256)
   }
   const bytes=b.getImageData(0,0,512,512).data
   data.set(bytes,(start+strip)*bytes.length)
   // Estimate the large forms separately from the surface tool marks.
   // Integrate shallow directional gradients, assuming light from above
   // the left corner. Low frequency luminance keeps the ground recessed.
   const value=new Float32Array(W*H)
   for(let j=0;j<=M;j++)for(let i=0;i<=N;i++){
     let k=Math.min(M-1,j)*8192+Math.min(N-1,i)*16+1
     if(i>=128)k+=512*255*4
     let total=0
     for(let t=0;t<4;t++,k+=2048)total+=bytes[k]+bytes[k+4]+bytes[k+8]+bytes[k+12]
     value[j*W+i]=total/4080
   }
   let a=value.slice(),d=a.slice()
   for(let pass=0;pass<22;pass++){
     for(let j=1;j<M;j++)for(let i=1;i<N;i++){
       let k=i+j*W
       const dv=(value[k-W]-value[k+W])*.227+(value[k-1]-value[k+1])*.121
       d[k]=(a[k-1]+a[k+1]+a[k-W]+a[k+W]+dv+value[k]*.251)/4.251
     }
     ;[a,d]=[d,a]
   }
   const depth=new Float32Array(W*H)
   for(let j=1;j<M;j++)for(let i=1;i<N;i++){
     let k=i+j*W
     const h=.60*a[k]+.40*value[k]
     depth[k]=Math.max(.036,Math.min(1,(h-.182)*2.081))*Math.min(1,.36*Math.min(j,M-j,i,N-i))
   }
   relief[strip]=depth
 }
}
function reliefPanel(t,step){
 const build=g=>{
   const z=relief[t]
   const n=z?256/step:1,m=z?64/step:1
   g.patch(n,m,(u,v)=>[u-.5,v-.5,.026*(z?z[Math.round(256*u)+Math.round(64*(1-v))*257]:0)],
     0xffffff,CarvedWood+t)
 }
 return build
}
const timberPanels=[0,1,2,3].map(i=>{
  const fine=reliefPanel(i,1),middle=reliefPanel(i,2),low=reliefPanel(i,4)
  fine.level=d=>d<5.7?fine:d<12?middle:low
  return fine
})
export function engraving(g,x,y,z,w,h,t=1,col=0xdcb386,depth=1){
 if(!g.near){
    g.panel(x,y,z,w,h,col,CarvedWood+t)
    return
 }
 // Keep an underlayer when the displacement changes resolution.
 g.panel(x,y,z-.001,w,h,col,CarvedWood+t)
 g.stamp(timberPanels[t],x,y,z,0,23,w,h,depth,col)
}
// Raised fillets, a hollow and a bevel wrap each panel on all four sides.
export function cornice(g,x,y,z,w,h,width,wood=0x99683f){
 for(let s of [-1,1]){
   g.box(x,y+s*(h+width)*.5,z,w+2*width,width,.038,wood,BeamWood)
   g.box(x+s*(w+width)*.5,y,z,width,h,.038,wood,BeamWood)
 }
 if(!g.near)return
 for(let s of [-1,1]){
   for(let [r,p,d,c] of [[.13,.351,.019,0xb98453],[.82,.203,.024,0xb9865b]]){
     g.box(x,y+s*(h*.5+r*width),z+d,w+2*r*width,width*p,.019,c,BeamWood)
     g.box(x+s*(w*.5+r*width),y,z+d,width*p,h+2*r*width,.019,c,BeamWood)
   }
 }
}

export const naturalTimber=`
 if(id==187||id==188){
    bool post=id==187;
    vec2 st=post?U.yx*vec2(.354,.641)+.0183*P.xz:face*vec2(.405,1.144);
    float wave=texture(noiseMap,st*vec2(.0103,.031)).g;
    st.y+=.019*(wave-.5);
    vec3 sawn=maps(36.,st),tool=maps(37.,st);
    vec3 pores=maps(14.,st*vec2(1.21,1.432));
    float streak=texture(noiseMap,st*vec2(.0012,.131)).g;
    float dust=tile(46.,face*1.283).g;
    float rubbed=post?1.-smoothstep(.117,.81,U.y+.179*(grain-.5)):0.;
    float knots=smoothstep(.134,.459,.747-sawn.g);
    color*=mix(vec3(1.),sawn*vec3(1.475,1.934,2.981),.721)*(.881+.136*grain+.113*dust);
    color*=(.82+.214*wave+.159*streak-.18*rubbed-.037*knots);
    color=mix(color,vec3(.384,.313,.231),.418*rubbed*smoothstep(.29,.82,dust+.19*grain));
    n=mapped(n,st,tool,2.647*fade);
    n=mapped(n,st*vec2(1.21,1.432),pores,.117*fade);
    height=sawn.g+.089*pores.b+.067*streak;
    roughness=.319+.537*(tool.b-.56)+.14*rubbed+.128*(grain-.5);
    reflectivity=.94-.281*rubbed;
    bump=.00118;
 }else if(id>=189&&id<=192){
    vec2 q=clamp(vec2(fract(U.x),U.y),.002,.998);
    float halfPanel=step(.5,q.x);
    vec2 st=vec2(.001+.998*(2.*q.x-halfPanel),.5*(halfPanel+.008+.984*q.y));
    vec3 cut=textureGrad(facets,vec3(st,38.+float(id-189)),dFdx(U.xy)*vec2(2.,.5),dFdy(U.xy)*vec2(2.,.5)).rgb;
    vec3 polish=maps(36.,face*vec2(.488,.863));
    height=dot(cut,vec3(.245,.641,.114))+.059*polish.g;
    color*=cut*vec3(1.062,1.206,1.471)*(.795+.204*grain+.156*polish.g);
    occ*=.72+.28*smoothstep(.16,.62,cut.g);
    roughness=.573-.232*cut.g+.059*grain;
    reflectivity=.428+.437*cut.r;
    bump=.00632;
 }else
`
