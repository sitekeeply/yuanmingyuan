// Shangxia Tianguang. Early Qianlong arrangement on the north shore of
// the back lake. See Palace Museum Journal, 2012, plan 10-1 and views
// 11, 24. The bay lengths and stair are interpretations at garden scale.
import {PI,max,round} from './math.js'
import * as S from './surfaces.js'
import {GREY} from './roof.js'
import {pillar,lamp,plaque,hall,hallFrame} from './buildings.js'
import {shutters} from './joinery.js'
import {support} from './braces.js'
import {tea} from './studio.js'
import {table,displayVase,cabinets} from './cabinet.js'
import {crookedBridge,pier,railingLine} from './waterGallery.js'
import {jardiniere,cluster} from './plantings.js'
import {piercedWall,fence} from './gardenWindows.js'
import {flowerBed} from './peonies.js'
import {grove} from './gardens.js'

const jade=0x206a48,dark=0x134533,teak=0x743421
const wash=0xc4bdad
const marble=0xc5bba8,edge=0xd4cebb,foundation=0xb5ab9c,gold=0xb89950
const X=530,Z=735.38,G=1.91,rise=4.246,upper=G+rise,base=.183
const front=742.22,deckFront=745.364,half=10.606
const sides=[-1,1],bay=3.876,r=.179
const axis=4.293,flightWidth=1.492,top=-2.832,bottom=1.916,flight=bottom-top
const slotL=axis-flightWidth*.5,slotR=axis+flightWidth*.5

// A solid stone panel with an inset altar-shaped field and double outline.

function field(g){
  const path=[[-.436,.121],[-.254,.121],[-.254,.182],[-.071,.182],[-.071,.238],[.071,.238],[.071,.182],[.254,.182],[.254,.121],[.436,.121]]
  const outline=path.concat(path.slice().reverse().map(([x,y])=>[x,-y]))
  for(const s of sides){
    g.at(0,0,0,s<0?PI:0,()=>{
      for(let i=0;i<outline.length;i++){
        const j=(i+1)%outline.length
        for(let [h,a,t,b,c] of [[1.016,.004,1,.014,edge],[1,.014,.953,.014,marble],[.953,.014,.926,.0,foundation],
        [.882,.0,.854,.009,edge],[.854,.009,.812,.007,marble],[.812,.007,.8,.0,foundation]]){
          const p=(v,s,z)=>[outline[v][0]*s,outline[v][1]*s,.098+z]
          g.face(p(i,h,a),p(j,h,a),p(j,t,b),p(i,t,b),c,S.Marble,.16,.027,.827)
        }
      }
      g.box(0,0,.102,.164,.279,.016,edge,S.Stone)
      g.panel(0,0,.112,.151,.257,0xc8c0ae,S.Relief)
    })
  }
}
function stoneScreen(g,L,off,n) {
  const D=L/n,z=off-.143
  g.box(0,.396,z,L,.789,.194,marble,S.Marble)
  g.box(0,.092,z,L+.047,.129,.247,foundation,S.Marble)
  g.box(0,.79,z,L+.045,.113,.237,edge,S.Marble)
  if(g.far)return
  for(let [y,h,d] of [[.184,.036,.231],[.746,.029,.249],[.862,.047,.271],[.896,.028,.256]]){
    g.box(0,y,z,L+.03,h,d,edge,S.Marble)
  }
  for(let j=0;j<n;j++){
    const x=D*(j+.5-n/2)
    if(g.near)g.stamp(field,x,.466,z,0,76,D-.143,.973,1)
    const u=x-D/2
    g.box(u,.498,z,.166,.854,.249,edge,S.Marble)
    if(g.near){
      g.box(u,.909,z,.194,.044,.284,edge,S.Marble)
      for(let s of sides)g.box(x+D*.439*s,.473,z,.037,.532,.218,foundation,S.Marble)
    }
  }
  for(let s of sides){
    g.box((L/2-.14)*s,.489,z,.279,.921,.276,edge,S.Marble)
  }
}
function ceiling(g,x1,x2,z1,z2){
  const x=(x1+x2)/2,z=(z1+z2)/2,w=x2-x1,d=z2-z1
  g.box(x,rise-.201,z,w,.402,d,foundation,S.Stone)
  const y=rise-.407
  if(!g.far){
    g.face([x1,y,z1],[x2,y,z1],[x2,y,z2],[x1,y,z2],0xdec9ae,S.Caisson,
      max(1,round(w/1.432)),max(1,round(d/1.343)),.751)
    const H=rise+.007
    g.face([x1,H,z2],[x2,H,z2],[x2,H,z1],[x1,H,z1],0xb6b0a6,S.Floor,w/4.2,d/4.2)
  }
  const u=max(x1,-8.109),v=Math.min(x2,8.109),a=max(z1,-5.068),b=Math.min(z2,5.068)
  if(u<v&&a<b){
    g.box((u+v)/2,rise+.082,(a+b)/2,v-u,.164,b-a,marble,S.Stone)
    const H=rise+base
    g.face([u,H,b],[v,H,b],[v,H,a],[u,H,a],0xc1b9af,S.Floor,(v-u)/4.2,(b-a)/4.2)
  }
}
function silk(g,width,door){
  const low=door?.107:.766,height=3.276-low
  if(!door){
    g.box(0,low*.5,0,width,low,.156,0xcec2a9,S.Stucco)
    g.box(0,.114,0,width,.221,.181,0x766d67,S.Brick)
  }
  g.box(0,low,0,width,.116,.219,teak,S.Wood)
  g.box(0,3.543,0,width,.539,.259,dark,S.Coating)
  for(let s of sides){
    g.at(0,0,s*.048,s===1?0:PI,()=>{
      shutters(g,0,low,0,width,height,door,true,4,true)
      g.panel(0,low+height*.5,0,width,height,0xe4e4d3,door?S.Door:S.Window,1,1,.91)
      if(!g.far)g.box(0,3.425,.076,width,.276,.057,0xffffe6,S.GardenBeam)
    })
  }
  for(let s of sides)g.box(s*width*.5,1.756,0,.165,3.54,.183,teak,S.Coating)
}
// Open both paired door leaves along the axis through the lower rooms.
function centre(g){
  const W=bay*.456
  for(let s of sides){
    g.at(s*W,0,0,-s*1.489,()=>g.at(-s*(W*.494),0,0,0,()=>silk(g,W,true)))
    g.box(s*W,1.866,.0,.247,3.732,.318,jade,S.Coating)
  }
  g.box(0,.062,0,bay,.124,.194,teak,S.Wood)
  g.box(0,3.59,0,bay,.501,.188,jade,S.Coating)
  g.box(0,3.453,0,bay,.304,.222,0xfff7de,S.GardenBeam)
}
function lower(g){
  const width=bay*5,D=11.71
  for(let k=0;k<4;k++)g.at(0,0,0,k*PI/2,()=>{
    const long=k%2===0,L=long?width:D,d=long?D:width,n=long?5:3
    for(let i=0;i<(long?n+1:n);i++){
      if(i===0&&!long)continue
      const x=L*(i/n-.5)
      pillar(g,x,d/2,rise-.544,r,jade)
      if(g.near)for(let s of sides){
        if((i===0&&s<0)||(i===n&&s>0))continue
        support(g,x,rise-.847,d/2,s,L/n,r,false)
      }
    }
    g.box(0,rise-.638,d/2,L+.31,.462,.292,0xfff4dd,S.GardenBeam)
    if(!g.far){
      g.box(0,rise-.842,d/2,L+.32,.072,.363,dark,S.Coating)
      g.box(0,rise-.481,d/2,L+.33,.026,.371,gold,S.Bronze)
      g.box(0,rise-.582,d/2+.691,(long?21.53:13.66),.294,.327,jade,S.Coating)
    }
    if(k===0){
      for(let s of sides)lamp(g,2*bay*s,3.39,d/2,.257,true)
    }
    const z=long?3.478:1.5*bay
    if(long){
      g.at(0,0,z,0,()=>centre(g))
      for(let s of sides)g.at(s*bay,0,z,0,()=>silk(g,bay,false))
    }else for(let s of sides)g.at(s*1.739,0,z,0,()=>silk(g,3.478,false))
  })
  for(let s of sides){
    for(let j of [-1.5,-.5,.5,1.5])pillar(g,j*bay,s*3.486,rise-.457,.138,jade)
  }
  if(g.near){
    for(let z of [-5.861,-4.582,-3.479,-1.747,0,1.747,3.479,4.582,5.861]){
      const A=z>top&&z<bottom?slotL:10.453
      g.box((A-10.453)/2,rise-.529,z,A+10.453,.217,.153,dark,S.Coating)
      if(A<10)g.box((slotR+10.453)/2,rise-.529,z,10.453-slotR,.217,.153,dark,S.Coating)
    }
    for(let x of [-9.69,-7.76,-5.814,-3.876,-1.938,0,1.938,slotL,slotR,5.814,7.76,9.69]){
      g.box(x,rise-.52,0,.151,.161,13.031,jade,S.Coating)
    }
    g.at(-3.886,.019,-2.743,0,()=>g.stamp(cabinets[3],0,0,0,0,31,.792,.803,.823))
    displayVase(g,-4.991,.047,2.553,.823,.779,1,.59)
    table(g,-3.862,.14,2.16,.938,.802,true)
    g.at(-3.805,.822,.14,0,()=>tea(g))
  }
  lamp(g,-3.879,3.294,.178,.274,true)
  lamp(g,.0,3.321,-2.287,.211)
}
function staircase(g){
  const n=23,riseY=rise+base,step=riseY/n,depth=flight/n
  const wood=0x79442e
  for(let i=0;i<n;i++){
    const z=bottom-(i+.5)*depth,y=(i+1)*step
    g.box(axis,y-step*.54,z,flightWidth,step*1.07,depth+.001,wood,S.Wood)
    if(!g.far){
      g.box(axis,y-.027,z+.014,flightWidth+.014,.054,depth+.029,0x96563b,S.Plank)
      g.box(axis,y-.053,z+depth*.5+.029,flightWidth,.019,.023,0xa47138,S.Bronze)
    }
  }
  for(let s of sides){
    const x=axis+s*flightWidth*.5
    if(!g.far){
      g.rod([x,-.09,bottom],[x,riseY-.09,top],.119,.119,teak,8,S.Wood)
      g.rod([x,.846,bottom+.095],[x,riseY+.846,top+.095],.061,.063,redColor,10,S.Coating)
      for(let i=0;i<=n;i++){
        const f=i/n,h=f*riseY,z=bottom-flight*f
        const d=i%4===0||i===n?.117:.058
        g.box(x,h+.381,z,d,.92,d,i%4===0?teak:jade,S.Coating)
      }
      g.box(x,riseY+.435,(bottom+top)/2,.076,.086,flight,teak,S.Wood)
      g.box(x,riseY+.907,(bottom+top)/2,.104,.088,flight,redColor,S.Coating)
      for(let j=0;j<=12;j++)g.box(x,riseY+.45,bottom-flight*j/12,.071,.917,.071,redColor,S.Coating)
    }
  }
  // Back of the stairwell, guarding the landing one floor above.
  g.box(axis,riseY+.906,bottom,flightWidth,.093,.121,redColor,S.Coating)
  for(let i=1;i<6;i++)g.box(slotL+i*flightWidth/6,riseY+.45,bottom,.067,.918,.067,teak,S.Coating)
  g.box(axis,riseY+.221,bottom,flightWidth,.086,.094,jade,S.Coating)
}
const redColor=0xa63722
function building(g){
  const w=21.32,d=13.419
  for(const [x1,x2,z1,z2] of [
    [-w/2,slotL,-d/2,d/2],[slotR,w/2,-d/2,d/2],
    [slotL,slotR,-d/2,top],[slotL,slotR,bottom,d/2]
  ])ceiling(g,x1,x2,z1,z2)
  for(let k=0;k<4;k++)g.at(0,rise,0,k*PI/2,()=>{
    const L=k%2?d:w,off=(k%2?w:d)/2
    if(!g.far){
      g.box(0,-.209,off,L,.356,.042,marble,S.Marble)
      g.box(0,-.395,off,L+.062,.108,.114,0xbeb096,S.Marble)
      g.box(0,-.103,off,L+.075,.083,.124,edge,S.Marble)
    }
    stoneScreen(g,L,off,k%2?6:10)
  })
  staircase(g)
  lower(g)
  g.at(0,rise+base,0,0,()=>{
    hall(g,room)
    plaque(g,'上下天光',0,2.779,4.851,3.61,false)
    if(!g.far)g.box(0,3.251,4.592,3.374,.169,.532,dark,S.Coating)
  })
}
const room={w:14.532,d:8.663,h:3.769,deep:3,bays:3,over:1.902,rise:3.439,
  open:true,style:'juan',wood:jade,r:.164,col:GREY,trim:GREY}

function tower(w) {
  w.platform(X,Z,21.18,13.68,G)
  w.steps(X,Z-6.84,5.133,G,1.48,.887,PI,false,3)
  w.draw(X,G,Z,0,building)
  w.roofs.push({x:X,z:Z,w:20.47,d:12.53,a:0,col:GREY,y:G,lit:.753})
  const l=w.localParts(X,Z,0,G-.13,rise)
  for(let s of sides){
    for(let i=-2.5;i<=2.5;i++)l(i*bay,5.855*s,2*r,2*r,0,true)
    for(let j of [-1,1]){
      l(s*2.5*bay,j*1.951,2*r,2*r,0,true)
      l(s*bay,3.478*j,bay+.117,.209)
      l(s*1.826,2.606*j,.267,1.847,j*s*.081)
    }
    l(1.5*bay*s,0,.219,6.93)
    l(axis+s*flightWidth*.5,(top+bottom)*.5,.113,flight+.043)
  }
  l(-3.852,.14,2.15,.943)
  l(-3.871,-2.748,3.1,.883)
  l(-4.992,2.549,.81,.81)
  // The opening cuts both the structural deck and its stone plinth.
  w.walk(X+axis,Z+(top+bottom)*.5,flightWidth,flight,t=>G+(rise+base)*(1-t))
  const part=w.localParts(X,Z,0,upper-.146,1.289)
  const H=upper+base
  for(const [x1,x2,z1,z2] of [[-10.66,slotL,-6.709,6.709],[slotR,10.66,-6.709,6.709],
    [slotL,slotR,-6.709,top],[slotL,slotR,bottom,6.709]]){
    w.walk(X+(x1+x2)/2,Z+(z1+z2)/2,x2-x1,z2-z1,upper,0,true)
    const a=max(-8.109,x1),b=Math.min(8.109,x2),c=max(-5.068,z1),d=Math.min(5.068,z2)
    if(a<b&&c<d)w.walk(X+(a+b)/2,Z+(c+d)/2,b-a,d-c,H,0,true)
  }
  hallFrame(room,w.localParts(X,Z,0,upper-.087,4.07))
  for(let s of sides){
    part(s*10.544,0,.237,13.448)
    part(0,s*6.545,21.348,.24)
    part(axis+s*flightWidth*.5,(top+bottom)/2,.115,flight+.02)
    for(let i of [-1,1]){
      if(s===1&&i===-1)continue
      const d=s*i>0?[2.62,7.021]:[7.021,2.62]
      railingLine(w,X+s*d[0],Z+i*4.333,X+s*d[1],Z+i*4.333,H,2.3,true)
    }
  }
  part(axis,bottom,flightWidth,.133)
}
function wharf(w){
  const D=deckFront-front
  pier(w,X,(front+deckFront)/2,half*2,D,G)
  const n=9,L=.322,H=(G-.421)/n,W=4.089
  for(let s of sides){
    railingLine(w,X+s*(W*.5+.017),deckFront-.117,X+s*(half-.108),deckFront-.117,G,2.167)
    for(let [a,b]of [[2.138,5.616],[6.003,9.437]]){
      railingLine(w,X+(s>0?a:-b),Z+5.871,X+(s>0?b:-a),Z+5.871,G,1.689,true)
    }
    for(let j=0;j<3;j++)jardiniere(w,X+s*(3.302+j*2.614),deckFront-.708,'flowers',G,[.613,.582,.629][j])
  }
  w.walk(X,deckFront+L*n*.5,W,L*n,t=>G-t*(G-.421))
  w.draw(X,0,deckFront,0,g=>{
    for(let s of sides){
      for(let i=0;i<n;i+=2){
        g.post(s*(W/2-.199),-.466,(i+.4)*L,.131,G-i*H+.185,wash,S.Wood,9)
      }
      g.rod([s*W*.477,G-.206,-.098],[s*W*.477,.278,n*L],.12,.122,teak,8,S.Wood)
    }
    for(let j=0;j<n;j++){
      const t=G-(j+1)*H
      g.box(0,t-H*.5,(j+.5)*L,W,H+.012,L,0x832b1e,S.Coating)
      g.box(0,t-.041,(j+.5)*L+.019,W+.086,.081,L+.056,0xb6402b,S.Coating)
      if(g.near)for(let x of [-.431,-.221,0,.221,.431]){
        g.post(W*x,t-.006,(j+.691)*L,.011,.012,0x563024,S.Bronze,7,.015,.883,true)
      }
    }
  })
}
function bridges(w){
  const d=2.538,level=G,m=(deckFront+front)*.5
  // West passage, three-bay rectangular bridge hall and the landing
  // on the western bank. Leave a route through all three centre lines.
  const u=498.247,v=748.69
  crookedBridge(w,[[X-half,m],[513.93,m],[508.188,v],[u+5.708,v]],d,G)
  pier(w,u,v,11.416,5.327,level)
  w.hall(u,v,{w:9.957,d:4.176,base:0,h:3.228,deep:1,bays:3,style:'juan',
    col:GREY,wood:jade,open:true,r:.134,over:1.093,rise:1.988},0,level)
  railingLine(w,u-5.611,v+2.496,u+5.611,v+2.496,level,2.216,true)
  railingLine(w,u+5.611,v-2.471,u-5.611,v-2.471,level,2.223,true)
  crookedBridge(w,[[u-5.708,v],[489.018,v],[481.376,754.512],[478.006,754.512]],d,G)
  w.walk(476.702,754.512,3.163,3.145,G)
  w.flat(475.703,754.5,6.65,5.522,1.78,0,false)
  w.path(2.643,[454.61,754.68],[467.912,754.512],[478.661,754.512])
  // The other arm returns to the island on an angled crossing. The
  // hexagon is rotated until its openings face the two approaches.
  const e=563.281,z=741.38
  crookedBridge(w,[[X+half,m],[544.923,m],[550.32,738.519],[554.539,738.519],[557.736,z],[e-3.18,z]],d,G)
  pier(w,e,z,6.36,6.381,level)
  w.pavilion(e,z,{r:3.068,n:6,h:3.314,col:GREY,wood:jade,lanterns:true},level,PI/2)
  crookedBridge(w,[[e+3.18,z],[569.581,z],[576.622,735.176],[579.912,735.176]],d,G)
  w.flat(583.19,734.24,12.096,9.523,1.771,0,false)
  pier(w,581.5,735.176,3.176,3.841,level)
  w.path(2.431,[579.94,735.176],[585.061,735.176],[585.061,724.1],[592,716.083])
  w.flat(584.81,726.833,13.512,7.667,1.61,0,false)
  w.hall(584.81,726.833,{w:11.433,d:5.916,open:true,base:.208,style:'juan',wood:jade,bays:3,
    h:3.519,over:1.1,col:GREY,stepWidth:4.1,both:true},0,1.612)
}
export function reflectedSky(w){
  w.flat(X,718,32,39,1.48,0,false)
  tower(w)
  wharf(w)
  bridges(w)
  for(let s of sides){
    w.hill(X+s*17,682,14,31,8.2)
    w.lotus(X+s*26,762,9.183,6.036,86)
    w.lotus(X+s*12,750.306,6.131,2.071,25)
  }
  w.lotus(563,748.512,7.671,2.057,33)
  w.lotus(501,741.619,6.371,2.83,35)
  w.hill(530,648,27,30,14)
  valley(w)
  for(let [x,z,h] of [[517.103,738.624,11.84],[543.818,736.76,12.711],[574.761,729.853,9.876],[481.644,739.641,11.095]]){
    w.tree(x,z,'willow',h)
  }
  for(let [x,z,h]of [[511.082,737.896,6.824],[547.554,731.031,7.122],[515.304,733.938,6.218],[546.211,728.031,7.524]]){
    w.tree(x,z,'blossom',h)
  }
  cluster(w,515.939,728.554,3.206,'bamboo')
  grove(w,544.247,730.848,1.376,2.062,'bamboo',8,6.742)
}

// Behind the open room, the path winds up the cleft between low hills.
// The 1744 silk depicts a few small buildings and broken runs of wall.
// Details such as the grilles and choice of trees are conjectural.
function valley(w){
  const Y=1.48
  w.hill(508.103,716.571,12,14,3.423)
  w.hill(551,714.317,11.6,13.405,4.764)
  w.flat(529.5,695.377,29.528,35.87,Y,0,false)
  w.flat(529.41,676.493,17.86,11.4,Y,0,false)
  w.flat(520.42,680.409,9.18,6.041,Y,0,false)
  // Southern winding enclosure, two short wings and a round opening.
  const plain={base:.256,stepOut:1.16,stepWidth:2.731,over:1.04,h:3.451,d:5.018,bays:3,deep:1,style:'juan',
    col:GREY,wood:0x763c28,paint:false}
  w.hall(519.366,704.043,{...plain,w:9.187,d:5.541,style:'flat',plain:true},PI/2)
  w.hall(539.257,704.894,{...plain,w:10.134,h:3.577,open:true},-PI/2)
  w.hall(538.929,687.524,{...plain,w:9.198,plain:true,style:'flat'},0)
  w.hall(528.991,674.909,{...plain,w:12.348,d:6.443,inside:'tea',wood:jade,stepWidth:3.761,
    porch:.973,h:3.866,rise:2.311},0)
  // Open bench against the east facing flank of the pavilion.
  for(let s of sides){
    const x=539.257+2.513*s
    for(let j of sides){
      const z=704.894+j*3.339
      railingLine(w,x,z+s*1.421,x,z-s*1.421,Y+.256,1.411,true)
    }
  }
  fence(w,[[519.368,708.625],[519.368,711.974],[521.705,714.311]])
  piercedWall(w,[521.705,714.311],[539.37,714.311],{gate:9.584,seed:2,spacing:3.27})
  fence(w,[[539.37,714.311],[541.681,712.271],[541.681,709.827]])
  piercedWall(w,[520.494,699.572],[520.494,691.272],{seed:3})
  fence(w,[[520.494,691.272],[523.626,688.328],[523.626,684.842]])
  piercedWall(w,[523.626,684.842],[535.394,684.842],{gate:5.392,seed:4})
  fence(w,[[540.104,699.991],[540.104,698.458],[537.325,695.421]])
  w.tree(538.444,697.743,'shrub',1.487)
  w.tree(540.532,696.971,'bamboo',5.936)
  // Preserve the tracks to the two abutments behind the building.
  w.path(2.367,[545,696],[540.167,694.177],[534.346,693.357],[530.973,697.217],[528.73,705.11],[531.289,712.241],[531.289,716.769],[529.383,722.7],[530,729])
  w.path(2.235,[529,678.511],[529.018,684.842],[529.607,691.296],[530.973,697.217])
  w.path(2.284,[515.556,679.073],[520.823,679.521],[523.864,681.49],[528.895,681.235])
  w.path(2.411,[522.735,704.043],[528.73,705.11],[536.671,704.894])
  w.path(1.689,[538.929,690.439],[535.82,692.928],[533.243,694.268])
  // The group at the gate frames a receding view of the next gate.
  flowerBed(w,525.642,717.534,2.453,1.639,.188,24,1.913)
  cluster(w,534.683,719.46,3.458,'bamboo',1.362)
  w.tree(541.237,720.448,'elm',11.28)
  w.tree(544.343,716.618,'maple',8.961)
  grove(w,518.413,718.504,2.198,2.492,'bamboo',7,6.01)
  grove(w,539.234,721.37,3.11,1.82,'shrub',6,1.62)
  w.tree(523.413,721.751,'blossom',6.776)
  w.tree(516.453,725.291,'pine',10.223)
  cluster(w,536.658,711.988,2.23,null,-.8)
  flowerBed(w,525.914,710.599,2.315,1.743,.226,21)
  w.tree(522.588,711.749,'blossom',5.675)
  grove(w,532.479,702.426,1.046,.922,'shrub',5,1.19)
  w.tree(533.971,700.826,'pine',7.237)
  cluster(w,524.332,696.038,2.436,'bamboo',-.58)
  grove(w,522.123,690.748,1.197,.984,'shrub',5,1.591)
  w.tree(532.127,688.078,'blossom',4.784)
  w.tree(522.283,683.587,'elm',9.015)
  w.tree(533.236,681.032,'pine',7.453)
  w.tree(536.012,683.932,'shrub',1.971)
  jardiniere(w,526.224,679.413,'flowers',Y,.608)
  jardiniere(w,531.763,679.413,'flowers',Y,.608)
}
