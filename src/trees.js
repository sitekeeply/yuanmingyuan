import {fixedTexture} from './resident.js'
import {needleAtlas} from './needles.js'
import {grownTree} from './arbor.js'
import {families} from './scaffold.js'
import {cambium,cambiumCode} from './bark.js'
import {distantCrowns} from './treeline.js'
import {brush} from './brush.js'
import {groundPlanting} from './understory.js'
import {bambooStand} from './bamboo.js'
import {trimmed} from './topiary.js'
import {willowGeometry} from './willow.js'
import { places } from './places.js'
import * as T from 'three'
import { PI, TAU, sin, cos, unit, hypot, abs, min, max, floor, clamp, random, n2, tint } from './math.js'
import { Draft } from './mesh.js'
import {sprays} from './sprays.js'
import { palette, shadowCode } from './light.js'

const species = ['elm', 'willow', 'pine', 'blossom', 'cypress', 'shrub', 'maple', 'bamboo']
function groveBamboo(close=false) {
  const g=new Draft()
  const spread=random(7441+7*38017)
  function plume(x,y,z,h,w,a,bend,twist,light,layer,down=false){
    // u follows the branches at right angles to the central vein. The
    // leaf clump arches open and the two lateral parts hang a little lower.
    const ca=cos(a),sa=sin(a),s=sin(bend),c=cos(bend)
    const col=tint(0x76864d,light)
    const pattern=spread()>.5,sign=pattern?1:-1
    const n=close?2:1,m=close?(down?4:2):1
    const idx=g.count
    const axis=spread()-.5
    for(let j=0;j<=m;j++){
      const v=j/m
      const curl=sin(PI*v)*h
      const dt=twist*(.61+.77*v)
      const l=cos(dt),k=sin(dt)
      const b=down?.036:.135
      for(let i=0;i<=n;i++){
        const u=i/n,side=(u-.5)*w
        const dx=side*l+curl*axis*.422
        const droop=side*k+curl*b-(close?.297:0)*side*side/w
        const dy=h*v*c+droop*s
        const dz=h*v*s-droop*c
        const X=x+dz*ca-dx*sa,Y=y+dy,Z=z+dz*sa+dx*ca
        const normal=unit(.158*X+.557*(X-x)+.145*ca,
          .347+.133*(Y-6.45)+.444*(Y-y)+.24*(v-.5),
          .158*Z+.557*(Z-z)+.145*sa)
        const ao=clamp(.392+.043*Y+.052*hypot(x,z)+.107*v,.32,1.)
        g.v(X,Y,Z,...normal,col,8+layer,.5+(u-.5)*sign,down?v:1-v,ao)
        const a=idx+j*(n+1)+i
        if(i&&j)g.quad(a-n-2,a-n-1,a,a-1)
      }
    }
  }
  bambooStand(g,close,plume)
  return g.geometry()
}

const foliageVertex = `
attribute vec4 pigment;
attribute vec3 skin;
uniform float clock,baking;
varying vec3 P,N,U;
varying vec4 C;
void main(){
  vec4 p=vec4(position,1.);
  vec3 n=normal;
  C=pigment;U=skin;
  #ifdef USE_INSTANCING
    p=instanceMatrix*p;
    n=normalize(mat3(instanceMatrix)*normal);
    #ifdef USE_INSTANCING_COLOR
      C.rgb*=vec3(instanceColor.rg,instanceColor.b<0.?instanceColor.r:instanceColor.b);
      if(instanceColor.b<0.&&skin.z<-.5&&position.y<1.103){
        // The roots in a raised bed turn downward into the soil before
        // reaching the masonry. Limit the displacement to the root flare.
        float r=-instanceColor.b;
        vec2 d=p.xz-instanceMatrix[3].xz;
        float radius=length(d);
        float t=clamp((radius/r-.359)/.555,0.,1.);
        float low=1.-smoothstep(.58,1.103,position.y);
        float depth=.614*low;
        p.y-=depth*t*t*(3.-2.*t);
        n.xz+=n.y*depth*6.*t*(1.-t)*d/(r*.555*max(radius,.001));
        n=normalize(n);
      }
    #endif
    if(skin.z>17.5){
      vec3 scale=vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz));
      n=normalize(mat3(instanceMatrix)*(normal/(scale*scale)));
      if(skin.z>30.5) {
        float sway=.0127*position.y*(.67+.39*sin(p.x*.173+p.z*.092+clock*.79));
        float twig=1.-skin.y;
        p.x+=sway*(.117*sin(p.z*1.44+clock*1.46)+.063*sin(2.77*clock+p.x*.88));
        p.z+=sway*.066*cos(p.y*.61+p.z+clock*2.);
        p.y+=sway*.089*cos(p.z*.42+p.x*.47+clock*2.16)+.0046*twig*sin(2.91*clock+p.x*5.41+p.z*.63);
      }else if(skin.z>26.5){
        float bend=.00056*position.y*position.y;
        p.xz+=bend*vec2(sin(.534*p.x+.661*p.z+clock*1.261),.677*cos(.373*p.x+.473*p.z+.978*clock));
      }else if(skin.z>20.5){
        float lean=.0018*position.y*position.y;
        p.xz+=lean*vec2(sin(.716*p.z+.369*p.x+1.418*clock),cos(.542*p.x+1.282*clock));
      }else if(skin.z>18.5)p.xz+=.0032*skin.y*vec2(sin(12.71*p.z+.691*p.x+2.97*clock),cos(p.z*1.897+2.519*clock));
    }
    else if(skin.z>15.5){
      float sway=skin.y*skin.y*(.61+.47*sin(p.z*.862+p.x*.547+clock*.917));
      p.xz+=sway*vec2(.129*sin(p.z*.62+clock*1.381),.112*cos(p.x*.691+clock*.833));
      p.y+=sway*.034*cos(p.z*.62+clock*1.36);
    }else if(skin.z>.5){
      float w=skin.z==4.||skin.z==11.?(.718*skin.y):
        skin.z>7.?.025+.157*(1.-skin.y):.101;
      w*=.653+.543*sin(p.x*.173+p.z*.092+clock*.79);
      p.y+=w*.074*cos(p.z*.42+p.x*.47+clock*2.16);
      p.x+=w*(.108*sin(p.z*1.44+clock*1.46)+.061*sin(2.77*clock+p.x*.88));
      p.z+=w*.061*cos(p.y*.61+p.z+clock*2.);
    }
  #endif
  N=n;P=p.xyz;
  gl_Position=projectionMatrix*viewMatrix*p;
}`
const coverage = `
uniform highp sampler2DArray sprigs;
uniform highp sampler2DArray needles;
uniform highp sampler2DArray atlas,facets;
float edgeCoverage=1.;
varying vec3 P,N,U;
varying vec4 C;
${cambiumCode}
vec3 tissue(){
  vec3 rgb=C.rgb;
  if(U.z<-.5)return barkTint(normalize(N));
  if(U.z>44.5){
    vec4 m=texture(needles,vec3(U.xy,U.z-45.));
    if(m.a<.086)discard;
    edgeCoverage=smoothstep(.043,.468,m.a);
    vec3 needle=m.rgb/max(.128,m.a);
    float avg=dot(needle,vec3(.206,.704,.09));
    rgb*=mix(needle,vec3(avg),.451)*vec3(1.973,2.096,2.714);
  }else if(U.z>30.5) {
    float s=U.z-31.;
    vec2 cut=(vec2(mod(s,4.),floor(s*.25))+.003+.994*U.xy)*vec2(.25,.2);
    vec4 leaf=texture(individual,cut);
    if(leaf.a<.16)discard;
    edgeCoverage=smoothstep(.141,.615,leaf.a);
    float lum=dot(leaf.rgb,vec3(.316,.581,.103));
    vec3 leafRGB=mix(leaf.rgb,vec3(lum),.458)*vec3(.931,1.036,1.216);
    rgb*=leafRGB*(s>11.5?2.462:1.816);
  }else if(U.z>27.5){
    float rib=exp(-abs(U.x-.5)*20.);
    float streak=.024*sin(38.*U.x+U.y*7.);
    rgb*=.878+.271*rib+streak+.173*U.y;
  }else if(U.z>26.5){
    vec3 fibres=texture(atlas,vec3(U.xy*vec2(2.,.862),46.)).rgb;
    rgb*=vec3(.948,.998,.989)*(.726+.553*fibres);
  }else if(U.z>20.5){
    // KHR_texture_transform of the tiled bark on tree_small_02.
    vec2 uv=U.xy;
    if(abs(U.z-25.)<.5)uv=uv*vec2(3.,.6)+vec2(0.,.4);
    vec4 sampleLeaf=textureGrad(sprigs,vec3(fract(uv.x),uv.y,U.z-4.),dFdx(uv),dFdy(uv));
    if(sampleLeaf.a<.309)discard;
    edgeCoverage=smoothstep(.306,.671,sampleLeaf.a);
    vec3 dye=sampleLeaf.rgb/max(.281,sampleLeaf.a);
    float L=dot(dye,vec3(.24,.63,.13));
    vec3 leaf=U.z>23.5?vec3(.798,1.075,.729):
      U.z>22.5 ? vec3(.818,.963,.774):
      U.z>21.5?vec3(.806,1.,.913):vec3(.799,.937,.888);
    if(U.z>=24.5)rgb*=dye*vec3(.831,.795,.733);
    else rgb*=mix(dye,vec3(L),.24)*leaf;
  }else if(U.z>19.5){
    vec4 sampleLeaf=texture(sprigs,vec3(U.xy,16.));
    if(sampleLeaf.a<.193)discard;
    edgeCoverage=smoothstep(.137,.672,sampleLeaf.a);
    rgb*=mix(vec3(sampleLeaf.g),sampleLeaf.rgb,.694)*vec3(2.78,2.37,2.501)/max(.173,sampleLeaf.a);
  }else if(U.z>18.5){
    float rib=exp(-30.*abs(U.x-.5));
    rgb*=.856+.194*rib+.171*U.y;
  }else if(U.z>17.5){
    vec2 uv=1.-abs(fract(U.xy*.5)*2.-1.);
    vec3 conifer=texture(sprigs,vec3(uv,15.)).rgb;
    float value=dot(conifer,vec3(.241,.675,.084));
    rgb*=vec3(.131+value*1.945,.196+value*2.288,.147+value*1.683);
  }else if(U.z>15.5){
    if(U.z<16.5)rgb*=.886+.217*exp(-17.*abs(U.x-.5));
  }else if(U.z>.5){
    vec4 t=texture(sprigs,vec3(U.xy,U.z-1.));
    float thresh=U.z==4.?.071:U.z==10.?.132:.205;
    if(t.a<thresh)discard;
    edgeCoverage=U.z==4.?smoothstep(.026,.389,t.a):smoothstep(.106,.641,t.a);
    vec3 albedo=t.rgb/max(t.a,.108);
    if(U.z>=7.5){
      float l=dot(albedo,vec3(.251,.646,.103));
      if(U.z==9.)rgb*=mix(albedo,vec3(l),.103)*vec3(1.166,1.255,1.242);
      else if(U.z==15.)rgb*=vec3(.272+.562*l,.165+.684*l,.087+.461*l)*2.095;
      else{
        float bright=U.z==10.?2.823:U.z==14.?2.083:U.z==13.?1.981:1.685;
        vec3 green=mix(albedo,vec3(l),.428);
        rgb*=green*vec3(.949,1.029,1.307)*bright;
      }
    }
    else if(U.z==2.)rgb*=albedo*vec3(1.33,1.21,1.379);
    else rgb*=albedo*(U.z==3.||U.z==7.?2.229:2.035);
    rgb=mix(rgb,vec3(dot(rgb,vec3(.36,.53,.11))),.082);
  }else rgb*=texture(atlas,vec3(U.xy,5.)).rgb*2.307;
  return rgb;
}`
const foliageFragment =
  palette +
  shadowCode +
  coverage +
  `
uniform float mirror,baking;
void main(){
  if(mirror>.5&&P.y<0.)discard;
  vec3 color=tissue();
  vec3 n=normalize(N);
  if(baking>.5){
    float light=.81+.26*dot(normalize(vec3(-.733,.93,.36)),n);
    gl_FragColor=vec4(color*light*C.a,1.);return;
  }
  vec3 ray=P-cameraPosition;float d=length(ray);ray/=max(d,.001);
  bool canopy=U.z>.5;
  float a=dot(n,sunDir);
  float trunkAO=1.;
  if(U.z<-.5){
    n=fibres(n,trunkAO);
    a=dot(n,sunDir);
  }else if(!canopy) {
    vec2 groove=texture(facets,vec3(U.xy,4.)).rg-.5;
    vec3 tangent=normalize(cross(n,vec3(.014,1.,.0)));
    n=normalize(n+.931*(groove.x*tangent+groove.y*cross(tangent,n)));
    a=dot(n,sunDir);
  }
  float toward=clamp(dot(ray,sunDir),0.,1.);
  vec3 transmission=canopy?vec3(.762,.897,.438)*(.135+.996*pow(toward,3.41)):vec3(0.);
  float shade=sunlight(P,n);
  float l=canopy?max(.0,.235+.689*a):max(.0,a);
  float r=texture(noiseMap,P.xz*.00145+P.y*.00081).g;
  float windShadow=texture(noiseMap,P.zx*.00421).b;
  float intensity=canopy?(.751+.202*r+.293*windShadow):1.;
  vec3 lit=ambientRGB*(.812+.356*n.y)+sunRGB*(l+transmission)*(.122+.893*shade);
  float ao=canopy?.306+.697*C.a:C.a;
  vec3 rgb=color*sqrt(lit)*ao*intensity;
  if(U.z<-.5){
    float grass=.059+.086*max(.0,-n.y);
    vec3 earth=vec3(1.,.905,.77)*grass*(1.-.857*night);
    rgb=color*sqrt(ambientRGB*(.93+.256*n.y)+earth+sunRGB*l*shade)*mix(ao,1.,.46*shade)*trunkAO;
    rgb+=vec3(.029,.025,.019)*shade*pow(max(0.,dot(normalize(sunDir-ray),n)),9.)*(1.-night);
  }
  if(U.z==9.){
    vec3 rose=vec3(1.,.824,.766);
    float open=pow(max(0.,dot(ray,sunDir)),2.);
    float transmission=.184+.811*open+.383*abs(a);
    vec3 shadeColour=ambientRGB*(1.448+.17*n.y);
    rgb=color*sqrt(shadeColour+sunRGB*(.373+.664*shade)*transmission)*mix(ao,1.,.276);
    rgb=mix(rgb,rose*rgb,.24);
  }
  if(U.z>15.5 && U.z<16.5){
    vec3 trans=vec3(.704,.762,.206)*(1.-night)*(.129+.626*pow(toward,2.5));
    rgb=color*sqrt(ambientRGB*.836+sunRGB*shade*(abs(a)*.77+.184)+trans*(.224+.776*shade))*ao;
  }
  if((U.z>20.5 && U.z<24.5)||U.z>27.5){
    float side=abs(dot(n,sunDir));
    float back=pow(max(0.,dot(ray,sunDir)),2.);
    float bounce=.224+.663*side;
    rgb=color*sqrt(ambientRGB*(.958+.159*n.y)+sunRGB*shade*(bounce+
            vec3(.637,.747,.291)*(.087+back*.593)))*ao;
    rgb+=vec3(.033,.038,.032)*pow(max(.0,abs(dot(normalize(sunDir-ray),n))),21.)*shade*(1.-night);
  }
  rgb+=vec3(.044,.058,.032)*pow(max(.0,dot(normalize(sunDir-ray),n)),12.)*shade*(1.-night);
  gl_FragColor=vec4(grade(air(rgb,ray,d)),mirror>.5?1.:edgeCoverage);
}`
function forestPositions(w) {
  const land = w.terrain
  let all = []
  // Preserve a clear central view at each point of arrival without cutting
  // rectangular holes in the canopy or clearing the water's edge wholesale.
  const corridors = places.map(({ eye }) => {
    let [x, y, z, a, b, c] = eye,
      A = a - x,
      B = c - z
    return { x, y, z, A, B, H: b - y, L: A * A + B * B }
  })
  function obscures(x, y, z, h) {
    for (let i = 0; i < corridors.length; i++) {
      let q = corridors[i],
        u = x - q.x,
        v = z - q.z
      if (abs(u) > abs(q.A) + 15 || abs(v) > abs(q.B) + 15) continue
      let t = clamp((u * q.A + v * q.B) / q.L)
      if (y + h * 1.197 < q.y + t * q.H - 1.023 || y > q.y + t * q.H + 1.16) continue
      if ((u - q.A * t) ** 2 + (v - q.B * t) ** 2 < (2.337 + 0.247 * h + 2.467 * t) ** 2) return true
    }
    return false
  }
  // The centre of a planted grove can be on dry ground while some
  // outlying trees miss the bank. Re-site those roots on the closest
  // clear slope, preserving the seed used for the surrounding forest.
  function bank(x,z,seed){
    for(let j=0;j<987;j++){
      const a=seed+j*2.39996,d=.637*Math.sqrt(j+1)
      const X=x+cos(a)*d,Z=z+sin(a)*d
      const y=land.height(X,Z)
      if(y<.674||!land.open(X,Z)||land.distance(X,Z)<1.73||w.solid(X,Z,y,1.14))continue
      if(obscures(X,y,Z,6))continue
      return [X,y,Z]
    }
    return null
  }
  const insert = (x, z, y, k, size, planted, pit=0) => {
    const scale = size / 10,
      rng=random((Math.floor(x*18471)^Math.imul(Math.floor(z*237117),15781)^k)>>>0),
      sy = k === 5 ? 0.732 : 0.912 + 0.141 * n2(x * 0.151, z * 0.167)
    let t = 0.819 + rng() * 0.311,
      u = rng() * 0.128 - 0.057,
      rot = rng() * TAU
    if(y<.467&&x>0&&x<2400&&z>0&&z<1810){
      if(!planted)return
      const root=bank(x,z,rot)
      if(!root)return
      ;[x,y,z]=root
    }
    if (!planted && y > -0.54 && obscures(x, y, z, size)) return
    all.push({ x, z, y: y - 0.19, k, size: scale, sy: scale * sy, rot, t: t + u, g: t - u * 0.49, planted, pit })
    if (x < 0 || z < 0 || x > 2402 || z > 1804) return
    land.shade(x, z, max(1.79, size * 0.53), k === 5 ? 0.551 : 0.68)
    if (size > 4 && k !== 5) w.blocks.push({ x, z, w: 0.57, d: 0.57, y, h: size * 0.55, c: 1, s: 0 })
  }
  for (let { x, z, kind, size, y, pit } of w.plants)
    insert(x, z, y ?? land.height(x, z), species.indexOf(kind), size, true, pit)
  for (let i = 0; i < 75500; i++) {
    // Keep candidate positions and species stable when planting a new
    // courtyard or moving an unrelated path elsewhere in the garden.
    const rng=random(Math.imul(i+709,0x83ce25)^Math.imul(i+29,0x91e3457))
    const x = rng() * 2548 - 74,
      z = rng() * 1955 - 73
    if (!land.open(x, z)) continue
    const water = land.distance(x, z)
    const grove = n2(x * 0.021, z * 0.021),
      group = n2(x * 0.0084, z * 0.0084)
    const bank = water < 6.9,
      shrub = i > 46130
    if (grove < 0.311 && !(bank || x < 0 || z < 2 || x > 2351)) continue
    if (x > 1337 && x < 1560 && z > 139 && z < 269 && !shrub) continue
    if (x > 975 && x < 1570 && z > 936 && z < 1090 && group < 0.31) continue
    let k = shrub ? 5 : bank && rng() < 0.676 ? 1 : group > 0.72 ? 2 : group < 0.243 && rng() > 0.23 ? 4 : 0
    if (!shrub && grove > 0.703 && rng() < 0.35) k = 3
    if (!shrub && grove > 0.433 && grove < 0.77 && rng() < 0.042) k = 6
    if (!shrub && x > 339 && x < 548 && z > 580 && z < 786 && rng() < 0.47) k = 3
    if (!shrub && group > 0.88 && rng() < 0.88) k = 7
    let h = shrub ? 1.75 + rng() * 3.14 : k === 3 ? 5.74 + rng() * 3.61 : 6.08 + grove * 6.83 + rng() * 4.81
    if (k === 4) h *= 1.18
    insert(x, z, land.height(x, z), k, h, false)
  }
  for (let i = 0; i < 40000; i++) {
    const rng=random((i+5433)*331475)
    const a = i * 2.4,
      d = 0.3 + rng() * 0.944
    let x = 1200 + cos(a) * d * 1940,
      z = 868 + sin(a) * d * 1620
    if (x > -68 && x < 2472 && z > -66 && z < 1891) continue
    const d1 = max(-x - 71, x - 2470, -z - 66, z - 1891)
    if (d1 > 625 || n2(x * 0.013, z * 0.013) < 0.335 + 0.263 * clamp(d1 / 756)) continue
    insert(x, z, -2.45, rng() < 0.8 ? 0 : 2, 9 + rng() * 14, false)
  }
  // Low growth belongs to the folds of the ground. A band of shrubs is
  // broken at slopes, paths and rock faces instead of filling whole beds.
  for(const {x,z,w:dx,d:dz} of w.hills){
    const count=Math.min(67,Math.floor(11+dx*dz*.031))
    const seeds=random(floor(x*4987+z*71))
    for(let i=0;i<count;i++){
      const phi=i*2.39996
      const dist=(i+.5)/count
      const X=x+dx*cos(phi)*dist**.617,Z=z+dz*sin(phi)*dist**.617
      if(!land.open(X,Z))continue
      const base=land.height(X,Z)
      if(base<2.08||land.distance(X,Z)<1.8)continue
      const group=n2(X*.147,Z*.147)
      const thicket=group>.493
      if(!thicket&&seeds()<.612)continue
      const tall=i===0||seeds()>.818
      const shape=tall?(group>.62?2:group<.437?4:0):5
      const h=tall?6.28+4.59*seeds():1.52+3.3*seeds()
      insert(X,Z,base,shape,h,false)
      if(!thicket||tall)continue
      for(let j=0;j<2;j++){
        const u=X+2.43*(seeds()-.432),v=Z+3.51*(seeds()-.504)
        if(land.open(u,v))insert(u,v,land.height(u,v),5,h*(.286+.571*seeds()),false)
      }
    }
  }
  // Low accents at the apricot grove and at the edges of the rice fields.
  const courts=[
    [1515.613,1506.6,'willow',8.976],[1516.73,1503.4,'shrub',2.517],
    [1515.7,1518.201,'shrub',1.972],[1516.41,1519.37,'shrub',2.73],
    [1515.89,1533.294,'willow',12.261],[1516.4,1529.84,'shrub',2.272],
    [1516.374,1538.06,'shrub',3.817],[1516.26,1498.531,'shrub',2.436],
    [1515.733,1490.34,'willow',10.227],[1515.75,1479.92,'shrub',3.117],
    [1520.53,1504.667,'elm',14.318],[1524.67,1522.631,'pine',12.317],
    [1521.243,1518.84,'bamboo',6.973],[1523.98,1510.212,'bamboo',6.243],
    [1520.1,1494.129,'pine',11.79],[1523.21,1506.614,'shrub',2.28],
    [739.013,944.22,'pine',10.773],[736.54,943.961,'elm',9.61],
    [744.266,942.654,'bamboo',6.673],[743.47,941.720,'bamboo',7.479],
    [745.412,941.836,'bamboo',6.053],[742.377,942.644,'shrub',2.736],
    [741.151,944.014,'shrub',2.394],[744.636,944.151,'shrub',1.376],
    [745.396,944.584,'shrub',1.146],[746.589,943.456,'shrub',1.043],
    [736.492,938.152,'shrub',3.681],[741.153,941.915,'shrub',2.926],
    [768.441,937.667,'pine',12.364],[771.44,942.351,'elm',12.979],
    [768.544,941.486,'shrub',3.676],[770.214,943.216,'shrub',2.349],
    [765.145,944.133,'shrub',1.626],[766.04,942.799,'shrub',1.793],
    [767.444,942.956,'shrub',2.161],[764.63,943.313,'shrub',1.256],
    [741.283,961.821,'elm',13.36],[739.212,963.661,'shrub',3.87],
    [768.675,959.047,'pine',12.713],[770.17,960.167,'shrub',2.973],
    [740.877,960.151,'shrub',2.753],[741.775,961.426,'shrub',1.684],
    [741.328,958.68,'shrub',1.689],[738.93,958.031,'shrub',.986],
    [767.469,962.791,'shrub',2.452],[765.712,963.398,'shrub',1.116],
    [1519.173,22.617,'pine',21.49],
    [1558.164,129.889,'elm',15.624],[1554.134,123.371,'pine',15.348],
    [1564.812,120.621,'elm',16.478],[1555.219,134.344,'pine',18.651],
    [1561.892,136.492,'shrub',3.624],[1558.206,146.937,'pine',12.421],
    [1556.053,153.139,'willow',9.419],[1557.312,155.904,'shrub',3.55],
    [1558.441,159.146,'shrub',3.21],[1559.696,137.582,'bamboo',7.082],
    [1558.211,140.842,'bamboo',8.216],[1557.973,142.378,'bamboo',7.781],
    [1534.832,122.931,'willow',13.3],[1531.767,120.51,'elm',14.96],
    [1538.51,128.133,'elm',11.662],[1541.199,118.418,'pine',14.317],
    [1539.513,139.067,'willow',11.27],[1540.371,138.427,'shrub',2.97],
    [1532.218,126.023,'shrub',3.142],[1534.09,125.88,'shrub',2.841],
    [1395.184,106.15,'elm',15.36],
    [436.2,687.7,'blossom',6.87],[432.63,683.274,'blossom',7.26],
    [414.62,684.71,'willow',8.89],[410.39,687.95,'elm',10.16],
    [422.91,687.96,'blossom',5.86],[419.81,686.63,'blossom',4.33],
    [423.11,689.8,'shrub',2.161],[424.62,688.77,'shrub',1.221],
    [437.41,689.48,'shrub',2.13],[440.627,681.41,'bamboo',6.322],
    [443.32,679.44,'bamboo',7.251],[450.41,680.15,'blossom',7.641],
    [452.41,680.419,'shrub',2.665],[459.105,696.11,'shrub',2.63],
    [460.96,690.14,'pine',8.585],[454.62,698.213,'shrub',1.842],
    [453.631,697.528,'shrub',.947],[461.97,692.14,'shrub',1.654],
    [519.27,110.91,'blossom',6.912],[517.72,109.32,'shrub',3.188],
    [518.92,112.156,'shrub',1.824],[520.023,111.284,'shrub',1.423],
    [539.551,108.56,'shrub',1.464],[539.97,109.59,'shrub',2.313],
    [541.21,108.64,'pine',7.629],[542.38,111.62,'shrub',2.164],
    [541.66,113.73,'shrub',1.341],[538.48,99.926,'bamboo',4.998],
    [521.48,101.349,'bamboo',5.998],[520.811,100.29,'bamboo',6.261],
    [1776.728,166.295,'elm',15.317],[1772.284,163.24,'pine',13.91],
    [1774.424,157.445,'elm',13.527],[1778.381,153.192,'elm',14.667],
    [1781.272,149.511,'pine',17.957],[1784.063,144.327,'elm',12.637],
    [1772.147,152.682,'pine',12.621],[1771.863,170.245,'elm',12.71],
    [1775.682,169.534,'shrub',2.617],[1773.837,168.16,'shrub',2.98],
    [1776.163,163.343,'shrub',3.891],[1776.51,161.112,'shrub',1.917],
    [1777.579,158.817,'shrub',2.125],[1779.62,157.028,'shrub',1.923],
    [1773.428,173.247,'shrub',3.429],[1775.314,174.156,'shrub',2.269],
    [1775.19,154.552,'bamboo',6.651],[1776.61,156.187,'bamboo',6.732],
    [1813.649,162.227,'elm',13.738],[1817.046,157.26,'pine',14.873],
    [1819.947,167.66,'elm',13.527],[1812.88,153.728,'pine',16.451],
    [1808.43,151.968,'elm',13.81],[1809.798,146.772,'pine',13.948],
    [1814.243,150.913,'elm',11.82],[1811.295,157.647,'shrub',3.25],
    [1812.364,159.131,'shrub',3.792],[1812.196,161.323,'shrub',2.31],
    [1814.318,159.391,'shrub',1.28],[1818.338,169.176,'shrub',3.38],
    [1816.38,169.17,'shrub',1.95],[1812.293,164.873,'shrub',2.779],
    [1815.967,165.721,'shrub',2.478],[1815.461,163.465,'bamboo',6.727],
    [1814.861,164.344,'bamboo',6.327],[1816.325,162.833,'bamboo',6.983],
    [1816.441,174.614,'pine',10.39],[1813.529,173.41,'shrub',1.39],
    [1815.967,174.472,'shrub',3.201],[1822.756,162.538,'elm',15.91]
  ]
  for(const [x,z,kind,h] of courts)insert(x,z,land.height(x,z),species.indexOf(kind),h,true)
  for(const [x,z,kind,h] of w.orchard||[])insert(x,z,land.height(x,z),species.indexOf(kind),h,true)
  const rootY=land.height(1429.35,281.44)
  all.push({x:1429.35,z:281.44,y:rootY,k:8,size:1,sy:1,rot:0,t:1,g:1,planted:true})
  land.shade(1429.35,281.44,5.45,.766)
  w.blocks.push({x:1429.48,z:281.27,w:1.2,d:1.294,y:rootY-.54,h:3.161,c:1,s:0})
  w.foliage = all
  return all
}

export function forest(renderer, w, light, mobile, botany,shoots,stand,cambiumImage) {
  const items = forestPositions(w)
  const records=species.map((_,k)=>k===5?brush():k===7?[[groveBamboo(),groveBamboo(true)]]:
    families[k].map(i=>[grownTree(i,k,false),grownTree(i,k,true)]))
  const models=records.flat().map(([g])=>g)
  const ids=records.map(list=>list.map(([g])=>models.indexOf(g)))
  const individual=fixedTexture(new T.Texture(botany))
  individual.flipY=false
  individual.anisotropy=4
  individual.needsUpdate=true
  const uniforms = {
    ...light.uniforms,
    timber:{value:cambium(cambiumImage)},needles:{value:needleAtlas()},individual:{value:individual},
    sprigs: { value: sprays(botany,shoots,stand) },
    baking: { value: 0 },

  }
  const material = (vertexShader, fragmentShader) =>
    new T.ShaderMaterial({ uniforms, vertexShader, fragmentShader, side: T.DoubleSide })
  let nearMat = material(foliageVertex, foliageFragment)
  nearMat.alphaToCoverage=true
  let nearDepth = material(foliageVertex, coverage + 'void main(){vec3 a=tissue();gl_FragColor=vec4(a,1.);}')
  const {farMat,farDepth}=distantCrowns(renderer,models,uniforms,coverage,mobile)
  const put = (geom, mat, n, depth) => {
    const mesh = new T.InstancedMesh(geom, mat, n)
    mesh.instanceColor = new T.InstancedBufferAttribute(new Float32Array(n * 3), 3)
    mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
    mesh.instanceColor.setUsage(T.DynamicDrawUsage)
    mesh.frustumCulled = false
    mesh.userData.depth = depth
    light.scene.add(mesh)
    mesh.count = 0
    return mesh
  }
  const boxwood=trimmed(w,light,nearMat,nearDepth,mobile)
  const earth=groundPlanting(w,put,nearMat,nearDepth,mobile)
  records.push([[willowGeometry(false),willowGeometry(true)]])
  const choices=records.map(list=>list.map(([ordinary,fine])=>[
    put(ordinary,nearMat,850,nearDepth),
    put(fine,nearMat,165,nearDepth)
  ]))
  for(const [low,high] of choices.flat())high.userData.preview=low.geometry
  const batches=choices.flat(2)
  const far = put(new T.PlaneGeometry(), farMat, items.length, farDepth)
  far.renderOrder=12
  const extra = new T.InstancedBufferAttribute(new Float32Array(items.length * 4), 4)
  extra.setUsage(T.DynamicDrawUsage)
  far.geometry.setAttribute('extra', extra)
  const identity=new T.InstancedBufferAttribute(new Float32Array(items.length*3),3)
  identity.setUsage(T.DynamicDrawUsage)
  far.geometry.setAttribute('identity',identity)
  // Separate static batches by species up close. Keep the far trees in one draw.
  const m = new T.Matrix4(),
    last = new T.Vector3(-1e4, 0, 0)
  let zoom=1
  function update(pos,fov=43) {
    const changed=earth(pos)|boxwood(pos)
    const focal=clamp(.352/Math.tan(fov*PI/360),1,mobile?1.762:2.786)
    if (last.distanceToSquared(pos)<36&&abs(focal-zoom)<.065) return changed
    zoom=focal
    last.copy(pos)
    far.count = 0
    for(const m of batches)m.count=0
    const farCut = pos.y > 135 ? 4950 : 1170
    for (let i = 0; i < items.length; i++) {
      const { x, z, y, k, size, sy, rot, t, g, planted } = items[i]
      const a = x - pos.x,
        b = z - pos.z,
        D = a * a + b * b + (y - pos.y) ** 2
      if (D > farCut * farCut) continue
      const dist = min(zoom*(mobile ? 65 : 99)*min(1.37, size*.914+.189)+(planted?16:0),mobile?169:286)
      const designs=choices[k]
      const design=min(designs.length-1,floor(rot*designs.length/TAU))
      const [usual,high]=designs[design]
      if (D < dist * dist && usual.count < 850) {
        const radius=k===5?(mobile?8:14):(families[k]?.length?(mobile?13.7:22):(mobile?22:36))*min(1.13,.61+size*.47)
        const mesh = D<radius*radius && high.count<165?high:usual,
          j = mesh.count++
        m.makeRotationY(rot)
        m.scale(new T.Vector3(size, sy, size))
        m.setPosition(x, y, z)
        mesh.setMatrixAt(j, m)
        mesh.instanceColor.setXYZ(j, t, g, items[i].pit?-items[i].pit:t)
      } else if (size > 0.38 || D < 132000) {
        let j = far.count++
        extra.setXYZW(j, x, y, z, size)
        identity.setXYZ(j,rot,sy/size,k===8?ids[1][0]:ids[k][design])
        far.instanceColor.setXYZ(j, t, g, k===8?1:k)
      }
    }
    for (let mesh of [...batches, far]) {
      mesh.visible = mesh.count > 0
      mesh.instanceMatrix.needsUpdate = true
      mesh.instanceColor.needsUpdate = true
    }
    extra.needsUpdate = true
    identity.needsUpdate=true
    return true
  }
  return update
}
