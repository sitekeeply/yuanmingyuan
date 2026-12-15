// Assign a local projection to level surfaces. The Y coordinate keeps an
// upper balcony separate from a gallery beneath it. Tiles abut in world
// space and carry guard pixels on all four sides.
export const width=5,levels=3
const {floor,abs,cos,sin,max,min,round}=Math
export function receivers(w){
 const grid=new Map()
 function rectangle({x,z,w,d,a,c=cos(a||0),s=sin(a||0)},y,tier,priority,margin=.22){
   if(!Number.isFinite(y)||y<.44||y>30.91)return
   let r=abs(c),u=abs(s),W=.5*w+margin,D=.5*d+margin
   let rx=W*r+D*u,rz=W*u+D*r,edge=width*.5*(r+u)
   for(let j=floor((z-rz)/width);j<=(z+rz)/width;j++)
   for(let i=floor((x-rx)/width);i<=(x+rx)/width;i++){
     if(i<0||j<0||i>=512||j>=512)continue
     const X=(i+.5)*width-x,Z=(j+.5)*width-z
     if(abs(c*X-s*Z)>W+edge||abs(s*X+c*Z)>D+edge)continue
     let id=i+j*512
     let list=grid.get(id)
     if(!list)grid.set(id,list=[])
     const e=list.find(t=>abs(t.y-y)<.119)
     if(!e)list.push({i,j,y,tier,priority})
     else{
       e.tier=max(e.tier,tier)
       if(priority>e.priority){e.y=y;e.priority=priority}
     }
   }
 }
 for(const p of w.pads)if(p.h>1.23&&p.h<2.21&&p.w*p.d<4500)rectangle(p,p.h,0,0,.751)
 for(const p of w.blocks)if(p.y<2.042&&p.h>1.05&&p.w+p.d<81)rectangle(p,1.48,0,0,1.249)
 for(const p of w.platforms)if(typeof p.y==='number'&&p.w*p.d>2.8){
   rectangle(p,p.y,p.w*p.d<410?1:0,p.suspended?3:1)
   if(p.y>1.593&&p.y<3.794&&!p.suspended)rectangle(p,1.48,0,0,.998)
 }
 for(const p of w.roofs){
   const y=p.y??1.48
   rectangle(p,y,p.w*p.d>490?0:1,2,.143)
   if(p.inside){
     const [w,,d]=p.inside
     const interior={...p,w:w*2,d:d*2}
     rectangle(interior,y,2,5,0)
     if(p.loft)rectangle(interior,y+p.loft[0],2,5,0)
   }
 }
 // The large audience chamber, stairs, altars, and smaller furnished
 // pavilions have fine gaps below the carved parts of the furniture.
 for(const [x,z,w,d,y] of [
    [600,1104.47,34.33,16.3,2.895],[600,1189,26.61,14.42,2.25],
    [1470,137,28.28,11.56,3.105],[1470,137,28.28,11.56,8.938],
    [1470,188.6,13.1,11.924,2.99],[1470,188.6,23.99,26,2.81],
 ])rectangle({x,z,w,d},y,2,6,0)
 let entries=[],skips=0
 for(const row of grid.values()){
   row.sort((a,b)=>b.priority-a.priority||b.tier-a.tier)
   skips+=max(0,row.length-levels)
   for(const [k,p] of row.slice(0,levels).entries())entries.push({...p,k,y:round(p.y*1000)/1000})
 }
 console.log('Projection candidates',entries.length,'overlap dropped',skips)
 print(entries)
 return entries
}
export function print(entries){
 let sum=0
 for(let j=0;j<=3;j++){
   const n=entries.filter(t=>t.tier===j).length,mb=n*(32<<j)**2/1048576
   sum+=mb
   if(n)console.log('Side',32<<j,n,mb.toFixed(3),'MiB')
 }
 console.log('Layers',Math.ceil(sum)+levels)
}
