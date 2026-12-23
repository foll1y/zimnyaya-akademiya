import {defineConfig} from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

// base: './' — relative paths so the build works on GitHub Pages and from any folder.
export default defineConfig({
  base: './',
  plugins: [react(), tailwindcss()],
});
