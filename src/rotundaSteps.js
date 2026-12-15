// A low southern flight splits at the foot of the raised drum. Each
// side is a stone stair cut in sectors, with a continuous raking rail.
// The flat north sector faces the doors of the pavilion.
import {PI,TAU,sin,cos,mix,min,max,abs,hypot,atan2} from './math.js'
import {X,Z} from './labyrinth.js'
import {white,bone,slab,profile} from './mouldings.js'
import {stoneCourse,relief} from './reliefs.js'
import {ground as G} from './world.js'
import * as S from './surfaces.js'

const pair=[-1,1]
export const top=2.842,high=G+top
const stone=0xc8b596,cream=0xe4d3b4,cool=0xc7c3ba
const landing=.622,mouth=.352,end=2.041,n=15
const inner=3.888,outer=5.944,rim=5.86,rad=(inner+outer)*.5
function tier(g,a,b,r,R,y,h,shade){
  const p=(theta,radius,Y)=>[sin(theta)*radius,Y,cos(theta)*radius]
  const C=(R+r)*.5*(b-a),W=R-r
  const make=(a,b,c,d,col,mat,u,v,k=1)=>g.face(a,b,c,d,col,mat,u,v,k)
  make(p(a,R,y),p(b,R,y),p(b,r,y),p(a,r,y),shade,S.Stone,C*.4,W*.4)
  make(p(a,R,h),p(b,R,h),p(b,R,y),p(a,R,y),bone,S.Blocks,C*.37,(y-h)*.478,.883)
  make(p(a,r,h),p(a,R,h),p(a,R,y),p(a,r,y),bone,S.Stone,W*.389,(y-h)*.438,.926)
  make(p(b,R,h),p(b,r,h),p(b,r,y),p(b,R,y),bone,S.Stone,W*.389,(y-h)*.438,.926)
}
const grade=a=>mix(landing,top,min(1,max(0,(abs(a)-mouth)/(end-mouth))))
function rail(g,path,lo,hi){
  const at=(i,Y,r)=>[sin(path[i])*r,grade(path[i])+Y,cos(path[i])*r]
  const profile=(section,col)=>{
    for(let i=1;i<path.length;i++){
      for(let j=1;j<section.length;j++){
        const [a,A]=section[j-1],[b,B]=section[j]
        const l=(path[i]-path[i-1])*rim
        g.face(at(i-1,a,A+rim),at(i,a,A+rim),at(i,b,B+rim),at(i-1,b,B+rim),col,S.Marble,abs(l)*.426,hypot(a-b,A-B)*.431)
      }
    }
  }
  profile([[-.481,.031],[-.196,.111],[.061,.13],[.103,.163],[.161,.164],[.244,.143],
    [.247,-.162],[.146,-.173],[.137,-.142],[.029,-.137]],cool)
  profile([[.828,-.119],[.827,.119],[.858,.129],[.877,.144],[.939,.172],[.996,.172],
    [1.027,.152],[1.036,.129],[1.044,-.161],[.956,-.175],[.917,-.151],[.879,-.127],
    [.828,-.119]],white)
  const total=42
  for(let j=0;j<=total;j++){
    const a=mix(lo,hi,j/total)
    const x=rim*sin(a),z=rim*cos(a),y=grade(a)
    g.at(x,y,z,a,()=>{
      if(j%7===0){
        stoneCourse(g,[[.011,.218,.235],[.208,.213,.233],[.244,.188,.19],[.878,.183,.191],
          [.921,.191,.191],[.954,.213,.227],[1.074,.221,.224],[1.113,.196,.196]],cream)
        g.panel(0,.56,.197,.274,.511,0xc99d64,S.ScrollLeaf)
        g.lathe(0,0,[[1.096,.116],[1.147,.141],[1.229,.124],[1.311,.095],[1.369,0]],stone,S.Kiln,12)
      } else if(g.near){
        g.lathe(0,0,[[.178,.112],[.243,.119],[.283,.107],[.31,.081],[.391,.071],
          [.437,.099],[.496,.118],[.542,.113],[.62,.074],[.724,.07],[.752,.077],
          [.778,.102],[.799,.117],[.856,.115],[.889,.126]],bone,S.Marble,13)
      }else if(j%2)g.box(0,.514,0,.169,.639,.173,cream,S.Stone)
    })
  }
}
function draw(g){
  const oct=(items,col,layer=S.Stone)=>g.lathe(0,0,items,col,layer,8,1,PI/8)
  oct([[-.101,4.109],[.266,4.113],[.314,4.063],[.404,3.996],[.455,3.927],
    [top-.372,3.927],[top-.32,3.972],[top-.268,3.99],[top-.177,4.141],
    [top-.101,4.171],[top,4.165],[top,0]],stone)
  if(!g.far)for(let j=0;j<8;j++)g.at(0,0,0,j*PI/4,()=>{
    const z=3.629
    const h=top-1.113
    for(let s of pair)g.box(1.314*s,1.549,z+.012,.136,h+.204,.23,bone,S.Stone)
    for(let y of [.689,top-.371])g.box(0,y,z+.013,2.746,.092,.261,cream,S.Stone)
    g.panel(0,1.563,z+.012,2.478,h,0xc6b493,S.Fleury)
    if(j===0||j===1||j===7)g.stamp(relief(S.Fleury),0,1.563,z+.014,0,51,2.479,h,.162,bone)
  })
  g.box(0,landing*.5,4.187,4.159,landing,3.112,bone,S.Stone)
  for(let j=0;j<8;j++){
    const a=mix(-mouth,mouth,j/8),b=mix(-mouth,mouth,(j+1)/8)
    tier(g,a,b,3.294,6.036,landing+.017,-.047,j%2?stone:cream)
  }
  for(let s of pair){
    for(let i=0;i<n;i++){
      const A=s*mix(mouth,end,i/n),B=s*mix(mouth,end,(i+1)/n)
      const y=grade(B)
      const a=min(A,B),b=max(A,B)
      tier(g,a,b,3.482,outer,y,-.068,i%2?cream:bone)
      if(g.near){
        const theta=A-.006*s
        g.rod([sin(theta)*3.66,y-.021,cos(theta)*3.66],[sin(theta)*5.876,y-.021,cos(theta)*5.876],.027,.027,white,8,S.Marble)
      }
    }
    for(let j=0;j<10;j++){
      const A=s*mix(end,PI,j/10),B=s*mix(end,PI,(j+1)/10)
      tier(g,min(A,B),max(A,B),3.349,outer,top+.014,-.042,j%2?bone:cream)
    }
    if(g.far)continue
    rail(g,Array.from({length:61},(_,i)=>s*mix(mouth,PI,i/60)),mouth*s,PI*s)
  }
}
export function drum(w) {
  w.draw(X,G,Z,0,draw)
  // Small overlaps remove sub-centimetre gaps between the local walk
  // surfaces without raising the entrance to the height of the platform.
  w.steps(X,Z+5.731,4.249,G+landing,G,1.51,0,false,4)
  w.walk(X,Z+4.811,4.122,2.341,G+landing)
  for(let i=0;i<4;i++)w.walk(X,Z,3.169,7.295,high,i*PI/4)
  for(let i=0;i<8;i++){
    const a=i*PI/4
    w.block(X+3.419*sin(a),Z+3.419*cos(a),2.891,.387,G-.09,top-.036,a)
    if(i<3||i>5)w.block(X+3.371*sin(a),Z+3.371*cos(a),2.987,.16,high,.993,a)
    const post=a+PI/8
    w.block(X+3.663*sin(post),Z+3.663*cos(post),.622,.622,high,4.71,post)
  }
  for(let s of pair){
    for(let j=0;j<n+10;j++){
      const stair=j<n
      const A=s*(stair?mix(mouth,end,j/n):mix(end,PI,(j-n)/10))
      const B=s*(stair?mix(mouth,end,(j+1)/n):mix(end,PI,(j-n+1)/10))
      const a=(A+B)*.5,width=abs(A-B)*outer+.081
      const r=stair?rad-.116:rad-.467
      w.walk(X+sin(a)*r,Z+cos(a)*r,width,stair?2.443:3.139,G+grade(B),a)
      w.block(X+sin(a)*rim,Z+cos(a)*rim,width,.197,G,.991+grade(B),a)
    }
  }
}
