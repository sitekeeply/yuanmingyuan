// A view across two adjoining halls must not switch the entire lit
// volume as the viewer crosses the threshold. Send both sets of
// window planes, and assign each fragment to its own chamber.
import * as T from 'three'
export function rooms(roofs,uniforms){
 const chambers=roofs.filter(b=>b.inside).map(b=>({
   ...b,c:Math.cos(b.a||0),s:Math.sin(b.a||0),distance:0,
   height:b.loft?b.loft[0]+b.loft[1]:b.inside[1]
 }))
 const slots=['roomCentre','roomShape','roomCells','roomAxis'].map(k=>
   (uniforms[k]={value:[new T.Vector4(0,0,0,0),new T.Vector4(0,0,0,0)]}).value)
 const [centres,spans,cells,axes]=slots
 function push(i,r){
    if(!r){centres[i].w=0;return}
    centres[i].set(r.x,r.y,r.z,1-T.MathUtils.smoothstep(r.distance,18*18,36*36))
    spans[i].set(...r.inside)
    cells[i].set(...(r.baseLight||[-1,1]),...(r.loftLight||[-1,1]))
    axes[i].set(r.c,r.s,...(r.loft||[0,0]))
 }
 return p=>{
    let first=null,second=null
    for(const r of chambers){
      const x=p.x-r.x,z=p.z-r.z,y=p.y-r.y
      if(Math.abs(x)>61||Math.abs(z)>61)continue
      const dx=Math.max(0,Math.abs(r.c*x-r.s*z)-r.inside[0])
      const dz=Math.max(0,Math.abs(r.s*x+r.c*z)-r.inside[2])
      const dy=Math.max(0,-y,y-r.height)
      r.distance=dx*dx+dy*dy+dz*dz
      if(r.distance>36*36)continue
      if(!first||r.distance<first.distance){second=first;first=r}
      else if(!second||r.distance<second.distance)second=r
    }
    push(0,first);push(1,second)
 }
}
export const volumeSelection=`
 uniform vec4 roomCentre[2],roomShape[2],roomCells[2],roomAxis[2];
 float nearWall(vec3 p,vec4 origin,vec4 shape,vec4 ax){
   vec3 t=p-origin.xyz;
   vec2 d=abs(mat2(ax.x,ax.y,-ax.y,ax.x)*t.xz)-shape.xz;
   float height=max(shape.y,ax.z+ax.w);
   return max(max(d.x,d.y),max(-t.y,t.y-height));
 }
`
export const chooseRoom=`
  vec4 studio=roomCentre[0],studioSpan=roomShape[0],windowLight=roomCells[0],nodes=roomAxis[0];
  if(roomCentre[1].w>.0){
    float peer=nearWall(P,roomCentre[1],roomShape[1],roomAxis[1]);
    if(peer<.42&&peer<nearWall(P,studio,studioSpan,nodes)){
      studio=roomCentre[1];studioSpan=roomShape[1];
      nodes=roomAxis[1];windowLight=roomCells[1];
    }
  }
`
