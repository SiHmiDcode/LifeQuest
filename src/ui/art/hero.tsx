import type { Appearance } from '../../shared/types'
import { common, tint, Sprite, type Layer, type SpritePart } from './pixels'

const cape: Layer = [2, 22, `
..............########
.............#AAAAAAAc#
............#AAAceeeec#
..........##AAceeEEeeec#
.........#AceeEEEEEeeec#
........#ceEEEeeeEEeeec#
.......#ceEEeAAeeEeeAAc#
......#ceEEeAAeeeeeAAAc#
.....#ceEeeAAeeAeeeAAAc#
....#ceEeeAAeAAceeeAAAc#
...#ceEeeAAeAAcceeeAAAc#
..#ceeeAAeeAAccAeeeAAAc#
.#ceeeAAeeAcccAeeeAAAAcc#
#ceeeAAeeAccccAeeAAAAAcc#
#eeAAeeeAccccccAAAAAcccc#
#cAAeeAcccc###cccccc###c#
.#cccAc####...######...#
..#####
`]

const body: Layer = [11, 23, `
......#################
.....#ceeeeeeeeeeeeeAAc#
....#cAAAceeeAAAeEEEeAA#
...#ciiiidCCCEeeeeeCCeAc#
..#ciIIIidcBBCCeeECCBbcA#
..#diIiidcceBBCceCCBBbcA#
..#AAAceceeeeBbCCCBbEeAc#
.#ceeeeA#cAeeeBYYYbeEeA##
.#ceeeAc#cAAeeeYGYeeeA#dd#
.#ciiiid#ccAAAeeGeeeAc#ii#
.#dIIiid#bbbbBBBBBBBbb#dd#
.#GggGg#bBGbBBBYGGYBBb####
.#bbBBB#bBBbbbBYggYbbb#
.#btTST#A##ccAAeeeAAAc#
..#btt#cAAAccAAeeAAccA#
...###cccAAAccAeeAccAAc#
.....#ccccc##cccccc#####
.....#ddddd######ddddd#
....#bbBBbb#....#bbBBbb#
....#BBBBbb#....#BBBBbb#
....#bGGgbb#....#bGGgbb#
....#bbBBBBb#...#bbBBBBb#
....#bbbbbBb#...#bbbbbBb#
....#########...#########
`]

const face: Layer = [10, 11, `
.....##################
....#tttttttttttttttttt#
...#tttTTTTTTTTTTTTTTTT#
..#ttTTTTTSSSSSSSSSSSSS#
..#ttTTSSSSSSSSSSSSSSSSS#
..#ttTSSSSSSSSSSSSSSSSSS#
.###tTSSSS###SSSSSSS###SS#
#TSTtTSSSS#WW#SSSSSS#WW#S#
#STttTSSSS#WW#SSSSSS#WW#S#
#TtttTSSSS####SSSSSS####S#
.#tttTSSSS#bb#SSSSSS#bb#S#
..###TTSSSS##SSSSSSSS##SS#
.....#TTTOOOSSSSSSS#SSOO#
......#tTTSSSSS####SSSS#
.......##tTTTTTTSSSSS##
.........############
`]

const fringe: Layer = [8, 3, `
.........###....####
.......##HHH####HHHH##.###
.....##HHQQQQHHQQQQQQ##HQ#
....#HQQQQQQQQQQQQQQQQQQQ#
...#HQQqqqQQQQQQQQQQQQQQH#
..#HQQqqQQQQQQQQQQQQQQQQQH#
..#HQqqQQQQQQQQHQQQQQqqQQQ#
.#HQqqQQQQQQQQHHQQQQQQqqQQH#
.#QQQQQQQQQQQQHHHQQQQQQQQQH#
.#QQQQQQQQQQQHHHHHQQQQQQQQH#
.#HQQQQQQHQQHHh#HHHQQHQQQHh#
.#HQHQQQHHHHhh#.#HHHHh#HHHh#
.#HHHQQQHHhh##...#HHh#.#Hh#
.#hHHQQHHh##......#h#...##
..#hHHQHh#.........#
...#hHHHh#
....#hHHh#
....#hhh#
.....#h#
......#
`]

const wavy: Layer = [6, 4, `
......#####.............###
....##HQQQH##.........##HQ#
...#HQQqQQQQH#.......#HQQQ#
####HQQQQQQQQH#.....#HQQQh##
#HHQQQQQQQQQQH#....#HQQQQQQQ##
.#HQQQQQQQQQQH#....#HHQQQQQQQH#
..#HQQQQQQQQHh#.....#HHHQQQQHh#
.#HQQQQQQQQHh#.......#hHHHHHh#
#HQQqQQQQQHh#.........######h#
#HQQQQQQQHh#...............##
#HQHQQQQHh#
.#HHHQQHh#
..#hHHHh#
.#HHHHh#
#HQQHHh#
#HHHHh#
.##Hhh#
..#hhh#
..#hh#
...##
`]

const longHair: Layer = [7, 9, `
...########...........#####
..#HQQQQQHh#.........#HQQQH#
.#HQQQQQQHh#.........#HQQQH#
.#HQQQQQQHh#.........#HQQQH#
.#HQQQQQQHh#.........#HQQQH#
.#HQQQQQQHh#.........#HQQQH#
.#HQQQQQQHh#.........#HQQQH#
.#HQQQQQQHh#.........#HQQQH#
.#HQQQQQQHh#.........#HQQQH#
.#HQQQQQQHh#.........#HQQQH#
.#HQQQQQQHh#.........#HQQQH#
.#HQQQQQQHh#.........#HQQQH#
.#HQQQQQQHh#.........#HQQQH#
.#HQQQQQHhh#.........#hHQQH#
#HQQQQQHh##...........#hHHHh#
#HHQQQHh#..............#HHHh#
.#HHQHHh#...............#HHh#
.#hHHHh#.................#h#
..#hhh#...................#
...###
`]

const spiky: Layer = [5, 0, `
............##.......#
............#Q##....#Q#
......##....#QQQ##.#QQ#..##
......#Q###.#QQQQQ#QQQ###Q#..##
......#QqQQ#QQQQQQQQQQQQQQ###Q#
..###.#QQQQQQQQQQQQQQQQQQQQQQH#
..#HQ#HQQQQQQQQQQQQQQQQQQQQQH#
...#HQQQQQQQQQQQQQQQQQQQQQQQH#
....#HQQQQQQQQQQQQQQQQQQQQQQQH#
#####HQQQQQQQQQQQQQQQQQQQQQQQH#
.#HQQQQQQQQQQH#############HH#
..#HQQQQQQQHh#.............##
...#HQQQQQHh#
..#HHHQQQQHh#
.#HQQQQQQHh#
#HHHHHHHHh#
.#########
`]

const quiver: Layer = [2, 9, `
........###
...###..#Y#
...#G#..#YG#
...#YG#.#gG#
...#YG#.#gG#
....#gG#.###
.###.##b#.#b#
.#YG#.#b#.#B#
.#YGG##B#.#B#
..#ggG#B#.#B#
...###B##.#B#
......#B##B#
......#bbbb##
.......#GGGGG#
.......#bbbbb#
........#BBb#
`]

const eyelids: Layer = [20, 17, `
SSSS......SSSS
SSSS......SSSS
SSSS......SSSS
SSSS......SSSS
####......####
SSSS......SSSS
`]

// The knot stays fixed while a wave travels down the scarf.
const scarfTail: Layer = [1, 23, `
..#######
.#rrrrrrr###
#rRRRRRRRrrr######
#RRRrrrrRRRRRRrrrR
#rrr####rrrRRRrRRR
.###....####rrrRRr
............##rrrR
`]

const scarfLift: Layer = [1, 19, `
...###
..#Rr#
..#Rrr#
.#RRRRr##
.#rRRRRRr###
#rr##RRRRRRr####
##...##rrrrRRRRr##
.......####rrRRRRR
...........##rrRRR
.............##rRr
`]

const scarfCurl: Layer = [1, 21, `
.......####
....###RRRr##
..##RRRRRRRRr#
.#RRRRrrrrRRRr#
#RRrrr####rrRRr###
#rr##.....#rRRRRRR
###........#rrRRRR
............##rrRr
`]

const scarfDrop: Layer = [1, 24, `
.........#####
......###RRRRr####
.....#RRRRRRRRRRRR
...##RRRrrrrrrRRRR
.##RRRrr######rrRr
#RRRrr##......####
#rr###
###
`]

const scarf: Layer = [10, 24, `
.........###
.......##rRR####
......#rRRRRRRRR#######
.....#RRRRRRRRRRRRRRRRRR#
....#rrRrrrrrRRRRRRRRRRRr#
...##rrrRRRRrrrrrrrrrrrrr#
..#RRrr#rrrRRRRRRRRRRRrr#
.#Rrrr#.#rrrrrrrrrrrrrr#
#Rrr##...##############
#rr#
.##
`]

const hood: Layer = [5, 1, `
.............#########
..........###EEEEEEEEE###
........##EEEEeeeeeeeeeee##
......##EEEeeeeeeeeeeeeeeee##
.....#EEEeeeeeeeeeeeeeeeeeeeA#
....#EEeeeeeee############eeeA#
...#EEeeeee###............##eA#
..#Eeeeee##.................#eA#
.#Eeeeee#...................#eA#
.#Eeeee#.....................#eA#
#EeeeeA#.....................#eA#
#EeeeAA#.....................#eA#
#EeeeAc#......................#AA#
#eeAAAc#......................#AA#
#eeAAAc#......................#AA#
#eAAAcc#......................#AA#
#eAAAcc#......................#AA#
#eAAAcc#......................#AA#
#AAAccc#......................#Ac#
#AAAccc#......................#Ac#
.#AAAccc#.....................#Ac#
..#AAAccc#....................#Ac#
...#AAAAAc###..............###Ac#
....##AAAAAcc####.......###AAcc#
......#AAAAAccccc######ccAAc#
.......##AAAAAAAAAcccccccc##
.........####AAAAAAAAAA###
.............##########
`]

const hat: Layer = [3, 0, `
............###########
.........###EEEEEEEEEEE##
.......##EEeeeeeeeeeeeeee##
......#EeAAAAAeeeeEEeeeeeee#
.....#eAA####Aeeeeeeeeeeeeee#
.....#Ac#..#AAeeeeeeeeeeeeeeA#
......##..#AAeeeeeeeeeeeeeeeeA#
.........#AAeeeeeeeeeeeeeeeeeeA#
........#AAeeebbbbbbbbbbbbbbbbA#
.......#AbbbbbBBBYGGYBBBBBBBBBBb#
......#bBBBBBBBBBYggYbbbbbbbbbbb#
...###ebbbbbbbbbbbbbbeeeeeEEEEEEE###
.##eeeeeeeeeeeeeeeeEEEEEEEEEEEEEEeee##
#EEEEEEEEEEEEEEEEEEEEeeeeeeeeeAAAAAccc#
#AAAAAAeeeeeeeeeAAAAAAAcccccccccccc###
.######AAAAAAAAAccccccc############
.......################
`]

const weapons: Record<string, Layer> = {
  Bow: [34, 17, `
..###
..#GG##
..##YGG##
..#b#YYGG#
..#b###YGg#
..#b#..#YGg#
..#b#..#bYGg#
..#b#...#bYg#
..#b#...#bBGg#
..#b#....#bGg#
..#b#....#bBG#
..#b#....#bBB#
..#b#....#bBB#
..#b#....#bbb#
..#b#....#BBB#
..#b#....#bbb#
..#b#....#BBB#
..#b#....#bbb#
..#b#....#bGg#
..#b#....#bGg#
..#b#...#bYGg#
..#b#...#YGg#
..#b#..#YGg#
..#b#.#YGg#
..#b##YGg#
..##YGgg#
..#Ggg##
..####
`],
  Sword: [34, 13, `
..........###
.........#WI#
........#WII#
........#WIi#
.......#WIIi#
.......#WIid#
......#WIIi#
......#WIid#
.....#WIIi#
.....#WIid#
....#WIIi#
....#WIid#
...#WIIi#
...#WIid#
..#WIIi#
..#WIid#
###IIi#
#Y#Iid#
#YGGg#
.#GYYG####
..#YGGGYY#
..#bB##GG#
.#bB#..###
.#bB#
#bB#
#YG#
#Gg#
###
`],
  Staff: [34, 9, `
.....#####
....#YGGGG#
...#YG####G#
..#YG#IWWI#
..#Y#IWEEe#.#
..#Y#IEeeA##G#
..#Gg#eAA##YG#
..#bGg####GYg#
...#bGGGGGgg#
....#bBYGbb#
.....#Gg##
....#Bbg#
....#Bb#
....#Bb#
....#Bb#
....#Bb#
....#Bb#
....#Bb#
....#Bb#
....#Bb#
....#Bb#
....#Bb#
....#YG#
....#Gg#
....#Bb#
....#Bb#
....#Bb#
....#Bb#
...#Bb#
...#Bb#
...#Bb#
...#Bb#
...#Bb#
...#Bb#
...#Gg#
...###
`],
  Daggers: [34, 20, `
............##
...........#W#
..........#WI#
.........#WIi#
........#WIid#
.......#WIid#
......#WIid#
.....#WIid#
....#WIid#
..##WIid#
..#YGid#
..#GYG#
...#GYG#
...#b#GG#
..#bB####
.#bB#
#bB#
#GG#
###
`],
}

const fist: Layer = [33, 32, `
.#####
#bTSSS#
#bTSSS#
#bbTTT#
.#bbb#
..###
`]

const classDetails: Record<string, Layer> = {
  Ranger: [17, 32, `
.c#BBb#
#BBb#..#B#
#b#....#b#
`],
  Warrior: [11, 26, `
....####
..##IIII##..........####
.#IWWIIIii#........#IIIi#
#IWIIIIiii#.......#IIIIIi#
#IIiiiddd#........#iiiidd#
#iiiidd##..........######
.######
`],
  Mage: [17, 37, `
.#GAAcccAAeGAAcAG#
.#GAAcccAAeGAAcAG#
#GAAcccAAeeGAAAccG#
#GAcccAAeeeGAAAccG#
#GAcccAAeeeGAAAccG#
#GgggggggggGGggggG#
.#################
`],
  Rogue: [19, 28, `
..bb.......bb
...bb.....bb
....bb...bb
.....bb.bb
......GgG
.....bb.bb
....bb...bb
`],
}

const ranks: [number, Layer][] = [
  [5, [6, 33, `
......G#
.....G#
....G#
...G#
..G#
.G#
GG
`]],
  [10, [13, 29, `
..#####
.#IWIII#
#IWIIii#
#IIiid#
#iidd#
.####
`]],
  [20, [13, 29, `
..#####
.#WYYGG#
#WYGGGg#
#YGGgg#
#Gggg#
.####
`]],
  [35, [22, 28, `
...###
..#YWG#
.#YWIiG#
..#Gid#
...#G#
`]],
  [50, [0, 0, `
....W..................................Y
...WYW................................YWY
....W..................................Y
............................................
..Y.........................................
...........................................W
..........................................WYW
...........................................W
`]],
]

type HeroProps = { appearance: Appearance; level: number; className?: string }

export function HeroSprite({ appearance, level, className }: HeroProps) {
  const { hairColor, skin, outfit, hair, heroClass, weapon, accessory } = appearance
  const ink = common['#']
  const colors = {
    ...common,
    Q: hairColor,
    q: tint(hairColor, '#ffe4a4', 0.36),
    H: tint(hairColor, ink, 0.4),
    h: tint(hairColor, ink, 0.7),
    S: skin,
    T: tint(skin, '#963927', 0.27),
    t: tint(skin, '#5d2c41', 0.5),
    O: tint(skin, '#fa5846', 0.44),
    e: outfit,
    E: tint(outfit, '#eaff94', 0.42),
    C: tint(outfit, '#ffe998', 0.63),
    A: tint(outfit, ink, 0.4),
    c: tint(outfit, ink, 0.7),
  }

  const base: Layer[] = []
  if (weapon === 'Bow') base.push(quiver)
  if (hair === 'Long') base.push(longHair)
  if (hair === 'Wavy') base.push(wavy)
  if (hair === 'Spiky') base.push(spiky)
  base.push(body, face)
  const cloak = [cape]
  const details: Layer[] = []
  const parts: SpritePart[] = [
    { className: 'lq-cape', layers: cloak },
    { layers: base },
    { className: 'lq-blink', layers: [eyelids] },
    { className: 'lq-fringe', layers: [fringe] },
  ]
  if (classDetails[heroClass]) details.push(classDetails[heroClass])
  if (accessory === 'Scarf') {
    parts.push(
      { className: 'lq-frame-a', layers: [scarfTail] },
      { className: 'lq-frame-b', layers: [scarfCurl] },
      { className: 'lq-frame-c', layers: [scarfLift] },
      { className: 'lq-frame-d', layers: [scarfDrop] },
    )
    details.push(scarf)
  }
  if (accessory === 'Hat') details.push(hat)
  if (accessory === 'Hood') details.push(hood)
  parts.push({ layers: details })
  if (weapons[weapon]) parts.push({ className: 'lq-weapon', layers: [weapons[weapon]] })
  const armor = [fist]
  for (const [minimum, detail] of ranks) {
    if (level < minimum) break
    if (minimum === 5) cloak.push(detail)
    else if (minimum === 50) parts.push({ className: 'lq-aura', layers: [detail] })
    else armor.push(detail)
  }
  parts.push({ layers: armor })
  return <Sprite size={48} parts={parts} colors={colors} className={className} motion="hero" />
}
