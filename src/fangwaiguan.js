// The villa is modelled after the south elevation in the Xiyanglou
// engravings. The unseen northern elevation and colours are conjectural.
import {registerPane} from './courtReflection.js'
import {curvingStairs,midFloor} from './villaStairs.js'
import * as S from './surfaces.js'
import {stoneCourse,relief} from './reliefs.js'
import {casement} from './sashes.js'
import {gallery,vessel} from './orders.js'
import {PI,TAU,sin,cos,abs,sqrt,tint} from './math.js'
import {roof,GOLD} from './roof.js'
import {ground as G} from './world.js'
import {curve,white,bone,shadow,profile,slab,volute,fillet} from './mouldings.js'
import {formalTree,parterre} from './topiary.js'
import {westernBridge} from './pinch.js'
import {fiveBamboo} from './fiveBamboo.js'

const pair=[-1,1],W=15.62,D=11.846,H=11.842,half=D*.5
const iron=0x51483a,steel=0x584a38,brass=0xd2a15b,green=0x345456,teal=0x417c87
const ochre=0xe5c692,utter=0xe6d5b4
const glass=0xf8f4e4

// Oval fanlights are an actual opening in the moulding. Radial coordinates
// also crop the rectangular texture of the reflected environment.
function oval(g,x,y,z){
  g.at(x,y,z,0,()=>{
    const a=.709,b=1.104,N=g.near?52:20
    const ring=(u,v)=>Array.from({length:N+1},(_,i)=>[u*sin(i*TAU/N),v*cos(i*TAU/N)])
    registerPane(g,0,0,.043,2*a,2*b)
    const path=ring(a,b),start=g.count
    for(const [u,v] of [[0,0],...path])g.v(u,v,.043,0,0,1,g.far?0x374244:glass,
      g.far?S.Plain:S.Glazing,.5+u/(a*2),(.5*b+.5*v)/a,.927)
    for(let j=1;j<=N;j++)g.idx.push(start,start+j+1,start+j)
    if(g.far)return
    profile(g,path,g.near?[
      [-.054,.046,.535],[-.055,.122,.835],[-.034,.133],[.007,.15],[.032,.129,.705],
      [.069,.117],[.075,.206],[.103,.227],[.139,.224],[.155,.189],[.177,.173],
      [.186,.207],[.233,.219],[.251,.203],[.306,.088,.756],[.314,-.015,.591]
    ]:[[-.034,.046],[.064,.205],[.193,.2],[.272,-.015]],white)
    if(!g.near)return
    const o=ring(a-.029,b-.029)
    g.pipe(o.map(([x,y])=>[x,y,.146]),.021,steel,8,S.Bronze)
    for(let i=-3;i<=3;i++){
      const u=i*a/4,v=b*sqrt(1-(u/a)**2)
      g.rod([u,-v,.083],[u,v,.083],.026,.027,iron,8,S.Bronze)
      for(let j=-5;j<=5;j++){
        const t=j*b/6
        if(abs(t)>v-.038)continue
        g.rod([u,t,.119],[u,t,.154],.042,.033,brass,8,S.Bronze)
        g.orb(u,t,.151,.031,.031,.017,brass,S.Bronze,7,4)
      }
    }
    for(let i=-5;i<=5;i++){
      const y=i*b/6,u=a*sqrt(1-(y/b)**2)
      g.rod([-u,y,.112],[u,y,.112],.018,.018,iron,8,S.Bronze)
    }
    for(const s of pair){
      const Y=b+.296
      g.at(0,s*Y,.102,0,()=>{
        g.box(0,s*.108,.032,.381,.471,.273,bone,S.Stone)
        g.panel(0,s*.112,.177,.373,.436,0xdbd3c0,S.ScrollLeaf)
        g.stamp(relief(S.ScrollLeaf),0,s*.112,.18,0,32,.381,.442,.097,white)
        for(const k of pair){
          const pts=curve([[.1*k,.042*s],[k*.273,.133*s],[k*.685,.061*s],
            [k*.962,.128*s],[k*.861,-.061*s],[k*.626,-.099*s],[k*.469,.036*s]],5)
          slab(g,pts,.063,.167,white)
          fillet(g,pts,.121,.046,bone)
          volute(g,k*.744,-.007*s,.182,.159,PI*.372*s*k,s*k,white)
        }
      })
    }
  })
}

function frontDoor(g) {
  const half=1.033,height=3.787
  const way=[[-half,0],[-half,height],[half,height],[half,0]]
  if(g.far){
    g.panel(0,height*.5,.09,2*half,height,0x463529)
    return
  }
  profile(g,way,g.near?[
    [-.031,.022,.643],[-.034,.263,.894],[.003,.287],[.029,.294],[.061,.233,.771],
    [.191,.241,.789],[.228,.319],[.274,.346],[.311,.344],[.331,.273],
    [.384,.266,.834],[.424,.217],[.447,.21],[.462,-.043,.557]
  ]:[[0,0],[0,.276],[.403,.261],[.441,-.024]],white)
  g.box(0,height*.5,.047,half*2,height,.056,green,S.Coating)
  for(let s of pair)g.at(s*.485,0,.085,0,()=>{
    registerPane(g,0,2.407,.019,.833,2.448)
    g.panel(0,2.407,.019,.833,2.448,glass,S.Glazing,.5,1.29)
    if(!g.near)return
    for(let k of pair){
      g.box(k*.442,height*.5,.013,.105,height,.115,green,S.Coating)
      g.box(k*.393,height*.5,.067,.019,height,.012,brass,S.Bronze)
      g.box(0,k>0?1.206:3.622,.051,.89,.084,.064,green,S.Coating)
      g.box(0,k>0?1.218:3.611,.089,.99,.02,.018,brass,S.Bronze)
      g.box(k*.139,2.411,.052,.036,2.41,.053,iron,S.Bronze)
    }
    for(let i=1;i<9;i++){
      const y=1.206+2.417*i/9
      g.box(0,y,.043,.817,.042,.068,steel,S.Bronze)
      g.box(0,y,.082,.811,.011,.011,brass,S.Bronze)
    }
    g.box(0,.623,.048,.72,.928,.055,0x274241,S.Coating)
    for(const [b,h] of [[.353,.448],[.314,.406]]){
      for(const k of pair){
        g.box(k*b,.626,.086,.022,2*h,.027,brass,S.Bronze)
        g.box(0,.626+k*h,.086,2*b,.022,.027,brass,S.Bronze)
      }
    }
    g.stamp(relief(S.Fleury),0,.634,.094,0,27,.528,.689,.095,0x977846)
    // Escutcheon, bail and hinged ring over a shallow circular boss.
    g.at(-s*.355,1.364,.061,0,()=>{
      g.box(0,0,.024,.184,.356,.043,0xb88d53,S.Bronze)
      g.rod([0,0,.038],[0,0,.118],.117,.088,brass,16,S.Bronze)
      g.orb(0,0,.118,.081,.081,.054,brass,S.Bronze,16,9)
      const loop=Array.from({length:35},(_,i)=>[.086*cos(i*TAU/34),-.132+.114*sin(i*TAU/34),.154-.027*sin(i*TAU/34)])
      g.pipe(loop,.017,0xe0b469,9,S.Bronze)
    })
    for(let i=0;i<4;i++){
      const Y=.436+i*.998
      g.post(s*.511,Y-.112,.108,.038,.224,brass,S.Bronze,10,.038,1,true)
      g.box(s*.412,Y,.093,.196,.081,.033,brass,S.Bronze)
    }
  })
  const y=height+.578
  g.box(0,y,.127,3.311,.374,.512,bone,S.Stone)
  if(!g.near)return
  for(let i=0;i<3;i++)g.box(0,y-.067+.119*i,.212,3.364+.107*i,.067,.382+.107*i,white,S.Stone)
  for(const s of pair){
    const p=curve([[1.716*s,y+.104],[1.429*s,y+.338],[.846*s,y+.426],[.496*s,y+.651],[.067*s,y+.782]],7)
    fillet(g,p,.352,.085)
    slab(g,[[.057*s,y+.081],...p],.291,.312,bone)
    volute(g,s*.562,y+.399,.428,.212,s>0?-.14:3.28,s,white)
    g.stamp(relief(S.Swag),s*.994,y+.191,.403,0,37,.984,.341,.08,white)
  }
  g.stamp(relief(S.EnamelPeony),0,y+.364,.457,0,54,.789,.796,.154,0xf8eecc)
  g.rod([0,y+.364,.161],[0,y+.364,.457],.659,.487,bone,28,S.Stone)
  const path=Array.from({length:35},(_,i)=>[.452*cos(i*TAU/34),y+.364+.459*sin(i*TAU/34)])
  fillet(g,path,.464,.069,white)
  g.rod([0,y+.364,.428],[0,y+.364,.439],.43,.422,shadow,26,S.Stone)
}

function podium(g){
  // Each stair has a lip and a cut underside. Restrict the arc to the
  // outside of the wall so it won't cut through the basement plinth.
  const N=g.near?49:19
  for(let i=0;i<4;i++){
    const a=3.181-.349*i,b=2.513-.381*i,y=.16*(i+1)
    const section=g.near?[[0,-.203],[0,-.048],[.029,-.034],[.042,-.013],[.031,0],[0,0],[-1,0]]:
      [[0,-.204],[0,0],[-1,0]]
    for(let j=1;j<section.length;j++)
      g.patch(N,1,(u,v)=>{
        const [dr,h]=section[j-1+v],t=(u-.5)*PI
        const r=dr===-1?0:1
        return [r*(a+dr)*sin(t),y+h,(b+dr)*r*cos(t)]
      },tint(white,.967+.027*cos(i*21)),S.Stone,3.142,j===section.length-1?.731:.083,j===1?.782:.995)
    if(!g.near)continue
    for(let k=0;k<15;k++){
      const t=(k/15-.5)*PI
      g.rod([a*sin(t),y-.142,b*cos(t)],[(a+.011)*sin(t),y-.041,(b+.011)*cos(t)],.005,.007,shadow,5,S.Stone)
    }
  }
}

// Smooth bevels on the blocks at either side of the raised central bay.
function quoin(g) {
  stoneCourse(g,[[0,.5,.242],[.039,.548,.319],[.085,.575,.332],[.438,.569,.331],
    [.501,.546,.308],[.53,.476,.212]],0xffffff,S.Stone)
}
function quoins(g,x,y,z,n=7,step=.566){
  g.at(x,y,z,0,()=>{
    g.box(0,step*n*.5,.036,.998,step*n+.016,.258,0xbbae90,S.Stone)
    for(let i=0;i<n;i++){
      if(g.near)g.stamp(quoin,0,i*step,-.056,0,168,i%2?.91:.998,step/.566,1,
         tint(utter,.931+.07*cos(i*4.506+x)))
      else g.box(0,i*step+step*.48,.037,i%2?.924:1.064,step*.928,.341,utter,S.Stone)
    }
  })
}

function railing(g,x,y,z,w,d,urn){
  const r=w/2
  g.at(x,y,z,0,()=>{
    stoneCourse(g,[[-.321,r-.07,d*.76],[-.261,r+.033,d*.91],[-.222,r+.048,d*.96],
      [-.187,r+.109,d+.06],[-.044,r+.098,d+.063],[.013,r+.054,d+.045]],bone)
    if(g.far)return
    g.at(-r,.067,d-.057,0,()=>gallery(g,w))
    for(const s of pair){
      if(d>.722)g.at(s*r,.066,d-.064,PI*.5,()=>gallery(g,d-.166))
      if(urn)vessel(g,s*r,1.159,d-.08,1.026,0xd0a75f,true)
    }
  })
}
function principal(g,front){
  g.at(0,0,half,0,()=>{
    if(front){
      g.at(0,.642,0,0,()=>frontDoor(g))
      podium(g)
    }else{
      casement(g,0,1.263,.048,2.113,3.378,1)
    }
    for(let s of pair){
      oval(g,s*4.281,2.801,.011)
      if(g.far)continue
      quoins(g,s*2.388,.54,.091,8,.612)
      quoins(g,s*6.308,.554,0,8,.583)
      if(g.near)quoins(g,s*5.55,.613,-.094,8,.547)
      g.at(s*2.39,0,.068,0,()=>{
        stoneCourse(g,[[.031,.761,.561],[.32,.763,.56],[.416,.651,.431],[.569,.546,.321]],bone)
        stoneCourse(g,[[5.159,.556,.342],[5.314,.654,.352],[5.392,.663,.418],
          [5.532,.687,.514],[5.668,.887,.628],[5.748,.875,.611]],white)
      })
    }
    for(let j=-1;j<=1;j++){
      const x=j*4.932,y=midFloor+(j?.723:.246)
      casement(g,x,y,.006,j?1.74:1.986,j?3.241:3.886,j?0:2,j?S.EnamelLeaf:S.EnamelShell)
    }
    if(!g.far){
      railing(g,0,midFloor+.183,0,4.921,1.168,true)
      for(let s of pair){
        railing(g,s*4.94,midFloor+.017,0,3.504,.613,false)
        if(g.near){
          g.at(s*2.429,6.911,0,0,()=>{
            // Two small lamp brackets flank the upper French window.
            const post=curve([[0,.342],[.152,.119],[.312,.012],[.552,.011],[.434,-.224],
              [.187,-.27],[.093,-.182],[.153,-.082]],5)
            g.box(0,.112,.037,.312,1.071,.127,bone,S.Stone)
            g.stamp(relief(S.ScrollLeaf,1.4),0,.153,.108,0,48,.279,.93,.093,bone)
            g.pipe(post.map(([z,y])=>[0,y,z+.083]),.046,brass,9,S.Bronze)
            g.lathe(0,.579,[[-.126,.024],[-.063,.056],[-.015,.141],[.073,.143],[.115,.099],
              [.501,.097],[.539,.157],[.573,.158],[.639,.073],[.706,.068],[.811,0]],brass,S.Bronze,8)
            g.post(0,.114,.579,.119,.394,0xffdc8f,S.Lantern,8,.137)
            for(let j=0;j<8;j++){
              const a=TAU*j/8
              g.rod([cos(a)*.119,.106,.579+sin(a)*.119],[cos(a)*.138,.514,.579+sin(a)*.138],
                .012,.009,brass,6,S.Bronze)
            }
            g.flare(0,.291,.584,.103)
          })
          g.stamp(relief(S.ScrollLeaf),s*6.547,10.921,.023,0,46,.721,.35,.068,bone)
        }
      }
    }
  })
}
function lateral(g,side){
  g.at(0,0,W*.5,0,()=>{
    oval(g,-2.67,2.887,.023)
    oval(g,2.67,2.887,.023)
    for(let j=0;j<3;j++) {
      const door=j===2
      casement(g,side*[-3.653,.082,4.481][j],midFloor+(door?.026:.843),.001,door?1.526:1.664,door?3.974:3.029,0)
    }
  })
}

function villa(g){
  g.box(0,(H-.324)/2,0,W,H-.049,D,ochre,S.Stucco)
  if(!g.far){
    const a=W*.5,b=half
    stoneCourse(g,[[-.19,a+.29,b+.296],[.261,a+.294,b+.29],[.281,a+.273,b+.251],
      [.43,a+.18,b+.193],[.51,a+.104,b+.106],[.538,a+.017,b+.023]],bone)
    stoneCourse(g,[[5.066,a+.021,b+.043],[5.172,a+.113,b+.127],[5.264,a+.172,b+.181],
      [5.287,a+.217,b+.219],[5.418,a+.217,b+.223],[5.486,a+.177,b+.178],[5.529,a+.219,b+.212],
      [5.584,a+.327,b+.332],[5.652,a+.388,b+.397],[5.811,a+.381,b+.398],
      [5.869,a+.312,b+.316],[5.896,a+.303,b+.289]],white)
    stoneCourse(g,[[10.636,a+.007,b+.007],[10.711,a+.108,b+.109],[10.804,a+.156,b+.165],
      [11.044,a+.147,b+.143],[11.171,a+.234,b+.23],[11.189,a+.31,b+.31],[11.271,a+.313,b+.317],
      [11.317,a+.249,b+.241],[11.389,a+.34,b+.33],[11.431,a+.428,b+.42],
      [11.576,a+.513,b+.506],[11.646,a+.452,b+.446],[11.711,a+.446,b+.436]],white)
    for(let k of pair)for(let s of pair){
      const x=s*(a-.392),z=k*(b-.43)
      g.at(x,0,z,0,()=>{
        g.at(0,0,.379*k,k>0?0:PI,()=>quoins(g,0,.581,0,8,.566))
        for(let i=0;i<7;i++){
          const y=midFloor+.213+.665*i
          g.box(0,y+.307,0,i%2?1.048:1.189,.629,i%2?1.061:1.184,utter,S.Stone)
          if(g.near&&i%2===0){
            for(let j of [s*PI/2,k>0?0:PI])g.at(0,y+.31,0,j,()=>{
              g.panel(0,0,.596,.487,.49,0xe4d8c0,S.Rosette)
              g.stamp(relief(S.Rosette),0,0,.599,0,21,.486,.491,.072,white)
            })
          }
        }
      })
    }
  }
  for(let j=0;j<4;j++)g.at(0,0,0,j*PI*.5,()=>j%2?lateral(g,j===1?1:-1):principal(g,j===0))
  // The wide lower fascia turns the corner, above which the smaller
  // roof starts well inside the hip of the lower, broken pitch.
  const col=0x49798b,trim=0xb38441
  const upperY=H+1.298
  roof(g,W+1.812,D+1.767,H,{style:'wudian',rise:4.356,stop:.342,col,trim,
    edge:.127,projection:.678,lift:.121})
  g.box(0,H+.762,0,12.951,1.221,9.123,utter,S.Stone)
  if(!g.far)stoneCourse(g,[[H+.916,6.518,4.566],[H+.994,6.641,4.736],
    [H+1.138,6.673,4.721],[H+1.247,6.53,4.654]],white)
  roof(g,14.129,10.305,upperY,{style:'wudian',rise:2.534,
    col,trim,edge:.125,projection:.445,lift:.118})
  if(!g.far){
    const y=upperY+2.531
    vessel(g,0,y+.19,0,1.303,0xd8ac59,true)
    for(let s of pair){
      const q=curve([[s*.062,y+.947],[s*.431,y+.882],[s*.635,y+.498],
        [s*1.127,y+.36],[s*1.27,y+.573],[s*1.121,y+.655],[s*.969,y+.593]],6)
      g.pipe(q.map(([x,y])=>[x,y,0]),.076,GOLD,8,S.Bronze)
      slab(g,[[s*.077,y+.211],...q.slice(0,20)],.036,.132,trim,S.Bronze)
    }
  }
}

export function fangwaiguan(w,x,z){
  w.roofs.push({x,z,w:W,d:D,a:0,col:teal})
  w.block(x,z,W+.064,D+.422,G-.22,H+.256)
  w.draw(x,G,z,0,villa)
  curvingStairs(w,x,z)
  for(let i=0;i<4;i++){
    const a=3.181-.349*i,b=2.513-.381*i
    for(let j=0;j<8;j++){
      const length=b*sqrt(1-((j+.287)/8)**2)
      w.walk(x,z+half+length/2,(j+1)/4*a,length,G+.16*(i+1))
    }
  }
  for(let s of pair){
    const X=x+s*11.224
    for(let j=0;j<2;j++){
      const Z=179.897+j*19.833
      parterre(w,X,Z,G,12.53,7.412)
      for(let k of pair){
        formalTree(w,X+k*3.641,Z,G+.099,3.817+j*.191,2)
        w.block(X+k*3.641,Z,.385,.385,G,4.103)
      }
    }
  }
  westernBridge(w)
  fiveBamboo(w)
}
