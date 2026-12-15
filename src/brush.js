// Coppiced bushes in three different habits. The wood and the positions
// of the leaf fans are the same for the close and intermediate models.
import { Draft } from './mesh.js'
import { floor,clamp,sin,cos,PI,hypot,random,mix,tint,unit } from './math.js'

function habit(i,fine) {
  const g=new Draft()
  const rng=random(38187+3679*i),detail=random(17957+5478*i)
  const r=(a,b)=>mix(a,b,rng()),d=(a,b)=>mix(a,b,detail())
  const tone=[0x8ba949,0x799550,0x8d9c47][i]
  const wood=[0x664e33,0x564833,0x6b5537][i]
  const forward=(p,a,l,h)=>[p[0]+l*cos(a),p[1]+h,p[2]+l*sin(a)]
  function shoot(p,yaw,pitch,len,w,light,specimen,individual){
    const x=cos(yaw),z=sin(yaw),c=cos(pitch),s=sin(pitch)
    const lean=d(-.649,.606),cu=cos(lean),su=sin(lean)
    const id=g.count,cols=fine?2:1,rows=individual?2:fine?3:1
    const out=unit(p[0],.541*(p[1]-2.09),p[2])
    const color=tint(tone,light),side=detail()>.5?1:-1
    const shade=clamp(.414+.058*p[1]+.049*hypot(p[0],p[2]),.472,.973)
    for(let v=0;v<=rows;v++)for(let u=0;u<=cols;u++){
      const t=v/rows,h=(u/cols-.5)*w
      const arc=(individual?.173:.209)*len*sin(PI*t)
      const depth=t*len*c-(arc+su*h)*s,span=h*cu
      const y=t*len*s+(arc+su*h)*c-.26*h*h/w
      const normal=unit(.519*out[0]+x*(.246+.61*t-.479*s)-h*z,
        .341+.398*out[1]+.274*c+.399*t,.519*out[2]+z*(.246+.61*t-.479*s)+h*x)
      g.v(p[0]+depth*x-span*z,p[1]+y,p[2]+depth*z+span*x,
        ...normal,color,specimen,.5+(u/cols-.5)*side,1-t,shade*(.839+.207*t))
      const j=id+v*(cols+1)+u
      if(u&&v)g.quad(j-cols-2,j-cols-1,j,j-1)
    }
  }
  function tip(p,a,e,hue,len) {
    const L=len*(i===1?1.112:.971)
    for(let j=0;j<3;j++){
      const q=a+(j-1)*d(.567,1.405)
      const l=L*d(.937,1.437)*(fine?.539:1)
      const b=(j===1?e:d(-.419,.958))
      shoot(p,q,b,l,l*d(.73,1.136),hue*d(.842,1.138),13,false)
    }
    if(fine)for(let s=0;s<3;s++){
      const angle=a+(s-1)*d(.638,1.37),b=d(-.376,1.197)
      const q=forward(p,angle,L*cos(b),L*sin(b))
      g.rod(p,q,.017,.006,0x78653d,4,0,.757)
      for(let k=0;k<10;k++){
        const t=(k+.331)/10
        const root=p.map((x,j)=>mix(x,q[j],t))
        const phi=angle+(k%2?1:-1)*d(.31,1.381)
        const l=d(.235,.501)*(1.041-.19*t)
        const s=i===1?8+floor(detail()*4):floor(detail()*4)
        shoot(root,phi,d(-.997,1.091),l,l*d(.384,.713),hue*d(.792,1.37),31+s,true)
      }
    }
  }
  const stalks=[11,8,13][i]
  for(let j=0;j<stalks;j++){
    const a=j*2.39997+r(-.321,.412)
    const spread=((j+.641)/stalks)**.567
    const R=spread*[3.631,2.94,4.233][i]*r(.871,1.216)
    const height=[5.753,6.513,5.049][i]*(1.-.476*spread**1.78)*r(.863,1.128)
    const turn=r(-.617,.438),skew=r(-.255,.122)
    function trunk(t){
      const L=R*(.073+.895*t**1.34)+.29*sin(t*PI)*cos(a*5.4)
      return forward([.086*cos(j),-.08,.069*sin(a*7)],a+t*turn,L,
        height*(t+.176*sin(PI*t)+skew*t*t))
    }
    let old=trunk(0)
    for(let q=1;q<=6;q++){
      const t=q/6
      const p=trunk(t)
      g.rod(old,p,.14-.118*(t-1/6),.141-.118*t,wood,fine?7:4,0,.524+.271*t)
      if(q>1){
        const az=a+(q%2?1:-1)*r(.388,1.47)
        const side=forward(p,az,r(.866,1.455),r(.187,1.163))
        const next=forward(side,az+r(-.831,.712),r(.383,.772),r(.115,.73))
        g.rod(p,side,.057,.032,wood,fine?5:3,0,.684)
        g.rod(side,next,.031,.009,wood,fine?4:3,0,.718)
        const brightness=r(.792,1.232)*(.79+.31*t)
        tip(next,az,r(.229,1.172),brightness,r(.841,1.372))
        tip(side,az+1.98,r(-.072,.811),brightness,r(.628,1.247))
      }
      if(q>3)tip(p,a+t*turn,r(.502,1.254),r(.889,1.167),r(1.149,1.487))
      old=p
    }
  }
  return g.geometry()
}
export function brush(){
  return [0,1,2].map(i=>[habit(i,false),habit(i,true)])
}
