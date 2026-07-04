// 上級RPGクイズモードの村人NPC定義。
// 利得表・台本は quiz_content.md §1 を正とする。各NPCは PayoffMatrix / equilibrium.js と
// 互換の preset（actions + payoff + unit）を持ち、クイズ正解は equilibrium.js が自動算出する
// （正解はハードコードしない = 利得表を変えても自動追従）。

// payoff[playerRow][opponentCol] = { self, opp }
// theme: 'pd' = 囚人のジレンマ系, 'bos' = Battle of Sexes系（複数均衡・均衡数設問あり）

export const NPCS = [
  {
    id: 'ganzou',
    name: '鍛冶屋ガンゾウ',
    sprite: '🐻',
    difficulty: 1,
    theme: 'pd',
    askCount: false,
    preset: {
      id: 'npc-ganzou',
      title: 'ガンゾウの分け前',
      unit: '点',
      actions: [
        { key: 'coop', short: '協力', emoji: '🤝', kind: 'coop' },
        { key: 'defect', short: '裏切り', emoji: '😈', kind: 'defect' },
      ],
      payoff: [
        [ { self: 4, opp: 4 }, { self: 0, opp: 5 } ],
        [ { self: 5, opp: 0 }, { self: 2, opp: 2 } ],
      ],
    },
    dialogue: {
      intro: [
        'わしと仕事を分けるか、独り占めするか……お前ならどうする？',
        '答え次第で打つ武器の質が変わるがな。',
      ],
      correct: 'フン、話が分かるやつだ。均衡ってのはな、"得なのに抜け出せない"ってことよ。',
      wrong: '甘いな。裏切りの方が得に見えても、相手も同じこと考えとるんじゃ。もう一度頭を冷やせ。',
    },
  },
  {
    id: 'rina',
    name: '行商人リナ＆モモ',
    sprite: '💰',
    difficulty: 3,
    theme: 'pd',
    askCount: false,
    preset: {
      id: 'npc-rina',
      title: '姉妹の山分け',
      unit: '両',
      actions: [
        { key: 'coop', short: '協力', emoji: '🤝', kind: 'coop' },
        { key: 'defect', short: '裏切り', emoji: '😈', kind: 'defect' },
      ],
      payoff: [
        [ { self: 3, opp: 3 }, { self: 0, opp: 10 } ],
        [ { self: 10, opp: 0 }, { self: 1, opp: 1 } ],
      ],
    },
    dialogue: {
      intro: [
        'リナ「ねえ、この商売、山分けする？　それとも……こっそり独り占めしちゃう？」',
        'モモ「お姉ちゃん、やめてよそういうの……！」',
      ],
      correct: 'リナ「あら、見抜かれちゃった。10両の誘惑に負けなかったのね。」',
      wrong: 'リナ「残念、10両につられたわね。……でもそれ、相手も同じこと考えてるのよ？」',
    },
  },
  {
    id: 'shizu',
    name: '占い師シズ＆ミズ',
    sprite: '🔮',
    difficulty: 2,
    theme: 'bos',
    askCount: true,
    preset: {
      id: 'npc-shizu',
      title: '占いの流儀',
      unit: '満足',
      actions: [
        { key: 'star', short: '星占い', emoji: '⭐', kind: 'coop' },
        { key: 'tarot', short: 'タロット', emoji: '🃏', kind: 'defect' },
      ],
      payoff: [
        [ { self: 2, opp: 1 }, { self: 0, opp: 0 } ],
        [ { self: 0, opp: 0 }, { self: 1, opp: 2 } ],
      ],
    },
    dialogue: {
      intro: [
        'シズ「今日はどっちの占いで占う？」',
        'ミズ「合わせてくれてもいいのに……」',
      ],
      correct: 'シズ＆ミズ「息ぴったり！　これぞ"占い"じゃなくて"合わせ"の力ね。」',
      wrong: 'シズ「あー、また噛み合わなかった……均衡は一つじゃないのよ、これが厄介なところ。」',
    },
  },
  {
    id: 'taro',
    name: '旅芸人タロ＆ハナ',
    sprite: '🎭',
    difficulty: 4,
    theme: 'bos',
    askCount: true,
    preset: {
      id: 'npc-taro',
      title: '今日の演目',
      unit: '喝采',
      actions: [
        { key: 'sword', short: '剣舞', emoji: '⚔️', kind: 'coop' },
        { key: 'opera', short: '歌劇', emoji: '🎶', kind: 'defect' },
      ],
      // 非対称BoS: 剣舞一致(3,1)=夫得 / 歌劇一致(1,4)=妻大得 / すれ違い(0,0)。均衡は2つ・得は非対称。
      payoff: [
        [ { self: 3, opp: 1 }, { self: 0, opp: 0 } ],
        [ { self: 0, opp: 0 }, { self: 1, opp: 4 } ],
      ],
    },
    dialogue: {
      intro: [
        'タロ「今日は剣舞で行くぞ！」',
        'ハナ「……いつも私が折れてる気がするんだけど。」',
      ],
      correct: 'ハナ「あら、ちゃんと見抜いてくれるのね。均衡は"公平"とは限らないのよ。」',
      wrong: 'タロ「惜しい！　一致さえすればいいってもんじゃない、"得の大きさ"まで見るんじゃ。」',
    },
  },
  {
    id: 'fukurou',
    name: '謎の旅人フクロウ翁',
    sprite: '🦉',
    difficulty: 5,
    theme: 'mix',
    hidden: true, // ①〜④クリアで出現
    askCount: true,
    // 利得表は出題時に①〜④からランダムで1つ再提示（buildFukurouPreset）
    dialogue: {
      intro: [
        'ほほう、ここまで来たか。',
        'では最後に聞こう。お前は"均衡"というものの正体を、本当に理解したかな？',
      ],
      correct: 'ほう、見事。均衡とは"逃げ出したくても逃げ出せない場所"のことよ。よく気づいたな。',
      wrong: 'まだ早いようだな。もう一度村を歩き、皆の声に耳を傾けてくるがよい。',
    },
  },
]

export const NORMAL_NPCS = NPCS.filter((n) => !n.hidden)
export const HIDDEN_NPC_IDS = NPCS.filter((n) => n.hidden).map((n) => n.id)

export function getNpc(id) {
  return NPCS.find((n) => n.id === id)
}

// フクロウ翁の出題用に①〜④からランダムで利得表を借りた preset を作る（既出の総復習）。
export function buildFukurouPreset() {
  const src = NORMAL_NPCS[Math.floor(Math.random() * NORMAL_NPCS.length)]
  return { ...src.preset, id: 'npc-fukurou', title: `フクロウの試練（${src.preset.title}）` }
}
