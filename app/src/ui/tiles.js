// マップタイル（16x16 ドット絵）。文字グリッド→SVG data-URI を生成して
// CSS background-image として使う（1タイル種別につき1回だけ生成・キャッシュ）。
// タイル種別: 0=草地 / 1=樹木壁 / 2=水 / 3=広場（worldmap.js と対応）
import { PALETTE } from './sprites.js'

const TILE_ROWS = {
  grass: [
    'GGgGGGGGGGgGGGGG',
    'GGgGGGGgGGgGGGGG',
    'GGGGGGGgGGGGGGgG',
    'GGGGGGGGGGGGGGgG',
    'GDGGGGGGGGGGGGGG',
    'GDGGGGGGGGDGGGGG',
    'GGGGGgGGGGDGGGGG',
    'GGGGGgGGGGGGGGGG',
    'GGGGGGGGGGGGgGGG',
    'GGgGGGGGGGGGgGGG',
    'GGgGGGGDGGGGGGGG',
    'GGGGGGGDGGGGGGGG',
    'GGGGGGGGGGGGGGGG',
    'GGGGgGGGGGGGDGGG',
    'GGGGgGGGGGGGDGGG',
    'GGGGGGGGGGGGGGGG',
  ],
  tree: [
    'kGgGGkkGGgGkkGGk',
    'GgGGGGkGGGGGkGGg',
    'GGgGGGGGgGGGGGGG',
    'kGGGGgGGGGGGgGGk',
    'kkGGGGGGkGGGGGkk',
    'kGGgGGkkkkGGgGGk',
    'kkGGkkkkkkkkGGkk',
    'kkkkkkkkkkkkkkkk',
    'kkkkkOAOOOAkkkkk',
    'kkkkkOAOOOAkkkkk',
    'kkkkkOOAOOOkkkkk',
    'kkkkkOAOOAOkkkkk',
    'kkkkkOAOOOAkkkkk',
    'kkkkkOOOAOOkkkkk',
    'kkkkkOAOOOAkkkkk',
    'kkkkkOAOOOAkkkkk',
  ],
  water: [
    'BBBBBBBBBBBBBBBB',
    'BBbbBBBBBBBBbbBB',
    'BbBBbBBBBBBbBBbB',
    'BBBBBBBBBBBBBBBB',
    'BBBBBBBBBBBBBBBB',
    'BBBBBBbbBBBBBBBB',
    'BBBBBbBBbBBBBBBB',
    'BBBBBBBBBBBBBBBB',
    'BBBBBBBBBBBBBBBB',
    'BbbBBBBBBBBbbBBB',
    'bBBbBBBBBBbBBbBB',
    'BBBBBBBBBBBBBBBB',
    'BBBBBBBBBBBBBBBB',
    'BBBBBBBbbBBBBBBB',
    'BBBBBBbBBbBBBBBB',
    'BBBBBBBBBBBBBBBB',
  ],
  plaza: [
    'oooooooooooooooo',
    'ooAoooooooooAooo',
    'oooooooOooooooOo',
    'oooooooooooooooo',
    'ooooAooooooooooo',
    'oOoooooooAoooooo',
    'oooooooooooooooo',
    'ooooooOooooooooo',
    'oooooooooooAoooo',
    'oAoooooooooooooo',
    'ooooooooOooooooo',
    'ooooOooooooooooo',
    'oooooooooooooAoo',
    'oooAoooooooooooo',
    'ooooooooooOooooo',
    'oooooooooooooooo',
  ],
}

const TILE_NAME = { 0: 'grass', 1: 'tree', 2: 'water', 3: 'plaza' }
const cache = {}

export function tileBg(name) {
  if (!cache[name]) {
    const rows = TILE_ROWS[name]
    let rects = ''
    rows.forEach((row, y) => {
      let x = 0
      while (x < row.length) {
        const ch = row[x]
        let x2 = x
        while (x2 < row.length && row[x2] === ch) x2 += 1
        rects += `<rect x="${x}" y="${y}" width="${x2 - x}" height="1.02" fill="${PALETTE[ch]}"/>`
        x = x2
      }
    })
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" shape-rendering="crispEdges">${rects}</svg>`
    cache[name] = `url("data:image/svg+xml,${encodeURIComponent(svg)}")`
  }
  return cache[name]
}

// worldmap.js のタイル番号 → style オブジェクト
export function tileStyle(tile) {
  return {
    backgroundImage: tileBg(TILE_NAME[tile] || 'grass'),
    backgroundSize: '100% 100%',
    imageRendering: 'pixelated',
  }
}
