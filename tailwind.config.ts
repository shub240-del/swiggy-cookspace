import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./app/**/*.{ts,tsx}', './components/**/*.{ts,tsx}', './lib/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        saffron: { DEFAULT: '#FC8019', 600: '#E2690A', 700: '#B85207', 50: '#FFF3E8' },
        cream: { DEFAULT: '#FFF8F0', 200: '#F6EADB' },
        charcoal: { DEFAULT: '#1C1A17', 700: '#3B3630', 500: '#6B625A' },
        basil: { DEFAULT: '#1E7F5C', 50: '#E7F4EF' },
        chilli: { DEFAULT: '#C8371F', 50: '#FCEBE7' },
      },
      fontFamily: {
        display: ['var(--font-display)', 'Georgia', 'serif'],
        sans: ['var(--font-sans)', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        plate: '0 24px 60px -24px rgba(28,26,23,0.45)',
        card: '0 2px 14px -6px rgba(28,26,23,0.22)',
      },
    },
  },
  plugins: [],
};
export default config;
