import { TOTAL_ROUNDS } from '../game/engine.js'

// レトロゲームHUD。経過ラウンドと簡易スコアだけを表示（利得表は出さない = 駆け引き感を残す）。
// total: 総ラウンド数（既定は初心者モードの10。じゅんばんモードは5を渡す）
export default function ScoreBar({ round, totalP, totalB, unit, total = TOTAL_ROUNDS }) {
  const pad = (n) => String(n).padStart(2, '0')
  return (
    <div className="px-3 pt-3">
      <div className="pixel-frame flex items-center justify-between px-3 py-2 font-arcade text-[9px]">
        <span className="text-nes-white">
          ROUND {pad(round)}/{total}
        </span>
        <span>
          <span className="text-nes-lime">YOU {pad(totalP)}</span>
          <span className="mx-2 text-nes-gray">VS</span>
          <span className="text-nes-red">CPU {pad(totalB)}</span>
        </span>
      </div>
    </div>
  )
}
