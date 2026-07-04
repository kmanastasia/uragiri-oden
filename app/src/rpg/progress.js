// 上級モードの進捗を localStorage に永続化（バックエンド不要）。
import { NORMAL_NPCS } from './npcs.js'

const KEY = 'nashRpgProgress.v1'

const empty = { cleared: [], titles: [] }

export function loadProgress() {
  if (typeof localStorage === 'undefined') return { ...empty }
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return { ...empty }
    const parsed = JSON.parse(raw)
    return {
      cleared: Array.isArray(parsed.cleared) ? parsed.cleared : [],
      titles: Array.isArray(parsed.titles) ? parsed.titles : [],
    }
  } catch {
    return { ...empty }
  }
}

function save(state) {
  if (typeof localStorage === 'undefined') return
  try {
    localStorage.setItem(KEY, JSON.stringify(state))
  } catch {
    /* 保存不可環境（プライベートモード等）では無視 */
  }
}

// 称号の判定（フラグのみ）。
function computeTitles(cleared) {
  const titles = []
  const allNpcIds = NORMAL_NPCS.map((n) => n.id).concat('fukurou')
  const allCleared = allNpcIds.every((id) => cleared.includes(id))
  if (allCleared) titles.push('均衡ハンター')
  return titles
}

export function clearNpc(id) {
  const state = loadProgress()
  if (!state.cleared.includes(id)) state.cleared.push(id)
  state.titles = computeTitles(state.cleared)
  save(state)
  return state
}

export function isCleared(id) {
  return loadProgress().cleared.includes(id)
}

// フクロウ翁（隠しボス）の出現条件: 通常NPC①〜④を全クリア。
export function isFukurouUnlocked() {
  const cleared = loadProgress().cleared
  return NORMAL_NPCS.every((n) => cleared.includes(n.id))
}

export function resetProgress() {
  save({ ...empty })
  return { ...empty }
}
