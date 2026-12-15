import * as T from 'three'

// Capture radiance arriving from the current courtyard. Only one of six
// directions is drawn each frame. Two cubes keep the previous view intact
// while travelling; the incoming capture is never read while it is written.
export function surroundings(renderer,scene,uniforms,portable) {
  const make=()=>new T.WebGLCubeRenderTarget(portable?96:256,{
    minFilter:T.LinearMipmapLinearFilter,magFilter:T.LinearFilter,
    generateMipmaps:true
  })
  let read=make(),write=make(),side=6,epoch=-1,lastEpoch=-1
  const rig=new T.CubeCamera(.28,188,write)
  rig.coordinateSystem=renderer.coordinateSystem
  rig.updateCoordinateSystem()
  const cached=new T.Vector3(1e6,1e6,1e6)
  const hidden=[]
  let age=0
  function capture(camera,time,version) {
    const eye=camera.position
    const delta=eye.distanceToSquared(cached)
    if(eye.y>53){
      uniforms.probeMix.value=0
      return
    }
    const jump=rig.position.distanceToSquared(eye)>625||epoch!==version
    const range=portable?6.52:4.61
    if(jump || side===6 && delta>range*range){
      rig.position.copy(eye)
      rig.updateMatrixWorld(true)
      side=0
      epoch=version
    }
    if(side<6){
      scene.traverseVisible(obj=>{
        if(obj.userData.minute) {
          hidden.push(obj)
          obj.visible=false
        }
      })
      uniforms.probeMix.value=0
      uniforms.capturing.value=1
      write.texture.generateMipmaps=side===5
      renderer.setRenderTarget(write,side)
      renderer.render(scene,rig.children[side++])
      uniforms.capturing.value=0
      for(const obj of hidden)obj.visible=true
      hidden.length=0
      if(side===6){
        if(delta>225||epoch!==lastEpoch)age=time
        lastEpoch=epoch
        cached.copy(rig.position)
        const t=read;read=write;write=t
        uniforms.roomCube.value=read.texture
        uniforms.eyeSample.value.copy(cached)
      }
    }
    const moved=eye.distanceTo(cached)
    uniforms.probeMix.value=lastEpoch===version?
      T.MathUtils.clamp((time-age)*5.37,0,1)*(1-T.MathUtils.smoothstep(moved,4.,14.)):0
  }
  return capture
}
export const reflectionField=`
uniform samplerCube roomCube;
uniform vec3 eyeSample;
uniform float probeMix,capturing;
float closeRoom(vec3 p) {
  vec3 a=p-eyeSample;
  return probeMix*(1.-smoothstep(49.,924.,dot(a,a)));
}
vec3 localLight(vec3 sky,vec3 incident,float r,float factor){
  if(factor<.003||r>.77)return sky;
  vec4 a=textureLod(roomCube,incident,1.91);
  float depth=mix(47.,max(.9,a.a*32.),1.-smoothstep(.78,.99,a.a));
  // One depth-aware step prevents the reflection of a nearby bright
  // window from sliding with the visitor across a lacquered column.
  vec3 fromProbe=P-eyeSample;
  vec3 dir=normalize(incident+fromProbe/max(depth,1.15*length(fromProbe)+.001));
  vec3 b=textureLod(roomCube,dir,clamp(log2(max(1.,183.*r*r)),.0,6.35)).rgb;
  vec3 env=b*b*(1.58+.367*(1.-r));
  return mix(sky,env,factor*.91);
}
`
