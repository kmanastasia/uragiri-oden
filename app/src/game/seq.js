// 逐次ゲーム（じゅんばんモード）のプリセットとソルバー。
// ゲームの木: node = { player: 0(自分)|1(相手), prompt, options: [{ key, label, emoji, leaf?|next? }] }
// leaf = { self, opp }。部分ゲーム完全均衡(SPE)は solveTree が後ろ向き帰納法で自動算出する
// （equilibrium.js と同じく正解はハードコードしない = 利得を変えても自動追従）。

export const SEQ_TOTAL_ROUNDS = 5

export const SEQ_PRESETS = {
  trust: {
    id: 'trust',
    title: 'しんらいおでん',
    subtitle: '信頼ゲーム（逐次）',
    story:
      '具材を相手の鍋にあずけると、出汁がしみて価値が2倍に。だが返してくれるかは……相手しだい。',
    unit: '点',
    root: {
      player: 0,
      prompt: '具材を どうする？',
      options: [
        { key: 'keep', label: 'じぶんで食べる', emoji: '🍢', leaf: { self: 2, opp: 2 } },
        {
          key: 'trust',
          label: '相手に あずける',
          emoji: '🤝',
          next: {
            player: 1,
            prompt: 'あずかった相手は…',
            options: [
              { key: 'share', label: '山分けして返す', emoji: '😇', leaf: { self: 4, opp: 4 } },
              { key: 'steal', label: '独り占めする', emoji: '😈', leaf: { self: 0, opp: 6 } },
            ],
          },
        },
      ],
    },
    opponents: [
      {
        id: 'rational',
        name: 'ドライな商人',
        tagline: '損得だけで動く。情はない。（合理的）',
        behavior: 'rational',
        sprite: 'rina',
      },
      {
        id: 'giri',
        name: '義理堅い職人',
        tagline: '「山分けする」と言ったら必ず守る。（感情型）',
        behavior: 'fixed',
        fixedKeys: ['share'],
        sprite: 'ganzou',
      },
    ],
    equilibriumNote:
      '後ろから読むと──合理的な相手は「独り占め(6点)」＞「山分け(4点)」なので必ず独り占め。それを読んだ自分は「あずけない(2点)」を選ぶ。これが部分ゲーム完全均衡。山分け(4,4)のほうが2人とも幸せなのに、信頼だけでは届かない。約束を守る相手（or 契約・評判の仕組み）がいて初めて(4,4)に届く。',
  },

  entry: {
    id: 'entry',
    title: 'おでん屋 参入ゲーム',
    subtitle: '空脅しを見抜け（逐次）',
    story:
      '商店街に屋台を出したい新米のキミ。老舗は「出店したら値下げ戦争だ！」と脅してくるが……本当にやるのか？',
    unit: '両',
    root: {
      player: 0,
      prompt: '屋台を どうする？',
      options: [
        { key: 'out', label: 'やめておく', emoji: '🏠', leaf: { self: 2, opp: 6 } },
        {
          key: 'enter',
          label: '出店する',
          emoji: '🔥',
          next: {
            player: 1,
            prompt: '老舗の おやじは…',
            options: [
              { key: 'accept', label: '共存する', emoji: '🤝', leaf: { self: 5, opp: 3 } },
              { key: 'fight', label: '値下げ戦争', emoji: '⚔️', leaf: { self: 0, opp: 1 } },
            ],
          },
        },
      ],
    },
    opponents: [
      {
        id: 'rational',
        name: 'そろばん老舗',
        tagline: '脅しはするが、いざとなれば損得で動く。（合理的）',
        behavior: 'rational',
        sprite: 'fukurou',
      },
      {
        id: 'iji',
        name: '意地っ張り老舗',
        tagline: '損してでも脅しを実行する。（感情型）',
        behavior: 'fixed',
        fixedKeys: ['fight'],
        sprite: 'taro',
      },
    ],
    equilibriumNote:
      '「出店したら戦争だ」は脅しだが、後ろから読むと──いざ出店されたら老舗は「共存(3両)」＞「戦争(1両)」で共存を選ぶしかない。つまり実行する気のない“空脅し”。だから均衡は「出店→共存」。ただし相手が本当に意地っ張り（非合理）なら脅しは現実になる──相手のタイプを読むことまで含めてゲーム理論。',
  },
}

export const SEQ_PRESET_LIST = [SEQ_PRESETS.trust, SEQ_PRESETS.entry]

// 後ろ向き帰納法。各ノードの最適手と均衡利得を返す。
// 返り値: { payoff: {self,opp}, path: [key,...], choices: Map的 { [nodePath]: bestKey } }
export function solveTree(node, nodePath = 'root') {
  const choices = {}
  const walk = (n, p) => {
    let best = null
    n.options.forEach((opt) => {
      const value = opt.leaf ? { payoff: opt.leaf, path: [] } : walk(opt.next, `${p}.${opt.key}`)
      const mine = n.player === 0 ? value.payoff.self : value.payoff.opp
      if (!best || mine > best.mine) {
        best = { mine, key: opt.key, payoff: value.payoff, path: [opt.key, ...value.path] }
      }
    })
    choices[p] = best.key
    return { payoff: best.payoff, path: best.path }
  }
  const result = walk(node, nodePath)
  return { ...result, choices }
}

// 相手（後手）の手を決める。rational=後ろ向き帰納法 / fixed=固定行動（感情型）。
export function opponentChoice(opponent, node, nodePath) {
  if (opponent.behavior === 'fixed') {
    const hit = node.options.find((o) => opponent.fixedKeys.includes(o.key))
    if (hit) return hit.key
  }
  const { choices } = solveTree(node, nodePath)
  return choices[nodePath]
}
