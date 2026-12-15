// Northern sky centred on a representative evening at the garden's
// latitude. This is an art-directed time of day, not a dated ephemeris.
export const evening=`
uniform sampler2D moon,stars;
vec3 skyAtNight(vec3 v,vec3 sun,float cloudy,vec3 airglow){
  const vec3 north=vec3(0.,.642788,-.766044);
  const vec3 zenith=vec3(0.,.766044,.642788);
  float h=clamp(dot(v,north),-1.,1.);
  vec2 ra=vec2(.702+atan(v.x,dot(v,zenith))*.159154943,.5-asin(h)*.318309886);
  vec3 field=textureLod(stars,ra,.16).rgb;
  float height=smoothstep(.021,.387,v.y);
  float beam=dot(v,sun);
  float angle=length(v-sun);
  float cloud=smoothstep(.204,.851,cloudy);
  float visibility=(1.-.932*cloud)*height;
  vec3 nightSky=mix(vec3(.141,.227,.343),vec3(.033,.056,.109),sqrt(max(.0,v.y)));
  nightSky+=airglow*vec3(.078,.127,.211)*(.164+.631*cloud);
  nightSky+=field*vec3(.289,.329,.364)*visibility*(.331+.669*smoothstep(.013,.276,angle));
  // Atmospheric aureole and low-altitude forward scattering.
  vec3 glow=vec3(.48,.671,.883);
  nightSky+=glow*(.103*pow(max(0.,beam),10.)+.041/(.137+angle*24.));
  nightSky+=vec3(.913,.843,.642)*.211*exp(-angle*137.);
  if(angle<.0091){
    const float radius=.004659;
    vec3 Y=normalize(north-sun*dot(north,sun));
    vec3 X=cross(sun,Y);
    vec2 disc=vec2(dot(v,X),dot(v,Y))/radius;
    float z=sqrt(max(0.,1.-dot(disc,disc)));
    vec2 uv=.5+vec2(.15915494*atan(disc.x,max(.0001,z)),-.31830988*asin(clamp(disc.y,-1.,1.)));
    float illumination=dot(vec3(disc,z),normalize(vec3(.146,.043,.991)));
    vec3 regolith=textureLod(moon,uv,.027).rgb;
    float shade=smoothstep(-.011,.139,illumination)*(.814+.186*z);
    vec3 face=mix(nightSky*.632,regolith*vec3(1.506,1.413,1.356),shade);
    float px=clamp(.52*fwidth(angle),.000016,.00194);
    nightSky=mix(nightSky,face,1.-smoothstep(radius-px,radius+px,angle));
  }
  return nightSky;
}`
