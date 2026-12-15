// Four sprays of paired pine needles. Each fascicle starts at a scale
// on the shoot. The alpha border keeps the finest tips at oblique angles.
import {sheet,arrayTexture} from './textures.js'
import {cos,sin,PI,mix,random,floor} from './math.js'

export function needleAtlas() {
  const N=512,b=sheet(N),out=new Uint8Array(N*N*4*4)
  for(let i=0;i<4;i++){
    const rand=random(41429133+i*412)
    const r=(a,b)=>mix(a,b,rand())
    const bend=r(-73,59)
    const trunk=t=>[N*.5+bend*t*t+7.58*sin(t*5.47+i)*t,504-342*t]
    b.clearRect(0,0,N,N)
    b.lineCap='round'
    const line=(start,control,end,w,colour)=>{
      b.beginPath()
      b.moveTo(...start)
      b.quadraticCurveTo(...control,...end)
      b.lineWidth=w
      b.strokeStyle=colour
      b.stroke()
    }
    function grow(k) {
      for(let j=0;j<157;j++){
        const t=(j+r(.01,.991))/157
        const [x,y]=trunk(t*.898+.098)
        const a=j*2.39996+r(-.24,.22)
        if((sin(a)>0)!==k)continue
        const opening=r(.679,1.502)*(1-.71*t*t)
        const angle=opening*cos(a)+bend*t*.00364
        const shade=r(.637,1.363)*(.84+.361*t)
        const span=r(87,179)*(1.-.233*t*t)
        const num=rand()>.663?3:2
        const sweep=r(-23,21)
        for(let m=0;m<num;m++){
          const u=angle+.096*(m-1)
          const L=span*r(.67,1.12)
          const X=x+L*sin(u)*r(.76,1.18),Y=y-L*cos(u)*r(.879,.999)
          const w=r(1.057,2.714),s=shade*r(.919,1.279)
          const tip='rgb('+[95*s,123*s,53*s].map(floor)+')'
          const brown=m===0&&j<35&&rand()<.169
          line([x,y],[mix(x,X,.51)+sweep,mix(y,Y,.63)],[X,Y],w,brown?'#947e51':tip)
          if(w>2&&!brown)line([x,y],[mix(x,X,.51)+sweep,mix(y,Y,.63)],[X,Y],.49,'#a5ae74')
        }
      }
    }
    grow(false)
    for(let j=1;j<=39;j++){
      const t=j/39
      line(trunk(t-1/39),trunk(t-.5/39),trunk(t),14-9*t,j%2?'#776245':'#765335')
    }
    grow(true)
    const pixels=b.getImageData(0,0,N,N).data
    for(let j=0;j<pixels.length;j+=4){
      const k=j+4*i*N*N
      const fade=Math.min(1,(j/4%N)/9,(N-1-j/4%N)/9,floor(j/4/N)/11,(N-1-floor(j/4/N))/9)
      const a=pixels[j+3]*fade/255
      out[k]=pixels[j]*a
      out[k+1]=pixels[j+1]*a
      out[k+2]=pixels[j+2]*a
      out[k+3]=255*a
    }
  }
  return arrayTexture(out,N,N,4,false)
}
