/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          50: '#E8F6FF',
          100: '#D1EDFF',
          200: '#A3DBFF',
          300: '#75C9FF',
          400: '#47B7FF',
          500: '#1CB0F6', // Main primary
          600: '#1690CE',
          700: '#1170A6',
          800: '#0B507E',
          900: '#063056',
        },
        success: {
          50: '#F0FDE4',
          100: '#E1FBC9',
          200: '#C3F793',
          300: '#A5F35D',
          400: '#87EF27',
          500: '#58CC02', // Main success
          600: '#46A302',
          700: '#357A01',
          800: '#235201',
          900: '#122900',
        },
        warning: {
          50: '#FFF9E6',
          100: '#FFF3CC',
          200: '#FFE799',
          300: '#FFDB66',
          400: '#FFCF33',
          500: '#FFC800', // Main warning
          600: '#CCA000',
          700: '#997800',
          800: '#665000',
          900: '#332800',
        },
        error: {
          50: '#FFE8E8',
          100: '#FFD1D1',
          200: '#FFA3A3',
          300: '#FF7575',
          400: '#FF4747',
          500: '#FF4B4B', // Main error
          600: '#CC3C3C',
          700: '#992D2D',
          800: '#661E1E',
          900: '#330F0F',
        },
      },
      backgroundImage: {
        'gradient-primary': 'linear-gradient(135deg, #1CB0F6 0%, #58C5F7 100%)',
        'gradient-success': 'linear-gradient(135deg, #58CC02 0%, #78D322 100%)',
        'gradient-warning': 'linear-gradient(135deg, #FFC800 0%, #FFD900 100%)',
        'gradient-error': 'linear-gradient(135deg, #FF4B4B 0%, #FF7575 100%)',
        'gradient-dark': 'linear-gradient(135deg, #1a1a2e 0%, #16213e 100%)',
      },
      animation: {
        'slide-up': 'slideUp 0.5s ease-out',
        'slide-down': 'slideDown 0.5s ease-out',
        'slide-left': 'slideLeft 0.5s ease-out',
        'slide-right': 'slideRight 0.5s ease-out',
        'fade-in': 'fadeIn 0.5s ease-out',
        'scale-in': 'scaleIn 0.3s ease-out',
        'bounce-slow': 'bounce 3s infinite',
        'pulse-slow': 'pulse 3s infinite',
      },
      keyframes: {
        slideUp: {
          '0%': { transform: 'translateY(20px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
        slideDown: {
          '0%': { transform: 'translateY(-20px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
        slideLeft: {
          '0%': { transform: 'translateX(20px)', opacity: '0' },
          '100%': { transform: 'translateX(0)', opacity: '1' },
        },
        slideRight: {
          '0%': { transform: 'translateX(-20px)', opacity: '0' },
          '100%': { transform: 'translateX(0)', opacity: '1' },
        },
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        scaleIn: {
          '0%': { transform: 'scale(0.9)', opacity: '0' },
          '100%': { transform: 'scale(1)', opacity: '1' },
        },
      },
    },
  },
  plugins: [],
}
