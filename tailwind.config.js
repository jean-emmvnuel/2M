/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      colors: {
        bg: {
          primary: '#1a1919',
          surface: '#222020',
          elevated: '#292727',
          hover: '#312e2e',
        },
        accent: {
          DEFAULT: '#9810e6',
          hover: '#a82df0',
          soft: '#9810e620',
          muted: '#7a0cb8',
        },
        muted: {
          DEFAULT: '#817d7d',
          light: '#a8a3a3',
          dark: '#5d5959',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'sans-serif'],
      },
      borderRadius: {
        card: '20px',
        btn: '14px',
        input: '14px',
      },
      boxShadow: {
        card: '0 8px 30px rgba(0, 0, 0, 0.28)',
        accent: '0 8px 24px rgba(152, 16, 230, 0.28)',
        nav: '0 -6px 30px rgba(0, 0, 0, 0.45)',
      },
    },
  },
  plugins: [],
};
