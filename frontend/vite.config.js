import { fileURLToPath, URL } from 'node:url';
import { defineConfig } from 'vite';
import vue from '@vitejs/plugin-vue';

export default defineConfig({
  plugins: [vue()],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  // Only used by "npm run dev": forwards /api calls to the Express server on port 3000.
  // In production, Express serves both the API and the built files, so no proxy is needed.
  server: {
    proxy: {
      '/api': 'http://localhost:3000',
    },
  },
});
