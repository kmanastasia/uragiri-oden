import { useEffect, useState } from 'react'
import PixelSprite from '../ui/PixelSprite.jsx'
import { useGameKeys, useMenuCursor } from '../ui/useKeys.js'
import { tileBg } from '../ui/tiles.js'
import { loadProgress } from '../rpg/progress.js'
import { NORMAL_NPCS } from '../rpg/npcs.js'
import { unlockAudio, playConfirm, playCancel, playText } from '../game/sound.js'

// タイトル画面: PRESS START → オープニング（ゲーム導入風の説明）→ モード選択メニュー。
// Z・Enter=けってい / X=とばす・もどる / タップ対応。
export default function HomeScreen({ onSelect }) {
  const [stage, setStage] = useState('title') // 'title' | 'story' | 'menu'

  const start = () => {
    unlockAudio()
    playConfirm()
    setStage('story')
  }

  return (
    <div className="mx-auto flex min-h-screen max-w-md flex-col overflow-hidden">
      {stage === 'title' && <TitleStage onStart={start} />}
      {stage === 'story' && (
        <OpeningStory
          onFinish={() => setStage('menu')}
          onSkip={() => {
            playCancel()
            setStage('menu')
          }}
        />
      )}
      {stage === 'menu' && <MenuStage onSelect={onSelect} onBack={() => setStage('title')} />}
    </div>
  )
}

function TitleStage({ onStart }) {
  useGameKeys({ confirm: onStart })

  return (
    <button
      onClick={onStart}
      className="flex min-h-screen w-full flex-col items-center justify-between text-left"
    >
      {/* ロゴ */}
      <div className="flex flex-1 flex-col items-center justify-center px-6 text-center">
        <p className="mb-3 font-arcade text-[9px] tracking-widest text-nes-blue">
          NASH EQUILIBRIUM QUEST
        </p>
        <h1
          className="text-5xl font-bold leading-tight text-nes-yellow"
          style={{ textShadow: '4px 4px 0 #A83000' }}
        >
          裏切り
          <br />
          おでん
        </h1>
        <div className="mt-5 animate-pxbob">
          <PixelSprite name="oden" size={72} />
        </div>
        <p className="mt-6 font-arcade text-[10px] text-nes-white animate-pxblink">
          - PRESS START -
        </p>
        <p className="mt-2 text-[11px] text-nes-gray">Zキー / タップ でスタート</p>
      </div>

      {/* 画面下の森（NES風デコレーション） */}
      <ForestStrip />
    </button>
  )
}

// ゲーム導入風オープニング。ページごとにタイプライター表示、Z=すすむ / X=とばす。
const STORY_PAGES = [
  {
    sprite: 'oden',
    text: 'ここは かけひきの世界。\nすべての出会いは 「ゲーム」──',
  },
  {
    sprite: 'slime',
    text: 'たがいが 自分の得だけを考えて、\n最善の手を 選び合う。\n\nそうして たどりつく先に、\n「もう だれも動けない場所」がある。',
  },
  {
    sprite: 'crown',
    text: 'その名は──「ナッシュ均衡」。\n\nひとりで抜け出そうとすると 損をする。\nだから みんな そこに留まりつづける、\nふしぎな均衡点。',
  },
  {
    sprite: 'hero_down',
    text: 'きみの使命は、どんな駆け引きからも\nこの均衡を 見抜くこと。\n\n同時ゲームで「体」で感じ、\n逐次ゲームで「先読み」を おぼえ、\n均衡の村で「目」を きたえよう。',
  },
]
const CHAR_INTERVAL = 30

function OpeningStory({ onFinish, onSkip }) {
  const [page, setPage] = useState(0)
  const [shown, setShown] = useState(0)
  const current = STORY_PAGES[page]
  const typing = shown < current.text.length
  const lastPage = page >= STORY_PAGES.length - 1

  useEffect(() => {
    if (!typing) return undefined
    let tick = 0
    const t = setInterval(() => {
      tick += 1
      if (tick % 2 === 0) playText()
      setShown((n) => Math.min(n + 1, current.text.length))
    }, CHAR_INTERVAL)
    return () => clearInterval(t)
  }, [page, typing, current])

  const advance = () => {
    if (typing) {
      setShown(current.text.length)
    } else if (!lastPage) {
      setPage((p) => p + 1)
      setShown(0)
    } else {
      playConfirm()
      onFinish()
    }
  }

  useGameKeys({ confirm: advance, cancel: onSkip })

  return (
    <button onClick={advance} className="flex min-h-screen w-full flex-col text-left">
      <div className="flex flex-1 flex-col items-center justify-center px-6 text-center">
        <div className="mb-6 animate-pxbob">
          <PixelSprite name={current.sprite} size={64} />
        </div>
        <p className="min-h-[9rem] whitespace-pre-line text-sm leading-loose text-nes-white">
          {current.text.slice(0, shown)}
          {!typing && (
            <span className="ml-1 animate-pxblink text-nes-yellow">{lastPage ? '▶' : '▼'}</span>
          )}
        </p>
        {!typing && lastPage && (
          <p className="mt-4 font-arcade text-[9px] text-nes-yellow animate-pxblink">
            - QUEST START -
          </p>
        )}
      </div>

      <div className="flex items-center justify-between px-5 pb-5">
        <span className="font-arcade text-[8px] text-nes-gray">
          {page + 1}/{STORY_PAGES.length}
        </span>
        <span className="text-[11px] text-nes-gray">Z:すすむ　X:とばす</span>
      </div>
    </button>
  )
}

// タイトル下部の森ストリップ: 樹木タイル1列 + 草地 + 主人公が立っている
function ForestStrip() {
  const tiles = Array.from({ length: 10 })
  return (
    <div className="relative w-full">
      <div className="flex">
        {tiles.map((_, i) => (
          <div
            key={`t${i}`}
            className="h-10 flex-1"
            style={{ backgroundImage: tileBg('tree'), backgroundSize: '100% 100%' }}
          />
        ))}
      </div>
      <div className="flex">
        {tiles.map((_, i) => (
          <div
            key={`g${i}`}
            className="h-10 flex-1"
            style={{ backgroundImage: tileBg('grass'), backgroundSize: '100% 100%' }}
          />
        ))}
      </div>
      <div className="absolute bottom-1 left-1/2 -translate-x-1/2">
        <PixelSprite name="hero_down" size={34} />
      </div>
    </div>
  )
}

function MenuStage({ onSelect, onBack }) {
  const progress = loadProgress()
  const clearedCount = progress.cleared.filter((id) => id !== 'fukurou').length

  const items = [
    {
      key: 'beginner',
      sprite: 'slime',
      title: 'しょしんしゃモード',
      desc: '同時ゲーム。botと10回戦で均衡を体で覚える',
      badge: null,
    },
    {
      key: 'seq',
      sprite: 'taro',
      title: 'じゅんばんモード',
      desc: '逐次ゲーム。後ろから読んで空脅しを見抜く',
      badge: 'NEW',
    },
    {
      key: 'rpg',
      sprite: 'fukurou',
      title: 'じょうきゅうモード',
      desc: '均衡の村で利得表クイズに挑む',
      badge: clearedCount > 0 ? `むらびと ${clearedCount}/${NORMAL_NPCS.length}` : null,
    },
  ]

  const [cursor, setCursor] = useMenuCursor({
    length: items.length,
    onConfirm: (i) => onSelect(items[i].key),
    onCancel: onBack,
  })

  return (
    <div className="flex min-h-screen flex-col justify-center px-5">
      <h1
        className="mb-8 text-center text-3xl font-bold text-nes-yellow"
        style={{ textShadow: '3px 3px 0 #A83000' }}
      >
        裏切りおでん
      </h1>

      <div className="pixel-frame p-4">
        <p className="mb-3 font-arcade text-[9px] text-nes-blue">SELECT MODE</p>
        <div className="grid gap-3">
          {items.map((item, i) => (
            <button
              key={item.key}
              onMouseEnter={() => setCursor(i)}
              onClick={() => {
                playConfirm()
                onSelect(item.key)
              }}
              className={[
                'flex items-center gap-3 px-2 py-2 text-left',
                cursor === i ? 'bg-nes-night' : '',
              ].join(' ')}
            >
              <span
                className={['w-4 text-nes-yellow', cursor === i ? 'animate-pxblink' : 'opacity-0'].join(' ')}
              >
                ▶
              </span>
              <PixelSprite name={item.sprite} size={36} />
              <span className="flex-1">
                <span className="flex items-center gap-2">
                  <span className={cursor === i ? 'text-nes-yellow' : 'text-nes-white'}>
                    {item.title}
                  </span>
                  {item.badge && (
                    <span className="bg-nes-crimson px-1.5 py-0.5 font-arcade text-[7px] text-nes-white">
                      {item.badge}
                    </span>
                  )}
                </span>
                <span className="block text-[11px] text-nes-gray">{item.desc}</span>
              </span>
            </button>
          ))}
        </div>
      </div>

      <p className="mt-4 text-center text-[11px] text-nes-gray">
        ↑↓:えらぶ　Z:けってい　X:もどる
      </p>
    </div>
  )
}
