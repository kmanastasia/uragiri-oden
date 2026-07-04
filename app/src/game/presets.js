// 2×2 汎用対戦エンジンの題材プリセット。
// 行 = プレイヤーの手, 列 = bot の手。各セルは { self, opp } = (自分の利得, 相手の利得)。
// action index: 0 / 1（意味は preset.actions で定義）。

export const PRESETS = {
  // ステージ1: 反復囚人のジレンマ（純粋均衡は1つ = 両者裏切り）
  prisoners: {
    id: 'prisoners',
    title: '裏切りおでん',
    subtitle: '反復囚人のジレンマ',
    story:
      '2人で1つのおでん鍋。分け合えば両者そこそこ幸せ。だが独り占め（裏切り）を狙うと…？',
    // actions[0] = 協力, actions[1] = 裏切り
    actions: [
      { key: 'coop', label: '分け合う', short: '協力', kind: 'coop', emoji: '🍢' },
      { key: 'defect', label: '独り占め', short: '裏切り', kind: 'defect', emoji: '😈' },
    ],
    // payoff[playerAction][botAction] = { self, opp }
    payoff: [
      [ { self: 3, opp: 3 }, { self: 0, opp: 5 } ], // player 協力
      [ { self: 5, opp: 0 }, { self: 1, opp: 1 } ], // player 裏切り
    ],
    unit: '点',
    // bot 戦略パラメータ
    botParams: {
      stubbornAction: 1, // AlwaysDefect / 報復時に選ぶ手 = 裏切り
      firstMove: 0,      // 初手 = 協力
      betrayAction: 1,   // これをプレイヤーが打つと「裏切られた」= 裏切り
    },
    // 演出用: この状況を「裏切り」として betray SE を鳴らすか
    isBetrayal: (playerAction, botAction) => botAction === 1,
    equilibriumNote:
      'どちらも「相手がどう出ても、裏切った方が得」。だから毎回そろって裏切りに落ちる——これがナッシュ均衡。協力(3,3)の方が2人とも幸せなのに、そこには留まれないのがジレンマ。',
  },

  // ステージ2: 男女の争い（純粋均衡が2つ = 調整問題）
  battle: {
    id: 'battle',
    title: '今夜どっち',
    subtitle: 'Battle of the Sexes（複数均衡）',
    story:
      '2人で外食。あなたは焼肉、相手はイタリアンが好き。でも「別々の店」だけは避けたい。さて、そろえられる？',
    // actions[0] = 焼肉, actions[1] = イタリアン
    actions: [
      { key: 'yakiniku', label: '焼肉', short: '焼肉', kind: 'coop', emoji: '🥩' },
      { key: 'italian', label: 'イタリアン', short: 'イタリアン', kind: 'defect', emoji: '🍝' },
    ],
    payoff: [
      [ { self: 2, opp: 1 }, { self: 0, opp: 0 } ], // player 焼肉
      [ { self: 0, opp: 0 }, { self: 1, opp: 2 } ], // player イタリアン
    ],
    unit: '満足度',
    botParams: {
      stubbornAction: 1, // bot の好み = イタリアン
      firstMove: 1,      // 初手 = 自分の好み（イタリアン）
      betrayAction: 0,   // プレイヤーが焼肉を押し通す = bot にとっての「裏切り」
    },
    // 食い違い（不一致）を betray 扱いにする
    isBetrayal: (playerAction, botAction) => playerAction !== botAction,
    equilibriumNote:
      'そろえば2人とも幸せ、バラバラだと2人とも損。だから「両者焼肉」も「両者イタリアン」も安定した均衡——ナッシュ均衡は1つとは限らない。問題は「どっちにそろえるか」を決める調整の難しさ。',
  },
}

export const PRESET_LIST = [PRESETS.prisoners, PRESETS.battle]
