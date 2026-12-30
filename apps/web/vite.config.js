import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  plugins: [react(), tailwindcss()],
  // Load .env from the workspace root so web and api share one file.
  envDir: '../../',
  server: {
    port: 5173,
  },
});
