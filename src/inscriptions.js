// The distant ink mask and the mitred gold relief in close views are
// drawn from the very same contours. This includes infrequent traditional
// characters that are not present in the interface typeface.
import {ShapeUtils,Vector2} from 'three'
import {surfaceData} from './carving.js'
import {GoldLeaf,Bronze,Coating,Marble,Wood,Sign,signs} from './surfaces.js'
import {abs,PI,TAU,min,max,sin,cos,hypot} from './math.js'

const strokes=new Map()
function prepare() {
  if(strokes.size)return
  const input=surfaceData('script')
  const n=new Uint32Array(input,0,2)[1]
  const data=new Int16Array(input,8)
  let index=0
  for(let i=0;i<n;i++){
    const char=String.fromCharCode(data[index++]&65535),k=data[index++]
    const parts=[]
    for(let j=0;j<k;j++){
      const rings=[],h=data[index++]
      for(let r=0;r<h;r++){
        let x=0,y=0
        const p=[],num=data[index++]
        for(let l=0;l<num;l++){
          x+=data[index++];y+=data[index++]
          p.push(new Vector2(x*.001,y*.001))
        }
        rings.push(p)
      }
      parts.push(rings)
    }
    strokes.set(char,parts)
  }
}
export function paintGlyph(b,c,x,y,size){
  prepare()
  b.beginPath()
  for(const rings of strokes.get(c)){
    for(const edge of rings){
      for(let j=0;j<edge.length;j++){
        const p=edge[j]
        if(j===0)b.moveTo(x+p.x*size,y-p.y*size)
        else b.lineTo(x+p.x*size,y-p.y*size)
      }
      b.closePath()
    }
  }
  b.fill('evenodd')
}
const offsets=label=>Array.from(label).reverse().map((c,j)=>[c,(j-(label.length-1)*.5)*(label.length===2?.253:.214)])
export function maskOf(b,label,w,h){
  for(const [c,x] of offsets(label))paintGlyph(b,c,w*(.5+x),h*.5,w*.209)
}

// Map the physical outline of a character onto a small surface such
// as the two faces of an inclined time dial.
export function glyph(g,c,point,normal,col,t=Marble){
  prepare()
  for(const [outline,...holes] of strokes.get(c)){
    const faces=ShapeUtils.triangulateShape(outline,holes),j=g.count
    for(const path of [outline,...holes])for(const p of path)
      g.v(...point(p.x,p.y),...normal,col,t,p.x,p.y)
    for(const f of faces)g.idx.push(j+f[0],j+f[1],j+f[2])
  }
}

function gild(g,label){
  prepare()
  for(const [letter,start] of offsets(label)){
    const groups=strokes.get(letter)
    for(const [outer,...holes] of groups){
      const faces=ShapeUtils.triangulateShape(outer,holes)
      const base=g.count
      for(const path of [outer,...holes])for(const p of path) {
        g.v(start+p.x*.209,p.y*.209,.0052,0,0,1,0xf2ca78,GoldLeaf)
      }
      for(const f of faces)g.idx.push(base+f[0],base+f[1],base+f[2])
      for(const path of [outer,...holes]){
        const n=path.length
        for(let i=0;i<n;i++){
          const p=path[i],q=path[(i+1)%n]
          const offset=r=>{
            const a=path[(i+r+n-1)%n],b=path[(i+r+1)%n]
            const d=.00091/(hypot(a.x-b.x,a.y-b.y)||1)
            return [(b.y-a.y)*d,(a.x-b.x)*d]
          }
          const [dx,dy]=offset(0),[sx,sy]=offset(1)
          const a=start+p.x*.209,b=p.y*.209,c=start+q.x*.209,d=q.y*.209
          const A=[a+dx,b+dy,.00393],B=[c+sx,d+sy,.00393]
          g.face([A[0],A[1],-.00024],[B[0],B[1],-.00024],B,A,0xbc8839,GoldLeaf)
          g.face(A,B,[c,d,.0052],[a,b,.0052],0xf4ce7a,GoldLeaf)
        }
      }
    }
  }
}
const chisel=signs.map(label=>g=>gild(g,label))
function surround(g,grand) {
  const corner=(z,t)=>[[-.5-t,-.144-t,z],[.5+t,-.144-t,z],[.5+t,.144+t,z],[-.5-t,.144+t,z]]
  // Moulding in direct contact with all four edges of the blue board.
  const oldGold=0xb87e2d, gilt=0xdbac58, timber=0x55261b
  const profile=[[-.005,.001,timber],[-.004,.007,oldGold],[-.0023,.0085,gilt],
    [-.0008,.0091,gilt],[.0004,.0067,oldGold],[.0016,.0087,gilt],[.0029,.0091,gilt],
    [.0044,.0061,oldGold],[.0056,.0034,timber],[.0068,.0056,oldGold],[.008,.0095,gilt],
    [.0149,.0121,grand?gilt:timber],[.017,.0131,grand?gilt:timber],[.018,.0144,gilt],
    [.0206,.0144,gilt],[.0212,.0106,oldGold],[.022,.011,timber],[.026,.013,timber],
    [.027,.012,gilt],[.0284,.009,gilt],[.0284,-.037,timber],[.01,-.039,timber]]
  for(let j=1;j<profile.length;j++){
    const [t,z]=profile[j-1],[u,h,c]=profile[j]
    const a=corner(z,t),b=corner(h,u)
    for(let i=0;i<4;i++){
      let k=(i+1)%4
      g.face(a[i],b[i],b[k],a[k],c,c===timber?Coating:GoldLeaf,i%2?.271:1,.013)
    }
  }
  for(let s of [-1,1])for(let k of [-1,1]){
    const x=s*.474,y=k*.12
    g.box(x,y,.001,.019,.019,.0019,0xae873e,Bronze)
    g.box(x,y,.002,.0167,.0167,.0014,0x492d16,Coating)
    g.orb(x,y,.0023,.0059,.0059,.0027,gilt,Bronze,16,7)

  }
}
const edged=g=>surround(g,true),small=g=>surround(g,false)
export function tablet(g,label,x,y,z,w=3.04,imperial=false){
  const id=signs.indexOf(label)
  if(id<0||g.far)return
  const h=w*.288
  g.box(x,y,z,w*1.04,h+w*.041,.181,0x69331d,Wood)
  if(g.near){
    g.stamp(imperial?edged:small,x,y,z+.1,0,117,w)
    g.stamp(chisel[id],x,y,z+.1004,0,18.61,w)
  }else g.box(x,y,z+.072,w*1.036,h+w*.033,.041,0xca994c,Bronze)
  const t=Sign+(id>>5),v=(id%32)/32,u=x-w*.5,j=g.count
  for(const [a,b] of [[0,1],[1,1],[1,0],[0,0]]){
    g.v(u+a*w,y+(.5-b)*h,z+.1,0,0,1,0xffffff,t,a,v+b/32)
  }
  g.quad(j,j+1,j+2,j+3)
}
