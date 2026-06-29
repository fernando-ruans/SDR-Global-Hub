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
        dark: {
          DEFAULT: '#0a0a0f',
          50: '#0f0f1a',
          100: '#141420',
          200: '#1a1a2e',
          300: '#252540',
          400: '#2a2a4a',
        },
        neon: {
          green: '#00ff88',
          cyan: '#00d4ff',
          amber: '#ffb347',
          red: '#ff3355',
        },
        muted: {
          DEFAULT: '#8b8ba7',
          light: '#a0a0b8',
        }
      },
      fontFamily: {
        mono: ['JetBrains Mono', 'Fira Code', 'monospace'],
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      animation: {
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'glow': 'glow 2s ease-in-out infinite alternate',
      },
      keyframes: {
        glow: {
          '0%': { boxShadow: '0 0 5px rgba(0, 255, 136, 0.2)' },
          '100%': { boxShadow: '0 0 20px rgba(0, 255, 136, 0.6)' },
        }
      }
    },
  },
  plugins: [],
}
