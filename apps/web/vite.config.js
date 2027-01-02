import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

// Load .env from the workspace root so web and api share one file.
const envDir = '../../';

// Every VITE_ value is published inside the web app, so stop if one of them is a
// Supabase secret key: either the new format or an old service_role token.
function isSecretKey(value) {
  if (value.startsWith('sb_secret_')) {
    return true;
  }

  try {
    const payload = JSON.parse(Buffer.from(value.split('.')[1], 'base64url').toString());
    return payload.role === 'service_role';
  } catch {
    return false;
  }
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, envDir, 'VITE_');
  const leaked = Object.keys(env).find((name) => isSecretKey(env[name]));

  if (leaked) {
    throw new Error(`${leaked} holds a Supabase secret key. Use the publishable key instead.`);
  }

  return {
    plugins: [react(), tailwindcss()],
    envDir,
    css: {
      // Tailwind runs through its Vite plugin, so ignore any PostCSS config
      // that happens to exist in a parent directory.
      postcss: { plugins: [] },
    },
    server: {
      port: 5173,
    },
  };
});
