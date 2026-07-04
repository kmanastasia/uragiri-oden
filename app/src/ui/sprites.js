// ドット絵スプライトデータ（16x16 / 8x8）。外部画像を使わず、文字グリッド→SVGで描画する。
// '.' = 透明。文字→色は PALETTE（NES風パレット）。描画は PixelSprite.jsx に集約。
// ※行は必ず幅ぴったりの文字数で書くこと（scratchpad/pixel_design.py でプレビュー検証済み）。

export const PALETTE = {
  k: '#0F0F0F', // outline black
  w: '#FCFCFC', // white
  s: '#FCA044', // skin
  r: '#D82800', // red
  R: '#F83800', // bright red
  B: '#0058F8', // blue
  b: '#3CBCFC', // light blue
  G: '#00A800', // green
  g: '#58D854', // light green
  D: '#006800', // dark green
  O: '#E45C10', // orange (trunk)
  o: '#C84C0C', // dirt orange
  A: '#A83000', // dark orange
  H: '#7C3C00', // brown
  Y: '#F8B800', // yellow / gold
  y: '#F8B800', // yellow (alias)
  P: '#8058F8', // purple
  E: '#BCBCBC', // light gray
  e: '#7C7C7C', // gray
  C: '#58D854', // slime body (variant で差し替え)
}

const HERO_DOWN = [
  '................',
  '.....kkkkkk.....',
  '....krrrrrrk....',
  '...krrrrrrrrk...',
  '...krrrrrrrrk...',
  '..kkkkkkkkkkkk..',
  '..kssssssssssk..',
  '..kssksssskssk..',
  '..kssssssssssk..',
  '...krrrrrrrrk...',
  '..kskrrrrrrksk..',
  '..kskryyyyrksk..',
  '...kbbbbbbbbk...',
  '...kbbbkkbbbk...',
  '...kkkk..kkkk...',
  '................',
]
const HERO_DOWN2 = HERO_DOWN.slice(0, 13).concat([
  '..kbbbk..kbbbk..',
  '..kkkk....kkkk..',
  '................',
])
const HERO_UP = HERO_DOWN.slice(0, 6).concat([
  '..krrrrrrrrrrk..',
  '..krrrrrrrrrrk..',
  '..krrrrrrrrrrk..',
], HERO_DOWN.slice(9))
const HERO_SIDE = [
  '................',
  '.....kkkkkk.....',
  '....krrrrrrk....',
  '...krrrrrrrrk...',
  '...krrrrrrrrk...',
  '..kkkkkkkkkkkk..',
  '..kssssssssssk..',
  '..kskssssssssk..',
  '..kssssssssssk..',
  '...krrrrrrrrk...',
  '...krrsrrrrrk...',
  '...krrsrrrrrk...',
  '...kbbbbbbbbk...',
  '....kbbbbbk.....',
  '....kkkkkkk.....',
  '................',
]
const HERO_SIDE2 = HERO_SIDE.slice(0, 13).concat([
  '...kbbkkbbbk....',
  '..kkkk..kkkk....',
  '................',
])

const GANZOU = [
  '...kkk....kkk...',
  '..kHHk....kHHk..',
  '..kHHkkkkkkHHk..',
  '..kHHHHHHHHHHk..',
  '..kHkHHHHHHkHk..',
  '..kHHHssssHHHk..',
  '..kHHsskkssHHk..',
  '..kHHHssssHHHk..',
  '...kHHHHHHHHk...',
  '..kHHeeeeeeHHk..',
  '..kHHeeeeeeHHk..',
  '..kHHeeeeeeHHk..',
  '...kHHHHHHHHk...',
  '...kHHk..kHHk...',
  '...kkkk..kkkk...',
  '................',
]

const RINA = [
  '................',
  '....kkkkkkkk....',
  '...krrrrrrrrk...',
  '..krrrrrrrrrrk..',
  '..krssssssssrk..',
  '..krskssssksrk..',
  '..krssssssssrk..',
  '...kssssssssk...',
  '...kggggggggk...',
  '..ksggggggggsk..',
  '..ksgggYYgggsk..',
  '...kggggggggk...',
  '...kggggggggk...',
  '....kggggggk....',
  '....kkk..kkk....',
  '................',
]

const SHIZU = [
  '................',
  '.....kkkkkk.....',
  '....kPPPPPPk....',
  '...kPPPPPPPPk...',
  '..kPPssssssPPk..',
  '..kPPskssksPPk..',
  '..kPPssssssPPk..',
  '...kPPPPPPPPk...',
  '...kPPPPPPPPk...',
  '..kPPPPPPPPPPk..',
  '..kPPPbwbbPPPk..',
  '..kPPPbbbbPPPk..',
  '..kPPPPPPPPPPk..',
  '..kPPPPPPPPPPk..',
  '..kkkkkkkkkkkk..',
  '................',
]

const TARO = [
  '.kk.........kk..',
  '.kYk.......kYk..',
  '..kYk.....kYk...',
  '...kYkkkkkYk....',
  '...krrrrrrrrk...',
  '..kssssssssssk..',
  '..kssksssskssk..',
  '..kssssssssssk..',
  '...krryyrryyk...',
  '..ksrryyrryysk..',
  '..ksyyrryyrrsk..',
  '...kyyrryyrrk...',
  '...krrrrrrrrk...',
  '...krrk..krrk...',
  '...kkkk..kkkk...',
  '................',
]

const FUKUROU = [
  '.kk..........kk.',
  '.kHk........kHk.',
  '.kHHkkkkkkkkHHk.',
  '.kHHHHHHHHHHHHk.',
  '.kHwwwHHHHwwwHk.',
  '.kHwkwHHHHwkwHk.',
  '.kHwwwHYYHwwwHk.',
  '.kHHHHHYYHHHHHk.',
  '.kHHssssssssHHk.',
  '.kHHssssssssHHk.',
  '.kHHssssssssHHk.',
  '.kHHHssssssHHHk.',
  '..kHHHHHHHHHHk..',
  '...kHHHHHHHHk...',
  '....kYYk.kYYk...',
  '................',
]

const SLIME = [
  '................',
  '................',
  '......kkkk......',
  '....kkCCCCkk....',
  '...kCwwCCCCCk...',
  '..kCwwCCCCCCCCk.',
  '..kCCkCCCCkCCk..',
  '..kCCCCkkCCCCk..',
  '..kCCCCCCCCCCk..',
  '..kCCCCCCCCCCk..',
  '.kCCCCCCCCCCCCk.',
  '.kCCCCCCCCCCCCk.',
  '..kCCCCCCCCCCk..',
  '...kkkkkkkkkk...',
  '................',
  '................',
]

const ODEN = [
  '......kHHk......',
  '......kHHk......',
  '.....kkkkkk.....',
  '....kEEEEEEk....',
  '...kEEEEEEEEk...',
  '..kEEEEEEEEEEk..',
  '..kkkkkkkkkkkk..',
  '......kHHk......',
  '....kkkkkkkk....',
  '...kwwwwwwwwk...',
  '...kwwYYYwwwk...',
  '...kwwwwwwwwk...',
  '....kkkkkkkk....',
  '......kHHk......',
  '......kHHk......',
  '................',
]

const CROWN = [
  '........',
  'Y..YY..Y',
  'Y.YYYY.Y',
  'YYYYYYYY',
  'YYYYYYYY',
  '.YYYYYY.',
  '.YYYYYY.',
  '........',
]

const COIN = [
  '..kkkk..',
  '.kYYYYk.',
  'kYwYYYYk',
  'kYwYYYYk',
  'kYwYYYYk',
  'kYYYYYYk',
  '.kYYYYk.',
  '..kkkk..',
]

// name → { rows, pal? }。pal は PALETTE の部分上書き（色替えバリアント用）。
export const SPRITES = {
  hero_down: { rows: HERO_DOWN },
  hero_down2: { rows: HERO_DOWN2 },
  hero_up: { rows: HERO_UP },
  hero_up2: { rows: HERO_UP.slice(0, 13).concat(HERO_DOWN2.slice(13)) },
  hero_side: { rows: HERO_SIDE },
  hero_side2: { rows: HERO_SIDE2 },
  ganzou: { rows: GANZOU },
  rina: { rows: RINA },
  shizu: { rows: SHIZU },
  taro: { rows: TARO },
  fukurou: { rows: FUKUROU },
  slime: { rows: SLIME },
  slime_red: { rows: SLIME, pal: { C: '#F83800' } },
  slime_blue: { rows: SLIME, pal: { C: '#3CBCFC' } },
  oden: { rows: ODEN },
  crown: { rows: CROWN },
  coin: { rows: COIN },
}

// プレイヤーの向き・歩行フレーム → スプライト名と左右反転。
export function heroSprite(facing, step = 0) {
  const f = step % 2 === 1 ? '2' : ''
  if (facing === 'up') return { name: `hero_up${f}`, flip: false }
  if (facing === 'left') return { name: `hero_side${f}`, flip: false }
  if (facing === 'right') return { name: `hero_side${f}`, flip: true }
  return { name: `hero_down${f}`, flip: false }
}
