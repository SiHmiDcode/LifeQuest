import type { Appearance } from '../../shared/types'
import { common, Sprite, type Layer, type SpritePart } from './pixels'

const colors = {
  ...common,
  F: '#fb8329',
  f: '#cc4321',
  H: '#ffba56',
  P: '#ff8195',
  X: '#bf8757',
  x: '#79474e',
  K: '#ff5c29',
}

const fox: Layer = [0, 4, `
..........##.................##
.........#bb##.............##b#
.........#bFbF##.........##FFb#
.........#fFWWFF#########FFWFf#
.........#fFWWHFFFFFFFFFFHWWFf#
.........#fFWWFFFHHHHHHHFFFWFf#
.........#fFFHFFHHFFFFFFFFFFFf#
.........#fFFHFFFFFFFFFFFFFFFf#
..........#fFFFWWFFFFFFFFWWFf#
..........#fFFFWWFFFFFFFFWWFF#
..........#fFFF##FFFFFFFF##FF#
..........#fFFFW##FFFFFFFW##F#
.........#fFFFF###FFFFFFF###FF#
.........#WWFFF###FFFFFFF###WW#
........#WWWPPFFfFFWWWWFfFPPWWW#
.........#WWWWWWWWWW##WWWWWWWW#
.........#iWWWWWWWWWWWWWWWWWi#
.......#ff##iiWWWWWWWWWWWWii#
......#fFFFF###############
......#fFHHFFWWWWWWWWWWf#
.....#fFHHHFFFWWWWWWWWFf#
.....#fFHFFfFFfWWWWWWfFf#
.....#fFFFFfFFfWWWWWfFFf#
.....#ffFFFfFFffWWWfFFff#
......#fff##FFF####FFFf#
.......###WWWWf#..#WWWf#
.........######....####
`]

const foxTail: Layer = [0, 8, `
..###
.#WW#
#WWW##
#WWWWW#
#WWWWWW#
#WWWHWW#
#WWHHHHH#
#fFHHHFF#
.#fFHFFF#
.#fFFFFF#
.#fFFFFf#
..#fFFFf#
..#fFFFf#
...#fFFF#
...#ffFF#
....#fff#
....#####
`]

const foxBlink: Layer = [15, 14, `
FFF.......FFF
FFF.......FFF
##F.......F##
FF#.......#FF
`]

const cat: Layer = [0, 5, `
..........##...............##
.........#id##...........##di#
.........#iPPd##.......##dPPi#
.........#iPPPdi#######idPPPi#
.........#iPPPIWIIidiIIIiPPPi#
.........#iPPIIWIiidiidIIiPPi#
.........#iPIIWWiidIdiiIIIiPi#
.........#iIIWIiiidIdiiIIIIIi#
.........#diiIIIIIIdIIIIIIIIi#
.........#diiII##IIIIIIII##Ii#
.........#diIIW##IIIIIIIW##Ii#
.........#diii###IIIIIII###Ii#
.........#diii###IIIWWII###Ii#
.........#diiiPPWWWWrrWWWWPPi#
........##diiiWWWWWWWWWWWWWWi##
..........#iiWWWWWWWWWWWWWWi#
...........#iiWWWWWWWWWWWWi#
...........################
..........#diiirRRRRGGrrri#
.........#dIIiiiWWWYGGWWi#
........#dIIiiiIIWWWWWWii#
........#IIdddiIIiWWWiiIi#
........#diIiiiIIiWWWiiIi#
.........#diddiiiidddiiii#
..........##ddWWWi###WWWi#
............######..#####
`]

const catTail: Layer = [0, 13, `
...###
..#IIi#
.#IIdd#
.#iid#
.#dd#
#IIi#
#iid#
#dd#
#Ii#
#id#
#di#
#IIi##
.#iiii####
..#diddddd#
...##ddddd#
.....#####
`]

const catBlink: Layer = [14, 14, `
III.......III
III.......III
##I.......I##
II#.......#II
`]

const owl: Layer = [2, 6, `
..###.................###
..#Xx###...........###xX#
..#XGXXX###########XXXGX#
..#xXGGXXXXGGGGGXXXXGGXx#
..#xXXYYYYXXXGXXXYYYYXXx#
...#xYYWWWYYYXYYYWWWYYx#
..#xYWWWWWWWYYYWWWWWWWYx#
..#xYWWW##WWWYWWW##WWWYx#
..#xYW##WW##WYW##WW##WYx#
..#xYW##WW##WYW##WW##WYx#
..#xYW######WYW######WYx#
..#xYWW####WGGGW####WWYx#
...#xYWWWWWWGgGWWWWWWYx#
...#xxYYYYYYYgYYYYYYYxx#
..#XBxXXYYYYYYYYYYYXXxBX#
.#XGBBxXXWWWWWWWWWXXxBBGX#
.#XGBBxWYYWWYYWWYYWWxBBGX#
#XBBBxWWWWYYWWYYWWWWxBBBX#
#XBBBxWYYWWWWYYWWWYYxBBBX#
#XBBxXWWWYYYYWWYYYWWXxBBX#
#xBxXYYYYWWWWWWWWWYYYXxBx#
.##.#xxXXXYYYYYYYYXXXxx#.##
.....##XxxXXXXXXXXxxX##
......#GGG########GGG#
......####........####
`]

const owlBlink: Layer = [8, 13, `
WWWWWW...WWWWWW
WWWWWW...WWWWWW
WWWWWW...WWWWWW
#WWWW#...#WWWW#
.####.....####
`]

const leftWing: Layer = [0, 18, `
###
#GX##
#GGBX##
.#GXXBX#
.#XBXBX#
..#XBXB#
..#XBx#
...#x#
....#
`]
const rightWing: Layer = [24, 18, leftWing[2].trim().split('\n')
  .map(row => [...row.padEnd(8, '.')].reverse().join('')).join('\n')]

const companions: Record<string, SpritePart[]> = {
  Fox: [
    { className: 'lq-tail', layers: [foxTail] },
    { layers: [fox] },
    { className: 'lq-blink', layers: [foxBlink] },
  ],
  Cat: [
    { className: 'lq-tail lq-cat', layers: [catTail] },
    { layers: [cat] },
    { className: 'lq-blink', layers: [catBlink] },
  ],
  Owl: [
    { className: 'lq-left-wing', layers: [leftWing] },
    { className: 'lq-right-wing', layers: [rightWing] },
    { layers: [owl] },
    { className: 'lq-blink', layers: [owlBlink] },
  ],
}

export function CompanionSprite({ companion, className }: {
  companion: Appearance['companion']
  className?: string
}) {
  const pet = companions[companion]
  return pet ? <Sprite size={32} colors={colors} parts={pet} motion="pet" className={className} /> : null
}

const logs: Layer = [0, 20, `
....#####............#####
...#XBBb####......###BXGGX#
..#XBbBBBBBB######BBBBXGGX#
..#XbBBBBbbbbBBBBBbbbbbXXb#
...######BBBBBBBBBBb######
......###XXXXXXXBBBb###
...###XXXBBBBBbbbBXXBBb####
..#XXGGBBbbbbbb#bbbBBBbXXGb#
.#XGggGgbbbb#######bbbBGggGX#
.#XgGbgGb###.......###XGgbgG#
..#XggGX#.............#XGggX#
...#####...............#####
`]

const flame: Layer = [3, 0, `
....................Y
.............G
....K.......GG
....G......GK
..........GGG
.........GKKG........K
.........GKGG........G
........GKKGGG
.......GKKGGYGG
.......GKGGGYYGG....G
.......GKGGYYYYGG...GG
...K..GKKGYYYYYGGG.GKG
..GKGGKKGGYYYYYYGGGKKG
..GKKKKGGYYYWWYYGGGKKG
..GKKGGGYYYWWWYYGGGKKG
.GKKGGYYYYWWWWWYYGGKKKG
.GKGGGYYWWWWWWWYYYGGKKG
.GKGGYYYWWWWWWWWYYGGKKG
GKGGGYYWWWWWWWWWYYGGGKKG
GKKGGYYWWWWWWWWWWYYGGKKG
.GKGGYYYWWWWWWWWWYYGGKG
.GKKGGYYYYWWWWWYYYGGKKG
..GKKGGGYYYYYYYYYGGKKG
...GKKKGGGGGGGGGGKKKG
.....GKKKKKKKKKKKKG
`]

const risingFlame: Layer = [3, 0, `
..........K
.........KK
.........KGG
.........KGGG
..........KGYG
..........GYYG.......K
..........GGYYG.....KG
.........KKGYYG.....GK
.........KGYYYGG...GK
...G....KGYYYYYG..KG
...KG...KGYYWYYGKKGG
...KKG.KGYYYWWYGGYYGK
...KGGGGYYYWWWYYYYYGK
..KKGYYGYYWWWWYYYYGGK
..KGYYYYYWWWWWYYYGGGKK
.KGGYYWWWWWWWWYYGYYGGK
.KGYYWWWWWWWWWYYYYYYGKK
.KGYYYWWWWWWWWWYYYYYGKK
.KKGYYWWWWWWWWWWWWYYGGK
.KKGGYYWWWWWWWWWWWYYGGK
..KGGYYYWWWWWWWWWYYGGKK
..KKGGYYYYWWWWWWYYGGGK
...KGGGYYYYYYYYYYGGKK
....KKGGGGGGGGGGGKKK
.....KKKKKKKKKKKKKK
`]

const splitFlame: Layer = [3, 2, `
..................G
.................KG
.................KGK
...........Y....KGGK
.......G.......KGYYK
......GGK.....KGYYGK
.....KGYGK...KGYYGGK
.....KGGYK..KGYYGGK
....KGGYYGKKGYYGGKK..K
....KGYYYGKKGYYYGK..GK
.K..KGYYYYGGYYYGGKKGGK
.KKKGYYWYYYYYYYYGGGGGK
.KGGYYYWWYYYYWYYYYYGGKK
.KGYYYWWWWYYWWYYYYYYGGK
.KGYYWWWWWWWWWYYWWYYGGK
.KGGYYWWWWWWWWWWWWYYGGK
..KGYYWWWWWWWWWWWWYYGGK
..KGGYYWWWWWWWWWWYYGGKK
..KKGGYYWWWWWWWWYYGGGKK
...KKGGYYYYYYYYYYGGGKK
....KKGGGYYYYYYYGGGKK
.....KKKGGGGGGGGGKKK
.......KKKKKKKKKKK
`]

const curlingFlame: Layer = [3, 1, `
......G
......GG........G
...............GK
..............GGK
.............KGG
............KYGG
....K......KGYGK
....GK....KGYYGK
....GGK...GYYGGK....K
....KGGK.KYYWYGK...KGK
.....KYGGYYYWWYGK.KGGK
..K..KGYYYWWWWYYGGGYGK
..GK.KGYYYWWWWWYYYYYGK
.KGKKGYYYWWWWWWYYYYGGK
.KGGGGYYWWWWWWYYWYYGGKK
.KGGYYYWWWWWWWWWWYYGYYK
.KGYYYWWWWWWWWWWYYYYYGK
.KGGYYYWWWWWWWWWWYYYGGK
.KKGGYYYWWWWWWWWWYYGGKK
..KGGGYYYWWWWWWWWYYGGK
..KKGGGYYYYWWWWYYYGGKK
...KKGGGYYYYYYYYYGGKK
....KKKGGGGGGGGGGKKK
......KKKKKKKKKKKK
`]

const fireParts: SpritePart[] = [
  { className: 'lq-frame-a', layers: [flame] },
  { className: 'lq-frame-b', layers: [risingFlame] },
  { className: 'lq-frame-c', layers: [splitFlame] },
  { className: 'lq-frame-d', layers: [curlingFlame] },
  { layers: [logs] },
  { className: 'lq-spark', layers: [[9, 14, 'Y\nG']] },
  { className: 'lq-spark lq-late', layers: [[22, 11, 'W\nY']] },
  { className: 'lq-spark lq-early', layers: [[16, 13, 'YY\nGG']] },
]

export function Campfire({ className }: { className?: string }) {
  return <Sprite size={32} colors={colors} parts={fireParts} motion="fire" className={className} />
}
