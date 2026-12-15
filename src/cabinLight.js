// Local lighting on a moving platform. The first shadow map travels with
// the hull. Its other map reads the nearest fixed garden cascade, retaining
// the shadows of bridges and trees without putting the boat into that map.
import * as T from 'three'
export function cabinLight(boat,light) {
  const base=light.surface,u=light.uniforms
  const side=14.411,res=u.detail.value?1792:1024,pitch=side/res
  const cam=new T.OrthographicCamera(-side/2,side/2,side/2,-side/2,1,33)
  const depth=new T.DepthTexture(res,res,T.UnsignedIntType)
  depth.compareFunction=T.LessEqualCompare
  depth.minFilter=depth.magFilter=T.LinearFilter
  const target=new T.WebGLRenderTarget(res,res,{depthTexture:depth,format:T.RedFormat})
  const view=new T.Matrix4(),vp=new T.Matrix4(),hull=new T.Matrix4()
  const casting=new T.Scene()
  casting.add(new T.Mesh(boat.geometry,new T.MeshBasicMaterial({colorWrite:false,side:T.DoubleSide})))
  const mat=new T.ShaderMaterial({
    uniforms:{...u,shadow:{value:depth},nearGrid:{value:new T.Vector3(1/res,pitch,pitch/32)},
      lightVP:{value:vp},horizonShadow:u.shadow,horizonVP:u.lightVP,farGrid:u.nearGrid,hull:{value:hull}},
    defines:{PLEASURE_CRAFT:1},
    vertexShader:base.vertexShader,fragmentShader:base.fragmentShader,side:T.DoubleSide
  })
  boat.material=mat
  boat.layers.set(2)
  const sun=new T.Vector3(),last=new T.Vector3(),aim=new T.Vector3(0,1.673,1.621)
  return renderer=>{
    boat.updateMatrixWorld()
    hull.copy(boat.matrixWorld).invert()
    sun.copy(u.sunDir.value).transformDirection(hull)
    if(sun.distanceToSquared(last)>0.00000154){
      last.copy(sun)
      cam.up.set(0,1,0).transformDirection(hull)
      cam.position.copy(aim).addScaledVector(sun,17)
      cam.lookAt(aim)
      cam.updateMatrixWorld()
      view.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse)
      renderer.setRenderTarget(target)
      renderer.render(casting,cam)
    }
    vp.multiplyMatrices(view,hull)
  }
}

export const waterBounce=`
#ifdef PLEASURE_CRAFT
  vec3 r=(hull*vec4(P,1.)).xyz;
  float depthIn=smoothstep(.13,2.797,r.z);
  // Both open sides admit skylight. The ceiling catches warm light from
  // the floorboards and the cooler, rippling reflection of the lake.
  float ruffle=sin(3.74*r.x+5.4*r.z+clock*2.47+sin(r.z*8.68-clock*.76));
  float waterLobe=.567-.382*n.y+.066*ruffle;
  diffuse+=vec3(.211,.245,.214)*waterLobe*(.738+.349*depthIn)*(1.-.86*night)*(.873-.526*sh);
  diffuse+=vec3(.179,.111,.074)*depthIn*(1.-night)*(.73-.537*n.y);
  // The ceiling lanterns are attached to the silk ties on the bow.
  for(int i=0;i<3;i++) {
    vec3 p=i==2?vec3(0.,2.523,3.523):vec3(i==0?-.839:.839,2.523,.941);
    vec3 v=p-r;
    float d2=dot(v,v);
    float angle=.27+.73*max(.0,dot((hull*vec4(n,0.)).xyz,normalize(v)));
    diffuse+=vec3(1.,.541,.216)*angle*(.03+.413*dusk+.81*night)*.727/(.581+d2);
  }
  if(id==119)roughness-=.12;
#endif
`
