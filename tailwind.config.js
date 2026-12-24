/** Design tokens — editorial cinema. Warm ink, ivory paper, one vermilion accent, muted gold. */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        ink: '#0C0A09',
        coal: '#161210',
        paper: '#F4EDE1',
        cream: '#E9DFCE',
        vermilion: '#E14B32',
        ember: '#C73E2C',
        gold: '#C8A24A',
        sage: '#8A9B84',
      },
      fontFamily: {
        display: ['Fraunces', 'Georgia', 'serif'],
        sans: ['Inter', 'system-ui', 'sans-serif'],
        hand: ['Caveat', 'cursive'],
        mono: ['ui-monospace', 'SFMono-Regular', 'Menlo', 'monospace'],
      },
      letterSpacing: { mega: '0.34em' },
    },
  },
  plugins: [],
};
