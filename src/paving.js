// Coordinates on a garden walk are in metres. Distances along the path
// follow its centre line, so the joints fan out naturally around bends.
export const flags=`
float streak(vec2 p) {
  return texture(noiseMap,p*.00138).g;
}
vec3 hewn(vec2 uv,vec2 size,float stagger,vec3 tint,inout vec3 normal,out float height,float fade){
  vec2 grainUV=uv*.907;
  vec2 gradX=dFdx(uv),gradY=dFdy(uv);
  vec2 pixel=max(vec2(.00051),abs(gradX)+abs(gradY));
  float polish=streak(uv*.618);
  vec3 tool=maps(12.,grainUV);
  vec2 q=uv/size;
  q.x+=stagger*mod(floor(q.y),2.);
  vec2 key=floor(q);
  float age=cellHash(key+153.481);
  vec2 offset=vec2(age,cellHash(key.yx+.11));
  vec2 bearing=fract(q);
  vec2 end=abs(bearing-.5)*2.;
  vec2 side=sign(.5-bearing);
  vec2 gap=(1.-end)*.5*size;
  float grit=texture(noiseMap,uv*.106).g;
  float notches=streak(uv*32.19);
  float loss=(.012+.024*age)*smoothstep(.38,.66,notches*.776+.184*grit);
  float rounding=pow(end.x*end.y,5.2)*(.002+.016*tool.b+loss);
  float width=.0014+.0019*age+.003*grit+.002*loss+.0073*(notches-.44);
  vec2 margin=gap-rounding-width;
  vec2 line=1.-smoothstep(-.59*pixel,.63*pixel+.005,margin);
  vec2 softness=1./(1.+pixel*vec2(42.));
  float seam=max(line.x*softness.x,line.y*softness.y);
  vec2 bevel=(1.-smoothstep(vec2(.0),pixel*.424+.009+.006*age,margin))*softness;
  float keep=1.-smoothstep(.23,.9,max(pixel.x/size.x,pixel.y/size.y));
  // Nine physical stones, placed independently. Mirror the micro normals
  // with the stone. Preserve the original gradients at the tile joins.
  vec2 flips=sign(offset-.5);
  vec2 cell=floor(3.*fract(offset*vec2(73.,39.)));
  vec2 pace=flips*.301/size;
  vec2 coord=(cell+.5)/3.+(bearing-.5)*size*pace;
  vec3 shade=textureGrad(atlas,vec3(coord,143.),pace*gradX,pace*gradY).rgb;
  vec3 bumps=textureGrad(facets,vec3(coord,25.),pace*gradX,pace*gradY).rgb;
  vec3 stone=textureGrad(atlas,vec3(grainUV+offset,44.),gradX*.907,gradY*.907).rgb;
  vec3 wash=tile(42.,uv*.173).rgb;
  vec3 chips=tile(43.,uv*2.621).rgb;
  float grain=.233*tool.b+.303*stone.g+.247*wash.g+.141*polish+.076*chips.g;
  vec3 col=tint*(.637+.692*grain)*(.926+.142*age);
  col*=vec3(.974,.982,.993)+.063*offset.xyy;
  col*=mix(vec3(1.),.179+shade*1.693,.714*keep);
  col*=1.-.458*seam-.13*max(bevel.x,bevel.y);
  col*=.821+.316*streak(uv*.526)+.063*grit;
  vec2 delta=(bumps.xy-.5)*flips*.584+(tool.rg-.5)*.348;
  normal=tangentMap(normal,dFdx(P),dFdy(P),uv,(delta-side*bevel*.492)*fade);
  height=.238*stone.g+.469*tool.b+.137*wash.g+.156*(1.-seam);
  return col;
}
vec3 antiqueBrick(vec2 uv,inout vec3 normal,out float height,float k){
  vec3 brick=hewn(uv,vec2(.557),0.,vec3(.476,.461,.421),normal,height,k);
  float rain=texture(noiseMap,P.xz*.0009).r;
  float spots=texture(noiseMap,P.xz*.012).g;
  float dust=tile(45.,uv*.287).g;
  float patina=smoothstep(.46,.792,.681*rain+.448*spots+.174*(dust-.37));
  brick*=mix(vec3(.948,.935,.9),vec3(.581,.627,.667),patina);
  return brick*(.867+.285*dust);
}
vec3 courtyards(vec2 p,inout vec3 normal,out float height,float near){
  bool west=p.x>1447.&&p.x<2250.&&p.y<353.;
  float avenue=min(abs(p.x-600.),min(abs(p.x-832.),min(abs(p.x-1955.),abs(p.x-1554.))));
  bool central=abs(p.x-600.)<84.&&p.y>1082.&&p.y<1420.;
  bool formal=central||(p.x>559.&&p.x<639.&&p.y>902.&&p.y<1007.)||
     (p.x>775.&&p.x<893.&&p.y<400.&&p.y>238.)||
     (p.x>1915.&&p.x<1995.&&p.y>531.&&p.y<701.)||(p.x>1510.&&p.x<1598.&&p.y>1434.&&p.y<1555.);
  // The narrower flagstone spine of the forecourt changes width on
  // the two sides of the gate footing, between darker brick pavements.
  float w=central?(p.y>1189.?1.05:p.y>1148.?1.237:1.569):1.791;
  if(formal && avenue<w+.321){
    float center=central||abs(p.x-600.)<w+.331?600.:abs(p.x-832.)<w+.331?832.:p.x>1800.?1955.:1554.;
    float u=p.x-center;
    // The stone border and the wider slabs meet in a thin bed of
    // mortar. Suppress the unbounded normal derivative across UV charts.
    float edge=min(abs(avenue-w),abs(avenue-(w+.321)));
    float clarity=max(.0033,min(.111,1.37*fwidth(p.x)));
    near*=smoothstep(clarity,2.4*clarity,edge);
    if(edge<.0041){
      height=.436;
      return vec3(.352,.341,.321);
    }
    if(avenue>w){
      return hewn(vec2(avenue-w,p.y+step(.0,u)*31.22),vec2(.321,1.207),0.,
        vec3(.486,.458,.419),normal,height,near);
    }
    return hewn(vec2(u+w,p.y),vec2(central?2.*w:w,central?1.144:.994),0.,
      vec3(.635,.619,.578),normal,height,near);
  }
  if(west){
    vec2 uv=mat2(.707,.707,-.707,.707)*p;
    return hewn(uv,vec2(1.047,.787),.5,vec3(.662,.643,.592),normal,height,near);
  }
  if(formal){
    vec2 uv=mat2(.707,.707,-.707,.707)*p;
    return antiqueBrick(uv,normal,height,near)*vec3(1.017,1.064,1.096);
  }
  if(p.y>428.&&p.y<662.&&p.x<1263.){
    vec2 coord=p*vec2(.207,.381);
    vec3 cobbles=tile(118.,coord).rgb*vec3(.997,1.179,1.463);
    normal=mapped(normal,coord,maps(20.,coord),.732*near);
    height=cobbles.g;
    return cobbles;
  }
  return hewn(p,vec2(.692,.491),.5,vec3(.6,.583,.533),normal,height,near);
}
`
export const route=`
  }else if(id==113) {
    float halfWidth=round(C.r*255.)/32.;
    int kind=int(C.g*255.+.5);
    vec2 uv=U.xy;
    float u=abs(uv.x);
    float edge=halfWidth-u;
    float fade=1.-smoothstep(42.,89.,d);
    vec3 normal=normalize(cross(dFdx(P),dFdy(P)));
    if(normal.y<.0)normal=-normal;
    if(any(isnan(normal)))normal=vec3(.0,1.,.0);
    n=normal;
    bump=.0048;
    float curb=kind==0?.096:.141;
    if(kind>=7){
      float r=length(uv);
      edge=halfWidth-r;
      float angle=atan(uv.y,uv.x);
      float count=ceil(halfWidth*15.7);
      float tau=6.2831853;
      float sector=angle/tau*count;
      float t=r/halfWidth;
      float wash=streak(P.xz*1.74);
      if(edge<.177){
        vec2 at=vec2(edge,sector*halfWidth*tau/count);
        color=hewn(at,vec2(.177,halfWidth*tau/count),.0,vec3(.507,.495,.473),n,height,fade);
      }else{
        vec2 gravelUV=P.xz*1.426;
        vec3 stones=tile(117.,gravelUV).rgb;
        vec3 petals=tile(113.,.5+.578*uv/halfWidth).rgb;
        float meander=abs(t-.691-.027*cos(8.*angle)+.009*(stones.g-.53));
        float rim=1.-smoothstep(.009,.027,meander);
        float ray=abs(fract(angle/tau*8.+.5)-.5);
        float spoke=1.-smoothstep(.006,.027,ray+.023*(stones.r-.5));
        float ring=(1.-smoothstep(.012,.024,abs(t-.541)))+.968*spoke;
        vec3 base=stones*vec3(.732,.783,.826)*(.891+wash*.208);
        vec3 flower=petals*.707+stones*.149;
        if(kind==8){
          // A second, quieter pattern for adjoining junctions: a slate
          // centre and four lobes of pale river pebbles.
          vec2 p=uv/halfWidth;
          float v=length(abs(p)-vec2(.174));
          float gap=min(abs(v-.212),abs(t-.118))+.043*(stones.g-.49);
          float inlay=1.-smoothstep(.009,.032,gap);
          flower=base*(1.+.796*inlay+.214*(1.-smoothstep(.035,.203,v)));
          rim*=.571;
        }
        vec3 mosaic=mix(base,base*1.581,clamp(.781*ring+rim,.0,1.));
        color=mix(flower,mosaic,smoothstep(.49,.525,t));
        color*=1.-.291*(1.-smoothstep(.003,.021,abs(t-.506)));
        color*=.799+.257*wash+.128*stones.g;
        height=mix(petals.g,stones.g,smoothstep(.463,.523,t));
        bump=.0081;
        n=mapped(n,gravelUV,maps(19.,gravelUV),.69*fade);
      }
    }else if(kind==5){
      if(edge<.118){
        color=hewn(vec2(edge,uv.y),vec2(.119,.361),0.,vec3(.551,.542,.523),n,height,fade);
      }else{
        color=hewn(uv,vec2(.463,.218),.5,vec3(.511,.505,.489),n,height,fade);
        vec2 q=vec2(.131,.27)*uv;
        color*=.889+.387*tile(118.,q).g;
        n=mapped(n,q,maps(20.,q),.279*fade);
      }
    }else if(kind==6){
      float span=halfWidth-.126;
      vec2 q=uv*1.769;
      vec3 pebbles=tile(117.,q).rgb;
      n=mapped(n,q,maps(19.,q),.693*fade);
      float diamond=abs(1.-abs(2.*fract(uv.y/(2.*span))-1.)-u/span);
      float inner=smoothstep(.011,.049,diamond-.037*pebbles.g);
      float inlay=(1.-smoothstep(.008,.032,abs(u-span+.088)-.021*pebbles.r));
      height=pebbles.g;
      vec3 flint=tile(113.,vec2(1.-abs(fract(uv.y*.716)*2.-1.),.012+.116*abs(1.-2.*fract(uv.x*4.)))).rgb;
      color=mix(pebbles*vec3(.824,.937,1.049),flint,.31)*mix(1.472,.887,inner*(1.-inlay));
      color=mix(color,vec3(.871,.811,.763),.318*(1.-inner));
      bump=.0091;
      if(edge<.117)color=hewn(vec2(edge,uv.y),vec2(.117,.43),0.,vec3(.497,.478,.446),n,height,fade);
    }else if(kind==4){
      vec2 q=uv*.524;
      n=mapped(n,q,maps(18.,q),.641*fade);
      vec3 cobbles=tile(116.,q).rgb;
      height=cobbles.g;
      color=cobbles*vec3(1.01,1.062,1.102);
      bump=.0081;
    }else if(kind>=2){
      float stoneWidth=(halfWidth-.279)/(kind==3?3.:2.);
      if(edge<.279)color=hewn(vec2(edge,uv.y),vec2(.279,1.25),0.,vec3(.632,.601,.527),n,height,fade);
      else color=hewn(uv,vec2(stoneWidth,kind==3?.702:.587),0.,vec3(.703,.677,.608),n,height,fade);
    }else {
      float core=kind==0?.226:.262;
      if(u<core){
        float width=core*2.;
        vec2 q=vec2(uv.x+core,uv.y);
        color=hewn(q,vec2(width),0.,vec3(.589,.575,.537),n,height,fade);
        vec2 st=uv*.536;
        color*=.83+.468*tile(114.,st).g;
        n=mapped(n,st,maps(16.,st),.321*fade);
      }else if(edge<curb||u<core+.046){
        color=hewn(vec2(edge<curb?edge:u-core,uv.y),vec2(edge<curb?curb:.046,.493),0.,
            vec3(.446,.443,.413),n,height,fade);
      }else{
        float span=halfWidth-curb-core-.046;
        vec2 q=vec2(u-core-.046,uv.y)/span;
        vec2 texel=1.-abs(fract(q*.5)*2.-1.);
        vec2 key=vec2(sign(uv.x)*31.4,floor(q.y));
        float pat=cellHash(key+54.479);
        float theta=(pat-.5)*.466;
        vec2 centre=texel-.5;
        float middle=1.-smoothstep(.371,.499,length(centre));
        mat2 rot=mat2(cos(theta),sin(theta),-sin(theta),cos(theta));
        centre=mix(centre,rot*centre*(.964+.106*cellHash(key)),middle);
        texel=centre+.5;
        vec3 flower=tile(113.,texel*.989+.0055).rgb;
        vec3 loose=tile(117.,uv*1.06).rgb;
        if(mod(floor(q.y),3.)==1.){
          vec3 inset=tile(117.,uv*2.742).rgb;
          vec3 flint=tile(113.,vec2(1.-abs(fract(q.y*.5)*2.-1.),.012+.116*abs(1.-2.*fract(q.x*4.)))).rgb;
          vec3 vein=mix(flint,inset*vec3(.759,.856,.934),.426);
          float r=abs(centre.y)+abs(centre.x);
          float diamond=1.-smoothstep(.021,.064,abs(r-.263)+.031*(inset.g-.52));
          float jewel=1.-smoothstep(.09,.115,r+.037*inset.r);
          vec3 stone=vein*vec3(.967,.963,.94)*(.931-.322*diamond+.63*jewel);
          stone+=vec3(.289,.269,.235)*(1.-smoothstep(.022,.055,abs(r-.192)+.013*inset.r));
          flower=mix(flower,stone,1.-smoothstep(.416,.51,max(abs(centre.x),abs(centre.y))));
        }
        float panel=1.-smoothstep(.01,.031,min(texel.y,1.-texel.y));
        float patina=streak(P.xz*.752);
        color=flower*(.749+.248*patina+.127*pat)*vec3(1.11,1.117,1.115);
        color*=1.-.19*panel;
        color*=.837+.416*loose.g;
        height=.876*flower.g+.124*loose.g;
        bump=.0092;
      }
    }
    vec3 moss=tile(45.,P.xz*.315).rgb;
    float age=texture(noiseMap,P.xz*.00136).r;
    color*=.78+.307*age+.171*moss.g;
    float dirt=1.-smoothstep(.002,.157,edge-(1.-moss.g)*.054);
    float rain=smoothstep(.211,.713,streak(P.xz*2.3)+.42*(age-.516));
    color=mix(color,color*vec3(.597,.699,.478),dirt*(.58+.53*rain)*(kind>=7?.289:1.));
    color*=.947+.107*rain;
    occ*=mix(.38,1.,local.a*.12+.88)*(.317+.683*texture(land,(P.xz+vec2(80.))/vec2(2560.,1984.)).g);
    roughness=.675+.203*moss.g;
    reflectivity=.43;
`
