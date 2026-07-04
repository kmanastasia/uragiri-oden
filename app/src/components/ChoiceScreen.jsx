import PixelSprite from '../ui/PixelSprite.jsx'
import { useMenuCursor } from '../ui/useKeys.js'
import { spriteKeyFor } from '../rpg/assets.js'
import { tileBg } from '../ui/tiles.js'
import { BOTS } from '../game/bots.js'
import { playConfirm } from '../game/sound.js'

// S2: バトルコマンド選択。敵が草原に出現し、下のコマンドウィンドウで手を選ぶ。
// 利得表はまだ出さない（駆け引き感を残す）。↑↓+Z / タップ。
export default function ChoiceScreen({ preset, botId, round, onChoose }) {
  const bot = BOTS[botId]
  const actions = preset.actions

  const [cursor, setCursor] = useMenuCursor({
    length: actions.length,
    onConfirm: (i) => onChoose(i),
  })

  return (
    <div className="mx-auto flex min-h-full max-w-md flex-col px-3 pb-5">
      {/* 敵出現フィールド */}
      <div className="pixel-frame mt-3 flex flex-1 flex-col items-center justify-center overflow-hidden p-0">
        <div className="flex w-full flex-1 flex-col items-center justify-center bg-nes-black py-6">
          <div className="animate-pxbob">
            <PixelSprite name={spriteKeyFor(botId)} size={88} />
          </div>
          <div
            className="mt-1 h-4 w-44"
            style={{ backgroundImage: tileBg('grass'), backgroundSize: '16px 16px' }}
          />
          <p className="mt-3 text-sm">
            {bot.name} <span className="text-nes-gray">は ようすを うかがっている…</span>
          </p>
        </div>
      </div>

      {/* メッセージ */}
      <div className="pixel-frame mt-3 px-3 py-2 text-sm">
        <span className="text-nes-yellow">ROUND {round}</span>：どうする？
        <span className="block text-[11px] leading-snug text-nes-gray">{preset.story}</span>
      </div>

      {/* コマンドウィンドウ */}
      <div className="pixel-frame mt-3 p-3">
        <p className="mb-1 font-arcade text-[8px] text-nes-blue">COMMAND</p>
        {actions.map((a, i) => (
          <button
            key={a.key}
            onMouseEnter={() => setCursor(i)}
            onClick={() => {
              playConfirm()
              onChoose(i)
            }}
            className={[
              'flex w-full items-center gap-2 px-1 py-2.5 text-left',
              cursor === i ? 'bg-nes-night' : '',
            ].join(' ')}
          >
            <span className={['w-4 text-nes-yellow', cursor === i ? 'animate-pxblink' : 'opacity-0'].join(' ')}>
              ▶
            </span>
            <span className="text-xl leading-none">{a.emoji}</span>
            <span className={['text-base', cursor === i ? 'text-nes-yellow' : ''].join(' ')}>
              {a.label}
            </span>
            <span
              className={[
                'ml-auto px-1.5 font-arcade text-[7px]',
                a.kind === 'coop' ? 'bg-nes-green text-nes-white' : 'bg-nes-crimson text-nes-white',
              ].join(' ')}
            >
              {a.short}
            </span>
          </button>
        ))}
      </div>
    </div>
  )
}
