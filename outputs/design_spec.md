# Design Spec — ナッシュ均衡を面白おかしく学べるゲームアプリ

## 1. コンセプト一行
「裏切るか、信じるか」を毎ターン笑いながら選ばせ、選択の応酬の先にある"動かせない均衡"を体で理解させるポップな心理戦ゲーム。

---

## 2. トーン&マナー方向性（3案）

### 案A: レトロゲーム風（8bit対戦格闘）
ファミコン/ゲームボーイ的な対戦画面を模し、「利得表」を"必殺技コマンド表"のように見せる。プレイヤー vs CPU（または対人）を格ゲーのVS画面演出で盛り上げる。数字が苦手な人でも「攻撃力」「ダメージ」という直感的なメタファーで理解できる。

**配色パレット**
| 用途 | HEX | 備考 |
|---|---|---|
| 背景（ダーク基調） | `#1A1A2E` | 深紺、レトロCRT感 |
| メインアクセント（プレイヤー1） | `#00E5FF` | シアン、8bit青 |
| メインアクセント（プレイヤー2/対戦相手） | `#FF3D68` | マゼンタ寄り赤 |
| 協力（Cooperate）ボタン | `#4ADE80` | 緑、安心感 |
| 裏切り（Defect）ボタン | `#F97316` | オレンジ、警戒感 |
| ハイライト/均衡マーカー | `#FFE066` | ゴールド、"ここが均衡"を光らせる |
| テキスト | `#F5F5F5` | オフホワイト |

### 案B: ミーム/SNS風（カジュアルチャット演出）
選択画面を「既読スルー」「即レス」のようなLINE/SNS UIのメタファーで見せる。結果画面は絵文字・スタンプ的リアクションで演出し、Z世代・SNS世代に刺さる軽さを出す。ペイオフは「得点」ではなく「好感度」「気まずさ」のような感情ラベルで表現。

**配色パレット**
| 用途 | HEX | 備考 |
|---|---|---|
| 背景 | `#FFFDF7` | クリーム白、チャットアプリ的 |
| プレイヤー1バブル | `#7C5CFF` | パープル |
| プレイヤー2バブル | `#FF8FA3` | ピンク |
| 協力アクション | `#2BD576` | 明るい緑 |
| 裏切りアクション | `#FF5C5C` | 赤 |
| 均衡ハイライト | `#FFC542` | イエロー、吹き出しの縁取りに使用 |
| サブテキスト | `#8A8A8A` | グレー |

### 案C: ボードゲーム/カードゲーム風（アナログ卓上感）
木目やフェルト調の背景に、利得表を「トランプの手札対決」のように見せる。落ち着きつつも遊び心があり、大人向け・企業研修/大学講義でも使いやすい中庸なトーン。3案の中で最も汎用性が高く、初期リリースの推奨候補。

**配色パレット**
| 用途 | HEX | 備考 |
|---|---|---|
| 背景（フェルト） | `#2E5339` | ディープグリーン |
| テーブル縁/木目アクセント | `#8B5E3C` | ウッドブラウン |
| カード面 | `#FFF8ED` | アイボリー |
| 協力カード | `#3FA796` | ティール |
| 裏切りカード | `#D9534F` | レンガ赤 |
| 均衡マーカー | `#F2C14E` | マスタードゴールド、金の刻印風 |
| テキスト | `#2B2B2B` | ほぼ黒 |

**採用**: 「裏切りおでん」（初心者モード）は**案C（ボードゲーム風）**を正式採用済み。結果画面の演出のみ案A（レトロ）のエフェクトをハイブリッド採用。

---

## 3. タイポ&レイアウト方針

- **見出し/数字（利得・スコア）**: 極太の丸ゴシック or 8bit風ピクセルフォント（案Aの場合は `Press Start 2P` 系、案B/Cは `Rounded Mplus` / `M PLUS Rounded 1c` 系）で、利得の数字は常に画面内で最も強いコントラストを持たせる。
- **本文/説明文**: 可読性重視のゴシック体（`Noto Sans JP`）、行間は広め（1.7〜1.8）にして「今何が起きたか」の説明を読みやすくする。
- **レイアウト原則**:
  - 1画面1判断（選択画面では他の情報を最小限にし、"今どちらを選ぶか"だけに集中させる）
  - 利得表は常に2×2グリッドで固定し、自分の選択列・相手の選択行をハイライトで追従表示
  - 均衡セルには金枠+アイコン（星や王冠）で「ここが均衡」を視覚的に一目で分からせる
  - モバイルファースト（縦画面で親指操作完結、ボタンは画面下部1/3に配置）

---

## 4. 画面構成案（ワイヤーフレーム説明）※「裏切りおでん」初心者モード

### Screen 1: 対戦セットアップ
- 中央に「対 CPU」「対 人」の2択カード
- 案C基調ならテーブルに2組の手札が伏せて置かれている演出

### Screen 2: 選択画面（プレイヤーのターン）
- 上部: 相手のアイコン（表情は伏せ字/クエスチョンマーク、思わせぶりな表情アニメーションでブラフを演出）
- 中央: 大きな2ボタン「協力する」「裏切る」（色は協力=緑系、裏切り=赤系で統一、案A/B/C共通ルール）
- 下部: 経過ターン数・簡易スコアのみ（利得表はまだ見せない、駆け引き感を残す）

### Screen 3: 相手の選択（同時公開演出）
- カードめくりアニメーション（案C）/ VS画面の技名表示（案A）/ 既読→リアクション表示（案B）で"同時に開示された"感を強調
- 2秒程度のタメ演出を入れることで「面白おかしさ」の山場を作る

### Screen 4: 結果表示 + 利得表オーバーレイ
- 画面上半分: 2人の選択と結果（点数増減をアニメーションで表示）
- 画面下半分: 2×2ペイオフマトリクスをその場でオーバーレイ表示し、今回の結果セルを光らせる
- 均衡セルには常時金枠+「これがナッシュ均衡だよ」という吹き出し解説ボタン（タップで1行解説がポップアップ）
- 「もう一度」「別の利得表で試す」の2ボタンで次アクションへ誘導

### Screen 5: 均衡発見演出（学習の山場）
- 複数ターン後、均衡に収束したタイミングで「均衡到達！」を派手に演出（案Aなら8bitファンファーレ的な画面フラッシュ、案Bならスタンプ乱舞、案Cなら金貨が舞う）
- ここで初めて「ナッシュ均衡とは何か」を1〜2文で解説するモーダルを出す（説明を先に出さず、体験後に出すのが理解定着のコツ）

---

## 5. ムードボード参考キーワード（画像生成AI/デザイン検索用）※初心者モード共通

- `retro arcade game UI, neon pixel art, VS screen, fighting game HUD`
- `board game table felt texture, wooden tabletop, card reveal animation`
- `meme UI, chat bubble reaction, sticker pop animation, playful mobile app`
- `payoff matrix infographic, 2x2 grid highlight, game theory visualization`
- `prisoner's dilemma pop art illustration, comic style characters facing off`
- `mobile game result screen, confetti burst, score counter animation`
- `flat design duotone game app, bold rounded buttons, high contrast CTA`

---

## 6. 8bit RPGモード ビジュアル方向性（初版・戦闘連動案）

※このセクションは「村人に話しかけるとバトルが始まる」という初期仮説時点での設計。実際の仕様（クイズ出題型・上級者向け）が確定した後は**セクション7を正とする**。ドット絵の配色・トーン方針自体はセクション7でも継承しているため、参考情報として残置する。

案Aのレトロトーンを拡張し、「村を歩いて村人に話しかけると利得表バトルが始まる」RPGモードのビジュアル仕様を定義する。既存の対戦UI（Screen 1〜5）とはレイヤーを分け、RPGモードは「探索パート」、対戦UIは「バトルパート」として明確に切り替える。

### 6.1 トーン&マナー
- 参照点は初代『ドラゴンクエスト』〜『ポケットモンスター 赤緑』の見下ろし型2Dドット絵。16x16〜32x32ドットのキャラクター、8〜16色パレットに制限した"制約の美学"を活かす。
- 村人は「協力タイプ（緑系配色）」「裏切りタイプ（赤系配色）」を服装の色で暗示し、話しかける前から性格を薄っすら匂わせる（ただし確定情報にはしない＝駆け引きの伏線）。
- 会話ウィンドウは往年のRPGの定番である「黒背景+白枠+三角ポインタ」を踏襲し、学習者に"あのRPGの感覚"を想起させることで心理的ハードルを下げる。

### 6.2 配色パレット（RPG探索パート・初版）
| 用途 | HEX | 備考 |
|---|---|---|
| マップ地面（草原） | `#5FA052` | 8bit的な単色ベタ塗り草地 |
| マップ地面（土/村の広場） | `#C89666` | 明るめの土色 |
| 建物壁面 | `#8B5E3C` | 木造家屋、案Cのウッドブラウンと統一感を持たせる |
| 屋根 | `#B33B3B` | レンガ赤、彩度を落とし過ぎずレトロ感を出す |
| 水（川/井戸） | `#3FA0C8` | シアン寄りブルー |
| プレイヤーキャラ主線 | `#1A1A2E` | 全キャラ共通のアウトライン色（案Aの背景色を流用し世界観を統一） |
| 協力タイプ村人の服 | `#4ADE80` | 案Aの協力ボタン色と同一にして一貫性を持たせる |
| 裏切りタイプ村人の服 | `#F97316` | 案Aの裏切りボタン色と同一 |
| ダイアログウィンドウ背景 | `#0D0D1A` | ほぼ黒、ノイズの少ない濃紺黒 |
| ダイアログウィンドウ枠線 | `#FFE066` | 均衡マーカーと同じゴールドで「重要な会話」を示唆 |
| ダイアログテキスト | `#F5F5F5` | オフホワイト、可読性優先 |

---

## 7. 8bitRPGモード（クイズ型・上級者向け）詳細仕様 ★最新版

「裏切りおでん」（初心者モード・案C ボードゲーム風）を土台としつつ、村を探索し村人からゲーム理論クイズを出され、ナッシュ均衡を正しく選ぶとボーナスを獲得できる**上級者向けクイズモード**の仕様。本格的なドット絵素材（画像生成AIで制作、CSS簡易表現ではない）を前提とする。

### 7.1 案Cとのトーンの繋がり方

**方針: 「継承しつつドット絵化 + 黄昏〜夜の村」で上級感を演出**

- 色相そのもの（深緑・ウッドブラウン・マスタードゴールド）は初心者モードから直接継承し、プレイヤーが「同じ世界の続き」と認識できるようにする。これにより初心者→上級者のモード遷移が唐突にならない。
- ただし全体の**明度を一段階下げ、彩度を絞った"黄昏〜夜"のトーン**にシフトすることで、「初心者モード＝昼の卓上ゲーム」「上級者モード＝夜の冒険」という明確なレベル感の差別化を作る。カード式の落ち着いた学習から一歩踏み出し、探索して自ら知識を試しに行くという能動性を色でも表現する。
- 均衡マーカーの**マスタードゴールド（#F2C14E系）は全モード共通の「正解・均衡」のサイン**として固定し、プレイヤーがどのモードにいても「金色＝ナッシュ均衡」という視覚言語を一貫させる。

**配色パレット（上級者クイズモード / 8bit RPG）**
| 用途 | HEX | 備考 |
|---|---|---|
| マップ地面（夜の草原） | `#2F4A34` | 案Cの`#2E5339`を暗く彩度を落として継承 |
| マップ地面（村の広場・松明明かり） | `#6E5230` | ウッドブラウン`#8B5E3C`を暗くした夜間トーン |
| 建物壁面 | `#5B4128` | 同系統をさらに暗く |
| 屋根/アクセント | `#8B3A3A` | くすんだレンガ赤、彩度を抑え夜の静けさを表現 |
| 空（夜空） | `#1B2A4A` | 濃紺、星空演出の背景 |
| 水面（月明かり反射） | `#4A7A8C` | 落ち着いたシアン |
| 主線（キャラ・建物共通） | `#1A1420` | ほぼ黒に近い焦げ茶紫、8bitらしい引き締め |
| クイズ正解時ハイライト（均衡マーカー） | `#F2C14E` | 案C・案A共通のゴールドをそのまま踏襲。全モード共通言語 |
| クイズ不正解時ハイライト | `#8C3B3B` | くすんだ赤、派手すぎない「残念」トーン |
| ダイアログウィンドウ背景 | `#12101A` | ほぼ黒 |
| ダイアログウィンドウ枠線 | `#F2C14E` | 均衡マーカーと共通のゴールド枠 |
| ダイアログテキスト | `#F5EFE0` | 温かみのあるオフホワイト（案Cのカード色`#FFF8ED`に寄せる） |

### 7.2 ドット絵アセットリスト

Creatorが `outputs/quiz_content.md` にてNPCの個別設定（名前・性格・出題内容）を並行検討中のため、ここでは**汎用的な見た目の方向性のみ定義**し、具体的なNPC名との紐付けは実装時・コンテンツ確定後に行う想定とする。

**① 村マップ**
- 見下ろし型（トップダウン）、案Cのウッドブラウン/ディープグリーンを継承した夜の村。タイルは16x16pxを基本単位とし、4〜6エリア（広場・宿屋前・畑・港/井戸・森の入口など）に分割。各エリアの入口に松明やランタンを置き、暗い中でも視認性を確保する。
- 出題NPCがいるエリアは地面タイルの模様を微妙に変える（例: 石畳パターン）ことで「ここでイベントがある」と直感的に伝える。

**② プレイヤーキャラ**
- 16x16〜32x32px、4方向（上下左右）×2〜3フレームの歩行アニメーション。案A/Cのプレイヤーカラー（シアン系）をワンポイントのマント/帽子色に採用し、既存モードとの主人公同一性を示す。

**③ 村人NPC（汎用アーキタイプ・3〜5体分）**
Creatorの個別設定と後から紐付けやすいよう、**出題ジャンル別の役割アーキタイプ**として抽象定義する:
- アーキタイプ1「商人系」: 取引・価格競争系の問題を出す想定。服装は暖色（テラコッタ/マスタード系）、荷物袋を背負ったシルエット。
- アーキタイプ2「番人/衛兵系」: 抜け駆け・裏切り系の問題（囚人のジレンマ系）を出す想定。服装は寒色（インディゴ/スチールブルー）、槍や盾のシルエット。
- アーキタイプ3「長老/学者系」: 総合・応用問題や解説役。ローブ姿、杖を持ち落ち着いた紫/深緑系の服。
- アーキタイプ4「子供/旅人系」: 導入・チュートリアル的な易問担当。明るい黄色/オレンジの軽装、身長を低めに。
- アーキタイプ5「謎の仮面NPC系」（任意/ボーナスステージ用）: 高難度問題担当。黒〜濃紫のローブに金の仮面で「特別感」を演出、均衡マーカーと同じゴールドを装飾に使い「正解すると得る者」を暗示。

いずれも主線は`#1A1420`で統一し、既存の初心者モードキャラクターと絵柄トーンを揃える。

**④ クイズ出題ダイアログボックス/利得表オーバーレイ**
- ダイアログボックスは「黒背景+ゴールド枠+三角ポインタ」の伝統的RPGスタイル（7.1のパレット参照）。
- クイズ内で利得表を見せる際は、セクション4のペイオフマトリクスUIをドット絵化した簡易版として表示（2×2グリッド、セルは8bit風の枠線、選択中のセルは点滅アニメーション）。
- 選択肢は「Aを選ぶ/Bを選ぶ」のような簡易ボタンではなく、RPGのコマンド選択（▶カーソルで選ぶ形式）に寄せることで世界観を統一。

**⑤ 正解/不正解時のエフェクト演出**
- 正解（ナッシュ均衡を正しく選択）: ゴールドの光の粒子が画面下から立ち上る、村人の頭上に星マークが点滅、BGM的な短いファンファーレのシルエット表現（実装はCoder/サウンド担当と連携）。
- 不正解: 画面が一瞬赤〜暗いトーンに軽くフラッシュし、村人が首を横に振るドット絵の1コマモーション。ペナルティは重くしすぎず「もう一度挑戦できる」ことが伝わる軽いトーンに留める（学習継続のモチベーションを削がない）。

### 7.3 画像生成AI向けプロンプト例（アセット別）

**① 村マップ（夜の村・見下ろし型タイルセット）**
```
top-down 2D pixel art village map at dusk/night, 16-bit RPG tileset, deep green grass tiles darkened for nighttime, dark wood-brown houses, warm torchlight glow around building entrances, cobblestone plaza with subtle pattern variation near event NPCs, muted color palette (deep green #2F4A34, dark wood #6E5230, indigo night sky #1B2A4A), SNES-era JRPG aesthetic, tile-based, 16x16px grid, high detail pixel art
```

**② プレイヤーキャラ（歩行アニメーション）**
```
16x16 pixel art RPG character sprite sheet, top-down walking animation, 4 directions (up/down/left/right), 3 frames per direction, cyan accent cape or hat as signature color (#00E5FF), simple limited color palette, dark outline (#1A1420), retro 16-bit JRPG style, transparent background
```

**③ 村人NPC（アーキタイプ例：商人系/番人系/長老系）**
```
16x16 pixel art villager NPC sprite, merchant archetype, warm terracotta and mustard clothing, carrying a small trade sack, friendly rounded silhouette, dark outline (#1A1420), 16-bit retro JRPG style, transparent background, single idle frame plus 1 talking animation frame
```
```
16x16 pixel art villager NPC sprite, guard/sentry archetype, indigo and steel blue uniform, holding a small spear or shield, alert posture, dark outline, 16-bit retro JRPG style, transparent background
```
```
16x16 pixel art elder/scholar NPC sprite, deep purple and forest green robe, wooden staff, calm wise expression, dark outline, 16-bit retro JRPG style, transparent background
```

**④ クイズダイアログボックス + 利得表オーバーレイ**
```
retro 16-bit RPG dialogue box UI, black background (#12101A), gold pixel border (#F2C14E), small triangle text-advance pointer, warm off-white text area, transparent background, NES/SNES era UI aesthetic
```
```
pixel art 2x2 payoff matrix grid UI overlay, retro RPG command-select style, gold pixel border highlighting selected cell, blinking cursor arrow, dark background, 8-bit style, game theory visualization
```

**⑤ 正解/不正解エフェクト**
```
pixel art correct-answer effect, gold sparkle particles rising from bottom of screen, small star icon flashing above character head, retro 16-bit RPG victory effect, transparent background, warm gold color (#F2C14E)
```
```
pixel art incorrect-answer effect, brief muted red screen flash, villager NPC shaking head in single-frame pixel animation, subdued tone (not punishing), retro 16-bit RPG style
```

---

## 8. ムードボード参考キーワード（8bit RPGクイズモード追加分）

- `dusk village pixel art RPG, torch-lit plaza, retro JRPG exploration`
- `16-bit fantasy village NPC archetypes, merchant guard elder pixel sprites`
- `retro RPG quiz dialogue UI, gold bordered text box, command select cursor`
- `pixel art gold sparkle correct answer effect, retro game reward animation`
- `SNES era village tileset, warm lantern light, cobblestone detail`

---

*Designer担当 作成。実装はCoder、コンセプト詳細はCreator/PdMの成果物と合わせて統合してください。*
