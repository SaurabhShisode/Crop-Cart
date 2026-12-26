const token = (name) => `rgb(var(--${name}) / <alpha-value>)`;

/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./index.html', './src/**/*.{ts,tsx,js,jsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        paper: token('paper'),
        card: token('card'),
        sunk: token('sunk'),
        line: token('line'),
        ink: token('ink'),
        muted: token('muted'),
        brand: token('brand'),
        'on-brand': token('on-brand'),
        tint: token('tint'),
        warn: token('warn'),
        mark: token('mark'),
        field: token('field'),
      },
      fontFamily: {
        sans: ['"Anek Latin"', '"Anek Devanagari"', 'system-ui', 'sans-serif'],
        title: ['"Baloo 2"', '"Anek Latin"', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
