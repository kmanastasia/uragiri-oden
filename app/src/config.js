// 公開・シェア関連の設定。公開時はここだけ書き換えればOK。

// デプロイ後のURL（例: 'https://uragiri-oden.vercel.app'）。
// 空文字のあいだは、今ひらいているページのURL（window.location.href）をシェアに使う。
export const APP_URL = ''

// 全クリア時のシェア文
export const SHARE_TEXT =
  '『裏切りおでん』全クリア！称号「均衡ハンター」を獲得🏆 どんな利得表からもナッシュ均衡を見抜けるようになった…！'

export const SHARE_HASHTAGS = ['裏切りおでん', 'ナッシュ均衡', 'ゲーム理論']

// OFUSE（さしいれ）のプロフィールURL
export const OFUSE_URL = 'https://ofuse.me/0b7e0792'

// シェアに載せるURL（APP_URL 優先、未設定なら現在のページ）
export function shareUrl() {
  if (APP_URL) return APP_URL
  if (typeof window !== 'undefined') return window.location.href
  return ''
}

// X（旧Twitter）のシェア画面を新しいタブで開く（リンク付き）
export function shareOnX() {
  const params = new URLSearchParams()
  params.set('text', SHARE_TEXT)
  const url = shareUrl()
  if (url) params.set('url', url)
  if (SHARE_HASHTAGS.length > 0) params.set('hashtags', SHARE_HASHTAGS.join(','))
  window.open(`https://twitter.com/intent/tweet?${params.toString()}`, '_blank', 'noopener')
}

// OFUSE ページを新しいタブで開く
export function openOfuse() {
  window.open(OFUSE_URL, '_blank', 'noopener')
}
