import {PI,TAU,sin,cos,sqrt,abs,mix} from './math.js'
import * as S from './surfaces.js'
import {profile,slab,curve,bone,white,volute} from './mouldings.js'
import {vessel} from './orders.js'

const purple=0x724f65,cream=0xe3cba5,gilded=0xdcb15d,honey=0xc2975d,purple2=0x604a5f
// Convex ribs at each return meet the little lantern. Successive rows
// are overlapped from top to bottom like radial sheets of glazed tiles.
export function dome(g,Y){
  const R=4.417,a=PI/8,cap=R*sin(a),Z=R*cos(a),rise=2.817
  const at=(u,t,offset=0)=>{
    const theta=t*1.396
    const f=cos(theta),x=2*u-1
    const bulge=.053*sin(PI*u)
    const delta=offset+.127*abs(x)**16
    return [x*f*cap,Y+rise*sin(theta)+delta*sin(theta),Z*f*(1+bulge)+delta*f]
  }
  const base=(path,col,mat=S.Stone)=>g.lathe(0,0,path.map(([y,r])=>[y+Y,r]),col,mat,8,1,a)
  base([[-.399,4.007],[-.342,4.371],[-.293,4.419],[-.278,4.474],[-.21,4.512],
    [-.115,4.685],[-.05,4.711],[.097,4.589],[.104,4.516],[.173,4.412]],honey,S.Kiln)
  for(let i=0;i<8;i++)g.at(0,0,0,i*PI/4,()=>{
    const M=g.near?30:11,N=g.near?19:9
    g.patch(M,N,at,i%2===1?purple:purple2,S.Kiln,1.334,1.659)
    if(g.far)return
    const line=(u,r)=>Array.from({length:N+1},(_,j)=>at(u,j/N,r))
    g.pipe(line(1,.046),.111,gilded,10,S.Bronze)
    g.pipe(line(.963,.029),.061,honey,8,S.Kiln)
    g.pipe(line(.033,.029),.061,honey,8,S.Kiln)
    const leaves=g.near?17:6
    for(let j=1;j<leaves;j++){
      const u=j/leaves
      g.pipe(line(u,.014),.029,0x85586c,6,S.Kiln)
    }
    if(g.near){
      for(let j=1;j<=17;j++){
        const t=j/18
        const course=Array.from({length:25},(_,k)=>at(k/24,t,.001))
        g.pipe(course,.018,j%2?0x5e4153:0x6a4b59,5,S.Kiln)
      }
    }
    // Rolled leaves at the spring of the cupola.
    g.at(0,Y-.057,Z+.306,0,()=>{
      for(let s of [-1,1]){
        const wave=curve([[.107,.61],[.43,.487],[.914,.156],[1.271,.147],[1.641,.42],[1.466,.717],[1.288,.684],[1.231,.527],[1.411,.488]],5)
        g.pipe(wave.map(([x,y])=>[s*x,y,-.237*y]),.062,gilded,8,S.Bronze)
        if(g.near)volute(g,1.073*s,.334,-.042,.208,.423*s,s,honey)
      }
      g.box(0,.014,-.144,cap*2+.251,.198,.425,cream,S.Kiln)
      g.rod([0,.311,-.391],[0,.311,.023],.371,.312,honey,g.near?21:10,S.Kiln)
      g.panel(0,.31,.026,.468,.497,0xf4d79d,S.EnamelShell)
      if(g.near){
        for(let j=0;j<17;j++)g.box((j-8)*.203,-.121,.021,.111,.186,.194,gilded,S.Kiln)
        vessel(g,0,.588,-.137,.564,gilded,true)
      }
    })
  })
  base([[2.616,.923],[2.711,1.003],[2.762,1.159],[2.841,1.137],[2.873,.897],
    [2.929,.852],[3.249,.809],[3.337,.974],[3.436,.988],[3.644,.411],[3.682,0]],honey,S.Bronze)
  if(g.far)return
  for(let i=0;i<8;i++)g.at(0,0,0,i*PI/4,()=>{
    g.box(0,Y+3.103,.774,.512,.377,.107,0x523d36,S.Wood)
    for(let s of [-1,1])g.post(s*.234,Y+2.866,.849,.049,.576,gilded,S.Bronze,8)
  })
  vessel(g,0,Y+3.572,0,1.207,gilded,true)
}
