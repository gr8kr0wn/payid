/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        gaming: {
          bg: '#0B0B12',
          surface: '#12121D',
          card: '#15151F',
          hover: '#1D1D2A',
          border: '#27273A',
          accent: '#7B61FF',
          'accent-hover': '#6A4FF0',
          'accent-soft': '#A08CFF',
          cyan: '#22D3EE',
          blue: '#4facfe',
          purple: '#9d4edd',
          neon: '#A08CFF',
          gold: '#FBBF24',
          yellow: '#facc15',
          green: '#10B981',
          red: '#F43F5E'
        }
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'system-ui', '-apple-system', 'sans-serif'],
        display: ['Teko', 'sans-serif'],
      },
      boxShadow: {
        'glow-accent': '0 0 25px -5px rgba(123, 97, 255, 0.45)',
        'glow-cyan': '0 0 25px -5px rgba(34, 211, 238, 0.35)',
        'glow-purple': '0 0 25px -5px rgba(168, 85, 247, 0.4)',
        'glow-gold': '0 0 25px -5px rgba(251, 191, 36, 0.4)',
        'glow-card': '0 10px 30px -10px rgba(0, 0, 0, 0.7)',
        'lift': '0 12px 32px -12px rgba(0, 0, 0, 0.65)',
      },
      animation: {
        'pulse-subtle': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'float': 'float 4s ease-in-out infinite',
        'fade-in': 'fade-in 0.25s ease-out',
        'slide-up': 'slide-up 0.3s ease-out',
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-8px)' },
        },
        'fade-in': {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        'slide-up': {
          '0%': { opacity: '0', transform: 'translateY(12px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
      }
    },
  },
  plugins: [],
}
