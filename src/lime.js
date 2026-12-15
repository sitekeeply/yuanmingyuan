import {Limewash,KilnBrick} from './surfaces.js'

// U,V measure height above the masonry and distance below the coping.
// They follow every opening and return and are independent of world Y.
export function facing(g,start,base,coping){
  for(let i=start;i<g.count;i++){
    const y=g.p[i*3+1]-g.y
    g.uv[i*3]=y-base
    g.uv[i*3+1]=(typeof coping==='function'?coping(i):coping)-y
    g.uv[i*3+2]=Limewash
  }
}
export function render(g,x,y,z,w,h,d,color,base,cap){
  const first=g.count
  g.box(x,y,z,w,h,d,color,Limewash)
  facing(g,first,base,cap)
}
export function stretcher(g,x,y,z,w,h,d,col,rows){
  const start=g.count
  g.box(x,y,z,w,h,d,col,KilnBrick)
  for(let f=0;f<4;f++){
    const count=Math.max(1,Math.round((f<2?w:d)/.336))
    for(let j=0;j<4;j++){
      const p=(start+4*f+j)*3
      g.uv[p]=j===1||j===2?count:0
      g.uv[p+1]=j<2?rows:0
    }
  }
  for(let i=start+16;i<g.count;i++)g.uv[i*3+2]=1
}

export const plaster=`
  if(id==14||id==174){
    vec2 absoluteUV=face;
    vec2 st=absoluteUV*vec2(.473,.452);
    float oxide=smoothstep(.048,.186,C.r-C.g);
    bool outside=id==174;
    float fromWall=outside?U.x:P.y-1.882;
    float beneath=outside?U.y:3.;
    float exposure=texture(noiseMap,P.xz*.000226).b;
    float age=outside?.294+.364*smoothstep(.294,.723,exposure):.193;
    float drip=fBm(face*vec2(6.63,.65));
    vec3 undercoat=maps(28.,st);
    vec3 lime=maps(oxide>.58?30.:28.,face*vec2(.792,.753)+.13*undercoat.b);
    vec3 salt=maps(29.,st*vec2(.923,1.078)+.056*grain);
    vec3 weather=maps(31.,face*.36);
    vec3 hairline=maps(32.,face*.71+.161*grain);
    float fleck=weather.b;
    float variation=fBm(face*.586);
    float abrasion=clamp(1.69*(.601-salt.b)+2.411*(.332-weather.b),.0,1.);
    float slope=clamp(.53+.82*(grain-.53)+.61*(drip-.5),.046,1.);
    float dirt=smoothstep(.31,.66,.56*(1.-salt.b)+.44*drip);
    float lower=1.-smoothstep(.016,.425,fromWall+.12*(salt.b-.47)+.296*(variation-.52)+.066*(lime.b-.47));
    float contact=1.-smoothstep(-.019,.15,fromWall+.077*(fleck-.54));
    float crown=1.-smoothstep(.17,.709,beneath+.084*(1.-drip));
    float leach=lower*(.175+.741*dirt+.351*contact);
    float wash=clamp(.119+leach+(.246+.474*slope)*crown,.0,1.)*age;
    float scars=smoothstep(.38,.862,.718*abrasion+.271*dirt+.351*lower)*age;
    float fissure=1.-smoothstep(.24,.407,hairline.b);
    vec3 dry=vec3(.983,.988,1.)*(.934+.091*grain+.054*variation+.313*(undercoat.b-.46));
    dry*=1.+.172*(lime.b-.518)+(.092+.131*wash)*(salt.b-.528);
    dry*=1.+.076*age*(fleck-.572)-fissure*fissure*scars*.157;
    float film=pow(max(.0,1.-salt.b),1.96);
    float runoff=smoothstep(.522,.698,drip)*(.22+.79*crown);
    vec3 aged=mix(vec3(.492,.546,.418),vec3(.502,.479,.411),oxide);
    color*=dry;
    color*=1.-.091*age*runoff-.068*age*scars-.157*age*crown;
    color*=mix(vec3(1.),aged,clamp(wash*(.121+.353*film+.095*dirt),.0,1.));
    color*=1.-.268*age*contact;
    vec3 earth=vec3(.716,.68,.593)*(.71+.454*fleck);
    color=mix(color,earth,.296*scars*scars*mix(.227,1.,oxide));
    float scale=.262+.524*wash*age;
    if(d<157.){
      n=mapped(n,st,undercoat,.236*fade);
      n=mapped(n,face*.36,weather,.294*scale*fade);
      n=mapped(n,face*.79,lime,.131*fade);
    }
    vec3 closeup=maps(28.,face*1.719);
    color*=.97+.058*closeup.b;
    height=.54*closeup.b+.37*lime.b+.18*undercoat.b+scars*.22*fleck+.13*salt.b;
    bump=.00113*fade;
    reflectivity=.327;
    roughness=.762+.137*fleck;
    occ*=1.-.069*age*contact-.041*age*crown;
  }else if(id==175||id==176){
    // Grey fired bricks with rubbed edges and very narrow lime joints.
    // U and V are already measured in individual bricks, even on arches.
    bool radial=id==176;
    vec2 p=U.xy,unitStep=fwidth(p);
    if(!radial)p.x+=.5*mod(floor(p.y),2.);
    vec3 inclusions=maps(28.,face*1.116);
    vec3 bloom=maps(29.,face*.576);
    vec2 warped=p+vec2(.031,.046)*(inclusions.rg-.5)+vec2(.008,.019)*(bloom.b-.512);
    vec2 cell=floor(warped),q=fract(warped);
    vec2 rim=min(q,1.-q);
    vec2 scale=radial?vec2(.09,.191):vec2(.336,.087);
    vec2 gap=rim*scale;
    vec2 pixel=max(.00015*vec2(1.),unitStep*scale);
    float joint=(.00163+.00171*(.6-inclusions.b));
    vec2 seams=(1.-smoothstep(vec2(.0),joint+.64*pixel,gap))*(1./(1.+136.*pixel));
    float hair=max(seams.x,seams.y);
    float seed=cellHash(cell+floor(P.xz*.000262));
    float variation=cellHash(cell+83.);
    vec2 uv=face*.672+vec2(seed,variation)*.158;
    float detail=textureGrad(atlas,vec3(uv,43.),dFdx(face)*.672,dFdy(face)*.672).g;
    float base=1.-smoothstep(1.531,2.21,P.y+.17*(bloom.b-.63));
    float earth=1.-smoothstep(.022,.338,bloom.b-.074);
    vec3 brick=C.rgb*vec3(.941,.96,1.037)*(.816+.213*seed+.128*variation);
    brick*=.618+.373*detail+.23*bloom.b+.183*grain+.167*(inclusions.b-.49);
    brick*=mix(vec3(1.),vec3(.551,.644,.463),base*(.16+.624*earth+.17*grain));
    vec3 mortar=mix(vec3(.168,.151,.144),vec3(.624,.59,.521),.46+.18*grain-.24*base);
    color=mix(brick,mortar,hair*.756);
    color*=1.-.371*hair;
    vec2 bevel=(1.-smoothstep(vec2(.0001),.0049+.46*pixel,gap))/(1.+87.*pixel);
    vec2 tilt=(step(vec2(.5),q)*2.-1.)*bevel;
    if(d<129.){
      n=tangentMap(n,dFdx(P),dFdy(P),U.xy,tilt*.653*fade);
      n=mapped(n,face,inclusions,.342*fade);
    }
    float edge=max(bevel.x,bevel.y);
    height=.324*detail+.153*inclusions.b-.284*edge;
    occ*=1.-.159*edge-.138*hair;
    bump=.0026*fade;
    roughness=.681+.216*inclusions.b;
    reflectivity=.415;
  }else
`
