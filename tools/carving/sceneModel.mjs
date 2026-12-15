import {readdirSync,readFileSync} from 'node:fs'
import {install} from '../../src/carving.js'
import {Garden} from '../../src/world.js'
import {western} from '../../src/western.js'
import {palace} from '../../src/palace.js'
import {north} from '../../src/north.js'
import {fuhai} from '../../src/fuhai.js'
import {buildFanghu} from '../../src/fanghu.js'
import {precincts} from '../../src/enclosure.js'
import {changchun,qichun} from '../../src/east.js'
import {plantBeds} from '../../src/peonies.js'
import {plantCourts} from '../../src/plantings.js'

export function sceneModel(){
  for(const name of readdirSync('assets').filter(n=>n.endsWith('.rel')&&!['aperture.rel','light.rel','umbra.rel','lanterns.rel'].includes(n))){
    const b=readFileSync('assets/'+name)
    install(name.slice(0,-4),b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength))
  }
  const w=new Garden()
  ;[buildFanghu,palace,north,fuhai,changchun,qichun,western,precincts,plantBeds,plantCourts].forEach(build=>build(w))
  return w
}
