import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

// Dok radimo, stranica je na 5173, a Express na 3001. Sve sto pocinje sa /api ili /uploads Vite proslijedi Expressu.
export default defineConfig({
  plugins: [react()],
  resolve: { alias: { '@': new URL('./src', import.meta.url).pathname } },
  server: { proxy: { '/api': 'http://localhost:3001', '/uploads': 'http://localhost:3001' } },
});
