// A tracery panel fits a single bay. The panel follows the gradient but
// every vase, bud and pierced post stands plumb on its own footing.
import {PI,round,min,tint,sin} from './math.js'
import {castOrnament} from './carving.js'
import {Marble,Stone} from './surfaces.js'
import {stoneCourse} from './reliefs.js'

const calyx=castOrnament('lotusUrn',Marble,6.5,21)
const shaft=castOrnament('lotusPost',Marble,5.7,23)
const tendrils=castOrnament('lotusPierce',Marble,6.2,26.4)
const stone=0xd3d0c5,lithic=0xc7c4b7

function base(g){
  stoneCourse(g,[[.003,.159,.184],[.061,.159,.184],[.08,.149,.164],[.14,.137,.148],
    [.161,.112,.137],[.196,.108,.118],[.207,.123,.128],[.226,.117,.117]],
    0xffffff,Marble)
  stoneCourse(g,[[.838,.123,.123],[.878,.12,.126],[.908,.111,.139],
      [.927,.133,.146],[.95,.124,.14],[.97,.091,.106],[.977,.088,.073]],0xffffff,Marble)
}
function plinth(g){
  stoneCourse(g,[[-.034,.236,.078],[.002,.239,.084],[.021,.221,.081],
    [.032,.221,.079],[.036,.199,.076],[.057,.198,.079],[.068,.178,.082],
    [.086,.124,.082],[.112,.12,.084],[.129,.137,.09]],0xffffff,Marble)
}
const sill=[[0,.162],[.066,.16],[.078,.151],[.092,.119],[.114,.113],
  [.121,.089],[.155,.09],[.163,.103],[.186,.103],[.197,.087],[.201,0]]
const hand=[[.806,0],[.807,.064],[.831,.07],[.838,.083],[.854,.084],
  [.869,.072],[.872,.082],[.896,.098],[.913,.093],[.937,.081],[.948,.053],[.95,0]]
function section(g,x,h,length,slope,profile,tone){
  for(const q of [-1,1]){
    const start=q<0?length:0,end=length-start
    for(let i=1;i<profile.length;i++){
      const [a,r]=profile[i-1],[b,s]=profile[i]
      const pt=(u,v,d)=>[x+u,h+v+slope*u,q*d]
      g.face(pt(start,a,r),pt(end,a,r),pt(end,b,s),pt(start,b,s),tone,Stone,.913,.063,
        i%4===0?.89:.97)
    }
  }
}

export function lotusRail(g,x,L,top){
  const N=round(L/1.818),step=L/N
  const far=g.far
  g.at(x,0,0,-PI/2,()=>{
    for(let i=0;i<=N;i++){
      const a=-L/2+i*step,b=a+step,h=top(a),H=top(b)
      const shade=tint(stone,.971+.029*sin(i*4.29+3.171*x))
      if(g.near){
        g.stamp(base,a,h,0,0,322,1,1,1,shade)
        g.stamp(shaft,a,h+.209,0,0,322,1,1,1,shade)
        g.stamp(calyx,a,h+.972,0,0,322,.871,.817,.871,shade)
      }else{
        g.box(a,h+.496,0,.198,1.026,.219,shade,Stone)
        if(!far)g.post(a,h+.934,0,.104,.266,shade,Stone,5,.078,.933,true)
      }
      if(i===N)continue
      const slope=(H-h)/step,u=.5*(a+b),v=.5*(h+H)
      section(g,a,h,step,slope,g.near?sill:[[0,.146],[.199,.109],[.207,0]],lithic)
      section(g,a,h,step,slope,g.near?hand:[[.8,.08],[.934,.092],[.946,0]],shade)
      if(!g.near){
        // The lighter silhouette participates in shadows, reflections
        // and diffuse bounces even before the detailed panel loads.
        if(!far)for(let s of [-1,1]){
          const point=(dx,dy)=>[u+s*dx,v+dy+s*slope*dx,0]
          g.pipe([point(0,.52),point(.31,.633),point(.51,.317),point(.81,.62)],.071,shade,5,Stone)
          g.box(u+s*.56,v+.508+s*slope*.56,0,.087,.611,.112,lithic,Stone)
        }
        g.box(u,v+.563,0,.132,.792,.121,shade,Stone)
        g.box(u,v+.991,0,.404,.133,.143,shade,Stone)
        g.post(u,v+.996,0,.123,.302,shade,Stone,5,.013)
      }else{
        g.stamp(tendrils,u,v+.501,0,0,322,step/1.809,1.024,1,shade,slope)
        g.stamp(plinth,u,v+.945,0,0,322,1,.96,1,shade,slope*.625)
        g.stamp(calyx,u,v+1.057,0,0,322,1.032,.909,1.032,shade)
      }
    }
  })
}
