// Sections of the red balustrade and washed timber stage of Shangxia
// Tianguang. Coordinates of the two rails at a turn are intersected in
// plan, so there is one continuous deck even at the inside of a bend.
import {sin,atan2,hypot,max,min,round,mix,tint,random} from './math.js'
import * as S from './surfaces.js'

const red=0xb43c27,vermilion=0x9b3021,clay=0x6b211a,jade=0x21644d
const wash=0xddd4bf,shoe=0x585047
const pair=[-1,1]

function finial(g){
  const rings=[[0,.079],[.018,.079],[.029,.073],[.062,.073],[.077,.057],
    [.091,.069],[.104,.078],[.119,.067],[.129,.041],[.137,0]]
  g.lathe(0,0,rings,red,S.Coating,12)
  g.lathe(0,0,[[-.036,.082],[-.02,.107],[-.012,.099],[.002,.09]],0xa37229,S.Bronze,8)
}
function baluster(g,h) {
  g.box(0,h*.469,0,.147,h*1.071,.147,red,S.Coating)
  if(g.far)return
  g.box(0,h,0,.163,.056,.163,red,S.Coating)
  g.box(0,.043,0,.179,.088,.179,0x662517,S.Coating)
  if(g.near){
    g.stamp(finial,0,h+.03,0,0,52,1)
    for(const x of pair)g.orb(.074*x,h-.145,0,.008,.021,.021,shoe,S.Bronze,7,4)
  }
}
// A set of opposed square U shapes. The divisions are actual openings.
function panel(g){
  const member=(x,y,w,h,tone)=>g.box(x,y,0,w,h,.045,tone,S.Coating)
  for(const s of pair){
    member(s*.474,.5,.038,.412,vermilion)
    member(0,.5+s*.18,.945,.04,vermilion)
    member(s*.192,.5,.029,.349,jade)
    member(s*.295,.5-s*.074,.21,.034,jade)
    member(s*.392,.5-s*.126,.027,.101,jade)
    member(s*.116,.5+s*.069,.162,.033,clay)
    member(s*.044,.5+s*.121,.027,.096,clay)
  }
  member(0,.5,.062,.066,0xcda450)
}

export function redGallery(g,L,step=2.391,seat=false,last=true,first=true) {
  if(L<.22)return
  const n=max(1,round(L/step)),D=L/n
  const H=seat?1.03:.882
  for(let i=0;i<=n;i++){
    const x=D*i
    if(i===0&&!first||i===n&&!last)continue
    g.at(x,0,0,0,()=>baluster(g,H))
  }
  g.box(L/2,H-.146,0,L,.094,.133,red,S.Coating)
  if(g.far)return
  g.box(L/2,H-.196,0,L,.019,.147,clay,S.Wood)
  g.box(L/2,H-.084,0,L,.032,.119,vermilion,S.Coating)
  const top=H-.208,foot=seat?.466:.23
  g.box(L*.5,foot-.048,0,L,.093,.117,vermilion,S.Coating)
  if(seat) {
    g.box(L*.5,.419,-.158,L,.086,.454,0x92291e,S.Coating)
    g.box(L*.5,.351,-.184,L,.056,.303,clay,S.Wood)
    g.box(L*.5,.282,-.312,L,.104,.039,jade,S.Coating)
    for(let i=0;i<=n;i++){
      const x=min(L-.096,max(.096,i*D))
      for(let z of [-.277,-.057])g.box(x,.181,z,.114,.353,.106,red,S.Coating)
      g.box(x,.331,-.172,.176,.059,.432,red,S.Coating)
    }
  }
  for(let i=0;i<n;i++){
    const x=(i+.5)*D
    if(g.near) {
      const sy=(top-foot)/.399
      g.stamp(panel,x,(top+foot)/2-sy*.5,0,0,81,D-.107,sy,1)
    }
    g.box(x,(top+foot)*.5,0,.043,top-foot,.062,red,S.Coating)
    if(D>1.21)for(let s of pair)g.box(x+D*.337*s,(top+foot)/2,0,.047,top-foot,.066,jade,S.Coating)
  }
}

export function railingLine(w,x1,z1,x2,z2,y,step=2.391,seat=false,last=true,first=true){
  const a=atan2(z1-z2,x2-x1),length=hypot(z2-z1,x2-x1)
  if(length<.244)return
  w.draw(x1,y,z1,a,g=>redGallery(g,length,step,seat,last,first))
  w.localParts(x1,z1,a,y-.13,1.17)(length/2,seat?-.166:0,length,seat?.428:.11)
}

function brace(g,L,y,depth) {
  for(let x of pair) {
    g.rod([x*L,.025-y,0],[x*L,-.342,0],.147,.136,0xb4ad98,10,S.Wood)
    g.post(x*L,-y-.568,0,.155,.66,0x574a39,S.Wood,10,.148)
    if(g.far)continue
    g.post(x*L,-.807,0,.153,.064,0x686054,S.Bronze,9)
    g.post(x*L,-1.047,0,.146,.037,shoe,S.Bronze,10)
    g.box(x*L,-.491,0,.474,.226,.371,0xd7cbb8,S.Wood)
    if(g.near)for(let s of pair) {
      g.rod([x*L,-min(1.46,y+.1),0],[x*L,-.424,s*depth],.053,.057,0xac9c8b,7,S.Wood)
      g.rod([x*L,-.964,0],[x*(L-.542),-.564,0],.055,.057,0x998474,7,S.Wood)
      g.rod([x*L,-.54,s*.174],[x*L,-.54,s*.205],.029,.027,shoe,7,S.Bronze)
    }
  }
  g.box(0,-.472,0,L*2+.606,.237,.307,0xcbbda7,S.Wood)
}
function deckBox(g,W,L,y,n=0,board=true,paint=false){
  if(g.far){
    g.box(0,-.217,0,W,.409,L,wash,S.Wood)
  }else{
    const count=max(2,round(L/.241)),D=L/count
    const gen=random(round(L*1728+W*837))
    if(g.near&&board){
      for(let i=0;i<count;i++){
        const z=-L/2+D*(i+.5)
        const c=tint(paint?0xa53a27:0xa88368,.889+.166*gen())
        g.box(0,-.056,z,W,.112,D-.0047,c,paint?S.Coating:S.Plank)
        if(W<6){
          for(let x of pair)g.post(x*(W*.5-.268),-.003,z,.01,.006,shoe,S.Bronze,6,.013,.71,true)
        }
      }
    }else g.box(0,-.062,0,W,.117,L,paint?vermilion:0x977960,S.Plank)
    for(let s of pair) {
      g.box((W*.5-.164)*s,-.231,0,.267,.283,L,0x77523b,S.Wood)
      g.box((W*.5-.056)*s,-.224,0,.133,.326,L,wash,S.Coating)
      g.box((W*.5-.039)*s,-.376,0,.105,.037,L,0xa69277,S.Wood)
      g.box((W*.5-.039)*s,-.073,0,.138,.091,L,wash,S.Coating)
    }
    g.box(0,-.204,0,.209,.262,L,0x5d3726,S.Wood,.78)
  }
  if(n)for(let i=0;i<n;i++)g.at(0,0,L*((i+.5)/n-.5),0,()=>brace(g,W/2-.294,y,min(.747,L/n*.391)))
}
// A large platform has rows of pile caps below its beams. Recess the
// courses at either end to show the change of direction of the boards.
export function pier(w,x,z,W,D,y,a=0,paint=false){
  w.walk(x,z,W,D,y,a)
  w.draw(x,y,z,a,g=>{
    const N=Math.ceil(W/3.346),M=Math.ceil(D/3.54),d=W/N
    for(let j=0;j<N;j++)g.at((j+.5-N/2)*d,0,0,0,()=>deckBox(g,d,D,y,M,true,paint))
    for(let s of pair){
      g.box(0,-.192,(D/2-.041)*s,W+.067,.383,.127,wash,S.Coating)
      if(!g.far)g.box(0,-.371,(D/2-.033)*s,W+.051,.066,.154,0x998067,S.Wood)
    }
  })
}
function segment(w,a,b,width,y,end1,end2,index){
  const [x1,z1]=a,[x2,z2]=b,dx=x2-x1,dz=z2-z1,L=hypot(dx,dz)
  const angle=atan2(dx,dz),x=(x1+x2)/2,z=(z1+z2)/2,D=width/2
  const n=Math.ceil(L/4.267)
  w.walk(x,z,width,L,y,angle)
  w.draw(x,y,z,angle,g=>{
    // Each floorboard meets the mitre instead of overlapping the
    // neighbouring segment. Positive X at this heading runs along (dz,-dx).
    const count=g.near?round(L/.253):1
    for(let i=0;i<count;i++){
      const v=(i+.011)/count,u=(i+.993)/count
      const corners=(t,r)=>[D*r,-(g.near?0:.008),L*(t-.5)+r*mix(end1,end2,t)]
      const a=corners(v,-1),b=corners(u,-1),c=corners(u,1),d=corners(v,1)
      const tone=tint(0x987e64,.939+.09*sin(i*2.313+index))
      g.face(a,b,c,d,tone,S.Plank,1,D/2)
      if(g.near){
        g.face([a[0],-.111,a[2]],a,d,[d[0],-.111,d[2]],0x65402e,S.Wood)
        g.face(b,[b[0],-.111,b[2]],[c[0],-.111,c[2]],c,0x5b3f2f,S.Wood)
      }
    }
    g.box(0,-.111,0,width-.045,.121,L-.043,0x4a3226,S.Wood)
    g.box(0,-.236,0,.152,.273,L,0x796154,S.Wood)
    for(let s of pair){
      const span=L+s*(end2-end1),mid=s*(end1+end2)/2
      g.box((D-.098)*s,-.207,mid,.221,.343,span,wash,S.Coating)
      if(g.far)continue
      g.box((D-.067)*s,-.359,mid,.167,.061,span,0x9f8a75,S.Wood)
      g.box((D-.082)*s,-.044,mid,.173,.108,span,0xe0d4c2,S.Coating)
      g.box((D-.252)*s,-.223,mid,.227,.265,span,0xb19f89,S.Wood)
    }
    for(let i=0;i<n;i++)g.at(0,0,((i+.43)/n-.5)*L,0,()=>brace(g,D-.244,y,min(.824,L*.249)))
  })
  w.edges.push({x1,z1,x2,z2,w:width,wood:true,y})
}
// Offset each polyline by half the deck width. Dot products give a
// shared mitre line at each join. The rail and the walking mesh use the
// same centre line and local axes.
export function crookedBridge(w,points,width,y) {
  const D=width/2
  const v=points.slice(1).map(([x,z],i)=>{
    const dx=x-points[i][0],dz=z-points[i][1],inv=1/hypot(dx,dz)
    return [dx*inv,dz*inv]
  })
  const offsets=points.map(([x,z],i)=>{
    const a=v[max(0,i-1)],b=v[min(v.length-1,i)],scale=D/(1+a[0]*b[0]+a[1]*b[1])
    const dx=(a[1]+b[1])*scale,dz=-(a[0]+b[0])*scale
    return {x,z,dx,dz}
  })
  for(let i=0;i<v.length;i++){
    const A=offsets[i],B=offsets[i+1],[tx,tz]=v[i]
    const a=A.dx*tx+A.dz*tz,b=B.dx*tx+B.dz*tz
    segment(w,points[i],points[i+1],width,y,a,b,i)
    for(let s of pair){
      const f=s*(1-.118/D)
      railingLine(w,A.x+A.dx*f,A.z+A.dz*f,B.x+B.dx*f,B.z+B.dz*f,y,2.263,false,i===v.length-1)
    }
    if(i)w.walk(A.x,A.z,width*.914,width*.914,y,atan2(A.dx,A.dz))
  }
}
