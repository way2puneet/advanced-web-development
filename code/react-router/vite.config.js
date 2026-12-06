// File: vite.config.js
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  // '/' for your own computer. When the app is published in a sub-folder,
  // build it with BASE_PATH set, for example BASE_PATH=/portal/ npm run build
  base: process.env.BASE_PATH ?? '/'
});
