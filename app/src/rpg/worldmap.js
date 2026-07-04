// 歩行探索マップのデータ（product_strategy_walk.md §7-3）。
// タイル種別: 0=草地(歩ける) / 1=壁・建物(不可) / 2=水(不可) / 3=広場(歩ける・イベント地目印)
// 1画面完結・スクロールなし。幅11×縦16。

// prettier-ignore
export const TILEMAP = [
  [1,1,1,1,1,1,1,1,1,1,1],
  [1,0,0,0,0,0,0,0,0,0,1],
  [1,0,0,0,0,0,0,0,0,0,1],
  [1,0,0,0,0,0,0,0,0,0,1],
  [1,0,0,0,0,0,0,0,0,0,1],
  [1,0,0,0,3,3,3,0,0,0,1],
  [1,0,0,0,3,3,3,0,0,0,1],
  [1,0,0,0,3,3,3,0,0,0,1],
  [1,0,0,0,3,3,3,0,0,0,1],
  [1,0,0,0,0,0,0,0,0,0,1],
  [1,0,0,2,2,0,0,0,0,0,1],
  [1,0,0,2,2,0,0,0,0,0,1],
  [1,0,0,0,0,0,0,0,0,0,1],
  [1,0,0,0,0,0,0,0,0,0,1],
  [1,0,0,0,0,0,0,0,0,0,1],
  [1,1,1,1,1,1,1,1,1,1,1],
]

export const MAP_W = TILEMAP[0].length // 11
export const MAP_H = TILEMAP.length // 16

// NPCのグリッド座標（npcs.js の id と一致）。従来の%配置をグリッドへ移植。
export const NPC_POSITIONS = {
  ganzou: { x: 2, y: 2 },
  rina: { x: 8, y: 3 },
  shizu: { x: 2, y: 12 },
  taro: { x: 8, y: 12 },
  fukurou: { x: 5, y: 1 }, // ①〜④クリアで出現（未出現時は通常の草地）
}

export const PLAYER_START = { x: 5, y: 13 }

// タイル単体の歩行可否（NPC占有は VillageMap 側で別途判定）。
export function isWalkableTile(tile) {
  return tile === 0 || tile === 3
}

// 範囲内かつ歩けるタイルか。
export function inBounds(x, y) {
  return x >= 0 && x < MAP_W && y >= 0 && y < MAP_H
}
