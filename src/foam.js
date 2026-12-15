import {fixedTexture} from './resident.js'
import * as T from 'three'
import {min,max,clamp,abs,hypot,round,random} from './math.js'

// Retain the offset to each nearby impact. In the shader this makes a
// small, moving source of concentric waves on the actual reflection plane.
export function waveOrigins(w,poolY,light,mobile) {
  const n=mobile?216:384
  const data=new Uint8Array(n*n*4*w.pools.length)
  const vertices=[],index=[],uv=[]
  const rng=random(2862)
  for(const [layer,p] of w.pools.entries()){
    const extent=1.36+max(...p.points.map(([x,z])=>max(abs(x-p.x),abs(z-p.z))))
    const step=2*extent/n
    const start=vertices.length/3
    function put(x,z){
      vertices.push(x,poolY,z)
      uv.push(.5+.5*(x-p.x)/extent,.5+.5*(z-p.z)/extent,layer)
    }
    put(p.x,p.z)
    for(let [x,z] of p.points)put(x,z)
    for(let i=0;i<p.points.length;i++)index.push(start,start+1+((i+1)%p.points.length),start+1+i)
    for(const {from,to,r} of w.jets){
      for(const [x,y,z] of [from,to]){
        if(abs(y-poolY)>.051||abs(x-p.x)>extent+1||abs(z-p.z)>extent+1)continue
        const a=(x-p.x)/step+n/2-.5,b=(z-p.z)/step+n/2-.5
        const radius=clamp(r*11.73,.302,1.08)
        const reach=radius*3.47/step
        const phase=rng()
        for(let j=max(0,round(b-reach));j<=min(n-1,round(b+reach));j++){
          for(let i=max(0,round(a-reach));i<=min(n-1,round(a+reach));i++){
            const u=(i-a)*step/radius,v=(j-b)*step/radius
            const fall=clamp(1-hypot(u,v)/3.46)
            const k=4*(layer*n*n+j*n+i)
            if(data[k+2]>=255*fall)continue
            data[k]=round(128+36*u)
            data[k+1]=round(128+36*v)
            data[k+2]=round(255*fall)
            data[k+3]=round(255*phase)
          }
        }
      }
    }
  }
  const map=new T.DataArrayTexture(data,n,n,w.pools.length)
  map.minFilter=map.magFilter=T.LinearFilter
  map.needsUpdate=true
  const basins=new T.BufferGeometry()
  basins.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
  basins.setAttribute('offsetToJet',new T.Float32BufferAttribute(uv,3))
  basins.setIndex(index)
  light.addPools(basins,poolY,fixedTexture(map))
}
export const splashing=`
    vec4 source=texture(impact,basinUV);
    vec2 deltaSource=(source.rg*255.-128.)/36.;
    float age=length(deltaSource);
    float phase=age*12.87+source.a*6.28-clock*7.92;
    vec2 outward=deltaSource/max(.045,age);
    float interference=source.b*source.b*sin(phase+1.174*D.y);
    float churn=source.b*source.b*source.b;
    amp=amp*.764+outward*interference*.927+churn*(B*3.37+A*2.88);
    vec2 foamPoint=vec2(4.147*age-.591*clock,atan(outward.y,outward.x)*16.);
    float flecks=texture(noiseMap,(17.*p+foamPoint)*.001953).g;
    float small=texture(noiseMap,(48.7*p+foamPoint*2.32)*.001953).b;
    float froth=smoothstep(.166,.79,churn+.24*flecks+.43*small-.321);
    froth=clamp(froth*(.427+.482*small+.156*flecks)+.213*interference*interference,.0,1.);
`
