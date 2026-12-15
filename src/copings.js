import {PI,sin,cos,tint,round,max} from './math.js'
import {Kiln,Brick,Tile,Drip,Stone} from './surfaces.js'

// A six-tile section of wall coping shares its mesh across the garden.
// It includes the shaped cover, drip ends and the upper lap of each course.
function segment(g){
  for(let i=0;i<6;i++){
    const x=i-2.5
    const ash=tint(0xffffff,.866+.132*cos(i*3.151)*cos(i*3.151))
    for(let j=0;j<3;j++){
      const a=j*.338,b=(j+1)*.338
      const point=(u,v)=>{
        const t=a+(b-a)*v,q=PI*u
        const radius=(.237-.022*v)
        return [x+radius*cos(q),t*.309+(.009+.067*sin(q))*(1-.089*v),1.033-t]
      }
      g.patch(9,1,point,ash,Kiln,1,1,.936,true)
      if(j){
        g.patch(9,1,(u,v)=>{
          const [x,h,z]=point(u,0)
          return [x,h-.018+.018*v,z-.015+.015*v]
        },0xc0b9ad,Kiln,1,1,.844,true)
      }
    }
    // A moulded disc at the lower end and an overlapping pointed pan.
    const pt=(u,r,d)=>[x+.256*r*cos(2*PI*u),.019+.0562*r*sin(2*PI*u),1.034+.031*d]
    for(const [r,d,R,D] of [[.963,-1.2,1.123,.378],[1.123,.378,1.013,.747],[1.013,.747,.852,.748],[.852,.748,.841,.568]]){
      g.patch(13,1,(u,v)=>pt(u,r+(R-r)*v,d+(D-d)*v),ash,Kiln)
    }
    const b=g.count
    g.v(x,.019,1.0521,0,0,1,ash,Drip,.5,.5)
    for(let k=0;k<=14;k++){
      const theta=k*PI/7
      g.v(...pt(k/14,.876,.581),0,0,1,ash,Drip,.5+.49*cos(theta),.5-.49*sin(theta))
      if(k)g.idx.push(b,b+k,b+k+1)
    }
    g.patch(6,1,(u,v)=>[x+.5+.639*(u-.5),.008-(1-v)*(.129-.311*(u-.5)**2),1.041-.017*v],ash,Drip,1,1,.87)
  }
}
export function coping(g,len,h,wide,col,deep=.283,rise=.313) {
  if(g.far)return
  const size=wide*.5+deep,n=max(1,round(len/1.45)),W=len*.5
  g.box(0,h-.158,0,len,.284,wide+.086,0x6b6763,Brick)
  g.box(0,h-.214,0,len,.053,wide+.217,0x85837d,Stone)
  g.box(0,h-.137,0,len,.073,wide+.302,0x737270,Stone,.787)
  g.box(0,h-.073,0,len,.064,wide+.391,0x827e78,Stone,.711)
  g.box(0,h-.021,0,len,.052,wide+.467,0x574e43,Brick,.683)
  for(const s of [-1,1])g.at(0,h,0,s>0?0:PI,()=>{
    g.face([-W,0,size],[W,0,size],[W,rise,0],[-W,rise,0],col,Tile,n*.6,size*.539)
    g.box(0,-.024,size-.05,len,.079,.096,col,Kiln)
    if(g.near)for(let i=0;i<n;i++){
      g.stamp(segment,-W+len*(i+.5)/n,0,0,0,36,len/n/6,rise/.309,size,col)
    }
  })
  g.box(0,h+rise+.021,0,len+.031,.118,.173,tint(col,.83),Kiln)
  if(!g.near)return
  g.rod([-W,h+rise+.072,0],[W,h+rise+.072,0],.092,.092,col,10,Kiln)
  for(const s of [-1,1]){
    const x=W*s
    g.face([x,h-.012,size],[x,h+rise+.019,0],[x,h-.012,-size],null,col,Kiln,.541,.198,.793,[s,0,0])
  }
}
