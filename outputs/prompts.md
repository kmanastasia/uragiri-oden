# 各ツール向け最適プロンプト例 — ナッシュ均衡ゲームアプリ

このSquadの成果物（inspiration.md / design_spec.md / product_strategy.md）を次のステップで活用するためのプロンプト例集です。

---

## 1. 画像生成AI（ムードボード・アイキャッチ用）— Midjourney / Stable Diffusion / DALL-E向け

design_spec.mdの配色（案C：ボードゲーム風）をベースにしたプロンプト:

```
board game table felt texture in deep green (#2E5339), wooden tabletop accent (#8B5E3C),
ivory playing cards (#FFF8ED) with teal and brick-red action icons,
mustard gold highlight glow on a winning card, cozy tabletop game photography,
warm soft lighting, top-down flat lay composition, minimalist flat design, high contrast CTA buttons
--ar 16:9
```

結果画面の"均衡到達"演出用（案Aのレトロエフェクトをハイブリッド）:

```
retro 8bit victory screen effect, gold coins raining, pixel confetti burst,
neon fighting-game VS screen accent, crown icon glowing gold,
mobile game result screen, playful comic style, duotone teal and crimson
```

---

## 2. Genspark（スライド化・訴求資料作成用）

```
以下のゲームアプリ企画を、投資家/社内向けの3枚構成スライドにまとめてください。
1枚目: コンセプト（『裏切りおでん』でナッシュ均衡を体で学ぶ）
2枚目: 学習効果の仕組み（体験→気づき→解説の3段階、均衡ハイライトUI）
3枚目: 今後の拡張ロードマップ（対人戦・追加題材・均衡ループ迷路）
トーンはポップで親しみやすく、配色は深緑(#2E5339)×マスタードゴールド(#F2C14E)を基調に。
```

---

## 3. ChatGPT / Claude（Phase2企画のブレスト用）

```
ゲーム理論学習アプリ「裏切りおでん」のMVPが完成しました。
2×2利得表（囚人のジレンマ／Battle of the Sexes）×bot3種×10ラウンド反復の設計です。
Phase2として「非同期対人戦」を追加する場合、Supabase(Postgres+Realtime)を使って
・対戦ルームの作成/共有URL
・両者の手が揃うまでの待機UI
・チート防止（自分の手を先に公開しない）
の3点を満たす実装方針を、React+Viteの既存コードベース（useReducerでゲーム状態管理）
に馴染む形で提案してください。
```

---

## 4. 音楽/効果音生成AI（Suno / ElevenLabs Sound Effects向け、Phase2で凝った演出を足す場合）

Creatorのinspiration.mdにある「音のフック」を将来的に本格音源化する場合の参考プロンプト:

```
[効果音] 南京錠がカチッと閉まる短い金属音、0.3秒、乾いた質感、達成感のあるクリック音
[効果音] テープが伸びるようなワウンという減速音、緊張感、0.5秒
[BGM] 森の環境音、小鳥のさえずりが徐々に増えていく、信頼感が高まる穏やかな上昇感、ループ可能
```

---

## 5. デプロイ/公開用（Vercel設定コピペ用）

```
Framework Preset: Vite
Root Directory: app
Build Command: npm run build
Output Directory: dist
Install Command: npm install
```

---

*Lead作成。各プロンプトは叩き台です。実際の生成結果を見ながら調整してください。*


---

## 6. レトロRPGピクセルアート版（2026-07-04 刷新後）

現行UIは外部画像なし（文字グリッド→SVG合成）。差し替え用ドット絵を画像AIで作る場合:

### 画像生成（ChatGPT/DALL·E・Midjourney・にじジャーニー）
```
16x16 pixel art sprite of a tiny RPG hero with a red cap, NES color palette
(black outline, #FCA044 skin, #D82800 red, #0058F8 blue), white background,
no anti-aliasing, chunky pixels, top-down JRPG style, sprite sheet with
4 directions (down/up/left/right) x 2 walking frames
```

### タイトル画面ロゴ（Genspark / Canva）
```
「裏切りおでん」のファミコン風タイトルロゴ。8bitピクセルフォント、
金色文字に暗い赤の落ち影（4pxハードシャドウ）、黒背景、下部に緑の森と
ドット絵の主人公。1280x720、CRTスキャンライン質感
```

### BGM（Suno / Udio）
```
8-bit chiptune, cheerful village theme, square wave lead, triangle bass,
90 BPM, loopable, NES soundfont, nostalgic JRPG overworld
```

### 実装済み効果音（Web Audio合成・sound.js）
カーソル移動 playBlip / 決定 playConfirm / 足音 playStep /
文字送り playText / ファンファーレ playFanfare / 戦闘突入 playBattleStart
