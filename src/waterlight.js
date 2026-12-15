// Reflect a ray off the water plane to find which part of the lake
// lights this face. Test for land, buildings and the pier's own shadow.
// The same currents advect both the wave normals and their focused light.
export const shoreDepth=`
float lakeDepth(vec2 probe){
  vec2 cover=vec2(textureSize(irradiance,0));
  vec2 pos=clamp((probe+vec2(80.))*.5,vec2(.5),vec2(1279.5,991.5));
  int band=int(pos.y/248.);
  pos.y=cover.y-248.+clamp(pos.y-248.*float(band),.5,247.5);
  return textureLod(irradiance,pos/cover,0.)[band];
}
`
export const reflectedSun=`
#if !defined(PADDY) && !defined(GOLDFISH) && !defined(EGRET) && !defined(LAND_PASS) && !defined(PLEASURE_CRAFT)
if(d<81.&&P.y<8.179&&P.y>-.057&&night<.955&&
  (id==183||id==182||id==2||id==7||id==1||id==179||id==61||id==62||id==119||id==3)){
  vec3 toWater=sunDir*vec3(1.,-1.,1.);
  float h=max(.0,P.y);
  float nearLake=lakeDepth(P.xz);
  float nearby=smoothstep(.014,.198,nearLake);
  if(nearby>.005){
    float facing=dot(n,toWater);
    float above=exp(-.217*h);
    float incidence=smoothstep(-.168,.332,facing)*max(.0,facing+.07);
    float k=h/max(.121,sunDir.y);
    vec2 foot=P.xz+toWater.xz*k;
    vec2 wind=vec2(.48,-.867);
    vec2 a=foot*.072+wind*clock*.042;
    vec2 b=foot*.142+vec2(.0061,-.0613)*clock;
    vec2 eddy=texture(noiseMap,b*.057).bg-.5;
    vec3 focus=maps(33.,a+eddy*.025);
    vec3 chop=maps(33.,b+.009*focus.rb);
    float energy=mix(focus.b*focus.b,focus.r*focus.r,smoothstep(.431,2.49,k));
    float overlap=chop.g*chop.g;
    float caustic=clamp((.824*energy+.421*overlap+.834*energy*overlap)*4.878,.0,4.236);
    vec3 origin=vec3(foot.x+eddy.x*k*.074,.042,foot.y+eddy.y*k*.074);
    vec3 projected=(lightVP*vec4(origin,1.)).xyz*.5+.5;
    vec3 further=(horizonVP*vec4(origin,1.)).xyz*.5+.5;
    float openSky=mix(texture(horizonShadow,further),texture(shadow,projected),coverageOf(projected));
    float pond=lakeDepth(foot);
    float sunlit=openSky*smoothstep(.024,.217,pond)*incidence;
    float mirrorGain=.028+.766*pow(1.-sunDir.y,4.71);
    float reach=nearby*(1.-smoothstep(41.,81.,d))*(1.-smoothstep(5.907,8.179,h))*(1.-night);
    float skyLight=clamp(.611-n.y*.719,.0,1.4)*(1.-sh*.68)*(.811+.315*focus.r);
    diffuse+=reach*(sunlit*sunRGB*mirrorGain*caustic*(.861+.341*above)
           +skyLight*vec3(.041,.079,.073)*(.519+above));
  }
}
#endif
`
