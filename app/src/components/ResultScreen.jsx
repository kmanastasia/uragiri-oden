import { useEffect } from 'react'
import PayoffMatrix from './PayoffMatrix.jsx'
import PixelSprite from '../ui/PixelSprite.jsx'
import { useMenuCursor } from '../ui/useKeys.js'
import { TOTAL_ROUNDS } from '../game/engine.js'
import { playEquilibrium, playConfirm } from '../game/sound.js'

// S4: 結果表示 + 利得表オーバーレイ。結果セルと均衡セルをハイライト。
// メニュー（つぎへ / かいせつ）を▶カーソルで選ぶ。
export default function ResultScreen({ preset, last, round, totalP, totalB, keysEnabled = true, onNext, onExplain }) {
  const playerAction = preset.actions[last.player]
  const botAction = preset.actions[last.bot]
  const isLastRound = round >= TOTAL_ROUNDS

  useEffect(() => {
    if (last.isEq) playEquilibrium() // 均衡達成音（カチッ）
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const options = [
    isLastRound ? 'けっかを見る（全10R終了）' : `つぎのラウンドへ（ROUND ${round + 1}）`,
    '「ナッシュ均衡」ってなに？',
  ]
  const [cursor, setCursor] = useMenuCursor({
    length: options.length,
    onConfirm: (i) => (i === 0 ? onNext() : onExplain()),
    enabled: keysEnabled,
  })

  return (
    <div className="mx-auto flex min-h-full max-w-md flex-col px-3 py-4">
      {/* 選択と結果 */}
      <div className="mb-3 grid grid-cols-2 gap-3">
        <OutcomeCard label="あなた" action={playerAction} score={last.scoreP} color="lime" />
        <OutcomeCard label="あいて" action={botAction} score={last.scoreB} color="red" />
      </div>

      {last.isEq && (
        <div className="animate-goldflash mb-3 flex items-center justify-center gap-2 border-2 border-nes-yellow bg-nes-night px-4 py-2">
          <PixelSprite name="crown" size={16} />
          <span className="text-sm font-bold text-nes-yellow">このマスはナッシュ均衡！</span>
        </div>
      )}

      {/* 利得表 */}
      <div className="pixel-frame p-4">
        <PayoffMatrix preset={preset} highlight={last} />
      </div>

      {/* メニュー */}
      <div className="pixel-frame mt-3 px-4 py-2">
        {options.map((label, i) => (
          <button
            key={label}
            onMouseEnter={() => setCursor(i)}
            onClick={() => {
              playConfirm()
              if (i === 0) onNext()
              else onExplain()
            }}
            className="flex w-full items-center gap-2 py-1.5 text-left text-sm"
          >
            <span className={['w-4 text-nes-yellow', cursor === i ? 'animate-pxblink' : 'opacity-0'].join(' ')}>
              ▶
            </span>
            <span className={cursor === i ? 'text-nes-yellow' : ''}>{label}</span>
          </button>
        ))}
      </div>
      <p className="mt-2 text-center text-[11px] text-nes-gray">↑↓:えらぶ　Z:けってい</p>
    </div>
  )
}

function OutcomeCard({ label, action, score, color }) {
  const scoreColor = color === 'lime' ? 'text-nes-lime' : 'text-nes-red'
  return (
    <div className="pixel-frame flex flex-col items-center gap-1 py-3">
      <span className={['text-xs', scoreColor].join(' ')}>{label}</span>
      <span className="text-3xl leading-none">{action.emoji}</span>
      <span className="text-xs">{action.short}</span>
      <span className={['font-arcade text-sm', scoreColor].join(' ')}>+{score}</span>
    </div>
  )
}
