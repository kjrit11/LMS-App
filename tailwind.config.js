/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        head: ['"Inter"', 'system-ui', 'sans-serif'],
        body: ['"Inter"', 'system-ui', 'sans-serif'],
      },
      colors: {
        navy: {
          DEFAULT: '#151744',
          light: '#1F234F',
        },
        primary: {
          DEFAULT: '#0066FF',
          dark: '#004CCC',
          light: '#66A3FF',
          lightest: '#CCE0FF',
        },
      },
    },
  },
  plugins: [],
};
