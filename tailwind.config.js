/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        primary: {
          50:  '#e8f0f7',
          100: '#c5d6ea',
          200: '#9fbbd9',
          300: '#769fc8',
          400: '#578ab9',
          500: '#3975aa',
          600: '#2d6499',
          700: '#1f5080',
          800: '#1a3c5e',
          900: '#0f2640',
        },
        accent: {
          50:  '#e0f5f0',
          100: '#b3e5d9',
          200: '#80d3bf',
          300: '#4dc1a4',
          400: '#26b390',
          500: '#16a085',
          600: '#0d8f74',
          700: '#077a60',
          800: '#04654d',
          900: '#01503b',
        },
      },
      fontFamily: {
        display: ['"Playfair Display"', 'Georgia', 'serif'],
        body: ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
      },
      animation: {
        'fade-in': 'fadeIn 0.4s ease-out',
        'slide-up': 'slideUp 0.3s ease-out',
        'slide-in-right': 'slideInRight 0.3s ease-out',
        'pulse-slow': 'pulse 3s infinite',
      },
      keyframes: {
        fadeIn:       { '0%': { opacity: '0' }, '100%': { opacity: '1' } },
        slideUp:      { '0%': { opacity: '0', transform: 'translateY(12px)' }, '100%': { opacity: '1', transform: 'translateY(0)' } },
        slideInRight: { '0%': { opacity: '0', transform: 'translateX(12px)' }, '100%': { opacity: '1', transform: 'translateX(0)' } },
      },
      boxShadow: {
        'card':      '0 1px 3px rgba(0,0,0,0.06), 0 4px 16px rgba(26,60,94,0.08)',
        'card-hover':'0 4px 12px rgba(0,0,0,0.08), 0 12px 32px rgba(26,60,94,0.12)',
        'glow':      '0 0 20px rgba(22,160,133,0.3)',
      },
    },
  },
  plugins: [],
}
