# Research: ナッシュ均衡ゲーム 技術調査（Researcher-Tech）

## 1. 類似事例調査

### 1-1. The Evolution of Trust（Nicky Case, 2017）https://ncase.me/trust/
- 繰り返し囚人のジレンマ（Axelrod "The Evolution of Cooperation"がベース）をコイン投入の比喩でビジュアル化。
- 工夫: (a) 「対戦相手」がまずシンプルなbot 1体→複数戦略bot軍団へと段階的に増える学習カーブ設計。(b) プレイヤーの選択は常にクリック/ドラッグの直感操作、テキストは最小限。(c) 各戦略（Copycat=しっぺ返し、Cheater、Copykitten等）をアニメーションキャラのアイコンで擬人化し、抽象的な利得表を可視化。(d) 章末に「ミニゲーム」形式で理解度チェックを挟む。
- 良い点: 数式を一切見せずに「なぜ協調が進化するか」を体験的に理解させる。約30分で完走できるペース設計。
- 課題/リスク: 純粋なナッシュ均衡の解説ではなく進化的に安定な戦略（ESS）寄りの説明。ナッシュ均衡という言葉自体は前面に出ない。単独プレイ専用でマルチプレイ要素はない。

### 1-2. Parable of the Polygons（Vi Hart & Nicky Case, 2014）https://ncase.me/polygons/
- Schellingの分居モデル（隣人バイアス）をブロック（四角・三角）のドラッグ可能なグリッドシミュレーションで可視化。
- 工夫: パラメータ（「同じ形が近くに何%欲しいか」のスライダー）をユーザー自身が操作し、集合的均衡状態がリアルタイムに変化する様を見せる「explorable explanation」形式。
- 良い点: 個人の小さな選好が集団レベルの偏った均衡（=一種の複数均衡/摩擦のあるナッシュ均衡的状況）を生むことを直感的に体感させる。
- 課題: マルチプレイヤー対戦ではなく1人のパラメータ操作型シミュレーション。ナッシュ均衡の「戦略的相互依存」よりも創発現象の説明に主眼。

### 1-3. Game Theory Explorer（学術ツール, arXiv:1403.3969）
- ブラウザ上でゲームツリー/戦略形ゲームをGUIで作成し、ワンクリックで全てのナッシュ均衡（純粋・混合戦略）を自動計算・表示する研究者/教育者向けツール。
- 良い点: 任意のn×mゲームに対応、理論的正確性が高い。
- 課題: UIが学術寄り・無機質でエンタメ性は低い。「面白おかしく学ぶ」目的には不向きだが、均衡計算アルゴリズムの参照実装として有用。

### 1-4（補足）. Axelrod-Python / 各種Iterated Prisoner's Dilemmaシミュレータ（GitHub）
- 例: Axelrod-Python/Axelrod（200以上の戦略を実装した研究ツール）、chiuau.github.io/project/Thuy_IPD/（JS製ブラウザ版）。
- 良い点: 「しっぺ返し」「Win-Stay-Lose-Shift」など古典戦略の対戦をラウンドロビン方式でシミュレートするロジックがそのまま流用可能。
- 課題: 研究者向けで、UI/UXのエンタメ性はほぼ無い（教育ゲームとして流用する場合はUI層の作り込みが必須）。

### 事例からの示唆
- 「面白おかしく学ぶ」を狙うなら Evolution of Trust型（擬人化キャラ＋段階的難易度＋非言語的ビジュアル操作）が最も参考になる。
- 均衡計算の正確なロジックは Game Theory Explorer / Axelrod-Python の実装思想を参照するのが安全。
- 現状、「ナッシュ均衡」という言葉を前面に出しつつエンタメ性も高い決定版事例は見当たらない → ここが差別化の余地。

## 2. 技術的実現可能性・推奨スタック

### 2-1. 基本方針：まずはフロントエンドのみで完結が可能
2x2〜3x3程度の利得表ゲーム、1人プレイ（bot対戦）、繰り返しゲームのスコア計算は全てクライアントサイドJSのみで完結できる。バックエンド不要。

推奨スタック（シンプル構成）:
- フレームワーク: React + Vite（軽量SPA）または Next.js（将来のSEO/共有OGP画像が必要ならこちらが有利）
- 状態管理: React標準の useState/useReducer で十分（Redux等は過剰）
- アニメーション: Framer Motion（キャラや利得表セルのハイライト演出に強い）
- スタイリング: Tailwind CSS
- デプロイ: Vercel / Netlify（静的ホスティングで無料枠内に収まる）

素のHTML+JSでも実装可能だが、複数シーン（章立て/ミニゲーム遷移）を作るならReactのコンポーネント分割の方が保守しやすい。

### 2-2. バックエンドが必要になるケース
以下の機能を入れる場合はサーバーサイドが必要:

1. **複数人非同期対戦（例: 友達と別々の時間にプレイし、相手の手を後から見る）**
   - 要件: 対戦ルームの永続化、各プレイヤーの手の保存、両者揃った時点での結果計算
   - 推奨: Supabase（Postgres + Realtime + Auth）または Firebase Firestore。サーバーレスで自前バックエンド実装が不要、リアルタイムリスナーで「相手が手を選んだら通知」も実現可能。個人開発規模なら最も工数が少ない。

2. **同期リアルタイム対戦（例: 2人が同時にオンラインで対戦）**
   - 要件: WebSocketによる状態同期、サーバー権威型のゲームステート管理（クライアントの手をサーバーが検証してから両者に配信＝チート防止）
   - 推奨: Node.js + Socket.IO（Next.jsのAPI RouteではWebSocket常駐が難しいため、Socket.IOサーバーは別プロセス/Railway・Renderなどで独立ホストするのが定石）。ルームIDをURLにマッピングしリンク共有で参加。
   - 代替: Supabase RealtimeのBroadcast機能を使えば自前Socket.IOサーバー不要でも近いことが実現できる（工数削減、ただし細かい制御は劣る）。

3. **ランキング/全国対戦成績の集計**
   - 要件: DB永続化が必須。Supabase Postgresで十分。

### 2-3. 推奨ロードマップ
- Phase 1（MVP）: フロントのみ・bot対戦・繰り返し囚人のジレンマ + 2x2利得表エディタ → React/Vite + Vercelで数日〜1週間で構築可能
- Phase 2: 非同期対戦（友達に対戦URLを送る）→ Supabase導入
- Phase 3（拡張）: リアルタイム対戦・ランキング → Socket.IOまたはSupabase Realtime Broadcast

## 3. ゲーム理論アルゴリズム実装指針（疑似コード）

### 3-1. 2x2ゲームの純粋戦略ナッシュ均衡判定
```
入力: payoffA[2][2], payoffB[2][2]  // A=行プレイヤー, B=列プレイヤー, 各セルは(A利得, B利得)
出力: 均衡となるセル(row, col)のリスト

for row in [0, 1]:
  for col in [0, 1]:
    // Aにとって最適か: colを固定した時、Aの利得が最大になる行か
    aIsBestResponse = payoffA[row][col] >= payoffA[1-row][col]
    // Bにとって最適か: rowを固定した時、Bの利得が最大になる列か
    bIsBestResponse = payoffB[row][col] >= payoffB[row][1-col]
    if aIsBestResponse and bIsBestResponse:
      均衡リストに(row, col)を追加
```
- 「囚人のジレンマ」は必ず1つの均衡（両者Defect）に収束する例として使うと分かりやすい。
- 「男女の争い(Battle of the Sexes)」は2つの純粋均衡がある例として、「複数均衡があり得る」ことの学習に使える。
- 「マッチング・ペニー(Matching Pennies)」は純粋均衡が0個 → 混合戦略の説明に接続できる好例。

### 3-2. 混合戦略ナッシュ均衡（2x2、均衡なしケースの説明用）
相手を「無差別」にする確率pを求める（indifference原理）:
```
Aが行動Xを確率pで、Yを確率(1-p)で選ぶとする。
Bの期待利得は選択に依らず一定になる必要がある:
  p * payoffB[X][col1] + (1-p) * payoffB[Y][col1]
  == p * payoffB[X][col2] + (1-p) * payoffB[Y][col2]
この方程式をpについて解く。Bの均衡確率qも対称的に、Aを無差別にする条件から求める。
```
- UI上は「相手が読めない確率で手を混ぜると得をする」体験として、スライダーでpを動かし期待値の変化をグラフでリアルタイム表示すると直感的。

### 3-3. 繰り返しゲーム（反復囚人のジレンマ）のスコア計算
```
totalScoreA = 0, totalScoreB = 0
history = []  // 各ラウンドの(actionA, actionB)を保存

for round in 1..N:
  actionA = strategyA(history)  // 例: TitForTat = 相手の前回手をそのまま真似る
  actionB = strategyB(history)
  (scoreA, scoreB) = payoffTable[actionA][actionB]
  totalScoreA += scoreA
  totalScoreB += scoreB
  history.append((actionA, actionB))

戦略の例:
  AlwaysCooperate, AlwaysDefect,
  TitForTat: 直前の相手の手をそのまま返す
  GrimTrigger: 一度でも裏切られたら以降は永久に裏切る
  WinStayLoseShift: 前回の利得が閾値以上なら同じ手、そうでなければ手を変える
```
- Axelrod-Pythonのアルゴリズム構造がそのまま参考になる（history配列を各戦略関数に渡す設計）。
- 「ミニゲーム」として、プレイヤーに戦略を選ばせて複数のbot戦略との総当たり戦（ラウンドロビン）を実行し、最終スコアをランキング表示するUIにすると、Evolution of Trust的な学習体験を再現できる。

## 4. 未解決リスク
- ナッシュ均衡の「複数均衡がある場合にどれに収束するか」は理論だけでは決まらない（調整ゲームの問題）。UI上でこの曖昧さをどう分かりやすく見せるかはDesigner/Creatorとの連携が必要。
- リアルタイム対戦を実装する場合、チート対策（クライアント側で手を送信するタイミングの改ざん）はサーバー権威型設計が前提。MVP段階では非同期方式（Supabase）でこのリスクを回避するのが無難。
- 混合戦略の説明は直感に反しやすく、教育効果を出すには可視化（期待値グラフ等）の工夫が必須。ここはDesigner領域と密接に関わる。

## 参考リンク
- https://ncase.me/trust/
- https://ncase.me/polygons/
- https://en.wikipedia.org/wiki/Parable_of_the_Polygons
- https://arxiv.org/pdf/1403.3969 (Game Theory Explorer)
- https://github.com/Axelrod-Python/Axelrod
- https://chiuau.github.io/project/Thuy_IPD/
- https://uio-ccse.github.io/algoritmisk-tenkning-humanister/04_game_theory/W1_Lecture.html
- https://jaygould.co.uk/2022-03-31-developing-turn-based-real-time-battle-game-next-js-websockets/
- https://riven.ch/blog/build-lobby-based-online-multiplayer-browser-games-with-react-and-nodejs
