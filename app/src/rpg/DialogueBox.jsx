import { useEffect, useMemo, useState } from 'react'
import NpcSprite from './NpcSprite.jsx'
import { useGameKeys, useMenuCursor } from '../ui/useKeys.js'
import { tileBg } from '../ui/tiles.js'
import { playText, playConfirm, playCancel } from '../game/sound.js'

const CHAR_INTERVAL = 32 // タイプライター1文字の間隔(ms)

// 会話シーン。タイプライター文字送り + Z/タップで送り、最終行で選択メニューを出す。
// lines を送り切ったら「しょうぶする / やめておく」→ onFinish / onCancel。
export default function DialogueBox({ npc, lines, ctaLabel = 'しょうぶする', onFinish, onCancel }) {
  const [lineIdx, setLineIdx] = useState(0)
  const [shown, setShown] = useState(0) // 表示済み文字数
  const line = lines[lineIdx]
  const typing = shown < line.length
  const last = lineIdx >= lines.length - 1
  const showChoice = last && !typing

  // タイプライター進行（2文字ごとにカタカタ音）
  useEffect(() => {
    if (!typing) return undefined
    let tick = 0
    const t = setInterval(() => {
      tick += 1
      if (tick % 2 === 0) playText()
      setShown((n) => Math.min(n + 1, line.length))
    }, CHAR_INTERVAL)
    return () => clearInterval(t)
  }, [lineIdx, typing, line])

  const advance = () => {
    if (typing) {
      setShown(line.length) // 送りきる
    } else if (!last) {
      setLineIdx((i) => i + 1)
      setShown(0)
    }
  }

  useGameKeys(
    {
      confirm: advance,
      cancel: () => {
        playCancel()
        onCancel()
      },
    },
    !showChoice,
  )

  return (
    <div className="mx-auto flex min-h-screen max-w-md flex-col justify-end bg-nes-black px-3 pb-6">
      {/* NPC立ち絵（草原ステージ上） */}
      <div className="flex flex-1 flex-col items-center justify-center" onClick={advance}>
        <div className="animate-pxbob">
          <NpcSprite id={npc.id} size={96} />
        </div>
        <div
          className="mt-1 h-4 w-40"
          style={{ backgroundImage: tileBg('grass'), backgroundSize: '16px 16px' }}
        />
        <span className="pixel-frame mt-3 px-3 py-1 text-sm">
          {npc.name}
          <span className="ml-2 text-nes-yellow">Lv{npc.difficulty}</span>
        </span>
      </div>

      {/* メッセージウィンドウ */}
      <div className="pixel-frame p-4" onClick={advance}>
        <p className="min-h-[3.5rem] text-sm leading-relaxed">
          {line.slice(0, shown)}
          {!typing && !last && <span className="ml-1 animate-pxblink text-nes-yellow">▼</span>}
        </p>
      </div>

      {/* 選択メニュー（最終行を送りきったら出現） */}
      {showChoice ? (
        <ChoiceMenu
          options={[ctaLabel, 'やめておく']}
          onPick={(i) => (i === 0 ? onFinish() : (playCancel(), onCancel()))}
          onCancel={() => {
            playCancel()
            onCancel()
          }}
        />
      ) : (
        <p className="mt-2 text-center text-[11px] text-nes-gray">Z / タップ:すすむ　X:もどる</p>
      )}
    </div>
  )
}

function ChoiceMenu({ options, onPick, onCancel }) {
  const [cursor, setCursor] = useMenuCursor({
    length: options.length,
    onConfirm: onPick,
    onCancel,
  })
  const menu = useMemo(() => options, [options])

  return (
    <div className="mt-2 flex justify-end">
      <div className="pixel-frame px-4 py-2">
        {menu.map((label, i) => (
          <button
            key={label}
            onMouseEnter={() => setCursor(i)}
            onClick={() => {
              playConfirm()
              onPick(i)
            }}
            className="flex w-full items-center gap-2 py-1 text-left text-sm"
          >
            <span className={['w-4 text-nes-yellow', cursor === i ? 'animate-pxblink' : 'opacity-0'].join(' ')}>
              ▶
            </span>
            <span className={cursor === i ? 'text-nes-yellow' : ''}>{label}</span>
          </button>
        ))}
      </div>
    </div>
  )
}
