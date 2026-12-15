import { PI, TAU, cos, sin, random, floor, min } from './math.js'
import { arrayTexture, sheet } from './textures.js'

// A few scans of individual leaves, not pictures of trees. Each is carried
// by a branch with its own internodes, taper, size and orientation.
export function sprays(botany,shoots,stand) {
  const seed=random(941763),r=(a,b)=>a+(b-a)*seed(),pick=n=>floor(seed()*n)
  const N=768,raw=new Uint8Array(23*N*N*4)
  const c=sheet(N),small=sheet(128,256)
  const samples=[]
  // Build small source canvases with four natural value variations. This
  // avoids the cost of changing a drawing filter at every leaf.
  for(let index=0;index<14;index++){
    small.clearRect(0,0,128,256)
    small.drawImage(botany,index%4*128,floor(index/4)*256,128,256,0,0,128,256)
    const source=small.getImageData(0,0,128,256).data
    const results=[]
    for(let j=0;j<4;j++){
      const img=sheet(72,126),t=small.createImageData(128,256),data=t.data
      for(let k=0;k<source.length;k+=4){
        const L=source[k+1]*.75+source[k]*.25
        const light=(96+(L-96)*.716)*(.675+.194*j)
        const bronze=source[k]-source[k+1]
        data[k]=light*.939+bronze*.34
        data[k+1]=light*1.085
        data[k+2]=light*.779+(source[k+2]-L)*.31
        data[k+3]=source[k+3]
      }
      small.putImageData(t,0,0)
      img.drawImage(small.canvas,0,0,72,126)
      results.push(img.canvas)
    }
    samples.push(results)
  }
  const limb=(x,y,X,Y,b,w)=>{
    c.beginPath()
    c.moveTo(x,y)
    c.quadraticCurveTo((x+X)*.5+(Y-y)*b,(y+Y)*.5-(X-x)*b,X,Y)
    c.lineWidth=w
    c.strokeStyle='#534336'
    c.stroke()
  }
  const stamp=(index,x,y,a,w,h,lum)=>{
    const ca=cos(a),sa=sin(a)
    c.setTransform(-sa,ca,-ca,-sa,x,y)
    c.drawImage(samples[index][lum],-w*.5,-h,w,h+.94)
    c.resetTransform()
  }
  const blossom=(x,y,l)=>{
    const start=r(0,TAU),shade=r(.693,1.058)
    for(let j=0;j<5;j++){
      const a=start+TAU*j/5
      c.beginPath()
      c.ellipse(x+.396*l*cos(a),y+.382*l*sin(a),l*r(.48,.583),l*r(.24,.447),a,0,TAU)
      c.fillStyle='rgb('+[247*shade,187*shade,179*shade]+')'
      c.fill()
    }
    c.fillStyle='#b14b43'
    c.beginPath()
    c.arc(x,y,l*.185,0,TAU)
    c.fill()
  }
  for(let layer=0;layer<17;layer++){
    c.clearRect(0,0,N,N)
    const blooming=layer===1, needles=layer===2||layer===6, bamboo=layer===4, compact=layer===5
    const acicular=layer===6
    if(layer===15)continue
    if(layer===16){
      for(let j=0;j<7;j++){
        const x=r(157,601),y=r(53,373)
        limb(388,732,x,y,.066,6.31)
        const n=7+pick(4)
        for(let i=0;i<n;i++){
          const p=i/n
          const u=388+p*(x-388),v=732+p*(y-732)
          const a=Math.atan2(y-732,x-388)+r(.49,1.278)*(i%2?1:-1)
          const H=r(124,226)*(1.071-p*.339)
          stamp(pick(4),u,v,a,H*r(.411,.677),H,pick(4))
        }
      }
    }else if(layer>=7){
      const i=layer-7,w=shoots.width/4,h=shoots.height/2
      c.drawImage(shoots,i%4*w,floor(i/4)*h,w,h,0,0,N,N)
    }else if(layer===3){
      // A hanging shoot, leafy at the top, finer and divided at the bottom.
      for(let i=0;i<13;i++){
        let x=384+r(-209,209),y=r(7,103)
        const a=r(0,TAU),length=r(362,741)-y,swing=r(6,32),n=35
        const slope=r(-.27,.27)
        const base=x
        limb(384,8,x,y,.135,2.6)
        for(let j=0;j<n;j++){
          const u=(j+1)/n
          const X=base+sin(a+u*4.65)*swing+slope*length*u*(1.-.43*u)
          const Y=y+length/n
          limb(x,y,X,Y,r(-.117,.11),.71+1.54*(1.-u))
          const side=j%2?1:-1
          const l=r(24,53)*(1.-.244*u)
          stamp(4+pick(3),X,Y,PI*.5+side*r(.267,1.26),l*r(.099,.173),l,pick(4))
          if(j%3===0)stamp(5,x,y,PI*.5+side*r(-.627,.483),l*r(.099,.161),l*1.31,pick(4))
          x=X;y=Y
        }
      }
    }else{
      function branch(x,y,a,l,n) {
        const X=x+l*cos(a),Y=y+l*sin(a)
        const bend=r(-.121,.114)
        limb(x,y,X,Y,bend,.95+n*.82)
        if(n>0) {
          const fork=n===1?3:2
          for(let j=0;j<fork;j++){
            const k=j===0?.74:1
            branch(x+(X-x)*k,y+(Y-y)*k,a+(j-(fork-1)/2)*r(.43,1.08)+r(-.291,.261),
              l*r(.54,.725),n-1)
          }
        }
        if(n>1)return
        const num=needles?5:blooming?7:bamboo?5:8
        for(let j=0;j<num;j++){
          const t=(j+r(.27,.998))/num,s=j%2?1:-1
          let u=x+(X-x)*t,v=y+(Y-y)*t
          let direction=a+s*r(.37,1.387)
          let b=pick(4)
          if(needles){
            let len=acicular?r(44,71):r(60,108)
            stamp(12+pick(2),u,v,direction,len*r(.358,.628),len,b)
          }else if(blooming&&seed()>.284){
            blossom(u+r(-5,5),v+r(-5,5),r(5.1,13.2))
            if(seed()<.511)blossom(u+13*cos(direction),v+13*sin(direction),r(7.3,14))
          }else if(bamboo){
            const len=r(47,87)
            stamp(4+pick(3),u,v,direction,len*r(.119,.253),len,b)
          }else{
            const index=seed()<.29?8+pick(4):pick(4)
            const len=(compact?r(34,62):r(18,35))*(index>=8?.745:1.)
            stamp(index,u,v,direction,len*r(.347,.611),len,b)
          }
        }
      }
      const count=compact?9:acicular?10:bamboo?8:blooming?10:12
      for(let i=0;i<count;i++){
        let a=i*2.3996+r(-.43,.43)
        const l=(compact?.882:1.)*r(74,126)*(1.-.118*sin(a))
        branch(384+r(-23,23),393+r(-24,24),a,l,3)
      }
    }
    let pixels=c.getImageData(0,0,N,N).data
    // Fade only isolated pixels at the very border. No square outlines
    // where the regular grid of the atlas meets open sky.
    const fade=Array.from({length:N},(_,i)=>min(1,i/31,(N-1-i)/31))
    const out=layer*N*N*4
    for(let k=0;k<pixels.length;k+=4){
      let alpha=pixels[k+3]/255*fade[(k/4)%N]*fade[floor(k/(4*N))]
      if(!alpha)continue
      raw[out+k]=min(255,pixels[k]*alpha)
      raw[out+k+1]=min(255,pixels[k+1]*alpha)
      raw[out+k+2]=min(255,pixels[k+2]*alpha)
      raw[out+k+3]=255*alpha
    }
  }
  // Dense inner greenery, carried by the low-frequency clipped surface.
  c.resetTransform()
  c.fillStyle='#27331b'
  c.fillRect(0,0,N,N)
  const dx=shoots.width/4,dy=shoots.height/2
  for(let j=0;j<124;j++){
    c.save()
    c.translate(r(-36,N+36),r(-35,N+35))
    c.rotate(r(0,TAU))
    const side=r(155,348)
    c.drawImage(shoots,dx*2+4,dy+4,dx-8,dy-8,-side/2,-side/2,side,side)
    c.restore()
  }
  for(let j=0;j<247;j++){
    const a=r(-PI,PI),X=r(-20,N+20),Y=r(-20,N+20)
    for(let i=0;i<7;i++){
      const dir=a+(i%2?1:-1)*r(.31,1.499)
      const size=r(26,67)
      stamp(pick(4),X+10*i*cos(a),Y+10*i*sin(a),dir,size*r(.441,.754),size,pick(4))
    }
  }
  raw.set(c.getImageData(0,0,N,N).data,15*N*N*4)
  for(let i=0;i<6;i++){
    c.clearRect(0,0,N,N)
    c.drawImage(stand,i%3*N,floor(i/3)*N,N,N,0,0,N,N)
    const pixels=c.getImageData(0,0,N,N).data
    for(let j=0;j<pixels.length;j+=4){
      const a=pixels[j+3]/255
      pixels[j]*=a
      pixels[j+1]*=a
      pixels[j+2]*=a
    }
    raw.set(pixels,(17+i)*N*N*4)
  }
  return arrayTexture(raw,N,N,23,false)
}
