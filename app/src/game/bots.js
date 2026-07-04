// bot 戦略（research_tech.md §3-3 準拠）。
// history = [{ player, bot }]（各ラウンドの手）。返り値は bot の手(0/1)。
// 意味づけは preset.botParams（stubbornAction / firstMove / betrayAction）で与える。

export const BOTS = {
  AlwaysDefect: {
    id: 'AlwaysDefect',
    name: 'ガンコ独占マン',
    tagline: '何があっても自分優先。協力なんて知らない。',
    difficulty: '入門',
    choose: (history, preset) => preset.botParams.stubbornAction,
  },

  TitForTat: {
    id: 'TitForTat',
    name: 'しっぺ返しくん',
    tagline: '基本は真似っこ。あなたが出た手をそのまま返す。',
    difficulty: '標準',
    choose: (history, preset) => {
      if (history.length === 0) return preset.botParams.firstMove
      return history[history.length - 1].player
    },
  },

  GrimTrigger: {
    id: 'GrimTrigger',
    name: '執念のグリムさん',
    tagline: '一度でも裏切られたら、以降ずっと報復する。',
    difficulty: '応用',
    choose: (history, preset) => {
      const { stubbornAction, firstMove, betrayAction } = preset.botParams
      const triggered = history.some((h) => h.player === betrayAction)
      if (triggered) return stubbornAction
      if (history.length === 0) return firstMove
      // 報復前は相手の直前手に合わせる（協力・協調を維持）
      return history[history.length - 1].player
    },
  },
}

export const BOT_LIST = [BOTS.AlwaysDefect, BOTS.TitForTat, BOTS.GrimTrigger]

// 上級モードでクリアした村人が初心者モードのbotとして解放される（sourceNpc=クリア判定キー）。
// 挙動は既存戦略を流用（協力寄り=TitForTat / 裏切り寄り=AlwaysDefect）。
export const VILLAGER_BOTS = [
  {
    id: 'ganzou',
    name: '鍛冶屋ガンゾウ',
    tagline: '村で解放｜協力寄り。信じれば応えてくれる。',
    difficulty: '村人',
    sourceNpc: 'ganzou',
    choose: BOTS.TitForTat.choose,
  },
  {
    id: 'rina',
    name: '行商人リナ',
    tagline: '村で解放｜裏切り寄り。10両の誘惑に忠実。',
    difficulty: '村人',
    sourceNpc: 'rina',
    choose: BOTS.AlwaysDefect.choose,
  },
]

VILLAGER_BOTS.forEach((b) => {
  BOTS[b.id] = b
})
