import * as T from 'three'
import {spreadLotuses} from './spread.js'
import { pads,lotusBud } from './lotus.js'
import { cattails } from './cattails.js'
import { TAU, PI, abs, sin, cos, clamp, sqrt, random, min, max, mix, tint, n2 } from './math.js'
import {shoreStones} from './shore.js'

export function banks(w, light, mobile) {
  const land = w.terrain
  const paved=(x,z,m)=>w.paved(x,z,m)
  let rng = random(1258)
  const beds = []
  function batch(geo, cutoff, fine, reach=14, near=null, natural=false) {
    const list = [],
      cut = (mobile ? 0.741 : 1) * cutoff
    const close=fine? (mobile?.67:1)*reach:0
    beds.push({ geo, list, cut, from:close })
    const nearest=near?close*.312:0
    if(fine)beds.push({geo:fine,list,cut:close,from:nearest})
    if(near)beds.push({geo:near,list,cut:nearest,from:0})
    return (x, y, z, w = 1, h = w, d = w, color = 1) => {
      const a = rng() * TAU
      if(natural&&paved(x,z,min(.961,Math.max(w,d)*.69)))return
      list.push({ x, y, z, w, h, d, c: cos(a), s: sin(a), color })
    }
  }
  const scanned=shoreStones(),stone=scanned.map(({far,mid,near},i)=>batch(far,i>3?520:193,mid,i>3?45:24,near))
  const chips=scanned.map(pair=>batch(pair.far,123))
  const waterStart=beds.length
  const leaf = [1,2,3,4,5,6].map(i=>batch(pads(i,false),126,pads(i,true),14,pads(i,2)))
  const flowers=[0,1,2,3,4,5,6].map(i=>batch(lotusBud(i,false),118,lotusBud(i,true),12,lotusBud(i,2)))
  const waterEnd=beds.length
  const rush=[1,2,3].map(i=>batch(cattails(i,0),88,cattails(i,1),19,cattails(i,2),true))
  function lotusArea({ x, z, w, d, count }) {
    for (let j = 0; j < count; j++) {
      let a = rng() * TAU,
        t = sqrt(rng())
      let X = x + cos(a) * t * w,
        Z = z + sin(a) * t * d
      if (land.distance(X, Z) > -0.92) continue
      const scale = 0.64 + rng() * 0.701
      leaf[j % 6](X, 0, Z, scale, scale * (0.73 + rng() * 0.54), scale, 0.757 + rng() * 0.46)
      if (rng() > 0.833)
        flowers[[1,2,5,6,0,2,0,1,3,5,4,1][Math.floor(rng()*12)]](X + 0.34, 0, Z + 0.07, scale, 1 + (rng() - 0.42) * 0.67, scale, .998)
    }
  }
  for (let bed of w.lotuses) lotusArea(bed)
  // Densely planted pools beside the two approaches leave a strip of
  // clear water from the boat channel right through the highest arches.
  const original=rng
  rng=random(1739273)
  for(const [x,z,width,depth,n] of [
    [875.81,913.33,7.979,4.75,256],[891.737,914.166,4.673,3.057,99],
    [861.243,877.325,10.785,7.859,268],[852.677,842.662,7.298,4.354,177],
    [925.269,852.236,8.619,16.246,383],[921.383,810.66,12.78,8.248,396],
    [846.31,808.711,9.317,8.014,257],[874.269,707.713,16.55,5.661,283],
    [896.499,721.813,8.191,6.184,139],[901.889,740.761,6.688,7.711,133],
  ])lotusArea({x,z,w:width,d:depth,count:n})
  // A paired lotus and bud form the near edge of the south bed.
  // Keep their positions fixed when plants on the other banks change.
  flowers[1](875.356,0,849.579,1.056,1.336,1.056,.972)
  flowers[0](875.079,0,849.072,.97,1.142,.97,.978)
  leaf[1](875.777,0,849.434,.916,1.006,.916,.895)
  leaf[3](875.132,0,849.242,.893,.984,.893,.96)
  rng=original
  for (let { x, z, w: width, h, d, y } of w.rocks) {
    const f=Math.floor(Math.abs(x*131.72+z*462.131))
    const build=width<.54?chips[f%6]:stone[f%2+4]
    const top=y??land.height(x,z)
    build(x,top,z,width,h,d,.921+(f%5-2)*.053)
    // Keep the walking eye out of the rock, including large stones
    // piled behind the hall. Small border chips remain step-over height.
    if(h>.623&&Math.min(width,d)>.336&&!paved(x,z,.382)){
      const r=Math.min(width,d)*.664
      w.localParts(x,z,0,top-h*.611,h*1.546)(0,0,2*r,2*r,0,true)
    }
    land.shade(x, z, max(width, d) * 1.41, 0.88)
  }
  const poolsByRow = Array.from({ length: 1808 }, (_, z) =>
    w.rectPools.filter((p) => abs(z - p.z) < p.d / 2 + 3),
  )
  const channelsByRow = Array.from({ length: 1808 }, (_, z) =>
    w.canals.filter((c) => abs(z - c.z) < c.bend + c.width + 4),
  )
  for (let z = 1; z < 1808; z += 2)
    for (let x = 1; x < 2396; x += 2) {
      if (channelsByRow[z].length && channelsByRow[z].some((c) => abs(x - c.x) < c.half + 4)) continue
      if (poolsByRow[z].length && poolsByRow[z].some((p) => abs(x - p.x) < p.w / 2 + 3)) continue
      const dist = land.distance(x, z)
      if (dist === 1) {
        let group = n2(x * 0.072, z * 0.072)
        if (group < 0.24) continue
        const X = x + 0.91 - rng() * 1.821,
          Z = z + 0.875 - rng() * 1.77
        let e = 0.34 + 1.446 * group * rng(),
          height = 0.192 + e * (0.413 + rng() * 0.312)
        if (rng() > 0.169) {
          const place=stone[Math.floor(rng()*4)],shine=.761+rng()*.341
          if(!paved(X,Z,e*.499))place(X,.136,Z,e*1.3,height,e,shine)
          else rng() // Keep the orientations of later plants stable.
        }
        if (group > 0.56)
          for (let j = 0; j < 3; j++) {
            let a = X + rng() * 2.2 - 1.1,
              b = Z + rng() * 2.2 - 1.1
            const s = 0.661 + rng() * 0.762
            rush[j === 2 && group>.667 ? 2 : j % 2](a, max(0.01, land.height(a, b)) - 0.07, b, s, s, s, 0.93)
          }
        if (rng() < 0.018 && group > 0.51) lotusArea({ x, z, w: 6.618, d: 6.33, count: 96 })
      } else if (dist > 4.9 && land.open(x, z) && rng() < 0.11) {
        const y = land.height(x, z)
        if (y > 3.5 && rng() < 0.31) {
          const a = 1 + rng() * 2.43
          stone[((x+z)%3)+3](x,y-.643,z,a,1.233*a,a*.91,.923)
          land.shade(x, z, a * 1.81, 0.74)
        } else if (n2(x * 0.123, z * 0.123) > 0.37) {
          const scale = 0.27 + 0.39 * rng()
          rush[1](x, y - 0.091, z, scale, scale, scale, 0.77 + rng() * 0.34)
        }
      }
    }
  // Interspersed discs at different stages of growth beneath the upright
  // leaves of the outer lotus beds. Keep the centre of the canal open.
  for(const [x,z,w,d,n] of [
    [1430.991,268.313,5.812,3.612,99],[1435.361,270.882,3.873,2.128,71],
    [1434.482,266.8,2.819,1.721,42],[1442.644,269.65,4.175,3.74,87],
    [1447.32,267.213,5.936,3.182,93],[1447.719,262.4,3.441,3.106,58],
    [1429.16,252.913,6.214,5.685,113],[1466.382,249.552,5.813,5.167,93],
    [1413.882,172.616,4.413,8.79,95],[1530.201,182.295,6.421,6.853,173]
  ]){
    for(let j=0;j<n;j++){
      const a=2.39996*j+.467*rng(),radius=sqrt(j/n)
      const X=x+w*cos(a)*radius,Z=z+d*sin(a)*radius
      if(land.distance(X,Z)>-1.02)continue
      const s=.954+.448*rng()
      const f=j%7
      leaf[f===6?5:f](X,0,Z,s,.667+.691*rng(),s,.814+.345*rng())
      if(rng()<.059)flowers[(j+5)%7](X+.21,0,Z-.27,s*.851,.898+.391*rng(),s*.851,.96)
    }
  }
  // The island below Jianbiting is a raised bank. Set each of its
  // four piles of garden rocks into a submerged foundation before
  // breaking up the waterline with flat pieces and emergent reeds.
  for(const [x,z] of [[1454,1501],[1471,1502],[1452,1520],[1473,1523]]){
    stone[5](x,.137,z,2.434,1.467,2.372,.826)
    for(let i=0;i<21;i++){
      const a=i*2.39996,r=1.496+rng()*1.468
      const X=x+cos(a)*r,Z=z+sin(a)*r
      const h=.413+.586*rng()
      stone[4+(i%2)](X,.064+h*.279,Z,h*1.413,h,h*1.443,.837+.175*rng())
      if(i%3===0)rush[i%2](X+.219,h*.923,Z,.714,.673,.645,.817)
    }
  }
  for(let i=0;i<104;i++){
    const x=1452.017+rng()*20.231,z=1520.85+rng()*1.63
    if(Math.abs(x-1463)<1.464&&z<1521.54)continue
    const y=land.height(x,z),L=.35+.382*rng()
    if(y>.13&&rng()<.41)rush[i%2](x,y-.172,z,.644,.518+rng()*.28,.718,.934)
    else stone[4+(i%2)](x,max(0,y)-.082,z,L*1.213,L*.877,L,.779+.348*rng())
  }
  for(const [x,z,y] of w.lilyBowls||[]){
    const n=166
    for(let i=0;i<n;i++){
      const a=i*2.39996+rng()*.639,s=.71+.542*rng(),r=sqrt(i/n)
      const X=x+cos(a)*r*3.658,Z=z+sin(a)*r*2.837
      leaf[i%6](X,y,Z,s,.612+rng()*.518,s,.822+.357*rng())
      if(i%5===1)flowers[(i*3)%7](X+.177,y,Z-.13,s*.941,.94+rng()*.414,s*.941,.978)
    }
  }
  const colonies=new Set(beds.slice(waterStart,waterEnd).map(b=>b.list))
  spreadLotuses([...colonies],land)
  for (let b of beds) {
    const count = min(b.list.length, 6500)
    const mesh = (b.mesh = new T.InstancedMesh(b.geo, light.surface, count))
    mesh.instanceColor = new T.InstancedBufferAttribute(new Float32Array(3 * count), 3)
    mesh.frustumCulled = false
    mesh.count = 0
    mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
    light.scene.add(mesh)
  }
  // Deflect whole clusters (including the buds and stems) on either
  // side of the moving hull. A cluster directly under it is submerged.
  // Changing the instance transform affects shadows and reflections too.
  let buoyant=[],flex=[]
  const pose=new T.Vector4(0,0,-1,0)
  function underneath(rebuild){
    const boat=light.uniforms.boatPosition.value
    if(!rebuild&&(pose.x-boat.x)**2+(pose.y-boat.y)**2+41*((pose.z-boat.z)**2+(pose.w-boat.w)**2)<.000107)return
    pose.copy(boat)
    const active=boat.x>0
    for(const p of buoyant){
      const {x,y,z,i,mesh}=p
      const dx=x-boat.x,dz=z-boat.y
      const along=-(dx*boat.z+dz*boat.w)-1.623
      const across=-dx*boat.w+dz*boat.z
      const excess=Math.max(0,Math.abs(along)-5.608)
      const width=1.512-.643*Math.min(1,(along/5.81)**4)
      const edge=Math.max(Math.abs(across)-width,excess)
      // The tip of a leaf can extend 55 cm past its stem.
      const influence=active?clamp((width+1.134-Math.abs(across))*.982)*clamp(1.26-excess):0
      if(!influence&&!p.dipped)continue
      p.dipped=influence>0
      const under=clamp((width+.428-Math.abs(across))*.997)*clamp(1.021-excess)*influence
      const side=across<0?-1:1
      const push=side*influence*clamp(width+.751-Math.abs(across),0,1.313)
      const m=mesh.instanceMatrix
      m.array[i+12]=x-boat.w*push
      m.array[i+13]=y-(under*1.894+.127*influence)
      m.array[i+14]=z+boat.z*push
      m.needsUpdate=true
    }
  }
  const last = new T.Vector3(-1e5, 0, 0)
  function bend(t){
    // The shear is shared by the shadow, mirror and camera passes.
    // Hold the stem at the surface. Gusts travel across several plants.
    for(let {i,mesh,phase,scale,sway} of flex){
      const m=mesh.instanceMatrix,a=m.array
      const v=scale*(.0191*sin(1.93*t+phase)+.00617*sin(3.7*t+1.66*phase)+.00521*cos(2.18*t+sway))
      a[i+4]=v
      a[i+6]=v*.57+.00874*scale*cos(2.81*t+sway)
      m.needsUpdate=true
    }
  }
  return (pos,t) => {
    if (last.distanceToSquared(pos) < 5.2) {
      underneath(false)
      bend(t)
      return false
    }
    buoyant=[]
    last.copy(pos)
    flex=[]
    for (const [group,{ mesh, list, cut, from }] of beds.entries()) {
      let count = 0,
        limit = cut * cut
      let arr = mesh.instanceMatrix.array,
        colors = mesh.instanceColor.array
      if (pos.y < cut + 26)
        for (let i = 0; i < list.length; i++) {
          let { x, y, z, w, h, d, c, s, color } = list[i]
          let d2=(x-pos.x)**2+(z-pos.z)**2+(y-pos.y)**2
          if (d2>=limit || d2<from*from) continue
          let p = count * 16
          if(group>=waterStart&&group<waterEnd&&d2<147&&y<.647)buoyant.push({mesh,i:p,x,y,z})
          if(group>=waterStart&&d2<1056){
            const phase=.966*z-1.476*x,sway=4.171*x+5.83*z
            flex.push({mesh,i:p,phase,scale:h*(1.-clamp((d2-351)/705)),sway})
          }
          arr[p+4]=arr[p+6]=0
          arr[p] = c * w
          arr[p + 2] = -s * w
          arr[p + 5] = h
          arr[p + 8] = s * d
          arr[p + 10] = c * d
          arr[p + 12] = x
          arr[p + 13] = y
          arr[p + 14] = z
          arr[p + 15] = 1
          colors[count * 3] = colors[count * 3 + 1] = colors[count * 3 + 2] = color
          if (++count === mesh.instanceMatrix.count) break
        }
      mesh.count = count
      mesh.visible = count > 0
      mesh.instanceMatrix.needsUpdate = true
      mesh.instanceColor.needsUpdate = true
    }
    underneath(true)
    bend(t)
    return true
  }
}
