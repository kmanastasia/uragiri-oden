import { useCallback, useMemo, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { NORMAL_NPCS, getNpc } from './npcs.js'
import NpcSprite from './NpcSprite.jsx'
import Dpad from './Dpad.jsx'
import PixelSprite from '../ui/PixelSprite.jsx'
import { heroSprite } from '../ui/sprites.js'
import { tileStyle } from '../ui/tiles.js'
import { useGameKeys } from '../ui/useKeys.js'
import { playStep } from '../game/sound.js'
import {
  TILEMAP,
  MAP_W,
  MAP_H,
  NPC_POSITIONS,
  PLAYER_START,
  isWalkableTile,
  inBounds,
} from './worldmap.js'

const DIRS = {
  up: { x: 0, y: -1 },
  down: { x: 0, y: 1 },
  left: { x: -1, y: 0 },
  right: { x: 1, y: 0 },
}

// 歩行探索マップ（見下ろし・グリッド離散移動・1画面完結・スクロールなし）。
// props契約は従来どおり: clearedIds / titles / fukurouUnlocked / onSelect(id) / onExit。
// active=false のとき（モーダル表示中など）はキー入力を無効化する。
export default function VillageMap({ clearedIds, fukurouUnlocked, titles, onSelect, onExit, active = true }) {
  const [player, setPlayer] = useState({ ...PLAYER_START, facing: 'down', step: 0 })

  // 出現中のNPC（フクロウは①〜④クリアで出現）
  const npcs = useMemo(() => {
    const list = NORMAL_NPCS.map((n) => ({ ...n, pos: NPC_POSITIONS[n.id] }))
    if (fukurouUnlocked) {
      const f = getNpc('fukurou')
      list.push({ ...f, pos: NPC_POSITIONS.fukurou })
    }
    return list
  }, [fukurouUnlocked])

  // NPC占有マス（歩行不可）
  const occupied = useMemo(() => {
    const s = new Set()
    npcs.forEach((n) => s.add(`${n.pos.x},${n.pos.y}`))
    return s
  }, [npcs])

  const walkable = useCallback(
    (x, y) => inBounds(x, y) && isWalkableTile(TILEMAP[y][x]) && !occupied.has(`${x},${y}`),
    [occupied],
  )

  const move = useCallback(
    (dir) => {
      const d = DIRS[dir]
      if (!d) return
      setPlayer((p) => {
        const nx = p.x + d.x
        const ny = p.y + d.y
        if (walkable(nx, ny)) {
          playStep()
          return { x: nx, y: ny, facing: dir, step: p.step + 1 }
        }
        return { ...p, facing: dir } // 壁等は向きだけ変えて足止め
      })
    },
    [walkable],
  )

  // 直交隣接するNPC（向いている方向を優先）
  const adjacentNpc = useMemo(() => {
    const adj = npcs.filter(
      (n) => Math.abs(n.pos.x - player.x) + Math.abs(n.pos.y - player.y) === 1,
    )
    if (adj.length === 0) return null
    const d = DIRS[player.facing]
    const faced = adj.find((n) => n.pos.x === player.x + d.x && n.pos.y === player.y + d.y)
    return faced || adj[0]
  }, [npcs, player])

  const interactRef = useRef(() => {})
  interactRef.current = () => {
    if (adjacentNpc) onSelect(adjacentNpc.id)
  }

  useGameKeys(
    {
      up: () => move('up'),
      down: () => move('down'),
      left: () => move('left'),
      right: () => move('right'),
      confirm: () => interactRef.current(),
      cancel: onExit,
    },
    active,
  )

  const interact = () => {
    if (adjacentNpc) onSelect(adjacentNpc.id)
  }
  const clearedCount = clearedIds.filter((id) => id !== 'fukurou').length
  const hero = heroSprite(player.facing, player.step)

  return (
    <div className="mx-auto flex min-h-screen max-w-md flex-col bg-nes-black">
      {/* HUD */}
      <div className="px-3 pt-3">
        <div className="pixel-frame flex items-center justify-between px-3 py-1.5">
          <button onClick={onExit} className="text-[11px] text-nes-gray">
            Ｘ:もどる
          </button>
          <span className="text-sm text-nes-yellow">きんこうの村</span>
          <span className="font-arcade text-[8px] text-nes-white">
            {clearedCount}/{NORMAL_NPCS.length}
          </span>
        </div>
        {titles.length > 0 && (
          <p className="mt-1 text-center text-[11px] text-nes-yellow">
            ★ {titles.join(' / ')}
          </p>
        )}
      </div>

      {/* マップ */}
      <div className="flex flex-1 items-center justify-center px-3 py-2">
        <div
          className="relative overflow-hidden border-4 border-nes-white"
          style={{ aspectRatio: `${MAP_W} / ${MAP_H}`, width: '100%', maxWidth: 340, maxHeight: '56vh' }}
        >
          {/* タイル層 */}
          <div
            className="grid h-full w-full"
            style={{
              gridTemplateColumns: `repeat(${MAP_W}, 1fr)`,
              gridTemplateRows: `repeat(${MAP_H}, 1fr)`,
            }}
          >
            {TILEMAP.flatMap((row, y) =>
              row.map((tile, x) => <div key={`${x},${y}`} style={tileStyle(tile)} />),
            )}
          </div>

          {/* NPC層 */}
          {npcs.map((n) => (
            <Overlay key={n.id} x={n.pos.x} y={n.pos.y}>
              <span
                className={[
                  'absolute -top-2 font-arcade text-[8px] leading-none',
                  clearedIds.includes(n.id)
                    ? 'text-nes-yellow'
                    : 'animate-pxblink text-nes-white',
                ].join(' ')}
                style={{ textShadow: '1px 1px 0 #0F0F0F' }}
              >
                {clearedIds.includes(n.id) ? '✓' : '!'}
              </span>
              <NpcSprite id={n.id} size={24} />
            </Overlay>
          ))}

          {/* プレイヤー層（マス間トゥイーン + 歩行フレーム） */}
          <PlayerOverlay x={player.x} y={player.y} sprite={hero} />
        </div>
      </div>

      {/* メッセージウィンドウ */}
      <div className="px-3">
        <div className="pixel-frame min-h-[3.2rem] px-3 py-2 text-sm leading-snug">
          {adjacentNpc ? (
            <>
              <span className="text-nes-yellow">{adjacentNpc.name}</span> がいる！
              <span className="ml-1 animate-pxblink text-nes-yellow">▶ Ｚではなす</span>
            </>
          ) : (
            <span className="text-nes-gray">じゅうじキーで あるく（!マークの村人に近づこう）</span>
          )}
        </div>
      </div>

      {/* コントローラー */}
      <div className="flex items-end justify-between gap-3 px-5 pb-5 pt-3">
        <Dpad onMove={move} />
        <button
          onClick={interact}
          className={[
            'pixel-btn h-14 w-14 rounded-full font-arcade text-sm',
            adjacentNpc ? 'bg-nes-crimson text-nes-white' : 'bg-nes-rust text-nes-white/50',
          ].join(' ')}
        >
          A
        </button>
      </div>
    </div>
  )
}

// グリッド座標(%)に配置するオーバーレイ。
function Overlay({ x, y, children }) {
  const size = { width: `${100 / MAP_W}%`, height: `${100 / MAP_H}%` }
  const pos = { left: `${(x * 100) / MAP_W}%`, top: `${(y * 100) / MAP_H}%` }
  return (
    <div className="absolute flex flex-col items-center justify-center" style={{ ...size, ...pos }}>
      {children}
    </div>
  )
}

// プレイヤーはマス間をトゥイーン移動（レトロ感を保つ短い linear）。
function PlayerOverlay({ x, y, sprite }) {
  const size = { width: `${100 / MAP_W}%`, height: `${100 / MAP_H}%` }
  const pos = { left: `${(x * 100) / MAP_W}%`, top: `${(y * 100) / MAP_H}%` }
  return (
    <motion.div
      className="absolute z-10 flex items-center justify-center"
      style={size}
      initial={pos}
      animate={pos}
      transition={{ duration: 0.12, ease: 'linear' }}
    >
      <PixelSprite name={sprite.name} flip={sprite.flip} size={26} />
    </motion.div>
  )
}
