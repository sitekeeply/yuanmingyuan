// Draw positions in the garden are shared by the camera, the shadow
// cascades, local cubemap and both horizontal mirrors. An entire species
// can span hundreds of metres. Clip its individual instances to each lens
// before Three submits their triangles. The complete matrices are retained
// separately for update, ray tests, and subsequent views.
import * as T from 'three'
const entry=new T.Matrix4(),probe=new T.Sphere()
function refresh(obj){
  const a=obj.instanceMatrix,b=obj.instanceColor
  if(!obj.geometry.boundingSphere)obj.geometry.computeBoundingSphere()
  if(obj.frustumCulled&&!obj.boundingSphere)obj.computeBoundingSphere()
  const cache={
    saved:a.array,colors:b?.array,positions:new Float32Array(4*a.count),
    out:new Float32Array(a.array.length),tint:b?new Float32Array(b.array.length):null,
    order:new Uint32Array(a.count),last:-1,version:-1,n:0,obj
  }
  return cache
}
function centers(obj,cache){
  const {positions,saved}=cache
  const shape=obj.geometry.boundingSphere
  for(let j=0;j<obj.count;j++){
    entry.fromArray(saved,j*16)
    probe.copy(shape).applyMatrix4(entry)
    const t=j*4
    probe.center.toArray(positions,t)
    // A loose margin accommodates wind, thin branches, jitter and leeway
    // between moving clusters and the next CPU update.
    positions[t+3]=probe.radius*1.068+.25
  }
}
function test(cache,planes,changed){
  const {positions,order,n}=cache
  let count=0
  outer:for(let i=0,j=0;i<n;i++,j+=4){
    const x=positions[j],y=positions[j+1],z=positions[j+2],r=positions[j+3]
    for(let k=0;k<6;k++){
      const q=planes[k],a=q.normal
      if(a.x*x+a.y*y+a.z*z+q.constant < -r)continue outer
    }
    if(order[count]!==i)changed=true
    order[count++]=i
  }
  if(count>0&&(changed||cache.last!==count)){
    const {out,tint,obj,colors,saved}=cache
    for(let j=0;j<count;j++){
      const slot=order[j]
      for(let k=0;k<16;k++)out[j*16+k]=saved[slot*16+k]
      if(tint)for(let k=0;k<3;k++)tint[j*3+k]=colors[slot*3+k]
    }
    for(const attrib of [obj.instanceMatrix,obj.instanceColor]){
      if(!attrib)continue
      attrib.clearUpdateRanges()
      attrib.addUpdateRange(0,count*attrib.itemSize)
      attrib.needsUpdate=true
    }
  }
  cache.last=count
  return count
}
export function visibility(scene){
  const storage=new WeakMap(),active=[]
  const field=new T.Frustum(),view=new T.Matrix4(),local=new T.Matrix4(),identity=new T.Matrix4()
  const parked=[],proxies=[],reduced=[]
  function hide(obj){obj.visible=false;parked.push(obj)}
  scene.onBeforeRender=(_renderer,_,cam)=>{
    view.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse)
    field.setFromProjectionMatrix(view)
    // Only secondary lenses use the substitute meshes. Do not exchange
    // shadow materials when switching between the near and far cascades.
    const shadow=cam.isOrthographicCamera
    const broad=shadow&&cam.right>160
    const secondary=!shadow&&!cam.layers.isEnabled(1)
    const water=secondary&&cam.userData.water
    if(secondary)for(const obj of scene.children){
      if(!obj.visible)continue
      if(obj.userData.coarse&&(!water||obj.userData.distance>63)){
        hide(obj)
        obj.userData.coarse.visible=true
        proxies.push(obj.userData.coarse)
      }
    }
    scene.traverseVisible(obj=>{
      if(!cam.layers.test(obj.layers))return
      if(obj.userData.bounds&&!field.intersectsBox(obj.userData.bounds)){hide(obj);return}
      if(broad&&obj.userData.minute){hide(obj);return}
      if(secondary&&obj.userData.preview){
        reduced.push([obj,obj.geometry])
        obj.geometry=obj.userData.preview
      }
      if(!obj.isInstancedMesh||!cam.layers.test(obj.layers)||obj.geometry.attributes.extra||
        obj.layers.isEnabled(1)||obj.userData.animation)return
      let cache=storage.get(obj)
      if(!cache){
        if(obj.count<3 || (obj.geometry.index?.count||obj.geometry.attributes.position.count)*obj.count<15600)return
        cache=refresh(obj)
        storage.set(obj,cache)
      }
      const a=obj.instanceMatrix,b=obj.instanceColor
      const changed=obj.geometry!==cache.geometry||a.version!==cache.version||cache.n!==obj.count||cache.chromatic!==b?.version
      cache.n=obj.count
      cache.geometry=obj.geometry
      if(changed)centers(obj,cache)
      const rotated=!identity.equals(obj.matrixWorld)
      if(rotated)field.setFromProjectionMatrix(local.multiplyMatrices(view,obj.matrixWorld))
      const count=test(cache,field.planes,changed)
      if(rotated)field.setFromProjectionMatrix(view)
      obj.count=count
      a.array=cache.out
      if(b)b.array=cache.tint
      cache.version=a.version
      cache.chromatic=b?.version
      active.push(cache)
    })
  }
  scene.onAfterRender=()=>{
    for(const obj of parked)obj.visible=true
    for(const obj of proxies)obj.visible=false
    for(const [obj,geometry] of reduced)obj.geometry=geometry
    parked.length=proxies.length=reduced.length=0
    for(const {obj,n,saved,colors} of active){
      obj.count=n
      obj.instanceMatrix.array=saved
      if(colors)obj.instanceColor.array=colors
    }
    active.length=0
  }
}

// The GPU tests the actual water after drawing the opaque shore. Poll old
// queries only when available, without synchronising the graphics queue.
// Require two negative samples, and bypass the result on a teleport.
export function waterCoverage(renderer,surface){
  const gl=renderer.getContext(),target=gl.ANY_SAMPLES_PASSED
  if(!gl.createQuery || !gl.getQueryParameter)return ()=>true
  const pending=[],free=[]
  let hidden=0,active=null,tick=0,inProgress=false,seen=false
  surface.onBeforeRender=(_r,_s,camera)=>{
    if(!inProgress||!camera.layers.isEnabled(1))return
    seen=true
    if(pending.length>4)return
    active=free.pop()||gl.createQuery()
    if(active)gl.beginQuery(target,active)
  }
  surface.onAfterRender=()=>{
    if(!active)return
    gl.endQuery(target)
    pending.push([active,tick])
    active=null
  }
  return renew=>{
    inProgress=true
    if(renew){tick++;hidden=0}
    while(pending.length&&gl.getQueryParameter(pending[0][0],gl.QUERY_RESULT_AVAILABLE)){
      const [query,frame]=pending.shift()
      if(frame===tick)hidden=gl.getQueryParameter(query,gl.QUERY_RESULT)?0:hidden+1
      free.push(query)
    }
    // A pond which never intersected the frustum issues no query. It
    // should not force an extra scene draw on behalf of a distant lake.
    const visible=renew||seen&&hidden<2
    seen=false
    return visible
  }
}
