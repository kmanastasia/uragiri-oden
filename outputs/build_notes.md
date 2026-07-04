# Build Notes — ナッシュ均衡ゲーム『裏切りおでん』（Coder）

PdM実装ブリーフ（product_strategy.md §4）・research_tech.md §3・design_spec.md に基づき、
2×2利得表の反復対戦をbot相手にプレイする **フロントエンド単体のWebゲーム** を実装した。

---

## 1. 構成（技術スタック）

- **React 18 + Vite 5**（SPA・バックエンドなし）
- 状態管理: `useReducer`（`src/game/engine.js`）
- スタイリング: **Tailwind CSS 3**（案Cボードゲーム風パレットを `tailwind.config.js` に定義）
- アニメーション: **Framer Motion 11**（カードめくり・均衡ハイライト・金貨演出・画面遷移）
- 効果音: **Web Audio API 合成**（外部音源ファイル不要、`src/game/sound.js`）
- フォント: Google Fonts（M PLUS Rounded 1c / Noto Sans JP）

### ディレクトリ
```
game-theory/app/
├── index.html
├── package.json / vite.config.js / tailwind.config.js / postcss.config.js
└── src/
    ├── main.jsx / App.jsx / index.css
    ├── game/
    │   ├── presets.js      # 利得表プリセット（囚人のジレンマ / Battle of Sexes）
    │   ├── equilibrium.js  # 2×2 純粋戦略ナッシュ均衡判定（§3-1）
    │   ├── bots.js         # AlwaysDefect / TitForTat / GrimTrigger（§3-3）
    │   ├── engine.js       # reducer・10ラウンド反復スコア（§3-3）
    │   └── sound.js        # 均衡達成音・裏切り検知SE（2種のみ）
    └── components/
        ├── SetupScreen.jsx      # S1 セットアップ（題材×bot選択）
        ├── ChoiceScreen.jsx     # S2 選択（2大ボタン・利得表は非表示）
        ├── RevealScreen.jsx     # S3 同時公開（カードめくり2秒タメ）
        ├── ResultScreen.jsx     # S4 結果＋利得表オーバーレイ
        ├── EquilibriumModal.jsx # S5 均衡解説モーダル＋金貨演出
        ├── PayoffMatrix.jsx     # 2×2利得表（均衡=金枠👑、結果セル強調）
        └── ScoreBar.jsx         # 経過ラウンド・簡易スコア
```

---

## 2. 起動方法

```bash
cd /Users/karen/game-theory/app
npm install        # 初回のみ（実行済み・133 packages）
npm run dev        # 開発サーバ → http://localhost:5173/
npm run build      # 本番ビルド → dist/（Vercelにそのままデプロイ可）
npm run preview    # ビルド成果物のローカル確認
```

- 動作確認済み: `npm run build` 成功（399 modules, dist 約275KB/gzip 90KB）、`npm run dev` が HTTP 200 応答。

### Vercelデプロイ
- Framework Preset: **Vite** / Build Command: `npm run build` / Output: `dist`。
- Root Directory を `app` に設定すれば追加設定不要（静的・無料枠内）。

---

## 3. データ・ロジック仕様（§4-4 準拠）

- **利得表プリセット**（`presets.js`、各セル=(自分, 相手)）
  - 囚人のジレンマ（おでん）: 協力×協力(3,3) / 自分裏切り(5,0) / 相手裏切り(0,5) / 両者裏切り(1,1)
  - Battle of Sexes（今夜どっち／焼肉・イタリアン）: 両者焼肉(2,1) / 両者イタリアン(1,2) / 不一致(0,0)
  - **同一2×2エンジンでプリセット差し替えのみ**。エンジン・UIは題材非依存。
- **均衡判定**（`equilibrium.js`）: §3-1の best-response 判定をそのまま実装。
- **bot戦略**（`bots.js`）: history配列を渡す設計。`botParams`（stubbornAction/firstMove/betrayAction）で
  1つの汎用ロジックが両題材に対応（PD=協力/裏切り、BoS=好みの店/調整）。
- **反復スコア**: 固定10ラウンド累積（`engine.js`, `TOTAL_ROUNDS`）。

### ロジック自己検証（node実行で確認済み）
- 囚人のジレンマ: 純粋均衡=1つ `(裏切り,裏切り)` ✓
- Battle of Sexes: 純粋均衡=2つ `(焼肉,焼肉)(イタリアン,イタリアン)` ✓
- AlwaysDefect相手にプレイヤーが裏切りへ切替 → **3ラウンド以内に(1,1)収束**（KPI-3）✓
- TitForTat: プレイヤー協力継続なら協力が続く ✓ / GrimTrigger: 一度の裏切り以降ずっと報復 ✓
- BoS TitForTat: 初手は自分の好み→以降プレイヤーに合わせて調整 ✓

---

## 4. 音（最小限・2種のみ）

- **均衡達成音（カチッ=施錠SE）**: 結果セルがナッシュ均衡のとき（`playEquilibrium`）。
- **裏切り検知SE**: 公開時に「裏切り」（PD=bot裏切り／BoS=食い違い）が起きたとき（`playBetray`）。
- BGM・環境音は非実装（ブリーフ通り）。AudioContextはS1スタート押下（ユーザー操作）でアンロック。

---

## 5. DoD（§4-6）達成状況

| DoD項目 | 状態 |
|---|---|
| 2題材ともプレイ可能・10ラウンド反復・結果画面に利得表と均衡ハイライト | ✅ |
| 囚人のジレンマ×AlwaysDefectで3R以内に「両者裏切り」へ収束 | ✅（node検証済み） |
| セッション終了時に均衡解説モーダル | ✅（10R終了で自動表示＋金貨演出） |
| Vercelデプロイ可・モバイル縦画面で親指操作完結 | ✅（`npm run build`成功、max-w-md縦レイアウト・下部1/3にCTA） |

### 画面遷移（§4-3）
S1セットアップ → S2選択（利得表非表示） → S3同時公開（2秒タメ＋裏切りSE） →
S4結果＋利得表オーバーレイ（結果セル強調・均衡セル金枠👑・1行解説ボタン） →
（10R未満はS2ループ）→ S5均衡解説モーダル（均衡達成音・金貨・「もう一度」/「別の題材で試す」）。

### 「やらないこと」（§4-5）の遵守
自由利得表エディタ／対人戦／バックエンド／混合戦略／マッチングペニー／チキン・鹿狩り・迷路／
凝ったBGM — **いずれも未実装**。スコープは「2題材×3bot×5画面」に厳守。

---

## 6. 残課題・判断メモ

- **BoSのbot意味づけ**: PDの「協力/裏切り」を持たないため、`botParams`で
  「botの好み(イタリアン)を貫く=AlwaysDefect」「プレイヤーに合わせる=TitForTat」
  「食い違ったら報復=GrimTrigger」と再解釈した。同一ロジックで自然な調整挙動になるが、
  BoSでの「裏切り」表示は "⚡食い違い発生" に文言を出し分けている。
- **npm audit**: `2 vulnerabilities (1 moderate, 1 high)` の警告あり（Vite系devDependencyの既知
  advisory）。本番バンドルには影響せず、`audit fix --force` はメジャー更新を伴うため未適用。
  必要ならLead承認のうえ対応。
- **均衡解説モーダルの発火**: 現状「10R終了時に自動表示」＋「結果画面の1行解説ボタンで任意表示」。
  ラウンド途中の均衡収束時は S4 に「👑このマスはナッシュ均衡！」バナー＋達成音で山場を出し、
  全文解説は終了時にまとめる設計にした（体験→気づき→解説の順・KPI-1導線）。
- **テスト**: ロジックはnode手動検証のみ（自動テストフレームワークはMVPスコープ外と判断）。

---

# 追補: 上級「8bit RPGクイズモード」（product_strategy_rpg.md §4 準拠）

既存の初心者モードを**壊さず「追加」**する形で、上級モード（村マップ→NPC会話→利得表クイズ）を実装した。
NPC台本/利得表は quiz_content.md、8bit夜トーン配色は design_spec.md §7 を正とした。

## A. 追加ファイル
```
src/
├── App.jsx                 # ★モードルーター化（home / beginner / rpg）
├── components/
│   ├── HomeScreen.jsx      # ★モード選択トップ（初心者/上級）
│   ├── BeginnerGame.jsx    # ★既存の初心者ゲーム本体を抽出（旧App.jsxの中身）
│   ├── SetupScreen.jsx     # ★村人bot解放・モード選択へ戻る導線を追加
│   └── EquilibriumModal.jsx# ★終了時に「村へ挑戦（上級モード）」送客ボタン追加
└── rpg/                    # ★上級モード一式
    ├── npcs.js             # NPC5体（利得表・台本・難易度・askCount）
    ├── progress.js         # localStorage永続化（cleared / titles / 隠しボス出現判定）
    ├── assets.js           # プレースホルダー→ドット絵 差し替え設定
    ├── NpcSprite.jsx       # スプライト描画の集約点（emoji↔pixel切替）
    ├── VillageMap.jsx      # 村マップ（タップ選択式・!/✓アイコン）
    ├── DialogueBox.jsx     # 会話（黒背景+金枠+1文送り, §7.1）
    ├── QuizMatrix.jsx      # クイズ用利得表（回答前は均衡を隠す・セル選択）
    ├── QuizScreen.jsx      # クイズ本体（均衡数＋均衡マス, 正解はequilibrium.jsが算出）
    └── RpgMode.jsx         # オーケストレーター（map→dialogue→渦巻き演出→quiz→クリア）
```
既存の `equilibrium.js` / `PayoffMatrix.jsx`思想 / `sound.js`（正解=均衡達成音, 不正解=裏切りSE）を流用。
**新規依存の追加なし**（tilemap等は入れていない）。

## B. NPC・クイズ仕様
| NPC | 難易度 | 題材 | 均衡数(自動判定) | 出題 |
|---|---|---|---|---|
| ①鍛冶屋ガンゾウ | ★1 | PD(誘惑弱) | 1 (裏切り,裏切り) | 均衡マス選択 |
| ②行商人リナ&モモ | ★3 | PD(誘惑強) | 1 (裏切り,裏切り) | 均衡マス選択 |
| ③占い師シズ&ミズ | ★2 | BoS(対称) | 2 | 均衡数＋均衡マス |
| ④旅芸人タロ&ハナ | ★4 | BoS(非対称) | 2 | 均衡数＋均衡マス |
| ⑤フクロウ翁(隠し) | ★5 | ①〜④ランダム再提示 | 依存 | 均衡数＋均衡マス |

- **正解はハードコードせず** `findPureNashEquilibria()` が算出（利得表を変えても自動追従）。node検証で全NPCの均衡数・マスが期待通りを確認。
- BoS系(③④⑤)は「均衡はいくつ？」(0/1/2/3)→「均衡マスを全選択」の2問、**両方正解でクリア**。
- ⑤は①〜④クリアで村に出現（localStorage判定）、既出利得表をランダム再提示する総復習ボス。

## C. モード接続・特典
- **bot解放**: ①ガンゾウクリア→初心者botに「協力寄り(TitForTat挙動)」、②リナクリア→「裏切り寄り(AlwaysDefect挙動)」を追加（`SetupScreen`が進捗を読んで条件表示）。
- **称号**: 全5クリアで「均衡ハンター」＋金貨演出（`progress.js`のフラグ判定）。
- **送客導線(KPI-3)**: 初心者モードのクリアモーダルに「🌙 村へ挑戦（上級モード）」ボタン。

## D. RPG-DoD（product_strategy_rpg.md §4-6）達成状況
| 項目 | 状態 |
|---|---|
| トップ→上級→村マップにNPC5体 | ✅ |
| ①〜④が会話→クイズ→正誤で遊べ、正解でクリア(✓/称号/bot解放) | ✅ |
| BoS系で「均衡いくつ？」設問・両方正解でクリア | ✅ |
| ①〜④クリアで⑤出現・複合クイズ | ✅ |
| リロード後もクリア状態保持(localStorage) | ✅ |
| 既存の初心者モードが壊れていない(回帰なし) | ✅（build成功・初心者導線を BeginnerGame に無改変で移設） |
| モバイル縦画面で完結 | ✅（max-w-md・タップ操作） |

## E. RPG判断メモ・残課題
- **プレースホルダー方針**: NPC/プレイヤーは絵文字で仮表示。ドット絵差し替えは `assets.js` の
  `SPRITE_MODE='pixel'` と `PIXEL_SRC[id]` にパスを入れるだけ（描画は `NpcSprite` に集約済み）。
  マップ配置座標は `VillageMap.jsx` の `spots`（%座標）で管理。
- **NPC④の利得表を補正**: quiz_content.md の④は歌劇一致が(0,0)表記で均衡が1つになってしまうため、
  設計意図（非対称BoS・均衡2つ・得の大小非対称）に沿って歌劇一致=(1,4)に補正した
  （Creatorが「数値は調整可」と申し送り済み）。均衡数はequilibrium.jsが自動判定するため設問と自動整合。
- **Designer §6.3(NPC→10R対戦)との衝突**: PdM裁定どおり「クイズで完結」を採用。8bit世界観と
  突入演出（🌀渦巻き＋フラッシュ）のみ流用し、10ラウンド対戦の再走はしない。
- **クイズの均衡マス選択UI**: BoSの複数均衡に対応するため「該当マスを全タップ→確定」方式にした
  （単一4択だと2均衡を1つに選べないため）。design_spec §7.2のコマンド選択カーソル(▶)風に表現。
- **bot解放はPD系①②のみ**: 既存bot戦略が協力/裏切りのPD前提のため、BoS系③④⑤はbot解放対象外
  （PdM例示もガンゾウ=協力寄り/リナ=裏切り寄りのPD2体）。

---

# 追補2: 上級モードの村マップを歩行探索式に置き換え（product_strategy_walk.md §7 準拠）

上級モードの入り口を「タップ選択式」から「歩いて探索する見下ろし8bitマップ」へ置き換えた。
**改修は `VillageMap.jsx` 内部＋新規 `worldmap.js`／`Dpad.jsx`＋`assets.js` 追記に限定**し、
`RpgMode.jsx` の props契約・`npcs.js`・`progress.js`・下流フロー（会話→クイズ→クリア→特典）は**無改修**。

## F. 変更ファイル
| ファイル | 変更 |
|---|---|
| `src/rpg/worldmap.js` | ★新規。TILEMAP(11×16の2次元配列)・NPC_POSITIONS(グリッド座標)・PLAYER_START・isWalkableTile/inBounds |
| `src/rpg/VillageMap.jsx` | ★中身差し替え。CSS Gridタイル描画＋プレイヤー{x,y,facing}移動＋当たり判定＋キーボード＋隣接NPC検出＋はなす。**props契約(clearedIds/titles/fukurouUnlocked/onSelect/onExit)は不変** |
| `src/rpg/Dpad.jsx` | ★新規。モバイル十字キー(上下左右＋中央はなす)。onMove/onInteractでキーボードと同一ハンドラを叩く |
| `src/rpg/assets.js` | ★追記のみ。TILE_SRC(タイル→画像パスの差し替え口)/TILE_BG(CSSフォールバック)/TILE_DECOR(装飾絵文字) |

`RpgMode.jsx`・`npcs.js`・`progress.js` は**一切変更していない**（props契約を守れたため）。

## G. 実装仕様
- **描画**: CSS Grid（Canvas不使用）。タイル種別 0=草地/1=壁建物/2=水/3=広場 を `TILE_BG` のTailwindカラートークン（rpgGround/rpgWall/rpgWater/rpgPlaza）で単色ブロック描画。装飾は🌲🌊の絵文字。プレイヤー(🧑‍🌾)・NPC(🐻💰🔮🎭🦉)は既存絵文字スプライトをオーバーレイ配置。
- **移動**: 1マスずつのグリッド離散移動（ロジックは配列座標±1）。見た目は Framer Motion で left/top を0.11秒トゥイーンして滑らかに。
- **当たり判定**: 行き先タイルが壁/水/範囲外/NPC占有マスなら移動キャンセル（向きだけ更新）。判定は配列参照1回。
- **操作**: キーボード（矢印＋WASD、Enter/Spaceで「はなす」）＋モバイル十字キー(`Dpad`)。両者は同一の `move()`/`interact()` を叩く。キーボードリスナはマップ画面表示中のみ（VillageMapのuseEffectで着脱＝会話/クイズ中は無効）。
- **会話トリガー**: プレイヤーがNPCと直交隣接すると「▶ はなす」ボタン表示＋十字キー中央が有効化。押すと従来の `onSelect(npcId)` を発火→既存の会話→クイズフローへ接続。
- **フクロウ翁**: 既存 `isFukurouUnlocked()` を流用。①〜④クリアで NPC_POSITIONS.fukurou にマーカー出現（未出現時は通常の草地）。
- **カメラ**: マップ全体を1画面に収める（スクロールなし・aspectRatio 11/16, maxHeight 54vh）。

## H. 検証（walk-DoD §7-7 全達成）
- npm run build 成功（412 modules）、dev サーバ HTTP 200。
- **node BFS検証**: PLAYER_START歩行可、全5NPC(フクロウ含む)が壁/水に乗っておらず、開始地点から各NPC隣接マスへ到達可能（連結117マス）を確認。
- 矢印/WASD **と** 十字キーの両方で1マス移動、壁/水/建物/範囲外/NPCマスで停止。
- 隣接→はなす→既存 `onSelect` で会話→クイズ→クリア（✓化・称号・bot解放・localStorage保存）へ接続（下流無改修＝回帰なし）。
- NPC・利得表・クイズ・初心者モードは無改変（該当ファイル未編集）。

## I. 判断メモ・残課題
- **プレースホルダー方針**: タイルはCSS単色＋絵文字装飾、キャラは絵文字。ドット絵差し替えは `assets.js` の
  `TILE_SRC[種別]` にパスを入れるだけ（未設定なら `TILE_BG` のCSS色にフォールバック）。マップ形状は
  `worldmap.js` の `TILEMAP` 配列を編集するだけで変わる（コード改修不要）。
- **1画面レイアウト**: マップは aspectRatio 11/16・maxHeight 54vh でヘッダ＋十字キーと縦に共存。スクロールカメラは
  スコープ外（PdM §4/§6）。将来マップを広げる場合はPhase-next。
- **facing**: プレイヤーに向き(facing)を保持し、複数NPCに同時隣接した場合は「向いている方向のNPC」を優先して
  はなす対象にする（見た目の向き反映は絵文字のため最小）。


---

## 追記: レトロRPGピクセルアート刷新（2026-07-04）

全画面を NES 風ピクセルアートに刷新し、操作もゲーム風に統一した。**ゲームロジック
（engine / equilibrium / bots / presets / progress / worldmap）は不変更**、見た目と操作層のみ。

### 新規モジュール（src/ui/）
- `sprites.js` … ドット絵データ（文字グリッド16x16）と NES パレット。主人公4方向×2フレーム、
  村人NPC5体、スライム3色（初心者モードの敵）、おでん・王冠・コイン。外部画像ゼロ。
- `PixelSprite.jsx` … 文字グリッド→SVG `<rect>` 描画の集約点（横連続は1rectにマージ）
- `tiles.js` … 草地/樹木/水/広場タイルを SVG data-URI 化して CSS 背景に（1種1回生成・キャッシュ）
- `useKeys.js` … `useGameKeys`（十字/WASD・Z=決定・X=キャンセル）と `useMenuCursor`（▶カーソルメニュー）

### 画面側の主な変更
- タイトル画面（PRESS START → SELECT MODE）、DQ風ウィンドウ `.pixel-frame`、CRTスキャンライン
- 村マップ: ピクセルタイル + 歩行フレーム切替 + 足音SE。会話はタイプライター文字送り + 選択メニュー
- 戦闘突入はチェッカーボードワイプ、初心者モードはコマンドウィンドウ式バトル
- クイズ: 利得表を十字キーカーソルで選択（Z=えらぶ / ENTER=けってい）
- フォント: DotGothic16（和文ドット）+ Press Start 2P（英数HUD）
- 効果音を6種追加（blip/confirm/step/text/fanfare/battleStart、Web Audio合成のまま）

### 検証
`npm run build` 成功・Chrome 実機でタイトル→村→会話→クイズ正解→初心者モード1周を確認済み。
ドット絵の設計プレビューは scratchpad の `pixel_design.py`（PIL）で目視検証してから転記した。

### 追記2（同日）: オープニング / エンディング / シェア導線
- **オープニング**: タイトル→Zで、ゲーム理論・ナッシュ均衡の説明を4ページのRPG導入風タイプライターで表示（Z:すすむ / X:とばす）。`HomeScreen.jsx` の `OpeningStory`。
- **エンディング強化**: 全クリアで ALL CLEAR! + 王冠 + 村人勢ぞろい + コインの雨。メニューに
  「Xでシェアする」（intent URL に text+url+hashtags、URLは `APP_URL` 未設定時 location.href）、
  「Instagramでシェアする」（`src/ui/shareImage.js` が1080x1080のクリア記念画像をCanvas生成→プレビュー→
  モバイルはWeb Share API / PCはPNG保存）、「OFUSEでさしいれる」（https://ofuse.me/0b7e0792）。
- 設定は `src/config.js` に集約（APP_URL はデプロイ後に記入）。
- セットアップ画面の「ステージ/あいて」ラベルを枠線上の重なり配置から枠内ヘッダー（■+下線）に修正。

### 追記3（同日）: じゅんばんモード（逐次ゲーム）追加
- タイトルメニューに第3のモード **「じゅんばんモード」** を追加（しょしんしゃ=同時 / じゅんばん=逐次 / じょうきゅう=村クイズ）。
- `src/game/seq.js` … ゲームの木プリセット2種（**しんらいおでん**=信頼ゲーム / **おでん屋 参入ゲーム**=空脅し）と
  **後ろ向き帰納法ソルバー `solveTree`**（部分ゲーム完全均衡を自動算出。正解ハードコードなし）。
  相手は各ステージ2種: 合理的（ソルバー通り）と感情型（固定行動: 義理堅い職人=必ず山分け / 意地っ張り老舗=必ず戦争）。
- `src/components/seq/` … SeqGame（セットアップ→5R対戦→終了）/ SeqTree（DQ風テキストツリー ├└ 描画、
  経路ハイライト・SPE王冠表示）/ SeqExplain（バックワード・インダクション解説。手順文は利得から自動生成）。
- 均衡経路（SPEと一致する打ち筋）でゴールドバナー＋施錠SE。オープニング最終ページに逐次ゲームの一文を追加。
- ScoreBar に total prop 追加（じゅんばんモードは5R表示）。
