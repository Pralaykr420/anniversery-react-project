import type { Config } from 'tailwindcss';

/**
 * Design tokens — "Modern Dark (Cinema Mobile)" + Glassmorphism,
 * selected with the UI/UX Pro Max design-system approach:
 * deep indigo-black base, rose/amber cinematic accents,
 * frosted-glass surfaces, Fraunces display serif + Inter UI sans.
 */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        ink: { 950: '#07040f', 900: '#0b0714', 800: '#140d24', 700: '#1e1436' },
        rose2: { 300: '#fda4af', 400: '#fb7185', 500: '#f43f5e' },
        gold: { 300: '#fcd34d', 400: '#fbbf24' },
        lilac: { 300: '#c4b5fd', 400: '#a78bfa' },
      },
      fontFamily: {
        display: ['Fraunces', 'Georgia', 'serif'],
        sans: ['Inter', 'system-ui', 'sans-serif'],
        hand: ['Caveat', 'cursive'],
      },
      boxShadow: {
        glass: '0 24px 60px -18px rgba(0,0,0,.65), inset 0 1px 0 rgba(255,255,255,.14)',
        glow: '0 0 42px -6px rgba(251,113,133,.55)',
        goldglow: '0 0 42px -6px rgba(251,191,36,.5)',
      },
      backdropBlur: { xs: '3px' },
      animation: {
        floaty: 'floaty 7s ease-in-out infinite',
        shimmer: 'shimmer 2.6s linear infinite',
        pulseHeart: 'pulseHeart 1.6s ease-in-out infinite',
      },
      keyframes: {
        floaty: { '0%,100%': { transform: 'translateY(0)' }, '50%': { transform: 'translateY(-10px)' } },
        shimmer: { from: { backgroundPosition: '200% 0' }, to: { backgroundPosition: '-200% 0' } },
        pulseHeart: { '0%,100%': { transform: 'scale(1)' }, '50%': { transform: 'scale(1.18)' } },
      },
    },
  },
  plugins: [],
} satisfies Config;
