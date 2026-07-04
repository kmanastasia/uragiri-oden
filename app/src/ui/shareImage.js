// 全クリア記念のシェア画像を Canvas で生成する（1080x1080・Instagram向け正方形）。
// ドット絵は sprites.js の文字グリッドをそのまま fillRect で拡大描画（外部画像不要）。
import { PALETTE, SPRITES } from './sprites.js'
import { SHARE_TEXT, shareUrl } from '../config.js'

const SIZE = 1080

function drawSprite(ctx, name, x, y, scale) {
  const spr = SPRITES[name]
  if (!spr) return
  spr.rows.forEach((row, ry) => {
    for (let rx = 0; rx < row.length; rx += 1) {
      const ch = row[rx]
      if (ch === '.') continue
      ctx.fillStyle = (spr.pal && spr.pal[ch]) || PALETTE[ch] || '#FF00FF'
      ctx.fillRect(x + rx * scale, y + ry * scale, scale, scale)
    }
  })
}

function spriteWidth(name, scale) {
  const spr = SPRITES[name]
  return spr ? spr.rows[0].length * scale : 0
}

// クリア画像を生成して { blob, dataUrl } を返す
export async function buildClearImage() {
  // Webフォントを Canvas で使えるように先に読み込む
  if (typeof document !== 'undefined' && document.fonts) {
    try {
      await Promise.all([
        document.fonts.load('16px "DotGothic16"'),
        document.fonts.load('16px "Press Start 2P"'),
      ])
    } catch {
      /* フォント未取得でも既定フォントで描画継続 */
    }
  }

  const canvas = document.createElement('canvas')
  canvas.width = SIZE
  canvas.height = SIZE
  const ctx = canvas.getContext('2d')
  ctx.imageSmoothingEnabled = false

  // 背景
  ctx.fillStyle = '#0F0F0F'
  ctx.fillRect(0, 0, SIZE, SIZE)

  ctx.textAlign = 'center'

  // ALL CLEAR!
  ctx.fillStyle = '#F8B800'
  ctx.font = '48px "Press Start 2P", monospace'
  ctx.fillText('ALL CLEAR!', SIZE / 2, 130)

  // 王冠
  const crownScale = 16
  drawSprite(ctx, 'crown', (SIZE - spriteWidth('crown', crownScale)) / 2, 170, crownScale)

  // タイトルロゴ（ハードシャドウ）
  ctx.font = 'bold 108px "DotGothic16", sans-serif'
  ctx.fillStyle = '#A83000'
  ctx.fillText('裏切りおでん', SIZE / 2 + 7, 430 + 7)
  ctx.fillStyle = '#F8B800'
  ctx.fillText('裏切りおでん', SIZE / 2, 430)

  ctx.font = '26px "Press Start 2P", monospace'
  ctx.fillStyle = '#3CBCFC'
  ctx.fillText('NASH EQUILIBRIUM QUEST', SIZE / 2, 500)

  // 称号
  ctx.font = '54px "DotGothic16", sans-serif'
  ctx.fillStyle = '#FCFCFC'
  ctx.fillText('称号「均衡ハンター」獲得！', SIZE / 2, 600)

  // キャラ勢ぞろい（村人5体 + 主人公）
  const cast = ['ganzou', 'rina', 'shizu', 'taro', 'fukurou', 'hero_down']
  const charScale = 8
  const gap = 24
  const rowWidth =
    cast.reduce((acc, c) => acc + spriteWidth(c, charScale), 0) + gap * (cast.length - 1)
  let cx = (SIZE - rowWidth) / 2
  cast.forEach((c) => {
    drawSprite(ctx, c, cx, 660, charScale)
    cx += spriteWidth(c, charScale) + gap
  })

  // URL
  ctx.font = '34px "DotGothic16", sans-serif'
  ctx.fillStyle = '#BCBCBC'
  const url = shareUrl().replace(/^https?:\/\//, '')
  if (url) ctx.fillText(url, SIZE / 2, 900)

  // 足元の草地ストリップ（タイル敷き詰め）
  const grassRows = [
    'GGgGGGGGGGgGGGGG',
    'GDGGGgGGGGDGGgGG',
    'GGgGGGGDGGGGgGGG',
  ]
  const gs = 10
  for (let ty = 0; ty < grassRows.length; ty += 1) {
    for (let tx = 0; tx * gs < SIZE; tx += 1) {
      const ch = grassRows[ty][tx % 16]
      ctx.fillStyle = PALETTE[ch]
      ctx.fillRect(tx * gs, SIZE - grassRows.length * gs + ty * gs, gs, gs)
    }
  }

  const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/png'))
  return { blob, dataUrl: canvas.toDataURL('image/png') }
}

// モバイルは Web Share API（Instagram等へ直接シェア）、PC はPNGダウンロードにフォールバック。
// 戻り値: 'shared' | 'downloaded' | 'cancelled'
export async function shareOrDownloadImage(blob) {
  const file = new File([blob], 'uragiri-oden-allclear.png', { type: 'image/png' })
  if (typeof navigator !== 'undefined' && navigator.canShare && navigator.canShare({ files: [file] })) {
    try {
      await navigator.share({ files: [file], text: `${SHARE_TEXT} ${shareUrl()}` })
      return 'shared'
    } catch {
      return 'cancelled' // ユーザーがシェアシートを閉じた
    }
  }
  const a = document.createElement('a')
  a.href = URL.createObjectURL(blob)
  a.download = 'uragiri-oden-allclear.png'
  a.click()
  setTimeout(() => URL.revokeObjectURL(a.href), 10000)
  return 'downloaded'
}
