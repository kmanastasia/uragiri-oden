import PixelSprite from '../ui/PixelSprite.jsx'
import { isEquilibriumCell } from '../game/equilibrium.js'

// クイズ用の利得表（レトロRPGのコマンド選択風）。
// cursor: {row,col}|null = キーボードカーソル位置（白点滅枠）
// selected: Set<string> ('row,col') / reveal 後は正解セル（金枠+王冠）と誤選択（赤）を表示。
export default function QuizMatrix({ preset, selected, onToggle, reveal, equilibria, cursor }) {
  const [a0, a1] = preset.actions

  return (
    <div className="w-full">
      <div className="grid grid-cols-[auto_1fr_1fr] gap-1.5">
        <div className="flex items-end justify-center pb-1 text-[9px] text-nes-gray">
          自分＼相手
        </div>
        <Head action={a0} />
        <Head action={a1} />

        <RowHead action={a0} />
        <Cell {...{ preset, row: 0, col: 0, selected, onToggle, reveal, equilibria, cursor }} />
        <Cell {...{ preset, row: 0, col: 1, selected, onToggle, reveal, equilibria, cursor }} />

        <RowHead action={a1} />
        <Cell {...{ preset, row: 1, col: 0, selected, onToggle, reveal, equilibria, cursor }} />
        <Cell {...{ preset, row: 1, col: 1, selected, onToggle, reveal, equilibria, cursor }} />
      </div>
      <p className="mt-2 text-center text-[10px] text-nes-gray">
        各マス＝（<span className="text-nes-lime">自分</span>の{preset.unit} ,{' '}
        <span className="text-nes-red">相手</span>の{preset.unit}）
      </p>
    </div>
  )
}

function Head({ action }) {
  return (
    <div className="flex flex-col items-center justify-end pb-1">
      <span className="text-sm leading-none">{action.emoji}</span>
      <span className="text-[10px]">{action.short}</span>
    </div>
  )
}

function RowHead({ action }) {
  return (
    <div className="flex flex-col items-center justify-center">
      <span className="text-sm leading-none">{action.emoji}</span>
      <span className="text-[10px]">{action.short}</span>
    </div>
  )
}

function Cell({ preset, row, col, selected, onToggle, reveal, equilibria, cursor }) {
  const cell = preset.payoff[row][col]
  const key = `${row},${col}`
  const isSelected = selected.has(key)
  const isEq = isEquilibriumCell(equilibria, row, col)
  const isCursor = cursor && cursor.row === row && cursor.col === col

  let border = 'border-nes-gray'
  if (reveal) {
    if (isEq) border = 'border-nes-yellow shadow-[0_0_10px_rgba(248,184,0,0.8)]'
    else if (isSelected) border = 'border-nes-red'
  } else if (isSelected) {
    border = 'border-nes-yellow'
  }

  return (
    <button
      disabled={reveal}
      onClick={() => onToggle(key)}
      className={[
        'relative border-2 bg-nes-night px-2 py-3 text-center',
        border,
        isCursor && !reveal ? 'animate-pxblink' : '',
      ].join(' ')}
    >
      {reveal && isEq && (
        <span className="absolute -right-1 -top-2">
          <PixelSprite name="crown" size={14} />
        </span>
      )}
      {!reveal && isSelected && (
        <span className="absolute -left-1 -top-2 text-xs text-nes-yellow">▶</span>
      )}
      <span className="font-arcade text-[11px]">
        <span className="text-nes-lime">{cell.self}</span>
        <span className="mx-1 text-nes-gray">,</span>
        <span className="text-nes-red">{cell.opp}</span>
      </span>
    </button>
  )
}
