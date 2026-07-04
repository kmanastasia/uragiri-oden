import { useState } from 'react'
import PixelSprite from '../ui/PixelSprite.jsx'
import { useMenuCursor } from '../ui/useKeys.js'
import { spriteKeyFor } from '../rpg/assets.js'
import { PRESET_LIST } from '../game/presets.js'
import { BOT_LIST, VILLAGER_BOTS } from '../game/bots.js'
import { loadProgress } from '../rpg/progress.js'
import { unlockAudio, playConfirm, playCancel } from '../game/sound.js'

// S1: 対戦セットアップ。DQ風メニューで「ステージ」と「あいて」を選んで出撃。
// ↑↓でカーソル移動 / Z・タップでけってい / Xでもどる。
export default function SetupScreen({ onStart, onExit }) {
  const [presetId, setPresetId] = useState('prisoners')
  const [botId, setBotId] = useState('AlwaysDefect')

  // 上級モードでクリアした村人botを解放
  const cleared = loadProgress().cleared
  const unlockedBots = VILLAGER_BOTS.filter((b) => cleared.includes(b.sourceNpc))
  const bots = [...BOT_LIST, ...unlockedBots]

  // カーソルは「ステージ→あいて→出撃」を1本のリストとして上下移動する
  const rows = [
    ...PRESET_LIST.map((p) => ({ kind: 'preset', item: p })),
    ...bots.map((b) => ({ kind: 'bot', item: b })),
    { kind: 'start' },
  ]

  const start = () => {
    unlockAudio()
    onStart(presetId, botId)
  }

  const pick = (i) => {
    const row = rows[i]
    if (row.kind === 'preset') setPresetId(row.item.id)
    else if (row.kind === 'bot') setBotId(row.item.id)
    else start()
  }

  const [cursor, setCursor] = useMenuCursor({
    length: rows.length,
    onConfirm: pick,
    onCancel: onExit ? () => { playCancel(); onExit() } : undefined,
  })

  let rowIndex = -1
  const nextIndex = () => {
    rowIndex += 1
    return rowIndex
  }

  return (
    <div className="mx-auto flex min-h-full max-w-md flex-col px-3 py-4">
      <header className="mb-4 text-center">
        <h1 className="text-2xl font-bold text-nes-yellow" style={{ textShadow: '2px 2px 0 #A83000' }}>
          裏切りおでん
        </h1>
        <p className="mt-1 text-[11px] text-nes-gray">↑↓:えらぶ　Z:けってい　X:もどる</p>
      </header>

      <Window title="ステージ">
        {PRESET_LIST.map((p) => {
          const i = nextIndex()
          return (
            <MenuRow
              key={p.id}
              cursor={cursor === i}
              chosen={presetId === p.id}
              onHover={() => setCursor(i)}
              onClick={() => { playConfirm(); setPresetId(p.id) }}
            >
              <span className="flex items-baseline justify-between">
                <span>{p.title}</span>
                <span className="text-[10px] text-nes-gray">{p.subtitle}</span>
              </span>
              <span className="block text-[11px] leading-snug text-nes-gray">{p.story}</span>
            </MenuRow>
          )
        })}
      </Window>

      <Window title="あいて">
        {bots.map((b) => {
          const i = nextIndex()
          return (
            <MenuRow
              key={b.id}
              cursor={cursor === i}
              chosen={botId === b.id}
              onHover={() => setCursor(i)}
              onClick={() => { playConfirm(); setBotId(b.id) }}
            >
              <span className="flex items-center gap-2">
                <PixelSprite name={spriteKeyFor(b.id)} size={22} />
                <span className="flex-1">{b.name}</span>
                <span className="bg-nes-night px-1.5 font-arcade text-[7px] text-nes-blue">
                  {b.difficulty}
                </span>
              </span>
              <span className="block text-[11px] leading-snug text-nes-gray">{b.tagline}</span>
            </MenuRow>
          )
        })}
      </Window>

      <div className="mt-auto pt-2">
        {(() => {
          const i = nextIndex()
          return (
            <button
              onMouseEnter={() => setCursor(i)}
              onClick={() => { playConfirm(); start() }}
              className={[
                'pixel-btn w-full py-4 text-lg font-bold',
                cursor === i ? 'bg-nes-yellow text-nes-black' : 'bg-nes-rust text-nes-white',
              ].join(' ')}
            >
              {cursor === i && <span className="animate-pxblink">▶ </span>}
              たたかう！（全10ラウンド）
            </button>
          )
        })()}
      </div>
    </div>
  )
}

function Window({ title, children }) {
  return (
    <div className="pixel-frame mb-5 p-3">
      <p className="mb-2 border-b-2 border-nes-gray/60 pb-1 text-sm text-nes-blue">■ {title}</p>
      <div className="grid gap-1">{children}</div>
    </div>
  )
}

function MenuRow({ cursor, chosen, onHover, onClick, children }) {
  return (
    <button
      onMouseEnter={onHover}
      onClick={onClick}
      className={['flex items-start gap-1 px-1 py-1.5 text-left text-sm', cursor ? 'bg-nes-night' : ''].join(' ')}
    >
      <span className={['w-4 shrink-0 text-nes-yellow', cursor ? 'animate-pxblink' : 'opacity-0'].join(' ')}>
        ▶
      </span>
      <span className={['flex-1', chosen ? 'text-nes-yellow' : ''].join(' ')}>{children}</span>
      <span className={['w-4 shrink-0 text-nes-yellow', chosen ? '' : 'opacity-0'].join(' ')}>◆</span>
    </button>
  )
}
