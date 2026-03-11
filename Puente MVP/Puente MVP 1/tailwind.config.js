/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        coral: {
          50: '#FFF1EF',
          100: '#FFE0DB',
          200: '#FFC1B7',
          300: '#FFA193',
          400: '#FF8A7A',
          500: '#FF6B58',
          600: '#E5523F',
          700: '#CC3926',
          800: '#992B1D',
          900: '#661C13',
        },
      },
      fontFamily: {
        sans: ['Inter', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
