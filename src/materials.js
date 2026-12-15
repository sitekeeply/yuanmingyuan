import {firedClay} from './teaLight.js'
import {knotted} from './wool.js'
import {naturalTimber} from './nanmu.js'
import {plaster} from './lime.js'
import {fieldstone} from './fieldstone.js'
import {stoneQuay} from './quay.js'
import {flags} from './paving.js'
import {lacquerColumn} from './columns.js'
import {outcrop,stones,rockFinish,limestoneSkin} from './shore.js'
import {rushTexture} from './cattails.js'
import {backlit} from './lotus.js'
// RG holds the two signed components of a measured tangent-space normal.
// B stores local deviations in roughness and cavity occlusion. The sequence
// is shared by masonry, landscape, carving, trunks and joinery.
export const scans=[
  'grey_plaster_02','large_sandstone_blocks','rough_wood','rock_face_03',
  'bark_willow_02','grass_ground','stone_tiles_03','white_sandstone_blocks_02',
  'leafy_grass','grass_path_2','rock_surface','rock_pitted_mossy',
  'worn_rock_natural_01','concrete_moss','coated_pine','old_sandstone_02',
  'granite_tile','brick_floor_003','cobblestone_floor_03','dry_river_pebbles','mossy_brick_floor' , 'forest_leaves_03','brown_mud_leaves_01','chased','rock_wall_06','large_floor_tiles_02','marble_rock_01','lichen_rock','plaster_grey_04','worn_mossy_plasterwall','red_plaster_weathered','white_rough_plaster','worn_cracked_plaster','waterlight','thatch','thatch_high','teak','teak_finish'
]
export const geology=`
${stones}
uniform highp sampler2DArray facets;
uniform sampler2D skyDay,skyLate;
float sq(float t){return t*t;}
float pow5(float x){return x*x*x*x*x;}
float cellHash(vec2 p) {
  vec3 p3=fract(vec3(p.xyx)*vec3(.1087,.1149,.1037));
  p3+=dot(p3,p3.yzx+33.33);
  return fract((p3.x+p3.y)*p3.z);
}
vec3 maps(float t,vec2 uv) { return texture(facets,vec3(uv,t)).rgb; }
// Cotangent frame from the actual projected UV gradients. This also
// works on mirrored coves, tapered columns and revolved bronzes.
vec3 tangentMap(vec3 normal,vec3 dx,vec3 dy,vec2 uv,vec2 slope){
  vec3 a=cross(dy,normal),b=cross(normal,dx);
  vec2 u=dFdx(uv),v=dFdy(uv);
  vec3 T=a*u.x+b*v.x,B=a*u.y+b*v.y;
  float norm=max(dot(T,T),dot(B,B));
  float inv=inversesqrt(max(norm,.00000000000009));
  return normalize(normal+(T*slope.x+B*slope.y)*inv);
}
vec3 mapped(vec3 n,vec2 uv,vec3 detail,float gain){
  return tangentMap(n,dFdx(P),dFdy(P),uv,(detail.rg-.5)*gain*2.);
}
vec2 stoneCoordinates(vec3 pos,vec3 n) {
  n=abs(n);
  return n.y>.64?pos.xz:n.x>n.z?vec2(pos.z,-pos.y):vec2(pos.x,-pos.y);
}
// Project one cast surface continuously onto all three principal axes.
// Normal weights blend at grazing angles, including the ear and the neck.
vec4 foundry(inout vec3 n,float strength){
  vec3 a=n*n;
  a*=a;
  a/=a.x+a.y+a.z;
  vec3 p=P*1.184;
  vec2 x=p.zy,y=p.xz,z=p.xy;
  vec3 X=maps(23.,x),Y=maps(23.,y),Z=maps(23.,z);
  vec3 delta=mapped(n,x,X,strength)*a.x+mapped(n,y,Y,strength)*a.y+mapped(n,z,Z,strength)*a.z;
  n=normalize(delta);
  vec3 broad=a.x*texture(noiseMap,x*.018).rgb+a.y*texture(noiseMap,y*.018).rgb+a.z*texture(noiseMap,z*.018).rgb;
  vec3 patina=a.x*tile(43.,x*.732).rgb+a.y*tile(43.,y*.732).rgb+a.z*tile(43.,z*.732).rgb;
  return vec4(dot(vec3(X.b,Y.b,Z.b),a),broad.r,broad.g,patina.g);
}
float fBm(vec2 p){
  vec2 q=p/512.;
  return dot(vec3(texture(noiseMap,q*.305).r,texture(noiseMap,q*1.23).b,
                  texture(noiseMap,q*5.177).g),vec3(.51,.31,.18));
}
// Dielectric stones and glazes, metal and coloured gilding share a
// GGX lobe. Normal variance broadens the lobe as the observer pulls away.
vec3 highlights(vec3 N,vec3 V,vec3 albedo,float rough,float metallic,
               float reflectivity,float illumination,float occlusion,float room,vec3 door){
  float NdotV=clamp(abs(dot(N,V)),.001,1.);
  float NdotL=clamp(dot(N,sunDir),0.,1.);
  vec3 H=normalize(sunDir+V);
  float NdotH=clamp(dot(N,H),0.,1.);
  float VdotH=clamp(dot(V,H),0.,1.);
  vec3 F0=mix(vec3(.038*reflectivity),albedo,metallic);
  float a2=sq(sq(max(.15,rough)));
  float D=a2/max(.000001,sq(NdotH*NdotH*(a2-1.)+1.));
  vec2 NL=vec2(NdotV,NdotL);
  vec2 mask=NL.yx*sqrt((NL-NL*a2)*NL+a2);
  float visibility=.5/max(.0001,mask.x+mask.y);
  vec3 F=F0+(1.-F0)*pow5(1.-VdotH);
  vec3 solar=sunRGB*illumination*NdotL*min(vec3(4.6),F*D*visibility);
  // Approximate rough reflections with the environment at the reflected
  // direction. The footprint widens on worn paint and unpolished stone.
  vec3 ray=reflect(-V,N);
  float silhouette=smoothstep(-.02-rough*.23,.178+rough*.26,ray.y);

  vec2 uv=solarMap(ray);
  float blur=rough*7.36+1.;
  vec3 skyTexture=textureLod(skyDay,uv+vec2(.595167,.0),blur+1.).rgb;
  vec3 warmTexture=textureLod(skyLate,eveningMap(uv,exp2(blur-10.)),blur).rgb;
  warmTexture*=sunDir.x>.64?vec3(1.134,1.,.943):vec3(1.197,.897,.686);
  float blend=sunDir.x>.64?.948:(dusk>.83?.977:.0);
  vec3 environment=mix(skyTexture,warmTexture,blend);
  vec3 ambient=mix(vec3(.106,.124,.097),vec3(.231,.216,.176),N.y*.36+.51);
  vec3 sky=mix(ambient,environment*environment*1.233,silhouette);
  sky*=mix(vec3(1.),vec3(.177,.333,.634),night);
  sky*=mix(1.,.287,room)*mix(.36,1.,illumination);
  sky=localLight(sky,ray,rough,closeRoom(P));
  float rim=pow5(1.-NdotV);
  vec3 weight=F0+(max(vec3(1.-rough),F0)-F0)*rim;
  float openDoor=pow(max(.0,dot(ray,door)),mix(281.,3.3,rough));
  sky+=room*(vec3(1.,.826,.592)*openDoor*(1.73-rough)+vec3(.165,.112,.06)*pow(max(.0,ray.y),4.));
  vec3 bounce=weight*sky*occlusion*(1.-.81*rough*rough);
  return solar+bounce;
}
${flags}
${limestoneSkin}
`
export const groundFinish=`
    vec4 data=texture(land,(P.xz+vec2(80.,80.))/vec2(2560.,1984.));
    vec2 at=P.xz;
    vec2 wide=texture(noiseMap,at*.000063).rg;
    vec2 small=texture(noiseMap,at*.00071).bg;
    vec2 uv=at*.287, grassUV=vec2(.461*at.x+.327*at.y,.327*at.x-.461*at.y);
    vec3 meadow=tile(40.,grassUV).rgb;
    vec3 grass=tile(6.,uv*1.32).rgb;
    float blades=texture(noiseMap,at*.0037).b;
    float density=clamp(.68*wide.x+.45*small.y+.31*blades+.44*meadow.g-.45,.0,1.);
    float rock=max(data.b*(1.-smoothstep(.05,.45,data.r)),smoothstep(.18,.539,1.-n.y));
    vec3 sandstone=tile(4.,at*.25+P.yy*.151).rgb*vec3(.977,.948,.813);
    vec3 damp=tile(41.,uv).rgb;
    vec3 summer=mix(vec3(.449,.466,.227),vec3(.216,.314,.132),density);
    float leafy=smoothstep(-.036,.082,meadow.g-meadow.r);
    vec3 underwood=mix(meadow*vec3(.814,.891,.814),meadow*vec3(.674,.899,.745),leafy);
    vec3 turf=mix(underwood,summer*(.831*grass+1.288*meadow.g),.548);
    float bladeShade=.832+.323*small.y+.11*(wide.y-.53)+.077*(blades-.4);
    turf*=bladeShade*(.951+.241*(leafy-.42));
    // Distant grass covers the soil. At a low angle the eye sees the
    // sides of the sward and the backlit tips in front of the ground.
    float tips=smoothstep(7.,28.,d+5.*(small.x-.46));
    float back=pow(max(.0,dot(sunDir,view)),3.);
    vec2 field=at+view.xz*(.095/max(.06,-view.y));
    vec3 fuzz=textureLod(noiseMap,field*.00537,max(0.,log2(d*.00694))).rgb;
    float rise=.862+.223*small.x+.281*(fuzz.r-.5)+.131*(wide.x-.5);
    vec3 speck=textureLod(noiseMap,field*.0261,max(.0,log2(d*.021))).rgb;
    float stalk=(speck.r*speck.g-.2)*.617;
    rise+=stalk*(.657+.338*small.y);
    vec3 hay=mix(vec3(.413,.443,.187),vec3(.304,.392,.162),density);
    hay*=rise+.192*back-.13*abs(view.y);
    turf=mix(turf,hay,tips*(.87-.193*abs(view.y)));


    // Smaller clearings show soil through the grass. Paths have irregular
    // dry edges instead of a broad airbrush stroke through the landscape.
    float bank=1.-smoothstep(.133,.93,P.y+.34*(small.x-.38)+.228*(blades-.51));
    float dirt=max(bank,max(.0,1.-smoothstep(.04,.26,density))*.839);
    float edge=.18*(damp.r-.5)+.22*(meadow.r-.5)+.185*(blades-.52);
    float path=smoothstep(.285,.79,data.r+edge);
    vec3 soil=damp*vec3(1.095,.978,.816)*(.87+.28*small.y);
    vec3 road=tile(7.,at*.213).rgb*vec3(1.239,1.211,1.143);
    road=mix(soil,road,smoothstep(.431,.997,data.r+.419*(wide.x-.5)+.199*(blades-.5)));
    float slabHeight=0.;
    float court=path*smoothstep(.189,.716,data.b);
    if(court>.004){
      vec3 paving=courtyards(at,n,slabHeight,1.-smoothstep(36.,109.,d));
      road=mix(road,paving,smoothstep(.015,.714,court));
    }else{
      float lane=(1.-smoothstep(260.,425.,d));
      road=mix(road,mix(turf,soil,.04+.213*small.x+.271*blades),lane*.964);
    }
    vec3 earth=mix(mix(turf,soil,dirt),sandstone,rock);
    // Decomposing leaves accumulate behind the buttresses and under
    // tree crowns. Let wet earth show through in gaps in the leaf layer.
    float cover=0.;
    float groundHeight=meadow.g;
    float shadowEdge=.28*(small.y-.5)+.187*(blades-.53)+.342*(grass.r-.476)+.108*(damp.g-.43);
    float worn=smoothstep(.158,.628,1.-data.g+shadowEdge);
    if(worn>.002&&path<.999&&rock<.997){
      vec2 leafUV=vec2(.574*at.x-.261*at.y,-.261*at.x-.574*at.y);
      vec2 loamUV=vec2(.532*at.y+.148*at.x,.532*at.x-.148*at.y);
      vec3 leaf=tile(139.,leafUV).rgb;
      vec3 mold=tile(140.,loamUV).rgb;
      float debris=smoothstep(.361,.684,.748*small.x+.654*leaf.g+.371*blades-.14*mold.r-.075);
      vec3 deadfall=mix(mold*vec3(.923,1.012,.896),leaf*vec3(1.131,1.19,1.273),debris);
      cover=clamp(worn*(1.093-.86*bank)*(1.-rock),0.,1.);
      earth=mix(earth,deadfall,cover);
      groundHeight=mix(groundHeight,deadfall.g,cover);
      if(d<96.){
        vec3 loam=maps(22.,loamUV);
        vec3 veins=maps(21.,leafUV);
        float weight=cover*(1.-path);
        n=mapped(n,loamUV,loam,.832*weight*(1.-debris));
        n=mapped(n,leafUV,veins,1.058*weight*debris);
        occ*=mix(1.,.599+.549*mix(loam.b,veins.b,debris),weight);
      }
    }
    vec2 boundary=min(P.xz+vec2(80.),vec2(2480.,1904.)-P.xz);
    float margin=(1.-smoothstep(0.,94.,min(boundary.x,boundary.y)))*aerial;
    earth=mix(earth,vec3(.242,.327,.196)*(.74+.39*wide.y+.187*small.y),margin);
    vec3 cliffs=tile(4.,vec2((P.x*.61-P.z*.79)*.257,-P.y*.256)).rgb;
    float slope=smoothstep(.051,.352,1.-abs(n.y));
    float bankFace=smoothstep(.119,.463,1.-abs(normalize(cross(dFdx(P),dFdy(P))).y));
    earth=mix(earth,cliffs*vec3(.961,.912,.782),max(slope,bankFace*.931));
    color=mix(earth,road,path);
    occ*=mix(.274,1.,data.g)*(1.-local.b*.257);
    if(d<109.){
      vec3 fieldNormal=maps(8.,grassUV);
      vec3 fine=maps(9.,uv);
      n=mapped(n,grassUV,fieldNormal,(1.-cover)*.804*(1.-path)*(1.-dirt));
      n=mapped(n,uv,fine,mix(.452,.175,path)*(1.-court));
    }
    roughness=.878;
    reflectivity=.165;
    height=mix(mix(groundHeight,road.g,path),slabHeight,court);bump=mix(.013,.0,court);
`
export const handFinish=`
  vec3 referenceN=normalize(N);
  #ifdef PLEASURE_CRAFT
    referenceN=mat3(hull)*referenceN;
  #endif
  float fade=1.-smoothstep(63.,182.,d);
  vec2 face=stoneCoordinates(P,referenceN);
  // Painted beams and the silk-backed lattice are recessed. Carved
  // edges should catch grazing light more readily than flat fields.
  bool timber=id==3||id==24;
  bool window=id==11||id==12||id==15||id==19;
  bool painting=id==10||(id>=26&&id<=39)||(id>=56&&id<=59)||(id>=100&&id<=108);
  bool mineral=id==1||id==2||id==7||id==13||id==18||id==25;
  float grain=fBm(face);
  ${fieldstone} ${stoneQuay} ${plaster} ${naturalTimber} ${knotted} ${firedClay} if(mineral){
    float layer=id==2?1.:id==18?6.:id==25?7.:id==7?12.:id==1?10.:0.;
    bool stone=id!=14&&id!=13;
    float sawn=(id==7||id==13)?1.:0.;
    float up=max(.0,referenceN.y);
    vec2 detailUV=id==7?face*.518:id==1?face*.621:U.xy;
    vec3 det=maps(layer,detailUV);
    float wetFoot=1.-smoothstep(.024,.68,P.y+.12*grain+.212*det.b);
    if(d<182.)n=mapped(n,detailUV,det,fade*(stone?.52:.291));
    float wear=texture(noiseMap,face*.00179).g;
    float corners=.122*smoothstep(.029,.77,1.-det.b);
    float mottling=grain*.131+wear*.056+.062*det.b;
    color*=vec3(.972,.986,1.016)*(.903+mottling-corners);
    if(id==1||id==2||id==25){
      vec3 inclusion=tile(42.,face*.303+vec2(.2,.42)).rgb;
      color*=.659+.632*inclusion;
      float tide=1.-smoothstep(.072,.18,abs(P.y-.297)-.086*(wear-.35)-.161*(grain-.4));
      float streak=texture(noiseMap,vec2(face.x*.00253,face.y*.00047)).b;
      vec3 moss=tile(45.,face*vec2(.126,.186)).rgb;
      float algae=max(.0,(grain+streak-1.05))*(1.-smoothstep(.05,1.002,P.y));
      color*=mix(vec3(1.),vec3(.63,.767,.649)*(.728+.466*moss.g),min(1.,algae+wetFoot*.477+tide*.281));
      color*=1.-.133*(1.-up)*smoothstep(.32,.92,streak);
    }
    if(id==1){
      bump=.0038;
      color*=vec3(.974,.979,.997)*(.878+.204*grain+.078*wear);
    }
    if(id==2)bump=.013;
    if(id==2||id==13||id==25)color*=.94+.125*fBm(face*.43);
    if(id==7&&up>.93){
      color=hewn(U.xy*4.5,vec2(.794,.521),.5,C.rgb*vec3(.894,.912,.937),n,height,fade);
      bump=.00168;
    }else if(sawn>0.){
      vec2 brick=U.xy*(id==13?vec2(8.,20.):vec2(6.,8.));
      brick.x+=.5*mod(floor(brick.y),2.);
      vec2 q=fract(brick);
      vec2 rim=min(q,1.-q);
      float edge=min(rim.x,rim.y);
      float age=cellHash(floor(brick)+floor(P.xz*.001));
      float near=1.-smoothstep(.07,.427,length(fwidth(brick)));
      float grooves=1.-smoothstep(.003,.021+.031*wear,edge);
      color*=.861+.192*age;
      color*=1.-.252*grooves*near;
      vec2 normalEdge=(step(vec2(.5),q)*2.-1.)*(1.-smoothstep(vec2(0.),vec2(.023),rim));
      n=tangentMap(n,dFdx(P),dFdy(P),U.xy,normalEdge*.477*near);
      color*=.756+.431*tile(44.,face*.31).g;
      bump*=.37;
    }
    roughness=clamp(.687+.21*(det.b-.5)-.14*wetFoot,.425,.965);
    reflectivity=stone?.696:.37;
  }else if(id==42||id==23||id==62||id==63||id==67||id==68||id>=80&&id<=91||id==120) {
    if(id==120){
      vec2 part=vec2(3.*clamp(U.x,0.,.99999),clamp(U.y,.003,.997));
      vec2 st=vec2(.007767+fract(part.x)*.984466,part.y);
      tex=textureGrad(atlas,vec3(st,120.+floor(part.x)),dFdx(part),dFdy(part)).rgb;
    }
    vec2 roughUV=face*.716;
    vec3 grainNormal=maps(10.,roughUV);
    vec3 flecks=tile(42.,roughUV).rgb;
    float patina=fBm(face*.76+vec2(.352,.477));
    float tool=texture(noiseMap,face*.034).g;
    float polish=id==42?(U.y< -15.?.733:clamp(U.x,.0,1.)):.49;
    color*=vec3(.993,.998,1.023)*(.548+.26*grain+.487*flecks.g+.103*patina+.061*tool);
    n=mapped(n,roughUV,grainNormal,(.326-.162*polish)*fade);
    roughness=.666+.143*(grain-.46)-.153*polish;
    reflectivity=.612+.152*polish;
    if(id!=42){
      color*=mix(vec3(1.),tex*vec3(1.364,1.429,1.558),.638);
      height=tex.g;
      if(id>=80)color*=vec3(.971,.991,1.007)*(.899+.061*grain);
      bump=id==23?.00133:id>=80?.00391:.00354;
    }
  }else if(id==179){
    // Crystalline pale marble on the drains. Tri-planar mapping avoids
    // stretching at the volutes and along the incised collar.
    vec3 w=pow(abs(referenceN),vec3(3.));
    w/=max(.01,dot(w,vec3(1.)));
    float v=rockLayer(P*1.624,w,27.,.126*fade,n);
    float mineral=rockLayer(P*5.629,w,26.,.212*fade,n);
    vec2 xy=vec2(P.x-.661*P.z,P.y+.348*P.z);
    vec3 chips=tile(43.,xy*4.71).rgb;
    vec3 salt=texture(noiseMap,xy*1.042).rgb;
    float silicate=.465*salt.r+.535*chips.g;
    float dust=smoothstep(.741,.977,1.-.573*occ+.572*(silicate-.176)+.141*grain);
    color*=vec3(1.027,1.014,.986)*(.493+.209*silicate+.387*mineral+.28*v+.197*grain);
    color=mix(color,color*vec3(.69,.632,.522),dust*.418);
    height=.461*silicate+.314*chips.r+.225*mineral;
    bump=.00161;
    roughness=.762-.19*U.x+.055*(salt.g-.5);
    reflectivity=.613;
  }else if(id==132||id==133){
    // Cut blue brick backed by mortar. Map the broken surface in real
    // units so that adjacent castings do not weather identically.
    vec2 offset=face*vec2(.629,.611);
    vec3 marks=maps(7.,offset);
    vec3 rough=tile(44.,offset*.549).rgb;
    float detail=1.-smoothstep(56.,172.,d);
    vec2 footprint=U.xy+.0038*(rough.rb-.5);
    vec2 ddx=dFdx(U.xy),ddy=dFdy(U.xy);
    vec4 carve=textureGrad(atlas,vec3(footprint,U.z),ddx,ddy);
    // A short parallax search catches the side of an incision at a
    // grazing angle. The two bands have different physical depths.
    if(d<23.&&dot(n,-view)>.041){
      vec3 p=dFdx(P),q=dFdy(P);
      vec3 a=cross(q,n),b=cross(n,p);
      float k=dot(p,a);
      vec2 slide=(ddx*dot(view,a)+ddy*dot(view,b))*(id==132?.0162:.0091);
      slide*=sign(k)/max(abs(k)*max(.28,dot(n,-view)),.0000001);
      slide*=1.-smoothstep(16.,23.,d);
      float start=.0;
      for(int i=0;i<8;i++){
        if(start>1.-carve.b)break;
        start+=.118;
        carve=textureGrad(atlas,vec3(footprint+start*slide,U.z),ddx,ddy);
      }
      carve.b=mix(carve.b,1.-start,.397);
    }
    float groove=smoothstep(.08,.734,carve.b+.111*(marks.r-.569));
    float grainy=texture(noiseMap,face*.00188).g;
    color*=vec3(.963,.977,1.012)*(.655+.297*grain+.183*grainy+.249*(rough.r-.488));
    color*=mix(.763,1.089,groove)*(.302+.782*carve.a);
    color*=.761+.373*tile(4.,face*.793).g+.251*(grain-.31);
    color*=.832+.265*marks.b+.14*(rough.g-.46);
    n=tangentMap(n,dFdx(P),dFdy(P),U.xy,(carve.rg-.502)*2.588*detail);
    n=mapped(n,offset,marks,.31*fade);
    height=rough.r*.67+.342*marks.b+.17*carve.b;bump=.0036;
    roughness=.738+.129*(marks.b-.5);
    reflectivity=.466;
  }else if(id==117){
    vec2 st=P.xz*.721;
    vec3 chips=tile(117.,st).rgb;
    color*=.496+1.113*chips;
    roughness=.79;reflectivity=.297;
    height=chips.r;bump=.0123;
    n=mapped(n,st,maps(19.,st),.881*fade);
  }else if(id==134){
    vec2 ground=P.xz;
    vec3 first=tile(41.,ground*.437).rgb;
    vec3 gravel=tile(117.,ground*1.349).rgb;
    vec3 wear=tile(45.,ground*.262).rgb;
    float dust=clamp(.469+grain*.179+.325*(wear.g-.53),.218,.744);
    color*=vec3(1.05,1.,.908)*(.891+.216*grain+.36*(wear.r-.5));
    color*=mix(.628+first,.817+.421*gravel,dust);
    roughness=.893;
    reflectivity=.221;
    n=mapped(n,ground*.437,maps(9.,ground*.437),.651*fade);
    n=mapped(n,ground*1.349,maps(19.,ground*1.349),.337*fade);
    height=first.g*.791+.163*gravel.b;bump=.0063;
  }else if(id==135){
    // The cut veneer runs parallel to the upright. Offset it around the
    // bundle and darken each node slightly inside its brass binding.
    vec2 caneUV=vec2(U.x+.317*fBm(P.xz),-P.y*1.725);
    if(abs(referenceN.y)>.71)caneUV=P.xz*1.533;
    vec3 fibre=tile(135.,caneUV).rgb;
    vec3 grainFine=maps(14.,vec2(caneUV.x*1.732,caneUV.y*.094));
    color*=mix(fibre,fibre.ggg,.086)*(.991+.149*grain+.038*(grainFine.g-.32));
    n=mapped(n,caneUV,grainFine,.172*fade);
    roughness=.291+.166*grain;
    reflectivity=.837;
    height=fibre.g;
    bump=.0011;
  }else if(id==136||id==137){
    float shell=smoothstep(.297,.776,tex.g);
    float bronze=smoothstep(.084,.344,tex.r-tex.b)*smoothstep(.413,.861,tex.r);
    vec3 glint=vec3(.067,.095,.074)*sin(vec3(4.3,1.8,2.66)+abs(dot(view,n))*17.+grain*5.11+tex.g*3.);
    color*=tex*(1.094+.053*grain+glint*shell*(1.-bronze));
    metallic=.067+.623*bronze+.151*shell;
    reflectivity=.914+.325*shell;
    roughness=.217+.088*grain;
    height=tex.r*.486+tex.g*.514;
    bump=(id==137?.0076:.0013)*fade;
  }else if(id==138){
    color*=tex*vec3(1.042,1.125,1.201)*(.88+.19*grain);
    roughness=.563+.211*grain;
    reflectivity=.476;
    height=tex.g;
    bump=.0021*fade;
  }else if(id>=144&&id<=157){
    bool roll=id>=153;
    vec2 st=clamp(U.xy,.00036,.99966)*(id==157?vec2(4.,3.):roll?vec2(2.,1.):vec2(1.,3.));
    float layer=float(id)+(id==157?floor(st.x)+floor(st.y)*4.:roll?floor(st.x):floor(st.y)*3.);
    vec2 size=vec2(512.);
    vec2 uv=clamp(fract(st),.65/size,1.-.65/size);
    vec3 brushwork=textureGrad(atlas,vec3(uv,layer),dFdx(st),dFdy(st)).rgb;
    float fibre=tile(46.,face*vec2(4.51,6.34)).g;
    color*=brushwork*vec3(1.102,1.102,1.12)*(.912+.113*fibre+.074*grain);
    roughness=.844;reflectivity=.262;
    height=fibre;
    bump=.00012;
  }else if(id==169||id==170){
    float glaze=fBm(face*48.);
    float tone=smoothstep(.17,.761,glaze*.391+.766*fBm(face*17.181));
    color*=id==170?.843+.254*tone+.024*grain:.968+.052*glaze;
    metallic=0.;
    reflectivity=id==169?1.258:1.123;
    roughness=(id==169?.146:.164)+.069*glaze;
    height=glaze;
    bump=id==169?.000028:.000014;
  }else if(id==126){
    vec2 tileAt=clamp(U.xy,vec2(.0001),vec2(.99999))*vec2(3.,2.);
    vec2 center=floor(tileAt);
    vec2 texel=(2.+508.*fract(tileAt))/512.;
    vec3 art=textureGrad(atlas,vec3(texel,126.+center.x+3.*center.y),dFdx(tileAt),dFdy(tileAt)).rgb;
    vec3 cloth=tile(46.,face*vec2(2.51,5.33)).rgb;
    color*=art*vec3(1.192,1.227,1.254)*(.976+.162*(grain-.5)+.127*(cloth.g-.452));
    roughness=.796;reflectivity=.373;
    height=cloth.g;
    bump=.00052;
  }else if(id>=123&&id<=125){
    // Fired ceramic relief. Old, slightly pitted clear glaze catches
    // the sky more strongly on the projecting shell and raised leaves.
    float high=dot(tex,vec3(.512,.414,.074));
    vec3 dust=maps(10.,face*1.137);
    vec3 chips=tile(42.,face*.613).rgb;
    float shine=smoothstep(.24,.82,high);
    color*=mix(tex,vec3(high),.103)*(.949+.516*grain+.119*(chips.g-.5));
    n=mapped(n,face*1.137,dust,.166*fade);
    roughness=clamp(.338+.091*(dust.b-.5)+.061*(grain-.5)-.092*shine,.159,.449);
    metallic=.037;
    reflectivity=1.196;
    height=high;
    bump=.00147;
  }else if(id>=64&&id<=66){
    float gold=smoothstep(.135,.409,tex.r-tex.b*.49)*smoothstep(.176,.376,tex.g);
    color*=tex*(1.189+.289*grain+.118*gold);
    color*=id==66?vec3(.972,.996,.934):vec3(1.,.968,.887);
    metallic=id==66?.733:id==64?.781:mix(.021,.787,gold);
    roughness=mix(.509,.32,gold)+.145*(grain-.5);
    height=tex.g;bump=.004;
  
  }else if(id==69){
    float alpha=max(tex.g,max(tex.r,tex.b));
    #ifdef MASKS
      if(alpha<.091)discard;
    #endif
    float iridescence=pow5(1.-abs(dot(view,n)));
    color*=tex*(1.17+.336*iridescence);
    color*=mix(vec3(.773,1.,.962),vec3(1.217,.969,.607),pow(abs(dot(view,n)),2.));
    roughness=.41;
    metallic=.183;
    reflectivity=.97;
    bump=.00031;
  }else if(id==39||id==70){
    if(id==70)color*=tex*1.11;
    float grain=fBm(face*1.721);
    color*=vec3(.986,1.,1.)*(.978+.037*grain);
    metallic=.002;
    reflectivity=1.373;
    roughness=.111+.073*grain;
    n=mapped(n,face*.47,maps(10.,face*.47),.041);
    bump=.000091;
  }else if(id==71||id==74||id==75){
    vec2 thread=face*1.58;
    float fibre=tile(75.,thread*.61).g;
    float lint=texture(noiseMap,thread*.06).r;
    float rim=pow5(1.-abs(dot(n,view)));
    color*=tex*(.908+fibre*.22+lint*.156);
    color+=rim*(id==75?vec3(.166,.049,.034):vec3(.102,.066,.041));
    roughness=id==75?.902:.621;
    reflectivity=id==75?.31:.69;
    bump=id==75?.00099:.00067;
    if(id==71){
      metallic=.17*smoothstep(.62,.78,tex.g);
      n=mapped(n,thread,maps(2.,thread),.094*fade);
    }
  }else if(id==72){
    float gold=smoothstep(.203,.606,tex.g);
    color*=tex*vec3(1.144,1.097,.963)*(.917+.18*grain);
    roughness=mix(.269,.367,gold)+.052*grain;
    metallic=.793*gold;
    reflectivity=1.114;
    bump=.000789;
  }else if(id==73||id==198){
    vec2 xy=abs(referenceN.y)>.645?P.xz:id==198?face.yx:face;
    vec2 uv=xy*vec2(.861,2.174);
    float warp=texture(noiseMap,uv*vec2(.005,.029)).r;
    uv.y+=.074*(warp-.5);
    vec3 fibre=maps(36.,uv);
    vec3 ribbon=tile(73.,uv.yx*vec2(.834,.422)).rgb;
    vec3 det=maps(37.,uv);
    vec3 pores=maps(14.,uv);
    float ray=texture(noiseMap,uv*vec2(.0017,.186)).g;
    float pin=texture(noiseMap,face*.433).r;
    float speck=smoothstep(.72,.89,pin+.113*ray);
    vec3 sheen=vec3(1.001,.941,.883)+ribbon*vec3(.464,.414,.383);
    color*=sheen*(.424+.785*fibre.g+.102*ray+.114*grain+.076*warp);
    color*=1.-.095*speck;
    n=mapped(n,uv,det,1.33*fade);
    n=mapped(n,uv,pores,.094*fade);
    roughness=.237+.091*grain+.094*(det.b-.5)+.106*speck;
    reflectivity=1.137;
    height=.323*ribbon.g+.253*fibre.g+.112*pores.b;
    bump=.00093;
  }else if(id==185){
    float edge=U.x;
    float splay=texture(noiseMap,face*vec2(.552,.91)).b;
    float milk=.875+.043*grain+.036*splay+.069*edge;
    color*=mix(vec3(.839,.868,.778),vec3(1.,1.017,.994),smoothstep(.061,.874,occ))*milk;
    height=grain*.073+.79*edge+.134*splay;
    bump=.000024;
    occ=.21+.79*pow(occ,.878);
    roughness=.149+.089*(1.-edge)+.059*grain;
    reflectivity=1.109;
  }else if(id==184){
    vec2 reed=U.xy;
    vec3 fiber=maps(34.,reed);
    vec3 strand=maps(35.,reed);
    float weather=texture(noiseMap,reed*vec2(.0067,.0017)).g;
    float narrow=texture(noiseMap,reed*vec2(.084,.0024)).b;
    float streak=texture(noiseMap,reed*vec2(.026,.0012)).r;
    color*=fiber*vec3(1.154,1.121,1.006)*(.472+.461*weather+.212*narrow+.343*streak);
    n=mapped(n,reed,strand,.683*fade);
    height=.476*strand.b+.476*fiber.g+.048*narrow;
    bump=.0098;
    roughness=.861+.093*strand.b;
    reflectivity=.252;
  }else if(id==119){
    vec2 st=U.yx;
    vec3 pits=maps(2.,st);
    vec3 heart=tile(119.,st).rgb;
    vec3 rain=tile(45.,P.xz*.22).rgb;
    float wear=clamp(.446*rain.g+.511*grain+.249*pits.b,.0,1.);
    float veins=dot(heart,vec3(.37,.48,.15));
    color*=mix(heart*vec3(1.313,1.527,1.766),vec3(veins*1.717),.63)*(.746+.392*wear);
    color=mix(color,color.ggg,.274*wear);
    n=mapped(n,st,pits,.443*fade);
    roughness=.593+.157*grain;
    height=veins;bump=.0027;
    reflectivity=.649;
  }else if(timber||window||painting||id==16) {
    vec2 wood=vec2(face.y*.363,face.x*.732);
    vec3 det=maps(2.,wood);
    float paint=timber?.675:1.;
    float gold=smoothstep(.421,.771,color.r)*smoothstep(.156,.482,color.g-color.b*.8);
    vec3 patina=tile(46.,wood*.47).rgb;
    float variation=.86+.174*patina.g+.082*grain;
    color*=variation;
    if(timber){
      color*=vec3(.958,.922,.939);
      n=mapped(n,wood,det,fade*(id==24?.076:.224));
      bump=id==24?.0033:.006;
    }else if(window||painting) {
      if(!painting)bump=(id==11||id==12)?.0125:id==19?.008:.0038;
      if(id==10||id==15||id==35||id==36||id==37||id>=56)color*=vec3(.984,.978,.977)*(.88+.28*grain);
      if(id>=26&&id<33)color*=vec3(1.121,1.094,1.177);
      if( (id==11||id==12) && tex.g>.387 )color*=vec3(.892,.9,.924);
    }
    metallic=gold*(painting||id==15?.51:.145);
    roughness=clamp((id==24?.255:id==11||id==12?.478:id==16?.82:.561)+.128*(det.g-.5)-gold*.152,.197,.916);
    reflectivity=id==24?1.19:.513;
    if(painting){
      float gilt=smoothstep(.45,.69,color.r)*smoothstep(.061,.235,color.g-color.b);
      reflectivity+=.213*gilt;
      roughness=clamp(.551-.297*gilt+grain*.077,.235,.68);
    }
  ${lacquerColumn}

  }else if(id==180){
    // Sheltered gilt metal and the dark mineral pigment on the curls.
    vec4 alloy=foundry(n,.139*fade);
    float polish=clamp(.382*U.x+.714*occ+.122*alloy.y-.132,0.,1.);
    float lapis=smoothstep(.013,.74,color.b-color.r);
    float worn=clamp(.718*alloy.y+.439*alloy.w+.378*(.47-alloy.x)-.086,0.,1.);
    float leaf=smoothstep(.194,.896,.516*worn+.491*polish+.126*alloy.z);
    color*=mix(mix(vec3(.568,.286,.103),vec3(.99,.784,.427),leaf),vec3(.564,.627,.73),lapis);
    color*=.756+.211*alloy.w+.142*alloy.x+.185*alloy.z;
    roughness=clamp(.589-.131*leaf-.081*polish+.108*(alloy.w-.53)+.201*(alloy.x-.45)+lapis*.197,.291,.633);
    metallic=mix(.682+.143*leaf,.137,lapis);
    reflectivity=.942;
    height=alloy.x+.146*alloy.w;
    bump=.000213;
  }else if(id==141) {
    // Fire-gilt brass. Intact leaf picks up the sky, worn patches show
    // the brown brass underneath and sheltered recesses have a green tint.
    vec4 alloy=foundry(n,.193*fade);
    float polish=clamp(.266*U.x+.714*occ+.166*alloy.y-.146,0.,1.);
    float softness=clamp(.714*alloy.y+.447*alloy.w-.681*(alloy.x-.47)-.063,0.,1.);
    float leaf=smoothstep(.371,.876,.53*softness+.54*polish+.17*alloy.z);
    vec3 sheet=mix(vec3(.672,.391,.168),vec3(.873,.654,.335),polish);
    vec3 tarnish=mix(vec3(.167,.209,.167),vec3(.437,.231,.082),polish);
    color=mix(tarnish,sheet,leaf)*(.659+.211*alloy.w+.172*alloy.x+.231*alloy.z);
    roughness=clamp(.535-.087*leaf-.077*polish+.142*(alloy.w-.53)+.342*(alloy.x-.45),.274,.533);
    metallic=.757+.104*leaf;
    reflectivity=.948;
    height=alloy.x+.264*alloy.w;
    bump=.00041;
  }else if(id==76) {
    // Gilt bronze darkens in sheltered regions. The projecting contours
    // are smoother, with a warm exposed copper surface and some patina.
    vec4 alloy=foundry(n,.203*fade);
    float polish=clamp(U.x,.0,1.);
    float fine=alloy.y;
    float grain=alloy.w;
    float water=1.-smoothstep(2.023,2.472,P.y);
    float rough=clamp(.443+grain*.317+.235*fine+.274*alloy.x-.092-.265*polish,.0,1.);
    float stain=smoothstep(.376,.662,rough+.112*water);
    vec3 oxide=vec3(.318,.498,.414);
    vec3 casting=mix(color*vec3(.673,.682,.683),color*vec3(1.146,.991,.831),polish);
    color=mix(casting,oxide,stain*(1.-polish*.524));
    color*=.616+.416*fine+.28*grain+.193*alloy.x;
    roughness=clamp(.207+.412*rough-.063*water,.163,.531);
    metallic=clamp(.839-.343*stain,.441,.932);
    reflectivity=1.411;
  }else if(id==17) {
    vec4 alloy=foundry(n,.151*fade);
    float grain=alloy.x;
    float fine=alloy.w;
    float patina=alloy.z;
    float gold=smoothstep(.28,.715,color.r)*smoothstep(.17,.52,color.g);
    color*=.57+.24*grain+.39*fine+.166*patina;
    color=mix(color,color*vec3(.271,.649,.56),smoothstep(.538,.89,patina+fine*.252-.115)*.253*(1.-gold));
    roughness=clamp(mix(.399,.279,gold)+.11*(patina-.5)+.149*(fine-.5)+.216*(alloy.x-.48),.213,.603);
    metallic=.823;
  }else if(id==96){
    // Very fine pits in gold size and a comparatively smooth leaf.
    vec2 q=face*.681;
    vec3 metal=maps(10.,q);
    float dent=texture(noiseMap,q*.0371).r;
    float dirt=texture(noiseMap,q*.0043).g;
    n=mapped(n,q,metal,.041*fade);
    color*=.799+.197*grain+.115*dent+.057*dirt;
    metallic=.677;
    roughness=.346+.156*dent+.129*(metal.b-.63);
    reflectivity=.921;
    lit=night*.091;
  }else if(id==92){
    vec3 transmitted=refract(view,n,.644);
    float wall=pow(max(0.,1.-abs(dot(transmitted,view))),.551);
    vec3 tintGlass=color*(.748+wall*.471);
    vec3 behind=textureLod(roomCube,transmitted,1.21).rgb;
    color=tintGlass*(.641+1.264*mix(vec3(.41,.461,.456),behind,closeRoom(P)));
    roughness=.127;
    metallic=.031;
    reflectivity=1.742;
  }else if(id==77||id==79){
    vec2 coords=face*.511;
    vec3 crystal=tile(42.,coords).rgb;
    vec3 det=maps(10.,face*.849);
    float stain=texture(noiseMap,face*.00513).b;
    float scale=texture(noiseMap,face*.066).g;
    float heightFromWater=P.y-(id==79?4.112:1.964)+.055*(stain-.511)+.042*(grain-.51)+.018*(scale-.453);
    float water=1.-smoothstep(.076,.239,heightFromWater);
    if(id==79)water*=.68;
    float tide=1.-smoothstep(.03,.091,abs(heightFromWater-.038));
    float organic=smoothstep(.38,.747,.53*stain+.23*grain+.24*scale);
    color*=.482+.564*crystal.g+.261*grain+.135*scale;
    color*=mix(vec3(1.),vec3(.597,.674,.576),water*(.518+.565*organic)+tide*.257);
    n=mapped(n,face*.849,det,.327*fade);
    roughness=.558+.171*(grain-.46)-.267*water;
    reflectivity=.639+.387*water;
    height=crystal.g;bump=.0034;
  }else if(id==41){
    // Compact soil in a bed. Two different tilts and scales of the same
    // measured surface give fine gravel and larger clods.
    vec2 at=P.xz;
    vec2 coarse=at*.727;
    vec2 fine=vec2(at.x+at.y,at.y-at.x)*1.685;
    vec3 clod=tile(41.,coarse).rgb;
    vec3 pebbles=tile(41.,fine).rgb;
    vec3 det=maps(9.,coarse);
    color*=clamp(.39+.834*clod+.476*pebbles,.394,1.589)*(.749+.444*det.b+.227*(grain-.5));
    n=mapped(n,coarse,det,.892*fade);
    n=mapped(n,fine,maps(9.,fine),.437*fade);
    height=clod.g+.371*pebbles.g;
    roughness=.925;
    reflectivity=.413;
    bump=.012;
  }else if(id==61||id==4){
    if(id==61){
       ${outcrop}
    }else{
    n=mapped(n,face*.356,maps(3.,face*.356),.798*fade);
    roughness=.861;
    color*=vec3(.952,.964,.993)*(.859+.264*grain);
    bump=.019;
    }
    ${rockFinish}
  } else if(id==51 || id==55) {
    float glaze=smoothstep(.075,.345,abs(color.r-color.b)+abs(color.g-color.r));
    vec2 pottery=(P.xz+vec2(.191,-.92)*P.y)*1.87;
    vec3 fired=maps(10.,pottery);
    vec3 pits=tile(47.,pottery*.371).rgb;
    vec3 blemish=texture(noiseMap,(P.xy+vec2(P.z,P.z*.46))*.119).rgb;
    float film=fBm(pottery*3.577);
    float gold=smoothstep(.118,.411,color.r-color.b);
    float chip=smoothstep(.671,.817,film+.19*(pits.g-.537)+.262*(blemish.r-.516));
    float deposit=smoothstep(.53,.843,grain+.36*(film-.538));
    n=mapped(n,pottery,fired,fade*(.189+.218*chip));
    vec3 glazeTint=mix(vec3(.91,.887,.861),vec3(.973,.866,.791),glaze);
    glazeTint*=1.-gold*vec3(.052,.106,.207);
    color*=glazeTint*(.513+.478*pits+.295*grain+.161*blemish.g);
    color=mix(color,vec3(.682,.631,.536),chip*mix(.28,.46,glaze));
    color*=1.-deposit*vec3(.062,.116,.139);
    roughness=mix(.593,.271,glaze)+.129*(blemish.g-.523)+.249*chip+.167*deposit;
    reflectivity=.985-.38*chip;
    height=film+.184*blemish.r;
    bump=.000644;
    if(id==55){
      color*=.717+tex.g*.462;
      bump=.0065;
    }
  } else if(id==9){
    roughness=.413;
    reflectivity=.703;
  } else if(id==0){
    color*=.887+.186*grain;
    roughness=.619;
    reflectivity=.307;
  }
  ${rushTexture}
  ${backlit}
  
`
