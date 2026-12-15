import {fixedTexture} from './resident.js'
import {picture} from './resources.js'
import {totalDepth,installShading} from './umbra.js'
import {veinNetwork} from './lamina.js'
import {maps,readLightmaps} from './contact.js'
import {brickPatterns} from './fretbrick.js'
import {westernOrnament} from './reliefs.js'
import {patternMap} from './muntins.js'
import {carvings} from './reliefs.js'
import {lettering} from './paintings.js'
import {fabrics} from './wool.js'
import {carvedTimber} from './nanmu.js'
import {scans} from './materials.js'
import { decoration } from './decoration.js'
import * as T from 'three'
import * as S from './surfaces.js'
import { random, cos, sin, TAU } from './math.js'

export function sheet(w, h = w) {
  const a = document.createElement('canvas')
  a.width = w
  a.height = h
  return a.getContext('2d', { willReadFrequently: true })
}
export function arrayTexture(raw, w, h, depth, repeat = true) {
  const t = new T.DataArrayTexture(raw, w, h, depth)
  t.format = T.RGBAFormat
  t.magFilter = T.LinearFilter
  t.minFilter = T.LinearMipMapLinearFilter
  if (repeat) t.wrapS = t.wrapT = T.RepeatWrapping
  t.generateMipmaps = true
  t.needsUpdate = true
  t.anisotropy = 4
  return fixedTexture(t)
}
export async function textures(files,sculptures) {
  const images = {}
  await Promise.all(
    Object.keys(files).map(async key => {
      images[key]=await picture(files,key)
    }),
  )
  await sculptures
  const b = sheet(512),
    R = random(1844),
    depth = Math.max(totalDepth(),S.InkWash + 1 + maps)
  let bytes = new Uint8Array(depth * 512 * 512 * 4)
  const save = (level, grain = 0) => {
    const pixels = b.getImageData(0, 0, 512, 512).data
    if (grain)
      for (let i = 0; i < pixels.length; i += 4) {
        let a = (R() - 0.5) * grain
        pixels[i] += a
        pixels[i + 1] += a
        pixels[i + 2] += a
      }
    bytes.set(pixels, 512 * 512 * 4 * level)
  }
  const rect = (fill, x = 0, y = 0, w = 512, h = 512) => {
    b.fillStyle = fill
    b.fillRect(x, y, w, h)
  }
  const frame = (stroke, width, x, y, w, h) => {
    b.lineWidth = width
    b.strokeStyle = stroke
    b.strokeRect(x, y, w, h)
  }
  const dot = (x, y, r, fill) => {
    b.beginPath()
    b.arc(x, y, r, 0, TAU)
    b.fillStyle = fill
    b.fill()
  }
  const flow = (stroke, width, ...pts) => {
    b.strokeStyle = stroke
    b.lineWidth = width
    b.beginPath()
    for (let i = 0; i < pts.length; i += 2) b.lineTo(pts[i], pts[i + 1])
    b.stroke()
  }
  const star = (x, y, r, n, c, w = 1) => {
    b.lineWidth = w
    b.strokeStyle = c
    for (let a = 0; a < n; a++) {
      let q = (a * TAU) / n
      b.beginPath()
      b.ellipse(x + cos(q) * r * 0.55, y + sin(q) * r * 0.55, r * 0.46, r * 0.18, q, 0, TAU)
      b.stroke()
    }
    dot(x, y, r * 0.23, c)
  }
  const neutral = (key, contrast = 1, shade = 0.5) => {
    b.drawImage(images[key], 0, 0, 512, 512)
    const layer = b.getImageData(0, 0, 512, 512),
      pix = layer.data
    let avg = 0
    for (let i = 0; i < pix.length; i += 4) avg += pix[i + 1]
    avg /= 512 * 512
    for (let i = 0; i < pix.length; i += 4) {
      const k = (pix[i + 1] / avg - 1) * contrast + 1
      let value = 255 * k * shade
      pix[i] = value + (pix[i] - pix[i + 1]) * 0.14
      pix[i + 2] = value + (pix[i + 2] - pix[i + 1]) * 0.14
      pix[i + 1] = value
    }
    b.putImageData(layer, 0, 0)
  }
  rect('#808080')
  save(S.Plain)
  for (let [layer, key, k] of [
    [S.Stone, 'grey_plaster_02', 0.62],
    [S.Blocks, 'large_sandstone_blocks', 0.75],
    [S.Wood, 'rough_wood', 0.45],
    [S.Rock, 'rock_face_03', 1.55],
    [S.Bark, 'bark_willow_02', 1.15],
    [S.Grass, 'grass_ground', 1.6],
    [S.Cobble, 'stone_tiles_03', 0.84],
    [S.Wall, 'white_sandstone_blocks_02', 0.85],
    [S.Stucco, 'grey_plaster_02', 0.24],
    [S.Coating, 'rough_wood', 0.18],
    [S.Meadow,'leafy_grass',1.29],
    [S.Soil,'grass_path_2',1.27],
    [S.Marble,'rock_surface',1.36],
    [S.Pitted,'rock_pitted_mossy',.97],
    [S.Worn,'worn_rock_natural_01',1.53],
    [S.Moss,'concrete_moss',1.46],
    [S.PineWood,'coated_pine',.739],
    [S.Sandstone,'old_sandstone_02',1.14],
  ]) {
    if(layer===S.Meadow)b.drawImage(images[key],0,0,512,512)
    else neutral(key, k)
    save(layer)
  }
  for (let [t, nx, ny] of [
    [S.Floor, 6, 8],
    [S.Brick, 8, 20],
  ]) {
    neutral('grey_plaster_02', 0.62)
    let w = 512 / nx,
      h = 512 / ny
    for (let j = 0; j < ny; j++)
      for (let i = -1; i <= nx; i++) {
        let x = (i + (j % 2) * 0.5) * w,
          y = j * h
        b.globalAlpha = R() * 0.093
        rect(R() < 0.5 ? '#fff' : '#18140e', x, y, w, h)
        b.globalAlpha = 1
        frame('#494643', 1.3, x, y, w, h)
        flow('#b5b0a8', 0.9, x + 0.8, y + h - 2, x + 0.8, y + 0.9, x + w - 1, y + 1)
      }
    save(t, 8)
  }
  rect('#808080')
  save(S.Tile)
  rect('#473328')
  for(let i=0;i<10;i++){
    b.save()
    b.scale(1,10)
    const x=(i+.5)*51.2
    dot(x,.3,14.4,'#816a51')
    dot(x,.3,12.8,'#453526')
    dot(x,.3,10.5,'#756250')
    star(x,.3,9,6,'#bfab89',1.25)
    flow('#967c58',4,x+10,7,x+25,19,x+39,7)
    b.restore()
  }
  save(S.TileEnd,10)
  rect('#808080')
  save(S.Beam)
  // Architectural woodwork. Window lattices, carved door leaves and studded gates.
  for (let isDoor of [false, true]) {
    const red = '#81322a',
      gold = '#d7a35c',
      dark = '#461d19'
    rect(dark)
    for (let i = 0; i < 4; i++) {
      let x = i * 128
      rect(red, x + 2, 2, 124, 508)
      frame('#b5553c', 3, x + 6, 6, 116, 500)
      frame(dark, 4, x + 12, 14, 104, 483)
      frame(gold, 1.8, x + 16, 18, 96, 475)
      const h = isDoor ? 267 : 436
      rect('#d4ccac', x + 21, 25, 86, h)
      b.save()
      b.beginPath()
      b.rect(x + 20, 24, 88, h)
      b.clip()
      for (let j = 0; j < 18; j++) {
        let y = 28 + j * 27
        for (let k = 0; k <= 4; k++) {
          let X = x + 20 + k * 22
          flow('#682323', 3.5, X, y - 14, X - 10.5, y, X, y + 14, X + 10.5, y, X, y - 14)
          dot(X, y, 3.7, '#732c23')
        }
      }
      b.restore()
      for (let y of [18, 31 + h]) {
        rect(red, x + 9, y - 5, 110, 11)
        flow(gold, 1.5, x + 11, y + 3, x + 117, y + 3)
      }
      if (isDoor) {
        for (let [y, H] of [
          [309, 34],
          [354, 96],
          [459, 26],
        ]) {
          rect('#68221d', x + 19, y, 89, H)
          frame('#b96840', 3, x + 21, y + 2, 85, H - 5)
          star(x + 64, y + 0.5 * H, H * 0.37, 6, '#ce9953', 1.9)
        }
        dot(x + (i % 2 ? 26 : 102), 326, 6, '#d4a054')
      }
    }
    save(isDoor ? S.Door : S.Window, 17)
  }
  rect('#872d24')
  for (let x = 0; x < 2; x++) {
    frame('#521b17', 8, x * 256 + 4, 4, 248, 504)
    frame('#b85a3b', 3, x * 256 + 11, 12, 234, 488)
    for (let i = 0; i < 5; i++)
      for (let j = 0; j < 9; j++) {
        let a = x * 256 + 34 + i * 47,
          h = 37 + j * 55
        dot(a, h + 3, 8, '#53261c')
        dot(a, h, 7, '#d2a252')
        dot(a - 1, h - 2, 4, '#efcc79')
      }
    let a = x === 0 ? 210 : 302
    dot(a, 241, 24, '#48231a')
    star(a, 241, 24, 9, '#cea365', 4)
    b.strokeStyle = '#e0b671'
    b.lineWidth = 5
    b.beginPath()
    b.arc(a, 257, 18, 0, TAU)
    b.stroke()
  }
  save(S.Board, 19)
  rect('#17303a')
  for (let i = 0; i < 5; i++)
    for (let j = 0; j < 7; j++) {
      let w = 512 / 5,
        h = 512 / 7
      frame('#b8a57a', 5, i * w, j * h, w, h)
      rect('#63808b50', i * w + 4, j * h + 4, w - 9, h - 9)
      flow('#bdd7dd88', 2, i * w + 4, j * h + h - 5, i * w + 4, j * h + 4, i * w + w - 4, j * h + 4)
    }
  save(S.Western, 10)
  rect('#808080')
  for(let t=S.Sign;t<S.Decree;t++)save(t)
  installShading(bytes)
  readLightmaps(bytes,S.InkWash+1)
  decoration(b, save, rect, frame, dot, flow, star)
  const plantSide=images.petal.width*.5
  for(const [i,layer] of [S.Petal,S.LotusPetal,S.Green,S.Pad].entries()){
    b.drawImage(images.petal,(i%2)*plantSide+4,(i>>1)*plantSide+4,plantSide-8,plantSide-8,0,0,512,512)
    save(layer)
    if(layer===S.Pad)veinNetwork(b,bytes,512*512*4*S.Pad)
  }
  rect('#808080')
  for(let i=0;i<6;i++){
    const a=(i%3)*512,z=Math.floor(i/3)*512
    b.drawImage(images.xianfa,a,z,512,512,2,2,508,508)
    save(S.Perspective+i)
  }
  brickPatterns(b,save)
  b.drawImage(images.dry_river_pebbles,0,0,512,512)
  save(S.Loess)
  const cane=images.canes.width*.5
  for(let j=0;j<4;j++){
    b.drawImage(images.canes,(j%2)*cane+5,(j>>1)*cane+5,cane-10,cane-10,0,0,512,512)
    save(S.Cane+j)
  }
  rect('#808080')
  save(S.Kiln)
  save(S.Cover)
  save(S.Pollen)
  save(S.Dew)
  save(S.Column)
  for(const [i,k] of ['rosette','granite_tile','brick_floor_003','cobblestone_floor_03','dry_river_pebbles','mossy_brick_floor'].entries()){b.drawImage(images[k],0,0,512,512);save(S.Walkway+i)}
  b.drawImage(images.rough_wood,0,0,512,512);save(S.Plank)
  // Circular longevity badge, square flying-rafter end and a ceramic seal.
  b.drawImage(images.rafters,832,570,208,212,0,0,512,512)
  save(S.RoundSeal)
  b.drawImage(images.rafters,815,240,192,201,0,0,512,512)
  save(S.Rafter)
  rect('#505050')
  for(let i=0;i<4;i++){
    const t=i*TAU/4
    b.save()
    b.translate(256,256)
    b.rotate(t)
    flow('#939393',19,-31,-147,-59,-123,-51,-88,-11,-81,13,-101,7,-129,-9,-129)
    flow('#bbb',8,26,-96,50,-142,67,-134,79,-85,96,-74)
    b.restore()
  }
  star(256,256,88,8,'#b9b9b9',12)
  for (const [r,col,l] of [[243,'#626262',24],[236,'#c4c4c4',13],[193,'#aaa',10],[161,'#777',8]]){
    b.beginPath()
    b.arc(256,256,r,0,TAU)
    b.strokeStyle=col
    b.lineWidth=l
    b.stroke()
  }
  for(let i=0;i<39;i++)dot(256+215*cos(i/39*TAU),256+215*sin(i/39*TAU),8,'#919191')
  save(S.Drip,14)
  neutral('coated_pine',.294)
  save(S.Silk,9)
  patternMap(b,save)
  save(S.Boulder)
  save(S.Verdigris)
  carvings(b,save,images.carving)
  carvings(b,save,images.rocaille,true)
  carvings(b,save,images.standards,'tall')
  // The neck and body of porcelain need separate registers. Silk, felt
  // and hardwood share this sheet but have different directional responses.
  const fields=[S.Porcelain,S.Neck,S.Feather,S.SilkSeat,S.LacquerScreen,S.Zitan,S.Landscape,S.Crane,S.Felt]
  const side=images.palace.width/3
  for(const [j,layer] of fields.entries()){
    b.drawImage(images.palace,(j%3)*side+3,Math.floor(j/3)*side+3,side-6,side-6,0,0,512,512)
    save(layer,layer===S.Felt?7:1)
  }

  const board=images.brackets,unit=board.width/3
  for(let i=0;i<9;i++){
    const rows=[0,.321,.665,1],j=Math.floor(i/3)
    b.drawImage(board,(i%3)*unit+5,rows[j]*board.height+5,unit-10,(rows[j+1]-rows[j])*board.height-10,0,0,512,512)
    save(S.GoldLotus+i,1)
  }
  for(let t=S.LotusBeam;t<=S.Dragon;t++)save(t)
  westernOrnament(b,save,images.enamel)
  for(const [i,name] of ['forest_leaves_03','brown_mud_leaves_01'].entries()){
    b.drawImage(images[name],0,0,512,512)
    save(S.Litter+i)
  }
  b.drawImage(images.rock_wall_06,0,0,512,512)
  save(S.Fieldstone)
  b.drawImage(images.large_floor_tiles_02,0,0,512,512)
  save(S.OldPaving)
  for(let i=0;i<25;i++){
    b.drawImage(images.ink,(i%3)*512,Math.floor(i/3)*512,512,512,0,0,512,512)
    save(S.Hanging+i)
  }
  const sky = (key) => {
    const t = new T.Texture(images[key])
    t.wrapS = T.RepeatWrapping
    t.flipY = false
    t.needsUpdate = true
    return fixedTexture(t)
  }
  const cloud = sky('cloud'),
    dusk = sky('dusk')
  const surfaceData=new Uint8Array((scans.length+12)*512*512*4)
  for(let i=0;i<scans.length;i++){
    b.drawImage(images['relief_'+scans[i]],0,0,512,512)
    surfaceData.set(b.getImageData(0,0,512,512).data,i*512*512*4)
  }
  carvedTimber(b,images.panels,surfaceData,scans.length)
  fabrics(b,images.carpets,surfaceData,scans.length+4)
  const facets=arrayTexture(surfaceData,512,512,scans.length+12)
  const paint=sky('painting')
  paint.anisotropy=4
  const riverstone=sky('riverstone'),slate=sky('slate')
  riverstone.anisotropy=slate.anisotropy=4
  const keep=new Set(['cloud','dusk','painting','riverstone','slate','selene','celestial','wild','botany','shoots','stand','cambium'])
  for(const [name,img] of Object.entries(images))if(!keep.has(name))img.close?.()
  return {moon:sky('selene'),stars:sky('celestial'),wild:images.wild,riverstone,slate,letters:lettering(),paint,botany:images.botany,shoots:images.shoots,stand:images.stand,cambium:images.cambium,facets,atlas: arrayTexture(bytes, 512, 512, depth), cloud, dusk }
}
