// A measured grain and a tangent-space slope field for unpainted timber.
// Teak is a texture source only. The original garden descriptions say nanmu.
import sharp from 'sharp'
import {join} from 'node:path'
import {fileURLToPath} from 'node:url'
const dir=process.argv[2],n=512
const input=(kind,res='1k')=>sharp(join(dir,'teak_veneer_'+kind+'_'+res+'.jpg')).resize(n,n,{fit:'fill'}).removeAlpha().toColourspace('srgb').raw().toBuffer()
const [color,normal,arm]=await Promise.all([input('Diffuse','2k'),input('nor_gl'),input('arm')])
for(let j=0;j<arm.length;j+=3)normal[j+2]=Math.round(.71*arm[j+1]+.29*arm[j])
for(let [name,data] of [['teak',color],['teak_finish',normal]]){
 const target=fileURLToPath(new URL('../../assets/relief_'+name+'.webp',import.meta.url))
 await sharp(data,{raw:{width:n,height:n,channels:3}}).webp({quality:94,effort:6,smartSubsample:true}).toFile(target)
}
