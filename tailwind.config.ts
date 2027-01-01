import type { Config } from 'tailwindcss'

const config: Config = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      fontFamily: {
        poppins: ['var(--font-poppins)', 'Poppins', 'sans-serif'],
        display: ['var(--font-pacifico)', 'Pacifico', 'cursive'],
        sans: ['var(--font-poppins)', 'Poppins', 'sans-serif'],
      },
      colors: {
        marie: {
          blush: '#FFF5F8',
          petal: '#FCE7F3',
          bow: '#F472B6',
          rose: '#EC4899',
          berry: '#BE185D',
          cream: '#FFFDF9',
          ink: '#3F2D36',
          muted: '#8F7B85',
        },
      },
      boxShadow: {
        card: '0 2px 10px rgba(236, 72, 153, 0.06), 0 1px 2px rgba(15, 23, 42, 0.04)',
        'card-hover': '0 10px 26px rgba(236, 72, 153, 0.14), 0 2px 6px rgba(15, 23, 42, 0.05)',
        pink: '0 8px 22px rgba(236, 72, 153, 0.25)',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0', transform: 'translateY(12px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        floatSoft: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-8px)' },
        },
      },
      animation: {
        fadeIn: 'fadeIn 0.28s ease-out forwards',
        floatSoft: 'floatSoft 3.6s ease-in-out infinite',
      },
    },
  },
  plugins: [],
}

export default config
