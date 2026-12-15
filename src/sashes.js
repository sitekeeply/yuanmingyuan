// Square-headed casements. The lower panes are long enough to read as
// doors. Glazing sits behind a deeply moulded reveal and actual glazing bars.
import {registerPane} from './courtReflection.js'
import {white,bone,shadow,profile,border,curve,slab,fillet,volute} from './mouldings.js'
import {stoneCourse,relief} from './reliefs.js'
import {castOrnament} from './carving.js'
import {PI,TAU,cos,sin,max,min,round,tint} from './math.js'
import * as S from './surfaces.js'

const plum=0x65442e, brass=0xc39555, iron=0x68442b
const shell=castOrnament('swag',S.Marble,9,28)
const pair=[-1,1]
const kinds=new Map()
const frame=(w,h,large)=>{
  const key=w*71+h+(large?1300:0)
  if(kinds.has(key))return kinds.get(key)
  const r=w*.5
  const count=max(5,round(h/(w/6)))
  const stage=quality=>g=>{
    const high=quality===2
    const path=[[-r,0],[-r,h],[r,h],[r,0]]
    profile(g,path,quality?[
      [-.037,.019,.6],[-.028,.079,.85],[-.013,.146,.901],[.018,.151,1],
      [.034,.129,.816],[.131,.127,.908],[.136,.174],[.141,.19],[.214,.178],
      [.223,.086,.703],[.245,.076,.818],[.25,-.041,.568]
    ]:[[-.004,.014,.723],[-.003,.151],[.226,.15],[.232,-.019]],white)
    profile(g,border(path,-.047),[[-.046,.032,.619],[-.029,.082,.931],[.012,.108],[.065,.109],[.071,.02,.614]],plum,S.Coating)
    g.box(0,h*.5,.09,.099,h,.097,plum,S.Coating)
    for(const i of [-2,-1,1,2])g.box(i*w/6,h*.5,.073,high?.033:.045,h,.051,iron,S.Bronze)
    for(let j=1;j<count;j++){
      const y=h*j/count,big=j===Math.ceil(count*.617)
      g.box(0,y,big?.082:.073,w,big?.093:.036,big?.079:.052,big?plum:iron,big?S.Coating:S.Bronze)
      if(high)g.box(0,y+.005,big?.128:.104,w-.07,.012,.011,brass,S.Bronze)
    }
    if(quality){
      g.box(0,h*.5,.142,.034,h,.013,brass,S.Bronze)
      g.box(0,h*.323,.153,.15,.293,.027,0x97794c,S.Bronze)
      for(const s of pair){
        if(high){
          g.box(s*.057,h*.5,.115,.021,h,.017,iron,S.Bronze)
          for(let i=1;i<=2;i++)g.box(s*i*w/6,h*.5,.098,.012,h,.012,brass,S.Bronze)
          const p=Array.from({length:15},(_,j)=>[s*.032,h*.323+.098*cos(j*PI/14),.166+.096*sin(j*PI/14)])
          g.pipe(p,.011,brass,8,S.Bronze)
          for(let i=0;i<3;i++){
            const y=h*(.095+i*.387)
            g.box(s*(r-.114),y,.118,.187,.079,.036,brass,S.Bronze)
            g.post(s*(r-.176),y-.076,.138,.023,.157,brass,S.Bronze,8,.023,1,true)
          }
        }
      }
    }
    const W=r+.244
    stoneCourse(g,quality?[[-.228,W+.043,.153],[-.172,W+.038,.158],[-.146,W+.067,.178],
      [-.134,W+.066,.192],[-.113,W+.113,.272],[-.087,W+.139,.316],[-.019,W+.148,.321],
      [.008,W+.127,.306],[.031,W+.121,.271],[.044,W+.093,.276]]:
      [[-.129,W+.081,.222],[.026,W+.14,.289]],white)
    if(!quality)return
    const peak=large?.837:.603
    const lobe=[[0,.819],[.221,1.001],[.499,.764],[.697,.593],[.971,.466],[.921,.291],[.807,.276]]
    const ridge=curve([...lobe.slice(1).reverse().map(([x,y])=>[-x*W,h+peak*y]),
      ...lobe.map(([x,y])=>[x*W,h+y*peak])],high?6:3)
    const curb=[[-W*.954,h+.161],...ridge,[W*.954,h+.161]]
    slab(g,curb,.057,.145,bone)
    profile(g,ridge,[[-.051,.0,.742],[-.055,.155,.827],
      [-.021,.222],[.039,.243],[.061,.188,.914],[.071,-.038,.711]],white)
    for(const s of pair){
      const path=curve([[.851*s*W,h+.191],[.636*s*W,h+.243],
        [.427*s*W,h+peak*.613],[.25*s*W,h+peak*.481],[.169*s*W,h+.21]],5)
      fillet(g,path,.172,.04,white)
      const tail=curve([[s*(r+.115),h+.04],[s*(r+.29),h-.17],[s*(r+.2),h-.39],
        [s*(r+.377),h-.616],[s*(r+.304),h-.932]],4)
      fillet(g,tail,.173,.046,white)
    }
    if(!high)return
    for(const s of pair){
      volute(g,W*s*.84,h+.348,.25,.191,s<0?2.034:1.107,s,white,1.39)
      volute(g,W*.363*s,h+.401,.214,.156,s<0?2.19:.981,s,white,1.049)
      for(let j=0;j<3;j++){
        g.orb(s*(r+.341),h-.37-.166*j,.185,.048,.078,.044,white,S.Stone,9,5)
      }
    }
  }
  const high=stage(2),side=stage(1),low=stage(0)
  high.level=d=>d<13?high:d<62?side:low
  kinds.set(key,high)
  return high
}

export function casement(g,x,y,z,w,h,type=1,tile=S.EnamelShell) {
  g.at(x,y,z,0,()=>{
    if(g.far){
      g.panel(0,h*.5,.027,w,h,0x283233)
      return
    }
    // One pane is 1/6 in texture space, regardless of the opening's aspect.
    const count=max(5,round(h/(w/6)))
    registerPane(g,0,h*.5,.041,w,h)
    g.panel(0,h*.5,.041,w,h,0xfbf5eb,S.Glazing,1,count/6,.986)
    const r=w/2
    if(!g.near){
      g.box(0,h*.5,.087,.093,h,.11,plum)
      for(let s of pair)g.box(s*(r+.107),h*.5,.061,.214,h+.17,.126,bone,S.Stone)
      g.box(0,-.072,.089,w+.513,.135,.304,white,S.Stone)
      return
    }
    g.stamp(frame(w,h,type===2),0,0,0,0,177,1)
    enamelBoss(g,h,type,tile)
    if(type===0)return
    for(let s of pair){
      g.stamp(shell,(r+.173)*s,h-1.168,.142,0,36,.379,.526,.578,0xe0d7bc)
      g.stamp(shell,(r-.074)*s,-.767,.051,0,41,.449,.512,.791,0xd5cab8)
    }
    const l=curve([[-r-.091,-.179],[-r*.783,-.471],[0,-.727],[r*.783,-.471],[r+.091,-.179]],5)
    fillet(g,l,.114,.073)
    slab(g,[...l,[r+.091,-.099],[-r-.091,-.099]],.089,.112,bone)
    for(let k=-2;k<=2;k++){
      const t=k/3
      g.orb(.796*r*t,-.611+.209*t*t,.197,.072,.077,.059,white,S.Stone,9,6)
    }
    g.stamp(shell,0,-.726,.173,0,39,.337,.234,.489,bone)
    g.stamp(relief(S.Swag),0,-.412,.113,0,51,1.49*r,.409,.099,bone)
  })
}

function enamelBoss(g,h,type,tile) {
  const y=h+(type===2?.483:.386),R=type===2?.364:.267
  g.rod([0,y,.059],[0,y,.258],R+.093,R+.052,bone,23,S.Stone)
  g.panel(0,y,.258,R*1.59,R*1.63,0xe5e0c9,tile)
  g.stamp(relief(tile),0,y,.26,0,69,R*1.594,R*1.63,.098,0xffeed3)
  const points=[]
  for(let i=0;i<=23;i++){
    const a=i*TAU/23
    points.push([R*1.047*cos(a),y+R*1.047*sin(a),.271])
  }
  g.pipe(points,.041,white,7,S.Stone)
}
