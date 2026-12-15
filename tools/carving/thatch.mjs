// ambientCG ThatchedRoof001A (CC0), 2K JPG. Preserve the small shadows
// between the bundles and use the visible tips as a relief signal.
import path from 'node:path'
import sharp from 'sharp'
const read=key=>sharp(path.join(process.argv[2],'ThatchedRoof001A_2K-JPG_'+key+'.jpg'))
  .resize(512,512).removeAlpha().toColourspace('srgb').raw().toBuffer()
const [diffuse,normal,depth,shadow]=await Promise.all(['Color','NormalGL','Displacement','AmbientOcclusion'].map(read))
const byte=x=>Math.round(Math.min(255,Math.max(0,x)))
for(let i=0;i<diffuse.length;i+=3){
 const ao=.585+.51*shadow[i]/255
 for(let c=0;c<3;c++)diffuse[i+c]=byte((diffuse[i+c]*1.45-21)*ao)
 normal[i+1]=255-normal[i+1]
 normal[i+2]=depth[i]
}
for(const [id,body] of [['thatch',diffuse],['thatch_high',normal]]){
 await sharp(body,{raw:{width:512,height:512,channels:3}})
   .webp({quality:97,smartSubsample:true}).toFile('assets/relief_'+id+'.webp')
}
