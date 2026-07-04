// アセット索引。ドット絵の実データは ../ui/sprites.js、描画は ../ui/PixelSprite.jsx。
// npc id / bot id → スプライトキーの解決だけをここで持つ。
import { SPRITES } from '../ui/sprites.js'

// 初心者モードの基本bot → 色違いスライム
const BOT_SPRITES = {
  AlwaysDefect: 'slime_red',
  TitForTat: 'slime',
  GrimTrigger: 'slime_blue',
}

// id からスプライトキーを解決（村人NPCは同名キー、botはスライム系にフォールバック）
export function spriteKeyFor(id) {
  if (id === 'player') return 'hero_down'
  if (SPRITES[id]) return id
  return BOT_SPRITES[id] || 'slime'
}
