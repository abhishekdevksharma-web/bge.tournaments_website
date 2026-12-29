/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        obsidian: '#090b0e',
        panel: '#141922',
        line: '#29313d',
        accent: '#13a66b',
        gold: '#f0b32f',
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        display: ['Oswald', 'Impact', 'sans-serif'],
      },
      boxShadow: {
        glow: '0 0 50px rgba(19, 166, 107, 0.15)',
      },
    },
  },
  plugins: [],
};
