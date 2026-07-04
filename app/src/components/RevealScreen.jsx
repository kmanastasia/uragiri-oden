import { useEffect, useState } from 'react'
import { playBetray, playBlip } from '../game/sound.js'

// S3: 同時公開。「せーの…」→ 白フラッシュ1コマ → パカッと即時公開（NES風ハードカット）。
// 裏切り/食い違い発生時は画面シェイク + ブザーSE。
export default function RevealScreen({ preset, pending, onDone }) {
  const [phase, setPhase] = useState('wait') // wait → flash → open
  const playerAction = preset.actions[pending.player]
  const botAction = preset.actions[pending.bot]
  const betrayal = preset.isBetrayal(pending.player, pending.bot)

  useEffect(() => {
    const t1 = setTimeout(() => {
      setPhase('flash')
      playBlip()
    }, 900)
    const t2 = setTimeout(() => {
      setPhase('open')
      if (betrayal) playBetray()
    }, 1000)
    const t3 = setTimeout(() => onDone(), 2300)
    return () => {
      clearTimeout(t1)
      clearTimeout(t2)
      clearTimeout(t3)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const open = phase === 'open'

  return (
    <div
      className={[
        'mx-auto flex min-h-full max-w-md flex-col items-center justify-center px-4 py-8',
        open && betrayal ? 'animate-pxshake' : '',
      ].join(' ')}
    >
      {phase === 'flash' && <div className="fixed inset-0 z-40 bg-nes-white" />}

      <p className="mb-6 font-arcade text-[10px] text-nes-white">
        {open ? 'OPEN!' : <span className="animate-pxblink">READY…</span>}
      </p>

      <div className="flex items-center gap-4">
        <RevealCard label="あなた" action={playerAction} open={open} color="text-nes-lime" />
        <span className="font-arcade text-sm text-nes-gray">VS</span>
        <RevealCard label="あいて" action={botAction} open={open} color="text-nes-red" />
      </div>

      {open && betrayal && (
        <p className="mt-6 border-2 border-nes-red bg-nes-night px-4 py-1.5 text-sm font-bold text-nes-red">
          ⚡ {preset.id === 'battle' ? 'くいちがい発生！' : 'うらぎり検知！'}
        </p>
      )}
    </div>
  )
}

function RevealCard({ label, action, open, color }) {
  return (
    <div className="flex flex-col items-center gap-2">
      <span className={['text-xs', color].join(' ')}>{label}</span>
      <div className="pixel-frame flex h-32 w-24 flex-col items-center justify-center gap-1">
        {open ? (
          <>
            <span className="text-4xl leading-none">{action.emoji}</span>
            <span className="text-xs">{action.short}</span>
          </>
        ) : (
          <span className="animate-pxblink font-arcade text-xl text-nes-gray">?</span>
        )}
      </div>
    </div>
  )
}
