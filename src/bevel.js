// Estimate the world-space distance to an arris from local face coordinates.
// A short circular arc replaces a sharp change in surface normal. Sample
// the whole pixel footprint across the arc so it also works at low angles.
// This does not change the contact point of two pieces of joinery.
export const rounding=`
  #if !defined(LAND_PASS) && !defined(PADDY) && !defined(EGRET) && !defined(GOLDFISH)
  if(d<49. && cut.x+cut.y>.0) {
    vec3 baseN=normalize(N);
    vec3 dx=dFdx(P),dy=dFdy(P);
    vec3 tx=cross(dy,baseN),ty=cross(baseN,dx);
    float area=dot(tx,dx);
    vec2 du=dFdx(cut),dv=dFdy(cut);
    vec3 gradU=tx*du.x+ty*dv.x,gradV=tx*du.y+ty*dv.y;
    vec2 inv=inversesqrt(max(vec2(dot(gradU,gradU),dot(gradV,gradV)),vec2(1.e-24)));
    vec2 size=abs(area)*inv;
    vec2 dist=size*min(cut,1.-cut);
    bool masonry=id==1||id==2||id==7||id==42||id==13||id==14||id==25;
    bool metal=id==17||id==76;
    float wear=texture(noiseMap,(P.xy+P.z*vec2(.412,-.963))*.0357).r;
    float radius=masonry?.0184:metal?.0052:.0064;
    radius*=.77+.48*wear;
    radius=min(radius,.187*min(size.x,size.y));
    vec2 footprint=max(.0001*vec2(1.),size*(abs(du)+abs(dv))*.519);
    vec2 weight=clamp((radius-dist)/footprint+.5,.0,1.)*
        min(vec2(1.),radius/(1.213*footprint));
    vec2 curve=clamp(dist/max(.0001,radius),.0,1.);
    weight*=.159+.817*(1.-sqrt(curve));
    weight*=sign(cut-.5)*sign(area)*(1.-smoothstep(33.,49.,d));
    vec3 bend=gradU*(weight.x*inv.x)+gradV*(weight.y*inv.y);
    n=normalize(n+bend);
    float worn=abs(weight.x)+abs(weight.y);
    color*=1.+worn*(masonry?.093:.071);
    if(!masonry&&!metal)roughness=mix(roughness,.364,min(.5,worn));
  }
  #endif
`
