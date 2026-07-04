import { useEffect, useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import VillageMap from './VillageMap.jsx'
import DialogueBox from './DialogueBox.jsx'
import QuizScreen from './QuizScreen.jsx'
import PixelSprite from '../ui/PixelSprite.jsx'
import { useGameKeys, useMenuCursor } from '../ui/useKeys.js'
import { buildClearImage, shareOrDownloadImage } from '../ui/shareImage.js'
import { getNpc, buildFukurouPreset, NPCS } from './npcs.js'
import NpcSprite from './NpcSprite.jsx'
import { loadProgress, clearNpc, isFukurouUnlocked } from './progress.js'
import { unlockAudio, playBattleStart, playFanfare, playConfirm } from '../game/sound.js'
import { shareOnX, openOfuse } from '../config.js'

// 上級RPGモードのオーケストレーター。
// screen: map → dialogue → transition(チェッカーボードワイプ) → quiz →（クリアでmap or allcleared）
export default function RpgMode({ onExit }) {
  const [progress, setProgress] = useState(() => loadProgress())
  const [screen, setScreen] = useState('map')
  const [activeId, setActiveId] = useState(null)
  const [fukurouPreset, setFukurouPreset] = useState(null)
  const [showAllCleared, setShowAllCleared] = useState(false)

  const npc = activeId ? getNpc(activeId) : null
  const preset = useMemo(() => {
    if (!npc) return null
    if (npc.id === 'fukurou') return fukurouPreset
    return npc.preset
  }, [npc, fukurouPreset])

  const selectNpc = (id) => {
    unlockAudio()
    setActiveId(id)
    if (id === 'fukurou') setFukurouPreset(buildFukurouPreset())
    setScreen('dialogue')
  }

  const startQuiz = () => {
    playBattleStart()
    setScreen('transition')
    setTimeout(() => setScreen('quiz'), 750)
  }

  const backToMap = () => {
    setActiveId(null)
    setFukurouPreset(null)
    setScreen('map')
  }

  const handleClear = (id) => {
    const next = clearNpc(id)
    setProgress(next)
    const allDone = next.titles.includes('均衡ハンター')
    if (allDone) {
      playFanfare()
      setShowAllCleared(true)
      setScreen('map')
      setActiveId(null)
      setFukurouPreset(null)
    } else {
      backToMap()
    }
  }

  return (
    <div className="min-h-screen w-full bg-nes-black">
      {screen === 'map' && (
        <VillageMap
          clearedIds={progress.cleared}
          titles={progress.titles}
          fukurouUnlocked={isFukurouUnlocked()}
          onSelect={selectNpc}
          onExit={onExit}
          active={!showAllCleared}
        />
      )}

      {screen === 'dialogue' && npc && (
        <DialogueBox
          npc={npc}
          lines={npc.dialogue.intro}
          onFinish={startQuiz}
          onCancel={backToMap}
        />
      )}

      {screen === 'quiz' && npc && preset && (
        <QuizScreen npc={npc} preset={preset} onClear={handleClear} onExit={backToMap} />
      )}

      {/* 戦闘突入トランジション（チェッカーボードワイプ） */}
      {screen === 'transition' && <CheckerWipe />}

      {/* 全クリア・エンディング演出 */}
      {showAllCleared && (
        <EndingScreen onClose={() => setShowAllCleared(false)} onExit={onExit} />
      )}
    </div>
  )
}

// NES風のチェッカーボード画面ワイプ。
function CheckerWipe() {
  const COLS = 8
  const ROWS = 12
  const cells = Array.from({ length: COLS * ROWS })
  return (
    <div className="fixed inset-0 z-50">
      <div
        className="grid h-full w-full"
        style={{
          gridTemplateColumns: `repeat(${COLS}, 1fr)`,
          gridTemplateRows: `repeat(${ROWS}, 1fr)`,
        }}
      >
        {cells.map((_, i) => {
          const x = i % COLS
          const y = Math.floor(i / COLS)
          const delay = ((x + y) % 2 === 0 ? 0 : 0.18) + (x + y) * 0.018
          return (
            <motion.div
              key={i}
              className="bg-nes-black"
              initial={{ scale: 0 }}
              animate={{ scale: 1.05 }}
              transition={{ duration: 0.16, delay, ease: 'linear' }}
            />
          )
        })}
      </div>
      <p className="absolute inset-x-0 top-1/2 -translate-y-1/2 text-center font-arcade text-[11px] text-nes-white animate-pxblink">
        BATTLE START
      </p>
    </div>
  )
}

// 全クリア・エンディング。コインの雨 + 村人勢ぞろい + SHARE / OFUSE 導線。
function EndingScreen({ onClose, onExit }) {
  const coins = Array.from({ length: 14 })
  const cast = NPCS.map((n) => n.id) // 倒した村人たち（フクロウ含む）
  const [igOpen, setIgOpen] = useState(false)

  const options = [
    { label: 'Xで シェアする', tag: 'SHARE', fn: shareOnX },
    { label: 'Instagramで シェアする', tag: 'PHOTO', fn: () => setIgOpen(true) },
    { label: 'OFUSEで さしいれる', tag: 'OFUSE', fn: openOfuse },
    { label: '村に もどる', fn: onClose },
    { label: 'タイトルへ', fn: onExit },
  ]
  const [cursor, setCursor] = useMenuCursor({
    length: options.length,
    onConfirm: (i) => options[i].fn(),
    onCancel: onExit,
    enabled: !igOpen,
  })

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-nes-black/95 px-4">
      {/* ピクセルコインの雨 */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        {coins.map((_, i) => (
          <motion.div
            key={i}
            className="absolute"
            style={{ left: `${(i * 61) % 100}%`, top: '-10%' }}
            initial={{ y: '-10%', opacity: 0 }}
            animate={{ y: '110vh', opacity: [0, 1, 1, 0] }}
            transition={{ duration: 1.8 + (i % 4) * 0.3, delay: (i % 5) * 0.12, repeat: Infinity, ease: 'linear' }}
          >
            <PixelSprite name="coin" size={16} />
          </motion.div>
        ))}
      </div>

      <div className="mx-auto flex min-h-full w-full max-w-sm flex-col items-center justify-center py-8">
        <p className="mb-3 font-arcade text-sm text-nes-yellow animate-pxblink">ALL CLEAR!</p>
        <PixelSprite name="crown" size={56} />
        <h2 className="mt-3 text-xl font-bold text-nes-yellow" style={{ textShadow: '2px 2px 0 #A83000' }}>
          称号「均衡ハンター」獲得！
        </h2>

        {/* 村人勢ぞろい（エンドロール風） */}
        <div className="mt-4 flex items-end gap-2">
          {cast.map((id, i) => (
            <motion.div
              key={id}
              initial={{ y: 12, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.3 + i * 0.18 }}
              className="animate-pxbob"
              style={{ animationDelay: `${i * 0.12}s` }}
            >
              <NpcSprite id={id} size={32} />
            </motion.div>
          ))}
          <motion.div
            initial={{ y: 12, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.3 + cast.length * 0.18 }}
          >
            <PixelSprite name="hero_down" size={36} />
          </motion.div>
        </div>

        <p className="mt-4 text-center text-sm leading-relaxed text-nes-white/90">
          村人全員を打ち破った。
          <br />
          もう君は、どんな利得表からも均衡を見抜ける。
        </p>

        {/* メニュー（SHARE / OFUSE / もどる） */}
        <div className="pixel-frame mt-5 w-full px-4 py-2">
          {options.map((o, i) => (
            <button
              key={o.label}
              onMouseEnter={() => setCursor(i)}
              onClick={() => {
                playConfirm()
                o.fn()
              }}
              className="flex w-full items-center gap-2 py-2 text-left text-sm"
            >
              <span className={['w-4 text-nes-yellow', cursor === i ? 'animate-pxblink' : 'opacity-0'].join(' ')}>
                ▶
              </span>
              <span className={['flex-1', cursor === i ? 'text-nes-yellow' : ''].join(' ')}>{o.label}</span>
              {o.tag && (
                <span
                  className={[
                    'px-1.5 py-0.5 font-arcade text-[7px]',
                    o.tag === 'SHARE' ? 'bg-nes-navy text-nes-white' : 'bg-nes-crimson text-nes-white',
                  ].join(' ')}
                >
                  {o.tag}
                </span>
              )}
            </button>
          ))}
        </div>
        <p className="mt-2 text-[11px] text-nes-gray">↑↓:えらぶ　Z:けってい</p>
      </div>

      {igOpen && <InstaShareModal onClose={() => setIgOpen(false)} />}
    </div>
  )
}

// Instagram向けシェア: クリア記念画像（Canvas生成）をプレビューし、
// モバイルは共有シート（Instagram選択可）、PCはPNG保存にフォールバック。
function InstaShareModal({ onClose }) {
  const [image, setImage] = useState(null) // { blob, dataUrl }
  const [status, setStatus] = useState('') // '' | 'downloaded' | 'shared'

  useEffect(() => {
    let alive = true
    buildClearImage().then((img) => {
      if (alive) setImage(img)
    })
    return () => {
      alive = false
    }
  }, [])

  const doShare = async () => {
    if (!image) return
    playConfirm()
    const result = await shareOrDownloadImage(image.blob)
    if (result === 'downloaded') setStatus('画像を保存した！Instagramに投稿しよう')
    else if (result === 'shared') setStatus('シェアした！')
  }

  useGameKeys({ confirm: doShare, cancel: onClose })

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-nes-black/90 px-5">
      <div className="pixel-frame w-full max-w-sm p-4 text-center">
        <p className="mb-2 font-arcade text-[9px] text-nes-blue">SHARE IMAGE</p>
        {image ? (
          <img
            src={image.dataUrl}
            alt="全クリア記念画像"
            className="mx-auto w-full max-w-[280px] border-2 border-nes-gray"
            style={{ imageRendering: 'pixelated' }}
          />
        ) : (
          <p className="py-16 text-sm text-nes-gray animate-pxblink">つくっているよ…</p>
        )}
        <p className="mt-2 min-h-[1.2rem] text-[11px] text-nes-yellow">{status}</p>
        <div className="mt-2 grid gap-2">
          <button
            disabled={!image}
            onClick={doShare}
            className="pixel-btn w-full bg-nes-crimson py-3 font-bold text-nes-white"
          >
            ▶ 画像をシェア / 保存（Z）
          </button>
          <button onClick={onClose} className="pixel-btn w-full bg-nes-gray py-2.5 text-nes-white">
            とじる（X）
          </button>
        </div>
        <p className="mt-2 text-[10px] leading-snug text-nes-gray">
          スマホ:共有シートからInstagramを選択　PC:保存した画像を投稿
        </p>
      </div>
    </div>
  )
}
