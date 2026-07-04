import PixelSprite from '../ui/PixelSprite.jsx'
import { spriteKeyFor } from './assets.js'

// キャラ描画の集約点。id からドット絵スプライトを解決して描く。
// （旧絵文字プレースホルダーは廃止。emoji prop は互換のため受けるが未使用）
export default function NpcSprite({ id, emoji, size = 40, className = '', flip = false }) {
  return <PixelSprite name={spriteKeyFor(id)} size={size} flip={flip} className={className} />
}
