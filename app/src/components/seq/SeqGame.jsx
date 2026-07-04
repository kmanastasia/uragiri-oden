import { useEffect, useRef, useState } from 'react'
import PixelSprite from '../../ui/PixelSprite.jsx'
import ScoreBar from '../ScoreBar.jsx'
import SeqTree from './SeqTree.jsx'
import SeqExplain from './SeqExplain.jsx'
import { useGameKeys, useMenuCursor } from '../../ui/useKeys.js'
import { tileBg } from '../../ui/tiles.js'
import {
  SEQ_PRESETS,
  SEQ_PRESET_LIST,
  SEQ_TOTAL_ROUNDS,
  solveTree,
  opponentChoice,
} from '../../game/seq.js'
import {
  unlockAudio,
  playBlip,
  playConfirm,
  playCancel,
  playBetray,
  playEquilibrium,
} from '../../game/sound.js'

// じゅんばんモード（逐次ゲーム）。ゲームの木の上でキミ→あいての順に選び、
// 「後ろから読む」（バックワード・インダクション）と部分ゲーム完全均衡を体感する。
export default function SeqGame({ onExit }) {
  const [setup, setSetup] = useState(null) // { presetId, oppId }

  if (!setup) {
    return (
      <SeqSetup
        onStart={(presetId, oppId) => {
          unlockAudio()
          setSetup({ presetId, oppId })
        }}
        onExit={onExit}
      />
    )
  }

  const preset = SEQ_PRESETS[setup.presetId]
  const opponent = preset.opponents.find((o) => o.id === setup.oppId)
  return (
    <SeqSession
      key={`${setup.presetId}-${setup.oppId}`}
      preset={preset}
      opponent={opponent}
      onToSetup={() => setSetup(null)}
      onExit={onExit}
    />
  )
}

// ---- セットアップ（ステージ × あいて）----
function SeqSetup({ onStart, onExit }) {
  const [presetId, setPresetId] = useState('trust')
  const [oppId, setOppId] = useState('rational')
  const preset = SEQ_PRESETS[presetId]

  // preset を変えたら相手リストも変わる（id は rational + 感情型 の2枠）
  const rows = [
    ...SEQ_PRESET_LIST.map((p) => ({ kind: 'preset', item: p })),
    ...preset.opponents.map((o) => ({ kind: 'opp', item: o })),
    { kind: 'start' },
  ]

  const pick = (i) => {
    const row = rows[i]
    if (row.kind === 'preset') {
      setPresetId(row.item.id)
      setOppId('rational')
    } else if (row.kind === 'opp') setOppId(row.item.id)
    else onStart(presetId, oppId)
  }

  const [cursor, setCursor] = useMenuCursor({
    length: rows.length,
    onConfirm: pick,
    onCancel: () => {
      playCancel()
      onExit()
    },
  })

  let idx = -1
  const next = () => {
    idx += 1
    return idx
  }

  return (
    <div className="mx-auto flex min-h-screen max-w-md flex-col px-3 py-4">
      <header className="mb-4 text-center">
        <h1 className="text-2xl font-bold text-nes-yellow" style={{ textShadow: '2px 2px 0 #A83000' }}>
          じゅんばんモード
        </h1>
        <p className="mt-1 text-[11px] text-nes-gray">
          先に選ぶのはキミ。あいての出方を「後ろから」読め！
        </p>
      </header>

      <Window title="ステージ">
        {SEQ_PRESET_LIST.map((p) => {
          const i = next()
          return (
            <MenuRow
              key={p.id}
              cursor={cursor === i}
              chosen={presetId === p.id}
              onHover={() => setCursor(i)}
              onClick={() => {
                playConfirm()
                setPresetId(p.id)
                setOppId('rational')
              }}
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
        {preset.opponents.map((o) => {
          const i = next()
          return (
            <MenuRow
              key={o.id}
              cursor={cursor === i}
              chosen={oppId === o.id}
              onHover={() => setCursor(i)}
              onClick={() => {
                playConfirm()
                setOppId(o.id)
              }}
            >
              <span className="flex items-center gap-2">
                <PixelSprite name={o.sprite} size={22} />
                <span className="flex-1">{o.name}</span>
              </span>
              <span className="block text-[11px] leading-snug text-nes-gray">{o.tagline}</span>
            </MenuRow>
          )
        })}
      </Window>

      <div className="mt-auto pt-2">
        {(() => {
          const i = next()
          return (
            <button
              onMouseEnter={() => setCursor(i)}
              onClick={() => {
                playConfirm()
                onStart(presetId, oppId)
              }}
              className={[
                'pixel-btn w-full py-4 text-lg font-bold',
                cursor === i ? 'bg-nes-yellow text-nes-black' : 'bg-nes-rust text-nes-white',
              ].join(' ')}
            >
              {cursor === i && <span className="animate-pxblink">▶ </span>}
              はじめる！（全{SEQ_TOTAL_ROUNDS}ラウンド）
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

// ---- セッション（5ラウンド）----
function SeqSession({ preset, opponent, onToSetup, onExit }) {
  const [round, setRound] = useState(1)
  const [totals, setTotals] = useState({ p: 0, b: 0 })
  const [phase, setPhase] = useState('player') // player | bot | result | end
  const [current, setCurrent] = useState({ node: preset.root, nodePath: 'root' })
  const [chosen, setChosen] = useState([]) // [{nodePath, key}]
  const [leaf, setLeaf] = useState(null)
  const [isEq, setIsEq] = useState(false)
  const [showExplain, setShowExplain] = useState(false)
  const [cursorIdx, setCursorIdx] = useState(0)
  const cursorRef = useRef(0)

  const spe = solveTree(preset.root)

  const setCursorSafe = (n) => {
    cursorRef.current = n
    setCursorIdx(n)
  }

  const startRound = () => {
    setPhase('player')
    setCurrent({ node: preset.root, nodePath: 'root' })
    setChosen([])
    setLeaf(null)
    setIsEq(false)
    setCursorSafe(0)
  }

  const finish = (leafPayoff, path) => {
    setLeaf(leafPayoff)
    setTotals((t) => ({ p: t.p + leafPayoff.self, b: t.b + leafPayoff.opp }))
    const eq = path.length === spe.path.length && path.every((c, i) => c.key === spe.path[i])
    setIsEq(eq)
    if (eq) playEquilibrium()
    setPhase('result')
  }

  // プレイヤーの手
  const pick = (key) => {
    if (phase !== 'player') return
    const opt = current.node.options.find((o) => o.key === key)
    if (!opt) return
    playConfirm()
    const nextChosen = [...chosen, { nodePath: current.nodePath, key }]
    setChosen(nextChosen)
    if (opt.leaf) {
      finish(opt.leaf, nextChosen)
    } else {
      setCurrent({ node: opt.next, nodePath: `${current.nodePath}.${key}` })
      setPhase('bot')
    }
  }

  // 相手の手（タメてから選ぶ）
  useEffect(() => {
    if (phase !== 'bot') return undefined
    const t = setTimeout(() => {
      const key = opponentChoice(opponent, current.node, current.nodePath)
      const opt = current.node.options.find((o) => o.key === key)
      // 自分の取り分が減る手を選ばれたら「裏切り」SE
      const worst = Math.min(...current.node.options.map((o) => o.leaf.self))
      if (opt.leaf.self === worst && current.node.options.length > 1) playBetray()
      else playBlip()
      const fullPath = [...chosen, { nodePath: current.nodePath, key }]
      setChosen(fullPath)
      finish(opt.leaf, fullPath)
    }, 1100)
    return () => clearTimeout(t)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, current])

  // キーボード（プレイヤーの手番のみ）
  useGameKeys(
    {
      up: () => {
        playBlip()
        const len = current.node.options.length
        setCursorSafe((cursorRef.current - 1 + len) % len)
      },
      down: () => {
        playBlip()
        const len = current.node.options.length
        setCursorSafe((cursorRef.current + 1) % len)
      },
      confirm: () => pick(current.node.options[cursorRef.current].key),
      cancel: () => {
        playCancel()
        onToSetup()
      },
    },
    phase === 'player' && !showExplain,
  )

  const isLastRound = round >= SEQ_TOTAL_ROUNDS

  return (
    <div className="mx-auto flex min-h-screen max-w-md flex-col pb-4">
      <ScoreBar round={round} totalP={totals.p} totalB={totals.b} total={SEQ_TOTAL_ROUNDS} />

      {/* あいて */}
      <div className="mx-3 mt-3">
        <div className="pixel-frame flex items-center gap-3 px-3 py-2">
          <div className={phase === 'bot' ? 'animate-pxbob' : ''}>
            <PixelSprite name={opponent.sprite} size={32} />
          </div>
          <div className="flex-1">
            <p className="text-sm">{opponent.name}</p>
            <p className="text-[10px] text-nes-gray">{preset.title}</p>
          </div>
          <button
            onClick={() => {
              playCancel()
              onToSetup()
            }}
            className="text-[11px] text-nes-gray"
          >
            Ｘ:もどる
          </button>
        </div>
      </div>

      {/* ゲームの木 */}
      <div className="mx-3 mt-3 flex-1">
        <div className="pixel-frame p-3">
          <p className="mb-2 font-arcade text-[8px] text-nes-blue">GAME TREE</p>
          <SeqTree
            preset={preset}
            activePath={phase === 'player' ? current.nodePath : null}
            cursorKey={phase === 'player' ? current.node.options[cursorIdx]?.key : null}
            chosen={chosen}
            revealSPE={phase === 'result' || phase === 'end'}
            onPick={phase === 'player' ? pick : null}
          />
        </div>

        {/* メッセージ / 結果 */}
        <div className="mt-3">
          {phase === 'player' && (
            <div className="pixel-frame px-3 py-2 text-sm">
              <span className="text-nes-yellow">▼ キミの番</span>：{current.node.prompt}
              <span className="block text-[11px] text-nes-gray">↑↓:えらぶ　Z:けってい　X:もどる</span>
            </div>
          )}
          {phase === 'bot' && (
            <div className="pixel-frame px-3 py-2 text-sm">
              {opponent.name}
              <span className="text-nes-gray"> は かんがえている</span>
              <span className="animate-pxblink text-nes-yellow">…</span>
            </div>
          )}
          {phase === 'result' && leaf && (
            <ResultPanel
              leaf={leaf}
              unit={preset.unit}
              isEq={isEq}
              isLastRound={isLastRound}
              onNext={() => {
                if (isLastRound) setPhase('end')
                else {
                  setRound((r) => r + 1)
                  startRound()
                }
              }}
              onExplain={() => setShowExplain(true)}
              keysEnabled={!showExplain}
            />
          )}
          {phase === 'end' && (
            <EndPanel
              preset={preset}
              totals={totals}
              onReplay={() => {
                setRound(1)
                setTotals({ p: 0, b: 0 })
                startRound()
              }}
              onToSetup={onToSetup}
              onExit={onExit}
              onExplain={() => setShowExplain(true)}
              keysEnabled={!showExplain}
            />
          )}
        </div>
      </div>

      {/* 草地デコレーション */}
      <div
        className="mt-3 h-6 w-full"
        style={{ backgroundImage: tileBg('grass'), backgroundSize: '24px 24px' }}
      />

      {showExplain && <SeqExplain preset={preset} onClose={() => setShowExplain(false)} />}
    </div>
  )
}

function ResultPanel({ leaf, unit, isEq, isLastRound, onNext, onExplain, keysEnabled }) {
  const options = [isLastRound ? 'けっかを見る' : 'つぎのラウンドへ', 'うらがわを見る（かいせつ）']
  const [cursor, setCursor] = useMenuCursor({
    length: options.length,
    onConfirm: (i) => (i === 0 ? onNext() : onExplain()),
    enabled: keysEnabled,
  })

  return (
    <div>
      <div className="pixel-frame mb-2 px-3 py-2 text-center text-sm">
        けっか：キミ <span className="font-arcade text-nes-lime">+{leaf.self}</span>
        <span className="mx-1 text-nes-gray">/</span>あいて{' '}
        <span className="font-arcade text-nes-red">+{leaf.opp}</span>
        <span className="text-nes-gray">（{unit}）</span>
      </div>
      {isEq && (
        <div className="animate-goldflash mb-2 flex items-center justify-center gap-2 border-2 border-nes-yellow bg-nes-night px-3 py-1.5">
          <PixelSprite name="crown" size={14} />
          <span className="text-sm font-bold text-nes-yellow">均衡経路！（後ろから読んだ答えと一致）</span>
        </div>
      )}
      <div className="pixel-frame px-4 py-2">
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
    </div>
  )
}

function EndPanel({ preset, totals, onReplay, onToSetup, onExit, onExplain, keysEnabled }) {
  const options = [
    { label: 'うらがわを見る（かいせつ）', fn: onExplain },
    { label: 'もういちど あそぶ', fn: onReplay },
    { label: 'ステージをかえる', fn: onToSetup },
    { label: 'タイトルへ', fn: onExit },
  ]
  const [cursor, setCursor] = useMenuCursor({
    length: options.length,
    onConfirm: (i) => options[i].fn(),
    enabled: keysEnabled,
  })

  return (
    <div>
      <div className="pixel-frame mb-2 px-3 py-2 text-center">
        <p className="mb-1 font-arcade text-[10px] text-nes-yellow">FINISH!</p>
        <p className="font-arcade text-[10px]">
          <span className="text-nes-lime">YOU {totals.p}</span>
          <span className="mx-2 text-nes-gray">-</span>
          <span className="text-nes-red">CPU {totals.b}</span>
        </p>
      </div>
      <div className="pixel-frame px-4 py-2">
        {options.map((o, i) => (
          <button
            key={o.label}
            onMouseEnter={() => setCursor(i)}
            onClick={() => {
              playConfirm()
              o.fn()
            }}
            className="flex w-full items-center gap-2 py-1.5 text-left text-sm"
          >
            <span className={['w-4 text-nes-yellow', cursor === i ? 'animate-pxblink' : 'opacity-0'].join(' ')}>
              ▶
            </span>
            <span className={cursor === i ? 'text-nes-yellow' : ''}>{o.label}</span>
          </button>
        ))}
      </div>
    </div>
  )
}
