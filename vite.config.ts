import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Manual chunks keep the first paint light: React shell first,
// Three.js + postprocessing only when a 3D scene mounts,
// image data split across lazy chunks.
export default defineConfig({
  plugins: [react()],
  build: {
    target: 'es2020',
    chunkSizeWarningLimit: 1400,
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules/three') || id.includes('@react-three')) return 'three';
          if (id.includes('framer-motion') || id.includes('motion-dom') || id.includes('motion-utils')) return 'motion';
          if (id.includes('node_modules/react') || id.includes('node_modules/scheduler')) return 'react';
          if (id.includes('src/assets/imgdata')) return undefined; // keep per-file lazy chunks
          return undefined;
        },
      },
    },
  },
});
