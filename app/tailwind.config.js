/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        // レトロRPG（NES風）パレット — ui/sprites.js の PALETTE と対応
        nes: {
          black: '#0F0F0F',
          white: '#FCFCFC',
          silver: '#BCBCBC',
          gray: '#7C7C7C',
          green: '#00A800',
          lime: '#58D854',
          moss: '#006800',
          orange: '#E45C10',
          rust: '#A83000',
          dirt: '#C84C0C',
          yellow: '#F8B800',
          red: '#F83800',
          crimson: '#D82800',
          blue: '#3CBCFC',
          navy: '#0058F8',
          night: '#101040',
          purple: '#8058F8',
          skin: '#FCA044',
          brown: '#7C3C00',
        },
        // 旧パレット（互換用に残置）
        felt: '#2E5339',
        feltDark: '#24422D',
        wood: '#8B5E3C',
        card: '#FFF8ED',
        coop: '#3FA796',
        defect: '#D9534F',
        gold: '#F2C14E',
        ink: '#2B2B2B',
        rpgSky: '#1B2A4A',
        rpgGround: '#2F4A34',
        rpgPlaza: '#6E5230',
        rpgWall: '#5B4128',
        rpgRoof: '#8B3A3A',
        rpgWater: '#4A7A8C',
        rpgDialog: '#12101A',
        rpgText: '#F5EFE0',
        rpgWrong: '#8C3B3B',
      },
      fontFamily: {
        pixel: ['"DotGothic16"', '"Noto Sans JP"', 'monospace'],
        arcade: ['"Press Start 2P"', '"DotGothic16"', 'monospace'],
        // 互換エイリアス
        rounded: ['"DotGothic16"', 'monospace'],
        body: ['"DotGothic16"', 'monospace'],
      },
      keyframes: {
        goldflash: {
          '0%, 100%': { boxShadow: '0 0 0 0 rgba(248,184,0,0)' },
          '50%': { boxShadow: '0 0 16px 4px rgba(248,184,0,0.9)' },
        },
        pxblink: {
          '0%, 49%': { opacity: '1' },
          '50%, 100%': { opacity: '0' },
        },
        pxbob: {
          '0%, 49%': { transform: 'translateY(0)' },
          '50%, 100%': { transform: 'translateY(-2px)' },
        },
        pxshake: {
          '0%, 100%': { transform: 'translateX(0)' },
          '25%': { transform: 'translateX(-4px)' },
          '75%': { transform: 'translateX(4px)' },
        },
      },
      animation: {
        goldflash: 'goldflash 1.2s ease-in-out infinite',
        pxblink: 'pxblink 0.9s linear infinite',
        pxbob: 'pxbob 0.7s linear infinite',
        pxshake: 'pxshake 0.15s linear 3',
      },
    },
  },
  plugins: [],
}
