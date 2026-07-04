// 効果音は Web Audio API で合成（外部音源ファイル不要）。
//  - 均衡達成音（カチッ = 施錠SE）/ 裏切り検知SE
//  - レトロRPG用: カーソル移動 / けってい / 足音 / 会話文字送り / クリアファンファーレ / 戦闘突入

let ctx = null

function getCtx() {
  if (typeof window === 'undefined') return null
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext
    if (!AC) return null
    ctx = new AC()
  }
  if (ctx.state === 'suspended') ctx.resume()
  return ctx
}

function tone(ac, { freq, start, dur, type = 'sine', gain = 0.2, slideTo }) {
  const osc = ac.createOscillator()
  const g = ac.createGain()
  osc.type = type
  osc.frequency.setValueAtTime(freq, start)
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, start + dur)
  g.gain.setValueAtTime(0.0001, start)
  g.gain.exponentialRampToValueAtTime(gain, start + 0.01)
  g.gain.exponentialRampToValueAtTime(0.0001, start + dur)
  osc.connect(g)
  g.connect(ac.destination)
  osc.start(start)
  osc.stop(start + dur + 0.02)
}

// 均衡達成音: カチッ→澄んだ和音（施錠が決まる感じ）
export function playEquilibrium() {
  const ac = getCtx()
  if (!ac) return
  const t = ac.currentTime
  // カチッ（短いクリック）
  tone(ac, { freq: 1400, start: t, dur: 0.05, type: 'square', gain: 0.12 })
  // 澄んだ2音（C6→G6 上昇）
  tone(ac, { freq: 1046, start: t + 0.06, dur: 0.16, type: 'triangle', gain: 0.18 })
  tone(ac, { freq: 1568, start: t + 0.16, dur: 0.28, type: 'triangle', gain: 0.2 })
}

// 裏切り検知SE: 低く不穏に滑り落ちるブザー
export function playBetray() {
  const ac = getCtx()
  if (!ac) return
  const t = ac.currentTime
  tone(ac, { freq: 320, start: t, dur: 0.22, type: 'sawtooth', gain: 0.16, slideTo: 120 })
  tone(ac, { freq: 160, start: t + 0.04, dur: 0.2, type: 'square', gain: 0.1, slideTo: 80 })
}

// カーソル移動音（ピッ）
export function playBlip() {
  const ac = getCtx()
  if (!ac) return
  tone(ac, { freq: 1150, start: ac.currentTime, dur: 0.035, type: 'square', gain: 0.06 })
}

// けってい音（ピロッ = 2音上昇）
export function playConfirm() {
  const ac = getCtx()
  if (!ac) return
  const t = ac.currentTime
  tone(ac, { freq: 660, start: t, dur: 0.06, type: 'square', gain: 0.09 })
  tone(ac, { freq: 990, start: t + 0.06, dur: 0.09, type: 'square', gain: 0.09 })
}

// キャンセル音（ブッ = 低い1音）
export function playCancel() {
  const ac = getCtx()
  if (!ac) return
  tone(ac, { freq: 240, start: ac.currentTime, dur: 0.08, type: 'square', gain: 0.07 })
}

// 足音（コッ）
export function playStep() {
  const ac = getCtx()
  if (!ac) return
  tone(ac, { freq: 150, start: ac.currentTime, dur: 0.03, type: 'square', gain: 0.035 })
}

// 会話の文字送り音（カタカタ）
export function playText() {
  const ac = getCtx()
  if (!ac) return
  tone(ac, { freq: 520, start: ac.currentTime, dur: 0.018, type: 'square', gain: 0.025 })
}

// クリアファンファーレ（8bit和音上昇）
export function playFanfare() {
  const ac = getCtx()
  if (!ac) return
  const t = ac.currentTime
  const notes = [523, 659, 784, 1046]
  notes.forEach((f, i) => {
    tone(ac, { freq: f, start: t + i * 0.11, dur: i === notes.length - 1 ? 0.4 : 0.12, type: 'square', gain: 0.12 })
  })
  tone(ac, { freq: 1318, start: t + 0.55, dur: 0.3, type: 'triangle', gain: 0.1 })
}

// 戦闘突入音（ギュイーン = 下降スイープ）
export function playBattleStart() {
  const ac = getCtx()
  if (!ac) return
  const t = ac.currentTime
  tone(ac, { freq: 900, start: t, dur: 0.32, type: 'sawtooth', gain: 0.1, slideTo: 180 })
  tone(ac, { freq: 1400, start: t + 0.05, dur: 0.3, type: 'square', gain: 0.06, slideTo: 260 })
}

// ユーザー操作起点で AudioContext をアンロックする（モバイル対策）
export function unlockAudio() {
  getCtx()
}
