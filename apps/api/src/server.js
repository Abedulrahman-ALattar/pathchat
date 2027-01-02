import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';

// The .env file is shared by the whole workspace, so it lives at the repo root.
const currentDir = dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: resolve(currentDir, '../../../.env') });

// Imported after dotenv on purpose: app.js reads process.env as soon as it loads.
const { app } = await import('./app.js');

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`Path Chat API listening on http://localhost:${PORT}`);
});
