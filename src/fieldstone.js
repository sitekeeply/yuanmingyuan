// Height-guided relief. Flat courses retain their depth and small cast
// shadows when viewed at a grazing angle from the adjoining footpath.
export const fieldstone=`
  if(id==142){
    vec3 normal=normalize(N);
    vec3 xAxis=abs(normal.y)>.68?vec3(1.,0.,0.):normalize(cross(vec3(0.,1.,0.),normal));
    vec3 yAxis=cross(xAxis,normal);
    vec2 scale=vec2(.228,.248);
    vec2 q=vec2(dot(xAxis,P),dot(yAxis,P))*scale;
    vec2 gradX=dFdx(q),gradY=dFdy(q);
    float near=1.-smoothstep(9.1,27.,d);
    if(near>.001){
      vec2 eye=vec2(dot(view,xAxis),dot(view,yAxis));
      vec2 run=scale*.088*near*eye/max(.284,abs(dot(normal,view)));
      float hi=.93,lo=.03;
      for(int j=0;j<5;j++){
        float mid=0.5*(hi+lo);
        vec2 pos=q+run*(.524-mid);
        float dep=textureGrad(facets,vec3(pos,24.),gradX,gradY).b;
        if(dep>mid)lo=mid;else hi=mid;
      }
      q+=run*(.524-.5*(hi+lo));
    }
    vec3 pigment=textureGrad(atlas,vec3(q,142.),gradX,gradY).rgb;
    vec3 normalHeight=textureGrad(facets,vec3(q,24.),gradX,gradY).rgb;
    float wash=texture(noiseMap,P.xz*.00091+P.yy*vec2(.00004,.00054)).r;
    float mortar=normalHeight.b;
    float dry=smoothstep(1.391,2.145,P.y+.171*wash-.282*grain);
    float dust=tile(44.,face*1.217).g;
    color=pigment*vec3(1.061,1.007,.904)*(.743+.264*wash+.25*dust);
    color*=mix(vec3(.537,.613,.503),vec3(1.),dry);
    color*=.809+.356*mortar;
    n=normalize(n+(xAxis*(normalHeight.r-.5)+yAxis*(normalHeight.g-.5))*1.71*fade);
    height=dust;
    bump=.0036;
    roughness=.713+.214*dust;
    reflectivity=.281;
  }else
`
