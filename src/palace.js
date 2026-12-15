import {grandRooms} from './grandRooms.js'
import {privateHall} from './privateHall.js'
import {peonyTerrace} from './peonyTerrace.js'
import {academy} from './academy.js'
import {diligence} from './qinzheng.js'
import {longevity} from "./longevity.js"
import {reflectedSky} from './lakeHouse.js'
import {ritualGround,sideCourts,outerCourt} from './gateCourt.js'
import { canal } from './canals.js'
import { goldfishGarden } from './fishpond.js'
import { PI, sin, cos } from './math.js'
import { ground as Y } from './world.js'
import { GREY, JADE, RED } from './roof.js'
import { SILL } from './masonry.js'
import { shrine, courtyard, urns, grove, pier, rockery } from './gardens.js'
import * as S from './surfaces.js'

import {guardians} from './guardians.js'

export function palace(w) {
  // Three successive courts lead north from the screen wall to Zhengda Guangming.
  ritualGround(w)
  w.hall(600, 1189, {
    gate: true,
    w: 20.104,
    d: 9.51,
    bays: 5,
    h: 5.59,
    base: 0.77,
    baseColor:S.Fieldstone,
    noStep:true,
    style: 'juan',
    label: '圓明園',
    lanterns: true,
    brackets: true,
    over: 2.043,
  })
  // Footings surveyed either side of the central platform.
  w.steps(600,1194.83,13.1,Y+.77,Y,3.25,0,false,5)
  w.steps(600,1183.17,13.2,Y+.77,Y,2.75,PI,false,5)
  canal(w,600,1170.5,{half:26.42,side:2.4,east:3.03,offset:6.31,rightOffset:6.575})
  w.hall(600, 1149.2, {
    gate: true,
    w: 20.4,
    d: 6.67,
    bays: 5,
    h: 5.11,
    base: 0.571,
    baseColor:S.Fieldstone,
    both: true,
    stepWidth: 12.79,
    style: 'juan',
    label: '出入賢良',
    lanterns: true,
    brackets: true,
  })
  const y = Y + 1.415
  w.platform(600, 1108.71, 39.43, 26.78, y, Y - 0.2, 0, S.Fieldstone)
  w.hall(
    600,
    1104.47,
    {
      w: 36.45,
      d: 16,
      bays: 7,
      deep: 3,
      h: 6.54,
      style: 'juan',
      base: 0,
      porch: 1.94,
      over: 2.28,
      label: '正大光明',
      inside: 'court',
      endWall: true,
      lanterns: true,
      brackets: true,
      stepWidth: 8.24,
      ornate: true,
    },
    0,
    y,
  )
  for (let d of [-12.53, 0, 12.53]) w.steps(600 + d, 1122.1, d ? 3.94 : 6.49, y, Y, 3.48, 0, false, 9)
  for (let k of [7.37, 16.71]) urns(w, 600, 1118.79, k, y, 1.153)
  guardians(w,Y)
  sideCourts(w)
  outerCourt(w)
  longevity(w)
  rockery(w, 586, 1086, 9, 5, 5.26)
  rockery(w, 614, 1086, 8.71, 5, 4.12)
  w.path(3.8, [639, 1112], [639, 1096], [639, 1076], [637, 1068])
  pier(w, 638, 1076, 8.36, Y, PI)
  diligence(w)
  academy(w)
  // The private residence faces the Front Lake. The halls are in three sequences.
  w.flat(600, 956, 199.1, 93.8, Y, 0, false)
  w.flat(600, 958, 63, 86)
  grandRooms(w)
  privateHall(w)
  for (let s of [-1, 1]) {
    w.gallery(600 + s * 26, 918, 600 + s * 26, 995, { w: 2.882, railings: false })
    for (let z of [923.79, 958, 991])
      w.gallery(600 + s * (z > 968 ? 13 : 16), z, 600 + s * 26, z, { railings: false })
    w.hall(600 + s * 19, 974.3, { w: 10.1, d: 5.15, h: 3.64, style: 'juan', bays: 3 }, (-s * PI) / 2)
    w.tree(600 + s * 11.07, 944.28, 'pine', 10)
    w.tree(600 + s * 11.07, 983.18, 'blossom', 5.82)
    w.tree(600 + s * 28.97, 1007.39, 'willow', 10.48)
    w.hill(600 + s * 43, 1005, 23, 14, 4.99)
  }
  for (let [x, z, levels] of [
    [537, 935, 2],
    [666, 937, 1],
    [537, 979, 1],
    [665, 980, 2],
  ]) {
    courtyard(w, x, z, {
      width: 55.83,
      depth: 39.49,
      hallW: 19.91,
      hallD: 7.87,
      levels,
      gate: false,
      ornate: false,
      wing: true,
    })
  }
  w.path(5.41, [600, 893], [600, 920])
  w.path(6.7, [600, 997], [600, 1014])
  for (let x of [566.6, 632.88]) w.path(3.2, [x, 907], [x, 1002])
  pier(w, 600, 1014.49, 13.99)
  pier(w, 600, 904, 13.87, Y, PI)
  w.lotus(575, 891, 15, 4, 94)
  w.lotus(623, 890, 12, 5, 70)
  w.bridge(673, 1002, 691, 1037, 5.47, 2.07, 3)
  w.bridge(521, 1002, 500, 1039, 4.97, 2.31, 3)
  w.path(4.6, [600, 1005], [670, 1004], [673, 1002])
  w.path(4.6, [600, 1005], [535, 1002], [521, 1002])
  w.path(4.1, [691, 1037], [680, 1055], [680.55, 1128], [680.87, 1147])
  w.path(4.1, [500, 1039], [516, 1059], [519, 1128], [510, 1142])
  w.bridge(697, 959, 721, 968, 4.11, 1.458, 3)
  w.path(3.41, [718, 967], [724, 968], [735, 969], [755, 966])
  w.bridge(500, 963, 464, 944, 4.55, 1.8, 3)
  w.path(3.47, [466, 945], [460, 944], [449, 944], [430, 949])
  w.path(3.71, [661, 1004], [694, 990], [697, 959])
  w.path(3.71, [536, 1002], [501, 993], [500, 963])

  // Houhu's necklace of smaller islands, clockwise from the south-east.
  peonyTerrace(w)
  w.flat(750, 804, 65, 65, Y, 0, false)
  w.hall(754, 790, { label: '天然圖畫', levels: 2, bays: 5, w: 23.14, h: 4.75, style: 'juan' }, -PI / 2)
  w.hall(767, 826, { w: 15.42, h: 3.97, bays: 5, style: 'juan', d: 6.99 })
  w.hall(722, 781, { w: 13.41, d: 6.57, h: 4.34, bays: 3, open: true, style: 'juan' }, -PI / 2)
  w.gallery(720, 787, 719, 821, { w: 2.79, railings: false })
  w.hill(768, 768, 15, 18, 8.36)
  w.hill(739, 854, 23, 14, 3.9)
  w.path(4, [785, 866], [760, 847], [735, 815], [734, 768])
  grove(w, 743, 836, 9, 8, 'bamboo', 6, 7.6)
  w.bridge(733, 769, 735, 720, 4.147, 2.71, 3)
  courtyard(w, 696, 691, {
    label: '碧桐書院',
    inside: 'study',
    width: 70,
    depth: 61,
    hallW: 18.61,
    style: 'juan',
    pave: false,
    porch: true,
    wing: false,
    red: true,
  })
  w.hall(695, 696, { w: 14, d: 5.27, h: 3.6, bays: 3, style: 'juan' })
  w.hill(701, 644, 37, 15, 6.3)
  w.hill(663, 683, 18, 40, 5.9)
  grove(w, 676, 699, 6.18, 12.63, 'elm', 4, 13.27)
  w.path(3.7, [731, 711], [741, 685], [720, 652], [656, 647])
  w.bridge(655, 688, 617, 684, 3.98, 1.85)
  w.flat(602, 687, 41, 61, Y, 0, false)
  w.hall(604, 706, { w: 14.61, d: 7.51, h: 4.41, label: '慈雲普護', bays: 3, ornate: true, trim: JADE })
  shrine(w, 591, 663, 3, 3.75, JADE, Y, 6)
  w.gallery(615, 664, 615, 681.86, { col: GREY, closed: true })
  w.gallery(615, 681.86, 615, 686.14, { col: GREY, railings: false })
  w.gallery(615, 686.14, 615, 708, { col: GREY, closed: true })
  w.path(3.64, [617, 684], [602, 694], [599, 721], [574, 695])
  w.hill(614, 641, 21, 18, 7.3)
  w.bridge(576, 696, 545, 696, 3.77, 1.141, 1, true)
  reflectedSky(w)
  w.bridge(510, 680, 480, 685, 3.65, 1.22, 1, true)
  w.flat(438, 697, 66, 42, Y, 0, false)
  w.hall(
    449,
    689,
    {
      label: '杏花春館',
      inside: 'tea',
      w: 16.5,
      d: 7.71,
      bays: 5,
      style: 'juan',
      wood: 0x763f27,
      paint: false,
    },
    -0.35,
  )
  w.hall(420, 715, { w: 13, d: 6.46, h: 3.49, bays: 3, style: 'flat', plain: true }, 0.22)
  w.hall(426, 677, { w: 11.8, d: 5.86, h: 3.23, bays: 3, style: 'flat', plain: true }, 0.08)
  grove(w, 431, 738, 26, 14, 'blossom', 26, 5.53)
  grove(w, 461, 720, 15, 19, 'blossom', 14, 6.3)
  w.hill(462, 663, 30, 17, 7.1)
  w.hill(418, 658, 17, 18, 9.37)
  w.path(3.51, [480, 685], [476, 708], [449, 710], [403, 697], [393, 711], [420, 751])
  w.path(2.91,[446.68,695.279],[445.514,699.973],[444.83,702.411],[445.234,709.29])
  w.path(2.32,[425.48,682.071],[425.26,684.56],[427.218,690.458],[426.553,701.434])
  w.path(2.39,[420.73,719.45],[421.992,721.946],[424.114,723.998],[422.663,733.152],[423.228,745.256])
  w.path(1.97,[433.412,703.392],[432.515,710.358],[428.684,719.616],[423.918,725.716])
  for(const [x,z,s] of [[437.71,688.31,1.262],[439.43,689.24,.641],[419.48,688.752,1.963],
    [418.21,687.41,.833],[454.481,697.45,.877],[453.42,698.126,.431]])
    w.rock(x,z,s,s*1.213,s*.853)
  w.bridge(423, 746, 421, 787, 3.7, 1.65)
  goldfishGarden(w)
  courtyard(w, 430, 957, {
    width: 61,
    depth: 59,
    eastDoor: -13,
    label: '茹古涵今',
    style: 'xieshan',
    levels: 2,
    red: false,
    gate: true,
    pave: false,
  })
  w.bridge(430, 990, 451, 1030, 4.223, 1.716, 3, true)
  courtyard(w, 423, 1084, {
    label: '長春仙館',
    width: 85,
    depth: 78,
    hallW: 20,
    porch: true,
    gate: false,
    pave: false,
  })
  w.hall(423, 1091, { w: 15.78, d: 7.89, bays: 5, style: 'juan', base: 0.401 })
  w.hill(456, 1033, 23, 15, 5.6)
  w.path(3.67, [454, 1031], [474, 1060], [473, 1128], [430, 1131], [423, 1118])
  w.bridge(475, 1118, 517, 1115, 3.69, 1.36)
}
