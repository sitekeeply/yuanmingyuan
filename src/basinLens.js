// Fit an asymmetric reflection camera to the visible part of the pools.
// Clipping a quadrilateral in homogeneous coordinates is important at the
// edge of the water, where corners can land behind the observer. A moving
// crest can still sample the image just outside of the original boundary.
import * as T from 'three'
import {min,max,round} from './math.js'
export function basinLens(){
  const matrix=new T.Matrix4(),crop=new T.Matrix4()
  const buffer=()=>Array.from({length:16},()=>new T.Vector4())
  let from=buffer(),to=buffer()
  let count=0
  function clip(distance){
    if(!count)return
    let n=0
    let p=from[count-1],prev=distance(p)
    for(let j=0;j<count;j++){
      const q=from[j],d=distance(q)
      if((prev>=0)!==(d>=0))to[n++].lerpVectors(p,q,prev/(prev-d))
      if(d>=0)to[n++].copy(q)
      p=q;prev=d
    }
    const tmp=from;from=to;to=tmp
    count=n
  }
  return (camera,basins)=>{
    matrix.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse)
    let l=1,r=-1,b=1,t=-1
    for(const box of basins.boxes){
      const {min:p,max:q}=box
      from[0].set(p.x,p.y,p.z,1).applyMatrix4(matrix)
      from[1].set(q.x,p.y,p.z,1).applyMatrix4(matrix)
      from[2].set(q.x,p.y,q.z,1).applyMatrix4(matrix)
      from[3].set(p.x,p.y,q.z,1).applyMatrix4(matrix)
      count=4
      clip(v=>v.w-camera.near)
      clip(v=>v.w-v.x)
      clip(v=>v.w+v.x)
      clip(v=>v.w-v.y)
      clip(v=>v.w+v.y)
      for(let i=0;i<count;i++){
        const v=from[i],x=v.x/v.w,y=v.y/v.w
        l=min(l,x);r=max(r,x);b=min(b,y);t=max(t,y)
      }
    }
    if(l>=r||b>=t)return false
    const a=camera.projectionMatrix.elements
    const px=min(.277,.031+.058*a[0]),py=min(.311,.047+.073*a[5])
    l=max(-1.023,l-px);r=min(1.023,r+px)
    b=max(-1.047,b-py);t=min(1.047,t+py)
    const w=(r-l)/2,h=(t-b)/2
    crop.set(1/w,0,0,-.5*(l+r)/w, 0,1/h,0,-.5*(b+t)/h, 0,0,1,0, 0,0,0,1)
    camera.projectionMatrix.premultiply(crop)
    camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert()
    // The framebuffer stays allocated during a continuous drag. Use
    // only the required viewport, retaining extra pixels in small pools.
    const {target,local}=basins
    const x=min(target.width,max(90,round(target.width*w*1.236)))
    const y=min(target.height,max(80,round(target.height*h*1.236)))
    target.viewport.set(0,0,x,y)
    target.scissor.copy(target.viewport)
    target.scissorTest=true
    local.footprint.value.set(x/target.width,y/target.height,w,h)
    return true
  }
}
