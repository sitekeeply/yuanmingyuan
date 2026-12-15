// In the Qianlong album the high roll of the audience hall breaks
// against a very different silhouette of pines and limestone needles.
// Carve the separate shafts, let them penetrate the bank at their feet.
import {PI,random,round,abs,max,tint,cos,sin} from './math.js'
import {ground as Y} from './world.js'
import {castOrnament,carve} from './carving.js'
import {Rock} from './surfaces.js'
const spires=Array.from({length:4},(_,i)=>castOrnament('spire'+i,Rock,23,67))
const hillocks=[[599,1083,40,12,6.3],[613,1083,13.732,6.04,1.926],[592.4,1082.443,16.71,7.148,2.791],
  [566.311,1084.62,9.036,6.102,3.344]]
export function longevity(w){
  const rng=random(9068)
  for(const p of hillocks)w.hill(...p)
  // Analytic planting level also works when tracing the proxy geometry
  // without a live terrain object. The viewer can use the measured bed.
  function level(x,z){
    let y=Y
    for(const [u,v,a,b,h] of hillocks)y+=h*max(0,1-((u-x)/a)**2-((v-z)/b)**2)**2
    return y
  }
  const shafts=[
    [578.531,1085.921,4.318,1.46],[582.388,1084.878,6.921,1.14],
    [583.839,1083.24,8.571,1.057],[585.315,1085.115,7.414,1],
    [589.617,1081.885,7.349,.824],[590.895,1081.498,6.083,.958],
    [591.444,1084.714,9.071,.967],[593.057,1084.547,8.983,.903],
    [594.461,1082.566,10.862,1.193],[595.759,1084.181,9.672,.736],
    [596.815,1084.452,8.329,.743],[597.53,1081.392,6.12,1.12],
    [599.582,1085.579,4.681,1.11],[601.64,1084.963,6.22,.931],
    [608.841,1083.982,7.498,1.093],[610.883,1082.581,6.791,1.199],
    [612.128,1083.591,9.53,1.136],[613.641,1084.964,8.116,1],
    [615.333,1083.872,5.939,.932],[618.162,1085.341,5.715,1.14],
    [619.389,1085.492,7.571,1.109],[620.611,1087.03,5.352,1.13],
    [624.141,1085.49,4.345,1.28],[624.762,1084.58,6.516,1.142],
    [627.502,1084.52,3.517,1.239],[632.24,1082.848,4.609,1.816],
  ]
  for(const [x,z,H,s] of shafts){
    const index=Math.floor(rng()*4),a=rng()*PI*2
    const width=H*s*(rng()<.38?-1:1),depth=H*(.773+.475*rng())
    const color=tint([0x94978e,0xa8a7a0,0x918b7e,0x9c9c8b][index],.901+.242*rng())
    w.block(x,z,.147*abs(width),.13*depth,Y,level(x,z)+H,a)
    w.draw(x,0,z,a,g=>{
      const base=(w.terrain?.height(x,z)??level(x,z))-.063*H
      if(g.near)g.stamp(spires[index],0,base,0,0,319,width,H,depth,color)
      else g.at(0,base,0,0,()=>carve(g,'spire'+index+'_far',Rock,color,width,H,depth))
    })
  }
  for(let j=0;j<67;j++){
    const x=574.486+54.327*rng(),z=1084.192+5.735*rng()
    const r=.375+1.533*rng()
    w.rock(x,z,r,.365+r*(.525+rng()*.919),r*(.612+rng()*.478))
  }
  const pines=[
    [569.12,1084.012,13.316],[576.167,1083.221,12.82],[580.523,1086.677,11.119],
    [586.764,1082.393,13.937],[588.396,1086.203,10.621],[593.179,1080.599,11.587],
    [599.221,1080.348,13.413],[602.467,1080.613,10.289],[605.337,1085.461,15.871],
    [610.669,1086.134,10.296],[616.903,1081.281,13.184],[622.534,1084.737,10.522],
    [629.888,1084.341,14.471],[635.67,1085.876,11.019],
  ]
  for(const [x,z,h] of pines)w.tree(x,z,'pine',h)
  for(const [x,z,h] of [[579.832,1081.24,7.116],[588.114,1085.382,6.543],[614.83,1087.889,6.83],[623.81,1087.752,6.918]])w.tree(x,z,'blossom',h)
  for(let i=0;i<46;i++){
    const x=566.807+67.766*rng(),z=1084.72+5.919*rng()
    w.tree(x,z,'shrub',1.41+rng()*1.84)
  }
  w.flat(600,1093.778,52.627,2.513,Y)
  w.flat(638,1076.59,9.74,7.623,Y,0,false)
}
