import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  build: {
    target: 'es2020',
    rollupOptions: {
      output: {
        manualChunks(id) {
          const normalized = id.replace(/\\/g, '/');
          if (!normalized.includes('/node_modules/')) return;
          if (
            normalized.includes('/react/') ||
            normalized.includes('/react-dom/') ||
            normalized.includes('/react-router') ||
            normalized.includes('/scheduler/')
          ) {
            return 'vendor-react';
          }
          if (
            normalized.includes('/gsap/') ||
            normalized.includes('/@gsap/') ||
            normalized.includes('/lenis/') ||
            normalized.includes('/motion/') ||
            normalized.includes('/framer-motion/')
          ) {
            return 'vendor-motion';
          }
          if (normalized.includes('/recharts/') || normalized.includes('/d3-')) {
            return 'vendor-charts';
          }
          if (normalized.includes('/qrcode.react/') || normalized.includes('/papaparse/')) {
            return 'vendor-tools';
          }
        }
      }
    }
  }
});
