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
          light: '#1E293B',
        },
        primary: {
          DEFAULT: '#2563EB',
          dark: '#1D4ED8',
          light: '#3B82F6',
          lightest: '#EFF6FF',
        },
        ci: {
          brand: '#151744',
          'brand-light': '#1E293B',
          accent: '#2563EB',
          'accent-hover': '#1D4ED8',
          'accent-mid': '#3B82F6',
          'accent-soft': '#EFF6FF',
          text: '#1E293B',
          'chart-1': '#3B82F6',
          'chart-2': '#60A5FA',
          'chart-3': '#93C5FD',
          'chart-4': '#BFDBFE',
          'chart-5': '#DBEAFE',
        },
      },
    },
  },
  plugins: [],
};
