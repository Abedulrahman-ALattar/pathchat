import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';

// The .env file is shared by the whole workspace, so it lives at the repo root.
// The path is built from this file so it works from any working directory.
const currentDir = dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: resolve(currentDir, '../../../../.env'), quiet: true });

function readPort(value = '3000') {
  const port = Number(value);

  // Stop at startup with a clear message instead of failing in a stranger way later.
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error(`PORT must be a number between 1 and 65535, got "${value}"`);
  }

  return port;
}

// These two stay optional so the server can run before Supabase is set up.
// Error messages must never include the values themselves.
function readSupabaseUrl(value) {
  if (!value) {
    return null;
  }

  const url = URL.canParse(value) ? new URL(value) : null;
  const isLocal = url?.hostname === 'localhost' || url?.hostname === '127.0.0.1';

  if (!url || (url.protocol !== 'https:' && !isLocal) || url.pathname !== '/') {
    throw new Error('SUPABASE_URL must look like https://your-project.supabase.co');
  }

  return url.origin;
}

function readSecretKey(value) {
  if (!value) {
    return null;
  }

  // The two keys sit next to each other in the dashboard and are easy to mix up.
  if (value.startsWith('sb_publishable_')) {
    throw new Error('SUPABASE_SECRET_KEY holds the publishable key; use the secret one');
  }

  return value;
}

export const env = Object.freeze({
  port: readPort(process.env.PORT || undefined),
  // Only these browser origins may call the API; the default is the Vite dev server.
  corsOrigins: (process.env.CORS_ORIGIN || 'http://localhost:5173')
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean),
  supabaseUrl: readSupabaseUrl(process.env.SUPABASE_URL?.trim()),
  supabaseSecretKey: readSecretKey(process.env.SUPABASE_SECRET_KEY?.trim()),
});
