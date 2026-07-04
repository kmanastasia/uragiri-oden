import { useState } from 'react'
import HomeScreen from './components/HomeScreen.jsx'
import BeginnerGame from './components/BeginnerGame.jsx'
import SeqGame from './components/seq/SeqGame.jsx'
import RpgMode from './rpg/RpgMode.jsx'

// トップのモードルーター: home（タイトル画面）/ beginner（同時ゲーム10R対戦）/
// seq（逐次ゲーム）/ rpg（村クイズ）。
// レトロゲームらしくフェードなしのハードカットで切り替え、CRT風スキャンラインを全画面に重ねる。
export default function App() {
  const [mode, setMode] = useState('home')

  return (
    <div className="min-h-screen bg-nes-black font-pixel text-nes-white">
      {mode === 'home' && <HomeScreen onSelect={setMode} />}
      {mode === 'beginner' && (
        <BeginnerGame onExit={() => setMode('home')} onGoRpg={() => setMode('rpg')} />
      )}
      {mode === 'seq' && <SeqGame onExit={() => setMode('home')} />}
      {mode === 'rpg' && <RpgMode onExit={() => setMode('home')} />}
      <div className="scanlines" />
    </div>
  )
}
