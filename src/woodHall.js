// The garden's Peony Terrace. Every measurement in this interpretation
// is to the axis of a post. The three openings face the flower garden.
import {PI,sin,cos,rotate} from './math.js'
import {roof} from './roof.js'
import {tablet} from './inscriptions.js'
import {pull} from './joinery.js'
import {timberColumn} from './columns.js'
import {muntins} from './muntins.js'
import {furnish,roomCollision} from './interiors.js'
import {cornice,engraving} from './nanmu.js'
import * as S from './surfaces.js'
const bay=5.387,depth=4.244,W=bay*3,D=depth*3,h=5.073
const porch=1.813,A=W*.5-porch,B=D*.5-porch
const bow=0x795132,wood=0x95623c,hard=0xab764a,shadow=0x64402c
const beam=S.BeamWood,pair=[-1,1]
const barH=3.573,barY=.166+barH*.5

function shutter(g,fine,pattern){
 // The leaf is measured in fractions of its total height and width,
 // but the depth of a moulding is measured in metres.
 for(const s of pair){
   const x=s*.447
   g.box(x,0,0,.102,.999,.117,wood,S.Nanmu)
   g.box(x+s*.031,0,.059,.009,.993,.019,hard,S.Nanmu)
   g.box(x-s*.037,0,.062,.011,.992,.015,hard,S.Nanmu)
 }
 g.box(0,-.303,0,.799,.393,.047,wood,beam)
 g.box(0,.469,0,.794,.061,.055,wood,beam)
 for(const [y,w] of [[.477,.045],[.447,.012],[-.108,.04],[-.194,.026],[-.401,.028],[-.48,.039]]){
   g.box(0,y,0,.804,w,.113,bow,beam)
   g.box(0,y,.054,.793,.008,.015,hard,beam)
 }
 for(let s of pair)g.at(0,0,0,s===1?0:PI,()=>{
   // The raised bars are visible from the room as well as the veranda.
   muntins(g,-.091,.446,pattern,fine,0x82502e)
   for(let [y,width,height,t] of [[-.156,.762,.053,1],[-.297,.751,.168,2],[-.438,.759,.039,1],[.468,.761,.029,3]]){
     g.panel(0,y,.024,width,height,0xe1b588,S.CarvedWood+t)
     for(let side of pair){
       g.box(0,y+side*(height+.004)*.5,.043,width+.023,.006,.041,hard,beam)
       g.box((width+.009)*.5*side,y,.044,.014,height+.004,.038,0x9a673f,S.Nanmu)
     }
   }
 })
}
const leaves=[1,2].map(pattern=>{
   const near=g=>shutter(g,true,pattern),far=g=>shutter(g,false,pattern)
   near.level=d=>d<9.86?near:far
   return near
})

function glazing(g,w,door,pattern=0){
 const l=w-.337,n=door?4:Math.max(2,Math.round(l/.908))
 g.box(0,.109,0,l+.1,.145,.183,shadow,beam)
 g.box(0,.179,0,l+.092,.033,.197,hard,beam)
 g.box(0,barH+.433,0,l+.134,.521,.172,wood,beam)
 for(let s of pair){
    g.box(s*(l*.5+.005),barY,0,.122,barH+.085,.186,bow,S.Nanmu)
    g.box(0,barH+.209,.086*s,l,.087,.042,hard,beam)
    if(!g.far)g.at(0,barH+.446,s*.092,s===1?0:PI,()=>{
      for(let j=0;j<n;j++){
        const x=l*((j+.5)/n-.5)
        g.panel(x,0,0,l/n-.074,.282,0xdbb78f,S.CarvedWood+1)
        if(j>0)g.box(x-l/(2*n),0,.014,.067,.348,.068,bow,S.Nanmu)
      }
      g.box(0,.164,.024,l,.056,.058,hard,beam)
      g.box(0,-.164,.024,l,.056,.058,hard,beam)
    })
 }
 function one(x,z,a,width,hardware=0){
   if(!g.near){
     g.at(x,barY,z,a,()=>{
       g.box(0,0,0,width,barH,.109,wood,beam)
       g.panel(0,barH*.18,.057,width*.802,barH*.524,0xbfa482,S.Rhombus,2,5)
     })
     return
   }
   // Thin backing also supplies the radiance probes in the room.
   g.at(x,barY,z,a,()=>{
      g.panel(0,barH*.18,0,width*.804,barH*.542,0xe7d6bd,S.Silk)
      g.box(0,-barH*.311,0,width*.977,barH*.365,.033,bow,beam)
      for(let s of pair)g.box(width*.46*s,0,0,width*.083,barH,.033,bow,S.Nanmu)
   })
   g.stamp(leaves[pattern],x,barY,z,a,160,width,barH,1)
   if(hardware)g.at(x,barY,z,a,()=>{
      const u=width*.396*hardware
      for(let s of pair)g.stamp(pull,u,-.49,s*.059,s===1?0:PI,12,.861)
      for(let y of [-1.378,1.312])g.box(-u,y,.061,.192,.062,.013,0xa07845,S.Bronze)
   })
 }
 const width=(l-.098)/n
 if(!door){
   for(let i=0;i<n;i++)one((i+.5-n*.5)*width,0,0,width)
 }else for(let s of pair){
   // Two folded leaves on each side leave a true opening.
   for(let j=0;j<2;j++){
     const a=-s*(1.53-j*.071)
     one(s*2.119-s*.5*width*cos(a)+s*(j-.5)*.154,.013+s*.5*width*sin(a),a,width,j?-s:0)
   }
   for(let y of [.381,2.129,3.397])g.box(s*2.347,y,.031,.279,.079,.092,hard,beam)
 }
}

function screens(g,span,b,enter){
 const first=span*.5
 const section=span/2-b/2
 for(let s of pair)g.at(s*(first*.5+b*.25),0,0,0,()=>glazing(g,section,false))
 g.at(0,0,0,0,()=>glazing(g,b,enter,1))
 for(const u of [-span*.5,-b*.5,b*.5])
   timberColumn(g,u,0,h-.302,.192,bow,false,S.Nanmu)
}

function railing(g,l){
 for(const [y,H,d,col] of [[.101,.126,.128,bow],[.193,.061,.126,hard],[.526,.097,.129,wood],[.608,.061,.149,hard]]){
   g.box(0,y,0,l,H,d,col,beam)
 }
 g.rod([-l*.5,.634,0],[l*.5,.634,0],.069,.069,wood,15,beam)
 const n=Math.round(l/.408),w=l/n
 for(let i=0;i<n;i++){
   const x=(i+.5)*w-l*.5
   g.box(x-w*.5,.339,0,.047,.379,.078,wood,S.Nanmu)
   if(g.near)for(let s of pair){
     const a=[x-w*.44,.348,0],b=[x,.348+s*.126,0],c=[x+w*.44,.348,0]
     g.rod(a,b,.022,.022,hard,4,beam)
     g.rod(b,c,.022,.022,hard,4,beam)
   }
 }
}
function bracket(g){
 // A pierced knee below the beam. A profiled scroll springs out of the
 // column and carries a tapering carved spandrel at its crown.
 const line=[[0,-.61],[.089,-.621],[.152,-.561],[.162,-.482],[.128,-.425],[.205,-.432],[.272,-.389],
 [.287,-.339],[.25,-.296],[.302,-.288],[.394,-.333],[.468,-.327],[.501,-.263],[.621,-.252],
 [.727,-.198],[.757,-.132],[.806,-.183],[.919,-.176],[.981,-.128],[1,-.038]]
 const curve=(t,v,z)=>{
   const [x,y]=line[t]
   return [x,y*(1-v),z]
 }
 for(let s of pair){
   const k=g.count
   g.patch(line.length-1,1,(a,b)=>curve(Math.round(a*(line.length-1)),b,.069*s),
     0xd4af86,S.CarvedWood+1,1,1,1,s<0)
   for(let j=k;j<g.count;j++){
     g.uv[j*3]=line[(j-k)%line.length][0]*.648
     g.uv[j*3+1]=.064-.982*(j-k<line.length?line[j-k][1]:0)
   }
   g.pipe(line.map(([x,y])=>[x,y,.068*s]),.014,hard,8,beam)
   g.pipe([[.051,-.536,.074*s],[.112,-.337,.082*s],[.237,-.239,.084*s],
     [.494,-.163,.08*s],[.671,-.157,.071*s],[.732,-.082,.064*s]],.023,0xb9824d,10,beam)
 }
 g.patch(line.length-1,1,(a,b)=>curve(Math.round(a*(line.length-1)),0,(b-.5)*.139),wood,beam)
}
function lintel(g,l,kind){
 const Y=h-.741
 g.box(0,Y,0,l,.706,.292,bow,beam)
 g.box(0,Y+.348,0,l,.066,.354,hard,beam)
 g.box(0,Y-.332,0,l,.093,.357,wood,beam)
 for(let s of pair){
    g.at(0,Y,.15*s,s<0?PI:0,()=>{
       engraving(g,0,0,0,l-.631,.499,kind)
       cornice(g,0,0,.019,l-.631,.499,.043)
       for(let u of pair)g.box(u*(l/2-.214),0,.014,.121,.607,.076,wood,S.Nanmu)
    })
    g.stamp(bracket,-s*(l*.5-.159),Y-.345,0,s===1?0:PI,54,.866,.764,1)
 }
}
function arcade(g,b,front){
 for(let u of [-1,0,1]){
   g.at(u*b,0,0,0,()=>{
      if(u!==0)railing(g,b-.132)
      lintel(g,b,u!==0?2:front?3:0)
   })
   timberColumn(g,(u-.5)*b,0,h-.206,.214,wood,false,S.Nanmu)
 }
 if(front)tablet(g,'鏤月開雲',0,h-1.022,.314,3.367)
}

function ceiling(g){
 g.box(0,h-.271,0,W+.076,.39,D+.077,shadow,beam)
 if(!g.near)return
 const dx=W/12,dz=D/10,Y=h-.479
 for(let j=0;j<11;j++){
   let z=(j-5)*dz
   g.box(0,Y-.07,z,W,.145,.117,bow,beam)
   g.box(0,Y-.149,z,W,.022,.079,hard,beam)
 }
 for(let j=0;j<13;j++){
   let x=(j-6)*dx
   g.box(x,Y-.077,0,.123,.156,D,wood,beam)
   g.box(x,Y-.168,0,.075,.032,D,hard,beam)
 }
 for(let i=0;i<12;i++)for(let j=0;j<10;j++){
   const x=(i-5.5)*dx,z=(j-4.5)*dz
   const panel=i>=2&&i<=9&&j>=1&&j<=8
   if(!panel)continue
   const a=dx/2-.061,b=dz/2-.056
   g.face([x-a,Y,z-b],[x+a,Y,z-b],[x+a,Y,z+b],[x-a,Y,z+b],
       0xd4ab75,S.CarvedWood+1)
   for(let s of pair){
     g.box(x,Y-.02,z+s*(b-.026),2*a,.084,.063,hard,beam)
     g.box(x+s*(a-.026),Y-.024,z,.063,.092,2*b,hard,beam)
   }
 }
}
const body={w:W,d:D,bays:3,deep:3,h,porch,inside:'tea',ceiling}
const tiles={style:'juan',trim:0x325392,col:0xd0a75c,projection:1.727,rise:4.315,marquetry:true}
export function woodHall(w,x,z,base){
 const y=base+1.216
 const post=w.localParts(x,z,0,y-.15,h)
 const edge=w.localParts(x,z,0,y-.11,.855)
 w.platform(x,z,W+1.736,D+1.736,y,-.557,0,0xd3cbb8)
 w.reserve(x,z,W+5,D+5)
 w.roofs.push({x,y,z,w:W+3.45,d:D+3.45,a:0,col:tiles.col,lit:.74,inside:[A,h-.512,B,bay]})
 roomCollision(w,x,z,body,0,y)
 for(let i=0;i<4;i++){
   const a=i*PI/2,L=i%2?W*.5:D*.5,b=i%2?depth:bay
   const [u,v]=rotate(0,L+.868,a)
   w.steps(x+u,z+v,b-.352,y,base,2.545,a,false,7)
   for(let j of [-1,0,1]){
      post(...rotate((j-.5)*b,L,a),.421,.421,a,true)
      if(j!==0)edge(...rotate(j*b,L,a),b-.18,.174,a)
   }
 }
 w.draw(x,y,z,0,g=>{
   for(let i=0;i<4;i++)g.at(0,0,0,i*PI/2,()=>{
     const l=i%2?W*.5:D*.5,b=i%2?depth:bay
     g.at(0,0,l-porch,0,()=>screens(g,2*(i%2?B:A),b,i===0))
     if(!g.far)g.at(0,0,l,0,()=>arcade(g,b,i===0))
   })
   roof(g,W+3.454,D+3.454,h,tiles)
   furnish(g,body)
 })
}
