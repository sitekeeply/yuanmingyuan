// Offerings in the west chamber. The two wax tapers have separate
// wicks, a shallow melt pool and streaks of resolidified wax.
import {TAU,PI,sin,cos,random} from './math.js'
import * as S from './surfaces.js'

export function taper(g,side) {
 const rng=random(side===1?17527:246)
 const h=side>0?.549:.568
 const wax=0x9e351f
 const edge=a=>h+.0033*cos(a*3+side)+.0023*sin(a*5-.722)+.0012*cos(a*10)
 if(!g.near){
    g.lathe(0,0,[[.364,.034],[h,.032],[h+.003,0]],wax,S.Coating,17)
    return
 }
 const surface=(angle,t)=>{
    const r=.0319+.00046*sin(angle*19+t*.5)+.0002*cos(11*angle+t*7)
    return [r*cos(angle),.364+(edge(angle)-.364)*t,r*sin(angle)]
 }
 g.patch(42,3,(u,v)=>surface(u*TAU,v),wax,S.Coating,1,1,1,true)
 g.patch(42,6,(u,v)=>{
    const a=TAU*u,r=.032*(1-v)
    return [r*cos(a),edge(a)*(1-v)+(h-.0075)*v+.0042*sin(v*PI*2),r*sin(a)]
 },0xcf6237,S.Coating,1,1,1,true)
 for(let i=0;i<6;i++){
    const a=i*TAU/6+rng()*.263
    const len=.013+.104*rng()**3,R=.0016+.0017*rng()
    const point=t=>{
      const b=a+.036*sin(i+t*8.31)
      return [.0321*cos(b),edge(a)-len*t,.0321*sin(b)]
    }
    g.pipe([point(0),point(.31),point(.72),point(1)],R,0xb04629,8,S.Coating)
    g.orb(...point(1),R*1.318,R*2.334,R*1.318,0xa44831,S.Coating,9,6)
 }
 g.rod([0,h-.009,0],[.001*side,h+.007,.002],.0019,.0013,0x1d1411,7,S.Wood)
 g.patch(19,24,(u,v)=>{
   const a=u*TAU,r=.0081*sin(PI*v)**.691*(1.34-v)
   return [r*cos(a),h+.001+v*.041,r*sin(a)+.002]
 },0xffffff,S.Flame,1,1,1,true)
}

// A small source gives bright, narrow reflections on the brass, while
// the nearby porcelain picks up the broader warm component from the room.
export const taperGlow=`
 if(windowLight.z>=.0&&abs(studio.x-855.687)<.011&&distance(P,vec3(855.687,7.739,653.137))<2.416){
    for(int i=0;i<2;i++){
       vec3 end=vec3(i==0?855.029:856.345,i==0?7.783:7.764,653.156);
       vec3 v=end-P;
       float dd=dot(v,v);
       if(dd>=2.213||P.y<7.165||P.z<652.273)continue;
       vec3 L=v*inversesqrt(max(.00001,dd));
       vec3 H=normalize(L-view);
       float flicker=1.+.024*sin(clock*8.136+float(i)*4.4)+.067*cos(clock*3.27+float(i));
       float rad=.0217*flicker*(1.-smoothstep(.917,2.211,dd))/(.0068+dd);
       vec3 c=vec3(1.,.416,.134)*rad*(1.+.65*night);
       float cosNL=dot(n,L);
       float gloss=pow(max(.0,dot(n,H)),mix(228.,14.,roughness));
       float illumination=max(.0,cosNL)*.935+.116;
       surface+=c*(albedo*illumination*occ+(1.-roughness)*gloss*mix(.938,2.823,metallic));
       if(dd<.032)surface+=vec3(.207,.041,.006)*flicker*exp(-dd*221.);
       // The air immediately surrounding the flame scatters a little
       // light on the way to the lens. Clip to the surface being drawn.
       float range=dot(-view,v);
       vec3 axis=v+view*range;
       if(range>0.)surface+=vec3(.125,.036,.006)*flicker*exp(-53.*length(axis));
    }
 }
 if(id==186){
    float tip=smoothstep(.383,1.,1.-U.y);
    float base=1.-smoothstep(.0,.277,1.-U.y);
    float core=smoothstep(.1,.76,abs(dot(n,view)))*(1.-tip);
    surface=mix(mix(vec3(5.33,1.07,.056),vec3(8.67,4.32,.661),core),vec3(.413,.269,.659),base);
 }
`
