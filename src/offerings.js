// Three interpretations of a seated bronze. Shared heads and independent
// torsos keep the detail on the eyelids and fingers at arm's length.
import { carve } from './carving.js'
import { PI,TAU,sin,cos,sqrt,max,hypot } from './math.js'
import * as S from './surfaces.js'

const bronze=S.Burnished, gilt=0xfffdfa, sides=[-1,1]
const grades=['','_side','_row','_far']
const samples=[96,64,40,18]
function figure(g,pose,index) {
  const key=grades[index]
  carve(g,'robeSeated'+pose+key,bronze,gilt,1.067,1,1)
  const start=g.count
  carve(g,'tathagata'+key,bronze)
  // Mineral blue, following the lowered rows of curls behind the ears.
  for(let i=start;i<g.count;i++){
    const y=g.p[3*i+1]-g.y, z=g.p[3*i+2]
    const t=Math.min(1,Math.max(0,(y-1.064-z*.161)*117))
    if(y>1.271||t===0)continue
    g.c[4*i]=Math.round(255-t*208)
    g.c[4*i+1]=Math.round(255-t*168)
    g.c[4*i+2]=Math.round(255-t*102)
  }
}
function lotusBase(g,index) {
  const start=g.count,n=samples[index],high=index<2
  g.lathe(0,0,index<3?[[0,.0],[0,.742],[.008,.771],[.046,.777],[.051,.762],[.061,.757],
    [.066,.772],[.072,.778],[.085,.765],[.121,.726],[.151,.676],[.163,.666],
    [.167,.675],[.176,.674],[.185,.656],[.193,.641],[.202,.642],[.247,.697],[.276,.718],
    [.296,.716],[.303,.729],[.313,.724],[.32,.71],[.341,.7],[.35,.693],[.35,0]]:
    [[0,.761],[.074,.777],[.179,.632],[.312,.722],[.35,.697],[.35,.0]],0xe5c894,bronze,n,.711)
  if(index<3){
    // Two overlapping rows of convex petals with a groove along each edge.
    for(let s of sides){
      const count=s>0?29:26
      for(let i=0;i<count;i++){
        const phi=(i+(s>0?.43:0))*TAU/count
        const position=(t,u)=>{
          const tip=u*u
          const angle=phi+(t-.5)*TAU/count*(1.063-.762*tip-.26*tip*tip)
          const v=s>0?.195+.098*u:.163-.091*u
          const inner=s>0?.633+.096*u:.653+.132*u
          const curve=Math.pow(max(.0,sin(t*PI)),.735)
          const r=inner+(.019+.027*curve+.0042*cos(t*TAU*3))*sin(u*PI)+.007*curve
          return [r*sin(angle),v,r*cos(angle)]
        }
        g.patch([12,6,4][index],[8,5,3][index],position,gilt,bronze,1,1,
          (u,v)=>.619+.318*sin(u*PI)+.054*sin(v*PI),s<0)
        if(index===0){
          for(let q of sides){
            const path=[]
            for(let j=0;j<=10;j++)path.push(position(.5+q*(.289+.096*j/10),.126+.839*j/10))
            g.pipe(path,.00284,0xf1deab,5,bronze)
          }
        }
      }
    }
  }
  if(high){
    for(const [h,r,N] of [[.057,.764,111],[.316,.717,108]])for(let i=0;i<N;i++){
      const t=i/N*TAU
      g.orb(sin(t)*r,h,cos(t)*r,.0137,.0142,.0137,gilt,bronze,index===0?8:5,index===0?5:3)
    }
  }
  // Oval plinth. The inverse transpose keeps a smooth reflection across it.
  for(let i=start;i<g.count;i++){
    const j=i*3
    g.p[j+2]*=.657
    const a=g.n[j],b=g.n[j+1],c=g.n[j+2]/.657
    const k=127/max(1,hypot(a,b,c))
    g.n[j]=Math.round(a*k);g.n[j+1]=Math.round(b*k);g.n[j+2]=Math.round(c*k)
  }
}
function seated(g,pose,index){
  g.at(0,.35,0,0,()=>figure(g,pose,index))
  lotusBase(g,index)
}
function casting(pose){
 const levels=grades.map((_,k)=>g=>seated(g,pose,k))
 const model=levels[0]
 model.casting='large'
 model.level=d=>d<2.819?model:d<5.46?levels[1]:d<13.5?levels[2]:levels[3]
 return model
}
export const seatedFigures=[0,1,2].map(casting)

// Nested flame-shaped backplates. The raised rims, repoussé points and
// ring behind the head make their own shadows on the lacquered ground.
function mandorla(g,level){
 const fine=level<2,M=fine?95:44,centre=.846
 const arc=(angle,scale,z,relief=0)=>{
   const s=sin(angle),c=cos(angle),point=Math.pow(max(0,c),16)
   const tongues=.054*Math.pow(.5+.5*sin(31*angle+.742*sin(angle*4)),3)*relief
   const a=scale+tongues
   return [.668*s*a*(1.-.207*c),centre+(.699*c+.113*point)*a,z]
 }
 const edge=(q,z,r,tint,relief=0)=>{
    const p=[]
    for(let j=0;j<=M;j++)p.push(arc(TAU*j/M,q,z,relief))
    g.pipe(p,r,tint,level?5:8,bronze)
 }
 g.patch(M,3,(u,v)=>arc(u*TAU,.002+.997*v,.104+v*.018,v),0xbd652d,bronze,1,1,.694)
 if(level===2)return
 edge(.982,.123,.012,gilt,.92)
 edge(.843,.127,.016,0xe0b875)
 edge(.786,.124,.011,0xc88b4e)
 const p=[]
 for(let i=0;i<=60;i++)p.push([.302*sin(i*TAU/60),1.376+.293*cos(i*TAU/60),.146])
 g.pipe(p,.016,gilt,7,bronze)
 if(level===0){
    for(let j=0;j<41;j++){
       const a=TAU*j/41
       g.patch(6,9,(u,v)=>{
         const t=(u-.5)*.106*(1.36-.44*v-.86*v**4)
         return arc(a+t+.058*v+.029*sin(v*TAU),.85+.173*v,.122+.061*sin(u*PI)*sin(v*PI))
       },0xfbe4b7,bronze,1,1,.852)
    }
    for(let j=0;j<72;j++){
       const a=TAU*j/72
       g.orb(.269*sin(a),1.376+.26*cos(a),.14,.0098,.0098,.01,0xf2c484,bronze,5,4)
    }
 }
}
const flames=[0,1,2].map(level=>g=>mandorla(g,level))
flames[0].level=d=>d<3.771?flames[0]:d<10.134?flames[1]:flames[2]
export const aureole=flames[0]

function silhouette(g){
 g.lathe(0,0,[[0,.773],[.173,.625],[.342,.692],[.386,.489],[.508,.449],[.58,.27],
   [.747,.212],[1.068,.281],[1.183,.163],[1.254,.107],[1.358,.139],[1.518,.126],[1.614,.025]],
    0xf5ecd9,bronze,5,.794)
 for(let i=2;i<g.p.length;i+=3)g.p[i]*=.701
}
export const verySmall=[0,1,2].map(pose=>{
 const mid=g=>{figureSmall(g,pose,3)}
 const close=g=>{figureSmall(g,pose,2)}
 const inspect=g=>{figureSmall(g,pose,1)}
 inspect.casting='miniature'
 inspect.level=d=>d<.618?inspect:d<1.435?close:d<3.423?mid:silhouette
 return inspect
})
function figureSmall(g,pose,index){
  g.at(0,.35,0,0,()=>figure(g,pose,index))
  const start=g.count
  g.lathe(0,0,[[0,.776],[.049,.792],[.156,.695],[.184,.642],[.298,.735],[.35,.713],[.35,0]],
    0xf4dfc1,bronze,index>2?9:21,.827)
  for(let i=start;i<g.count;i++)g.p[3*i+2]*=.661
}
const gold=0xd7a350,lacquer=0x77251a,black=0x431812
// Recesses in banks of ten shelves inside each of the three tiers.
// The projecting mullions frame the objects, with no pictures or decals.
export function niches(g,x,y,z,n,m,w=.177,h=.159,scale=.0849){
  const W=n*w,H=h*m
  g.box(x,y+H*.5,z-.129,W+.041,H+.04,.061,black,S.Zitan,.618)
  for(let j=0;j<=m;j++){
    const t=y+j*h
    g.box(x,t,z-.008,W+.021,.016,.184,lacquer,S.Coating)
    g.box(x,t+.003,z+.085,W+.026,.007,.009,gold,S.Bronze)
    if(j===m)continue
    for(let i=0;i<n;i++){
      const a=x+(i+.5-n*.5)*w
      g.stamp(verySmall[(i+j*2)%3],a,t+.009,z,0,24,scale,scale,scale,0xfffdf6-((j*113+i*17)%8)*0x010307)
    }
  }
  for(let i=0;i<=n;i++){
    const a=x+(i-n*.5)*w
    g.box(a,y+H*.5,z-.008,.017,H,.178,black,S.Zitan)
    g.box(a,y+H*.5,z+.081,.009,H,.009,0xce9842,S.Bronze)
  }
}
function cell(g,x,y,z,h){
  g.box(x,y+h*.5,z-.267,1.687,h,.119,black,S.Zitan,.775)
  g.panel(x,y+h*.5,z-.206,1.598,h-.041,0xce7a53,S.CrimsonVine,1,1,.661)
  g.stamp(aureole,x,y+.021,z-.221,0,33,.964,.966,.785)
}
export function assembly(g) {
  const B=1.752,crown=5.596
  g.box(0,2.701,-3.721,16.088,5.401,.174,black,S.Zitan,.571)
  for(let j=0;j<3;j++){
    const h=.231+1.773*j,z=-1.061-.997*j
    g.box(0,h*.5,z-.464,15.919,h,1.93,lacquer,S.Wood,.728)
    g.box(0,h-.047,z+.437,16.01,.098,.277,0x702219,S.Zitan)
    g.box(0,h-.026,z+.571,15.954,.013,.021,gold,S.Bronze)
    g.box(0,h+.003,z,15.934,.019,1.098,0xaf3831,S.Felt)
    for(let i=-4;i<=4;i++){
       const u=B*i
       const type=(i+10+(1+j)%3)%3
       const patina=[0xfff9f1,0xf2d8ae,0xf9ede4,0xf3e6cd,0xf2dabe]
       g.stamp(seatedFigures[type],u,h+.013,z,0,44,1,1,1,patina[(i*i+5*i+10+j*3)%5])
       cell(g,u,h+.016,z-.277,1.669)
    }
    for(let i=-4.5;i<5;i+=1){
       g.post(i*B,h+.006,z-.415,.052,1.701,lacquer,S.Coating,9)
       for(let q of [.061,1.578])g.post(i*B,h+q,z-.415,.054,.039,gold,S.Bronze,9)
    }
  }
  for(let s of sides){
    const u=9.862*s
    g.box(u,crown*.5,-3.734,3.585,crown,.095,black,S.Wood,.594)
    g.box(u,.123,-3.581,3.601,.244,.311,lacquer,S.Zitan)
    for(let j=0;j<3;j++){
      const b=.23+j*1.773
      niches(g,u,b+.049,-3.549,18,10,.184,.164)
      g.box(u,b,-3.562,3.513,.071,.308,black,S.Zitan)
      g.box(u,b,-3.402,3.497,.031,.016,gold,S.Bronze)
    }
    for(let x of [8.04,11.679]){
       g.box(s*x,crown*.5,-3.524,.139,crown,.41,lacquer,S.Coating)
       g.box(s*x,crown*.5,-3.302,.039,crown,.038,gold,S.Bronze)
    }
    // The mobile side cases sit beyond the central risers.
    g.at(s*11.525,.41,.146,-s*PI*.5,()=>{
       g.box(0,.576,-.024,5.138,1.884,.346,0x632820,S.Zitan)
       g.box(0,-.249,-.021,5.211,.137,.389,lacquer,S.Wood)
       g.box(0,1.429,0,5.282,.137,.404,0x79291a,S.Zitan)
       g.box(0,1.384,.211,5.271,.037,.015,gold,S.Bronze)
       for(let i=-6;i<=6;i++){
          const x=i*.381
          g.box(x,.74,.158,.369,.505,.058,black,S.Zitan)
          g.box(x,.507,.231,.372,.068,.272,lacquer,S.Wood)
          g.box(x,1.012,.233,.382,.051,.26,gold,S.Bronze)
          g.stamp(verySmall[(i+6)%3],x,.544,.29,0,25,.207)
          g.stamp(aureole,x,.546,.186,0,16,.225,.221,.218)
       }
       for(let j=0;j<2;j++){
         const b=1.51+.197*j
         if(j)g.box(0,b,0,5.166,.037,.376,black,S.Zitan)
         for(let i=-16;i<=16;i++)g.stamp(verySmall[(i+17)%3],i*.149,b+.019,.051,0,19,.0847)
       }
    })
  }
  niches(g,0,.044,-.449,21,1,.18,.163)
  g.box(0,crown,-3.443,23.38,.173,.843,lacquer,S.Coating)
  g.box(0,crown-.051,-3.003,23.411,.035,.058,gold,S.Bronze)
  g.panel(0,crown+.017,-3.01,23.23,.101,0xffeed5,S.GoldLotus,38,1)
}

// A small standing image based on the robe and raised right hand of
// the sandalwood type. Its torso shares the cast head with the seated set.
function standingBronze(g,level){
  const suffix=grades[level],N=[48,28,16,9][level]
  g.at(0,.202,0,0,()=>carve(g,'standing'+suffix,S.Burnished))
  const start=g.count
  g.at(0,1.042,0,0,()=>carve(g,'tathagata'+suffix,S.Burnished))
  for(let j=start;j<g.count;j++){
     const y=g.p[j*3+1]-1.042
     if(y<1.07+.161*g.p[3*j+2]||y>1.268)continue
     g.c[4*j]=38;g.c[4*j+1]=74;g.c[4*j+2]=135
  }
  g.lathe(0,0,[[0,.347],[.023,.379],[.032,.373],[.117,.29],[.146,.351],[.203,.337],[.203,0]],gilt,bronze,N)
  if(level<=1){
    for(let j=0;j<23;j++){
      const a=TAU*j/23
      g.at(.301*sin(a),.087,.301*cos(a),a,()=>g.orb(0,0,0,.043,.052,.051,gilt,bronze,7,4))
    }
  }
}
const upright=grades.map((_,k)=>g=>standingBronze(g,k))
upright[0].casting='standing'
upright[0].level=d=>d<1.197?upright[0]:d<2.542?upright[1]:d<6.75?upright[2]:upright[3]

const angle=PI/8,c=cos(angle)
function towerTier(k){
 const h=.234-k*.0109
 return {h,b:.252-.0082*k,r:.263-k*.0122}
}
function tower(g,level){
  const close=level===0, simple=level===2
  const round=(y,p,col=0x623126,mat=S.Zitan,n=8)=>g.lathe(0,0,p.map(([h,r])=>[y+h,r/c]),col,mat,n,.881,angle)
  round(0,[[.001,.291],[.013,.311],[.047,.308],[.063,.294],[.079,.271],[.131,.269],
     [.163,.296],[.172,.313],[.201,.314],[.203,.196]],black)
  round(0,[[.041,.308],[.046,.314],[.054,.311]],gold,bronze)
  let y=.201
  for(let k=0;k<7;k++){
    const {r,h}=towerTier(k)
    const t=h-.062
    round(y,[[0,r*.711],[t,r*.711]],black,S.Zitan)
    round(y,[[0,r+.018],[.014,r+.018],[.017,r*.45]],0x532719)
    const start=y+t
    round(start,[[0,r-.015],[.004,r+.049],[.014,r+.049],[.016,r+.027]],black)
    round(start,[[.016,r+.044],[.036,r-.008],[.054,r-.027],[.067,.0]],0x78412b)
    if(!simple)round(start,[[.003,r+.047],[.007,r+.053],[.012,r+.048]],gold,S.Bronze)
    for(let i=0;i<8;i++){
       const a=TAU*i/8,x=sin(a)*r,z=cos(a)*r
       const span=2*r*Math.tan(angle)
       g.at(x,y,z,a,()=>{
         g.post(-span*.5,0,0,.0096,t+.018,0x7e4428,S.Zitan,simple?4:8)
         if(simple)return
         g.post(-span*.5,.036,0,.0104,.006,gold,bronze,7)
         g.box(0,t-.003,.004,span,.019,.021,0xae7b54,S.GardenBeam)
         const p=[]
         for(let j=0;j<=16;j++){
           const u=PI*(j/16-.5),l=sin(u)
           p.push([.438*span*l,t*(.646+.287*cos(u))+.007*cos(5*u),.007])
         }
         g.pipe(p,.0055,gold,close?7:4,bronze)
         if(!close)return
         g.rod([-span*.5-.021,t-.044,.049],[-span*.5-.021,t+.024,.049],.0018,.0018,gold,6,S.Bronze)
         g.lathe(-span*.5-.021,.049,[[t-.06,.001],[t-.053,.005],[t-.05,.002],
            [t-.048,.011],[t-.041,.007],[t-.032,.005],[t-.029,0]],gold,bronze,8)
         g.rod([-span*.5-.019,t+.019,.051],[-span*.5+.011,h,-.035],.005,.004,0xa5663b,6,S.Wood)
         for(let s of sides)g.box(s*.371*span,t-.012,.012,.023,.027,.023,gold,S.Bronze)
       })
    }
    y+=h
  }
  round(y-.018,[[.0,.227],[.022,.239],[.036,.223],[.068,.134],[.106,.083],
     [.132,.054],[.197,.01]],black)
  const n=simple?9:19
  g.lathe(0,0,[[y+.106,.064],[y+.134,.069],[y+.148,.048],[y+.189,.029],
      [y+.204,.062],[y+.215,.061],[y+.257,.016],[y+.301,0]],gilt,bronze,n)
  g.orb(0,y+.185,0,.051,.043,.051,0x9a3227,S.Coating,n,8)
  g.orb(0,y+.269,0,.025,.033,.025,gilt,bronze,n,7)
}
export const pagodas=[0,1,2].map(k=>g=>tower(g,k))
pagodas[0].level=d=>d<3.571?pagodas[0]:d<8.812?pagodas[1]:pagodas[2]

// The locations and heights are interpretive. The counts follow the
// published notes to the floor plan, including four vacant compartments.
export function altarObjects(g,s){
  for(let j=-1;j<=1;j++){
    const x=j*1.541,z=-.111
    g.stamp(pagodas[0],x,.951,z,0,34,1)
    let y=1.152
    for(let k=0;k<7;k++){
       const {h,r}=towerTier(k)
       for(let i=0;i<8;i++){
         if(j&&k===6&&i===4)continue
         const a=i*PI/4
         const scale=(h-.093)*.604
         g.stamp(verySmall[(i+k)%3],x+.887*r*sin(a),y+.017,z+.887*r*cos(a),a,19,scale)
       }
       y+=h
    }
  }
  for(let j=0;j<24;j++){
    g.stamp(verySmall[j%3],(j-11.5)*.177,.951,.41,0,23,.0913)
  }
  for(let j of [-2,-1,1,2]){
    const a=Math.abs(j),x=Math.sign(j)*(a===1?.768:2.053)
    g.stamp(upright[0],x,.951,.088,0,27,a===1?.279:.233)
  }
  if(s<0)g.stamp(upright[0],0,.951,.267,0,27,.181)
}
