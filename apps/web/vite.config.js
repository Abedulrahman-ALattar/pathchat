import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  plugins: [react(), tailwindcss()],
  // Load .env from the workspace root so web and api share one file.
  envDir: '../../',
  css: {
    // Tailwind runs through its Vite plugin, so ignore any PostCSS config
    // that happens to exist in a parent directory.
    postcss: { plugins: [] },
  },
  server: {
    port: 5173,
  },
});
