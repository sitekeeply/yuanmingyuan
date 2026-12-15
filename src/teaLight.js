// A bright rectangle viewed in a curved, clear glaze is much narrower
// than the lighting footprint of an indoor probe. Intersect the reflected
// ray with the wall plane, in the same coordinates as the diffuse probes.
export const windowReflections=`
  bool glazed=id==39||id==70||id==199||id==201||id==202||id==203;
  bool polished=id==73||id==198;
  bool pot=id==200;
  if(enclosed>.05&&(glazed||pot||polished||id==17||id==141)){
    vec3 rd=normalize(reflect(view,n));
    rd.xz=axes*rd.xz;
    vec2 t=(span.xz-sign(rd.xz)*q.xz)/max(vec2(.0001),abs(rd.xz));
    bool front=t.y<t.x;
    float depth=min(t.x,t.y);
    vec3 wall=q+rd*depth;
    float x=front?wall.x:wall.z;
    float w=front?span.w:2.*span.z/3.;
    bool doorPane=front&&rd.z>0.&&abs(x)<.386*w;
    float lo=doorPane?.11:span.y*.291;
    float hi=span.y*(doorPane?.806:.849);
    float blur=max(.018,min(span.y,depth*roughness*roughness*.872));
    float vertical=max(wall.y-hi,lo-wall.y);
    float transmission=1.-smoothstep(-blur,blur,vertical);
    float bay=abs(fract(x/w+.5)-.5)*w;
    float mullion=bay-w*.438;
    float reveal=1.-smoothstep(-blur,blur,mullion);
    float stiles=abs(fract(x*1.147+.5)-.5);
    float casing=mix(.618,1.,smoothstep(.011,blur+.091,stiles));
    float face=front?(rd.z>0.?1.:.247):.419;
    float light=transmission*(.144+.856*reveal);
    // In the silk panes we see the bright sky through the paper. In
    // the open door we see both the sky and the lower garden foliage.
    vec3 tint=mix(vec3(.897,.938,1.089),vec3(1.144,.774,.456),dusk);
    if(doorPane)tint*=mix(vec3(.477,.483,.282),vec3(1.61),smoothstep(-.016,.304,rd.y));
    float rim=pow5(1.-abs(dot(view,n)));
    float f=glazed?.057:id==17||id==141?.157:polished?.024:.012;
    float fresnel=f+(.566-f)*rim;
    float under=smoothstep(.168,.822,q.y);
    float lobe=id==202?2.86:glazed?4.383:polished?1.289:pot?1.641:1.093;
    float directional=clamp(.64+energy*cell.y,.36,1.11);
    specularWindow=tint*fresnel*light*face*enclosed*directional*under*lobe;
    specularWindow*=mix(casing,1.,smoothstep(.771,1.49,blur))*(1.-.991*night);
    if(pot)specularWindow*=vec3(1.19,.693,.427);
    if(id==202){
         float up=max(.0,normal.y);
         float back=max(.0,-dot(normal,r));
         diffuse+=activation*(vec3(.182,.237,.164)*(.267+.563*up+.721*back)
                            +vec3(.119,.046,.023)*max(.0,-normal.y));
      }
      if(glazed){
      vec3 edge=mix(vec3(.522,.373,.217),vec3(.959,.989,1.034),.581+.298*normal.y);
      diffuse+=edge*activation*(.039+.101*max(.0,dot(normal,r)));
    }
  }
`

export const firedClay=`
 if(id==202||id==203){
    vec2 grainUV=face*1.763;
    float grain=texture(noiseMap,grainUV).r;
    float mineral=texture(noiseMap,grainUV*.166).g;
    float vein=smoothstep(.492,.561,texture(noiseMap,grainUV*.083+.076*mineral).b);
    if(id==202){
      color*=vec3(.896,.921,.873)*(.877+.127*mineral+.024*vein+.077*grain);
      roughness=.267+.092*grain;
      reflectivity=.856;
    }else{
      color*=vec3(1.,.949,.932)*(.863+.138*grain+.116*mineral);
      roughness=.131+.037*mineral;
      reflectivity=1.186;
    }
    height=grain; bump=.000028;
 }else if(id==200){
    vec2 clay=face*vec2(1.23,1.591);
    float pores=texture(noiseMap,clay*3.677).r;
    float burnished=texture(noiseMap,clay*vec2(.245,2.997)).g;
    float dark=smoothstep(.715,.914,pores);
    color*=vec3(1.027,.989,.927)*(.849+.178*pores+.119*grain-.115*dark);
    color+=vec3(.036,.021,.012)*smoothstep(.73,.92,burnished);
    height=pores-.181*dark+.124*burnished;
    bump=.000103;
    roughness=.391+.102*burnished+.121*dark;
    reflectivity=.735;
 }else if(id==199||id==201){
    if(id==199){
      float rim=smoothstep(.099,1.,U.y);
      color*=vec3(1.013,1.039,.862)*(.633+.184*grain+.421*rim);
      roughness=.079;reflectivity=.743;
    }else{
      float speck=texture(noiseMap,face*1.261).g;
      color*=.974+.071*speck;
      roughness=.166;
      reflectivity=1.141;
      height=speck;
      bump=.000041;
    }
 }else
`
