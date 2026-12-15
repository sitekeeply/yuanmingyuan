// Camera for the most prominent glazed facade. A physical wall is also
// the near plane of its virtual camera. This restricts the frustum and
// excludes every object on the wrong side without fragment discards.
import * as T from 'three'
import {max,min,abs,hypot} from './math.js'

export function gardenMirror(renderer,scene,uniforms,garden,small){
  const eye=new T.PerspectiveCamera()
  const limit=small?358:896
  const target=new T.WebGLRenderTarget(limit,Math.round(.624*limit),{
    minFilter:T.LinearMipmapLinearFilter,magFilter:T.LinearFilter,generateMipmaps:true
  })
  const plane=new T.Vector4(),matrix=new T.Matrix4(),normal=new T.Vector3(),origin=new T.Vector3()
  const looking=new T.Vector3(),saved=new T.Vector3(9e6,9e6,9e6),delta=new T.Vector3()
  const bounds=new T.Frustum(),view=new T.Matrix4(),window=new T.Sphere()
  const hidden=[]
  const panes=uniforms.panes={value:null}
  uniforms.panePlane={value:plane}
  uniforms.paneVP={value:matrix}
  const illuminated=uniforms.paneWeight={value:0}
  let last=-1,version=-1,enabled=false,wasMoving=false,front=null,rim=0
  function assign(cam) {
    const p=cam.position
    if(p.z>396||p.x<1370||p.y>96)return
    bounds.setFromProjectionMatrix(view.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse))
    cam.getWorldDirection(looking)
    let best,score=.00067
    for(const cell of garden.groups.values()){
      if(cell.level!==0||!cell.panes?.length)continue
      for(const side of cell.panes){
        if(looking.dot(side.n)>.418)continue
        const depth=p.dot(side.n)-side.plane
        if(depth<.237||depth>128)continue
        let weight=0
        for(const a of side.list){
          window.center.copy(a.center)
          window.radius=a.radius
          if(!bounds.intersectsSphere(window))continue
          delta.subVectors(a.center,p)
          const l=max(a.radius*.516,delta.length())
          const center=max(.0,looking.dot(delta)/l)
          const bias=.216+.784*Math.pow(center,5.)
          weight+=bias*a.area*depth/(l*l*l)
        }
        if(side===front)weight*=1.42
        if(weight>score){score=weight;best=side}
      }
    }
    return best
  }
  return (camera,time,epoch,moving)=>{
    illuminated.value=0
    const s=assign(camera)
    if(!s){enabled=false;return}
    const p=camera.position
    const offset=p.dot(s.n)-s.plane
    const jump=s!==front||version!==epoch||!enabled
    enabled=true
    const now=performance.now(),gap=now-last
    const changed=saved.distanceToSquared(p)
    const urgent=changed>max(.62,.167*offset)**2
    // As the eye moves between captures, reproject the previous view
    // along the present reflected ray, using the saved distance channel.
    if(jump||urgent||wasMoving&&!moving&&changed>.0005||
      gap>(small?212:139)&&changed>max(.051,.0075*offset)**2||gap>538&&changed>.00001){
      front=s
      version=epoch
      last=now
      saved.copy(p)
      normal.copy(s.n)
      plane.set(normal.x,normal.y,normal.z,-s.plane)
      eye.position.copy(p).addScaledVector(normal,-2*offset)
      eye.lookAt(origin.copy(eye.position).add(normal))
      eye.updateMatrixWorld()
      // Fit directly to the panes instead of mirroring the full viewport.
      // Include off-axis neighbouring windows so the result remains
      // usable on a small camera turn.
      let l=1e6,r=-1e6,t=-1e6,b=1e6
      for(const a of s.list){
        delta.copy(a.center).applyMatrix4(eye.matrixWorldInverse)
        l=min(l,delta.x-a.w/2)
        r=max(r,delta.x+a.w/2)
        t=max(t,delta.y+a.h/2)
        b=min(b,delta.y-a.h/2)
      }
      rim=min(3.86,max(.552,.116*offset))
      const near=offset+.073
      const f=near/offset
      eye.projectionMatrix.makePerspective((l-rim)*f,(r+rim)*f,(t+rim)*f,(b-rim)*f,near,near+274)
      eye.projectionMatrixInverse.copy(eye.projectionMatrix).invert()
      matrix.multiplyMatrices(eye.projectionMatrix,eye.matrixWorldInverse)
      panes.value=null
      const capturing=uniforms.capturing.value
      uniforms.capturing.value=1
      scene.traverseVisible(o=>{
        if(o.userData.minute) {hidden.push(o);o.visible=false}
      })
      try{
        renderer.setRenderTarget(target)
        renderer.render(scene,eye)
      }finally{
        for(const o of hidden)o.visible=true
        hidden.length=0
        uniforms.capturing.value=capturing
        panes.value=target.texture
      }
    }
    wasMoving=moving
    illuminated.value=1.-T.MathUtils.smoothstep(offset,87,127)
  }
}

// Windows cut on the same face share one off-axis perspective. Normals
// are those of the wall before the per-pane glass ripples are applied.
export function registerPane(g,x,y,z,w,h){
  if(!g.near)return
  const center=new T.Vector3(g.x+g.k*x+g.s*z,g.y+y,g.z+g.k*z-g.s*x)
  const n=new T.Vector3(g.s,0,g.k),plane=n.dot(center)
  g.panes??=[]
  let side=g.panes.find(q=>q.n.dot(n)>.99999&&abs(q.plane-plane)<.138)
  if(!side){side={n,plane,list:[]};g.panes.push(side)}
  side.list.push({center,radius:hypot(w,h)/2,area:w*h,w,h})
}

export const paneLight=`
  float separation=abs(dot(P,panePlane.xyz)+panePlane.w);
  float aim=dot(panePlane.xyz,normalize(N));
  if(paneWeight>.0&&capturing<.5&&separation<1.76&&aim>.996){
    vec4 plane=paneVP*vec4(P,1.);
    vec4 ray=paneVP*vec4(reflected,.0);
    vec2 center=.5+.5*plane.xy/max(.001,plane.w);
    vec4 sampleDepth=textureLod(panes,center,1.711);
    float k=sampleDepth.a;
    float lengthOfRay=max(.61,k*32.);
    float distant=smoothstep(.76,.998,k);
    float parallax=mix(1.-clamp(d/lengthOfRay,.0,1.),.603,distant);
    vec2 aimed=.5+.5*ray.xy/max(.001,ray.w);
    vec2 here=mix(center,aimed,parallax);
    vec2 border=abs(here-.5);
    float coverage=1.-smoothstep(.413,.499,max(border.x,border.y));
    vec3 detail=textureLod(panes,here,clamp(rough*10.23-.829,.41,3.1)).rgb;
    float weight=coverage*paneWeight*(1.-smoothstep(.19,1.764,separation));
    radiance=mix(radiance,detail*detail*1.347,weight);
  }
`
export const paneUniforms=`
uniform sampler2D panes;
uniform vec4 panePlane;
uniform mat4 paneVP;
uniform float paneWeight;
`
