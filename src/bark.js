import {sheet,arrayTexture} from './textures.js'

export function cambium(image){
  const n=768,b=sheet(n),maps=new Uint8Array(12*n*n*4)
  for(let j=0;j<12;j++){
    b.drawImage(image,j%3*n,Math.floor(j/3)*n,n,n,0,0,n,n)
    maps.set(b.getImageData(0,0,n,n).data,j*n*n*4)
  }
  return arrayTexture(maps,n,n,12)
}

// Three planar projections blend across the fused forks. A branch instead
// uses a transported cylindrical frame in its own direction of growth.
// Dimensions of the individual source scans are in metres.
export const cambiumCode=`
uniform highp sampler2DArray timber;
uniform sampler2D individual;
vec3 barkWeights(vec3 n) {
  vec3 w=n*n;
  w=w*w;
  return w/max(.0001,w.x+w.y+w.z);
}
vec2 period(float k){
  if(k==0.)return vec2(1.6);
  if(k==1.)return vec2(2.);
  if(k==3.)return vec2(1.,2.);
  if(k==4.)return vec2(2.27);
  return vec2(1.8);
}
float stockNumber(){return mod(-U.z-1.,10.);}
vec3 timberSample(vec2 uv,float plane){
  return texture(timber,vec3(uv,plane)).rgb;
}
vec3 barkTint(vec3 n){
  float k=stockNumber();
  vec3 rgb;
  if(U.z<-9.5){
    rgb=timberSample(U.xy,k);
  }else{
    vec2 m=1./period(k);
    vec3 a=barkWeights(n);
    vec3 p=vec3(P.x,-P.y,P.z);
    rgb=timberSample(p.zy*m,k)*a.x+timberSample(p.xz*m,k)*a.y+timberSample(p.xy*m,k)*a.z;
    // A small fluctuation of colour at the root and along older exposed limbs.
    float moss=smoothstep(.36,.81,texture(timber,vec3((P.xy+.327*P.zx)*.286,3.)).g)*.59;
    rgb*=mix(vec3(1.),vec3(.831,1.091,.642),moss);
  }
  vec3 striae=texture(atlas,vec3(vec2(P.x*.817+P.z*.513,-P.y*.51),5.)).rgb;
  float y=dot(striae,vec3(.212,.737,.051));
  float strength=k==3.?.118:.294;
  return C.rgb*rgb*(1.128+strength*(y*2.167-1.));
}
vec3 fibres(vec3 n,inout float shadow){
  float k=stockNumber()+6.;
  vec3 B=vec3(0.);
  float ao=.0;
  if(U.z<-9.5){
    vec3 m=timberSample(U.xy,k);
    vec3 a=cross(dFdy(P),n),b=cross(n,dFdx(P));
    vec2 u=dFdx(U.xy),v=dFdy(U.xy);
    vec3 T=a*u.x+b*v.x,V=a*u.y+b*v.y;
    float inv=inversesqrt(max(1.e-21,max(dot(T,T),dot(V,V))));
    B=inv*(T*(m.x-.5)+V*(m.y-.5));
    ao=m.z;
  }else{
    vec2 m=1./period(k-6.);
    vec3 w=barkWeights(n),p=vec3(P.x,-P.y,P.z);
    vec3 a=timberSample(p.zy*m,k)-.5;
    vec3 b=timberSample(p.xz*m,k)-.5;
    vec3 c=timberSample(p.xy*m,k)-.5;
    B=w.x*vec3(0.,a.y,a.x)+w.y*vec3(b.x,0.,-b.y)+w.z*vec3(c.x,c.y,0.);
    B-=n*dot(n,B);
    ao=.5+dot(w,vec3(a.z,b.z,c.z));
  }
  shadow*=.589+.536*ao;
  return normalize(n+B*1.886);
}
`
