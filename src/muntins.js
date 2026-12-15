// A single layout is used for the carved wood and for the shadows it casts
// on the fabric. Laths are laid between points of a triangular lattice.
// At each intersection three lines cross and six leaves meet at a rosette.
import {PI,TAU,sin,cos,abs,max,min,round,mix} from './math.js'
import * as S from './surfaces.js'

const plain=0,diamond=1,blossom=2
const garnet=0x80291c
const step=.391/2
function trace(kind,w,h,draw,rosette) {
  const extra=1
  for(let i=-extra;i<=w+extra;i++)for(let k=-2;k<=h+2;k++){
    if(kind===plain){
      draw(i,k,1,0)
      draw(i,k,0,1)
      continue
    }
    if((i+k)%2)continue
    if(kind===blossom)draw(i,k,0,2)
    draw(i,k,1,1)
    draw(i,k,1,-1)
    rosette(i,k)
  }
}
function width(kind,u){
  if(kind===plain)return .069
  if(kind===diamond)return .065+.012*cos(TAU*u)
  // The shallow concave shoulders of each pair of petals form the bowl.
  const a=min(u,1-u)
  return .054+.023*cos(TAU*1.5*a)+.093*Math.exp(-((a-.177)**2)/.0032)
}

// Each texture contains 2 by 2 units. R is the profile of the lacquer,
// G measures diffuse accessibility on the silk, B the gilt centre.
export function patternMap(canvas,save) {
  const b=canvas,scale=256
  const paint=(margin,fill,middle=false)=>{
    b.fillStyle=fill
    const aspect=kind===blossom?.57735:kind===diamond?1.073:1
    trace(kind,2,2,(x,y,dx,dy)=>{
      let a=Math.atan2(dy*aspect,dx)
      b.beginPath()
      for(let s of [1,-1])for(let j=0;j<=46;j++){
        const v=s>0?j/46:1-j/46
        const d=(width(kind,v)+margin)*s
        const u=x+dx*v-d*sin(a)
        const t=y+dy*v+d*cos(a)/aspect
        b.lineTo(scale*u,scale*t)
      }
      b.closePath()
      b.fill()
    },()=>{})
    trace(kind,2,2,()=>{},(x,y)=>{
      b.beginPath()
      const r=(kind===blossom?.148:.069)+margin
      if(r>0)b.ellipse(scale*x,scale*y,scale*r,scale*r/aspect,0,0,TAU)
      b.fill()
      if(middle&&kind===blossom){
        b.fillStyle='#ff308a'
        b.beginPath();b.ellipse(x*scale,y*scale,.108*scale,.108*scale/aspect,0,0,TAU);b.fill()
        b.fillStyle='#ff1ff4'
        b.beginPath();b.ellipse(x*scale,y*scale,.066*scale,.066*scale/aspect,0,0,TAU);b.fill()
        b.fillStyle=fill
      }
    })
  }
  for(var kind=0;kind<=2;kind++){
    b.fillStyle='#00ff00'
    b.fillRect(0,0,512,512)
    for(let i=15;i>=1;i--){
      const green=round(255-157*(1-i/15)**2.577)
      paint(i*.017,'rgb(0,'+green+',0)')
    }
    paint(.001,'#770f00')
    paint(-.009,'#b60c00')
    paint(-.021,'#f50900',true)
    save(S.Check+kind)
  }
}

function lattice(g,lo,hi,kind,fine,wood) {
  const green=wood&&wood<0x500000
  const timber=wood||garnet,finish=wood&&!green?S.BeamWood:S.Coating
  const w=kind===plain?6:4
  const m=kind===blossom?.57735:kind===diamond?1.073:1
  const side=.782/w
  const H=hi-lo
  const count=max(4,round(3.532*H/(m*side)))
  const rise=H/count,dep=.015
  // The UV origin sits under the lower left edge of the frame. An offset
  // identifies the surfaces on which the bars are separate geometry.
  const base=g.count
  g.panel(0,(lo+hi)*.5,.023,.782,H,0xd0ba9b,S.Check+kind,w*.5,count*.5,.991)
  for(let i=base;i<g.count;i++){
    g.uv[i*3+1]+=(count%2)*.5
    if(fine)g.uv[i*3]+=8
    if(wood)g.uv[i*3]+=green?32:16
  }
  if(!fine)return
  const pos=(x,y,z)=>[-.391+x*side,lo+rise*y,z]
  const inside=(x,y)=>x>=0&&x<=w&&y>=0&&y<=count
  const gild=kind===blossom
  const steps=gild?[0,.096,.169,.215,.317,.5,.683,.785,.831,.904,1]:[0,1]
  const profile=gild?[[-1,.024,.519],[-1,.052,.831],[-.736,.062,.983],[.736,.062,.981],[1,.052,.866],[1,.024,.52]]:
      [[-1,.024,.546],[-.73,.053,.926],[.73,.053,1],[1,.024,.557]]
  trace(kind,w,count,(x,y,a,b)=>{
    if(x<0||x>w||x+a>w||x+a<0||y>count||y+b<0||min(y,y+b)>count)return
    if(a===0&&(x===0||x===w)||b===0&&(y===0||y===count))return
    if(max(y,y+b)<=0||min(y,y+b)>=count)return
    const theta=Math.atan2(m*b,a)
    const lo=max(0,b>0?-y/b:b<0?(count-y)/b:0)
    const hi=min(1,b>0?(count-y)/b:b<0?-y/b:1)
    if(hi<=lo)return
    let last=null,prev=0
    for(const t of steps){
      const u=mix(lo,hi,t)
      const r=width(kind,u),dx=-r*sin(theta),dy=r*cos(theta)/m
      const section=profile.map(([s,z])=>pos(x+a*u+s*dx,y+b*u+s*dy,z))
      if(last)for(let k=1;k<profile.length;k++){
        g.face(last[k-1],section[k-1],section[k],last[k],timber,finish,
          .226*(u-prev),.02,profile[k][2])
      }
      last=section;prev=u
    }
  },(x,y)=>{
    if(!inside(x,y)||x===0||x===w||y===0||y===count)return
    const n=gild?12:5
    for(let j=0;j<n;j++){
      const a=TAU*j/n,b=TAU*(j+1)/n
      const p=(u,r,z)=>pos(x+cos(u)*r,y+sin(u)*r/m,z)
      const q=j%2?.183:.14
      const l=gild?.319:.113
      g.face(p(a,q,.061),p(b,.323-q,.061),p(b,.103,.068),p(a,.103,.068),
        timber,finish)
      g.face(p(a,.104,.068),p(b,.104,.068),p(b,.071,.077),p(a,.071,.077),
        0xa27235,S.Bronze)
      g.face(p(a,.071,.077),p(b,.071,.077),pos(x,y,.081),null,0xcf9b4e,S.Bronze)
    }
  })
}
export function muntins(g,lo,hi,kind,fine,wood){lattice(g,lo,hi,kind,fine,wood)}

export const wovenScreen=`
  }else if(id>=93&&id<=95){
    float raised=step(6.,mod(U.x,16.));
    float bar=(1.-raised)*smoothstep(.13,.87,tex.r);
    vec3 f=normalize(N);
    vec2 along=vec2(dot(P.xz,vec2(f.z,-f.x)),P.y);
    vec2 q=along*vec2(.381,.74);
    vec3 paper=tile(75.,q*.79).rgb;
    vec3 grain=texture(noiseMap,q*.062).rgb;
    float thread=.063*sin(q.x*761.)+.053*cos(q.y*483.);
    float clean=.641+.239*grain.g+.22*paper.g+.15*texture(noiseMap,q*.006).b;
    float density=.733+.299*tex.g;
    color*=clean*density*vec3(.92,.901,.84);
    float dust=.13*grain.b+.872;
    float worn=smoothstep(.357,.769,grain.g);
    vec3 wood=mix(vec3(.462,.141,.099),vec3(.598,.222,.172),worn);
    if(U.x>15.)wood=mix(vec3(.412,.247,.13),vec3(.524,.369,.223),worn);
    if(U.x>31.)wood=mix(vec3(.069,.229,.199),vec3(.151,.362,.32),worn);
    wood=mix(wood,vec3(.811,.596,.268),tex.b)*dust;
    color=mix(color,wood,bar);
    occ*=.897+.094*tex.g+.124*bar;
    float behind=.591+.363*texture(noiseMap,P.xz*.011+P.yy*.014).b;
    lit=(night+.083*dusk)*(1.-bar)*behind*(.577+.441*tex.g);
    height=tex.r;
    if(raised<.5)bump=.0047;
    metallic=bar*tex.b*.69;
    roughness=mix(.801,.423,bar);
    reflectivity=.32+.537*bar;
    tex.g=1.-bar;
`
