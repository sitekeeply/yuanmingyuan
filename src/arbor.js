// Branches are grown from the open ends of a species-specific scaffold.
// The same random stream supplies the skeleton and the canopy at every
// viewing distance. Only the number of sections and finer sprays changes.
import {Draft} from './mesh.js'
import {carve} from './carving.js'
import {scaffold} from './scaffold.js'
import {PI,TAU,sin,cos,mix,unit,sub,cross,random,abs,round,floor,min,max,clamp,hypot,tint} from './math.js'

const bark=[4,4,3,6,4,3,2,2,2,1,1,5]
const dyes=[0xb69879,0xffece0,0xfff4dd,0xfffbf2,0xfffbf5,0xf9ece6,0xadacac]
const colours=[0x91ad66,0xacc46b,0x718151,0xffe0da,0x64834f,0x768449,0xdd8b39]
const position=(p,a,r,h)=>[p[0]+r*cos(a),p[1]+h,p[2]+r*sin(a)]
const interp=(p,q,t)=>[mix(p[0],q[0],t),mix(p[1],q[1],t),mix(p[2],q[2],t)]

function sample(path,t) {
  const u=clamp(t)*(path.length-1),j=min(path.length-2,floor(u)),f=u-j
  const p=path[max(0,j-1)],q=path[j],r=path[j+1],s=path[min(path.length-1,j+2)]
  const at=i=>q[i]+.5*f*(r[i]-p[i]+f*(2*p[i]-5*q[i]+4*r[i]-s[i]+f*(3*q[i]-3*r[i]+s[i]-p[i])))
  return [at(0),at(1),at(2)]
}
function warped(a,b,theta,offset,h,l){
  const p=interp(a,b,l)
  return position(p,theta+PI/2,offset,h)
}
function curveLength(path){
  let len=0
  for(let j=1;j<path.length;j++)len+=hypot(...sub(path[j],path[j-1]))
  return len
}
function branch(g,path,r,w,kind,near){
  const color=tint(dyes[kind],1.023)
  const steps=path.length-1
  if(!near&&r<.042)return
  const length=curveLength(path)
  const n=near?(r>.141?12:r>.087?8:r>.043?6:4):r>.087?5:3
  const count=near?(r>.039?2*steps:steps):max(1,round(steps*.711))
  let axis=unit(.317,.062,.812)
  const seed=path[0][0]*14+path.at(-1)[2]*2.91
  const i0=g.count
  for(let j=0;j<=count;j++){
    const v=j/count
    let [x,y,z]=sample(path,v),tangent=unit(...sub(sample(path,v+.001),sample(path,v-.001)))
    const binormal=unit(...cross(tangent,axis))
    axis=unit(...cross(binormal,tangent))
    const R=mix(r,w,v)*(.986+.079*cos(v*11.34+seed)-.169*(1.-v)**7)
    const ao=clamp(.739+.033*y+.033*hypot(x,z),.59,.978)
    for(let h=0;h<=n;h++){
      const u=h/n,a=u*TAU
      const c=cos(a),s=sin(a)
      let dx=axis[0]*c+binormal[0]*s,dy=axis[1]*c+binormal[1]*s,dz=axis[2]*c+binormal[2]*s
      const d=R*(1.+.116*cos(3*a+seed+2*v)+.074*sin(7*a-seed+v*3))
      const normal=unit(dx+tangent[0]*r/length,dy+tangent[1]*r/length,dz+tangent[2]*r/length)
      g.v(x+d*dx,y+d*dy,z+d*dz,...normal,color,r>.052?-kind:-kind-10,u+seed,length*(1-v)*.66,ao)
      const ix=i0+j*(n+1)+h
      if(h&&j)g.quad(ix-n-2,ix-n-1,ix,ix-1)
    }
  }
}

export function grownTree(index,id,near=false){
  const model=scaffold(index)
  const {limbs,willow,needle,pine,narrow,wide}=model
  const flower=id===3,brown=id===6
  const g=new Draft(),kind=brown?3:bark[index]
  const rng=random(481743+index*1907+id),r=(a,b)=>mix(a,b,rng())
  const sprayID=random(130157+index*110738+id)
  let leaf=sprayID
  const d=(a,b)=>mix(a,b,leaf())
  const tone=brown?0xd27d36:pine?0x6f7b45:willow?0x9fb752:colours[id]
  carve(g,'stock'+index+(near?'':'_side'),-kind,dyes[kind])
  for(let i=0;i<g.count;i++){
    const y=g.p[3*i+1],u=i*4
    g.c[u+3]=round((.527+.457*g.c[u+3]/255)*clamp(.647+.207*y,.31,.944)*255)
  }
  const barkEnd=g.idx.length
  const spray=flower?9:brown?15:pine?10:narrow?14:8

  // Separate folded leaves or sprays of needles catch edge light between
  // the larger clumps. Both sides have a crease along the central rib.
  function blade(p,a,b,l,w,twist,k,shade) {
    const sa=sin(a),ca=cos(a),cb=cos(b),sb=sin(b)
    const ux=-sa*cos(twist)-ca*sb*sin(twist),uy=cb*sin(twist),
      uz=ca*cos(twist)-sa*sb*sin(twist)
    const vx=ca*cb,vy=sb,vz=sa*cb
    const N=unit(uy*vz-uz*vy,uz*vx-ux*vz,ux*vy-uy*vx)
    const i0=g.count
    const col=tint(tone,shade)
    for(let j=0;j<2;j++)for(let i=0;i<3;i++){
      const u=(i-1)*w*.5,h=(j-.09)*l,c=(1-abs(i-1))*w*.113
      const normal=unit(N[0]+.372*ux*(i-1),N[1]+.372*uy*(i-1),N[2]+.372*uz*(i-1))
      g.v(p[0]+u*ux+vx*h+c*N[0],p[1]+u*uy+vy*h+c*N[1],p[2]+u*uz+vz*h+c*N[2],...normal,
        col,31+k,i*.5,1-j,.897+.082*j)
    }
    g.quad(i0,i0+1,i0+4,i0+3)
    g.quad(i0+1,i0+2,i0+5,i0+4)
  }
  function plume(p,a,pitch,h,w,twist,variation,type,down=false) {
    const ca=cos(a),sa=sin(a),s=sin(pitch),c=cos(pitch)
    const rgb=tint(tone,variation)
    const sign=leaf()>.5?1:-1
    const n=near?2:1,m=near?(down?4:2):1,base=g.count
    const tilt=d(-.211,.172)
    const edge=d(.17,.38)
    const slump=down?.14:needle?.103:.186
    for(let j=0;j<=m;j++){
      const v=j/m
      const arch=sin(PI*v)
      const dt=twist*(.77+.573*v)
      const l=cos(dt),k=sin(dt)
      for(let i=0;i<=n;i++){
        const u=i/n,side=(u-.5)*w
        const dx=side*l+arch*h*tilt
        const dy=side*k+arch*h*slump-edge*side*side/w
        const X=p[0]+(h*v*c-dy*s)*ca-dx*sa
        const Z=p[2]+(h*v*c-dy*s)*sa+dx*ca
        const Y=p[1]+h*v*s+dy*c
        const norm=unit(.218*X+.773*(X-p[0])+.184*ca,
          .29+.23*(Y-(narrow?4.3:6.56))+.628*(Y-p[1])+.758*(v-.49),
          .218*Z+.773*(Z-p[2])+.184*sa)
        const oc=clamp(.334+.044*Y+.058*hypot(X,Z)+.168*v,.379,.997)
        g.v(X,Y,Z,...norm,rgb,type,.5+(u-.5)*sign,down?v:1-v,oc)
        const t=base+j*(n+1)+i
        if(i&&j)g.quad(t-n-2,t-n-1,t,t-1)
      }
    }
  }
  function grouping(p,a,R,light) {
    leaf=random(floor(4294967295*sprayID()))
    const lum=light*d(.833,1.136)
    const number=near?(pine?5:willow?5:narrow?13:9):(pine?7:willow?4:narrow?8:6)
    const angle=d(-PI,PI)
    // Individual fans overlap with an irregular offset at each fork.
    for(let j=0;j<number;j++){
      const q=j===0?a:angle+j*2.4+d(-.39,.395)
      const h=R*d(.703,1.314)*(near?(pine?.648:1.):1.137)
      const pitch=willow?d(-.213,1.02):narrow?d(.363,1.441):
        pine?d(-.229,.788):d(-.481,1.327)
      const twist=d(-.88,.817)
      let type=willow?11:spray
      if(j<2 && !willow && !brown && !pine && !narrow && !flower)type=1
      plume(p,q,pitch,h,h*d(.761,1.068),twist,lum*d(.79,1.154),type,willow)
    }
    if(willow){
      const count=near?6:5
      for(let j=0;j<count;j++){
        const q=a+(j/count-.5)*2.613
        const outer=clamp((hypot(p[0],p[2])-1.57)*.329)
        const h=min(p[1]-.948,d(.73,3.34)*(.686+.651*outer+.063*cos(q*3.)))
        const pos=position(p,q,.012,.028)
        const len=h*d(.781,1.159)
        const type=h>1.217?4:11
        plume(pos,q,-d(1.089,1.576),len,type===11?min(.895,len*.617):min(1.076,len*.443),
          d(-.896,.671),lum*d(.991,1.186),type,true)
        if(near&&j<=1){
          const span=d(.22,1.104)
          const h1=min(p[1]-.84,len*d(.981,1.351)),w=d(-.13,.164)
          const locus=u=>position(p,q+w*u+sin(u*7.3+q)*.067,span*(1-Math.exp(-5.411*u)),.152*sin(PI*u)-h1*u**1.544)
          const n=round(13*h1)
          let last=p
          const hue=d(.911,1.224)
          for(let k=1;k<=n;k++){
            const v=k/n
            const next=locus(v)
            if(k%4===0||k===n){
              g.rod(last,next,.0051*(1.57-v),.0047*(1.472-v),0x837449,3,0,.913)
              last=next
            }
            const v1=q+k*2.399
            blade(next,v1,-d(.49,1.591),d(.099,.186),d(.018,.032),d(-1.26,1.17),5+floor(leaf()*2),
              hue*lum*d(.836,1.166))
          }
        }
      }
    }
    // The outermost pine shoots are clusters of needles, not the broad
    // fan used for the inside of the crown. Vary both the axis of the
    // bearing shoot and the rotation of each individual needle spray.
    if(near&&pine){
      const baseAngle=angle+d(-.719,1.137)
      for(let j=0;j<8;j++){
        const phi=baseAngle+j*2.4+d(-.256,.218)
        const lift=d(-.21,.702)
        const h=R*d(.318,1.099)
        const half=position(p,phi,h*.509,h*(lift*.39-.058))
        const end=position(p,phi+.179,h,h*lift)
        const v=d(.862,1.138)*lum
        g.rod(p,half,.0135,.009,0x714e30,4,0,.843)
        g.rod(half,end,.009,.0034,0x633e26,4,0,.886)
        for(let i=0;i<11;i++){
          const t=(i+.36)/11
          const root=interp(half,end,t)
          const bearing=phi+1.37*sin(i*2.4+.461)
          const A=d(.272,1.228)+.351*cos(i*2.4)
          const L=R*d(.213,.361)
          const W=L*d(.572,.976)
          const k=14+floor(leaf()*4)
          blade(root,bearing,A,L,W,d(-1.323,1.727),k,v*d(.791,1.326))
          if(i>=9)blade(root,bearing+.377,A-.379,L*.991,W*.741,d(.679,1.897),k,v)
        }
      }
      return
    }
    if(!near||brown||flower)return
    for(let i=0;i<(pine?3:narrow?1:2);i++){
      const angle=a+d(-1.31,1.31),b=d(-.533,.835)
      const len=R*d(.817,1.117)
      const dest=position(p,angle,len*cos(b),len*sin(b))
      g.rod(p,dest,.013,.004,0x69523b,4,0,.833)
      const leaves=pine?9:narrow?6:11
      const shade=d(.764,1.211)*light
      for(let i=0;i<leaves;i++){
        const t=.293+.691*(i+d(0,.924))/leaves,s=i%2?-1:1
        const pt=interp(p,dest,t)
        const len=R*(needle?d(.17,.381):d(.106,.199))
        const dir=angle+s*d(.331,1.512)
        const tilt=needle?d(.116,1.286):willow?d(-1.321,-.524):d(-.619,.347)
        const k=needle?12+floor(leaf()*2):willow?4+floor(3*leaf()):leaf()<.5?floor(4*leaf()):8+floor(4*leaf())
        blade(pt,dir,tilt,len,len*(needle?.619:willow?.151:.56),d(-.51,.448),k,shade*d(.832,1.21))
      }
    }
  }
  function sprayFork(p,axis,radius,luma){
    // Fine, forked tips arise at the end of one heavier fruiting spur.
    const q=position(p,axis,r(.13,.492),needle?r(.106,.381):r(.353,.749))
    branch(g,[p,q],.037,.008,kind,near)
    grouping(q,axis,radius,luma)
    if(needle&&rng()<.13)return
    const a=axis+(rng()>.5?-1:1)*r(.64,1.921)
    const t=position(p,a,r(.196,.526),r(-.31,.286))
    branch(g,[p,t],.024,.009,kind,near)
    grouping(t,a,radius*r(.71,1.08),luma)
  }
  function broadCrown(){
    for(const limb of limbs){
      const {path,leader,a}=limb
      const start=path.at(-1)
      const v=start[3]
      const h=(leader?r(8.63,9.26):r(5.853,8.71))-(flower?.306:0)
      const R=(leader?r(.51,1.176):r(2.53,4.196))*wide*(willow?.937:1.)
      const end=[cos(a)*R,h,sin(a)*R]
      const bend=r(-.63,.638)
      const ps=[interp(path.at(-2),start,.701),start.slice(0,3)]
      const span=h-start[1]
      for(let j=1;j<=5;j++){
        const t=j/6
        const branch=warped(start,end,a,bend*sin(t*PI)+r(-.148,.121),span*sin(PI*t)*.125+r(-.167,.091),t)
        ps.push(branch)
      }
      ps.push(end)
      branch(g,ps,v*1.008,.033,kind,near)
      for(let j=0;j<(leader?5:4);j++){
        const side=(j%2?-1:1),A=a+side*r(.733,1.57)
        const t=.243+.677*(j+r(.243,.683))/(leader?5:4)
        const p=sample(ps,t)
        const maxHeight=leader?9.58:9.241
        const spread=leader?(flower?1.688:1.316):r(.77,1.84)
        const top=position(p,A,spread,min(maxHeight-p[1],r(.51,2.44)*(1.32-t*.744)))
        const J=warped(p,top,A,r(-.346,.357),r(.076,.317),.449)
        const l0=warped(p,J,A,r(-.121,.122),r(-.167,.091),.469)
        const l1=warped(J,top,A,r(-.17,.131),r(-.109,.146),.544)
        const branchLine=[p,l0,J,l1,top]
        branch(g,branchLine,(.052+.031*(1.-t))*r(.919,1.251),.018,kind,near)
        for(const s of [-1,1]){
          const a2=A+s*r(.511,1.251)
          const p2=sample(branchLine,r(.321,.849))
          const t2=position(p2,a2,r(.498,1.188),min(9.317-p2[1],r(-.197,.937)))
          const b=warped(p2,t2,a2,r(-.181,.18),r(-.197,.142),.449)
          branch(g,[p2,b,t2],.044,.012,kind,near)
          sprayFork(t2,a2,r(.597,.947),r(.859,1.114))
        }
        sprayFork(top,A,r(.688,1.108),r(.917,1.111))
      }
      sprayFork(end,a,r(.713,1.171),r(.897,1.131))
    }
  }
  function conifer(){
    const start=limbs[0].path.at(-1)
    const main=limbs[0].path
    const dir=limbs[0].a,lean=narrow?.144:r(.271,1.07)
    const spine=[interp(main.at(-2),start,.747),start]
    const top=position(start,dir,lean,9.737-start[1])
    const intervals=narrow?8:11
    for(let i=1;i<=intervals;i++){
      const p=interp(start,top,i/intervals)
      const q=position(p,dir+i*.631,(narrow?.03:.273)*r(.529,1.169),0)
      spine.push(q)
    }
    branch(g,spine,start[3],.032,kind,near)
    const whorl=(from,q,a,t,R)=>{
      const length=R*wide*(narrow?.531:1.)
      const rise=(narrow?1.141:.184)+r(-.185,.626)
      const tip=position(q,a,length,rise)
      const c=r(-.411,.441)
      const arm=[from,q]
      for(let j=1;j<=3;j++){
        const p=warped(q,tip,a,c*sin(j*PI/4)+r(-.13,.11),sin(j*PI/4)*r(-.269,-.041),j/4)
        arm.push(p)
      }
      arm.push(tip)
      branch(g,arm,min(.147,max(.044,q[3]||(.096-.048*t))),.019,kind,near)
      const shoots=narrow?2:t>.711?2:3
      for(let k=0;k<shoots;k++){
        const p=sample(arm,.329+.616*(k+r(.31,.796))/shoots)
        const w=a+(k%2?1:-1)*r(.673,1.353)
        const q=position(p,w,(narrow?.391:1.)*r(.509,1.024),r(.044,.439))
        branch(g,[p,warped(p,q,w,.113,-.093,.33),q],.043,.017,kind,near)
        const radius=(narrow?.86:.911)*r(.804,1.258)*(1.-t*(narrow?.166:.369))
        if(k===0||narrow)grouping(q,w,radius,r(.891,1.12))
        else sprayFork(q,w,radius,r(.889,1.133))
      }
      grouping(tip,a,r(.796,1.239)*(narrow?.727:.873),r(.867,1.14))
    }
    for(let i=1;i<limbs.length;i++){
      const {path,a}=limbs[i]
      whorl(path.at(-2),path.at(-1),a,0,r(1.648,3.357))
    }
    const n=narrow?31:16
    for(let i=0;i<n;i++){
      const t=.027+.965*(i+r(.14,.893))/n
      const p=sample(spine,t)
      const a=dir+i*2.3999+r(-.34,.537)
      const q=position(p,a,.21,.032)
      const length=(narrow?1.216:3.947)*(1.-.833*t**1.661)*r(.617,1.215)
      whorl(p,q,a,t,length)
    }
    if(narrow){
      const stem=model.stem
      for(let j=0;j<11;j++){
        const p=sample(stem,.447+.54*j/11),a=j*2.401
        whorl(p,position(p,a,.18,.063),a,0,r(1.944,3.261))
      }
    }
    grouping(spine.at(-1),dir,.821,1.186)
  }
  if(needle)conifer()
  else broadCrown()
  const geo=g.geometry()
  geo.userData.stock=barkEnd/3
  return geo
}
