import { useMemo } from 'react'
import { PALETTE, SPRITES } from './sprites.js'

// ドット絵描画の集約点。sprites.js の文字グリッドを SVG <rect> に展開する（外部画像不要）。
// 横方向の同色連続はまとめて1つの rect にする（DOMノード削減）。
export default function PixelSprite({ name, size = 32, flip = false, className = '', style = {} }) {
  const spr = SPRITES[name]
  const rects = useMemo(() => (spr ? buildRects(spr) : []), [spr])
  if (!spr) return null
  const h = spr.rows.length
  const w = spr.rows[0].length
  return (
    <svg
      viewBox={`0 0 ${w} ${h}`}
      width={size}
      height={size}
      shapeRendering="crispEdges"
      aria-hidden
      className={className}
      style={{ display: 'block', ...(flip ? { transform: 'scaleX(-1)' } : {}), ...style }}
    >
      {rects.map((r, i) => (
        <rect key={i} x={r.x} y={r.y} width={r.w} height={1.02} fill={r.c} />
      ))}
    </svg>
  )
}

function buildRects({ rows, pal }) {
  const out = []
  rows.forEach((row, y) => {
    let x = 0
    while (x < row.length) {
      const ch = row[x]
      if (ch === '.') {
        x += 1
        continue
      }
      let x2 = x
      while (x2 < row.length && row[x2] === ch) x2 += 1
      out.push({ x, y, w: x2 - x, c: (pal && pal[ch]) || PALETTE[ch] || '#FF00FF' })
      x = x2
    }
  })
  return out
}
