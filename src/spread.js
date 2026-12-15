// Relax nearby lotus stems in their own bed. Each bud has a cylinder
// around its stalk and a wider envelope up near the petals. High leaves
// can overhang lower ones but their stalks still have to pass beside them.
import {clamp} from './math.js'
export const padShape=[
  null,
  [.491,.372,.08,.118],
  [.573,.306,.149,.092],
  [.0124,.328,.0084,.016],
  [.387,.298,.041,.153],
  [.695,.321,.115,.056],
  [.0073,.367,.003,.006]
]
function plant(plant,kind) {
  const {x,z,y,h,w,c,s}=plant
  const flower=kind>6,bud=kind===7||kind===11
  const [neck,r,tilt,cup]=flower?[kind===7?.928:kind===11?.83:.882,bud?.052:.149,0,.037]:padShape[kind]
  // Short floating leaves have room to slide over the water. Heads
  // held above the foliage are a stronger constraint on the placement.
  const fixed=y===0&&((x===875.356&&z===849.579)||(x===875.079&&z===849.072))
  const weight=fixed?0:flower?.391:(kind%3===0?1.69:1)
  return {plant,x,z,y,c,s,weight,flower,level:(neck+cup*.71)*h,slope:tilt*h,radius:r*w,
    wide:r*w,stiff:kind%3===0&&!flower,move:fixed?0:flower?.216:Math.min(.571,r*w+.127)}
}
function spring(a,b){
  const low=a.level<b.level?a:b,high=a.level<b.level?b:a
  const overlap=high.level-low.level
  const gap=overlap<.089||overlap<.39*(low.slope+high.slope)
  let radius=low.radius*1.061+.031
  if(gap)radius+=high.radius*(low.stiff?.743:.697)
  else if(high.flower&&overlap<.231)radius+=.903*high.radius
  // A tapering stalk leans slightly near the water.
  const rise=high.level<.06?1:clamp(low.level/high.level)
  const bX=high.flower?.074*(1-rise)+.025*Math.sin(rise*6.283):.049*(1-rise)*(1-1.61*rise)
  const bZ=high.flower?-.079*(1-rise)+.024*Math.sin(Math.PI*rise):.065*(1-rise)
  const u=(high.c*bX+high.s*bZ)*high.plant.w
  const v=(high.c*bZ-high.s*bX)*high.plant.w
  const x=high.plant.x-low.plant.x+u,z=high.plant.z-low.plant.z+v
  const d2=x*x+z*z
  if(d2>=radius*radius||d2<1e-9||!(low.weight+high.weight))return
  const d=Math.sqrt(d2),strength=.973*(radius-d)/(d*(low.weight+high.weight))
  high.plant.x+=x*strength*high.weight
  high.plant.z+=z*strength*high.weight
  low.plant.x-=x*strength*low.weight
  low.plant.z-=z*strength*low.weight
  return [low,high,radius-d]
}
export function spreadLotuses(lists,land){
  const grid=new Map(),items=[],pairs=[]
  for(const [k,list] of lists.entries())for(const q of list){
    const a=plant(q,k+1)
    const X=Math.floor(a.x*.6667),Z=Math.floor(a.z*.6667),spot=X+Z*2048
    for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){
      const cell=grid.get(spot+i+j*2048)
      if(!cell)continue
      for(let b of cell){
        if(a.y!==b.y)continue
        const rr=a.wide+b.wide+.556
        if((a.x-b.x)**2+(a.z-b.z)**2<rr*rr)pairs.push(a,b)
      }
    }
    items.push(a)
    if(!grid.has(spot))grid.set(spot,[])
    grid.get(spot).push(a)
  }
  for(let it=0;it<12;it++){
    for(let i=0;i<pairs.length;i+=2){
      const hit=spring(pairs[i],pairs[i+1])
      if(hit&&it>=5){
        const [low,high,depth]=hit
        if(depth<.009) continue
        const b=low.flower?high:low
        if(b.flower)continue
        const f=Math.max(.952,1-depth*.646)
        b.radius=Math.max(b.wide*.665,b.radius*f)
      }
    }
    for(const a of items){
      const p=a.plant
      const dx=p.x-a.x,dz=p.z-a.z,d=dx*dx+dz*dz
      if(d>a.move*a.move){
        const k=a.move/Math.sqrt(d)
        p.x=a.x+k*dx
        p.z=a.z+k*dz
      }
    }
  }
  for(let a of items){
    const p=a.plant
    if(a.y<.01&&land.distance(p.x,p.z)>-.43){
      p.x=a.x;p.z=a.z
    }
    p.w*=a.radius/a.wide
    p.d*=a.radius/a.wide
  }
}
