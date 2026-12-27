import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    // La web llama a /api y Vite lo reenvía a la API.
    proxy: {
      '/api': 'http://127.0.0.1:4000',
    },
  },
});
