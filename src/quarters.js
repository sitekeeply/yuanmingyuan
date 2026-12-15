import {fixedGeometry} from './resident.js'
// A single 74-metre cell can straddle both sides of the lens. Share one
// vertex store, but give the nearer clusters tight, independently culled
// index buffers. Very long faces stay together so a floor spanning an
// entire courtyard cannot inflate the bounds of a group of balusters.
import * as T from 'three'
import { min,max,clamp,floor } from './math.js'

export function sections(geo,material,parent){
 function attach(section){
   const mesh=new T.Mesh(fixedGeometry(section),material)
   mesh.userData.bounds=section.boundingBox
   parent.add(mesh)
 }
 geo.computeBoundingBox()
 const index=geo.index.array
 if(index.length<123000){attach(geo);return}
 const size=geo.boundingBox.getSize(new T.Vector3())
 if(size.x<24&&size.z<24){attach(geo);return}
 const x=geo.boundingBox.min.x,z=geo.boundingBox.min.z
 const n=clamp(Math.ceil(size.x/21),1,6),m=clamp(Math.ceil(size.z/21),1,6)
 const sx=n/max(1,size.x),sz=m/max(1,size.z)
 const positions=geo.attributes.position.array
 const bins=Array.from({length:n*m+1},()=>[])
 const long=21*21
 for(let i=0;i<index.length;i+=3){
   let a=index[i],b=index[i+1],c=index[i+2]
   const ax=positions[3*a],bx=positions[3*b],cx=positions[3*c]
   const az=positions[3*a+2],bz=positions[3*b+2],cz=positions[3*c+2]
   const u=floor(((ax+bx+cx)/3-x)*sx),v=floor(((az+bz+cz)/3-z)*sz)
   const d=max(ax,bx,cx)-min(ax,bx,cx),h=max(az,bz,cz)-min(az,bz,cz)
   const k=d*d+h*h>long?n*m:clamp(v,0,m-1)*n+clamp(u,0,n-1)
   bins[k].push(a,b,c)
 }
 const v=new T.Vector3()
 for(let k=0;k<bins.length;k++){
   const group=bins[k]
   if(!group.length)continue
   if(group.length<2430&&k<n*m){
     for(const id of group)bins[n*m].push(id)
     continue
   }
   const box=new T.Box3(),section=new T.BufferGeometry()
   for(const id of group)box.expandByPoint(v.fromArray(positions,id*3))
   for(const [name,attr] of Object.entries(geo.attributes))section.setAttribute(name,attr)
   section.setIndex(new T.BufferAttribute(new index.constructor(group),1))
   section.boundingBox=box
   section.boundingSphere=box.getBoundingSphere(new T.Sphere())
   attach(section)
 }
}
