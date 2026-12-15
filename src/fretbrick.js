// Two carved brick bands for the low garden walls. Lay the fret out
// diagonally and bake the height, tangent slopes and cavity shadow once.
import {TAU,sin,cos,hypot,max} from './math.js'
import * as S from './surfaces.js'
export function brickPatterns(canvas,save) {
  const N=512
  function bake(layer){
    const heights=canvas.getImageData(0,0,N,N),p=heights.data
    const base=new Float32Array(N*N)
    for(let i=0;i<base.length;i++)base[i]=p[i*4]/255
    const h=(x,y)=>base[(x&511)+512*(y&511)]
    const r=layer===S.FretBrick?4:9
    for(let i=0,y=0;y<N;y++)for(let x=0;x<N;x++,i++){
      let u=0,v=0,e=0,a=0
      for(let j=1;j<=r;j+=2){
        const l=h(x-j,y),b=h(x+j,y),t=h(x,y-j),d=h(x,y+j)
        u+=(l-b);v+=(t-d)
        e+=l+b+t+d;a++
      }
      const z=base[i]*.59+e*.1025/a
      const f=116/hypot(u,v,a*.831)
      p[i*4]=128+u*f
      p[i*4+1]=128+v*f
      p[i*4+2]=255*z
      p[i*4+3]=242-221*max(0,e*.25/a-z)
    }
    canvas.putImageData(heights,0,0)
    save(layer)
  }
  function clear(){
    canvas.fillStyle='#242424'
    canvas.fillRect(0,0,512,512)
    canvas.lineJoin='miter'
  }
  canvas.save()
  clear()
  const engrave=(width,col)=>{
    canvas.strokeStyle=col
    canvas.lineWidth=width
    canvas.beginPath()
    for(let i=-2;i<6;i++)for(let j=-2;j<6;j++){
      if((i+j)%2)continue
      const p=(a,b)=>[i*128+(a-b)*16,j*128+(a+b)*16]
      for(let s=0;s<4;s++){
        const point=(x,y)=>{
          const a=x*cos(s*TAU/4)-y*sin(s*TAU/4)
          const b=y*cos(s*TAU/4)+x*sin(s*TAU/4)
          return p(a,b)
        }
        canvas.moveTo(...point(0,0))
        canvas.lineTo(...point(2,0))
        canvas.lineTo(...point(2,-2))
        canvas.lineTo(...point(4,-2))
        canvas.lineTo(...point(4,0))
      }
    }
    canvas.stroke()
  }
  engrave(33,'#595959');engrave(30,'#868686');engrave(26,'#c5c5c5');engrave(18,'#e4e4e4')
  bake(S.FretBrick)
  clear()
  const vine=(width,col)=>{
    canvas.strokeStyle=col
    canvas.lineWidth=width
    canvas.lineCap='round'
    canvas.beginPath()
    for(let x=-10;x<=522;x+=2){
      const y=256+131*sin(x*TAU/512)
      if(x===-10)canvas.moveTo(x,y);else canvas.lineTo(x,y)
    }
    canvas.stroke()
    for(let i=-1;i<3;i++){
      canvas.save()
      canvas.translate(128+256*i,256)
      if(i%2)canvas.scale(1,-1)
      canvas.beginPath()
      canvas.moveTo(152,-38)
      canvas.bezierCurveTo(56,137,-31,54,-19,-46)
      canvas.bezierCurveTo(0,-178,77,-78,27,-35)
      canvas.stroke()
      canvas.beginPath()
      canvas.moveTo(-109,39)
      canvas.bezierCurveTo(-26,156,-83,172,-93,117)
      canvas.stroke()
      canvas.restore()
    }
  }
  vine(83,'#505050');vine(69,'#878787');vine(61,'#aaa');vine(46,'#ccc');vine(23,'#dedede')
  bake(S.VineBrick)
  canvas.restore()
}
