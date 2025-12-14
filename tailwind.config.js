/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        background: '#121212',
        'background-light': '#1A1A1A',
        primary: '#F5F5F5',
        secondary: '#A1A1AA',
        accent: {
          blue: '#00A3FF',
          green: '#00FFB2',
          red: '#FEE2E2',
          yellow: '#FEF3C7'
        },
        strategize: {
          dark: '#0b1121',
          navy: '#131e33',
          panel: '#192c55',
          border: '#2a3654',
          muted: '#a1a1aa',
          blue: {
            DEFAULT: '#4e8bed',
            light: '#60a5fa',
          },
          green: {
            DEFAULT: '#10b981',
            light: '#34d399',
          },
          orange: {
            DEFAULT: '#ff7642',
            light: '#ffb366',
          },
        }
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      backgroundImage: {
        'gradient-primary': 'linear-gradient(135deg, #00A3FF 0%, #00FFB2 100%)',
        'gradient-strategize': 'linear-gradient(135deg, #4E8BED 0%, #60A5FA 100%)',
        'gradient-strategize-green': 'linear-gradient(135deg, #10B981 0%, #34D399 100%)',
        'gradient-strategize-orange': 'linear-gradient(135deg, #FF7642 0%, #FFB366 100%)',
      },
      backdropBlur: {
        '3xl': '40px',
      },
      boxShadow: {
        'glow-blue': '0 0 20px rgba(78, 139, 237, 0.4), 0 0 40px rgba(78, 139, 237, 0.2)',
        'glow-green': '0 0 20px rgba(16, 185, 129, 0.4), 0 0 40px rgba(16, 185, 129, 0.2)',
        'glow-orange': '0 0 20px rgba(255, 118, 66, 0.4), 0 0 40px rgba(255, 118, 66, 0.2)',
        'card': '0 10px 30px rgba(0, 0, 0, 0.25), 0 4px 10px rgba(0, 0, 0, 0.15)',
      },
      animation: {
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'glow': 'glow 2s ease-in-out infinite alternate',
        'shimmer': 'shimmer 2s linear infinite',
        'pulse-blue': 'pulse-blue 2s infinite ease-in-out',
        'pulse-orange': 'pulse-orange 2s infinite ease-in-out',
        'pulse-green': 'pulse-green 2s infinite ease-in-out',
      },
      keyframes: {
        glow: {
          '0%': {
            boxShadow: '0 0 5px rgba(0, 163, 255, 0.2), 0 0 10px rgba(0, 163, 255, 0.2), 0 0 15px rgba(0, 163, 255, 0.2)'
          },
          '100%': {
            boxShadow: '0 0 10px rgba(0, 163, 255, 0.4), 0 0 20px rgba(0, 163, 255, 0.4), 0 0 30px rgba(0, 163, 255, 0.4)'
          }
        },
        shimmer: {
          '0%': { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' }
        },
        'pulse-blue': {
          '0%, 100%': { boxShadow: '0 0 10px rgba(78, 139, 237, 0.5)' },
          '50%': { boxShadow: '0 0 20px rgba(78, 139, 237, 0.8), 0 0 30px rgba(78, 139, 237, 0.4)' }
        },
        'pulse-orange': {
          '0%, 100%': { boxShadow: '0 0 10px rgba(255, 118, 66, 0.5)' },
          '50%': { boxShadow: '0 0 20px rgba(255, 118, 66, 0.8), 0 0 30px rgba(255, 118, 66, 0.4)' }
        },
        'pulse-green': {
          '0%, 100%': { boxShadow: '0 0 10px rgba(16, 185, 129, 0.5)' },
          '50%': { boxShadow: '0 0 20px rgba(16, 185, 129, 0.8), 0 0 30px rgba(16, 185, 129, 0.4)' }
        }
      },
    },
  },
  plugins: [],
};