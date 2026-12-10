/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        ivory: '#FBF7F2',
        cream: '#F3ECE2',
        crimson: {
          50: '#FBEAEC',
          600: '#B3263A',
          700: '#9B1C2E',
        },
        ink: '#2A1F1D',
        muted: '#7A6B66',
        line: '#E6DBCF',
        success: '#2F7D5B',
        warning: '#B7791F',
        aubergine: {
          950: '#171318',
          900: '#211B23',
          800: '#302631',
          700: '#473847',
          200: '#D8C9D4',
          50: '#F7F0F6',
        },
      },
      fontFamily: {
        serif: ['Fraunces', 'Georgia', 'serif'],
        sans: ['Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        warm: '0 12px 32px rgba(67, 45, 37, 0.08)',
        'warm-lg': '0 20px 50px rgba(67, 45, 37, 0.12)',
      },
    },
  },
  plugins: [],
};
