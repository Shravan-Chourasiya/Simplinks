/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        white: '#fffdf7',
        black: '#10120e',
        primary: {
          50: '#f3f4ed',
          100: '#e5e8d9',
          200: '#cbd2b6',
          300: '#adb78d',
          400: '#899768',
          500: '#6c7a49',
          600: '#4b5320',
          700: '#3f481b',
          800: '#323a1b',
          900: '#252c17',
        },
        secondary: {
          50: '#fbf8ef',
          100: '#f2eedf',
          200: '#e5ddc6',
          300: '#d0c4a4',
          400: '#b4a582',
          500: '#908263',
          600: '#6c624b',
          700: '#4f4b3b',
          800: '#2e3027',
          900: '#181a15',
        },
        gray: {
          50: '#faf9f5',
          100: '#f1efe6',
          200: '#dedcd0',
          300: '#cbc9bd',
          400: '#a19f93',
          500: '#79786f',
          600: '#55564f',
          700: '#393b35',
          800: '#252722',
          900: '#171914',
          950: '#0b0c0a',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      animation: {
        'fade-in': 'fadeIn 0.5s ease-in-out',
        'slide-up': 'slideUp 0.3s ease-out',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideUp: {
          '0%': { transform: 'translateY(10px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
      },
    },
  },
  plugins: [],
} 