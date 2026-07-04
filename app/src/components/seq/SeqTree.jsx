import PixelSprite from '../../ui/PixelSprite.jsx'
import { solveTree } from '../../game/seq.js'

// ゲームの木をDQ風テキストツリー（├ └）で描画する。
// - activePath: いま選択待ちのノードpath（そのノードの選択肢が操作対象）
// - cursorKey: キーボードカーソルが乗っている option key
// - chosen: これまで選ばれた {nodePath, key} の配列（黄色で経路表示）
// - revealSPE: true で各決定ノードの最適手に王冠を表示（後ろ向き帰納法の答え）
export default function SeqTree({ preset, activePath, cursorKey, chosen, revealSPE, onPick }) {
  const spe = revealSPE ? solveTree(preset.root).choices : null
  const chosenSet = new Set((chosen || []).map((c) => `${c.nodePath}:${c.key}`))

  return (
    <div className="text-sm leading-relaxed">
      <TreeNode
        node={preset.root}
        nodePath="root"
        depth={0}
        {...{ preset, activePath, cursorKey, chosenSet, spe, onPick }}
      />
    </div>
  )
}

function TreeNode({ node, nodePath, depth, preset, activePath, cursorKey, chosenSet, spe, onPick }) {
  const isActive = activePath === nodePath
  const indent = { paddingLeft: `${depth * 1.4}rem` }

  return (
    <div>
      {/* 決定ノードの見出し */}
      <p style={indent} className={isActive ? 'text-nes-white' : 'text-nes-gray'}>
        <span className={node.player === 0 ? 'text-nes-lime' : 'text-nes-red'}>
          ●{node.player === 0 ? 'キミ' : 'あいて'}
        </span>
        ：{node.prompt}
      </p>

      {node.options.map((opt, i) => {
        const isLast = i === node.options.length - 1
        const picked = chosenSet.has(`${nodePath}:${opt.key}`)
        const isCursor = isActive && cursorKey === opt.key
        const isBest = spe && spe[nodePath] === opt.key
        return (
          <div key={opt.key}>
            <button
              disabled={!isActive || !onPick}
              onClick={() => onPick && onPick(opt.key)}
              style={indent}
              className={[
                'flex w-full items-center gap-1.5 text-left',
                isCursor ? 'bg-nes-night' : '',
                picked ? 'text-nes-yellow' : isActive ? 'text-nes-white' : 'text-nes-gray',
              ].join(' ')}
            >
              <span className="text-nes-gray">{isLast ? '└' : '├'}</span>
              <span
                className={['w-3 text-nes-yellow', isCursor ? 'animate-pxblink' : 'opacity-0'].join(' ')}
              >
                ▶
              </span>
              <span className="leading-none">{opt.emoji}</span>
              <span>{opt.label}</span>
              {opt.leaf && (
                <span className="ml-1 font-arcade text-[10px]">
                  (<span className="text-nes-lime">{opt.leaf.self}</span>
                  <span className="text-nes-gray">,</span>
                  <span className="text-nes-red">{opt.leaf.opp}</span>)
                </span>
              )}
              {picked && <span className="ml-1 text-[10px] text-nes-yellow">えらんだ</span>}
              {isBest && (
                <span className="ml-1">
                  <PixelSprite name="crown" size={12} />
                </span>
              )}
            </button>
            {opt.next && (
              <TreeNode
                node={opt.next}
                nodePath={`${nodePath}.${opt.key}`}
                depth={depth + 1}
                {...{ preset, activePath, cursorKey, chosenSet, spe, onPick }}
              />
            )}
          </div>
        )
      })}
    </div>
  )
}
