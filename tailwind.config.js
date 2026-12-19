/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './app/**/*.{js,jsx}',
    './components/**/*.{js,jsx}',
    './context/**/*.{js,jsx}',
  ],
  theme: {
    extend: {
      colors: {
        field: {
          50: '#f3f8ef',
          100: '#e3efd8',
          500: '#5a8f3a',
          600: '#47742d',
          700: '#385c24',
        },
        soil: {
          100: '#f3ebe2',
          600: '#8a5a33',
        },
      },
    },
  },
  plugins: [],
};
