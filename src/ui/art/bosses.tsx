import { common, Sprite, type Layer, type SpritePart } from './pixels'

const colors = {
  ...common,
  A: '#083857',
  a: '#075476',
  C: '#087c8b',
  c: '#0aaf95',
  F: '#24d9a0',
  f: '#58f8a0',
  H: '#acffb5',
  P: '#ff8096',
  K: '#6c2840',
  k: '#de2558',
  E: '#305341',
  e: '#529642',
  T: '#91d848',
  t: '#def55a',
  V: '#342557',
  v: '#6040a3',
  X: '#9956df',
  x: '#ea8fff',
}

const slime: Layer = [0, 9, `
...................##########
................###aaaaaaaaaa###
..............##accccccccccccccC##
............##afHHHHHHHHHHHHHHHfcc##
..........##afHHHHHHHHHHHHHHHHHHHffc##
.........#afHHHHHffffffffffffffffHHHfc#
........#afHHHffffffffffffffffffffffHfc#
.......#afHHfffWWWWWfffffffffffffffHHHfc#
......#afHHffWWWWWWfffffffffffffffHHWHHfc#
......#fHHffWWWWffffHHfffffffffffffHWWWHfc#
.....#afHffWWWWfffffHHffffffffffffffHWWWHfc#
.....#fHffWWWWfffffffffFFFFFFFFFFFFFFHHHHfc#
....#afffWWWWfffffFFFFFFFFFFFFFFFFFFFFfffFcc#
....#cffWWWWffffFFFFFFFFFFFFFFFFFFFFFFFfffFc#
....#fffWWWffffFFFFFFFFFFFFFFFFFFFFFFFFFffFc#
...#afHfWWWffFFFFFFFFFFFFFFFFFFFFFFFFFFFffFca#
...#cfHfffffFFFFFFFFFFFFFFFFFFFFFFFFFFFFffFca#
...#cfffffFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFcC#
...#cffFffFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFcC#
..#afWffFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFcCa#
..#cfHfFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFccFcCa#
..#cfHfFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFccFFcCa#
..#cffFFcFFFFFFFFFFFFFFFFFFFFFFFFFFFFFccFFFcCa#
..#cfFFccFFFFFFFFFFFFFFFFFFFFFFFFFFFFccFFFccCa#
.#afFFFccFFFFFFFFFFFFFFFFFFFFFFFFFFcccFFFFccCa#
.#cfFFcccFFcccFFFFFFFFFFFFFFFFFFccccccFFFcccCA#
.#cfFFcccFFFccccccccccccccccccccccccFFFFccccCA#
#acFFccccccFFFFccccccccccccccccccFFFFFccccccCAa#
#acfFccccccccFFFFFFFFFFFFFFFFFFFFFFFcccccccCCAa#
#acFcccccccccccccFFFFFFFFFFFFFcccccccccccccCCAa#
#aCccccccccccccccccccccccccccccccccccccccCCCAaa#
.#aCCcccccccCCCCCCCCccccccccCCCCCCCCcccCCCaaAa#
..#aaaCCCCCCaaaaaaaaCCCCCCCCaaaaaaaaCCCaaaaAA#
...###aaaaaaAA####AAaaaaaaaaAA####AAaaaaAAA##
......########....##AAAAAAAA##....#########
....................########
`]

const smile: Layer = [10, 23, `
....###..............###
...#####............#####
..##WW###..........##WW###
..##WW###..........##WW###
..#######..........#######
..#######..........#######
..##dd###..........##dd###
...#####............#####
.PPP.....##......##.....PPP
PPPPP.....##....##.....PPPPP
.PPP.......######.......PPP
`]

const crown: Layer = [8, 0, `
..............####
.............#WYYG#
..###........#YGGG#........###
.#WYG#........#GG#........#WYG#
.#YGG#.......#WYYG#.......#YGG#
..#GG#.......#WYYG#.......#GG#
..#WYG#.....#WYGGGG#.....#YYG#
..#WYYG#...#WYGGGGGG#...#YYGG#
...#WYYG###WYGgKKgGGG###YYGG#
...#WYGGGGYYGgKkRKKgGGYYGGGg#
...#WYGGGGGGgKkWRRkKGGGGGGGg#
....#YGGgGGGGgKRRkKGGGGgGGg#
....#gGgGGGGGGgKkKGGGGGGgGg#
....#gggGGGGGGGggGGGGGGGggg#
....#YWWYYYYYYYYYYYYYYYYYGG#
....#GGGGGGGGGGGGGGGGGGGGgg#
.....######################
`]

const flecks: Layer = [3, 16, `
...W.................................H
..WWW...............................HWH
...W.................................H
........................................
........................................
......WW
......WW
......................................
........................................
........................................
........................................
........................................
........................................
....HH...............................f
....HH.............................ff
...................................ff
...H....................................
.......................................
`]

// Mirrored silhouettes leave room for asymmetric lighting, foliage and scars.
function mirror(half: string): Layer {
  const rows = half.trim().split('\n').map(line => {
    const side = line.padEnd(24, '.')
    return side + [...side].reverse().join('')
  })
  return [0, 0, rows.join('\n')]
}

const guardian = mirror(`
.....................###
.......##..........##TTT
......#B#....##...#tTEee
......#GB#..#G#..#tTeeeT
......#GB#.#Gg#..#TeETtT
..##..#GB##Gg#..#tTEeeTe
..#G#..#GGGg#...#TeeeEee
..#GG###BGg#..###EeeETTT
...#GBBGGGg###TTTTEETTte
....##BBBBg#tTTTTTeTTEee
......###BgtTTTeeeeTEEee
........##tTEeeTeEEEEEeT
.......#ttTEeETTTTETTTTt
......#tTTEEETteeeEeTttT
.....#TTeeTEEeTTEeeTEeee
.....#TeeEEEeeEEEEEeEEeT
.....#eEEEEEbbGGggBEETTT
......##EbbBGggBBgGBBbbE
.......#EBggGBggBbBgGBbb
......#EBGBGBbbbBGBBBGGb
......#EBbGbb###bBGGBBgg
.....#EEbBgb#####BbGBBgg
.....#EbbBBb#tTY###bBBgg
......#bGBBb#tttt##bBGGB
.....##bGbbb#YttT##bBGGB
...##TT#gbBB######bBBGBB
..#tTTee#gbBbbbbbbBBBbBB
.#tTEEeeE#bbBGGGBBBBbb#b
.#TEEETTTebbbbbbbbb##bBB
#TEEEeTEEeEBGbbGGGgbbBBg
#TeEEEEEee#BBgBBBBBbGBbg
.#EEEbBBb#BbBGbBBbBBGb##
..#BbGBG##BbgGbBBbBGb#tt
.#GBbBGGb#BBgBbBBbBGb#tT
.#GBGBGBB#BBgBbBBgBBGB##
#BgbGBBgB#BBggbbBGbBGGBB
#BgbGBBgB#BbgGb#BGbBBGGb
#BbbgBBgb#BbgGb#BGbBBBGb
#bbBbbbbb#GgBBb#bBbBBBbb
.########BBgBbb#bbbGBBbb
.......#GBgBBbbb#bbBGbbb
......#GBgBBbBGbb#bBGbb#
....##GBgBBbBGGBbbbbb##
...#GGBBBBBbBBBbb####
...###########...
`)

const leaves: Layer = [2, 6, `
...............................##
..............................#tT#
.............................#tTe#
.............................#Te#
..............................##
...............PPP
..............PRYRP
...............PRP
...................................#
..................................#t#
..................................#T#
...................................#
....
.......................Y
......................YY
............YY
....
....
....
....
.....PP
....PRYP
.....PP
`]

const golem = mirror(`
......................##
...................###ff
..................#WHFFC
...............##.#HFccA
.............##Ii#fFFcCA
...........##IIiidcCcCA#
..........#Iiiddd######d
.........#Iiidd##IIIIIII
.........#iid##IIIiiIiid
..........#i#IIiiiidiiid
.....###..##Iiiiiddiiid#
....#fFF##iIiiiidiiid##i
....#HFC#Iiidd#####ddiii
....#ffC#ddd#######ddiiI
...###fC#dd###HffF###diI
..#IIi##ddd####cffF##diI
.#IIiii#ddd#####CCC##dii
.#Iiiid#diidd######ddiii
#IIiiddd#diiiddddddiiddd
#Iiidd#I#ddiiiiiidddd###
#iiid#Ii##ddiiiddd##iiii
#ddd#Iiid####ddd##iIIiid
.###Iiiiddd####IiiIiiddd
.#Iiiiddd##IIIIiiiiidd##
.#iiidd##d#Iiiiidddd##fH
..####ddii#iiiiddd##fHWH
..#ii#dddi#dddddd#ffHWHf
..#d#Iiid##ddddd##ffHHff
...#Iiidd#d##ddd##FFHffF
..#IIiidd#iid##dd#cFFFFc
.#IIiiddd#iiidd##d##cFcc
.#Iiiiidd#diiddd##dd##cc
#IIiiiddd#ddd##ddd##dd##
#Iiddiddi#dd#ii##ddd##dd
#Iiid##dd###Iiiidd##dd##
#idd#ii##d#Iiiiiddd####d
#dd#iiiid##iiiiddddd###d
.##iddidd#diiddd##ddd###
..#id#ddd####dd####ddd##
...##.###.#Iiiidddddd###
.........#IIiiiidddddd#.
........#IIiiddddddddd#.
.......#IIiiid##dd###d#.
.......#iiddd#ii#d#ii##.
.......#dddd#ddd##ddd#..
........#############...
`)

const dragon = mirror(`
.....................###
............##......#XvV
............#G#....#XvvV
............#YG#..#XvvVV
....#........#YG##XvvV##
...#X#.......#YGG#vvV#vX
...#Xv#.......#YGG#v#XXv
..#Xvvv#.....##GGGg#XXvV
..#Xvvvv##..#vX#ggg#XvvV
..#Xv#vvvv##Vvvv#gggvvVV
.#XvV#K#vvvVvXvvv###vVVV
.#XvV#rK#vVvXvvvVVvvvV##
.#XvV#rK##VvvvVVvvVV##vv
#XvvV#rK#VvvVVVVV###vXXv
#XvvV#rK#Vvv####VVVvXvvV
#Xvv#rrK#Vvv##YYY#VVvvVV
#XvV#rKK#Vvv###GGY#VVvvV
#XvV#rKK#Vvvv###gg#VVvVV
#XvV#rK##VVvvVV###VVvV##
#XvV#rK#VVVVvvvVVVV##vXX
#XvV#rK#VVVVVVvvvV#XXvvv
#XvV#rK#V##VVVVVV#Xvv##v
#XvV#rK#V##VVVVVV#vvv##v
#XvV#rK#V#V##VVVV#vvvvvv
#XvV#rK#V#Vvv###VV######
#XvV#rK#VVVvXvvv##IW#KKK
#Xv#rrK#VvvXvvvVVV#W#rrr
#Xv#rrK#vvXXvvVVVV###RRR
#Xv#rrK#vXXvvVVV###vv###
#vV#rK#VvXvvVVV#YGG##vvv
#vV#K#VvXvvVVV#GgGGGG###
#vV##VVvXvvVV#GgGGGGGGGG
#vV#..#VVvvV#Ggggggggggg
#v#..#XvvvvV#GgGGGGGGGGG
##..#XvvvvVV#Ggggggggggg
....#XvvvVVV#gggGGGGGGGG
...#XvvVVVV#vv##gggggggg
...#XvvVVV#vvvV##gGGGGGG
...#vvvVVV#XvvvVV#gggggg
....#vvVVV#XvvvVVV#ggggg
.....#VVV#XXvvvVVV######
......###vvvVVV#VVV#..##
......#XvvvvVVV######...
.....#v##vv##vv##VVV#...
.....##WY##WY##WY###....
......############......
`)

const slimeBlink: Layer = [12, 23, `
FFFFFFF..........FFFFFFF
FFFFFFF..........FFFFFFF
FFFFFFF..........FFFFFFF
FFFFFFF..........FFFFFFF
##FFFFF..........FFFFF##
.######..........######.
FFFFFFF..........FFFFFFF
FFFFFFF..........FFFFFFF
`]

const leaf: Layer = [4, 11, `
...##
.##tT#
#tTTe#
#TeE#
.###
`]
const stone: Layer = [1, 9, `
.##
#Ii#
#id#
.##
`]
const glow: Layer = [19, 24, `
....WW
...WHHW
..WHHHHW
.WHHWWWHW
..WHHHHW
...WHHW
....WW
`]

const breath: Layer = [18, 27, `
...KGGGGK
..KGGYYGGK
.KGGYYYYGGK
.KGYYWWYYGK
KGYYWWWWYYGK
KGYYWWWWYYGK
.KGGYYYYGGK
..KGYYYGKK
..KKGYGGK
...KGGGK
...KGKK
....K
`]

const bosses: SpritePart[][] = [
  [
    { layers: [slime] },
    { className: 'lq-smile', layers: [smile] },
    { className: 'lq-blink', layers: [slimeBlink] },
    { className: 'lq-crown', layers: [crown] },
    { className: 'lq-glints', layers: [flecks] },
  ],
  [
    { layers: [guardian] },
    { className: 'lq-canopy', layers: [leaves] },
    { className: 'lq-leaf', layers: [leaf] },
    { className: 'lq-leaf lq-late', layers: [[39, 8, leaf[2]]] },
  ],
  [
    { layers: [golem] },
    { className: 'lq-core', layers: [glow] },
    { className: 'lq-stone', layers: [stone] },
    { className: 'lq-stone lq-late', layers: [[43, 8, stone[2]]] },
  ],
  [
    { layers: [dragon] },
    { className: 'lq-dragon-fire', layers: [breath] },
    { className: 'lq-dragon-spark', layers: [[20, 27, 'Y\nG']] },
    { className: 'lq-dragon-spark lq-late', layers: [[27, 27, 'YY\nGG']] },
  ],
]

export function BossSprite({ bossId, className }: { bossId: number; className?: string }) {
  return <Sprite size={48} colors={colors} parts={bosses[bossId] ?? bosses[0]} motion="boss" className={className} />
}
