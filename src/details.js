import * as T from 'three'
import { Draft } from './mesh.js'
import { hypot } from './math.js'

// Small objects share a single mesh for each design across all active courtyards.
// Instances outside their useful viewing distance never reach the vertex shader.
export function closeWork(light, mobile) {
  const groups = new Map()
  const matrix = new T.Matrix4(), color = new T.Color()
  const anchor = new T.Vector3(1e6, 1e6, 1e6)
  const reach = mobile ? .71 : 1
  function rebuild(rows) {
    for (const g of groups.values()) g.count=0
    for (const [build,items] of rows) {
      if (!items.length) continue
      let batch = groups.get(build)
      if (!batch) {
        const shapes = new Draft()
        build(shapes)
        if (!shapes.count) continue
        batch = {geo:shapes.geometry(),capacity:0}
        groups.set(build,batch)
      }
      if (batch.capacity<items.length) {
        if (batch.mesh) {
          light.scene.remove(batch.mesh)
          batch.mesh.dispose()
        }
        batch.capacity=Math.max(16,2**Math.ceil(Math.log2(items.length)))
        const mesh = batch.mesh = new T.InstancedMesh(batch.geo,build.cutout?light.masked:light.surface,batch.capacity)
        mesh.userData.minute=true
        mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
        light.scene.add(mesh)
      }
      const mesh=batch.mesh
      let j=0
      for (const p of items) {
        matrix.makeRotationY(p.a).scale({x:p.w,y:p.h,z:p.d}).setPosition(p.x,p.y,p.z)
        if(p.slope)matrix.elements[1]=p.w*p.slope
        if(p.transverse)matrix.elements[9]=p.d*p.transverse
        mesh.setMatrixAt(j,matrix)
        color.setRGB((p.color>>16&255)/255,(p.color>>8&255)/255,(p.color&255)/255)
        mesh.setColorAt(j,color)
        ++j
      }
      mesh.count=batch.count=j
      mesh.instanceMatrix.needsUpdate=true
      mesh.instanceColor.needsUpdate=true
      mesh.computeBoundingSphere()
    }
    for (const b of groups.values()) b.mesh.visible=b.count>0
  }
  // Each attachment keeps only a local shape constructor and a world transform.
  // A second radius prevents oscillation when flying along a roof edge.
  const active = new Set()
  return (cam,cells,dirty,urgent)=>{
    if (!dirty&&!urgent&&anchor.distanceToSquared(cam)<3.24) return false
    anchor.copy(cam)
    const rows = new Map(), closest=[]
    let changed = false
    for (const part of active) part.keep=false
    for (const c of cells) {
      if (c.level!==0) continue
      const parts=c.attachments
      if (!parts) continue
      for (const p of parts) {
        const d=hypot(cam.x-p.x,cam.z-p.z,cam.y-p.y)
        const show=d<(p.range+(p.visible?3.5:0))*reach+p.radius
        if (p.visible!==show) changed=true
        p.visible=show
        if (!show)continue
        if (p.repeat) {
          const model=p.build.level?.(d/reach)||p.build
          if(model!==p.model){p.model=model;changed=true}
          let list=rows.get(model)
          if(!list){list=[];rows.set(model,list)}
          list.push(p)
        } else if (!p.mesh) {
          p.priority=d-p.radius
          closest.push(p)
        } else p.keep=true
      }
    }
    for (const p of active) if (!p.keep) {
      light.scene.remove(p.mesh)
      p.mesh.geometry.dispose()
      p.mesh=null
      active.delete(p)
      changed=true
    }
    closest.sort((a,b)=>a.priority-b.priority)
    const start=performance.now()
    for(const p of closest){
      if(!urgent&&performance.now()-start>5.5){anchor.setScalar(1e6);break}
      const g=new Draft()
      g.at(p.x,p.y,p.z,p.a,()=>p.build(g))
      if (!g.count)continue
      p.mesh=new T.Mesh(g.geometry(),light.surface)
      p.mesh.userData.minute=true
      light.scene.add(p.mesh)
      active.add(p)
      changed=true
    }
    if (changed||dirty||urgent)rebuild(rows)
    return changed
  }
}
