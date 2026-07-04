import PixelSprite from '../ui/PixelSprite.jsx'
import { findPureNashEquilibria, isEquilibriumCell } from '../game/equilibrium.js'

// 2×2 利得表（レトロRPGウィンドウ風）。行=自分の手, 列=相手の手。
// 均衡セルは金枠+ドット王冠、今回の結果セルは白枠強調。
export default function PayoffMatrix({ preset, highlight }) {
  const equilibria = findPureNashEquilibria(preset.payoff)
  const [a0, a1] = preset.actions

  return (
    <div className="w-full">
      <div className="grid grid-cols-[auto_1fr_1fr] gap-1.5">
        <div className="flex items-end justify-center pb-1 text-[9px] text-nes-gray">
          自分＼相手
        </div>
        <Header action={a0} />
        <Header action={a1} />

        <Header action={a0} row />
        <Cell preset={preset} row={0} col={0} equilibria={equilibria} highlight={highlight} />
        <Cell preset={preset} row={0} col={1} equilibria={equilibria} highlight={highlight} />

        <Header action={a1} row />
        <Cell preset={preset} row={1} col={0} equilibria={equilibria} highlight={highlight} />
        <Cell preset={preset} row={1} col={1} equilibria={equilibria} highlight={highlight} />
      </div>
      <p className="mt-2 text-center text-[10px] text-nes-gray">
        各マス＝（<span className="text-nes-lime">自分</span>の{preset.unit} ,{' '}
        <span className="text-nes-red">相手</span>の{preset.unit}）
        <span className="ml-1 text-nes-yellow">♛=ナッシュ均衡</span>
      </p>
    </div>
  )
}

function Header({ action, row }) {
  return (
    <div className={['flex flex-col items-center', row ? 'justify-center' : 'justify-end pb-1'].join(' ')}>
      <span className="text-sm leading-none">{action.emoji}</span>
      <span className="text-[10px]">{action.short}</span>
    </div>
  )
}

function Cell({ preset, row, col, equilibria, highlight }) {
  const cell = preset.payoff[row][col]
  const isEq = isEquilibriumCell(equilibria, row, col)
  const isResult = highlight && highlight.player === row && highlight.bot === col

  return (
    <div
      className={[
        'relative border-2 bg-nes-night px-2 py-3 text-center',
        isEq ? 'border-nes-yellow shadow-[0_0_10px_rgba(248,184,0,0.7)]' : 'border-nes-gray',
        isResult ? 'outline outline-2 outline-offset-2 outline-nes-white' : '',
      ].join(' ')}
    >
      {isEq && (
        <span className="absolute -right-1 -top-2" aria-label="均衡">
          <PixelSprite name="crown" size={14} />
        </span>
      )}
      <div className="font-arcade text-[11px]">
        <span className="text-nes-lime">{cell.self}</span>
        <span className="mx-1 text-nes-gray">,</span>
        <span className="text-nes-red">{cell.opp}</span>
      </div>
    </div>
  )
}
