import {fixedGeometry} from './resident.js'
// Real branching twigs at the foot of mature trees. The larger crowns
// remain resident in the distance, including in reflections.
import * as T from 'three'
import {surfaceData} from './carving.js'
import {cos,sin,PI,TAU,random,hypot,max,min,clamp,tint,round,floor,abs,n2} from './math.js'
import {Stone,Rock} from './surfaces.js'

export function saplings(name='stand'){
  const raw=surfaceData(name),v=new DataView(raw),list=[]
  let offset=8
  for(let i=0;i<v.getUint32(4,true);i++){
    const count=v.getUint32(offset,true),indices=v.getUint32(offset+4,true)
    offset+=8
    const xyz=new Float32Array(count*3),normal=new Int8Array(count*3)
    const uvw=new Float32Array(count*3),rgba=new Uint8Array(count*4)
    let h=0
    for(let j=0;j<count;j++){
      const d=offset+j*14
      for(let k=0;k<3;k++){
        xyz[3*j+k]=v.getInt16(d+k*2,true)/5010
        normal[3*j+k]=v.getInt8(d+6+k)
        rgba[j*4+k]=255
      }
      uvw[j*3]=v.getUint16(d+10,true)/65535
      uvw[j*3+1]=v.getUint16(d+12,true)/65535
      uvw[j*3+2]=v.getUint8(d+9)
      h=max(h,xyz[3*j+1])
    }
    for(let j=0;j<count;j++){
      const x=xyz[3*j],y=xyz[3*j+1],z=xyz[3*j+2]
      const radial=hypot(x,z-y*(i===7?.249:0))/h
      rgba[j*4+3]=name==='wild'?round(255*clamp(.298+.673*y/h+.236*radial,.29,1)):round(clamp(.438+.371*y/h+.39*radial+.28*(i===7?0:.31),.31,1)*255)
    }
    offset+=count*14
    const Type=count>65535?Uint32Array:Uint16Array
    const data=(offset%Type.BYTES_PER_ELEMENT)?
      new Type(raw.slice(offset,offset+indices*Type.BYTES_PER_ELEMENT)):new Type(raw,offset,indices)
    offset=(offset+indices*Type.BYTES_PER_ELEMENT+3)&~3
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.BufferAttribute(xyz,3))
    g.setAttribute('normal',new T.BufferAttribute(normal,3,true))
    g.setAttribute('pigment',new T.BufferAttribute(rgba,4,true))
    g.setAttribute('skin',new T.BufferAttribute(uvw,3))
    g.setIndex(new T.BufferAttribute(data,1))
    g.computeBoundingSphere()
    list.push({g:fixedGeometry(g),h})
  }
  return list
}

function well(g,w,d,seed){
  if(g.far)return
  const gen=random(seed)
  g.box(0,.048,0,w,.14,d,0x644e33,Rock,.71)
  for(let j=0;j<4;j++)g.at(0,0,0,j*PI*.5,()=>{
    const L=j%2?d:w,r=j%2?w:d
    const b=.184
    const n=max(1,round(L/1.27)),span=L/n
    for(let i=0;i<n;i++){
      const x=-L*.5+span*(i+.5)-b*.5,z=(r+b)*.5
      const col=tint(0x958e7e,.884+gen()*.192)
      g.box(x,.065,z,span-.005,.242,b,col,Stone)
      if(g.near){
        const w=span-.004
        g.box(x,.188,z,w-.012,.006,b-.008,tint(col,1.032),Stone)
        g.box(x,.077,z+b*.5,w-.012,.021,.009,tint(col,.806),Stone)
      }
    }
  })
  if(!g.near)return
  // Low clods and gravel gathered around the spreading root collar.
  for(let i=0;i<42;i++){
    const r=gen()**2*.051+.016
    const x=(gen()-.5)*(w-.125),z=(gen()-.5)*(d-.125)
    g.orb(x,.108,z,r,r*(.37+gen()*.48),r*.64,tint(0x715840,gen()*.967+.733),Rock,5,3)
  }
}

export function groundPlanting(w,put,mat,depth,mobile){
  const land=w.terrain,raw=land.land.image.data,gen=random(357087)
  const bins=saplings().map(({g,h},i)=>({
    mesh:put(g,mat,i===7?17:i===6?43:256,depth),h,sites:[],active:[]
  }))
  for(const {mesh} of bins)mesh.userData.minute=true
  
  const understory=(k,x,y,z,size,tilt=gen()*TAU,tone=.773+gen()*.48,dist=0)=>{
    const b=bins[k],h=size/b.h
    const dx=h*(.846+gen()*.39),dz=h*(.851+gen()*.376)
    b.sites.push({x,y,z,h,dx,dz,tilt,tone,reach:dist||(k===7?86:k===6?18:k<3?35:24)})
  }
  const paved=(x,z)=>{
    const j=4*land.index(x,z)
    return raw[j]>.72*255&&raw[j+2]>.63*255
  }
  const clear=(x,z)=>land.height(x,z)>.541&&!land.pathSurface(x,z)&&!paved(x,z)
  // Give cultivated trees inside paved courts small beds of their own.
  // Elevated specimens in pots or on a marble terrace already have a base.
  const wells=[]
  for(const {x,z,size,k,planted,y} of w.foliage){
    if(!planted||!paved(x,z)||abs(y+.19-land.height(x,z))>.242)continue
    if(land.pathSurface(x,z)||size<.33)continue
    const overlapping=wells.some(p=>abs(p.x-x)<p.W*.61&&abs(p.z-z)<p.D*.61)
    if(overlapping)continue
    const W=k===7?3.241:clamp(.949+size*.927,1.338,2.368)
    const D=k===7?3.156:W*(.891+.263*gen())
    const h=land.height(x,z)
    const seed=round(x*39.51+z*87.195)
    wells.push({x,z,W,D})
    w.draw(x,h,z,0,g=>well(g,W,D,seed))
    for(let i=0;i<(k===7?23:11);i++){
      const a=i*2.39996+gen()*.36
      const radius=.164+gen()*.297,X=x+W*radius*cos(a),Z=z+D*radius*sin(a)
      understory(gen()>.74?floor(gen()*3):3+floor(gen()*3),X,h+.103,Z,.173+.294*gen())
    }
  }
  // These accents are short enough that they grow under the taller
  // canopy. Keep the foreground in front of a door and the walk clear.
  for(const [x,z,h,angle] of [
    [742.481,944.716,5.173,-.16],[767.64,943.296,4.633,-1.11],
    [1515.77,1501.89,5.514,-1.36],[1516.621,1525.284,6.526,-1.85],
    [1524.261,1517.11,4.269,.17],[1516.94,1538.25,5.782,-1.926],
    [444.56,692.22,4.151,2.074],[461.146,699.52,5.135,.536],
    [518.14,112.641,4.769,-.218],[540.877,113.844,5.187,-.776],
    [130.192,551.211,6.36,-.996],[149.51,550.011,5.32,.681],
    [684.148,682.881,4.428,.437],[707.417,687.811,5.13,-1.093],
    [445.564,956.451,5.14,-2.38],[424.216,950.33,4.636,1.27],
    [514.397,727.9,5.687,.577],[548.472,730.921,4.712,-.617],
    [534.151,489.784,4.363,-1.32],[1456.56,690.52,6.54,.74]
  ]){
    const y=land.height(x,z)
    if(y<.471||w.solid(x,z,y,.413)||land.pathSurface(x,z)||paved(x,z))continue

    understory(7,x,y-.056,z,h,angle,1.062+gen()*.172)
    land.shade(x,z,h*.547,.596)
    w.localParts(x,z,angle,y,1.8)(0,0,h*.054,h*.054,0,true)
  }
  const flora=w.foliage
  for(let j=0;j<flora.length;j++){
    const {x,z,size,k,planted,y}=flora[j]
    if(x<1||z<1||x>=2400||z>=1809||y<.271)continue
    const small=k===5
    if(!planted&&(!small||gen()>.247))continue
    if(!planted&&n2(x*.072,z*.072)<.422)continue
    const density=planted?small?4:8:3
    for(let i=0;i<density;i++){
      const a=2.39996*i+gen()*.952
      const d=small?.355+gen()*1.271:.784+gen()*1.112*size
      const X=x+cos(a)*d,Z=z+sin(a)*d
      if(!clear(X,Z)||(!planted&&!land.open(X,Z)))continue
      const Y=land.height(X,Z)
      if(planted&&w.solid(X,Z,Y,.243))continue
      const q=gen(),type=q<.418?floor(gen()*3):q<.905?3+floor(gen()*3):6
      const h=type<3?(.386+.642*gen())*(small?.796:1):.182+gen()*.472
      understory(type,X,Y-h*.057,Z,h)
    }
  }
  const matrix=new T.Matrix4(),last=new T.Vector3(1e5,0,0)
  return pos=>{
    if(last.distanceToSquared(pos)<4)return false
    last.copy(pos)
    let dirty=false
    const reach=mobile?.747:1
    for(const [k,b] of bins.entries()){
      b.active.length=0
      if(pos.y<=(k===7?111:54))for(const p of b.sites){
        const d=(pos.x-p.x)**2+(pos.z-p.z)**2+(pos.y-p.y)**2
        if(d>p.reach*p.reach*reach*reach)continue
        p.dist=d
        b.active.push(p)
      }
      const limit=mobile?(k===7?2:k===6?6:34):(k===7?5:k===6?11:75)
      if(b.active.length>limit)b.active.sort((a,b)=>a.dist-b.dist)
      const mesh=b.mesh,count=min(limit,b.active.length)
      if(mesh.count!==count||count)dirty=true
      mesh.visible=count>0;mesh.count=count
      for(let j=0;j<count;j++){
        const {x,y,z,h,dx,dz,tilt,tone,dist,reach:r}=b.active[j]
        const scale=clamp((1.-dist/(r*r*reach*reach))*2.921,.077,1)
        matrix.makeRotationY(tilt).scale({x:dx*scale,y:h*scale,z:dz*scale}).setPosition(x,y,z)
        mesh.setMatrixAt(j,matrix)
        mesh.instanceColor.setXYZ(j,tone,tone,tone)
      }
      if(count){
        mesh.instanceMatrix.needsUpdate=true
        mesh.instanceColor.needsUpdate=true
      }
    }
    return dirty
  }
}
