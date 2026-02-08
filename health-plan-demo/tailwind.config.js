/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        head: ['"Libre Franklin"', 'sans-serif'],
        body: ['"Source Sans 3"', 'sans-serif'],
      },
      colors: {
        navy: {
          DEFAULT: '#0f1a2e',
          light: '#1a2740',
        },
      },
    },
  },
  plugins: [],
};
