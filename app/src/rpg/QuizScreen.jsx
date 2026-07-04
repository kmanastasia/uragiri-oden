import { useEffect, useMemo, useRef, useState } from 'react'
import QuizMatrix from './QuizMatrix.jsx'
import NpcSprite from './NpcSprite.jsx'
import { useGameKeys, useMenuCursor } from '../ui/useKeys.js'
import { findPureNashEquilibria } from '../game/equilibrium.js'
import { playBetray, playFanfare, playBlip, playConfirm, playCancel } from '../game/sound.js'

// クイズ画面（バトル風）。均衡の正解は equilibrium.js が算出（ハードコードしない）。
// askCount の NPC は「均衡はいくつ？」→「均衡のマスを選べ」の2問。正解でクリア。
// 操作: 十字キー=カーソル / Z=えらぶ / ENTER=けってい / X=にげる
export default function QuizScreen({ npc, preset, onClear, onExit }) {
  const equilibria = useMemo(() => findPureNashEquilibria(preset.payoff), [preset])
  const eqKeys = useMemo(() => new Set(equilibria.map((e) => `${e.row},${e.col}`)), [equilibria])

  // phase: (askCountなら)count → cells → success | failed
  const [phase, setPhase] = useState(npc.askCount ? 'count' : 'cells')
  const [selected, setSelected] = useState(new Set())

  const reset = () => {
    setPhase(npc.askCount ? 'count' : 'cells')
    setSelected(new Set())
  }

  const submitCount = (n) => {
    if (n === equilibria.length) {
      playConfirm()
      setPhase('cells')
    } else {
      playBetray()
      setPhase('failed')
    }
  }

  const toggleCell = (key) => {
    playBlip()
    setSelected((prev) => {
      const next = new Set(prev)
      if (next.has(key)) next.delete(key)
      else next.add(key)
      return next
    })
  }

  const submitCells = () => {
    if (selected.size === 0) return
    const ok = selected.size === eqKeys.size && [...selected].every((k) => eqKeys.has(k))
    if (ok) {
      playFanfare()
      setPhase('success')
    } else {
      playBetray()
      setPhase('failed')
    }
  }

  const reveal = phase === 'success' || phase === 'failed'

  // cells フェーズのキーボードカーソル（ref併用でStrictModeの二重実行を回避）
  const [cursor, setCursorState] = useState({ row: 0, col: 0 })
  const cursorRef = useRef(cursor)
  const setCursor = (next) => {
    cursorRef.current = next
    setCursorState(next)
  }
  useEffect(() => {
    if (phase !== 'cells') return undefined
    const onKey = (e) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return
      const k = e.key.toLowerCase()
      const mv = (dr, dc) => {
        playBlip()
        const c = cursorRef.current
        setCursor({ row: (c.row + dr + 2) % 2, col: (c.col + dc + 2) % 2 })
      }
      if (['arrowup', 'w'].includes(k)) { e.preventDefault(); mv(-1, 0) }
      else if (['arrowdown', 's'].includes(k)) { e.preventDefault(); mv(1, 0) }
      else if (['arrowleft', 'a'].includes(k)) { e.preventDefault(); mv(0, -1) }
      else if (['arrowright', 'd'].includes(k)) { e.preventDefault(); mv(0, 1) }
      else if (['z', ' '].includes(k)) {
        e.preventDefault()
        const c = cursorRef.current
        toggleCell(`${c.row},${c.col}`)
      } else if (k === 'enter') { e.preventDefault(); submitCells() }
      else if (['x', 'escape'].includes(k)) { e.preventDefault(); playCancel(); onExit() }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, selected, eqKeys])

  return (
    <div className="mx-auto flex min-h-screen max-w-md flex-col bg-nes-black px-3 py-3">
      {/* NPCヘッダ（バトルHUD） */}
      <div className="pixel-frame mb-3 flex items-center gap-3 px-3 py-2">
        <NpcSprite id={npc.id} size={32} />
        <div className="flex-1">
          <p className="text-sm">
            {npc.name} <span className="text-nes-yellow">Lv{npc.difficulty}</span>
          </p>
          <p className="text-[10px] text-nes-gray">{preset.title}</p>
        </div>
        <button onClick={() => { playCancel(); onExit() }} className="text-[11px] text-nes-gray">
          Ｘ:にげる
        </button>
      </div>

      {/* 利得表 */}
      <div className="pixel-frame p-4">
        <QuizMatrix
          preset={preset}
          selected={selected}
          onToggle={phase === 'cells' ? toggleCell : () => {}}
          reveal={reveal}
          equilibria={equilibria}
          cursor={phase === 'cells' ? cursor : null}
        />
      </div>

      {/* 設問エリア */}
      <div className="mt-3 flex-1">
        {phase === 'count' && <CountQuestion onSubmit={submitCount} onCancel={() => { playCancel(); onExit() }} />}

        {phase === 'cells' && (
          <div className="pixel-frame p-3">
            <p className="mb-1 text-sm text-nes-yellow">
              ▼ ナッシュ均衡のマスを{npc.askCount ? 'すべて' : ''}えらべ！
            </p>
            <p className="mb-3 text-[11px] text-nes-gray">
              十字キー:カーソル　Z/タップ:えらぶ（{selected.size}こ選択中）
            </p>
            <button
              disabled={selected.size === 0}
              onClick={submitCells}
              className="pixel-btn w-full bg-nes-yellow py-3 font-bold text-nes-black"
            >
              ▶ これでけってい（ENTER）
            </button>
          </div>
        )}

        {reveal && (
          <ResultPanel
            npc={npc}
            success={phase === 'success'}
            onClear={() => onClear(npc.id)}
            onRetry={reset}
            onExit={onExit}
          />
        )}
      </div>
    </div>
  )
}

function CountQuestion({ onSubmit, onCancel }) {
  const options = [0, 1, 2, 3]
  const [cursor, setCursor] = useMenuCursor({
    length: options.length,
    axis: 'h',
    initial: 1,
    onConfirm: (i) => onSubmit(options[i]),
    onCancel,
  })

  return (
    <div className="pixel-frame p-3">
      <p className="mb-3 text-sm text-nes-yellow">▼ この表にナッシュ均衡は　いくつある？</p>
      <div className="mb-2 grid grid-cols-4 gap-2">
        {options.map((n, i) => (
          <button
            key={n}
            onMouseEnter={() => setCursor(i)}
            onClick={() => {
              playConfirm()
              onSubmit(n)
            }}
            className={[
              'border-2 py-3 font-arcade text-sm',
              cursor === i
                ? 'animate-pxblink border-nes-yellow bg-nes-night text-nes-yellow'
                : 'border-nes-gray text-nes-white',
            ].join(' ')}
          >
            {n}
          </button>
        ))}
      </div>
      <p className="text-[11px] text-nes-gray">←→:えらぶ　Z:けってい</p>
    </div>
  )
}

function ResultPanel({ npc, success, onClear, onRetry, onExit }) {
  const options = success ? ['むらへもどる'] : ['もういちど挑む', 'にげる']
  const [cursor, setCursor] = useMenuCursor({
    length: options.length,
    onConfirm: (i) => {
      if (success) onClear()
      else if (i === 0) onRetry()
      else onExit()
    },
    onCancel: success ? undefined : onExit,
  })

  return (
    <div>
      <div
        className={[
          'mb-2 border-4 px-4 py-2 text-center font-bold',
          success
            ? 'animate-goldflash border-nes-yellow bg-nes-night text-nes-yellow'
            : 'animate-pxshake border-nes-red bg-nes-night text-nes-red',
        ].join(' ')}
      >
        {success ? '★ せいかい！均衡を見抜いた！' : '× ざんねん、もういちど'}
      </div>
      <div className="pixel-frame mb-3 p-3 text-sm leading-relaxed">
        {success ? npc.dialogue.correct : npc.dialogue.wrong}
      </div>
      <div className="pixel-frame px-4 py-2">
        {options.map((label, i) => (
          <button
            key={label}
            onMouseEnter={() => setCursor(i)}
            onClick={() => {
              playConfirm()
              if (success) onClear()
              else if (i === 0) onRetry()
              else onExit()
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
