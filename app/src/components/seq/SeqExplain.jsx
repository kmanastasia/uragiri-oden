import SeqTree from './SeqTree.jsx'
import { useMenuCursor } from '../../ui/useKeys.js'
import { playConfirm } from '../../game/sound.js'

// バックワード・インダクション（後ろ向き帰納法）の解説モーダル。
// 手順テキストは木の利得から自動生成する（利得を変えても追従）。
export default function SeqExplain({ preset, onClose }) {
  const steps = buildSteps(preset)
  useMenuCursor({ length: 1, onConfirm: onClose, onCancel: onClose })

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-nes-black/90 px-4 py-6">
      <div className="pixel-frame w-full max-w-sm p-4">
        <p className="mb-2 text-center text-lg font-bold text-nes-yellow" style={{ textShadow: '2px 2px 0 #A83000' }}>
          うらがわ：後ろから読む
        </p>

        {/* 均衡（👑）入りの木 */}
        <div className="mb-3 border-2 border-nes-gray bg-nes-night p-2">
          <SeqTree preset={preset} revealSPE chosen={[]} />
        </div>

        <ol className="mb-3 grid gap-2">
          {steps.map((s, i) => (
            <li key={i} className="border-2 border-nes-gray bg-nes-night p-2 text-[13px] leading-relaxed">
              <span className="mr-1 font-arcade text-[9px] text-nes-blue">{i + 1}</span>
              {s}
            </li>
          ))}
        </ol>

        <p className="mb-3 border-2 border-nes-yellow/60 bg-nes-night p-2 text-[13px] leading-relaxed">
          {preset.equilibriumNote}
        </p>

        <button
          onClick={() => {
            playConfirm()
            onClose()
          }}
          className="pixel-btn w-full bg-nes-yellow py-3 font-bold text-nes-black"
        >
          ▶ わかった（Z）
        </button>
      </div>
    </div>
  )
}

// 2段ツリー（自分→相手）用の解説文を利得から生成する。
function buildSteps(preset) {
  const steps = []
  const induced = preset.root.options.map((opt) => {
    if (opt.leaf) return { label: opt.label, self: opt.leaf.self }
    const n = opt.next
    const best = n.options.reduce((a, b) => (b.leaf.opp > a.leaf.opp ? b : a))
    steps.push(
      `まず未来から。「${opt.label}」のあと、あいては ${n.options
        .map((o) => `「${o.label}」(${o.leaf.opp})`)
        .join(' と ')} をくらべて、得な「${best.label}」をえらぶはず。`,
    )
    return { label: opt.label, self: best.leaf.self }
  })
  const bestRoot = induced.reduce((a, b) => (b.self > a.self ? b : a))
  steps.push(
    `それを読んだキミの番。${induced
      .map((i) => `「${i.label}」なら ${i.self}`)
      .join('、')}。だから「${bestRoot.label}」が答え。`,
  )
  steps.push(
    'この「未来の相手の手を先に確定させ、さかのぼって自分の手を決める」読み方がバックワード・インダクション。すべての分岐で最適になっている組（👑の経路）が部分ゲーム完全均衡。',
  )
  return steps
}
