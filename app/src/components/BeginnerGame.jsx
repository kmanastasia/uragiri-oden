import { useReducer } from 'react'
import { reducer, initialState } from '../game/engine.js'
import { PRESETS } from '../game/presets.js'
import SetupScreen from './SetupScreen.jsx'
import ChoiceScreen from './ChoiceScreen.jsx'
import RevealScreen from './RevealScreen.jsx'
import ResultScreen from './ResultScreen.jsx'
import EquilibriumModal from './EquilibriumModal.jsx'
import ScoreBar from './ScoreBar.jsx'

// 初心者モード（10ラウンド対戦）。onExit=タイトルへ, onGoRpg=上級モードへの送客。
// レトロ感を出すため画面遷移はハードカット。
export default function BeginnerGame({ onExit, onGoRpg }) {
  const [state, dispatch] = useReducer(reducer, initialState)
  const preset = state.presetId ? PRESETS[state.presetId] : null
  const last = state.history[state.history.length - 1]

  return (
    <div className="min-h-screen w-full bg-nes-black">
      <div className="mx-auto flex min-h-screen max-w-md flex-col">
        {state.screen !== 'setup' && preset && (
          <ScoreBar
            round={state.round}
            totalP={state.totalP}
            totalB={state.totalB}
            unit={preset.unit}
          />
        )}

        {state.screen === 'setup' && (
          <SetupScreen
            onStart={(presetId, botId) => dispatch({ type: 'START', presetId, botId })}
            onExit={onExit}
          />
        )}

        {state.screen === 'choice' && preset && (
          <ChoiceScreen
            preset={preset}
            botId={state.botId}
            round={state.round}
            onChoose={(action) => dispatch({ type: 'CHOOSE', action })}
          />
        )}

        {state.screen === 'reveal' && preset && state.pending && (
          <RevealScreen
            preset={preset}
            pending={state.pending}
            onDone={() => dispatch({ type: 'COMMIT' })}
          />
        )}

        {state.screen === 'result' && preset && last && (
          <ResultScreen
            preset={preset}
            last={last}
            round={state.round}
            totalP={state.totalP}
            totalB={state.totalB}
            keysEnabled={!state.showEqModal}
            onNext={() => dispatch({ type: 'NEXT' })}
            onExplain={() => dispatch({ type: 'OPEN_MODAL' })}
          />
        )}
      </div>

      {preset && (
        <EquilibriumModal
          open={state.showEqModal}
          preset={preset}
          sessionOver={state.sessionOver}
          totalP={state.totalP}
          totalB={state.totalB}
          onClose={() => dispatch({ type: 'CLOSE_MODAL' })}
          onReplay={() => dispatch({ type: 'REPLAY' })}
          onToSetup={() => dispatch({ type: 'TO_SETUP' })}
          onGoRpg={onGoRpg}
        />
      )}
    </div>
  )
}
