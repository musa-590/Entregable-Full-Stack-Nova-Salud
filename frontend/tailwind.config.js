/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"DM Sans"', 'sans-serif'],
        mono: ['"DM Mono"', 'monospace'],
      },
      colors: {
        brand: {
          50:  '#f0f9f4',
          100: '#dcf0e5',
          200: '#bbe1cc',
          300: '#8bcaac',
          400: '#57ae84',
          500: '#34916a',
          600: '#267557',
          700: '#1e5d46',
          800: '#1a4a38',
          900: '#163d2f',
          950: '#0b2219',
        },
      },
    },
  },
  plugins: [],
};
