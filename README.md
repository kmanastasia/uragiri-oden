# 裏切りおでん — ナッシュ均衡RPG

ゲーム理論の**ナッシュ均衡**を、遊びながら体で覚えるレトロRPG風Webゲーム。
NES風ピクセルアート（外部画像なし・全スプライトをコードで自前描画）＋ Z/X/十字キーのゲーム操作。

## 3つのモード

| モード | ゲーム | 学べること |
|---|---|---|
| しょしんしゃモード | 同時ゲーム（囚人のジレンマ / Battle of the Sexes）を bot と10回戦 | 「毎回ここに落ちる」均衡の体感 |
| じゅんばんモード | 逐次ゲーム（信頼ゲーム / 参入ゲーム）をゲームの木で5回戦 | バックワード・インダクション、空脅し、部分ゲーム完全均衡 |
| じょうきゅうモード | 均衡の村で村人5人の利得表クイズ | 均衡を自力で「見抜く」卒業試験 |

均衡の正解はすべて自動算出（`src/game/equilibrium.js` / `src/game/seq.js`）。利得表を書き換えても正解・解説が追従します。

## 動かし方

```bash
cd app
npm install
npm run dev   # http://localhost:5173
```

## 技術

- React 18 + Vite 5 + Tailwind CSS 3 + Framer Motion
- ドット絵: 文字グリッド → SVG 描画（`app/src/ui/sprites.js`）
- 効果音: Web Audio API 合成（外部音源なし）
- フォント: DotGothic16 + Press Start 2P

`outputs/` には企画〜実装のドキュメント（Squad 制作記録）が入っています。

---

© 2026 Renel. Studio / Karen Murata
