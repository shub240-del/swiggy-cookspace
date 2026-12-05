import type { Config } from 'tailwindcss';

/**
 * Cookspace tokens. Grounded in a student mess: pale mint hostel-wall paint,
 * bottle-green ink, steel, white tile, and Swiggy orange reserved for things
 * you can book or press.
 *
 * The legacy token names (cream, charcoal, basil…) are kept so every screen
 * picks up the palette without a rewrite: `charcoal` is now the ink scale and
 * `cream` the wall/tile scale.
 */
const config: Config = {
  content: ['./app/**/*.{ts,tsx}', './components/**/*.{ts,tsx}', './lib/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        saffron: { DEFAULT: '#FC8019', 600: '#E46F0E', 700: '#B4560A', 50: '#FFF1E5' },
        // wall + tile
        cream: { DEFAULT: '#E4EFE7', 200: '#C5D8CB' },
        wall: { DEFAULT: '#E4EFE7', deep: '#D2E4D7', line: '#C5D8CB' },
        tile: '#FFFFFF',
        steel: { DEFAULT: '#8C9A93', light: '#B8C3BD' },
        // ink
        charcoal: { DEFAULT: '#123A2C', 700: '#2B5243', 500: '#56705F' },
        ink: { DEFAULT: '#123A2C', soft: '#2B5243', muted: '#56705F' },
        basil: { DEFAULT: '#1F7A45', 50: '#E2F2E7' },
        chilli: { DEFAULT: '#C2341C', 50: '#FBE9E5' },
        marker: '#1E3FA8',
      },
      fontFamily: {
        display: ['"Archivo Variable"', 'Arial Narrow', 'sans-serif'],
        sans: ['"Archivo Variable"', 'system-ui', 'sans-serif'],
        hand: ['Kalam', 'cursive'],
      },
      borderRadius: {
        DEFAULT: '6px',
      },
      boxShadow: {
        plate: '0 1px 0 #C5D8CB',
        card: 'none',
      },
    },
  },
  plugins: [],
};
export default config;
