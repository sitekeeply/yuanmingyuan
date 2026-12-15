import {Draft} from './mesh.js'
import {cos,sin,PI,TAU,clamp,unit,cross,sub,random,floor,max,min,mix,tint} from './math.js'

// Control points trace a continuous centreline; the fourth value is the
// radius in metres. Matching the bark rings through each elbow is important
// on the low boughs, which can be viewed from either bank or from a boat.
function curve(path,t) {
  const u=clamp(t)*(path.length-1),k=min(path.length-2,floor(u))
  const h=u-k
  const a=path[max(0,k-1)],b=path[k],c=path[k+1],d=path[min(path.length-1,k+2)]
  return b.map((x,i)=>x+.5*h*(c[i]-a[i]+h*(2*a[i]-5*x+4*c[i]-d[i]+h*(3*x-3*c[i]+d[i]-a[i]))))
}
function limb(g,path,n,steps,seed) {
  let axis=[.8,0,.454]
  const count=(path.length-1)*steps
  const start=g.count
  const base=path[0][3]
  for(let j=0;j<=count;j++) {
    const t=j/count
    const [x,y,z,r]=curve(path,t)
    const tangent=unit(...sub(curve(path,t+.002),curve(path,t-.002)))
    const bitangent=unit(...cross(tangent,axis))
    axis=unit(...cross(bitangent,tangent))
    for(let i=0;i<=n;i++) {
      const u=i/n,a=u*TAU
      const striation=cos(a*13+seed+2*t+.73*sin(t*13))
      const knot=sin(a*3-7.33*t+seed)*.821+cos(a*6+t*4+seed)*.583
      const radius=r*(1.+striation*.049+knot*.117)
      const norm=axis.map((s,l)=>cos(a)*s+sin(a)*bitangent[l])
      const pos=norm.map(e=>e*radius)
      const occ=clamp(.43+.34*y,.3,1.)*(.889+.067*striation+.055*knot)
      g.v(x+pos[0],y+pos[1],z+pos[2],...norm,0x665d4d,0,u*max(.27,Math.round(base*3.46)),
        (count-j)*.44/steps,occ)
      const v=start+j*(n+1)+i
      if(i&&j)g.quad(v-n-2,v-n-1,v,v-1)
    }
  }
}
const arms=[
 // Over the lake, from low fork to upper leaders.
 [[.45,1.77,-.65,.283],[.75,2.31,-1.469,.264],[1.128,2.585,-2.116,.216],
   [1.679,3.44,-3.436,.191],[2.59,3.87,-4.214,.146],[2.871,4.33,-5.13,.115],
   [3.458,4.59,-5.58,.072],[4.05,4.364,-6.584,.039]],
 [[1.515,3.231,-3.171,.153],[1.506,3.785,-4.289,.128],[.709,3.952,-5.419,.092],
   [.387,4.089,-6.38,.074],[-.591,3.968,-7.346,.044]],
 [[2.591,3.87,-4.214,.119],[3.632,4.303,-4.294,.103],[4.076,4.925,-4.816,.092],
   [5.312,5.26,-5.144,.066],[6.281,5.143,-5.987,.04]],
 [[.823,3.165,-1.524,.259],[1.64,3.945,-2.383,.212],[2.072,4.957,-2.393,.15],
   [1.757,6.154,-3.174,.121],[2.518,6.529,-4.37,.086],[2.86,7.467,-5.242,.037]],
 [[.684,3.139,-1.208,.209],[-.151,4.048,-1.539,.176],[-1.247,4.531,-1.487,.154],
   [-2.136,5.105,-2.815,.134],[-3.362,5.173,-3.55,.091],[-4.534,4.938,-3.793,.04]],
 [[.473,2.287,-.813,.249],[-.378,3.005,-.63,.183],[-1.131,3.259,.258,.162],
   [-2.134,3.853,.76,.119],[-3.64,4.053,.701,.086],[-4.475,4.748,1.558,.036]],
 [[.616,3.07,-1.23,.224],[.581,4.349,-.592,.191],[.731,5.317,.281,.151],
   [1.42,5.76,1.47,.128],[2.56,5.896,2.339,.07],[3.159,5.735,3.651,.033]],
 [[.572,2.67,-1.154,.241],[1.481,3.726,-.385,.171],[2.184,4.883,-.522,.142],
   [3.357,5.197,-.431,.118],[4.25,5.662,-1.257,.074],[5.38,5.943,-1.628,.039]],
 [[.384,3.56,-1.295,.184],[.486,4.55,-1.891,.159],[.165,5.804,-2.449,.125],
   [-.719,6.493,-2.985,.107],[-1.452,7.129,-4.021,.072],[-2.68,7.488,-4.042,.042]],
 [[.513,3.23,-1.411,.221],[.328,4.657,-1.031,.176],[-.143,5.697,-.33,.147],
   [-.512,6.47,.975,.123],[-1.873,7.156,1.181,.088],[-2.28,7.337,2.744,.038]],
 [[.467,3.597,-1.278,.212],[.81,4.96,-1.225,.172],[.694,6.33,-.44,.149],
   [1.38,7.359,-1.096,.137],[1.454,8.567,-.793,.096],[1.94,9.215,-1.243,.037]],
 [[.809,4.88,-1.217,.142],[1.634,5.61,-1.767,.125],[2.655,6.98,-1.746,.093],
   [3.647,7.475,-2.48,.077],[4.645,7.74,-2.92,.041]],
]
function catkin(g,root,angle,len,bright,seed){
  const rand=random(seed),r=(x,y)=>mix(x,y,rand())
  const ca=cos(angle),sa=sin(angle),span=r(.285,.951),twist=r(-.167,.163)
  const phase=r(0,TAU),reach=r(.05,.157)
  // A short ascending tangent gives way to gravity at the tip.
  const point=t=>{
    const A=span*(1.-Math.exp(-t*7.1))
    const B=sin(phase+t*5.987)*reach*t+twist*t
    return [root[0]+ca*A-sa*B,root[1]+reach*sin(PI*t)-len*t*t*(1.75-.75*t),root[2]+sa*A+ca*B]
  }
  const n=max(21,floor(32*len)),base=g.count
  const limbColor=tint(0x857743,bright)
  for(let i=0;i<=18;i++){
    const t=i/18,p=point(t),w=.0014+.0056*(1.-t)**1.48
    for(let s=0;s<=2;s++){
      const a=angle+s*TAU/3
      g.v(p[0]+w*cos(a),p[1],p[2]+w*sin(a),cos(a),.086,sin(a),limbColor,17,.5,t,.736)
      const v=base+i*3+s
      if(i)g.quad(v-3,base+i*3+(s+1)%3-3,base+i*3+(s+1)%3,v)
    }
  }
  let az=phase
  for(let i=1;i<=n;i++){
    const t=Math.sqrt((i+rand()-.77)/(n+.5))
    const p=point(t)
    az+=2.399+r(-.416,.314)
    const a=sin(az),b=cos(az),c=r(-.536,.514)
    const L=r(.092,.19)*(1.-.294*t**4),W=L*r(.052,.096)
    const opening=r(.272,1.113)*(1.-.41*t)
    const roll=r(-1.19,1.27)
    const col=tint(rand()>.23?0x879943:rand()<.7?0xb5ab51:0x6d813e,
        bright*r(.715,1.258)*(.9+.229*t))
    const start=g.count
    const steps=L>.12&&len>1.349?5:3
    for(let k=0;k<=steps;k++){
      const u=k/steps
      const spread=L*(u*opening+.153*sin(PI*u))
      const drop=L*(.35*u+.577*u*u-opening*.176*u)
      const R=roll+c*u
      const S=sin(R),C=cos(R)
      for(let s=-1;s<=1;s++){
        const w=(.02+sin(PI*u)**.681*(1.295-.506*u))*s*W
        const y=S*w+.00127*(1.-Math.abs(s))*sin(PI*u)
        const v=C*w
        const axis=.642*opening+.246+(1-u)*.429
        const n=unit(C*b+S*a+.194*a*s,axis,C*a-S*b-.194*b*s)
        g.v(p[0]+b*spread-a*v,p[1]-drop+y,p[2]+a*spread+b*v,
            ...n,col,16,s*.5+.5,t,.762+.237*u)
        const j=start+k*3+1+s
        if(k&&s!==-1)g.quad(j-4,j-3,j,j-1)
      }
    }
  }
}
function foliage(g,root,w,h,dir,lean,turn,brightness,coarse) {
  const ca=cos(dir),sa=sin(dir),s=sin(turn),c=cos(turn)
  const a=g.count,n=coarse?1:2,m=coarse?2:4
  const color=tint(0x9da55b,brightness)
  for(let j=0;j<=m;j++){
    const v=j/m,k=sin(v*PI)
    const bend=lean*(.633*v+.431*k)
    for(let i=0;i<=n;i++){
      const u=i/n-.5
      const spread=u*w*(.591+.409*v)+.241*k*s
      const L=bend+u*u*k*c*.764
      const nrm=unit(ca+u*.927*sa,.521-v*.64+u*s,sa-u*.967*ca)
      g.v(root[0]+L*ca-spread*sa,root[1]-v*h+s*spread*.312+.277*k,
        root[2]+L*sa+spread*ca,...nrm,color,h>1.93?4:11,.5+u,v,.813+.102*v)
      const b=a+j*(n+1)+i
      if(j&&i)g.quad(b-n-2,b-n-1,b,b-1)
    }
  }
}
export function willowGeometry(close) {
  const g=new Draft(),rand=random(2719894),r=(x,y)=>mix(x,y,rand())
  const bough=(path,thick=false)=>limb(g,path,(thick?36:14)/(close?1:2),close?6:3,r(0,TAU))
  bough([[0,-.697,0,.786],[.034,.03,0,.731],[.096,.699,-.134,.562],
    [.471,1.591,-.503,.485],[.524,2.137,-.866,.451],[.836,2.749,-1.366,.378],
    [.594,3.233,-1.39,.317],[.468,3.742,-1.232,.214],[.752,4.808,-1.248,.056]],true)
  for(let i=0;i<12;i++){
    const a=i*TAU/12+r(-.21,.21),x=cos(a),z=sin(a),L=r(1.421,2.412)
    bough([[.36*x,r(.52,1.37),z*.375-.147,.208],[x*.607,.283,.737*z,.157],
      [x*.812,.091,z*.916,.112],[x*L*.718,-.078,z*L*.772,.082],[x*L,-.641,z*L,.021]])
  }
  for(const [index,path] of arms.entries()){
    bough(path)
    const lower=index<3
    for(let i=0;i<9;i++){
      const t=.412+.588*i/8,pt=curve(path,t)
      const angle=-Math.PI/2+(index===2?.46:0)+(i%2?1:-1)*r(.247,1.811)+
        (lower?0:index/7*TAU)
      const x=cos(angle),z=sin(angle)
      const R=r(.671,lower?1.54:2.113),height=r(.194,1.011)+(lower?.0:.455)
      const branch=[pt[0],pt[1],pt[2],min(.061,pt[3]*.794)]
      const end=[pt[0]+x*R,pt[1]+height*.757,pt[2]+z*R]
      const twig=[branch,[pt[0]+.37*R*x,pt[1]+height*.69,pt[2]+z*R*.371,.031],
        [pt[0]+.714*R*x+.146*z,pt[1]+height,pt[2]+z*R*.714-.146*x,.018],[...end,.006]]
      limb(g,twig,close?7:4,close?3:1,r(0,TAU))
      const brightness=r(.697,1.174)
      const [X,Y,Z]=end
      // Older low branches trail in the lake. The new shoots are shorter
      // and face the light near the crown of the tree.
      const exposed=lower&&Z<-4.48&&X>1.248
      const length=Math.min(Y+.766,(lower?r(1.68,4.941):r(1.046,3.683))*
        (X>3.171&&lower?clamp((5.99-X)*.354,.317,1.):1.))
      const n=exposed?3:6
      for(let j=0;j<n;j++){
        const a=angle+2.3996*j+r(-.185,.169)
        const foot=curve(twig,.453+.547*rand())
        const h=j===0?length*.934:r(.86,2.491)
        const w=r(1.144,2.264),s=r(-1.31,1.20)
        const light=brightness*r(.937,1.151)
        const lean=r(.514,1.67)
        if(!exposed||!close)foliage(g,foot,w,h,a,lean,s,light,!close)
      }
      if(close){
        const shoots=random(1271+index*1613+i*37)
        for(let j=0;j<(exposed?10:2);j++) {
          const q=curve(twig,.537+.463*shoots())
          catkin(g,q,angle+2.3996*j,length*(.547+.497*shoots()),brightness,76827*index+412*i+37*j)
        }
      }
    }
  }
  return g.geometry()
}
