// モバイル用十字キー（レトロゲーム機の十字ボタン風）。キーボードと同一ハンドラを叩く。
// onMove(dir): 'up'|'down'|'left'|'right'
export default function Dpad({ onMove }) {
  return (
    <div className="grid select-none grid-cols-3 grid-rows-3">
      <span />
      <PadButton label="▲" onPress={() => onMove('up')} />
      <span />

      <PadButton label="◀" onPress={() => onMove('left')} />
      <div className="pixel-btn flex h-12 w-12 items-center justify-center bg-nes-gray">
        <span className="h-2 w-2 bg-nes-black/60" />
      </div>
      <PadButton label="▶" onPress={() => onMove('right')} />

      <span />
      <PadButton label="▼" onPress={() => onMove('down')} />
      <span />
    </div>
  )
}

function PadButton({ label, onPress }) {
  return (
    <button
      onPointerDown={(e) => {
        e.preventDefault()
        onPress()
      }}
      className="pixel-btn flex h-12 w-12 items-center justify-center bg-nes-gray text-lg text-nes-white"
    >
      {label}
    </button>
  )
}
