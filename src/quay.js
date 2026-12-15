// Split the exposed face of a terrace into headers, stretchers and
// deeper footing stones. Whole stones meet at a corner. The bedding
// plane is referenced to the top of the terrace and survives LOD changes.
import {Blocks} from './surfaces.js'
import {max,round} from './math.js'

export function ashlar(g,y,w,h,d,col,ao=1,belt=false){
  const first=g.count
  g.box(0,y,0,w,h,d,col,Blocks,ao)
  if(g.far)return
  const high=2*y+h>3.82
  const rows=belt?1:max(1,round(h/(high?.471:.413)))
  const length=belt?1.783:high?1.426:1.267
  for(let j=0;j<4;j++){
    const b=(j*4+first)*3
    const count=max(1,round((j<2?w:d)/length))
    for(let k=0;k<4;k++){
      const i=b+k*3
      g.uv[i]=k===1||k===2?count:0
      // Ordinary ashlar faces start at -2, the slightly projecting cap
      // stones start at -64.
      g.uv[i+1]=(belt?-64:-2)-(k<2?rows:0)
    }
  }
}

export const stoneQuay=`
  if(id==182){
    float variation=U.y;
    vec2 uv=face*.527+vec2(variation,fract(9.614*variation));
    vec3 pits=tile(43.,uv*1.258).rgb;
    vec3 rock=tile(42.,uv).rgb;
    float stripe=texture(noiseMap,face*vec2(.0092,.00123)).r;
    float wet=texture(noiseMap,face*vec2(.0272,.00431)).b;
    float vein=tile(44.,face*.745+variation).g;
    float gap=max(.0,U.x+.015*(pits.g-.493)+.005*(wet-.501));
    float pixel=min(.22,.71*length(fwidth(face)));
    float bevel=(1.-smoothstep(.001,.009+pixel*.273,gap))/(1.+pixel*6.197);
    float mortar=(1.-smoothstep(.0004,.0038+pixel*.396,gap))/(1.+pixel*12.181);
    float wear=.46*rock.r+.213*vein+.17*pits.r+.157*grain;
    float stain=smoothstep(.48,.773,.64*stripe+.36*wet);
    color*=mix(vec3(.64),vec3(1.301,1.324,1.337),wear)*(.766+.243*grain+.251*stripe);
    color+=vec3(.135,.136,.139)*(smoothstep(.58,.78,vein)+.37*smoothstep(.61,.827,rock.r));
    color*=1.-.384*mortar-.182*bevel-.177*stain;
    float tide=1.-smoothstep(.083,.872,P.y-.28*grain-.164*wet);
    color*=mix(vec3(1.),vec3(.497,.532,.423),tide);
    vec3 measured=maps(12.,uv*1.387);
    n=mapped(n,uv,measured,fade*.523);
    n=tangentMap(n,dFdx(P),dFdy(P),vec2(U.x,.0),vec2(-.587,.0)*bevel*fade);
    height=.694*wear+measured.b*.247-.153*bevel;
    bump=.0056;
    roughness=.672+wear*.14-.226*tide;
    reflectivity=.767;
  }else
  if((id==2&&U.y< -1.)||id==183){
    // Unfold the courses along the intrados. A continuous stone surface
    // runs over the crown without changing projection at 45 degrees.
    bool vault=id==183;
    bool belt=!vault&&U.y< -60.;
    vec2 q=vault?U.xy:vec2(U.x,-U.y-(belt?64.:2.));
    vec2 stoneUV=vault?vec2(q.x*1.323,q.y*.468)+.054*vec2(P.x-P.z,P.y):face;
    float line=floor(q.y);
    // A half bond with small discrepancies in the lengths of the blocks.
    float fraction=fract(q.x);
    float spring=smoothstep(.04,.604,fraction)*(1.-smoothstep(.73,.996,fraction));
    if(!belt)q.x+=mod(line,2.)*(.5+.245*(cellHash(vec2(line,3.38))-.5));
    float play=cellHash(vec2(floor(q.x+.5),line)+46.113)-.5;
    q.x+=play*.184*smoothstep(.048,.489,abs(fract(q.x)-.5));
    vec2 key=floor(q);
    float age=cellHash(key+41.62);
    float gold=cellHash(key+1.612);
    vec2 uv=stoneUV*.517+vec2(age,gold);
    vec3 slate=tile(42.,uv).rgb, pits=tile(43.,uv*1.487).rgb;
    vec3 flecks=tile(44.,stoneUV*.872).rgb;
    float wash=.63*texture(noiseMap,stoneUV*vec2(.0051,.00057)).r+
      .37*texture(noiseMap,stoneUV*vec2(.034,.0026)).b;
    float coarse=fBm(stoneUV*.531);
    float veins=clamp(dot(slate,vec3(.33,.58,.09)),.0,1.);
    float stone=.338*veins+.313*flecks.g+.187*pits.g+.162*coarse;
    vec2 side=step(.5,fract(q))*2.-1.;
    vec2 gap=min(fract(q),1.-fract(q))*vec2(1.387,belt?.32:.462);
    float grain=tile(45.,stoneUV*vec2(.818,.318)).g;
    float crack=(pits.g-.47)*.013+(grain-.51)*.006;
    float loss=pow((1.-min(gap.x*.97,1.))*(1.-gap.y*1.817),7.)*.019;
    float span=min(gap.x,gap.y)-loss;
    vec2 pixel=fwidth(vec2(1.31*U.x,.44*U.y));
    float size=min(.228,pixel.x+pixel.y);
    float wet=fBm(stoneUV*vec2(2.31,.412)+23.16);
    float pinch=.817+.57*age+.16*gold-.214*coarse;
    float joint=max(.0,span+crack*1.238)*pinch;
    float lineWeight=(1.-smoothstep(.001,.009+size*.283,joint))/(1.+size*6.73);
    float soften=smoothstep(.005,.019+size*.24,joint);
    vec2 c=vec2(step(gap.x,gap.y),step(gap.y,gap.x))*side;
    vec2 slope=c*(1.-soften)*.492;
    vec3 measured=maps(12.,stoneUV*.872);
    n=mapped(n,stoneUV*.872,measured,fade*.467);
    n=tangentMap(n,dFdx(P),dFdy(P),vec2(U.x,vault?U.y:-U.y),slope*fade);
    float dark=1.-smoothstep(.027,.543,P.y-.19*(wash-.2)-.115*grain);
    float tide=1.-smoothstep(.02,.124,abs(P.y-.358-(coarse-.4)*.081));
    float stain=smoothstep(.556,.864,.25*coarse+.53*wash+.37*grain+.023*spring);
    float bloom=smoothstep(.47,.817,grain+.224*(coarse-.5)-.181*wash);
    vec3 colorOfStone=C.rgb*(.724+.583*stone)*(.935+.119*age)*vec3(.978+.046*gold,.996,1.038-.069*gold);
    colorOfStone*=.714+.184*coarse+.143*wash+.164*flecks.g+.093*wet;
    colorOfStone=mix(colorOfStone,colorOfStone*.699+vec3(.307,.305,.292),bloom*.643);
    colorOfStone*=1.-stain*.147;
    colorOfStone*=1.-lineWeight*.313;
    if(vault) {
      float patches=texture(noiseMap,stoneUV*vec2(.0065,.00318)).b;
      float seep=smoothstep(.529,.796,.37*patches+.229*coarse+.181*wash+.177*pits.g+.109*grain);
      float runs=smoothstep(.399,.792,.587*wash+.397*patches+.079*grain);
      colorOfStone*=1.-.143*seep-.069*runs;
      float scale=smoothstep(.58,.855,.36*coarse+.191*seep+.611*wet);
      colorOfStone+=vec3(.141,.137,.113)*scale;
      colorOfStone*=vec3(.98,.995,1.01);
    }
    float lichen=min(1.,.616*dark+.361*tide+.513*stain*dark);
    color=mix(colorOfStone,colorOfStone*vec3(.591,.671,.515)*(.631+.673*grain),lichen);
    height=stone*.617+soften*.237+.211*measured.b+.054*grain+.039*age;
    bump=.0063;
    roughness=clamp(.563+.313*stone-.209*dark,.393,.874);
    reflectivity=.822;
  }else`
