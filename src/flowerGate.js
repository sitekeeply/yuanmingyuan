// The garden door between the north court of Xieqiqu and the maze.
// Both elevations have a deep reveal. Open leaves sit on hinge pins so
// that the passage between the two gardens is continuous.
import {X} from './labyrinth.js'
import {ground as G} from './world.js'
import {PI,TAU,cos,sin,mix,abs,round} from './math.js'
import {gable} from './frontispiece.js'
import {pillar,vessel} from './orders.js'
import {slab,profile,volute,white,bone,curve} from './mouldings.js'
import {castOrnament} from './carving.js'
import {glassFan} from './grilles.js'
import {stoneCourse,relief} from './reliefs.js'
import * as S from './surfaces.js'

const brass=0xcba75d,ivory=0xdac699,red=0x832f20,russet=0x8a412d
const pale=0xdbbe83,light=0xf2dbab
const pair=[-1,1]
const R=1.921,H=4.196,A=3.835,L=6.938,angle=PI*.5-.081
const lion=castOrnament('lion',S.Marble,11,43)
const boss=castOrnament('mascaron',S.Bronze,7,18)

function carvedLeaf(g) {
  const w=R-.156,h=H-.197,r=w/2
  g.box(0,0,0,w,h,.131,red,S.Wood)
  for(let t of pair){
    g.box(r*t,0,0,.151,h+.058,.211,red,S.Wood)
    g.box(0,t*(h*.5-.162),0,w,.383,.201,red,S.Wood)
  }
  for(let j=0;j<2;j++)g.at(0,0,0,j*PI,()=>{
    if(g.far)return
    const interiorW=r-.156
    for(const [v,b,c,pattern] of [[-.098,1.258,0xc6a664,S.Fleury],[1.489,.203,0xb16339,S.Swag],[-1.547,.157,0x953c25,S.Swag]]){
      g.panel(0,v,.068,interiorW*2,b*2,c,pattern)
      for(let s of pair){
        g.box(interiorW*s,v,.094,.067,2*b+.069,.121,russet,S.Wood)
        g.box(0,v+s*b,.098,2*interiorW,.074,.124,russet,S.Wood)
        g.box((interiorW-.057)*s,v,.102,.039,2*b-.089,.041,brass,S.Bronze)
        g.box(0,v+s*(b-.056),.1,2*interiorW-.084,.041,.039,brass,S.Bronze)
      }
    }
    g.box(0,-.078,.098,1.288,1.637,.127,0x862d1b,S.Wood)
    if(!g.near)return
    for(const s of pair){
      g.box(0,1.277*s-.072,.132,w,.138,.066,red,S.Coating)
      g.box(0,.774*s-.073,.161,1.26,.044,.054,brass,S.Bronze)
      g.box(s*.611,-.073,.159,.048,1.562,.055,brass,S.Bronze)
      for(let y of [-1.865,-1.356,1.238,1.867]){
        for(let k=-2;k<=2;k++)g.orb(.329*k,y,.105,.041,.039,.041,brass,S.Bronze,9,6)
      }
    }
    // Repoussé ring pull on a lobed metal backing.
    const path=Array.from({length:76},(_,i)=>{
      const a=i/76*TAU,k=.494+.061*cos(8*a)+.022*cos(16*a)
      return [k*cos(a),k*sin(a)-.071]
    })
    slab(g,path,.195,.043,0x765536,S.Bronze)
    g.pipe([...path,path[0]].map(([x,y])=>[x,y,.195]),.022,brass,8,S.Bronze)
    if(!j){
      for(let i=0;i<4;i++)g.orb(0,-.013+.014*i,.188,.127-i*.019,.136-i*.021,.06+.025*i,brass,S.Bronze,13,8)
      return
    }
    g.stamp(boss,0,.001,.197,0,37,.319,.336,.313,0xb28a48)
    g.rod([0,-.098,.199],[0,-.098,.377],.037,.032,0x9c6a33,11,S.Bronze)
    g.pipe(Array.from({length:65},(_,j)=>{
      const a=TAU*j/64,t=sin(a)
      return [.217*cos(a),.217*t-.315,.429-.057*t**7+.01*cos(a)]
    }),.023,brass,15,S.Bronze)
  })
}
function sillLion(g,x){
  g.at(x,0,1.678,0,()=>{
    stoneCourse(g,[[-.047,.491,.634],[.113,.479,.611],[.171,.413,.552],
      [.219,.377,.5],[.314,.347,.47],[.628,.339,.479],[.701,.371,.523],
      [.743,.441,.579],[.807,.426,.58],[.872,.383,.539]],0xb19868)
    if(!g.near)return
    g.stamp(lion,0,.872,0,-.063*x,139,(x>0?1:-1)*.434,.442,.46,0x9a7158)
    g.panel(0,.466,.49,.604,.303,bone,S.Swag)
    g.orb((x>0?1:-1)*-.194,1.046,.373,.176,.181,.174,0xb59668,S.Stone,12,9)
  })
}
function door(g) {
  const n=g.near?64:20
  const arc=Array.from({length:n+1},(_,i)=>[-R*cos(PI*i/n),H+R*sin(PI*i/n)])
  const top=[[A,H],[A,L],[-A,L],[-A,H]]
  slab(g,[...arc,...top],.567,1.134,ivory,S.Stone)
  for(let s of pair){
    const X=(A+R)*.5*s
    g.box(X,H/2-.086,0,A-R,H+.172,1.138,ivory,S.Stone)
    g.at(s*(R-.124),0,.472,s*angle,()=>{
      g.at(-s*(R-.126)*.5,H*.5+.011,0,0,()=>carvedLeaf(g))
      for(let y of [.211,1.069,3.163,3.889]){
        g.post(0,y-.115,0,.092,.236,brass,S.Bronze,13,.086,1,true)
        if(g.near)for(let k of pair){
          g.box(-.248*s,y,k*.119,.491,.089,.036,0x855935,S.Bronze)
          g.orb(-.494*s,y,k*.118,.053,.057,.028,brass,S.Bronze,9,5)
        }
      }
    })
    if(!g.far)sillLion(g,3.461*s)
  }
  glassFan(g,0,H-.011,0,R,R,15)
  g.box(0,H-.031,0,R*2+.119,.15,.823,0x772b20,S.Wood)
  g.box(0,.031,0,2*R,.127,1.863,bone,S.Marble)
  for(let t of pair)g.at(0,0,.571*t,t>0?0:PI,()=>{
    if(!g.far){
      profile(g,arc,[[0,-.054],[.009,.112],[.066,.164],[.118,.173],[.156,.108],
        [.189,.138],[.226,.214],[.379,.214],[.412,.097],[.493,.086],[.511,-.019]],white)
      profile(g,arc,[[.227,.202],[.253,.246],[.276,.243],[.281,.204]],brass,S.Bronze)
      const p=arc.map(([x,y])=>[x*1.347,H+(y-H)*1.302])
      profile(g,p,[[-.094,-.018],[-.048,.131],[-.017,.148],[.119,.058],[.163,-.036]],pale)
      for(let s of pair){
        g.box(s*(R+.229),H*.5,0,.456,H,.364,bone,S.Stone)
        g.box(s*(R+.23),H*.5,.179,.224,H,.084,white,S.Marble)
        g.box(s*(R+.228),H*.5,.211,.14,H,.041,ivory,S.Stone)
        for(let y of [.277,H-.188]){
          g.at(s*(R+.239),y,0,0,()=>stoneCourse(g,[[-.252,.271,.218],[-.103,.319,.258],
            [-.058,.357,.262],[.077,.359,.28],[.146,.316,.234],[.203,.29,.222]],white))
        }
        g.at(3.34*s,0,0,0,()=>{
          stoneCourse(g,[[-.234,.59,.552],[.249,.593,.56],[.307,.539,.474],
            [.736,.531,.469],[.799,.564,.521],[.831,.548,.511],[.902,.457,.426]],white)
          pillar(g,0,.856,.224,4.854,.289)
          stoneCourse(g,[[5.702,.456,.675],[5.803,.518,.73],[5.874,.528,.747],
            [5.973,.449,.674],[6.652,.413,.633],[6.739,.48,.732],[6.817,.586,.843],
            [6.889,.63,.873],[6.993,.592,.829]],bone)
          g.panel(0,6.305,.671,.718,.669,0xe7c582,S.Fleury)
          g.stamp(relief(S.Fleury),0,6.303,.676,0,35,.718,.669,.118,0xcda45b)
        })
      }
      g.stamp(boss,0,6.372,.226,0,79,.483,.465,.368,0xa17448)
      g.box(0,6.448,.063,.416,.749,.327,0xaf835f,S.Marble)
    }
    if(t>0)gable(g,0,L,.001,7.492,2.899)
    if(!g.far){
      const shape=[[-3.65,.386],[-3.081,.681],[-2.159,.893],[-1.687,1.648],
        [-.666,2.513],[0,2.872],[.666,2.513],[1.687,1.648],[2.159,.893],[3.081,.681],[3.65,.386]]
      const line=curve(shape,6)
      g.pipe(line.map(([x,y])=>[x,y+L,.021]),.052,brass,7,S.Bronze)
      volute(g,-3.192,L+.341,.123,.565,.207,1)
      volute(g,3.192,L+.341,.123,.565,PI-.207,-1)
      if(t<0){
        g.panel(0,L+1.159,.003,1.818,1.667,white,S.Rosette)
        g.stamp(relief(S.Rosette),0,L+1.159,.007,0,55,1.821,1.663,.184,ivory)
      }
    }
  })
  for(let s of pair)vessel(g,s*1.519,L+2.136,.003,.811,brass,true)
}

function outerPanel(g) {
  const path=[[-1.38,-.884],[1.38,-.884],[1.641,-.631],[1.641,.624],[1.381,.898],
    [-1.376,.898],[-1.649,.621],[-1.649,-.623],[-1.38,-.884]]
  slab(g,path.slice(1),.077,.092,0xd6b177,S.Stucco)
  profile(g,[path[7],...path,path[1]],[[0,.043],[.012,.111],[.057,.134],[.096,.08]],0xae8352)
  for(let j of [-1,1])for(let k of [-1,1]){
    const segment=curve([[.83,.71],[1.132,.598],[1.294,.691],[1.423,.553],[1.282,.419],[1.173,.475],[1.191,.534]],5)
    g.pipe(segment.map(([x,y])=>[j*x,k*y,.094]),.043,0xc19154,6,S.Stucco)
  }
  g.panel(0,0,.093,1.831,1.461,0xf1c379,S.Rosette)
  for(let s of pair)g.box(s*.935,.003,.092,.039,1.487,.064,0xd4a76b,S.Stone)
  for(let s of pair)g.box(0,.746*s,.094,1.893,.038,.07,0xd4a76b,S.Stone)
}
// Roughcast yellow perimeter wall, with chamfered inset stone panels.
function wing(w,s) {
  const L=55-A,n=12,b=L/n
  const center=X+s*(A+L/2)
  w.block(center,137,L,.559,G-.761,5.091)
  for(let j=0;j<3;j++){
    w.draw(X+s*(A+(j*4+2)*b),G,137,PI,g=>{
      const W=b*4
      g.box(0,1.944,0,W+.02,5.186,.561,0xd3ba87,S.Stucco)
      g.box(0,4.541,0,W+.03,.254,.746,0xdabe89,S.Stone)
      if(g.far)return
      g.box(0,4.718,0,W+.011,.159,.926,0x976743,S.Kiln)
      g.box(0,.149,0,W+.037,.569,.691,0xb2a587,S.Blocks)
      for(let i=0;i<4;i++){
        const u=(i-1.5)*b
        for(let k of pair)g.at(u,2.751,k*.284,k>0?0:PI,()=>{
          if(g.near)g.stamp(outerPanel,0,0,0,0,131)
          g.panel(0,0,.004,3.025,1.721,0xedc487,S.Swag)
        })
        const x=u-.5*b*s
        g.box(x,2.778,0,.269,3.341,.712,0xe2c18c,S.Stucco)
        g.box(x,4.289,0,.381,.228,.806,ivory,S.Stone)
      }
    })
  }
}

function forecourt(g) {
  const r=5.403,m=g.near?12:4
  for(let j=0;j<m;j++){
    const inner=j/m*r,outer=inner+r/m
    const n=round(PI*outer/.387)
    const sample=(u,r,y)=>[r*cos(PI*u),y,r*sin(PI*u)]
    for(let i=0;i<n;i++){
      const a=(i+.005)/n,b=(i+.995)/n
      const y=.037+.003*cos(19*i+7*j)
      const v=inner+.003,w=outer-.004
      g.face(sample(a,v,y),sample(b,v,y),sample(b,w,y),sample(a,w,y),j===m-1?0xc9bd9e:i%3?0xad7862:0xb78871,
        j===m-1?S.Stone:S.Fired,.283,.289,1,[0,1,0])
    }
  }
}
export function flowerDoor(w) {
  w.flat(X,134.557,17.543,5.913,G,0,false)
  w.walk(X,137,3.918,1.847,G+.083)
  w.draw(X,G,137,PI,door)
  w.draw(X,G,137,PI,forecourt)
  w.roofs.push({x:X,z:137,w:A*2,d:1.875,a:0,col:0xca9657})
  w.orchard??=[]
  for(let s of pair){
    wing(w,s)
    const x=X+s*(A+R)*.5
    w.block(x,137,A-R,1.967,G,7.325)
    w.block(X+s*3.459,135.365,.967,1.246,G,2.083)
    w.block(X+s*1.723,135.61,.263,1.832,G,4.211,-s*.081)
    for(let j=0;j<5;j++){
      w.orchard.push([X+s*(7.856+j*7.163),132.288+(j%2)*1.201,j%2?'elm':'shrub',j%2?5.319:1.443])
      w.orchard.push([X+s*(9.73+j*7.156),132+(j%2)*1.61,'shrub',1.977])
    }
  }
}
