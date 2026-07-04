import { motion, AnimatePresence } from 'framer-motion'
import PixelSprite from '../ui/PixelSprite.jsx'
import { useMenuCursor } from '../ui/useKeys.js'
import { findPureNashEquilibria } from '../game/equilibrium.js'
import { playConfirm } from '../game/sound.js'

// S5: 均衡発見演出 + 解説ウィンドウ。
// sessionOver=true のときは最終スコア + リプレイ導線、mid-game は解説 + 閉じるのみ。
export default function EquilibriumModal({
  open,
  preset,
  sessionOver,
  totalP,
  totalB,
  onClose,
  onReplay,
  onToSetup,
  onGoRpg,
}) {
  const eqCount = findPureNashEquilibria(preset.payoff).length

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-50 flex items-center justify-center bg-nes-black/80 px-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.12 }}
          onClick={onClose}
        >
          {sessionOver && <CoinRain />}
          <div
            className="pixel-frame relative w-full max-w-sm p-5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-2 flex justify-center">
              <PixelSprite name="crown" size={40} />
            </div>
            <h2 className="mb-1 text-center text-lg font-bold text-nes-yellow" style={{ textShadow: '2px 2px 0 #A83000' }}>
              {sessionOver ? '全10ラウンド終了！' : 'ナッシュ均衡とは'}
            </h2>
            <p className="mb-3 text-center text-[11px] text-nes-blue">
              {preset.title}・純粋均衡は{eqCount}つ
            </p>

            <p className="mb-4 border-2 border-nes-gray bg-nes-night p-3 text-sm leading-relaxed">
              {preset.equilibriumNote}
            </p>

            {sessionOver && (
              <div className="mb-4 flex items-center justify-center gap-4 border-2 border-nes-gray bg-nes-night py-2.5 font-arcade text-[10px]">
                <span className="text-nes-lime">YOU {totalP}</span>
                <span className="text-nes-gray">-</span>
                <span className="text-nes-red">CPU {totalB}</span>
              </div>
            )}

            {sessionOver ? (
              <EndMenu onReplay={onReplay} onToSetup={onToSetup} onGoRpg={onGoRpg} />
            ) : (
              <CloseMenu onClose={onClose} />
            )}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

function EndMenu({ onReplay, onToSetup, onGoRpg }) {
  const options = [
    { label: 'もういちど あそぶ', fn: onReplay },
    { label: 'べつのステージ・あいてで', fn: onToSetup },
    ...(onGoRpg ? [{ label: '均衡の村へ挑戦（上級）', fn: onGoRpg }] : []),
  ]
  const [cursor, setCursor] = useMenuCursor({
    length: options.length,
    onConfirm: (i) => options[i].fn(),
  })
  return (
    <div className="grid gap-0.5">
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
  )
}

function CloseMenu({ onClose }) {
  useMenuCursor({ length: 1, onConfirm: onClose, onCancel: onClose })
  return (
    <button
      onClick={() => {
        playConfirm()
        onClose()
      }}
      className="pixel-btn w-full bg-nes-yellow py-3 font-bold text-nes-black"
    >
      ▶ たいせんに もどる（Z）
    </button>
  )
}

// ピクセルコインが舞う演出
function CoinRain() {
  const coins = Array.from({ length: 16 })
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden">
      {coins.map((_, i) => {
        const left = (i * 53) % 100
        const delay = (i % 6) * 0.15
        const dur = 1.6 + (i % 5) * 0.25
        return (
          <motion.div
            key={i}
            className="absolute"
            style={{ left: `${left}%`, top: '-10%' }}
            initial={{ y: '-10%', opacity: 0 }}
            animate={{ y: '110vh', opacity: [0, 1, 1, 0] }}
            transition={{ duration: dur, delay, repeat: Infinity, ease: 'linear' }}
          >
            <PixelSprite name="coin" size={14} />
          </motion.div>
        )
      })}
    </div>
  )
}
