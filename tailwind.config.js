/** Design tokens — The Museum of Us. Night-museum ink, brass, ivory. */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: { ink: '#0D0B10', coal: '#17131C', ivory: '#F3ECDD', brass: '#C9A227', rose: '#E86A92' },
      fontFamily: {
        display: ['Fraunces', 'Georgia', 'serif'],
        sans: ['Inter', 'system-ui', 'sans-serif'],
        grotesk: ['"Space Grotesk"', 'Inter', 'sans-serif'],
      },
      letterSpacing: { mega: '0.34em' },
    },
  },
  plugins: [],
};
