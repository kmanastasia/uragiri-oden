// 2×2 純粋戦略ナッシュ均衡判定（research_tech.md §3-1 準拠）。
// payoff[row][col] = { self, opp }  行=プレイヤー(A), 列=bot(B)
// 返り値: 均衡セル [{ row, col }] のリスト。

export function findPureNashEquilibria(payoff) {
  const eq = []
  for (let row = 0; row < 2; row++) {
    for (let col = 0; col < 2; col++) {
      // A(プレイヤー=行) にとって col 固定で最適な行か
      const aIsBest = payoff[row][col].self >= payoff[1 - row][col].self
      // B(bot=列) にとって row 固定で最適な列か
      const bIsBest = payoff[row][col].opp >= payoff[row][1 - col].opp
      if (aIsBest && bIsBest) eq.push({ row, col })
    }
  }
  return eq
}

export function isEquilibriumCell(equilibria, row, col) {
  return equilibria.some((e) => e.row === row && e.col === col)
}
