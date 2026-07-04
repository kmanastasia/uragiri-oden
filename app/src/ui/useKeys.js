import { useEffect, useRef, useState } from 'react'
import { playBlip, playConfirm } from '../game/sound.js'

// ゲーム風キー操作の共通フック。
// 十字キー/WASD = 移動、Z/Enter/Space = けってい(A)、X/Esc = キャンセル(B)。
// handlers: { up, down, left, right, confirm, cancel }（不要なものは省略可）
export function useGameKeys(handlers, enabled = true) {
  const ref = useRef(handlers)
  ref.current = handlers
  useEffect(() => {
    if (!enabled) return undefined
    const onKey = (e) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return
      const h = ref.current || {}
      const k = e.key.toLowerCase()
      let fn = null
      if (['arrowup', 'w'].includes(k)) fn = h.up
      else if (['arrowdown', 's'].includes(k)) fn = h.down
      else if (['arrowleft', 'a'].includes(k)) fn = h.left
      else if (['arrowright', 'd'].includes(k)) fn = h.right
      else if (['z', 'enter', ' '].includes(k)) fn = h.confirm
      else if (['x', 'escape'].includes(k)) fn = h.cancel
      if (fn) {
        e.preventDefault()
        fn(e)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [enabled])
}

// ▶カーソル式メニュー。移動でblip音、決定でconfirm音を鳴らす。
// axis: 'v'（上下）| 'h'（左右）| 'grid'（cols 指定で2次元）
export function useMenuCursor({
  length,
  onConfirm,
  onCancel,
  axis = 'v',
  cols = 1,
  enabled = true,
  initial = 0,
}) {
  const [index, setIndex] = useState(initial)
  const indexRef = useRef(index)
  indexRef.current = index

  const moveTo = (n) => {
    if (n !== indexRef.current) playBlip()
    setIndex(n)
  }
  const step = (d) => moveTo((indexRef.current + d + length) % length)
  const gridMove = (dx, dy) => {
    const i = indexRef.current
    const x = (i % cols) + dx
    const y = Math.floor(i / cols) + dy
    const rows = Math.ceil(length / cols)
    const nx = (x + cols) % cols
    const ny = (y + rows) % rows
    const n = Math.min(ny * cols + nx, length - 1)
    moveTo(n)
  }

  useGameKeys(
    {
      up: axis === 'v' ? () => step(-1) : axis === 'grid' ? () => gridMove(0, -1) : undefined,
      down: axis === 'v' ? () => step(1) : axis === 'grid' ? () => gridMove(0, 1) : undefined,
      left: axis === 'h' ? () => step(-1) : axis === 'grid' ? () => gridMove(-1, 0) : undefined,
      right: axis === 'h' ? () => step(1) : axis === 'grid' ? () => gridMove(1, 0) : undefined,
      confirm: onConfirm
        ? () => {
            playConfirm()
            onConfirm(indexRef.current)
          }
        : undefined,
      cancel: onCancel ? () => onCancel() : undefined,
    },
    enabled,
  )

  return [index, moveTo]
}
