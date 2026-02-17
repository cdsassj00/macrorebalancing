import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  define: {
    // Process env polyfill for Gemini SDK usage in browser
    'process.env': process.env
  }
});