// ゲーム進行の状態管理（useReducer）。反復スコアは research_tech.md §3-3 準拠。
import { PRESETS } from './presets.js'
import { BOTS } from './bots.js'
import { findPureNashEquilibria, isEquilibriumCell } from './equilibrium.js'

export const TOTAL_ROUNDS = 10

export const initialState = {
  screen: 'setup', // setup | choice | reveal | result
  presetId: null,
  botId: null,
  round: 1,
  history: [], // [{ player, bot, scoreP, scoreB, isEq }]
  totalP: 0,
  totalB: 0,
  pending: null, // { player, bot, scoreP, scoreB, isEq } 公開待ちの1手
  sessionOver: false,
  showEqModal: false,
  eqReachedOnce: false,
}

export function reducer(state, action) {
  switch (action.type) {
    case 'START': {
      return {
        ...initialState,
        screen: 'choice',
        presetId: action.presetId,
        botId: action.botId,
      }
    }

    case 'CHOOSE': {
      const preset = PRESETS[state.presetId]
      const bot = BOTS[state.botId]
      const playerAction = action.action
      const botAction = bot.choose(state.history, preset)
      const cell = preset.payoff[playerAction][botAction]
      const equilibria = findPureNashEquilibria(preset.payoff)
      const isEq = isEquilibriumCell(equilibria, playerAction, botAction)
      return {
        ...state,
        screen: 'reveal',
        pending: {
          player: playerAction,
          bot: botAction,
          scoreP: cell.self,
          scoreB: cell.opp,
          isEq,
        },
      }
    }

    // 公開演出が終わってスコア確定
    case 'COMMIT': {
      if (!state.pending) return state
      const p = state.pending
      return {
        ...state,
        screen: 'result',
        history: [...state.history, p],
        totalP: state.totalP + p.scoreP,
        totalB: state.totalB + p.scoreB,
        eqReachedOnce: state.eqReachedOnce || p.isEq,
        pending: null,
      }
    }

    case 'NEXT': {
      if (state.round >= TOTAL_ROUNDS) {
        return { ...state, sessionOver: true, showEqModal: true }
      }
      return { ...state, screen: 'choice', round: state.round + 1 }
    }

    case 'OPEN_MODAL':
      return { ...state, showEqModal: true }
    case 'CLOSE_MODAL':
      return { ...state, showEqModal: false }

    // 同じ設定でもう一度
    case 'REPLAY':
      return {
        ...initialState,
        screen: 'choice',
        presetId: state.presetId,
        botId: state.botId,
      }

    // 別の題材・bot を選び直す
    case 'TO_SETUP':
      return { ...initialState }

    default:
      return state
  }
}
